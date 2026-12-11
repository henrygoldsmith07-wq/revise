"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_FOCUS_TIMER_CONFIG,
  advanceFocusTimer,
  focusPhaseLabel,
  focusTimerRemaining,
  formatFocusTime,
  initialFocusTimer,
  parseFocusTimer,
  pauseFocusTimer,
  phaseBudget,
  resetFocusTimer,
  startFocusTimer,
  type FocusTimerState,
} from "@/domain/focus-timer";
import { Button, Panel, cx } from "./ui";

// Device-local convenience, not learner evidence. The key is deliberately
// separate from IndexedDB and from the outbox: a timer must never be synced,
// counted as study time or used to claim progress.
const STORAGE_KEY = "revise.focusTimer";

function loadTimer(): FocusTimerState {
  if (typeof window === "undefined") return initialFocusTimer();
  try {
    return parseFocusTimer(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return initialFocusTimer();
  }
}

export function FocusTimer() {
  // Server and first client render agree on the fresh state; the saved state
  // is read after mount so hydration never depends on this device's storage.
  const [state, setState] = useState<FocusTimerState>(() => initialFocusTimer());
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read storage after the first render so hydration never depends on this
    // device's data; the microtask keeps the effect body free of setState.
    queueMicrotask(() => {
      setState(loadTimer());
      setNow(Date.now());
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!state.running) return;
    // A phase that ran out while the tab was away moves on exactly once, and
    // waits for the learner to start the next phase.
    const tick = () => {
      const at = Date.now();
      setNow(at);
      setState((current) => advanceFocusTimer(current, at));
    };
    const interval = window.setInterval(tick, 500);
    window.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("visibilitychange", tick);
    };
  }, [state.running]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be disabled; the timer still works for this page view.
    }
  }, [state, ready]);

  const remaining = now ? focusTimerRemaining(state, now) : state.remainingMs;
  const label = focusPhaseLabel(state.phase);
  const config = DEFAULT_FOCUS_TIMER_CONFIG;
  const inSet = state.completedFocus % config.cyclesBeforeLongBreak;
  const changed =
    state.running ||
    state.phase !== "focus" ||
    state.completedFocus > 0 ||
    state.remainingMs !== phaseBudget("focus");

  return (
    <Panel className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">{label}</p>
          <p
            role="timer"
            aria-label="Time left"
            data-testid="focus-time"
            className="text-3xl font-semibold tabular-nums text-ink"
          >
            {formatFocusTime(remaining)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={() =>
              setState((current) =>
                current.running ? pauseFocusTimer(current, Date.now()) : startFocusTimer(current, Date.now()),
              )
            }
          >
            {state.running ? "Pause" : "Start"}
          </Button>
          <Button variant="ghost" disabled={!changed} onClick={() => setState(resetFocusTimer())}>
            Reset
          </Button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">{label}</span>

      <div className="flex items-center gap-1.5" aria-label={`${inSet} of ${config.cyclesBeforeLongBreak} focus cycles in this set`}>
        {Array.from({ length: config.cyclesBeforeLongBreak }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cx("h-2 w-2 rounded-full", index < inSet ? "bg-accent" : "bg-line")}
          />
        ))}
        <span className="ml-2 text-[11px] text-ink3">{state.completedFocus} focus cycles finished</span>
      </div>

      <p className="text-[11px] text-ink3">
        Time only. This timer does not change your cards, streak or progress.
      </p>
    </Panel>
  );
}
