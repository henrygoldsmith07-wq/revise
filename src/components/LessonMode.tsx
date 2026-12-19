"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { buildRoadmapLessons, roadmapLessonIndex } from "@/content/lessons";
import { allTopics, getSubject, unitsFor } from "@/domain/curriculum";
import type { Topic } from "@/domain/types";
import type { RoadmapLessonEntry } from "@/content/lessons";
import { AchievementIcon, CreditedIcon, MissedIcon, StreakIcon, ICON_SIZE } from "./icons";
import { RichText } from "./RichText";
import { useShortcuts } from "./shortcuts";
import { Button, ButtonLink, EmptyState, Panel, Pill, ProgressBar, cx } from "./ui";
import { WorkedSteps } from "./WorkedSteps";
import { lessonPracticeHref } from "@/domain/practice-next-step";
import { useStoreFields } from "@/state/store";
import { useLessonRunner } from "./use-lesson-runner";

const STEP_META = {
  overview: { label: "Big picture", tone: "accent" },
  core: { label: "Key idea", tone: "accent" },
  trap: { label: "Common trap", tone: "review" },
  misconception: { label: "Fix a misconception", tone: "danger" },
} as const;

type LessonEntry = RoadmapLessonEntry;

function recallPrompt(step: NonNullable<LessonEntry["lesson"]["steps"]>[number]): string {
  switch (step.kind) {
    case "overview":
      return "Without looking back, what is this topic or checkpoint about? Give the one-sentence big picture.";
    case "trap":
      return "What wording or move should you avoid, and what would you say instead?";
    case "misconception":
      return "What is the tempting wrong idea, and what is the corrected explanation?";
    case "core":
    default:
      return "Write the key idea in one clear sentence, including the condition or consequence the examiner rewards.";
  }
}

// Lesson mode: learn a topic from zero before drilling it with flashcards.
// Steps are derived from authored curriculum data; an active-recall attempt
// and any check question gate progress so reading stays active instead of
// passive. Completion and the lesson streak live in the synced store (one row
// per user), so progress follows the student across devices instead of sitting
// in per-device localStorage. The lesson route is deliberately written and
// interactive: every checkpoint teaches, retrieves and applies the idea.

export function LessonMode({
  topics,
  onExit,
  initialTopicId,
  initialCheckpointId,
  onActiveChange,
}: {
  topics: Topic[];
  onExit: () => void;
  onActiveChange?: (active: boolean) => void;
  /** Optional deep link used by mock preparation to open a tested topic. */
  initialTopicId?: string;
  /** Spec point id within `initialTopicId`: opens that checkpoint instead of the topic's first. */
  initialCheckpointId?: string;
}) {
  const lessons = useMemo<LessonEntry[]>(() => buildRoadmapLessons(topics), [topics]);
  const initialLessonIdx = useMemo(
    () => roadmapLessonIndex(lessons, initialTopicId, initialCheckpointId),
    [initialCheckpointId, initialTopicId, lessons],
  );

  const store = useStoreFields("completeLesson", "lessonProgress", "settings");
  const { lessonProgress, completeLesson } = store;
  const completed = lessonProgress.completed;
  const streak = lessonProgress.streak;
  const currentSubjectId = topics[0]?.subjectId ?? null;
  const roadmapUnits = useMemo(
    () =>
      (currentSubjectId ? unitsFor(currentSubjectId) : [])
        .map((unit) => ({
          unit,
          entries: lessons
            .map((entry, index) => ({ entry, index }))
            .filter(({ entry }) => entry.topic.unitId === unit.id),
        }))
        .filter((group) => group.entries.length > 0),
    [currentSubjectId, lessons],
  );
  const run = useLessonRunner({ lessons, initialLessonIdx, completed, completeLesson });
  const {
    activeIdx,
    lesson,
    step,
    stepIdx,
    summary,
    chosen,
    recallDone,
    hasCheck,
    checkAnswered,
    isLast,
    currentRecallDraft,
    nextIdx,
    isEntryComplete,
    isApplicationRevealed,
    startLesson,
    exitLesson,
    advance,
    goBack,
    answer,
    revealRecall,
    finishLesson,
    continueFromSummary,
    updateRecallDraft,
    revealApplication,
    completeTask,
  } = run;
  // When this subject is finished, point at the next enrolled subject that
  // still has lessons left, in curriculum order — momentum over dead ends.
  // Recomputed on render: it only matters on the summary screen, where the
  // loop over enrolled subjects is trivially cheap.
  let upNextSubject: { subjectId: string; name: string; remaining: number } | null = null;
  if (nextIdx === null) {
    for (const sid of store.settings.subjectIds) {
      if (sid === currentSubjectId) continue;
      const remaining = buildRoadmapLessons(allTopics([sid])).filter(
        (entry) => !isEntryComplete(entry),
      ).length;
      if (remaining > 0) {
        upNextSubject = { subjectId: sid, name: getSubject(sid)?.name ?? sid, remaining };
        break;
      }
    }
  }
  const router = useRouter();

  // Keyboard: 1-4 answer the current question, Enter continues, Backspace
  // steps back, Esc leaves the lesson. Registered through the shared shortcut
  // registry so the keys show up in the global `?` sheet.
  const answerKeys = lesson && !summary && step?.check ? step.check.options.map((_, oi) => String(oi + 1)) : [];
  useShortcuts(
    [
      ...answerKeys.map((key) => ({
        key,
        group: "Lesson",
        label: `Answer option ${key}`,
        disabled: !lesson || !!summary || !step?.check || !recallDone || checkAnswered,
        run: () => answer(Number(key) - 1),
      })),
      {
        key: "enter",
        group: "Lesson",
        label: summary
          ? "Next lesson"
          : !recallDone
            ? currentRecallDraft.trim()
              ? "Reveal recall answer"
              : "Write your recall"
            : checkAnswered
              ? isLast
                ? "Finish lesson"
                : "Continue"
              : "Continue",
        disabled: !lesson || (!summary && (!recallDone ? !currentRecallDraft.trim() : !checkAnswered)),
        run: summary ? continueFromSummary : !recallDone ? revealRecall : advance,
      },
      {
        key: "backspace",
        group: "Lesson",
        label: "Previous step",
        disabled: !lesson || !!summary || stepIdx === 0,
        run: goBack,
      },
      {
        key: "escape",
        group: "Lesson",
        label: "Exit lesson",
        disabled: !lesson,
        run: exitLesson,
      },
    ],
    [advance, answer, checkAnswered, continueFromSummary, currentRecallDraft, exitLesson, goBack, isLast, lesson, recallDone, revealRecall, step, stepIdx, summary],
  );

  const lessonHeadingRef = useRef<HTMLHeadingElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    onActiveChange?.(activeIdx !== null);
  }, [activeIdx, onActiveChange]);

  // Step changes replace the focused control and can leave a phone mid-page.
  // Return to the new heading without animated scrolling or taking focus on answer reveals.
  useEffect(() => {
    if (activeIdx === null) return;
    const heading = summary ? summaryHeadingRef.current : stepHeadingRef.current ?? lessonHeadingRef.current;
    if (!heading) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    heading.focus({ preventScroll: true });
  }, [activeIdx, stepIdx, summary]);

  if (!lessons.length) {
    return (
      <div className="max-w-2xl mx-auto">
        <EmptyState title="No lessons available" body="Pick a topic with authored key points first." />
      </div>
    );
  }

  // ---- Completion summary ------------------------------------------------
  if (lesson && summary) {
    const perfect = summary.total > 0 && summary.correct === summary.total;
    const next = nextIdx !== null ? lessons[nextIdx] : null;
    const recap = lesson.recap ?? lesson.steps.filter((candidate) => candidate.kind === "core").map((candidate) => candidate.takeaway);
    // Reading a lesson is not answering a question. The summary used to offer
    // only the next lesson; it now leads to one exam question on this point,
    // with no hints, and the next lesson comes second.
    const practiceHref = lesson.specPointId ? lessonPracticeHref(lesson.topicId, lesson.specPointId) : null;
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Lesson complete</p>
            <h2 ref={summaryHeadingRef} tabIndex={-1} className="text-lg font-semibold focus:outline-none">{lesson.title}</h2>
          </div>
          <Button size="sm" variant="ghost" onClick={exitLesson}>
            Exit
          </Button>
        </div>

        <Panel className="space-y-5 text-center py-8">
          <div className="bubble-in mx-auto w-14 h-14 rounded-full bg-successsoft text-success flex items-center justify-center">
            <AchievementIcon size={ICON_SIZE.lg} />
          </div>
          <div>
            <p className="text-lg font-semibold text-ink">
              {summary.total === 0 ? "Outline done." : perfect ? "All lesson checks passed." : "Lesson done — review the misses below."}
            </p>
            {summary.total ? (
              <p className="text-sm text-ink3 mt-1">
                {summary.correct} of {summary.total} check questions correct
              </p>
            ) : null}
          </div>

          {practiceHref ? (
            <div className="text-left rounded-lg border border-line bg-surface2 px-3 py-3" data-testid="lesson-practice-handoff">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Now try it in a question</p>
              <p className="mt-1 text-sm text-ink2">
                Finishing a lesson shows you have read it, not that you can do it. One exam question from this topic, with no hints, starting with this
                point where Revise has one. Practice, not proof.
              </p>
              <ButtonLink href={practiceHref} variant="primary" size="md" className="mt-3 w-full sm:w-auto">
                Try an exam question on this
              </ButtonLink>
            </div>
          ) : null}

          {lesson.learningObjectives?.length ? (
            <div className="text-left rounded-lg border border-accent/30 bg-accentsoft/30 px-3 py-3">
              <p className="text-[11px] uppercase tracking-wide text-accent font-semibold">This lesson covered</p>
              <ul className="mt-2 space-y-1.5">
                {lesson.learningObjectives.map((objective, index) => (
                  <li key={`${lesson.id}:objective:${index}`} className="flex items-start gap-2 text-sm text-ink2">
                    <span className="mt-1 text-accent" aria-hidden="true">•</span>
                    <RichText className="text-sm text-ink2">{objective}</RichText>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {summary.missed.length ? (
            <ul className="text-left space-y-2 max-w-md mx-auto">
              {summary.missed.map((m, i) => (
                <li key={i} className="text-xs border border-line rounded-lg px-3 py-2">
                  <RichText className="text-sm text-success">{`✓ ${m.answer}`}</RichText>
                  <RichText className="mt-1 text-ink3">{m.body}</RichText>
                  <RichText className="mt-2 text-ink2">{m.explanation}</RichText>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Pill tone="accent" className="inline-flex items-center gap-1.5">
              <StreakIcon size={ICON_SIZE.sm} />
              {streak.count}-day streak
            </Pill>
          </div>

          {recap.length ? (
            <div className="text-left space-y-3 pt-4 border-t border-line">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Lesson recap</p>
                <p className="text-sm text-ink2 mt-1">Keep these ideas together; they are the spine of your answer.</p>
              </div>
              <ol className="space-y-2">
                {recap.map((point, index) => (
                  <li key={`${lesson.id}:recap:${index}`} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accentsoft text-[11px] font-semibold text-accent">
                      {index + 1}
                    </span>
                    <RichText className="text-sm text-ink2">{point}</RichText>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {next ? (
            <div className="pt-2 border-t border-line">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Up next</p>
              <p className="text-sm font-medium text-ink mt-1">{next.lesson.title}</p>
              <p className="text-xs text-ink3 mt-0.5">{next.topic.title}</p>
              <Button variant={practiceHref ? "secondary" : "primary"} className="mt-3" onClick={continueFromSummary}>
                Start next lesson
              </Button>
            </div>
          ) : upNextSubject ? (
            <div className="pt-2 border-t border-line">
              <p className="text-sm text-ink3">All lessons in this subject are complete.</p>
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mt-3">Next subject</p>
              <p className="text-sm font-medium text-ink mt-1">
                {upNextSubject.name} — {upNextSubject.remaining} {upNextSubject.remaining === 1 ? "lesson" : "lessons"} left
              </p>
              <Button
                variant="primary"
                className="mt-3"
                onClick={() => router.push(`/lesson?subject=${encodeURIComponent(upNextSubject.subjectId)}`)}
              >
                Switch to {upNextSubject.name}
              </Button>
            </div>
          ) : (
            <div className="pt-2 border-t border-line">
              <p className="text-sm text-ink3">All lessons in your subjects are complete.</p>
              <Button variant="primary" className="mt-3" onClick={exitLesson}>
                Back to lessons
              </Button>
            </div>
          )}
        </Panel>
      </div>
    );
  }

  // ---- Active lesson -----------------------------------------------------
  if (lesson && step) {
    // The authored takeaway is available after the student has made a recall
    // attempt. The multiple-choice explanation is still held until an option
    // is selected, so both retrieval and application remain active.
    const checkReveal = hasCheck && chosen !== undefined;
    const stepMeta = STEP_META[step.kind];
    const selectedCorrect = Boolean(step.check && chosen === step.check.correctIndex);
    const isProcessExplanation = step.explanationMode === "process";
    // What the disabled Next button says is still to do on this step.
    const pendingTask = step.task === "worked" ? "Show every step first" : step.task === "apply" ? "Write your answer first" : step.task === "reveal" ? "Show the key points first" : "Complete active recall";
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Lesson</p>
            <h2 ref={lessonHeadingRef} tabIndex={-1} className="text-lg font-semibold focus:outline-none">{lesson.title}</h2>
            {/* Said once, on the first step; after that the step itself comes first on a phone. */}
            {stepIdx === 0 ? <p className="text-xs text-ink3 mt-1 max-w-xl whitespace-pre-line">{lesson.intro}</p> : null}
          </div>
          <Button size="sm" variant="ghost" onClick={exitLesson}>
            Exit
          </Button>
        </div>
        <ProgressBar value={(stepIdx + 1) / lesson.steps.length} label="Lesson progress" />

        {lesson.outline ? (
          <p className="rounded-lg border border-review/40 bg-reviewsoft px-3 py-2 text-xs font-medium text-ink" role="note" data-testid="lesson-outline-note">
            Outline only: Revise has not written teaching for this checkpoint yet. It shows what the specification asks and
            the key points Revise has on it; learn the idea itself from your notes or textbook.
          </p>
        ) : lesson.teachingReview === "not-teacher-reviewed" && stepIdx > 0 ? (
          <p className="text-[11px] text-ink3" role="note" data-testid="lesson-review-state">
            <span className="font-semibold">Not yet teacher-reviewed.</span> If it disagrees with your notes, go with your notes.
          </p>
        ) : lesson.teachingReview === "not-teacher-reviewed" ? (
          <p className="rounded-lg border border-line bg-surface2 px-3 py-2 text-xs text-ink2" role="note" data-testid="lesson-review-state">
            <span className="font-semibold text-ink">Not yet teacher-reviewed.</span> Revise wrote this lesson and no teacher
            has checked it yet. If anything disagrees with your notes or textbook, go with those. Finishing it is practice, not proof.
          </p>
        ) : null}

        {/* An outline's first step states its one requirement itself; a success-criteria panel would only repeat it. */}
        {stepIdx === 0 && lesson.learningObjectives?.length && !lesson.outline ? (
          <Panel className="space-y-3 border-accent/30 bg-accentsoft/20">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-accent font-semibold">Your success criteria</p>
                <p className="mt-1 text-sm text-ink2">By the end, you should be able to do these things without looking back.</p>
              </div>
              {lesson.estimatedMinutes ? <Pill tone="accent">~{lesson.estimatedMinutes} min</Pill> : null}
            </div>
            <ul className="space-y-1.5">
              {lesson.learningObjectives.map((objective, index) => (
                <li key={`${lesson.id}:active-objective:${index}`} className="flex items-start gap-2 text-sm text-ink2">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-onaccent" aria-hidden="true">
                    {index + 1}
                  </span>
                  <RichText className="text-sm text-ink2">{objective}</RichText>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}

        {/* keyed by step id so each new step re-mounts and plays the enter animation */}
        <Panel key={step.id} className="space-y-4 app-enter">
          <div className="flex items-center justify-between gap-3">
            <Pill tone={stepMeta.tone}>{step.task === "worked" ? "Worked example" : step.task === "apply" ? "Exam question" : step.task === "reveal" || step.task === "read" ? "The point" : stepMeta.label}</Pill>
            <span className="text-[11px] text-ink3 tabular-nums">
              {lesson.steps[0]?.kind !== "overview"
                ? `Step ${stepIdx + 1} of ${lesson.steps.length}`
                : stepIdx === 0 ? "Orientation" : `Step ${stepIdx} of ${lesson.steps.length - 1}`}
            </span>
          </div>
          {step.title !== lesson.title ? (
            <h3 ref={stepHeadingRef} tabIndex={-1} className="text-base sm:text-lg font-semibold tracking-tight text-ink focus:outline-none">{step.title}</h3>
          ) : null}

          {step.task === "worked" ? (
            <WorkedSteps worked={{ prompt: step.body, steps: step.explanationSteps, answer: step.workedAnswer ?? "" }} onDone={completeTask} />
          ) : (
            <RichText className="text-base text-ink">{step.body}</RichText>
          )}

          {step.objective ? (
            <div className="rounded-lg border border-line bg-surface2/60 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">What you should be able to do</p>
              <RichText className="mt-1 text-sm text-ink2">{step.objective}</RichText>
            </div>
          ) : null}

          {step.task === "reveal" && !recallDone ? (
            // Retrieval before reading: what the student can already say about
            // the requirement, then the key points Revise has on it.
            <div className="rounded-lg border border-accent/30 bg-accentsoft/30 px-3 py-3" data-testid="lesson-reveal">
              <p className="text-sm font-medium text-ink">Before you look: say what you already know about this, in a sentence or two.</p>
              <Button variant="primary" size="sm" className="mt-2" onClick={completeTask}>
                Show the key points
              </Button>
            </div>
          ) : null}

          {step.task === "worked" || (step.task && !step.explanationSteps.length) || (step.task === "reveal" && !recallDone) ? null : (
          <div className="pt-4 border-t border-line">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">
                {step.task === "reveal" ? "Key points Revise has on this" : isProcessExplanation ? "How it works" : "Break it down"}
              </p>
              {isProcessExplanation ? <Pill tone="accent">Follow in order</Pill> : null}
            </div>
            {isProcessExplanation ? (
              <p className="mt-1 text-xs text-ink3">
                Break it down from the starting condition, through each change, to the final result.
              </p>
            ) : null}
            <ol
              className="mt-2 space-y-2.5"
              aria-label={isProcessExplanation ? "Process steps" : "Explanation steps"}
            >
              {step.explanationSteps.map((line, index) => (
                <li key={`${step.id}:explanation:${index}`} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface2 text-[11px] font-semibold text-ink3">
                    {index + 1}
                  </span>
                  <RichText className="text-sm text-ink2">{line}</RichText>
                </li>
              ))}
            </ol>
          </div>
          )}

          {step.examLink ? (
            <div className="rounded-lg border border-line bg-surface2/50 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">Exam link</p>
              <RichText className="text-xs text-ink2 mt-1">{step.examLink}</RichText>
            </div>
          ) : null}

          {step.task ? null : (
          <div className="rounded-lg border border-accent/30 bg-accentsoft/30 px-3 py-3 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-accent font-semibold">Active recall</p>
                <p className="text-sm font-medium text-ink mt-1">{recallPrompt(step)}</p>
                <p className="text-xs text-ink3 mt-1">Retrieve the idea first, then compare your wording with the model takeaway.</p>
              </div>
              <Pill tone="accent">Answer first</Pill>
            </div>
            {!recallDone ? (
              <>
                <textarea
                  value={currentRecallDraft}
                  onChange={(event) => updateRecallDraft(step.id, event.target.value)}
                  rows={3}
                  placeholder="Write what you remember…"
                  aria-label="Your active recall answer"
                  className="field text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="primary" size="sm" onClick={revealRecall} disabled={!currentRecallDraft.trim()}>
                    Show model answer
                  </Button>
                  <span className="text-[11px] text-ink3">Your answer stays on this device for this lesson only.</span>
                </div>
              </>
            ) : (
              <div role="status" aria-live="polite" className="rounded-lg border border-success/30 bg-successsoft/50 px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-wide text-success font-semibold">Now compare</p>
                <RichText className="text-sm text-ink mt-1">{step.takeaway}</RichText>
              </div>
            )}
          </div>
          )}

          {step.check ? (
            <div className="space-y-3 pt-4 border-t border-line">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Check your understanding</p>
                  <p className="text-xs text-ink3 mt-0.5">Choose the best answer, then read the explanation.</p>
                </div>
                <Pill tone="accent">Quick check</Pill>
              </div>
              <RichText className="text-sm font-medium text-ink">{step.check.question}</RichText>
              <ul className="space-y-2">
                {step.check.options.map((option, oi) => {
                  const isChosen = chosen === oi;
                  const isCorrect = oi === step.check!.correctIndex;
                  return (
                    <li key={oi}>
                      <button
                        disabled={!recallDone || checkReveal}
                        onClick={() => answer(oi)}
                        aria-pressed={isChosen}
                        className={cx(
                          "w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors flex items-center gap-2",
                          checkReveal
                            ? isCorrect
                              ? "border-success text-success"
                              : isChosen
                                ? "border-danger text-danger"
                                : "border-line text-ink3"
                          : "border-line hover:border-ink3 text-ink2",
                        )}
                      >
                        <span className="text-[11px] font-mono text-ink3 shrink-0">{oi + 1}</span>
                        <span className="min-w-0 flex-1">{option}</span>
                        {checkReveal && isCorrect ? <CreditedIcon size={ICON_SIZE.md} aria-hidden className="ml-auto shrink-0" /> : null}
                        {checkReveal && isChosen && !isCorrect ? <MissedIcon size={ICON_SIZE.md} aria-hidden className="ml-auto shrink-0" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {checkReveal ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={cx(
                    "rounded-lg border px-3 py-2.5",
                    selectedCorrect ? "border-success/40 bg-successsoft/50" : "border-review/40 bg-reviewsoft/50",
                  )}
                >
                  <p className={cx("text-sm font-semibold", selectedCorrect ? "text-success" : "text-review")}>
                    {selectedCorrect ? "Correct — you have the idea." : "Not quite — let’s fix it."}
                  </p>
                  <RichText className="text-sm text-ink2 mt-1">{step.check.explanation}</RichText>
                </div>
              ) : null}
            </div>
          ) : step.task ? null : (
            <div className="rounded-lg border border-line bg-surface2/50 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">Pause and say it back</p>
              <p className="text-sm text-ink2 mt-1">
                Explain the idea aloud or in your head without looking. When it feels clear, continue to the next step.
              </p>
            </div>
          )}

          {step.examTechnique ? (
            <div className="rounded-lg border border-line bg-surface2/50 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">Exam technique</p>
              <RichText className="mt-1 text-sm text-ink2">{step.examTechnique}</RichText>
            </div>
          ) : null}

          {step.application && step.task === "apply" ? (
            // The step's one task: write the answer, then compare. The prompt
            // is the step's own text above, so it is not printed twice.
            <div className="space-y-3 rounded-lg border border-accent/30 bg-accentsoft/20 px-3 py-3" data-testid="lesson-apply">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-accent font-semibold">Your answer</p>
                <p className="mt-1 text-sm font-medium text-ink">Write it as you would in the exam, then compare it with the model.</p>
              </div>
              {!recallDone ? (
                <>
                  <textarea
                    value={currentRecallDraft}
                    onChange={(event) => updateRecallDraft(step.id, event.target.value)}
                    rows={5}
                    placeholder="Your answer…"
                    aria-label="Your answer to the exam question"
                    className="field text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="primary" size="sm" onClick={revealRecall} disabled={!currentRecallDraft.trim()}>
                      Compare with the model answer
                    </Button>
                    <span className="text-[11px] text-ink3">Not marked or saved: you judge it against the checklist.</span>
                  </div>
                </>
              ) : (
                <div role="status" aria-live="polite" className="space-y-3">
                  <div className="rounded-lg border border-line bg-surface px-3 py-2.5">
                    <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">You wrote</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-ink2">{currentRecallDraft}</p>
                  </div>
                  <div className="space-y-3 rounded-lg border border-success/30 bg-successsoft/40 px-3 py-2.5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-success font-semibold">Model answer</p>
                      <RichText className="mt-1 text-sm text-ink2">{step.application.modelAnswer}</RichText>
                    </div>
                    <div className="border-t border-success/20 pt-2.5">
                      <p className="text-[10px] uppercase tracking-wide text-success font-semibold">Compare your answer against each point</p>
                      <ul className="mt-1.5 space-y-1">
                        {step.application.successCriteria.map((criterion, index) => (
                          <li key={`${step.id}:criterion:${index}`} className="flex items-start gap-2 text-xs text-ink2">
                            <span className="text-ink3" aria-hidden="true">•</span>
                            <RichText className="text-xs text-ink2">{criterion}</RichText>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : step.application ? (
            <div className="space-y-3 rounded-lg border border-accent/30 bg-accentsoft/20 px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-accent font-semibold">Apply it</p>
                  <p className="mt-1 text-sm font-medium text-ink">Try the answer before you reveal the model.</p>
                </div>
                {step.application.commandWord ? <Pill tone="accent">{step.application.commandWord}</Pill> : null}
              </div>
              <RichText className="text-sm text-ink2">{step.application.prompt}</RichText>
              {!isApplicationRevealed(step.id) ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => revealApplication(step.id)}
                >
                  Reveal model answer
                </Button>
              ) : (
                <div role="status" aria-live="polite" className="space-y-3 rounded-lg border border-success/30 bg-successsoft/40 px-3 py-2.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-success font-semibold">Model answer</p>
                    <RichText className="mt-1 text-sm text-ink2">{step.application.modelAnswer}</RichText>
                  </div>
                  <div className="border-t border-success/20 pt-2.5">
                    <p className="text-[10px] uppercase tracking-wide text-success font-semibold">Compare your answer against each point</p>
                    <ul className="mt-1.5 space-y-1">
                      {step.application.successCriteria.map((criterion, index) => (
                        <li key={`${step.id}:criterion:${index}`} className="flex items-start gap-2 text-xs text-ink2">
                          <span className="text-ink3" aria-hidden="true">•</span>
                          <RichText className="text-xs text-ink2">{criterion}</RichText>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </Panel>

        <div className="flex items-center justify-between gap-3">
          <Button size="sm" variant="ghost" disabled={stepIdx === 0} onClick={goBack}>
            Back
          </Button>
          {isLast ? (
            <Button variant="primary" onClick={finishLesson} disabled={!checkAnswered}>
              {checkAnswered ? "Finish lesson" : recallDone ? "Answer the check" : pendingTask}
            </Button>
          ) : (
            <Button variant="primary" disabled={!checkAnswered} onClick={advance}>
              {checkAnswered ? "Next" : recallDone ? "Choose an answer" : pendingTask}
            </Button>
          )}
        </div>
        {/* Key names only: the whole line is noise on a touchscreen. */}
        <p className="kbd-hint text-[11px] text-ink3 text-center">
          {hasCheck ? (
            <>
              <kbd className="font-mono px-1 py-0.5 rounded border border-line bg-surface2">1–4</kbd> answer ·{" "}
            </>
          ) : null}
          <kbd className="font-mono px-1 py-0.5 rounded border border-line bg-surface2">Enter</kbd> continue ·{" "}
          <kbd className="font-mono px-1 py-0.5 rounded border border-line bg-surface2">Esc</kbd> exit
        </p>
      </div>
    );
  }

  // ---- Learning roadmap ---------------------------------------------------
  const doneCount = lessons.filter(isEntryComplete).length;
  // Mirror the summary's "Up next" on the roadmap: one glanceable resume card
  // instead of making the student scan for the first unfinished lesson. A
  // A topic is complete only after its guided written checkpoint is complete.
  const firstIncomplete = lessons.findIndex((entry) => !isEntryComplete(entry));
  const resumeIdx = firstIncomplete === -1 ? 0 : firstIncomplete;
  const resumeLabel =
    doneCount === 0
      ? "Start your first lesson"
      : firstIncomplete === -1
        ? "Review from the start"
        : "Continue where you left off";
  const overallProgress = lessons.length ? doneCount / lessons.length : 0;
  const roadmapTitle = currentSubjectId ? `${getSubject(currentSubjectId)?.name ?? "Subject"} roadmap` : "Learning roadmap";
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <button
        type="button"
        onClick={() => startLesson(resumeIdx)}
        className="group w-full rounded-2xl border-2 border-accent/50 bg-surface2 px-4 py-4 text-left shadow-sm transition hover:border-accent hover:bg-surface sm:px-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-onaccent shadow-[0_3px_0_var(--accent)]" aria-hidden="true">
              {firstIncomplete === -1 ? "↻" : "▶"}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-bold">{resumeLabel}</p>
              <p className="mt-0.5 truncate text-sm font-bold text-ink">{lessons[resumeIdx]?.lesson.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-ink2">
                {lessons[resumeIdx]?.topic.title} · {lessons[resumeIdx]?.lesson.focus}
              </p>
            </div>
          </div>
          <span className="shrink-0 text-sm font-bold text-ink transition-transform group-hover:translate-x-0.5">
            {firstIncomplete === -1 ? "Review" : "Start"} <span aria-hidden="true">→</span>
          </span>
        </div>
      </button>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface2">
        {/* Tinted, not inverted: a full-bleed bg-accent header became a solid
            white slab in dark mode. */}
        <div className="border-b border-line bg-surface px-4 py-4 text-ink sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.14em] font-bold text-ink3">Your learning path</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight">{roadmapTitle}</h2>
              <p className="mt-1 max-w-xl text-sm text-ink2">
                Follow the path from foundations to exam-ready ideas. Each node opens written teaching, active recall, worked application and quick checks.
              </p>
            </div>
            <div className="flex shrink-0 items-start gap-2">
              <div className="rounded-xl border border-line bg-surface2 px-3 py-2 text-center">
                <p className="text-2xl font-bold leading-none tabular-nums">{doneCount}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-ink3 tabular-nums">of {lessons.length}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={onExit}>
                Exit
              </Button>
            </div>
          </div>
        </div>
        <div className="space-y-3 px-4 py-4 sm:px-6">
          <ProgressBar value={overallProgress} label={`${doneCount} of ${lessons.length} lessons complete`} tone="success" />
          {lessons[resumeIdx]?.lesson.learningObjectives?.length ? (
            <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wide text-ink3 font-bold">What you will be able to do next</p>
              <p className="mt-1 text-sm text-ink2">{lessons[resumeIdx].lesson.learningObjectives[0]}</p>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink2">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border-2 border-accent bg-surface" aria-hidden="true" />
              Recommended next
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-surface2" aria-hidden="true" />
              Ready when you are
            </span>
          </div>
        </div>
      </section>

      {streak.count > 0 ? (
        <div className="flex items-center gap-2">
          <Pill tone="accent" className="inline-flex items-center gap-1.5">
            <StreakIcon size={ICON_SIZE.sm} />
            {streak.count}-day streak
          </Pill>
          <Pill>
            {doneCount} of {lessons.length} done
          </Pill>
        </div>
      ) : null}

      <ul className="space-y-6" aria-label="Learning roadmap units">
        {roadmapUnits.map(({ unit, entries }, unitIndex) => {
          const unitDone = entries.filter(({ entry }) => isEntryComplete(entry)).length;
          const unitCurrent = entries.some(({ index }) => index === firstIncomplete);
          const unitComplete = unitDone === entries.length;
          const unitProgress = entries.length ? unitDone / entries.length : 0;
          return (
            <li key={unit.id}>
              <section className="overflow-hidden rounded-2xl border border-line bg-surface">
                <header className="flex items-start justify-between gap-4 border-b border-line bg-surface2 px-4 py-4 text-ink sm:px-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[11px] uppercase tracking-[0.14em] font-bold text-ink3">Step {unitIndex + 1}</p>
                      <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink2">
                        {unitComplete ? "Complete" : unitCurrent ? "Your next unit" : "In your path"}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold tracking-tight">{unit.title}</h3>
                    <p className="mt-0.5 text-xs text-ink2">
                      {unitDone} of {entries.length} lessons complete · follow this unit in order
                    </p>
                  </div>
                  <div className="w-24 shrink-0 pt-1 sm:w-32">
                    <div
                      className="h-2 overflow-hidden rounded-full bg-line"
                      role="progressbar"
                      aria-label={`${unit.title} progress`}
                      aria-valuenow={Math.round(unitProgress * 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full rounded-full bg-accent bar-anim" style={{ width: `${Math.round(unitProgress * 100)}%` }} />
                    </div>
                    <p className="mt-1 text-right text-[10px] font-semibold text-ink3 tabular-nums">{Math.round(unitProgress * 100)}%</p>
                  </div>
                </header>

                <div className="relative px-3 py-6 sm:px-8 sm:py-8">
                  <div
                    className="pointer-events-none absolute bottom-8 left-8 top-8 w-1 rounded-full bg-line sm:left-1/2 sm:-translate-x-1/2"
                    aria-hidden="true"
                  />
                  <ol className="relative space-y-6 sm:space-y-8">
                  {entries.map(({ entry, index }, lessonNumber) => {
                    const done = isEntryComplete(entry);
                    const current = index === firstIncomplete;
                    const coreSteps = entry.lesson.steps.filter((candidate) => candidate.kind === "core");
                    const checks = entry.lesson.steps.filter((candidate) => candidate.check).length;
                    const supportingSteps = entry.lesson.steps.filter(
                      (candidate) => candidate.kind === "trap" || candidate.kind === "misconception",
                    ).length;
                    const estimatedMinutes = entry.lesson.estimatedMinutes ?? Math.max(5, Math.round(entry.lesson.steps.length * 1.5));
                    const cardTone = current
                      ? "border-accent bg-surface2"
                      : done
                        ? "border-line bg-surface2/70"
                        : "border-line bg-surface";
                    const nodeTone = done
                      ? "border-accent bg-accent text-onaccent shadow-[0_4px_0_var(--accent)]"
                      : current
                        ? "border-accent bg-surface text-accent shadow-[0_4px_0_var(--accent)] ring-4 ring-surface2"
                        : "border-line bg-surface2 text-ink3 shadow-[0_4px_0_var(--line)]";
                    return (
                      <li key={entry.lesson.id} className="relative grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)] sm:items-center sm:gap-0">
                        <div
                          className={cx(
                            "order-2 min-w-0 overflow-hidden rounded-2xl border-2 shadow-sm transition-colors sm:order-none sm:row-start-1",
                            cardTone,
                            lessonNumber % 2 === 0
                              ? "sm:col-start-1 sm:justify-self-end sm:mr-5"
                              : "sm:col-start-3 sm:justify-self-start sm:ml-5",
                          )}
                        >
                          <div className="flex items-stretch gap-1.5 p-1.5">
                            <button
                              type="button"
                              onClick={() => startLesson(index)}
                              className="group min-w-0 flex-1 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-surface2 sm:px-3"
                            >
                              <div className="flex min-w-0 items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-[10px] uppercase tracking-wide text-ink3 font-bold">
                                      {current ? "Up next" : done ? "Complete" : `Lesson ${lessonNumber + 1}`}
                                    </p>
                                    {current ? <Pill tone="accent">Recommended next</Pill> : null}
                                    {entry.lesson.outline ? <Pill>Outline only</Pill> : null}
                                    {entry.lesson.teachingReview === "not-teacher-reviewed" ? <Pill>Not yet teacher-reviewed</Pill> : null}
                                  </div>
                                  <h4 className="mt-1 text-sm font-bold text-ink">{entry.lesson.title}</h4>
                                  <p className="mt-0.5 line-clamp-2 text-xs text-ink2">
                                    {entry.topic.title} · checkpoint {entry.lesson.checkpointIndex} of {entry.lesson.checkpointTotal}
                                  </p>
                                  <p className="mt-0.5 line-clamp-2 text-xs text-ink2">{entry.lesson.focus}</p>
                                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink3">
                                    <span>{entry.lesson.steps.length} guided steps</span>
                                    <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
                                    <span>{checks} checks</span>
                                    <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
                                    <span>~{estimatedMinutes} min</span>
                                  </div>
                                </div>
                                <span className="shrink-0 pt-0.5 text-xs font-bold text-ink transition-transform group-hover:translate-x-0.5">
                                  {done ? "Review" : "Open"} <span aria-hidden="true">→</span>
                                </span>
                              </div>
                            </button>
                          </div>

                          <details className="border-t border-line">
                            <summary className="cursor-pointer list-none px-3.5 py-2.5 text-xs font-bold text-ink2 transition hover:bg-surface2 hover:text-ink">
                              <span className="inline-flex items-center gap-2">
                                <span className="text-ink" aria-hidden="true">＋</span>
                                See detailed lesson outline
                              </span>
                            </summary>
                            <div className="space-y-3 px-3.5 pb-3.5">
                              <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="self-center px-2 sm:px-2.5"
                              onClick={() =>
                                router.push(
                                  `/practice?mode=recall&subject=${encodeURIComponent(entry.topic.subjectId)}&topic=${encodeURIComponent(entry.topic.id)}`,
                                )
                              }
                              aria-label={`Recall ${entry.topic.title} from memory`}
                            >
                              <span aria-hidden="true">↺</span> <span className="hidden sm:inline">Recall</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              className="self-center px-2 sm:px-2.5"
                              onClick={() => router.push(`/practice?subject=${encodeURIComponent(entry.topic.subjectId)}&topic=${encodeURIComponent(entry.topic.id)}`)}
                              aria-label={`Practise questions for ${entry.topic.title}`}
                            >
                              <span aria-hidden="true">?</span> <span className="hidden sm:inline">Practice</span>
                            </Button>
                              </div>
                              {entry.lesson.learningObjectives?.length ? (
                                <div>
                                  <p className="text-[10px] uppercase tracking-wide text-ink3 font-bold">Success criteria</p>
                                  <ul className="mt-2 space-y-1.5">
                                    {entry.lesson.learningObjectives.slice(0, 3).map((objective, objectiveIndex) => (
                                      <li key={`${entry.lesson.id}:objective-outline:${objectiveIndex}`} className="flex items-start gap-2 text-xs text-ink2">
                                        <span className="text-accent" aria-hidden="true">✓</span>
                                        <RichText className="text-xs text-ink2">{objective}</RichText>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : null}
                              <div>
                                <p className="text-[10px] uppercase tracking-wide text-ink3 font-bold">What you will learn</p>
                                <ol className="mt-2 space-y-2">
                                  {coreSteps.map((candidate, coreIndex) => (
                                    <li key={`${entry.lesson.id}:outline:${candidate.id}`} className="flex items-start gap-2.5">
                                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface2 text-[11px] font-bold text-ink">
                                        {coreIndex + 1}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="text-xs font-bold text-ink">{candidate.title}</p>
                                        <RichText className="mt-0.5 text-xs text-ink2">{candidate.takeaway}</RichText>
                                      </div>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                              {supportingSteps ? (
                                <p className="border-t border-line pt-3 text-xs text-ink2">
                                  The lesson also covers {supportingSteps} {supportingSteps === 1 ? "common trap" : "common traps"} or
                                  misconception{supportingSteps === 1 ? "" : "s"}, with feedback that shows what to say instead.
                                </p>
                              ) : null}
                              <div className="rounded-xl border border-line bg-surface2 px-3 py-2.5">
                                <p className="text-[10px] uppercase tracking-wide text-ink font-bold">Lesson rhythm</p>
                                <p className="mt-1 text-xs text-ink2">
                                  Read the explanation, retrieve it without looking, try the application, reveal the model answer, then answer the quick checks before moving on.
                                </p>
                              </div>
                            </div>
                          </details>
                        </div>

                        <div className="order-1 flex flex-col items-center sm:order-none sm:col-start-2 sm:row-start-1 sm:justify-self-center">
                          <button
                            type="button"
                            onClick={() => startLesson(index)}
                            className={cx(
                              "flex h-14 w-14 items-center justify-center rounded-full border-4 text-base font-extrabold transition hover:scale-105 focus-visible:scale-105",
                              nodeTone,
                            )}
                            aria-label={`${done ? "Review" : "Open"} lesson ${lessonNumber + 1}: ${entry.topic.title}`}
                          >
                            {done ? "✓" : lessonNumber + 1}
                          </button>
                          <span className="mt-1 text-[11px] font-bold uppercase tracking-wide text-ink3">
                            {done ? "Done" : current ? "Start" : "Later"}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                  </ol>
                </div>
              </section>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
