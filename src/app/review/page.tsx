"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSubject, getTopic } from "@/domain/curriculum";
import { buildPostSessionClosure } from "@/domain/post-session-closure";
import { adaptiveReturnHref } from "@/domain/study-navigation";
import { buildReviewQueue, buryCard, isDue, newCardsLeftToday, newCardsPerDay, previewIntervals, reinsert, setSuspended, todayIso } from "@/domain/scheduling";
import { desiredRetention } from "@/domain/desired-retention";
import { useShortcuts } from "@/components/shortcuts";
import type { Card, Question, RecallGrade, ReviewLog } from "@/domain/types";
import { pickExamQuestionForCard } from "@/domain/card-question";
import { diagnoseLoss } from "@/domain/loss-diagnosis";
import { buildMistakePatterns } from "@/domain/mistake-patterns";
import { classifyMistake } from "@/domain/mistake-classification";
import { buildRepairPlan, repairProgress } from "@/domain/mistake-repair";
import { useStoreFields } from "@/state/store";
import { PostSessionClosure } from "@/components/PostSessionClosure";
import { Button, ButtonLink, EmptyState, Panel, Pill, ProgressBar } from "@/components/ui";
import { RunCounter } from "@/components/RunCounter";
import { gradeExtendsRun, nextRun } from "@/domain/study-week";
import { SpeakButton } from "@/components/SpeakButton";
import { RichText } from "@/components/RichText";
import { CardStatsPanel } from "@/components/CardStatsPanel";
import { cardRevealNote, cardSpeechText } from "@/domain/card-display";
import { examinerNoteForCard } from "@/domain/examiner-note";
import { CardAnswerBody, CardPromptMedia, cardAnswerHeading } from "@/components/CardFaces";
import { stemRepeatsOnlyPart } from "@/domain/question-display";
import { StarButton } from "@/components/StarButton";

// The review session. One card, one decision, no chrome competing for
// attention. Confidence is captured *before* the answer is revealed, because
// asked afterwards it measures hindsight rather than metacognition.

const GRADES: { grade: RecallGrade; label: string; hint: string }[] = [
  { grade: "again", label: "Again", hint: "Blanked" },
  { grade: "hard", label: "Hard", hint: "Struggled" },
  { grade: "good", label: "Good", hint: "Recalled" },
  { grade: "easy", label: "Easy", hint: "Instant" },
];

export default function ReviewPage() {
  return (
    <Suspense fallback={null}>
      <ReviewSession />
    </Suspense>
  );
}

function ReviewSession() {
  const params = useSearchParams();
  const store = useStoreFields("attempts", "cards", "clearRevisionCheckpoint", "mistakes", "questions", "reviewCard", "reviewLogs", "revisionCheckpoint", "saveRevisionCheckpoint", "settings", "updateCards", "userId");
  const { saveRevisionCheckpoint, clearRevisionCheckpoint } = store;
  const subjectId = params.get("subject");
  const topicId = params.get("topic");
  const mode = params.get("mode");
  const sessionId = params.get("session");
  // Steps opened from the adaptive runner carry ?from=adaptive&return=... so
  // finishing here hands the student back to the same tutor step — the loop
  // continues inside one flow instead of stranding them on a queue page.
  const returnHref = params.get("from") === "adaptive" ? adaptiveReturnHref(params.get("return")) : null;
  const limitParam = params.get("limit");
  const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : NaN;
  const limitOverride = Number.isFinite(parsedLimit) ? Math.min(50, Math.max(1, parsedLimit)) : null;
  const resumeRequested = params.get("resume") === "1";
  // Freeze the original mode: clearing the checkpoint at completion must
  // not turn the summary of a preview into a graded review.
  const custom = mode === "custom";
  const [savedCheckpoint] = useState(() => {
    const held = store.revisionCheckpoint;
    if (!resumeRequested || held?.activity !== "review" || held.userId !== store.userId) return null;
    if (custom !== (held.customPreview !== undefined)) return null;
    return held;
  });
  const isPreview = savedCheckpoint?.customPreview === true;

  const [revealed, setRevealed] = useState(false);
  const [confidence, setConfidence] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  // Time is accumulated per card rather than measured against a wall clock, so
  // a session left open in a background tab does not report an hour of work.
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(() => ({
    reviewed: savedCheckpoint?.position ?? 0,
    again: savedCheckpoint?.repeatCount ?? 0,
    totalMs: 0,
  }));
  const cardShownAt = useRef(0);
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // After each graded card, one official-style exam question that tests the
  // card's spec point appears before the next card. The queue has already
  // advanced; "Next card" (or Enter) reveals it.
  const [examCheck, setExamCheck] = useState<Question | null>(null);
  const [gradedCard, setGradedCard] = useState<Card | null>(null);

  const pool = useMemo(() => {
    const today = todayIso();
    if (custom) return [];
    return store.cards.filter((card) => {
      if (!store.settings.subjectIds.includes(card.subjectId)) return false;
      if (subjectId && card.subjectId !== subjectId) return false;
      if (topicId && card.topicId !== topicId) return false;
      if (mode === "mistakes") {
        if (card.kind !== "mistake" || card.suspended) return false;
        const sourceMistake = card.sourceMistakeId
          ? store.mistakes.find((mistake) => mistake.id === card.sourceMistakeId)
          : undefined;
        return !sourceMistake?.resolved;
      }
      return isDue(card, today);
    });
  }, [store.cards, store.mistakes, store.settings.subjectIds, subjectId, topicId, mode, custom]);

  // The queue is built once, at mount: rebuilding it as cards are graded would
  // reshuffle the deck underneath the student mid-session.
  const [queue, setQueue] = useState<string[]>(() => {
    if (savedCheckpoint?.queueIds?.length) {
      const available = new Set(store.cards.map((card) => card.id));
      const restored = savedCheckpoint.queueIds.filter((id) => available.has(id));
      if (custom || restored.length) return restored;
    }
    if (custom) return [];
    const limit =
      limitOverride ?? (mode === "mistakes" ? 20 : Math.max(10, Math.ceil(store.settings.sessionLengthMinutes * 2.5)));
    // The mistakes queue is repair the learner asked for, so only an ordinary
    // session spends today's new-card limit.
    const today = todayIso();
    const allowance =
      mode === "mistakes" ? Infinity : newCardsLeftToday(store.cards, newCardsPerDay(store.settings.newCardsPerDay), today);
    return buildReviewQueue(pool, limit, today, allowance).map((card) => card.id);
  });

  // Hold order, not card objects: an Again retry sees the committed FSRS state.
  const current = store.cards.find((card) => card.id === queue[0]);
  // "Show answer" unmounts with the pre-answer panel, dropping focus to the
  // body. Move it to the first grade button so keyboard and screen-reader users
  // land on the control that now needs them, without stealing focus otherwise.
  const firstGradeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!revealed) return;
    const active = typeof document === "undefined" ? null : document.activeElement;
    if (!active || active === document.body) firstGradeRef.current?.focus();
  }, [revealed, current?.id]);
  const total = queue.length + done.reviewed;
  const unavailable = custom && !queue.length && !done.reviewed;

  const checkpointHref = useMemo(() => {
    const next = new URLSearchParams();
    if (subjectId) next.set("subject", subjectId);
    if (topicId) next.set("topic", topicId);
    if (mode) next.set("mode", mode);
    if (sessionId) next.set("session", sessionId);
    if (limitOverride) next.set("limit", String(limitOverride));
    next.set("resume", "1");
    const query = next.toString();
    return query ? `/review?${query}` : "/review?resume=1";
  }, [limitOverride, mode, sessionId, subjectId, topicId]);

  // In mistake-repair sessions each card stands for a captured mistake. Its
  // nine-way mark-scheme-aware class is derived live from the stored attempt
  // and question, so the label and reason always match the current evidence
  // (and pre-existing rows fall back to their capture-time category honestly).
  const lossDiagnosis = useMemo(() => {
    if (mode !== "mistakes" || !current?.sourceMistakeId) return null;
    const sourceMistake = store.mistakes.find((m) => m.id === current.sourceMistakeId);
    if (!sourceMistake) return null;
    const patterns = buildMistakePatterns({ mistakes: store.mistakes, attempts: store.attempts, questions: store.questions });
    return diagnoseLoss(sourceMistake, patterns);
  }, [current, mode, store.attempts, store.mistakes, store.questions]);
  const mistakeClass = useMemo(() => {
    if (mode !== "mistakes" || !current?.sourceMistakeId) return null;
    const sourceMistake = store.mistakes.find((m) => m.id === current.sourceMistakeId);
    if (!sourceMistake) return null;
    const question = store.questions.find((q) => q.id === sourceMistake.questionId) ?? null;
    const attempt = store.attempts.find((a) => a.id === sourceMistake.attemptId) ?? null;
    const part = question?.parts.find((p) => p.id === sourceMistake.partId) ?? question?.parts[0] ?? null;
    return classifyMistake({ mistake: sourceMistake, question, part, attempt });
  }, [current, mode, store.attempts, store.mistakes, store.questions]);

  // The repair pipeline alongside the classification: targeted micro-practice
  // and transfer items from the topic's own bank, plus the progress gate.
  // It never closes on view — repairProgress.canClose needs a real retest.
  const repairPlan = useMemo(() => {
    if (mode !== "mistakes" || !current?.sourceMistakeId) return null;
    const sourceMistake = store.mistakes.find((m) => m.id === current.sourceMistakeId);
    if (!sourceMistake) return null;
    const topicQuestions = store.questions.filter(
      (q) => q.id !== sourceMistake.questionId && q.topicIds.includes(sourceMistake.topicId),
    );
    const ids = topicQuestions.map((q) => q.id);
    // Micro-practice takes the first items; the transfer test draws from
    // beyond them so it is a new context, falling back to the same pool
    // when the bank is too small to partition.
    const transferIds = ids.slice(2).length ? ids.slice(2) : ids;
    return buildRepairPlan(sourceMistake, ids, transferIds);
  }, [current, mode, store.mistakes, store.questions]);
  const repairState = useMemo(() => {
    if (mode !== "mistakes" || !current?.sourceMistakeId) return null;
    const sourceMistake = store.mistakes.find((m) => m.id === current.sourceMistakeId);
    return sourceMistake ? repairProgress(sourceMistake) : null;
  }, [current, mode, store.mistakes]);

  useEffect(() => {
    if (unavailable) return;
    if (!current) {
      if (!queue.length && (resumeRequested || done.reviewed > 0)) void clearRevisionCheckpoint();
      return;
    }
    void saveRevisionCheckpoint({
      activity: "review",
      title: custom ? "Custom study" : mode === "mistakes" ? "Mistake repair" : "Spaced repetition",
      href: checkpointHref,
      position: done.reviewed,
      total,
      queueIds: queue,
      customPreview: custom ? isPreview : undefined,
      repeatCount: done.again,
    });
  }, [checkpointHref, clearRevisionCheckpoint, custom, current, done, isPreview, mode, queue, resumeRequested, saveRevisionCheckpoint, total, unavailable]);

  useEffect(() => {
    cardShownAt.current = Date.now();
  }, []);

  useEffect(() => {
    // Keep a successful activation latched until React presents the next item.
    if (!revealed) savingRef.current = false;
  }, [current?.id, revealed]);

  // useCallback rather than a plain declaration: these read the clock and the
  // card-shown ref, which only makes sense once an interaction has happened,
  // never while rendering.
  const skipCurrent = useCallback(
    async (transform: (card: Card) => Card) => {
      if (isPreview || !current || savingRef.current) return;
      savingRef.current = true;
      setSaving(true);
      setSaveError(null);
      try {
        await store.updateCards([transform(current)]);
        setQueue((q) => q.slice(1));
        setRevealed(false);
        setConfidence(null);
        setExamCheck(null);
        setGradedCard(null);
        cardShownAt.current = Date.now();
      } catch {
        setSaveError("Could not save this card. It is still here — please try again.");
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [current, isPreview, store],
  );

  const continueFromCheck = useCallback(() => {
    if (!examCheck) return;
    setExamCheck(null);
    cardShownAt.current = Date.now();
  }, [examCheck]);

  useShortcuts(
    [
      // While the exam check is up, space/enter move on to the next card.
      {
        key: " ",
        group: "Review",
        label: examCheck ? "Next card" : "Show answer",
        disabled: saving || Boolean(!examCheck && revealed),
        run: () => (examCheck ? continueFromCheck() : setRevealed(true)),
      },
      {
        key: "enter",
        group: "Review",
        label: examCheck ? "Next card" : "Show answer",
        disabled: saving || Boolean(!examCheck && revealed),
        run: () => (examCheck ? continueFromCheck() : setRevealed(true)),
      },
      ...GRADES.map((option, i) => ({
        key: String(i + 1),
        group: "Review",
        label: `Grade "${option.label}"`,
        disabled: !revealed || Boolean(examCheck) || saving,
        run: () => void grade(option.grade),
      })),
      {
        key: "s",
        group: "Review",
        label: "Suspend this card",
        disabled: isPreview || Boolean(examCheck) || saving,
        run: () => void skipCurrent((c) => setSuspended(c, true)),
      },
      {
        key: "b",
        group: "Review",
        label: "Bury until tomorrow",
        disabled: isPreview || Boolean(examCheck) || saving,
        run: () => void skipCurrent((c) => buryCard(c)),
      },
    ],
    [current, revealed, confidence, isPreview, examCheck, continueFromCheck, saving],
  );

  const grade = useCallback(
    async (value: RecallGrade) => {
      if (!current || !revealed || examCheck || savingRef.current) return;
      savingRef.current = true;
      setSaving(true);
      setSaveError(null);
      try {
        const elapsed = cardShownAt.current ? Date.now() - cardShownAt.current : 0;
        // Preview sessions are cramming: grading a card that is not due would
        // shorten every future interval on it, so the schedule is left alone.
        if (!isPreview) {
          await store.reviewCard(current, value, elapsed, confidence ?? undefined);
        }

        // "Again" cards come back inside this session — tomorrow is too late to
        // repair a card you have just proved you cannot recall.
        const rest = queue.slice(1);
        setQueue(value === "again" ? reinsert(rest, current.id, 4) : rest);
        // An authored question checks this card's spec point between cards.
        setGradedCard(current);
        setExamCheck(isPreview ? null : pickExamQuestionForCard(current, store.questions));
        setRun((r) => nextRun(r, gradeExtendsRun(value)));
        setDone((d) => ({
          reviewed: d.reviewed + 1,
          again: d.again + (value === "again" ? 1 : 0),
          totalMs: d.totalMs + elapsed,
        }));
        setRevealed(false);
        setConfidence(null);
        cardShownAt.current = Date.now();
      } catch {
        setSaveError("Could not save your grade. This card is still here — please try again.");
        savingRef.current = false;
      } finally {
        setSaving(false);
      }
    },
    [current, queue, confidence, isPreview, store, revealed, examCheck],
  );

  if (examCheck) {
    const meta = gradedCard ?? current;
    const metaTopic = meta ? getTopic(meta.topicId) : null;
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-ink3 truncate">
              {meta ? `${getSubject(meta.subjectId)?.name} · ${metaTopic?.title}` : ""}
            </p>
            <h1 className="text-base sm:text-lg font-semibold">
              {custom ? "Custom study" : mode === "mistakes" ? "Mistake repair" : "Spaced repetition"}
            </h1>
          </div>
          <span className="ml-auto"><RunCounter run={run} /></span>
          <ButtonLink href={returnHref ?? "/"} size="sm" variant="ghost">
            {returnHref ? "Back to tutor" : "End session"}
          </ButtonLink>
        </div>

      {returnHref ? (
        <p className="text-[11px] text-ink3">
          Opened from your adaptive session — grades here replan the next step automatically.
        </p>
      ) : null}

        <ProgressBar value={total ? done.reviewed / total : 0} label={`${done.reviewed} of ${total}`} />

        <ExamCheckPanel question={examCheck} onNext={continueFromCheck} />
      </div>
    );
  }

  if (!current && queue.length) {
    return (
      <Panel>
        <p className="text-sm text-ink2" role="status">This card is no longer available. No grade has been recorded.</p>
        <Button className="mt-3" onClick={() => {
          setQueue((q) => q.slice(1));
          setRevealed(false);
          setConfidence(null);
          setSaveError(null);
        }}>Skip unavailable card</Button>
      </Panel>
    );
  }

  if (unavailable) {
    return <EmptyState title="Custom study unavailable" body="Choose your cards again to start a new session."
      action={<ButtonLink href="/study" variant="primary">Back to Study</ButtonLink>} />;
  }

  if (!current) {
    return (
      <SessionSummary
        preview={isPreview}
        reviewed={done.reviewed}
        again={done.again}
        minutes={Math.max(1, Math.round(done.totalMs / 60_000))}
        sessionId={custom ? null : sessionId}
        returnHref={returnHref}
      />
    );
  }

  const topic = getTopic(current.topicId);
  const examinerNote = examinerNoteForCard(current, topic);
  const intervals = isPreview
    ? null
    : previewIntervals(current, new Date(), desiredRetention(store.settings.desiredRetention), confidence ?? undefined);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-ink3 truncate">
            {getSubject(current.subjectId)?.name} · {topic?.title}
          </p>
          <h1 className="text-base sm:text-lg font-semibold">
            {custom ? "Custom study" : mode === "mistakes" ? "Mistake repair" : "Spaced repetition"}
          </h1>
        </div>
        <span className="ml-auto"><RunCounter run={run} /></span>
        <ButtonLink href={returnHref ?? "/"} size="sm" variant="ghost">{returnHref ? "Back to tutor" : "End session"}</ButtonLink>
      </div>

      {isPreview ? (
        <p className="text-xs text-review card card-2 px-3 py-2">
          Preview only. Again repeats this card here. Nothing is saved: other grades only move you on, and due dates stay the same.
        </p>
      ) : null}

      <ProgressBar value={total ? done.reviewed / total : 0} label={`${done.reviewed} of ${total}`} />

      {saveError ? <p className="text-sm text-danger" role="alert">{saveError}</p> : null}

      <Panel className="min-h-[16rem] flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <Pill>{cardKindLabel(current)}</Pill>
          {current.lapses > 2 ? <Pill tone="danger">Leech · {current.lapses} lapses</Pill> : null}
          <span className="ml-auto flex items-center gap-1">
            <StarButton card={current} save={(updated) => store.updateCards([updated])} onError={setSaveError} />
            <SpeakButton text={cardSpeechText(current, revealed)} audioUrl={current.audioUrl} />
          </span>
        </div>

        {mode === "mistakes" && lossDiagnosis ? (
          <dl className="mb-3 rounded-lg border border-line bg-surface2/40 px-3 py-2 text-xs leading-relaxed text-ink2 space-y-1" aria-label="Why marks were lost">
            <div><dt className="inline font-semibold text-ink">What happened: </dt><dd className="inline">{lossDiagnosis.whatHappened}</dd></div>
            <div><dt className="inline font-semibold text-ink">Why Revise thinks that: </dt><dd className="inline">{lossDiagnosis.why}</dd></div>
            {lossDiagnosis.pattern ? <div><dt className="inline font-semibold text-ink">Pattern: </dt><dd className="inline">{lossDiagnosis.pattern}</dd></div> : null}
            <div><dt className="inline font-semibold text-ink">Best fix: </dt><dd className="inline">{lossDiagnosis.bestFix}</dd></div>
          </dl>
        ) : null}
        {mode === "mistakes" && mistakeClass ? (
          <div className="mb-3 rounded-lg border border-line bg-surface2/40 px-3 py-2" role="note">
            <p className="text-xs leading-relaxed text-ink2">
              <span className="font-semibold text-ink">
                {mistakeClass.klass.charAt(0).toUpperCase() + mistakeClass.klass.slice(1)}
              </span>
              <span className="text-ink3"> · {mistakeClass.confidence} confidence — </span>
              {mistakeClass.reasons.join(" ")}
            </p>
            {repairPlan ? (
              <>
                <ol className="mt-2 space-y-1 text-xs text-ink2" aria-label="Repair plan">
                  {repairPlan.steps.map((step) => (
                    <li key={step.kind}>
                      <span className="font-semibold text-ink">{step.label}:</span> {step.detail}
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-[11px] text-ink3">
                  {repairState?.canClose
                    ? "Retest passed — this repair can close."
                    : repairPlan.closeCondition}
                </p>
              </>
            ) : null}
          </div>
        ) : null}

        <div className="flex-1">
          <RichText className="text-base text-ink">{current.front}</RichText>
          <CardPromptMedia card={current} />

          {revealed ? (
            <div className="mt-5 pt-4 border-t border-line fade-in">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-1.5">
                {cardAnswerHeading(current)}
              </p>
              <CardAnswerBody card={current} />
              {cardRevealNote(current) ? <p className="text-xs text-ink3 mt-2 italic">{cardRevealNote(current)}</p> : null}
            </div>
          ) : null}
        </div>

        {!revealed ? (
          <div className="mt-5 space-y-3">
            {!isPreview ? <div>
              <p id={`confidence-prompt-${current.id}`} className="text-[11px] text-ink3 mb-1.5">How confident are you, before you look? Unsure answers come back sooner.</p>
              <div className="flex gap-1.5" role="group" aria-labelledby={`confidence-prompt-${current.id}`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setConfidence(value as 1 | 2 | 3 | 4 | 5)}
                    aria-pressed={confidence === value}
                    className={`flex-1 min-h-[2.5rem] max-sm:min-h-11 text-xs font-semibold rounded-lg border transition-colors ${
                      confidence === value
                        ? "bg-accent text-onaccent border-transparent"
                        : "border-line text-ink3 hover:text-ink"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-ink3 mt-1" aria-hidden="true">
                <span>Guess</span>
                <span>Certain</span>
              </div>
            </div> : null}
            <Button variant="primary" className="w-full min-h-[3rem] scroll-mb-28" onClick={() => setRevealed(true)}>
              Show answer <span className="kbd-hint text-[10px] opacity-60">space</span>
            </Button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-4 gap-1.5" role="group" aria-label="How well did you recall it?">
            {GRADES.map((option, i) => (
              <button
                key={option.grade}
                ref={i === 0 ? firstGradeRef : undefined}
                type="button"
                onClick={() => void grade(option.grade)}
                disabled={saving}
                // min-h keeps these comfortably tappable on a phone, where
                // this is the single most-used control in the app.
                className="card p-2 min-h-[4.25rem] scroll-mb-28 flex flex-col justify-center text-center hover:border-ink3 active:scale-[0.98] transition-colors"
              >
                <span className="block text-xs font-semibold text-ink">{option.label}</span>
                <span className="block text-[10px] text-ink3">{option.hint}</span>
                <span className="block text-[10px] text-ink3 tabular-nums mt-0.5">
                  {!intervals ? (option.grade === "again" ? "Repeat" : "Move on") : intervals[option.grade] === 0 ? "today" : `${intervals[option.grade]}d`}
                </span>
                <span className="sr-only">Press {i + 1}</span>
              </button>
            ))}
          </div>
        )}
      </Panel>

      {revealed ? <CardInfo card={current} logs={store.reviewLogs} /> : null}

      {revealed && examinerNote ? (
        <p className="text-xs text-ink3">
          <span className="font-semibold text-ink2">Common mistake on this: </span>
          {examinerNote}
        </p>
      ) : null}
    </div>
  );
}

function cardKindLabel(card: Card): string {
  switch (card.kind) {
    case "cloze":
      return "Cloze";
    case "equation":
      return "Equation";
    case "image":
      return "Diagram";
    case "mistake":
      return "From a mistake";
    default:
      return card.origin === "ai" ? "AI generated" : "Recall";
  }
}

const QUESTION_KIND_LABEL: Record<string, string> = {
  mcq: "Multiple choice",
  short: "Short answer",
  structured: "Structured",
  calculation: "Calculation",
  extended: "Extended response",
};

/** One official-style exam question on the spec point of the card just graded. */
function ExamCheckPanel({ question, onNext }: { question: Question; onNext: () => void }) {
  const marks = question.totalMarks === 1 ? "1 mark" : `${question.totalMarks} marks`;
  return (
    <Panel className="fade-in">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <Pill tone="accent">Exam-style question</Pill>
        <Pill>{marks}</Pill>
        <Pill>{QUESTION_KIND_LABEL[question.kind] ?? question.kind}</Pill>
      </div>
      <p className="text-[11px] text-ink3 mb-3">
        This question is on the same specification point as the card you just reviewed — now try it the way it will be asked.
      </p>

      <div className="text-sm text-ink2 space-y-2">
        {stemRepeatsOnlyPart(question) ? null : <RichText className="text-ink">{question.stem}</RichText>}
        {question.parts.map((part) => (
          <div key={part.id} className="flex gap-2">
            <span className="font-semibold text-ink shrink-0">
              {part.label}
              <span className="text-ink3 font-normal"> ({part.marks === 1 ? "1 mark" : `${part.marks} marks`})</span>
            </span>
            <RichText className="flex-1">{part.prompt}</RichText>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center gap-2">
        <ButtonLink
          href={`/practice?question=${encodeURIComponent(question.id)}`}
          variant="primary"
          className="min-h-[2.75rem]"
        >
          Answer it →
        </ButtonLink>
        <Button variant="ghost" className="min-h-[2.75rem]" onClick={onNext}>
          Next card <span className="kbd-hint text-[10px] opacity-60">enter</span>
        </Button>
      </div>
      <p className="text-[11px] text-ink3 mt-3">
        Your place in this session is saved either way — come back whenever and the next card is waiting.
      </p>
    </Panel>
  );
}

function SessionSummary({
  preview,
  reviewed,
  again,
  minutes,
  sessionId,
  returnHref,
}: {
  preview: boolean;
  reviewed: number;
  again: number;
  minutes: number;
  sessionId: string | null;
  returnHref: string | null;
}) {
  const store = useStoreFields("adaptiveSession", "completeSession");
  const logged = useRef(false);

  useEffect(() => {
    // A ref, not state: marking the planned session done is a side effect that
    // must happen exactly once and has nothing to render.
    if (sessionId && reviewed > 0 && !logged.current) {
      logged.current = true;
      void store.completeSession(sessionId);
    }
  }, [sessionId, reviewed, store]);

  if (reviewed === 0) {
    return (
      <EmptyState
        title="Nothing due here"
        body="Spaced repetition deliberately leaves gaps — reviewing early wastes the effect. Pick another activity and come back when cards fall due."
        action={
          returnHref
            ? <ButtonLink href={returnHref} variant="primary">Back to the tutor step</ButtonLink>
            : <ButtonLink href="/" variant="primary">Back to today</ButtonLink>
        }
      />
    );
  }

  const closure = buildPostSessionClosure({
    session: "review",
    preview,
    attempted: reviewed,
    total: reviewed,
    retryCount: again,
    elapsedMs: minutes * 60_000,
    recommended: preview ? undefined : returnHref
      ? { href: returnHref, label: "Continue session", reason: "Your retrieval grades have updated the next tutor step." }
      : store.adaptiveSession
        ? { href: store.adaptiveSession.startHref, label: "Start next session", reason: store.adaptiveSession.reason }
        : undefined,
  });
  return (
    <PostSessionClosure
      closure={closure}
      title={preview ? "Preview complete" : "Session complete"}
      hint={preview ? "No grades saved." : "What you found hard comes back sooner."}
      secondary={returnHref ? { href: returnHref, label: "Back to the tutor step" } : { href: "/practice", label: "Practise questions" }}
    />
  );
}

/** Anki's "Card info": this card's own numbers and review history, on demand. */
function CardInfo({ card, logs }: { card: Card; logs: ReviewLog[] }) {
  const [open, setOpen] = useState(false);
  const own = useMemo(() => logs.filter((log) => log.cardId === card.id), [card.id, logs]);
  return (
    <div>
      <Button size="sm" variant="ghost" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        {open ? "Hide card info" : "Card info"}
      </Button>
      {open ? <div className="mt-2"><CardStatsPanel card={card} logs={own} /></div> : null}
    </div>
  );
}
