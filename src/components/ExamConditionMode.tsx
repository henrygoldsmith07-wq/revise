"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { radioMove, stemRepeatsOnlyPart } from "@/domain/question-display";
import { aiMark } from "@/lib/optional-ai";
import { getSubject, getTopic } from "@/domain/curriculum";
import {
  examClockState,
  examPaperFormat,
  examQuestionProgress,
  isRealPaperSpecId,
  formatExamTime,
  secondsRemaining,
  unansweredQuestionCount,
  questionHasAnswer,
} from "@/domain/exam-conditions";
import { markMcq } from "@/domain/marking";
import { buildPaperRunBreakdown } from "@/domain/paper-run-breakdown";
import { UNIT_MOCK_GRADE_NOTE } from "@/domain/unit-mock";
import { PaperBreakdown } from "./PaperBreakdown";
import { assessDeterministicMark, markAssessmentRecord, type MarkConfidenceAssessment } from "@/domain/marking-confidence";
import { assessLowConfidenceMark, createMarkEscalationRecord } from "@/domain/mark-escalation";
import type { Attempt, MarkedPart, Paper, PaperSpec, Question } from "@/domain/types";
import { useStoreFields } from "@/state/store";
import { RichText } from "./RichText";
import { ConstantsSheet } from "./ConstantsSheet";
import { Button, Panel, Pill, ProgressBar, SectionHeading, cx } from "./ui";
import { ICON_SIZE, TimerIcon } from "./icons";

interface ExamResult {
  attempts: Attempt[];
  timedOut: boolean;
  elapsedMs: number;
  allowedSeconds: number;
  unanswered: number;
  paperSpecName: string;
  durationMinutes: number;
}

const FALLBACK_PAPER_SPEC: PaperSpec = {
  id: "default-exam-paper",
  name: "Timed paper",
  weight: 1,
  durationMinutes: 90,
  calculatorAllowed: false,
};

export function ExamConditionMode({ paper, onExit }: { paper: Paper; onExit: () => void }) {
  const store = useStoreFields("addPaper", "beginPaperOutcome", "closePaperOutcome", "previewPaper", "questions", "recordAttempt", "userId");
  const subject = getSubject(paper.subjectId);
  // Unit mocks are locked to their real unit format; bespoke mocks get their
  // own clock instead of the subject's first paper format.
  const format = useMemo(() => examPaperFormat(paper, subject?.papers ?? [], FALLBACK_PAPER_SPEC), [paper, subject]);
  const [paperSpecId, setPaperSpecId] = useState(format.initial.id);
  // Correlates the frozen prediction with the closed outcome for this run.
  const [paperRunId] = useState(() => crypto.randomUUID());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  // The prediction is frozen the moment the paper starts — recomputing it
  // after marking would let later mastery silently rewrite history.
  const outcomeStartedRef = useRef(false);
  const [now, setNow] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [exitRequested, setExitRequested] = useState(false);
  const exitWasRequested = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [markingIndex, setMarkingIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [questionElapsed, setQuestionElapsed] = useState<Record<string, number>>({});
  const questionStartedAt = useRef<number | null>(null);
  const finishing = useRef(false);
  const autoSubmitPaused = useRef(false);
  const sessionErrorRef = useRef<HTMLParagraphElement>(null);
  const finishExamRef = useRef<(timedOut?: boolean) => Promise<void>>(async () => undefined);

  const questions = useMemo(
    () => paper.questionIds.map((id) => store.questions.find((question) => question.id === id)).filter((question): question is Question => Boolean(question)),
    [paper.questionIds, store.questions],
  );
  const current = questions[index];
  const paperSpec = format.options.find((candidate) => candidate.id === paperSpecId) ?? format.initial;
  // Only a real paper format of the subject is recorded on attempts and the paper.
  const recordedPaperSpecId = isRealPaperSpecId(paperSpec.id) && paperSpec.id !== FALLBACK_PAPER_SPEC.id ? paperSpec.id : undefined;
  const totalMarks = questions.reduce((total, question) => total + question.totalMarks, 0);
  const allowedSeconds = paperSpec.durationMinutes * 60;
  const remaining = startedAt ? secondsRemaining(startedAt, now, paperSpec.durationMinutes) : allowedSeconds;
  const clockState = examClockState(remaining);
  const unanswered = unansweredQuestionCount(questions, answers);
  const hasUnsubmittedAnswers = unanswered < questions.length;

  useEffect(() => {
    if (!startedAt || result || submitting) return;
    const timer = window.setInterval(() => {
      const timestamp = Date.now();
      setNow(timestamp);
      if (!autoSubmitPaused.current && secondsRemaining(startedAt, timestamp, paperSpec.durationMinutes) <= 0) void finishExamRef.current(true);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paperSpec.durationMinutes, result, startedAt, submitting]);

  const recordCurrentTime = useCallback(() => {
    if (!startedAt || !questionStartedAt.current || !current) return;
    const elapsed = Math.max(0, Date.now() - questionStartedAt.current);
    setQuestionElapsed((previous) => ({
      ...previous,
      [current.id]: (previous[current.id] ?? 0) + elapsed,
    }));
    questionStartedAt.current = null;
  }, [current, startedAt]);

  const finishExam = async (timedOut = false) => {
      if (!startedAt || !questions.length || finishing.current || (timedOut && autoSubmitPaused.current)) return;
      // Only an explicit submit clears a failure pause. The clock keeps
      // rendering while automatic retries are paused.
      if (!timedOut) autoSubmitPaused.current = false;
      finishing.current = true;
      setSubmitting(true);
      setSessionError(null);
      setMarkingIndex(0);

      const elapsedByQuestion = { ...questionElapsed };
      if (current && questionStartedAt.current) {
        elapsedByQuestion[current.id] = (elapsedByQuestion[current.id] ?? 0) + Math.max(0, Date.now() - questionStartedAt.current);
        questionStartedAt.current = null;
      }
      const elapsedMs = Math.max(0, Date.now() - startedAt);
      const attempts: Attempt[] = [];

      try {
        for (const [questionIndex, question] of questions.entries()) {
          setMarkingIndex(questionIndex);
          const isMcq = question.kind === "mcq";
          let marked: MarkedPart[];
          let feedback: string;
          let source: "ai" | "fallback" = "fallback";
          let assessment: MarkConfidenceAssessment;
          const answerForQuestion: Record<string, string> = {};

          if (isMcq) {
            const chosen = Number.parseInt(answers[question.id] ?? "", 10);
            const single = markMcq(question, Number.isInteger(chosen) ? chosen : -1);
            marked = [single];
            feedback =
              single.awarded > 0
                ? `Correct. ${question.parts[0]?.modelAnswer ?? ""}`
                : `${single.comment} ${question.parts[0]?.modelAnswer ?? ""}`;
            answerForQuestion[question.parts[0]?.id ?? question.id] = Number.isInteger(chosen) ? String(chosen) : "";
            assessment = assessDeterministicMark({ marked, rubricConfidence: null });
          } else {
            for (const part of question.parts) answerForQuestion[part.id] = answers[part.id] ?? "";
            const envelope = await aiMark(question, answerForQuestion);
            marked = envelope.data.marked;
            feedback = envelope.data.feedback;
            source = envelope.source;
            assessment = envelope.assessment;
          }

          const createdAt = new Date().toISOString();
          // Paper marks go through the same confidence checks as practice
          // marks: an AI mark that fails a check is stored as provisional with
          // a pending review request rather than as a definitive result.
          const markedBy: Attempt["markedBy"] = source === "ai" ? "ai" : "rubric";
          const escalation = createMarkEscalationRecord(
            assessLowConfidenceMark({ markedBy, confidence: source === "ai" ? assessment.score : null }),
            createdAt,
          );
          const attempt: Attempt = {
            id: crypto.randomUUID(),
            userId: store.userId,
            questionId: question.id,
            subjectId: question.subjectId,
            topicIds: question.topicIds,
            answers: answerForQuestion,
            marked,
            awarded: marked.reduce((total, part) => total + part.awarded, 0),
            max: marked.reduce((total, part) => total + part.max, 0),
            feedback,
            markedBy,
            ...(source === "ai" ? { markConfidence: assessment.score } : {}),
            ...(escalation ? { markEscalation: escalation } : {}),
            markAssessment: markAssessmentRecord(assessment),
            elapsedMs: elapsedByQuestion[question.id] ?? 0,
            mode: "paper",
            paperId: question.paperId ?? paper.id,
            ...(recordedPaperSpecId ? { paperSpecId: recordedPaperSpecId } : {}),
            paperRunId,
            paperMarking: { status: "unreviewed" as const },
            createdAt,
          };

          await store.recordAttempt(attempt, question);
          attempts.push(attempt);
        }

        await store.addPaper({ ...paper, ...(recordedPaperSpecId ? { paperSpecId: recordedPaperSpecId } : {}), status: "practised" });
        // Close the outcome loop: actual awarded marks vs the frozen
        // sit-time prediction. Feeds the paper gain factor on the next pass.
        const actualMarks = attempts.reduce((total, attempt) => total + attempt.awarded, 0);
        await store.closePaperOutcome(paperRunId, actualMarks);
        setResult({
          attempts,
          timedOut,
          elapsedMs,
          allowedSeconds,
          unanswered,
          paperSpecName: paperSpec.name,
          durationMinutes: paperSpec.durationMinutes,
        });
      } catch {
        autoSubmitPaused.current = true;
        finishing.current = false;
        setSessionError(
          "Submitting could not be completed. Automatic submitting is paused and your answers are still here. Some answers may already be saved; check your review history before trying again so they are not counted twice.",
        );
      } finally {
        setSubmitting(false);
      }
  };
  useEffect(() => {
    finishExamRef.current = finishExam;
  });

  useEffect(() => {
    if (sessionError) sessionErrorRef.current?.focus();
  }, [sessionError]);

  useEffect(() => {
    if (exitRequested) document.getElementById("exam-exit-keep")?.focus();
    else if (exitWasRequested.current) document.getElementById("exam-exit-button")?.focus();
    exitWasRequested.current = exitRequested;
  }, [exitRequested]);

  function requestExit() {
    if (hasUnsubmittedAnswers) setExitRequested(true);
    else onExit();
  }

  function startExam() {
    const timestamp = Date.now();
    autoSubmitPaused.current = false;
    setSessionError(null);
    setStartedAt(timestamp);
    setNow(timestamp);
    setIndex(0);
    setReviewing(false);
    setExitRequested(false);
    questionStartedAt.current = timestamp;
    // Freeze the sit-time prediction for the outcome feedback loop: the same
    // calibration-adjusted simulation the Papers page shows, captured before
    // any question is answered.
    if (!outcomeStartedRef.current) {
      outcomeStartedRef.current = true;
      const simulation = store.previewPaper(paper.subjectId, recordedPaperSpecId ?? paperSpecId, questions.map((q) => q.id));
      if (simulation && simulation.totalMarks > 0) {
        void store.beginPaperOutcome({
          subjectId: paper.subjectId,
          paperId: paper.id,
          paperRunId,
          predictedMarks: simulation.predictedMarks,
          totalMarks: simulation.totalMarks,
        });
      }
    }
  }

  function goToQuestion(nextIndex: number) {
    recordCurrentTime();
    setIndex(nextIndex);
    setReviewing(false);
    questionStartedAt.current = Date.now();
  }

  function openReview() {
    recordCurrentTime();
    setReviewing(true);
  }

  if (!questions.length) {
    return (
      <div className="max-w-lg mx-auto space-y-5">
        <SectionHeading title="Full exam conditions" hint={paper.title} />
        <Panel className="space-y-3">
          <p className="text-sm text-ink2">This paper has no extracted questions yet, so it cannot be sat under exam conditions.</p>
          <Button onClick={onExit}>Back to papers</Button>
        </Panel>
      </div>
    );
  }

  if (result) return <ExamResultView paper={paper} questions={questions} result={result} onExit={onExit} />;

  if (!startedAt) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <SectionHeading title="Full exam conditions" hint={paper.title} />
        <Panel className="space-y-5">
          <div>
            <p className="text-lg font-semibold text-ink">Set up your desk before the clock starts.</p>
            <p className="text-sm text-ink3 mt-1">
              {subject?.name ?? paper.subjectId} · {questions.length} questions · {totalMarks} marks
            </p>
          </div>

          {format.locked ? (
            <p className="text-xs font-semibold text-ink2">
              Paper format <span className="block text-sm font-normal text-ink mt-1">{paperSpec.name} · {paperSpec.durationMinutes} minutes</span>
            </p>
          ) : format.options.length > 1 ? (
            <label className="block text-xs font-semibold text-ink2">
              Paper format
              <select value={paperSpecId} onChange={(event) => setPaperSpecId(event.target.value)} className="field text-sm mt-1">
                {format.options.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name} · {candidate.durationMinutes} minutes
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <div className="card card-2 p-3">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Time allowed</p>
              <p className="text-xl font-semibold tabular-nums mt-1">{formatExamTime(allowedSeconds)}</p>
            </div>
            <div className="card card-2 p-3">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Equipment</p>
              <p className="text-xl font-semibold mt-1">{paperSpec.calculatorAllowed ? "Calculator" : "No calculator"}</p>
            </div>
          </div>

          <div className="card card-2 p-3">
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-2">Exam rules</p>
            <ul className="space-y-2 text-sm text-ink2">
              <li className="flex gap-2"><span className="text-accent">•</span><span>The timer starts when you press Start and answers auto-submit at zero.</span></li>
              <li className="flex gap-2"><span className="text-accent">•</span><span>No hints, command-word prompts, dictation, photo tools, model answers or feedback appear during the paper.</span></li>
              <li className="flex gap-2"><span className="text-accent">•</span><span>You can move between questions. Blank questions are submitted as blank answers.</span></li>
              <li className="flex gap-2"><span className="text-accent">•</span><span>Leaving ends this run without saving or marking it.</span></li>
            </ul>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2">
            <Button className="w-full sm:w-auto" onClick={onExit}>Back to papers</Button>
            <Button variant="primary" onClick={startExam} className="w-full sm:flex-1 sm:min-w-48">Start full exam</Button>
          </div>
        </Panel>
      </div>
    );
  }

  const clockTone = clockState === "time-up" ? "danger" : clockState === "warning" ? "review" : undefined;

  return (
    <div className="space-y-4">
      <header className="sticky top-14 lg:top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-bg/95 backdrop-blur border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Full exam conditions</p>
          <h1 className="text-sm font-semibold truncate">{paper.title}</h1>
          <p className="text-[11px] text-ink3">Question {index + 1} of {questions.length} · {paperSpec.name}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Pill className="text-sm px-3 py-1.5 tabular-nums" tone={clockTone}>
            <TimerIcon size={ICON_SIZE.sm} aria-hidden />
            <span aria-label={`${formatExamTime(remaining)} remaining`}>{formatExamTime(remaining)}</span>
          </Pill>
          <Button
            id="exam-exit-button"
            size="sm"
            variant="ghost"
            className="min-h-10 max-sm:min-h-11"
            disabled={submitting}
            aria-expanded={exitRequested}
            aria-controls="exam-exit-confirmation"
            onClick={requestExit}
          >
            End session
          </Button>
        </div>
      </header>

      {clockState === "warning" ? (
        <div className="card card-2 p-3 text-sm text-review" role="status">Five minutes or less remain. Submit any unfinished answers before the clock reaches zero.</div>
      ) : null}

      <ProgressBar value={examQuestionProgress(index, questions.length)} label={`Question ${index + 1} of ${questions.length}`} />

      {sessionError ? (
        <div className="card border-danger p-3 space-y-2">
          <p ref={sessionErrorRef} tabIndex={-1} role="alert" className="text-sm text-danger">
            {sessionError}
          </p>
          <Button size="sm" variant="primary" disabled={submitting} onClick={openReview}>
            Review answers and retry
          </Button>
        </div>
      ) : null}

      {reviewing ? (
        <ReviewAnswers
          questions={questions}
          answers={answers}
          unanswered={unanswered}
          submitting={submitting}
          retryAvailable={Boolean(sessionError)}
          onSelect={goToQuestion}
          onBack={() => {
            setReviewing(false);
            questionStartedAt.current = Date.now();
          }}
          onSubmit={() => void finishExam(false)}
        />
      ) : current ? (
        <>
          <ConstantsSheet subjectId={current.subjectId} />
          <ExamQuestion
            question={current}
            answers={answers}
            disabled={submitting}
            onChoice={(choice) => setAnswers((previous) => ({ ...previous, [current.id]: String(choice) }))}
            onAnswer={(partId, value) => setAnswers((previous) => ({ ...previous, [partId]: value }))}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button className="w-full min-h-11" disabled={index === 0 || submitting} onClick={() => goToQuestion(index - 1)}>Previous</Button>
            <Button variant="primary" className="w-full min-h-11" disabled={submitting} onClick={() => (index === questions.length - 1 ? openReview() : goToQuestion(index + 1))}>
              {index === questions.length - 1 ? "Review and submit" : "Next question"}
            </Button>
          </div>
        </>
      ) : null}

      {submitting ? <p className="text-xs text-ink3 text-center" role="status">Marking question {markingIndex + 1} of {questions.length}…</p> : null}

      {exitRequested ? (
        <Panel className="border-danger space-y-3">
          <div
            id="exam-exit-confirmation"
            role="group"
            aria-labelledby="exam-exit-title"
            className="space-y-3"
          >
            <div>
              <p id="exam-exit-title" className="text-sm font-semibold text-ink">End this exam without submitting?</p>
              <p className="text-xs text-ink3 mt-1">
                {sessionError
                  ? "Unsubmitted answers on this screen will be discarded. Any answers already saved stay in your review history."
                  : "Your answers will be discarded and this run will not be counted."}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button id="exam-exit-keep" variant="primary" className="w-full sm:w-auto" onClick={() => setExitRequested(false)}>
                Keep working
              </Button>
              <Button className="w-full sm:w-auto" onClick={onExit}>
                End session
              </Button>
            </div>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}

function ExamQuestion({
  question,
  answers,
  disabled,
  onChoice,
  onAnswer,
}: {
  question: Question;
  answers: Record<string, string>;
  disabled: boolean;
  onChoice: (choice: number) => void;
  onAnswer: (partId: string, value: string) => void;
}) {
  const isMcq = question.kind === "mcq";
  const repeatedStem = stemRepeatsOnlyPart(question);
  const promptId = `exam-${question.id}-stem`;
  const hasPrompt = question.stem.trim().length > 0;
  const labelFromPrompt = !repeatedStem && hasPrompt;
  // Keep the full-exam radiogroup on one tab stop, with the same keyboard
  // behavior as practice: arrows move and wrap, while Home and End jump.
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const choice = answers[question.id] === undefined ? null : Number.parseInt(answers[question.id], 10);
  const topic = getTopic(question.topicIds[0] ?? "");

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Pill>{question.totalMarks} marks</Pill>
        <Pill>{topic?.title ?? question.subjectId}</Pill>
        {question.origin === "past-paper" ? <Pill tone="review">Past paper</Pill> : null}
        {!question.calculatorAllowed ? <Pill tone="danger">No calculator</Pill> : null}
      </div>

      {repeatedStem ? null : isMcq ? (
        <div id={promptId}>
          <RichText className="text-base leading-7 text-ink">{question.stem}</RichText>
        </div>
      ) : <RichText className="text-base leading-7 text-ink">{question.stem}</RichText>}

      {isMcq ? (
        <ul
          className="mt-4 space-y-1.5"
          role="radiogroup"
          aria-labelledby={labelFromPrompt ? promptId : undefined}
          aria-label={labelFromPrompt ? undefined : "Choose one answer"}
        >
          {question.options?.map((option, optionIndex) => (
            <li key={optionIndex}>
              <button
                type="button"
                ref={(el) => { optionRefs.current[optionIndex] = el; }}
                role="radio"
                aria-checked={choice === optionIndex}
                tabIndex={choice === optionIndex || (choice === null && optionIndex === 0) ? 0 : -1}
                disabled={disabled}
                onClick={() => onChoice(optionIndex)}
                onKeyDown={(e) => {
                  if (disabled) return;
                  const next = radioMove(e.key, optionIndex, question.options?.length ?? 0);
                  if (next === null) return;
                  e.preventDefault();
                  onChoice(next);
                  optionRefs.current[next]?.focus();
                }}
                className={cx(
                  "w-full min-h-12 sm:min-h-0 text-left card px-3 py-3 sm:py-2.5 flex gap-2.5 items-start transition-colors",
                  choice === optionIndex && "border-ink3 bg-surface2",
                )}
              >
                <span className="text-xs font-semibold text-ink3 mt-0.5">{String.fromCharCode(65 + optionIndex)}</span>
                {choice === optionIndex ? <span className="sr-only">Selected.</span> : null}
                <RichText className="text-sm flex-1">{option}</RichText>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 space-y-5">
          {question.parts.map((part, partIndex) => (
            <div key={part.id}>
              <div className="flex items-start gap-2 mb-1.5">
                {part.label ? <span className="text-sm font-semibold text-ink">{part.label}</span> : null}
                <div id={`exam-${part.id}-prompt`} className="flex-1 min-w-0">
                  <RichText className="text-sm leading-6">{part.prompt}</RichText>
                </div>
                <span className="text-xs text-ink3 shrink-0 pt-0.5">[{part.marks}]</span>
              </div>
              <label htmlFor={`exam-${part.id}`} className="sr-only">
                {question.parts.length > 1 || part.label ? `Answer for part ${part.label?.trim() || partIndex + 1}` : "Your answer"}
              </label>
              <textarea
                id={`exam-${part.id}`}
                aria-describedby={`exam-${part.id}-prompt`}
                value={answers[part.id] ?? ""}
                onChange={(event) => onAnswer(part.id, event.target.value)}
                rows={Math.min(10, Math.max(3, part.marks + 1))}
                disabled={disabled}
                placeholder="Write your answer as you would in the exam…"
                className="field nice-scroll resize-y font-normal text-base leading-6"
              />
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-ink3 mt-4">Answer saved in this session. It will be marked only after the paper is submitted.</p>
    </Panel>
  );
}

function ReviewAnswers({
  questions,
  answers,
  unanswered,
  submitting,
  retryAvailable,
  onSelect,
  onBack,
  onSubmit,
}: {
  questions: Question[];
  answers: Record<string, string>;
  unanswered: number;
  submitting: boolean;
  retryAvailable: boolean;
  onSelect: (index: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <Panel className="space-y-5">
      <div>
        <p className="text-lg font-semibold text-ink">Ready to submit?</p>
        <p className="text-sm text-ink3 mt-1">
          {unanswered ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} blank.` : "Every question has an answer."}{" "}
          {retryAvailable ? "Your answers are still editable before an explicit retry." : "You cannot change answers after submitting."}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {questions.map((question, questionIndex) => {
          const answered = questionHasAnswer(question, answers);
          return (
            <Button key={question.id} size="sm" disabled={submitting} onClick={() => onSelect(questionIndex)} className="w-full min-h-11 justify-between">
              <span>Question {questionIndex + 1}</span>
              <Pill tone={answered ? "success" : "danger"}>{answered ? "Answered" : "Blank"}</Pill>
            </Button>
          );
        })}
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-2">
        <Button className="w-full sm:w-auto" disabled={submitting} onClick={onBack}>Back to paper</Button>
        <Button variant="primary" disabled={submitting} onClick={onSubmit} className="w-full sm:flex-1 sm:min-w-48">
          {submitting ? "Submitting…" : retryAvailable ? "Try submitting again" : "Submit full paper"}
        </Button>
      </div>
    </Panel>
  );
}

function ExamResultView({ paper, questions, result, onExit }: { paper: Paper; questions: Question[]; result: ExamResult; onExit: () => void }) {
  const breakdown = useMemo(
    () =>
      buildPaperRunBreakdown({
        questions,
        attempts: result.attempts,
        durationMinutes: result.durationMinutes,
        usedMs: result.elapsedMs,
        topicTitle: (topicId) => getTopic(topicId)?.title ?? topicId,
      }),
    [questions, result],
  );
  const awarded = result.attempts.reduce((total, attempt) => total + attempt.awarded, 0);
  const maximum = result.attempts.reduce((total, attempt) => total + attempt.max, 0);
  const percentage = maximum ? awarded / maximum : 0;
  const provisionalCount = result.attempts.filter((attempt) => attempt.markAssessment?.provisional).length;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <SectionHeading title={result.timedOut ? "Time called" : "Exam submitted"} hint={paper.title} />
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Examiner marking</p>
            <p className="text-3xl font-semibold tabular-nums mt-1">{awarded}<span className="text-ink3 text-xl">/{maximum}</span></p>
          </div>
          <Pill tone={percentage >= 0.7 ? "success" : percentage >= 0.5 ? "review" : "danger"}>
            {Math.round(percentage * 100)}%
          </Pill>
        </div>
        <ProgressBar value={percentage} tone={percentage >= 0.7 ? "success" : percentage >= 0.5 ? "review" : "danger"} />
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="card card-2 p-3"><span className="text-ink3">Time used</span><p className="font-semibold tabular-nums mt-0.5">{formatExamTime(result.elapsedMs / 1000)}</p></div>
          <div className="card card-2 p-3"><span className="text-ink3">Time allowed</span><p className="font-semibold tabular-nums mt-0.5">{formatExamTime(result.allowedSeconds)}</p></div>
        </div>
        <p className="text-xs text-ink3">
          {result.timedOut ? "The timer submitted the paper automatically. " : "The paper was submitted under timed conditions. "}
          {result.unanswered ? `${result.unanswered} question${result.unanswered === 1 ? " was" : "s were"} blank.` : "All questions were answered."}
        </p>
        {provisionalCount ? (
          <p className="text-xs text-review" role="status">
            {provisionalCount} mark{provisionalCount === 1 ? " is" : "s are"} provisional: the AI marker and the checks on this
            device did not fully agree. Open the question in your review history to see why or to flag the mark.
          </p>
        ) : null}
      </Panel>

      <PaperBreakdown
        breakdown={breakdown}
        subjectId={paper.subjectId}
        formatName={result.paperSpecName}
        gradeNote={paper.generated?.unitMock ? UNIT_MOCK_GRADE_NOTE : undefined}
      />

      <Button variant="primary" className="w-full" onClick={onExit}>Back to papers</Button>
    </div>
  );
}
