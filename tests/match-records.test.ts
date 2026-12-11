import { describe, expect, it } from "vitest";
import {
  matchBestLabel,
  matchScope,
  MAX_MATCH_RECORDS,
  recordMatchRun,
  sanitiseMatchRecords,
  type MatchRecords,
  type MatchRun,
} from "@/domain/match-record";
import { createCard } from "@/domain/scheduling";
import { allTopics } from "@/domain/curriculum";
import type { Card } from "@/domain/types";

// A personal best must belong to the selection the learner actually played:
// the same six cards in any order share a record, and a different selection
// cannot inherit it. The rule tests pin that a slower run never overwrites a
// faster one and that a corrupt meta row cannot break the game.

const NOW = new Date("2025-06-10T09:00:00.000Z");
const TOPIC = allTopics()[0];

function card(id: string): Card {
  return createCard({ id, userId: "u", subjectId: TOPIC.subjectId, topicId: TOPIC.id, front: id, back: `answer ${id}` }, NOW);
}

const run = (score: number, at: string, mistakes = 0): MatchRun => ({
  score,
  elapsedMs: score * 1000,
  mistakes,
  pairs: 6,
  at,
});

describe("match scope", () => {
  it("is the same for the same cards in any order, and different for a different selection", () => {
    const a = matchScope([card("a"), card("b"), card("c")]);
    const b = matchScope([card("c"), card("a"), card("b")]);
    const c = matchScope([card("a"), card("b"), card("d")]);
    expect(b).toBe(a);
    expect(c).not.toBe(a);
    expect(matchScope([])).toBe(matchScope([]));
  });
});

describe("match record rules", () => {
  it("the first finished round becomes the best", () => {
    const result = recordMatchRun({}, "scope", run(12, "2025-06-10T09:00:00.000Z"));
    expect(result.isBest).toBe(true);
    expect(result.previous).toBeNull();
    expect(result.current.score).toBe(12);
    expect(result.current.plays).toBe(1);
    expect(result.records.scope.score).toBe(12);
  });

  it("a faster round replaces the best, a slower one never does", () => {
    const first = recordMatchRun({}, "scope", run(12, "2025-06-10T09:00:00.000Z"));
    const faster = recordMatchRun(first.records, "scope", run(9, "2025-06-10T09:01:00.000Z"));
    expect(faster.isBest).toBe(true);
    expect(faster.previous?.score).toBe(12);
    expect(faster.current.score).toBe(9);

    const slower = recordMatchRun(faster.records, "scope", run(15, "2025-06-10T09:02:00.000Z"));
    expect(slower.isBest).toBe(false);
    expect(slower.current.score).toBe(9);
    expect(slower.current.at).toBe("2025-06-10T09:01:00.000Z");
    expect(slower.current.plays).toBe(3);
  });

  it("an equal score keeps the earlier record, so a tie is not a new best", () => {
    const first = recordMatchRun({}, "scope", run(10, "2025-06-10T09:00:00.000Z"));
    const tie = recordMatchRun(first.records, "scope", run(10, "2025-06-10T09:03:00.000Z", 1));
    expect(tie.isBest).toBe(false);
    expect(tie.current.score).toBe(10);
    expect(tie.current.mistakes).toBe(0);
    expect(tie.current.at).toBe("2025-06-10T09:00:00.000Z");
  });

  it("records for other selections are untouched", () => {
    const a = recordMatchRun({}, "a", run(10, "2025-06-10T09:00:00.000Z"));
    const b = recordMatchRun(a.records, "b", run(20, "2025-06-10T09:00:00.000Z"));
    expect(b.records.a.score).toBe(10);
    expect(b.records.b.score).toBe(20);
  });

  it("bounds the store but never drops the scope just played", () => {
    let records: MatchRecords = {};
    for (let i = 0; i < MAX_MATCH_RECORDS + 5; i += 1) {
      const scope = `s${i}`;
      records = recordMatchRun(
        records,
        scope,
        run(i + 1, new Date(Date.parse("2025-06-10T09:00:00.000Z") + i * 1000).toISOString()),
      ).records;
    }
    expect(Object.keys(records)).toHaveLength(MAX_MATCH_RECORDS);
    const last = recordMatchRun(records, "ancient", run(99, "2020-01-01T00:00:00.000Z"));
    expect(last.records.ancient).toBeDefined();
    expect(Object.keys(last.records)).toHaveLength(MAX_MATCH_RECORDS);
  });
});

describe("stored record hygiene", () => {
  it("drops malformed rows rather than trusting the meta store", () => {
    const clean = sanitiseMatchRecords({
      good: run(9, "2025-06-10T09:00:00.000Z"),
      negative: run(-1, "2025-06-10T09:00:00.000Z"),
      noPairs: { ...run(9, "2025-06-10T09:00:00.000Z"), pairs: 0 },
      stringScore: { ...run(9, "2025-06-10T09:00:00.000Z"), score: "9" },
      null: null,
    });
    expect(Object.keys(clean)).toEqual(["good"]);
    expect(clean.good.plays).toBe(1);
  });

  it("accepts null and arrays as an empty record set", () => {
    expect(sanitiseMatchRecords(null)).toEqual({});
    expect(sanitiseMatchRecords([])).toEqual({});
  });
});

describe("best label", () => {
  it("says why the number is there and counts the rounds", () => {
    expect(matchBestLabel(null)).toBeNull();
    const first = recordMatchRun({}, "scope", run(9, "2025-06-10T09:00:00.000Z"));
    expect(matchBestLabel(first.current)).toContain("9s over 6 pairs");
    expect(matchBestLabel(first.current)).toContain("1 round");
  });
});
