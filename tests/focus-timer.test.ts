import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_FOCUS_TIMER_CONFIG,
  advanceFocusTimer,
  focusPhaseLabel,
  focusTimerRemaining,
  formatFocusTime,
  initialFocusTimer,
  parseFocusTimer,
  pauseFocusTimer,
  resetFocusTimer,
  startFocusTimer,
  type FocusTimerConfig,
} from "@/domain/focus-timer";

const NOW = 1_800_000_000_000;
const SHORT: FocusTimerConfig = { focusMs: 10_000, shortBreakMs: 4_000, longBreakMs: 9_000, cyclesBeforeLongBreak: 2 };

describe("focus timer defaults", () => {
  it("starts paused on a 25-minute focus phase", () => {
    const state = initialFocusTimer();
    expect(state).toEqual({
      phase: "focus",
      remainingMs: 25 * 60_000,
      running: false,
      endsAt: null,
      completedFocus: 0,
    });
    expect(DEFAULT_FOCUS_TIMER_CONFIG).toEqual({
      focusMs: 25 * 60_000,
      shortBreakMs: 5 * 60_000,
      longBreakMs: 15 * 60_000,
      cyclesBeforeLongBreak: 4,
    });
  });

  it("labels each phase in plain words", () => {
    expect(focusPhaseLabel("focus")).toBe("Focus");
    expect(focusPhaseLabel("short-break")).toBe("Short break");
    expect(focusPhaseLabel("long-break")).toBe("Long break");
  });
});

describe("start, pause and resume", () => {
  it("counts down from an end instant and starts only once", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    expect(running.running).toBe(true);
    expect(running.endsAt).toBe(NOW + 10_000);
    expect(focusTimerRemaining(running, NOW + 2_500, SHORT)).toBe(7_500);
    expect(startFocusTimer(running, NOW + 2_500, SHORT)).toBe(running);
  });

  it("pauses with exactly what was left and resumes from there", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    const paused = pauseFocusTimer(running, NOW + 3_000, SHORT);
    expect(paused.running).toBe(false);
    expect(paused.endsAt).toBeNull();
    expect(paused.remainingMs).toBe(7_000);
    expect(pauseFocusTimer(paused, NOW + 9_000, SHORT)).toBe(paused);
    const resumed = startFocusTimer(paused, NOW + 60_000, SHORT);
    expect(resumed.endsAt).toBe(NOW + 60_000 + 7_000);
    expect(focusTimerRemaining(resumed, NOW + 61_000, SHORT)).toBe(6_000);
  });

  it("starts a full phase when the saved remainder is zero instead of finishing instantly", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    // Paused at the exact end: the phase is at rest with nothing left.
    const atRest = pauseFocusTimer(running, NOW + 10_000, SHORT);
    expect(atRest.remainingMs).toBe(0);
    const restarted = startFocusTimer(atRest, NOW + 20_000, SHORT);
    expect(restarted.running).toBe(true);
    expect(restarted.remainingMs).toBe(10_000);
    expect(restarted.endsAt).toBe(NOW + 20_000 + 10_000);
    expect(focusTimerRemaining(restarted, NOW + 20_000, SHORT)).toBe(10_000);
    // A persisted paused state with a zero remainder behaves the same way.
    const parsed = parseFocusTimer(JSON.stringify(atRest), SHORT);
    expect(parsed.remainingMs).toBe(0);
    expect(startFocusTimer(parsed, NOW + 30_000, SHORT).endsAt).toBe(NOW + 30_000 + 10_000);
  });

  it("never shows more than the phase budget after a clock correction", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    expect(focusTimerRemaining(running, NOW - 500_000, SHORT)).toBe(10_000);
    expect(focusTimerRemaining(running, NOW + 500_000, SHORT)).toBe(0);
  });
});

describe("phase changes", () => {
  it("moves a finished focus phase to a paused short break", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    const expired = { ...running, endsAt: NOW - 1 };
    const next = advanceFocusTimer(expired, NOW, SHORT);
    expect(next).toEqual({
      phase: "short-break",
      remainingMs: 4_000,
      running: false,
      endsAt: null,
      completedFocus: 1,
    });
    // A paused phase does not advance again just because time passes.
    expect(advanceFocusTimer(next, NOW + 60_000, SHORT)).toBe(next);
  });

  it("takes a long break at the end of a set, then returns to focus", () => {
    const firstBreak = advanceFocusTimer({ ...startFocusTimer(initialFocusTimer(), NOW, SHORT), endsAt: NOW - 1 }, NOW, SHORT);
    expect(firstBreak.phase).toBe("short-break");
    // A break must finish before the next focus cycle can begin.
    const ready = advanceFocusTimer({ ...startFocusTimer(firstBreak, NOW, SHORT), endsAt: NOW - 1 }, NOW, SHORT);
    expect(ready.phase).toBe("focus");
    const secondFocus = startFocusTimer(ready, NOW, SHORT);
    const second = advanceFocusTimer({ ...secondFocus, endsAt: NOW - 1 }, NOW, SHORT);
    expect(second.phase).toBe("long-break");
    expect(second.remainingMs).toBe(9_000);
    expect(second.completedFocus).toBe(2);

    const breakRunning = startFocusTimer(second, NOW, SHORT);
    const backToFocus = advanceFocusTimer({ ...breakRunning, endsAt: NOW - 1 }, NOW, SHORT);
    expect(backToFocus.phase).toBe("focus");
    expect(backToFocus.remainingMs).toBe(10_000);
    expect(backToFocus.completedFocus).toBe(2);
    expect(backToFocus.running).toBe(false);
  });

  it("does not advance a phase that still has time", () => {
    const running = startFocusTimer(initialFocusTimer(), NOW, SHORT);
    expect(advanceFocusTimer(running, NOW + 1_000, SHORT)).toBe(running);
  });

  it("reset returns a fresh focus phase and discards the cycle count", () => {
    const finished = advanceFocusTimer({ ...startFocusTimer(initialFocusTimer(), NOW, SHORT), endsAt: NOW - 1 }, NOW, SHORT);
    expect(resetFocusTimer(SHORT)).toEqual(initialFocusTimer(SHORT));
    expect(resetFocusTimer(SHORT).completedFocus).toBe(0);
    expect(finished.completedFocus).toBe(1);
  });
});

describe("persisted timer state", () => {
  it("falls back to a fresh timer for missing, malformed or inconsistent data", () => {
    const fresh = initialFocusTimer();
    expect(parseFocusTimer(null)).toEqual(fresh);
    expect(parseFocusTimer("not json")).toEqual(fresh);
    expect(parseFocusTimer("[]")).toEqual(fresh);
    expect(parseFocusTimer(JSON.stringify({ ...fresh, phase: "napping" }))).toEqual(fresh);
    expect(parseFocusTimer(JSON.stringify({ ...fresh, completedFocus: 1.5 }))).toEqual(fresh);
    expect(parseFocusTimer(JSON.stringify({ ...fresh, endsAt: NOW }))).toEqual(fresh);
    expect(parseFocusTimer(JSON.stringify({ ...fresh, running: true }))).toEqual(fresh);
  });

  it("round-trips a running timer and clamps an impossible remainder", () => {
    const running = { ...startFocusTimer(initialFocusTimer(), NOW, SHORT), endsAt: NOW + 4_000 };
    expect(parseFocusTimer(JSON.stringify(running), SHORT)).toEqual(running);
    const oversized = { ...running, remainingMs: 99_999 };
    // A saved remainder is clamped to its phase budget, never to the end instant.
    expect(parseFocusTimer(JSON.stringify(oversized), SHORT).remainingMs).toBe(10_000);
  });
});

describe("display", () => {
  it("formats seconds, minutes and hours without a blank clock", () => {
    expect(formatFocusTime(0)).toBe("0:00");
    expect(formatFocusTime(-1)).toBe("0:00");
    expect(formatFocusTime(65_000)).toBe("1:05");
    expect(formatFocusTime(25 * 60_000)).toBe("25:00");
    expect(formatFocusTime(3_661_000)).toBe("1:01:01");
  });

  it("is mounted on Study and never claims to be study evidence", () => {
    const study = readFileSync("src/app/study/page.tsx", "utf8");
    expect(study).toContain('import { FocusTimer } from "@/components/FocusTimer"');
    expect(study).toContain("<FocusTimer />");
    expect(study).toContain("Focus timer");
    const component = readFileSync("src/components/FocusTimer.tsx", "utf8");
    expect(component).toContain("does not change your cards, streak or progress");
    expect(component).toContain('aria-label="Time left"');
  });
});
