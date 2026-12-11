import type { Card } from "./types";

// ---------------------------------------------------------------------------
// Personal bests for the Match game.
//
// Match already times a round and scores it with a mistake penalty, but the
// number was thrown away when the screen closed. Quizlet's Match asks the
// learner to "beat your best time" and saves high scores; this is the same
// idea, scoped to the cards the learner actually selected. A best only ever
// compares like with like: the scope is the whole selection of cards, so an
// easier or harder selection cannot inherit someone else's record.
//
// Pure rules only — persistence lives in src/data/match-records.ts.
// ---------------------------------------------------------------------------

export interface MatchRun {
  /** Lower is better: elapsed seconds plus five per mistake. */
  score: number;
  elapsedMs: number;
  mistakes: number;
  pairs: number;
  at: string;
}

export interface MatchRecord extends MatchRun {
  /** Runs played on this scope, including the one that set the best. */
  plays: number;
}

export type MatchRecords = Record<string, MatchRecord>;

/** Keep the store bounded; a learner can play many different selections. */
export const MAX_MATCH_RECORDS = 100;

/**
 * Stable key for one card selection. Ids are sorted so the order a query or a
 * shuffle returns them in cannot create a second record for the same deck,
 * and the count is prefixed so a hash collision across deck sizes cannot
 * compare a six-card round with a twenty-card one.
 */
export function matchScope(cards: readonly Card[]): string {
  const ids = cards.map((card) => card.id).sort();
  let hash = 2166136261;
  for (const id of ids) {
    for (let i = 0; i < id.length; i += 1) {
      hash ^= id.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    hash ^= 0x2c;
    hash = Math.imul(hash, 16777619);
  }
  return `${ids.length}:${(hash >>> 0).toString(36)}`;
}

function normalise(value: unknown): MatchRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Partial<MatchRecord>;
  if (
    !Number.isFinite(row.score) ||
    !Number.isFinite(row.elapsedMs) ||
    !Number.isFinite(row.mistakes) ||
    !Number.isFinite(row.pairs) ||
    typeof row.at !== "string" ||
    (row.score ?? -1) < 0 ||
    (row.mistakes ?? -1) < 0 ||
    (row.pairs ?? 0) <= 0
  ) return null;
  return {
    score: row.score!,
    elapsedMs: row.elapsedMs!,
    mistakes: row.mistakes!,
    pairs: row.pairs!,
    at: row.at,
    plays: Number.isFinite(row.plays) ? Math.max(1, Math.floor(row.plays!)) : 1,
  };
}

/** Meta rows can be hand-edited or half-written; never trust their shape. */
export function sanitiseMatchRecords(raw: unknown): MatchRecords {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: MatchRecords = {};
  for (const [scope, value] of Object.entries(raw)) {
    const record = normalise(value);
    if (record) clean[scope] = record;
  }
  return clean;
}

export interface MatchRecordResult {
  records: MatchRecords;
  previous: MatchRecord | null;
  isBest: boolean;
  current: MatchRecord;
}

/**
 * Record one finished round. A lower score wins; an equal score keeps the
 * earlier record, since the learner did not actually beat it. Ties on the
 * clock are not a reason to overwrite a best with a slower mistake-heavy run.
 */
export function recordMatchRun(records: MatchRecords, scope: string, run: MatchRun): MatchRecordResult {
  const previous = records[scope] ?? null;
  const isBest = !previous || run.score < previous.score;
  // Return the record that now stands: a slower or tied run must leave the
  // old best intact, only counting as another play.
  const current: MatchRecord = isBest
    ? { ...run, plays: (previous?.plays ?? 0) + 1 }
    : { ...previous!, plays: previous!.plays + 1 };
  let next: MatchRecords = { ...records, [scope]: current };

  if (Object.keys(next).length > MAX_MATCH_RECORDS) {
    const keep = Object.entries(next)
      .sort((a, b) => b[1].at.localeCompare(a[1].at))
      .slice(0, MAX_MATCH_RECORDS);
    if (!keep.some(([key]) => key === scope)) keep[keep.length - 1] = [scope, current];
    next = Object.fromEntries(keep);
  }

  return { records: next, previous, isBest, current };
}

/** Short status line for the finished screen; null means no record yet. */
export function matchBestLabel(best: MatchRecord | null): string | null {
  if (!best) return null;
  return `Your best: ${best.score}s over ${best.pairs} pairs (${best.plays} round${best.plays === 1 ? "" : "s"})`;
}
