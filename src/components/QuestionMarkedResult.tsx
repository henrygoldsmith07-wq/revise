"use client";

import { useEffect, useMemo, useRef } from "react";

import type { RetestEvaluation } from "@/domain/mistakes";

import type { LowConfidenceMarkDecision } from "@/domain/mark-escalation";
import { type RemediationAction } from "@/domain/remediation";
import type { RemediationPlan } from "@/domain/remediation";

import type { Attempt, AttemptWorkingEvidence, MarkedPart, Question } from "@/domain/types";

import { confidenceWord } from "@/domain/plain-numbers";
import { markAssessmentLabel, type MarkConfidenceAssessment } from "@/domain/marking-confidence";
import { ERROR_CATEGORY_MEANING } from "@/domain/error-taxonomy";
import { isActionable as isErrorDiagnosisActionable } from "@/domain/error-diagnosis-plan";
import type { AttemptErrorDiagnosis } from "@/domain/error-diagnosis-plan";
import { techniqueRepairForDiagnosis, techniqueShapeSuggestionForAnswer } from "@/domain/technique-repair";
import { ImproveAnswer } from "./ImproveAnswer";
import { FlagThisMark } from "./FlagThisMark";
import { LongAnswerFeedbackCard } from "./LongAnswerFeedbackCard";
import { QerLevelCard } from "./QerLevelCard";
import { ProofCheckBanner } from "./ProofCheckBanner";
import { PracticeNextStep } from "./PracticeNextStep";
import { RichText } from "./RichText";
import { ButtonLink, Panel, Pill, ProgressBar, SourceBadge, cx } from "./ui";
import { learnerEvidenceTrusted } from "@/domain/content-trust";
import { buildMarkRecovery, marksProvenByAttempt } from "@/domain/mark-recovery";
import { officialPaperContextFromSettings } from "@/domain/official-papers";
import { getTopic } from "@/domain/curriculum";
import { useStoreFields } from "@/state/store";
import { captureProductEvent } from "@/lib/product-telemetry";
import { commentRestatesMarkedPoints, condenseMarkedFeedback, feedbackWithoutGeneratedVerdict } from "@/domain/marked-feedback-display";
import { readQuestionGaps } from "@/domain/answer-gap";
import { gapPracticeHref, relearnCheckpointAt } from "@/domain/practice-next-step";
import { readFullMarks } from "@/domain/full-marks-reading";
import { useQuestionTeaching } from "@/state/checkpoint-teaching";
import { RepairTeaching, WhyMarksWent } from "./LostMarksRepair";
import { CreditedIcon, ICON_SIZE, MissedIcon } from "./icons";

export function MarkedResult({
  question,
  result,
  awarded,
  improvableAnswers,
  answers,
  attempt,
  inDiagnostic = false,
}: {
  /**
   * Answered inside a diagnostic check. The repair plan is not offered here:
   * its "Start" button would take the student out of the check after one
   * question, and the check's own summary chooses the first step from all
   * of its answers instead of one. Inside a check the result is also kept to
   * the mark, what was missed, the model answer and the check's own next
   * step: no guiding-question panel, fix list or "what this taught us"
   * promise, because the check moves on to its next question instead.
   */
  inDiagnostic?: boolean;
  /** Submitted answers by part id, used for long-answer feedback. */
  answers?: Record<string, string>;
  /** The persisted attempt. Set when one exists, which is what makes a mark disputable. */
  attempt?: Attempt;
  question: Question;
  /** Original answers by part id. When set, parts that lost marks offer a guided rewrite. */
  improvableAnswers?: Record<string, string>;
  result: {
    marked: MarkedPart[];
    feedback: string;
    /** Present when the attempt is persisted; gates the "flag this mark" control. */
    attemptId?: string;
    source: "ai" | "fallback";
    note?: string;
    withheld?: string;
    retest?: RetestEvaluation;
    remediation: RemediationPlan;
    confidence: number | null;
    copiedAnswer?: boolean;
    workingAnalysis?: AttemptWorkingEvidence[];
    escalation?: LowConfidenceMarkDecision;
    /** Confidence-aware marking result; provisional marks are labelled and disputable. */
    assessment?: MarkConfidenceAssessment;
    farTransfer?: Attempt["farTransfer"];
    /** Post-marking error diagnosis; never changes the marks above. May be uncertain. */
    errorDiagnosis?: AttemptErrorDiagnosis;
    /** The AI marker failed and this attempt is genuinely queued for an AI re-mark. */
    aiRemarkQueued?: boolean;
    nextAction: { label: string; href: null; why: string };
  };
  awarded: number;
}) {
  const pct = question.totalMarks ? awarded / question.totalMarks : 0;
  // A low-confidence diagnosis is shown as a possibility, never a finding.
  // The headline that drove the next action may already say this; the line
  // below makes the uncertainty visible even when it does not.
  const headline = result.errorDiagnosis?.headline ?? null;
  const uncertainCause =
    headline && !isErrorDiagnosisActionable(headline) && headline.category !== "other"
      ? (() => {
          const meaning = ERROR_CATEGORY_MEANING[headline.category];
          return `${meaning.charAt(0).toLowerCase()}${meaning.replace(/\.$/, "").slice(1)}. One more answered question will sharpen this.`;
        })()
      : null;
  // A reloaded or re-graded attempt carries only the stored record.
  const stored = attempt?.markAssessment;
  const provisional = result.assessment?.provisional ?? stored?.provisional ?? false;
  const markLabel = result.assessment?.label ?? (stored ? markAssessmentLabel(stored) : null);
  // The device marker could not be sure of this mark, so the attempt is kept
  // out of progress (trustworthyAttempt). Said once, in the provisional box.
  const deviceMarkUnsure = Boolean(result.escalation) && result.source !== "ai";
  const plan = result.remediation;
  const marksLost = awarded < question.totalMarks;
  const techniqueRepair = !inDiagnostic && awarded < question.totalMarks
    ? techniqueRepairForDiagnosis(question, result.errorDiagnosis)
    : null;
  const techniqueShapeSuggestion = !inDiagnostic && !techniqueRepair && awarded < question.totalMarks
    ? techniqueShapeSuggestionForAnswer({ question, marked: result.marked, answers: attempt?.answers ?? answers, copiedAnswer: result.copiedAnswer || attempt?.copiedAnswer })
    : null;
  useEffect(() => {
    if (result.retest?.status === "resolved") {
      captureProductEvent("mistake.repaired", { count: 1 });
    }
    // Once per marked result.
  }, [result.retest?.status]);
  const showSocratic = question.kind !== "mcq" && awarded < question.totalMarks && Boolean(answers) && !inDiagnostic;
  // Submitting unmounts the Submit button, which drops keyboard and screen
  // reader focus to the page body. Move it to the result heading instead, but
  // only when focus really was lost, so nothing is taken from a control the
  // student is using.
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const active = typeof document === "undefined" ? null : document.activeElement;
    if (!active || active === document.body) headingRef.current?.focus();
  }, []);
  const anyMissed = result.marked.some((m) => m.missedPoints.length > 0);
  // What the answer itself shows about each lost mark (blank, the opposite of
  // the scheme, a division the wrong way round, points left unsaid). It
  // replaces the device marker's verdict sentence, which is chosen from the
  // percentage alone and could say "detail rather than understanding" about
  // an answer that stated the opposite of the mark scheme.
  const writtenAnswers = attempt?.answers ?? answers;
  const gaps = useMemo(
    () => (marksLost ? readQuestionGaps(question, result.marked, writtenAnswers) : []),
    [marksLost, question, result.marked, writtenAnswers],
  );
  // The teaching that bears on the parts that lost marks, when Revise has
  // written some. Not inside a check: the check moves on to its next
  // question and plans the repair from all of its answers.
  const lostParts = useMemo(
    () => question.parts.filter((part) => result.marked.some((mark) => mark.partId === part.id && mark.awarded < mark.max)),
    [question.parts, result.marked],
  );
  const taught = useQuestionTeaching(question, marksLost && !inDiagnostic, lostParts);
  const taughtTopic = taught ? getTopic(taught.topicId) : undefined;
  const relearn = taught && taughtTopic ? relearnCheckpointAt(taughtTopic, taught.specPoint.id) : null;
  const leadGap = gaps[0] ?? null;
  const feedbackText = useMemo(
    () => (gaps.length ? feedbackWithoutGeneratedVerdict(result.feedback, result.marked) : condenseMarkedFeedback(result.feedback, result.marked)),
    [gaps.length, result.feedback, result.marked],
  );
  // "Proven" is said only when the mark-recovery ledger says this exact
  // attempt was the delayed proof of an earlier loss. Full marks alone is
  // practice: it was previously shown as "now proven" for any unaided answer
  // on content passing the permissive authoring predicate — reference-tier
  // outlines included — with no delay, prior success or new-question check.
  const store = useStoreFields("attempts", "mistakes", "questions", "settings");
  const fullMarks = awarded >= question.totalMarks && question.totalMarks > 0;
  const proved = useMemo(() => {
    if (!fullMarks || !attempt) return null;
    const recovery = buildMarkRecovery({
      mistakes: store.mistakes, attempts: store.attempts, questions: store.questions, now: new Date(),
      officialPaper: officialPaperContextFromSettings({
        officialPaperTrust: store.settings.officialPaperTrust,
        officialPaperTermsConfirmed: store.settings.officialPaperTermsConfirmed,
      }),
    });
    const result = marksProvenByAttempt(recovery, attempt.id);
    return result.marks > 0 ? result : null;
  }, [fullMarks, attempt, store.mistakes, store.attempts, store.questions, store.settings.officialPaperTrust, store.settings.officialPaperTermsConfirmed]);
  const provedTopic = proved ? getTopic(proved.topicIds[0] ?? "")?.title : undefined;
  // What a full-mark answer shows: unaided on a new question, a familiar
  // one, or with help. Only read when there is a saved attempt to read.
  const fullMarksReading = useMemo(() => {
    if (!fullMarks || !attempt) return null;
    const byId = new Map(store.questions.map((q) => [q.id, q] as const));
    return readFullMarks({ attempt, question, earlier: store.attempts, questionFor: (id) => byId.get(id), reviewed: learnerEvidenceTrusted(question) });
  }, [fullMarks, attempt, question, store.attempts, store.questions]);
  const reviewedQuestion = learnerEvidenceTrusted(question);
  const actions = useMemo(() => {
    const seen = new Map<string, RemediationAction>();
    for (const part of plan.parts) {
      for (const action of part.actions) {
        const key = action.misconception.toLowerCase();
        const prev = seen.get(key);
        if (!prev || action.confidence > prev.confidence) seen.set(key, action);
      }
    }
    return [...seen.values()].sort((a, b) => b.confidence - a.confidence);
  }, [plan]);
  return (
    <Panel className="fade-in">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-[11px] uppercase tracking-wide text-ink3 font-semibold focus:outline-none">
            Examiner marking<span className="sr-only">: {awarded} out of {question.totalMarks}</span>
          </h2>
          <p className="text-2xl font-semibold tabular-nums" aria-hidden="true">
            {awarded}
            <span className="text-ink3 text-lg">/{question.totalMarks}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <SourceBadge source={result.source} note={result.note} />
          {result.withheld ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-ink2 border border-line rounded-full px-2 py-0.5">
              <svg
                viewBox="0 0 12 12"
                aria-hidden="true"
                className="w-3 h-3 shrink-0 text-ink3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 1l4.2 1.6v2.6c0 2.6-1.7 4.5-4.2 5.4-2.5-.9-4.2-2.8-4.2-5.4V2.6L6 1z" />
                <path d="M4.4 6l1.1 1.1 2.2-2.4" />
              </svg>
              {result.withheld} withheld before sending
            </span>
          ) : null}
          {result.farTransfer ? (
            <Pill
              tone={
                result.farTransfer.role === "retest"
                  ? result.farTransfer.outcome?.passed
                    ? "success"
                    : "danger"
                  : "accent"
              }
            >
              {result.farTransfer.role === "retest"
                ? `Transfer ${Math.round((result.farTransfer.outcome?.percentage ?? 0) * 100)}%`
                : `Transfer check due ${result.farTransfer.scheduledFor}`}
            </Pill>
          ) : null}
          {markLabel ? (
            <Pill tone={provisional ? "review" : "success"}>{markLabel}</Pill>
          ) : result.source === "ai" ? (
            <Pill tone={result.escalation ? "review" : "success"}>
              {result.confidence === null ? "AI confidence unavailable" : `AI confidence: ${confidenceWord(result.confidence)}`}
            </Pill>
          ) : null}
          {result.copiedAnswer ? <Pill tone="review">Model answer matched — no independent credit</Pill> : null}
        </div>
      </div>
      {result.source === "fallback" && result.aiRemarkQueued ? (
        <div className="mb-3 rounded-lg border border-line bg-surface2 px-3 py-2.5 text-sm text-ink2" role="status">
          <p className="font-semibold text-ink">AI marking did not respond</p>
          <p className="text-xs mt-1">
            This answer was marked against the mark scheme on your device instead. Revise will try the AI marker
            again in the background while you are online and update this mark if it changes. You can carry on.
          </p>
        </div>
      ) : null}
      {provisional ? (
        <div className="mb-3 rounded-lg border border-review bg-reviewsoft px-3 py-2.5 text-sm text-ink2" role="status">
          <p className="font-semibold text-review">Provisional mark</p>
          <p className="text-xs mt-1">
            {result.assessment?.explanation ??
              "This mark is provisional, not an examiner's decision. If you think it is wrong, use “Flag this mark”."}
          </p>
          {deviceMarkUnsure ? (
            <p className="text-xs mt-1" data-testid="mark-not-counted">
              Because of that, Revise leaves this answer out of your progress either way. Check it against the model answer below to see where you stand.
            </p>
          ) : null}
        </div>
      ) : deviceMarkUnsure ? (
        <div className="mb-3 rounded-lg border border-review bg-reviewsoft px-3 py-2.5 text-sm text-ink2" role="status" data-testid="mark-not-counted">
          <p className="font-semibold text-review">Not counted yet</p>
          <p className="text-xs mt-1">{result.escalation?.message} Check it against the model answer below; if the mark is wrong, use “Flag this mark”.</p>
        </div>
      ) : null}
      {/* An AI mark the model itself was unsure of. This box used to read
          "Human review requested … saved for a second-marker decision", but
          nothing in the product sends a mark to a person, so it says what
          does happen: the answer is left out of progress. */}
      {result.escalation && result.source === "ai" ? (
        <div className="rounded-lg border border-review bg-reviewsoft px-3 py-2.5 text-sm text-ink2" role="status" data-testid="ai-mark-not-counted">
          <p className="font-semibold text-review">AI mark not counted</p>
          <p className="text-xs mt-1">{result.escalation.message}</p>
          <p className="text-[11px] text-ink3 mt-1">Nobody re-marks it for you. Check it against the model answer below; if the mark is wrong, use “Flag this mark”.</p>
        </div>
      ) : null}
      {result.farTransfer?.role === "source" ? (
        <p className="text-xs text-ink3 mb-3">
          You have another question scheduled for {result.farTransfer.scheduledFor} to check whether this learning
          transfers to a new context.
        </p>
      ) : null}
      <ProgressBar value={pct} tone={pct >= 0.8 ? "success" : pct >= 0.5 ? "review" : "danger"} />

      {result.retest ? (
        <div
          className={cx(
            "mt-4 card card-2 p-3",
            result.retest.status === "resolved"
              ? "border-success bg-successsoft"
              : result.retest.status === "still-open"
                ? "border-danger bg-dangersoft"
                : "bg-surface2",
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Pill
              tone={
                result.retest.status === "resolved"
                  ? "success"
                  : result.retest.status === "still-open"
                    ? "danger"
                    : "review"
              }
            >
              {result.retest.status === "resolved"
                ? "Retest passed"
                : result.retest.status === "still-open"
                  ? "Retest still open"
                  : "Retest not linked"}
            </Pill>
            <span className="text-xs text-ink2">{result.retest.feedback}</span>
          </div>
          {result.retest.status === "resolved" ? (
            <p className="text-[11px] text-success mt-2">You passed this retest. The mark stays provisional until a different question is answered independently after a delay.</p>
          ) : result.retest.status === "still-open" ? (
            <p className="text-[11px] text-ink2 mt-2">Continue your adaptive session for the next evidence check.</p>
          ) : null}
        </div>
      ) : null}

      {/* The headline is also the first entry of the fix list on written
          answers, so the card is shown only where that list is not. */}
      {/* Below full marks this card moves into "More help with this answer". */}
      {result.remediation.headline && !inDiagnostic && !marksLost && (question.kind === "mcq" || !actions.length) ? (
        <div className="mt-4 card card-2 p-3 bg-surface2">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="review">Remediation</Pill>
            <span className="text-xs text-ink2">{result.remediation.headline.misconception}</span>
          </div>
          <p className="text-sm text-ink mt-2">{result.remediation.headline.action}</p>
          <p className="text-[11px] text-ink3 mt-1.5">Evidence: {result.remediation.headline.evidence}</p>
          {result.remediation.headline.targetKeyPoint ? (
            <p className="text-[11px] text-ink3 mt-1">
              Restudy: {result.remediation.headline.targetKeyPoint}
            </p>
          ) : null}
        </div>
      ) : null}

      {result.workingAnalysis?.some((row) => row.firstIncorrectStep != null || row.methodMarksAwarded + row.unitMarksAwarded + row.precisionMarksAwarded + row.followThroughMarksAwarded > 0) ? (
        <div className="mt-4 card card-2 p-3 bg-surface2" role="status">
          <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Working check</p>
          {result.workingAnalysis.filter((row) => row.firstIncorrectStep != null || row.methodMarksAwarded + row.unitMarksAwarded + row.precisionMarksAwarded + row.followThroughMarksAwarded > 0).map((row) => {
            const markedPart = result.marked.find((m) => m.partId === row.partId);
            // A part that earned full marks has no divergence worth reporting.
            const fullMarks = markedPart != null && markedPart.awarded >= markedPart.max;
            const partLabel = question.parts.find((p) => p.id === row.partId)?.label;
            return (
            <p key={row.partId} className="text-xs text-ink2 mt-1">
              {partLabel && result.workingAnalysis!.length > 1 ? `${partLabel}: ` : ""}
              {row.firstIncorrectStep != null && !fullMarks ? `First divergence at step ${row.firstIncorrectStep + 1}: ${row.firstErrorKind.replace(/-/g, " ")}. ` : "Working is consistent. "}
              {[row.methodMarksAwarded ? `${row.methodMarksAwarded} method` : "", row.followThroughMarksAwarded ? `${row.followThroughMarksAwarded} follow-through` : "", row.errorCarriedForward ? "error carried forward" : "", row.unitMarksAwarded ? `${row.unitMarksAwarded} unit` : "", row.precisionMarksAwarded ? `${row.precisionMarksAwarded} precision` : ""].filter(Boolean).join(", ")}
            </p>
            );
          })}
        </div>
      ) : null}

      <section className="mt-4" aria-labelledby={`marked-points-${question.id}`}>
      <h3 id={`marked-points-${question.id}`} className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">
        {anyMissed ? "What you missed" : "What earned the marks"}
      </h3>
      <div className="mt-2 space-y-4">
        {result.marked.map((marked) => {
          const part = question.parts.find((p) => p.id === marked.partId);
          return (
            <div key={marked.partId}>
              {question.parts.length > 1 ? (
                <p className="text-sm font-semibold text-ink">
                  {part?.label || "Answer"} — {marked.awarded}/{marked.max}
                </p>
              ) : null}
              {marked.missedPoints.length ? (
                <ul className="mt-1.5 space-y-1" aria-label="Missed">
                  {marked.missedPoints.map((point, i) => (
                    <li key={i} className="text-xs text-danger flex gap-1.5">
                      <MissedIcon size={ICON_SIZE.sm} aria-hidden className="shrink-0 mt-px" />
                      <span><span className="sr-only">Missed: </span>{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {marked.creditedPoints.length ? (
                <ul className="mt-1.5 space-y-1" aria-label="Credited">
                  {marked.creditedPoints.map((point, i) => (
                    <li key={i} className="text-xs text-success flex gap-1.5">
                      <CreditedIcon size={ICON_SIZE.sm} aria-hidden className="shrink-0 mt-px" />
                      <span><span className="sr-only">Credited: </span>{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {answers && part && question.kind !== "mcq" && marked.max === 6 && part.marks === 6 ? (
                <QerLevelCard question={question} part={part} marked={marked} answer={answers[part.id] ?? ""} />
              ) : null}
              {answers && part && question.kind !== "mcq" && marked.max >= 4 ? (
                <LongAnswerFeedbackCard
                  question={question}
                  part={part}
                  marked={marked}
                  answer={answers[part.id] ?? ""}
                  markConfidence={result.confidence}
                  escalated={Boolean(result.escalation)}
                />
              ) : null}
              {improvableAnswers && part && question.kind !== "mcq" && marked.awarded < marked.max ? (
                <ImproveAnswer question={question} part={part} marked={marked} original={improvableAnswers[part.id] ?? ""} />
              ) : null}
              {marked.comment && !commentRestatesMarkedPoints(marked) ? <p className="text-xs text-ink3 mt-1.5">{marked.comment}</p> : null}
              {attempt ? <FlagThisMark attempt={attempt} part={marked} /> : null}
              {marked.evidence?.length ? (
                <details className="mt-2">
                  <summary className="text-xs text-ink2 cursor-pointer select-none">Evidence for each mark</summary>
                  <p className="text-[11px] text-ink3 mt-1.5">Matched locally against your answer and the mark scheme.</p>
                  <ul className="mt-2 space-y-2">
                    {marked.evidence.map((item, i) => {
                      const tone = item.status === "credited" ? "success" : item.status === "missed" ? "danger" : "review";
                      const label = item.status === "credited" ? "awarded" : item.status === "missed" ? "not awarded" : "unreported";
                      return (
                        <li key={`${item.point}:${i}`} className="card card-2 p-2.5 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Pill tone={tone}>{label}</Pill>
                            <Pill>{item.evidenceStrength} evidence</Pill>
                          </div>
                          <p className="text-ink2 mt-1.5">{item.point}</p>
                          <p className="text-ink3 mt-1">{item.explanation}</p>
                          {item.evidence ? (
                            <p className="text-ink3 mt-1">
                              Submitted text: <span className="text-ink2">“{item.evidence}”</span>
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ) : null}
              {part?.modelAnswer ? (
                <details className="mt-2">
                  <summary className="text-xs text-ink2 cursor-pointer select-none">Model answer</summary>
                  <RichText className="mt-1.5 text-sm">{part.modelAnswer}</RichText>
                </details>
              ) : null}
            </div>
          );
        })}
      </div>
      </section>

      <div className="mt-4 pt-4 border-t border-line space-y-3">
        {gaps.length ? <WhyMarksWent gaps={gaps} multiPart={question.parts.length > 1} /> : null}
        {taught && relearn ? (
          // A wrong option says the idea needs learning, though not what was misunderstood.
          <RepairTeaching key={relearn.specPointId} question={question} relearn={relearn} repair={gaps[0]?.gap.repair ?? (question.kind === "mcq" ? "learn" : null)} teaching={taught.teaching} />
        ) : null}
        {feedbackText ? <RichText className="text-sm">{feedbackText}</RichText> : null}
        {/* Outside a check, a lost mark gets ONE next step; the guiding question,
            fix list, optional drill and the rest of the repair plan sit under
            "More help with this answer". Inside a check the deferral line
            below is the one next step. */}
        {marksLost && !inDiagnostic ? (
          <PracticeNextStep
            question={question}
            marked={result.marked}
            answers={answers}
            remediation={result.remediation}
            actions={actions}
            nextAction={result.nextAction}
            uncertainCause={uncertainCause}
            techniqueRepair={techniqueRepair}
            techniqueShapeSuggestion={techniqueShapeSuggestion}
            showSocratic={showSocratic}
            showMistakesLogged={!result.retest}
            relearnOverride={relearn}
            gap={leadGap ? {
              kind: leadGap.gap.kind,
              repair: leadGap.gap.repair,
              certainty: leadGap.gap.certainty,
              topicId: relearn?.topicId ?? question.topicIds[0] ?? question.subjectId,
              specPointId: relearn?.specPointId ?? question.parts.find((part) => part.id === leadGap.partId)?.specPointIds?.[0] ?? null,
              taughtInPlace: Boolean(taught && relearn),
              canRewrite: Boolean(improvableAnswers),
            } : null}
          />
        ) : null}
        {awarded < question.totalMarks && inDiagnostic ? (
          <p className="text-xs text-ink2" data-testid="diagnostic-repair-deferred">
            Revise plans the repair for this when the check is finished, using all of your answers, not just this one.
          </p>
        ) : marksLost ? null : (
          // Full marks is only "proven" when the recovery ledger says this
          // attempt was the delayed proof of an earlier loss (marksProvenByAttempt).
          // Otherwise the same score is practice, and says why.
          proved
            ? (
              // The "passed" banner renders no link; href is required by the type only.
              <ProofCheckBanner
                topicTitle={provedTopic}
                href={`/adaptive-session?topic=${encodeURIComponent(question.topicIds[0] ?? question.subjectId)}&start=1`}
                state="passed"
              />
            ) : (
              // What the student did, then separately what Revise can claim
              // about it (src/domain/full-marks-reading.ts). Unaided on a new
              // question, a familiar one, and a helped one are three
              // different events and used to read as the same sentence.
              <div className="rounded-lg border border-accent bg-accentsoft px-3 py-2.5 space-y-1.5" aria-label="What this answer shows" data-testid="full-marks-reading" data-full-marks={fullMarksReading?.kind ?? "unknown"}>
                <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">What this answer shows</p>
                <p className="text-sm font-semibold text-ink">{fullMarksReading?.headline ?? result.nextAction.label}</p>
                <p className="text-sm text-ink2">{fullMarksReading?.detail ?? result.nextAction.why}</p>
                <p className="text-[11px] text-ink3">
                  {fullMarksReading?.claim ?? (reviewedQuestion
                    ? "Recorded as a correct answer. It becomes proof once the same skill holds on a different reviewed question, unaided, after a delay."
                    : "Recorded as practice, not proof: this question has not been checked by a teacher yet, so Revise cannot vouch for it.")}
                </p>
                {/* An ordinary adaptive session: practice, as the line above says.
                    It used to carry &proof=1, which nothing reads, and log a
                    proof attempt that never happened. */}
                {/* Inside a check there is no way out of it from here: the check moves on. */}
                {inDiagnostic ? null : fullMarksReading?.kind === "supported" ? (
                  <ButtonLink
                    href={gapPracticeHref(question.topicIds[0] ?? question.subjectId, "unaided", question.parts[0]?.specPointIds?.[0] ?? null)}
                    size="sm"
                    variant="secondary"
                    onClick={() => captureProductEvent("recommendation.accepted", { kind: "unaided-after-support" })}
                  >
                    Try a fresh one without help
                  </ButtonLink>
                ) : (
                  <ButtonLink
                    href={`/adaptive-session?topic=${encodeURIComponent(question.topicIds[0] ?? question.subjectId)}&start=1`}
                    size="sm"
                    variant="secondary"
                    onClick={() => captureProductEvent("recommendation.accepted", { kind: "unseen-practice" })}
                  >
                    Try an unseen question
                  </ButtonLink>
                )}
              </div>
            )
        )}
      </div>
    </Panel>
  );
}
