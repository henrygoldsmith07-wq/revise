"use client";

// The six learner words. Normal states are plain text; only the two that ask for
// action (Needs work, Regressed) get a chip. The reason stays on the tooltip and in
// screen-reader text, so the list stays quiet and the "why does Revise think this?" answer is one tap away.

import { LEARNER_STATE_LABEL, LEARNER_STATE_TONE, type LearnerStateView } from "@/domain/learner-state";
import { Pill } from "./ui";

const EXCEPTIONS = new Set<LearnerStateView["state"]>(["needs-work", "regressed"]);

export function LearnerStateTag({ view }: { view: LearnerStateView }) {
  const label = (
    <>
      {LEARNER_STATE_LABEL[view.state]}
      <span className="sr-only">. {view.detail}</span>
    </>
  );
  if (!EXCEPTIONS.has(view.state)) {
    return (
      <span className="text-[11px] text-ink3" title={view.detail}>
        {label}
      </span>
    );
  }
  return (
    <Pill tone={LEARNER_STATE_TONE[view.state]} title={view.detail}>
      {label}
    </Pill>
  );
}
