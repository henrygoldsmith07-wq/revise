"use client";

// 5–10 minute cold-start diagnostic. Answers go through the normal attempt
// pipeline (QuestionRunner), so nothing here is a parallel evidence store.

import { displayMinutes } from "@/domain/minutes";
import { useEffect, useMemo, useRef, useState } from "react";
import { getTopic } from "@/domain/curriculum";
import { rootCauseOf } from "@/domain/mistake-patterns";
import { quickCheckTopicIds, quickDiagnosticPool, quickDiagnosticReport, resumeQuickDiagnostic, selectQuickCheck, type QuickDiagnosticRun, type QuickProbe } from "@/domain/quick-diagnostic";
import { readReviseUserMeta, writeReviseUserMeta } from "@/data/storage-namespace";
import { QuestionRunner } from "./QuestionRunner";
import { ButtonLink, Button, Panel } from "./ui";
import { useStoreFields } from "@/state/store";
import { useRevisionPlan } from "./recovery-evidence";
import { captureProductEvent } from "@/lib/product-telemetry";
import { flushPilotEvents, recordPilotEvent } from "@/lib/pilot-telemetry";
import type { Attempt } from "@/domain/types";
import { countLabel } from "@/domain/plural";

export type QuickCheckRunState = "idle" | "started" | "answering";
type QuickSaveKind = "start" | "progress" | "finish";

export function QuickDiagnostic({ subjectId, autoStart = false, practiceTier: forcePracticeTier = false, onRunningChange }: {
  subjectId: string;
  autoStart?: boolean;
  practiceTier?: boolean;
  /**
   * "started" while the first question is on screen and unanswered, so the
   * page can shorten its preamble but still offer the full diagnostic;
   * "answering" once an answer has been given, when switching would abandon it.
   */
  onRunningChange?: (state: QuickCheckRunState) => void;
}) {
  const store = useStoreFields("questions", "attempts", "mistakes", "recordFunnel", "userId", "settings");
  const { plan } = useRevisionPlan();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState<Attempt[]>([]);
  // The attempt just marked, held on screen until the student chooses to move
  // on. Advancing straight to the next probe used to unmount the runner the
  // moment marking finished, so a new student never saw their mark, the mark
  // scheme points they missed or the model answer for any diagnostic question.
  const [reviewing, setReviewing] = useState<Attempt | null>(null);
  // The run is chosen once and saved, so a reload resumes the same questions
  // at the same position instead of drawing a fresh set from the unseen pool.
  const [selection, setSelection] = useState<QuickDiagnosticRun | null>(null);
  const [preparationFailed, setPreparationFailed] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [savePending, setSavePending] = useState(false);
  const [saveFailure, setSaveFailure] = useState<QuickSaveKind | null>(null);
  const mountedRef = useRef(true);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const saveOperationRef = useRef(0);
  const pendingSavesRef = useRef(0);
  const failedSaveRef = useRef<{ run: QuickDiagnosticRun | null; kind: QuickSaveKind } | null>(null);
  const progressSaveRef = useRef<{ attemptId: string; promise: Promise<boolean> } | null>(null);
  const startLatchRef = useRef(false);
  const advanceLatchRef = useRef(false);
  const retryLatchRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Serialize read-modify-write cycles within this run. A retry writes the
  // same run and attempt ids; it never submits the learner's answer again.
  const writeRun = (run: QuickDiagnosticRun | null): Promise<void> => {
    const write = saveQueueRef.current.then(async () => {
      const runs = (await readReviseUserMeta<Record<string, QuickDiagnosticRun>>("quickDiagnosticRuns", store.userId)) ?? {};
      if (run) runs[subjectId] = run;
      else delete runs[subjectId];
      await writeReviseUserMeta("quickDiagnosticRuns", store.userId, runs);
    });
    saveQueueRef.current = write.catch(() => {});
    return write;
  };

  const saveWithFeedback = async (run: QuickDiagnosticRun | null, kind: QuickSaveKind): Promise<boolean> => {
    const operation = ++saveOperationRef.current;
    pendingSavesRef.current += 1;
    // Effect callers start storage work without a synchronous render cascade.
    await Promise.resolve();
    if (mountedRef.current) {
      setSavePending(true);
      setSaveFailure(null);
    }
    let saved = false;
    try {
      await writeRun(run);
      saved = true;
      if (mountedRef.current && operation === saveOperationRef.current) {
        failedSaveRef.current = null;
        setSaveFailure(null);
      }
    } catch {
      if (mountedRef.current && operation === saveOperationRef.current) {
        failedSaveRef.current = { run, kind };
        setSaveFailure(kind);
      }
    } finally {
      pendingSavesRef.current -= 1;
      if (mountedRef.current) setSavePending(pendingSavesRef.current > 0);
    }
    return saved;
  };

  const begin = async (run: QuickDiagnosticRun) => {
    if (startLatchRef.current || savePending) return;
    startLatchRef.current = true;
    try {
      const saved = await saveWithFeedback(run, "start");
      if (saved && mountedRef.current) setStarted(true);
    } finally {
      startLatchRef.current = false;
    }
  };

  const retrySave = async () => {
    const failed = failedSaveRef.current;
    if (!failed || retryLatchRef.current || savePending) return;
    retryLatchRef.current = true;
    try {
      const promise = saveWithFeedback(failed.run, failed.kind);
      if (failed.kind === "progress" && reviewing) {
        progressSaveRef.current = { attemptId: reviewing.id, promise };
      }
      const saved = await promise;
      if (saved && failed.kind === "start" && mountedRef.current) setStarted(true);
    } finally {
      retryLatchRef.current = false;
    }
  };

  const advance = async () => {
    if (!reviewing || !selection || advanceLatchRef.current || savePending || saveFailure === "progress") return;
    advanceLatchRef.current = true;
    try {
      const next = [...done, reviewing];
      const run = { ...selection, doneAttemptIds: next.map((attempt) => attempt.id) };
      const pending = progressSaveRef.current;
      const promise = pending?.attemptId === reviewing.id ? pending.promise : saveWithFeedback(run, "progress");
      if (!pending || pending.attemptId !== reviewing.id) {
        progressSaveRef.current = { attemptId: reviewing.id, promise };
      }
      const saved = await promise;
      if (!saved || !mountedRef.current) return;
      progressSaveRef.current = null;
      setDone(next);
      setReviewing(null);
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      advanceLatchRef.current = false;
    }
  };
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const runs = await readReviseUserMeta<Record<string, unknown>>("quickDiagnosticRuns", store.userId);
        if (cancelled) return;
        const resumed = resumeQuickDiagnostic(runs?.[subjectId], subjectId, store.questions, store.attempts);
        if (resumed) {
          setDone(resumed.done);
          setStarted(true);
          setSelection(resumed.run);
          setPreparationFailed(false);
          return;
        }
        const pool = quickDiagnosticPool(store.questions, store.attempts, subjectId);
        const topicIds = quickCheckTopicIds(pool, store.settings.yearGroup, getTopic, store.settings.unit4Option);
        const chosen = selectQuickCheck({ questions: pool, topicIds, subjectId, practiceTier: forcePracticeTier });
        const chosenRun = { ...chosen, version: 1 as const, subjectId, topicIds, doneAttemptIds: [] };
        setSelection(chosenRun);
        setPreparationFailed(false);
        if (autoStart && chosenRun.items.length) void begin(chosenRun);
      } catch {
        // A failed read is not an empty run: keep the saved row and the
        // learner's place until they explicitly ask to prepare it again.
        if (!cancelled) setPreparationFailed(true);
      }
    })();
    return () => { cancelled = true; };
    // Chosen once per mount, like the synchronous initialiser it replaces.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcePracticeTier, retryToken]);
  useEffect(() => {
    // The marked attempt is saved as done the moment it is marked, not when
    // the learner moves on: a reload while reading the feedback must resume
    // after this question, never re-ask it with the model answer already seen.
    if (reviewing && selection) {
      const run = { ...selection, doneAttemptIds: [...done, reviewing].map((attempt) => attempt.id) };
      const promise = Promise.resolve().then(() => saveWithFeedback(run, "progress"));
      progressSaveRef.current = { attemptId: reviewing.id, promise };
      void promise;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewing]);
  useEffect(() => {
    if (started && selection?.items.length && done.length === 0) void store.recordFunnel("diagnostic_started", subjectId);
    // Once per mount: `started` flips true at most once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, selection]);
  const title = (id: string) => getTopic(id)?.title ?? id;
  const index = done.length;
  const items = useMemo(() => selection?.items ?? [], [selection]);
  const item = items[index];
  const question = item ? store.questions.find((q) => q.id === item.questionId) : undefined;

  const report = useMemo(() => {
    if (!selection || !items.length || index < items.length) return null;
    const probes: QuickProbe[] = done.map((attempt, i) => {
      const it = items[i]!;
      const cause = store.mistakes.find((m) => m.attemptId === attempt.id);
      return { topicId: it.topicId, dimension: it.dimension, awarded: attempt.awarded, max: attempt.max, ...(cause ? { cause: rootCauseOf(cause) } : {}) };
    });
    return quickDiagnosticReport({ probes, topicIds: [...new Set(items.map((i) => i.topicId))], topicTitle: title });
  }, [done, index, items, selection, store.mistakes]);

  // The next step must follow from this check: the plan's best action in the
  // subject just checked, preferring a topic this check found weak. The
  // global top action could be another subject entirely.
  const next = useMemo(() => {
    if (!report) return null;
    const weak = new Set(done.flatMap((attempt, i) => (attempt.max > 0 && attempt.awarded / attempt.max < 0.6 ? [items[i]!.topicId] : [])));
    const inSubject = plan.actions.filter((action) => action.subjectId === subjectId);
    return inSubject.find((action) => action.topicIds.some((id) => weak.has(id))) ?? inSubject[0] ?? null;
  }, [report, done, items, plan.actions, subjectId]);

  const finished = Boolean(report);
  // Questions are on screen: started, something to ask, and no result yet.
  const running = started && Boolean(selection?.items.length) && !finished;
  const runState: QuickCheckRunState = !running ? "idle" : done.length > 0 || reviewing ? "answering" : "started";
  useEffect(() => {
    onRunningChange?.(runState);
    return () => onRunningChange?.("idle");
  }, [runState, onRunningChange]);
  useEffect(() => {
    if (finished) {
      void Promise.resolve().then(() => saveWithFeedback(null, "finish"));
      void store.recordFunnel("diagnostic_completed", subjectId);
      captureProductEvent("diagnostic.completed", { subject: subjectId, count: items.length });
      if (store.settings.pilotTelemetry === true && store.userId) {
        recordPilotEvent(store.userId, { event: "diagnostic.completed", subjectId, count: items.length });
        void flushPilotEvents(store.userId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (!selection) {
    if (preparationFailed) {
      return (
        <section aria-label="Quick check" className="card p-4 sm:p-5 space-y-3">
          <div role="alert" className="space-y-1">
            <p className="text-sm text-danger">We couldn’t prepare your quick check.</p>
            <p className="text-sm text-ink2">Your saved answers have not been changed.</p>
          </div>
          <Button
            variant="primary"
            className="min-h-11"
            onClick={() => {
              setPreparationFailed(false);
              setRetryToken((token) => token + 1);
            }}
          >
            Try again
          </Button>
        </section>
      );
    }
    return (
      <section aria-label="Quick check" aria-busy="true" className="card p-4 sm:p-5">
        <p className="text-sm text-ink3" role="status" aria-live="polite">
          Preparing your quick check…
        </p>
      </section>
    );
  }
  if (!selection.items.length) {
    return (
      <Panel className="space-y-3">
        <p className="text-sm text-ink3">Revise does not have enough reviewed, unseen questions across different topics to run a reliable quick check in this subject yet, so it will not guess where to start. Practice is still available.</p>
        <ButtonLink href={`/practice?subject=${encodeURIComponent(subjectId)}`} variant="primary" className="btn-pill min-h-[3rem] px-6">Practise this subject</ButtonLink>
      </Panel>
    );
  }
  if (!started) {
    return (
      <Panel className="space-y-4 rounded-cardlg p-5 sm:p-7">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-speak">Quick check</p>
            <p className="mt-1.5 text-[17px] font-semibold leading-snug text-ink">
              {countLabel(selection.items.length, "question")} across {countLabel(new Set(selection.items.map((i) => i.topicId)).size, "topic")}
            </p>
          </div>
          {selection.minutes > 0 ? (
            <p className="shrink-0 text-right leading-none" aria-label={`About ${selection.minutes} minutes`}>
              <span className="text-[2.5rem] font-extrabold tracking-[-0.04em] tabular-nums text-ink">{selection.minutes}</span>
              <span className="ml-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink3">min</span>
            </p>
          ) : null}
        </div>
        {selection.practiceTier ? (
          <p className="rounded-cardlg border border-review/40 bg-reviewsoft px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink" role="note">
            Practice, not proof: there are not enough reviewed questions for a broad check, so this check uses authored questions and cannot count as evidence.
          </p>
        ) : null}
        <p className="text-sm leading-relaxed text-ink2">
          No hints. This is an initial signal about where to start, not a predicted grade — you can skip it from Today.
        </p>
        {selection.uncovered.length ? <p className="text-xs leading-relaxed text-ink3">Not enough reviewed questions to sample: {selection.uncovered.join(", ")}.</p> : null}
        {saveFailure === "start" ? (
          <div role="alert" className="space-y-1">
            <p className="text-sm text-danger">We couldn’t save your quick check.</p>
            <p className="text-sm text-ink2">Nothing has been submitted. Your choices are still here.</p>
          </div>
        ) : null}
        {savePending ? <p className="text-sm text-ink3" role="status" aria-live="polite">Saving your quick check…</p> : null}
        <Button
          variant="primary"
          className="btn-pill min-h-[3.5rem] w-full text-base font-semibold sm:w-auto sm:px-8"
          disabled={savePending}
          onClick={() => void (saveFailure === "start" ? retrySave() : begin(selection))}
        >
          {savePending ? "Saving…" : saveFailure === "start" ? "Try again" : "Start quick diagnostic"}
        </Button>
      </Panel>
    );
  }
  if (report) {
    return (
      <Panel className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Your first check is complete</h2>
        <p className="text-sm text-ink2">You have a starting point. Here is what your answers suggest; it is not a grade.</p>
        {selection.practiceTier ? (
          <p className="text-xs text-ink2" role="note">Practice, not proof: these answers used unreviewed questions, so they guide where to start but count as no evidence in the ledger.</p>
        ) : null}
        {saveFailure === "finish" ? (
          <div role="alert" className="space-y-2">
            <p className="text-sm text-danger">We couldn’t finish saving this quick check.</p>
            <p className="text-sm text-ink2">Your result is still here.</p>
            <Button variant="secondary" className="min-h-11" disabled={savePending} onClick={() => void retrySave()}>Try again</Button>
          </div>
        ) : null}
        {savePending ? <p className="text-sm text-ink3" role="status" aria-live="polite">Saving your result…</p> : null}
        <ul className="text-sm text-ink space-y-1">{report.lines.found.map((l) => <li key={l}>{l}</li>)}</ul>
        <div>
          <p className="text-sm font-semibold text-ink">Best next step</p>
          {next ? (
            <>
              <p className="text-sm text-ink2">{next.title} · {displayMinutes(next.minutes)} min</p>
              <p className="text-xs text-ink3 mt-1">{next.explanation.why}</p>
            </>
          ) : <p className="text-sm text-ink2">{report.lines.next}</p>}
        </div>
        <p className="text-xs text-ink3">{report.caveat}</p>
        <ButtonLink href={next?.route.href ?? "/"} variant="primary">{next ? "Start session" : "Back to Today"}</ButtonLink>
        {next ? <ButtonLink href="/" variant="secondary">Back to Today</ButtonLink> : null}
      </Panel>
    );
  }
  return (
    <>
      {/* One line while answering. The start panel and the result both say in
          full that unreviewed questions are practice, not proof; repeating the
          banner, the label and a third caveat here put the first question
          about 700px down a phone screen. */}
      <p className="text-xs text-ink3" data-testid="quick-check-progress">
        {`Question ${index + 1} of ${selection.items.length} · ${title(item!.topicId)}${selection.practiceTier ? " · practice, not proof (unreviewed questions)" : ""}`}
      </p>
      {question ? (
        <QuestionRunner key={question.id} question={question} hintBudget={0} inDiagnostic onFinished={(attempt) => setReviewing(attempt)} />
      ) : null}
      {reviewing ? (
        // Kept in reach on a phone: the marked result can be long, so the way
        // on sits above the bottom navigation instead of at the end of it.
        <div className="sticky bottom-20 lg:bottom-4 z-10 card card-2 p-3 space-y-2 bg-surface">
          <p className="text-sm text-ink2" role="status" aria-live="polite">
            {reviewing.awarded}/{reviewing.max} on this one. {reviewing.awarded >= reviewing.max ? "Compare with the model answer if you like, then carry on." : "Read what you missed and the model answer, then carry on."}
          </p>
          {saveFailure === "progress" ? (
            <div role="alert" className="space-y-1">
              <p className="text-sm text-danger">We couldn’t save your place in this quick check.</p>
              <p className="text-sm text-ink2">Your answer and mark are still here. Try again before moving on.</p>
            </div>
          ) : null}
          {savePending ? <p className="text-sm text-ink3" role="status" aria-live="polite">Saving your place…</p> : null}
          {saveFailure === "progress" ? (
            <Button variant="primary" className="w-full min-h-11" disabled={savePending} onClick={() => void retrySave()}>
              {savePending ? "Saving…" : "Try again"}
            </Button>
          ) : (
            <Button variant="primary" className="w-full min-h-11" disabled={savePending} onClick={() => void advance()}>
              {savePending ? "Saving…" : index + 1 >= selection.items.length ? "See what I found" : "Next question"}
            </Button>
          )}
        </div>
      ) : null}
    </>
  );
}

