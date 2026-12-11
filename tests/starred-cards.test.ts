import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { browse, SAVED_SEARCHES } from "@/domain/browser";
import { CUSTOM_STUDY_PRESETS, buildCustomStudy } from "@/domain/custom-study";
import { allTopics } from "@/domain/curriculum";
import { createCard } from "@/domain/scheduling";
import { STAR_TAG, isStarred, starredCount, toggleCardStar, toggleStarTag } from "@/domain/starred-cards";
import type { Card } from "@/domain/types";

const NOW = new Date("2026-11-28T09:00:00.000Z");
const TOPIC = allTopics()[0];

function card(id: string, tags: string[] = []): Card {
  return {
    ...createCard(
      {
        id,
        userId: "u",
        subjectId: TOPIC.subjectId,
        topicId: TOPIC.id,
        front: `Front ${id}`,
        back: `Back ${id}`,
      },
      NOW,
    ),
    tags,
  };
}

describe("toggleStarTag", () => {
  it("stars once and leaves other tags alone", () => {
    const first = toggleStarTag(["paper-1", "hard"]);
    expect(first).toEqual(["paper-1", "hard", STAR_TAG]);
    expect(toggleStarTag(first)).toEqual(["paper-1", "hard"]);
  });

  it("is case-insensitive and clears every casing when unstarring", () => {
    expect(isStarred(card("a", ["STARRED"]))).toBe(true);
    expect(toggleStarTag(["Starred", "paper-1", "starred"])).toEqual(["paper-1"]);
  });

  it("never mutates its input", () => {
    const tags = ["paper-1"];
    toggleStarTag(tags);
    expect(tags).toEqual(["paper-1"]);
  });
});

describe("starred cards in the learner's workflow", () => {
  it("toggles a copy of the card without touching the schedule", () => {
    const original = card("a", ["paper-1"]);
    const starred = toggleCardStar(original);
    expect(isStarred(starred)).toBe(true);
    expect(isStarred(original)).toBe(false);
    expect(starred.due).toBe(original.due);
    expect(starred.stability).toBe(original.stability);
    expect(toggleCardStar(starred).tags).toEqual(["paper-1"]);
  });

  it("counts only starred cards", () => {
    expect(starredCount([card("a", ["starred"]), card("b"), card("c", ["starred", "x"])])).toBe(2);
  });

  it("is found by the browser's is:starred query", () => {
    const cards = [card("a", ["starred"]), card("b"), card("c", ["starred", "x"])];
    expect(browse(cards, { query: "is:starred", now: NOW }).cards.map((c) => c.id)).toEqual(["a", "c"]);
    expect(browse(cards, { query: "-is:starred", now: NOW }).cards.map((c) => c.id)).toEqual(["b"]);
  });

  it("has a saved search and a custom-study preset that parse cleanly", () => {
    const saved = SAVED_SEARCHES.find((entry) => entry.query === "is:starred");
    const preset = CUSTOM_STUDY_PRESETS.find((entry) => entry.spec.query === "is:starred");
    expect(saved).toBeDefined();
    expect(preset).toBeDefined();
    const cards = [card("a", ["starred"]), card("b"), card("c", ["starred"])];
    expect(buildCustomStudy(cards, preset!.spec, NOW).cards.map((c) => c.id)).toEqual(["a", "c"]);
  });
});

describe("wiring", () => {
  it("Review offers a star on the current card and Study can focus on starred cards", () => {
    const review = readFileSync("src/app/review/page.tsx", "utf8");
    expect(review).toContain("<StarButton card={current}");
    const study = readFileSync("src/app/study/page.tsx", "utf8");
    expect(study).toContain("Study starred cards");
    expect(study).toContain("SAVED_SEARCHES.map");
    expect(study).toContain("starredCount(enrolledCards)");
  });
});
