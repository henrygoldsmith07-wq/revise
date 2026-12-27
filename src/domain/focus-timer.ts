// A focus timer for study sessions. Quizlet's Pomodoro page shows a 25:00
// countdown split into 25-minute blocks with breaks; Anki's MIT-licensed Aura
// add-on shows pause/resume, preserved state and short/long breaks. Only the
// behaviour is adapted here: original code, no wording, assets or code copied.
//
// This is a clock, not evidence. It never writes to a card, a review log, the
// streak or any progress claim, and it says so in the UI. All time decisions
// take `now` as an argument so the rules stay pure and testable.

export type FocusPhase = "focus" | "short-break" | "long-break";

export interface FocusTimerConfig {
  focusMs: number;
  shortBreakMs: number;
  longBreakMs: number;
  /** Focus cycles in a set before a long break. Always at least 1. */
  cyclesBeforeLongBreak: number;
}

export const DEFAULT_FOCUS_TIMER_CONFIG: FocusTimerConfig = {
  focusMs: 25 * 60_000,
  shortBreakMs: 5 * 60_000,
  longBreakMs: 15 * 60_000,
  cyclesBeforeLongBreak: 4,
};

export interface FocusTimerState {
  phase: FocusPhase;
  /** Milliseconds left while paused, or the full budget while at rest. */
  remainingMs: number;
  running: boolean;
  /** Wall-clock instant the running phase ends; null when paused or at rest. */
  endsAt: number | null;
  /** Focus cycles finished so far — used for the long-break cadence. */
  completedFocus: number;
}

const PHASES: FocusPhase[] = ["focus", "short-break", "long-break"];

function safeConfig(config: FocusTimerConfig): FocusTimerConfig {
  return {
    focusMs: Math.max(1, Math.floor(config.focusMs)),
    shortBreakMs: Math.max(1, Math.floor(config.shortBreakMs)),
    longBreakMs: Math.max(1, Math.floor(config.longBreakMs)),
    cyclesBeforeLongBreak: Math.max(1, Math.floor(config.cyclesBeforeLongBreak)),
  };
}

export function phaseBudget(phase: FocusPhase, config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG): number {
  const c = safeConfig(config);
  if (phase === "short-break") return c.shortBreakMs;
  if (phase === "long-break") return c.longBreakMs;
  return c.focusMs;
}

export function initialFocusTimer(config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG): FocusTimerState {
  return {
    phase: "focus",
    remainingMs: phaseBudget("focus", config),
    running: false,
    endsAt: null,
    completedFocus: 0,
  };
}

/** Milliseconds left at an instant. A running phase can never show more than
 * its budget, so a device clock correction cannot freeze the countdown. */
export function focusTimerRemaining(
  state: FocusTimerState,
  now: number,
  config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG,
): number {
  if (!state.running || state.endsAt === null) {
    return Math.min(phaseBudget(state.phase, config), Math.max(0, state.remainingMs));
  }
  return Math.min(phaseBudget(state.phase, config), Math.max(0, state.endsAt - now));
}

/** Start (or resume) a phase from where it was paused. A zero remainder means
 * the phase is at rest and gets a full budget rather than an instant finish. */
export function startFocusTimer(
  state: FocusTimerState,
  now: number,
  config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG,
): FocusTimerState {
  if (state.running) return state;
  const budget = phaseBudget(state.phase, config);
  const remaining = state.remainingMs > 0 ? Math.min(budget, Math.max(1, state.remainingMs)) : budget;
  return { ...state, remainingMs: remaining, running: true, endsAt: now + remaining };
}

/** Stop the clock and keep exactly what was left. Idempotent while paused. */
export function pauseFocusTimer(
  state: FocusTimerState,
  now: number,
  config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG,
): FocusTimerState {
  if (!state.running || state.endsAt === null) return state;
  return {
    ...state,
    remainingMs: focusTimerRemaining(state, now, config),
    running: false,
    endsAt: null,
  };
}

/** Move one finished phase to the next. The next phase is paused: leaving the
 * tab must never silently tick through study and break cycles. A focus cycle
 * completes a set of four before a long break; a break goes back to focus. */
export function advanceFocusTimer(
  state: FocusTimerState,
  now: number,
  config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG,
): FocusTimerState {
  if (!state.running || focusTimerRemaining(state, now, config) > 0) return state;
  const c = safeConfig(config);
  if (state.phase === "focus") {
    const completedFocus = state.completedFocus + 1;
    const phase: FocusPhase = completedFocus % c.cyclesBeforeLongBreak === 0 ? "long-break" : "short-break";
    return { phase, remainingMs: phaseBudget(phase, config), running: false, endsAt: null, completedFocus };
  }
  return {
    phase: "focus",
    remainingMs: c.focusMs,
    running: false,
    endsAt: null,
    completedFocus: state.completedFocus,
  };
}

export function resetFocusTimer(config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG): FocusTimerState {
  return initialFocusTimer(config);
}

/** localStorage is untrusted device data. Anything malformed or inconsistent
 * falls back to a fresh timer rather than a broken countdown. */
export function parseFocusTimer(
  raw: string | null,
  config: FocusTimerConfig = DEFAULT_FOCUS_TIMER_CONFIG,
): FocusTimerState {
  if (!raw) return initialFocusTimer(config);
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return initialFocusTimer(config);
    const candidate = value as Partial<FocusTimerState>;
    if (!candidate.phase || !PHASES.includes(candidate.phase)) return initialFocusTimer(config);
    if (typeof candidate.remainingMs !== "number" || !Number.isFinite(candidate.remainingMs)) return initialFocusTimer(config);
    if (typeof candidate.completedFocus !== "number" || !Number.isInteger(candidate.completedFocus) || candidate.completedFocus < 0) return initialFocusTimer(config);
    if (typeof candidate.running !== "boolean") return initialFocusTimer(config);
    if (candidate.running && (typeof candidate.endsAt !== "number" || !Number.isFinite(candidate.endsAt))) return initialFocusTimer(config);
    if (!candidate.running && candidate.endsAt !== null && candidate.endsAt !== undefined) return initialFocusTimer(config);
    return {
      phase: candidate.phase,
      remainingMs: Math.min(phaseBudget(candidate.phase, config), Math.max(0, candidate.remainingMs)),
      running: candidate.running,
      endsAt: candidate.running ? (candidate.endsAt as number) : null,
      completedFocus: candidate.completedFocus,
    };
  } catch {
    return initialFocusTimer(config);
  }
}

/** mm:ss while under an hour, h:mm:ss beyond it. */
export function formatFocusTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const seconds = String(total % 60).padStart(2, "0");
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes}:${seconds}`;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${seconds}`;
}

export function focusPhaseLabel(phase: FocusPhase): string {
  if (phase === "short-break") return "Short break";
  if (phase === "long-break") return "Long break";
  return "Focus";
}
