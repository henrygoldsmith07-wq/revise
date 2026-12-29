"use client";

// The one dominant action on Today, from the Next Best Action engine: what to
// do, how long, why, what it is worth, what happens after, and one Start button.
// Everything that explains the ranking sits behind a "Why this?" disclosure
// built only from computed evidence — never invented numbers.

import { displayMinutes } from "@/domain/minutes";
import { useEffect } from "react";
import { getSubject, getTopic } from "@/domain/curriculum";
import { describeFocus } from "@/domain/today-focus";
import { useStoreFields } from "@/state/store";
import { Button } from "./ui";
import { LEARNER_STATE_LABEL } from "@/domain/learner-state";
import type { RevisionAction, RevisionPlan } from "@/domain/revision-engine";
import { ButtonLink, Pill } from "./ui";
import { ForwardIcon } from "./icons";
import { captureProductEvent } from "@/lib/product-telemetry";
import { flushPilotEvents, recordPilotEvent } from "@/lib/pilot-telemetry";

const TONE = { "not-checked": "neutral", "needs-work": "danger", improving: "accent", "awaiting-proof": "review", proven: "success", regressed: "danger" } as const;

function evidenceStrengthLine(action: RevisionAction): string | null {
  if (action.confidence < 0.35) return "Evidence is still limited — this step will help find the next gap.";
  if (action.evidenceStrength >= 0.7) return "This is backed by solid recent evidence.";
  if (action.evidenceStrength >= 0.4) return "This rests on some recent evidence.";
  return null;
}

export function BestNextStep({ action, plan }: { action: RevisionAction; plan: RevisionPlan }) {
  const subject = getSubject(action.subjectId)?.name ?? "your course";
  const topicTitle = action.topicIds.length === 1 ? (getTopic(action.topicIds[0]!)?.title ?? null) : null;
  const queued = plan.actions.slice(1, 4);
  const waiting = plan.deferred.filter((d) => /Waiting for the delay/.test(d.reason)).slice(0, 2);
  const e = action.explanation;
  const focus = describeFocus(action, subject);
  const { settings, updateSettings, recordFunnel, userId } = useStoreFields("settings", "updateSettings", "recordFunnel", "userId");
  const blockedTopic = plan.authoringNeeds.find((n) => action.topicIds.includes(n.topicId))?.topicId;
  const strength = evidenceStrengthLine(action);
  const isProof = action.type === "proof-check";
  const pilotOn = settings.pilotTelemetry === true;
  useEffect(() => {
    void recordFunnel("next_action_shown", action.type);
    void recordFunnel("recommendation_displayed", action.id);
    captureProductEvent("recommendation.shown", { kind: action.type, minutes: Math.ceil(action.minutes) });
    // A barrier on the lost marks themselves is not a supply shortfall, so it is not counted as one.
    if (blockedTopic && action.type === "evidence-gap" && !action.explanation.limit) {
      void recordFunnel("proof_blocked_by_supply", blockedTopic);
      if (pilotOn && userId) {
        recordPilotEvent(userId, { event: "proof.blocked", subjectId: action.subjectId });
        void flushPilotEvents(userId);
      }
    }
  }, [action.id, action.type, action.subjectId, action.minutes, action.explanation.limit, blockedTopic, pilotOn, recordFunnel, userId]);
  return (
    <section aria-label="What to do now" className="grid gap-4">
      <div className="min-w-0">
        {/* One eyebrow line, with the time as the card's big numeral; state pills follow it. */}
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="today-focus-eyebrow text-[13px] font-semibold text-speak">Do this now</p>
            {action.proofStatus && action.proofStatus !== "not-checked" ? <Pill tone={TONE[action.proofStatus]}>{LEARNER_STATE_LABEL[action.proofStatus]}</Pill> : null}
            {isProof ? <Pill tone="review">Proof check</Pill> : null}
          </div>
          {action.minutes > 0 ? (
            <p className="shrink-0 text-right leading-none" aria-label={`About ${Math.round(action.minutes)} minutes`}>
              <span className="text-[2.5rem] font-extrabold tracking-[-0.04em] tabular-nums text-ink">{Math.round(action.minutes)}</span>
              <span className="ml-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink3">min</span>
            </p>
          ) : null}
        </div>
        <h2 className="mt-2 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-4xl">{focus.title}</h2>
        {/* The engine's titles name the topic or the subject; the subline only
            earns its line when it adds something the title has not said. */}
        {(() => {
          const titleLower = focus.title.toLowerCase();
          const topicInTitle = topicTitle != null && titleLower.includes(topicTitle.toLowerCase());
          const subjectInTitle = titleLower.includes(subject.toLowerCase());
          if (subjectInTitle && (topicInTitle || topicTitle == null)) return null;
          return (
            <p className="mt-1 text-base font-medium text-ink sm:mt-2 sm:text-lg">
              {topicTitle && !topicInTitle ? `${focus.subject} · ${topicTitle}` : focus.subject}
            </p>
          );
        })()}
        <p className="mt-1 text-sm text-ink2">{focus.examLine} · {focus.stake}</p>
        {isProof ? (
          <p className="mt-2 max-w-2xl rounded-lg border border-review/40 bg-reviewsoft px-3 py-2 text-xs text-ink2">
            This question is new and you have no hints. Your answer will count as evidence.
          </p>
        ) : null}
        <ButtonLink
          href={focus.cta.href}
          variant="primary"
          size="md"
          className="btn-pill mt-5 min-h-[3.5rem] w-full text-base font-semibold sm:w-auto sm:px-8"
          onClick={() => {
            void recordFunnel("recommendation_accepted", action.id);
            captureProductEvent("recommendation.accepted", { kind: action.type, minutes: Math.ceil(action.minutes) });
            if (pilotOn && userId) {
              recordPilotEvent(userId, { event: "recommendation.started", subjectId: action.subjectId, minutes: Math.ceil(action.minutes) });
              void flushPilotEvents(userId);
            }
          }}
        >
          {isProof ? "Start proof check" : focus.cta.label} <ForwardIcon size={17} aria-hidden />
        </ButtonLink>
        {focus.skippable ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full min-h-11 sm:ml-2 sm:w-auto"
            onClick={() => {
              void recordFunnel("diagnostic_skipped", action.subjectId);
              void updateSettings({ quickCheckSkipped: [...new Set([...(settings.quickCheckSkipped ?? []), ...settings.subjectIds])] });
            }}
          >
            Skip, just start revising
          </Button>
        ) : null}
        <p className="mt-5 max-w-2xl border-t border-line pt-4 text-[13px] leading-5 text-ink2">{focus.why}</p>
        {strength ? <p className="mt-1 max-w-2xl text-xs text-ink3">{strength}</p> : null}
        <details className="mt-4 max-w-2xl">
          <summary className="cursor-pointer select-none text-sm font-medium text-ink2 min-h-11 inline-flex items-center">Why this?</summary>
          <dl className="mt-2 space-y-2 text-sm leading-6 text-ink2" aria-label="Why this recommendation">
            <div><dt className="font-semibold text-ink">Why now</dt><dd>{e.whyNow}</dd></div>
            <div><dt className="font-semibold text-ink">Why before the others</dt><dd>{e.whyBefore}</dd></div>
            <div><dt className="font-semibold text-ink">What it is based on</dt><dd>{e.evidence.length ? <ul className="list-disc pl-5">{e.evidence.map((line) => <li key={line}>{line}</li>)}</ul> : "No checked answers yet — this step creates the first evidence."}</dd></div>
            <div><dt className="font-semibold text-ink">What will prove it worked</dt><dd>{e.proves}</dd></div>
            {e.limit ? (
              <div><dt className="font-semibold text-ink">Evidence limit</dt><dd>{e.limit}</dd></div>
            ) : blockedTopic ? (
              <div><dt className="font-semibold text-ink">Evidence limit</dt><dd>You improved here, but Revise does not yet have enough reviewed new questions to prove it.</dd></div>
            ) : null}
            {action.effectiveness && action.effectiveness.level !== "neutral" ? (
              <div><dt className="font-semibold text-ink">What has worked for you</dt><dd>{action.effectiveness.uncertainty === "high"
                ? "Early signs only, from a small number of completed checks."
                : action.effectiveness.weight >= 1
                  ? `This kind of session has tended to hold up for you after a delay (${action.effectiveness.samples} checked).`
                  : `This kind of session has held up less well for you (${action.effectiveness.samples} checked), so it is suggested only because the gap is worth it.`}</dd></div>
            ) : null}
          </dl>
        </details>
        {/* What this buys next sits in the queue, not in a third always-visible
            prose line: the engine's after-string (e.g. a mission stage title)
            reads as a queue row, never as "Then: repair: …". */}
        {focus.after || queued.length || waiting.length ? (
          <details className="mt-3 max-w-2xl">
            <summary className="cursor-pointer select-none text-sm font-medium text-ink2">What comes after</summary>
            <ul className="mt-2 space-y-1 text-sm text-ink2">
              {focus.after ? <li>{focus.after.replace(/^After this: /, "")}</li> : null}
              {queued.map((q) => <li key={q.id}>{q.title} · {displayMinutes(q.minutes)} min</li>)}
              {waiting.map((w) => <li key={w.action.id}>{w.action.title}: {w.reason.replace(/^Waiting for the delay to pass: /, "")}</li>)}
            </ul>
          </details>
        ) : null}
      </div>
    </section>
  );
}
