import { describe, expect, it } from "vitest";
import {
  createCard,
  effectiveGrade,
  gradeCard,
  previewIntervals,
  replayStabilityBefore,
} from "@/domain/scheduling";
import type { Card } from "@/domain/types";

// ts-fsrs seeds its interval fuzz from (review time, reps, difficulty x
// stability), so two grades of the same card state at the same instant are
// deterministic — exact due-date equality below is safe.
const NOW = new Date("2025-06-01T09:00:00.000Z");
const DAY_MS = 86_400_000;

function card(overrides: Partial<Card> = {}): Card {
  return {
    ...createCard(
      { id: "c1", userId: "u", subjectId: "s", topicId: "t", front: "front", back: "back" },
      NOW,
    ),
    ...overrides,
  };
}

function dueMs(due: string): number {
  return new Date(`${due}T09:00:00.000Z`).getTime();
}

describe("effectiveGrade", () => {
  it("never upgrades a failed recall, whatever the confidence", () => {
    for (const confidence of [undefined, 1, 2, 3, 4, 5] as const) {
      expect(effectiveGrade("again", confidence)).toBe("again");
    }
  });

  it("steps a passing grade down once when confidence is 1 or 2", () => {
    expect(effectiveGrade("easy", 1)).toBe("good");
    expect(effectiveGrade("easy", 2)).toBe("good");
    expect(effectiveGrade("good", 1)).toBe("hard");
    expect(effectiveGrade("good", 2)).toBe("hard");
    // "hard" is already the shortest passing step; a correct answer must not
    // be recorded as a lapse.
    expect(effectiveGrade("hard", 1)).toBe("hard");
    expect(effectiveGrade("hard", 2)).toBe("hard");
  });

  it("leaves the button grade alone from confidence 3 up, and when unset", () => {
    for (const grade of ["hard", "good", "easy"] as const) {
      expect(effectiveGrade(grade, 3)).toBe(grade);
      expect(effectiveGrade(grade, 4)).toBe(grade);
      expect(effectiveGrade(grade, 5)).toBe(grade);
      expect(effectiveGrade(grade, undefined)).toBe(grade);
    }
  });
});

describe("confidence in the schedule", () => {
  it("schedules a 'good' press with low confidence exactly like an honest 'hard'", () => {
    const folded = gradeCard(card(), effectiveGrade("good", 1), NOW);
    const hard = gradeCard(card(), "hard", NOW);
    expect(folded.due).toBe(hard.due);
    expect(folded.stability).toBe(hard.stability);
    // …and strictly sooner than the button alone promised.
    const pressed = gradeCard(card(), "good", NOW);
    expect(dueMs(folded.due)).toBeLessThan(dueMs(pressed.due));
  });

  it("never schedules a low-confidence press later than the button alone", () => {
    for (const grade of ["hard", "good", "easy"] as const) {
      for (const confidence of [1, 2] as const) {
        const folded = gradeCard(card(), effectiveGrade(grade, confidence), NOW);
        const pressed = gradeCard(card(), grade, NOW);
        expect(dueMs(folded.due)).toBeLessThanOrEqual(dueMs(pressed.due));
      }
    }
  });

  it("leaves the schedule untouched at confidence 3 and above", () => {
    for (const grade of ["hard", "good", "easy"] as const) {
      for (const confidence of [3, 4, 5] as const) {
        const folded = gradeCard(card(), effectiveGrade(grade, confidence), NOW);
        const pressed = gradeCard(card(), grade, NOW);
        expect(folded.due).toBe(pressed.due);
        expect(folded.stability).toBe(pressed.stability);
      }
    }
  });
});

describe("confidence in the button previews", () => {
  it("each button previews the interval the press will actually set", () => {
    const plain = previewIntervals(card(), NOW);
    const guessing = previewIntervals(card(), NOW, undefined, 1);
    expect(guessing.good).toBe(plain.hard);
    expect(guessing.easy).toBe(plain.good);
    expect(guessing.hard).toBe(plain.hard);
    expect(guessing.again).toBe(plain.again);
  });

  it("previews match the card the save path would produce", () => {
    const plain = previewIntervals(card(), NOW);
    expect(previewIntervals(card(), NOW, undefined, 4)).toEqual(plain);
    // Guessing never pushes a button's promise out; the passing ones shorten.
    const guessing = previewIntervals(card(), NOW, undefined, 1);
    for (const grade of ["again", "hard", "good", "easy"] as const) {
      expect(guessing[grade]).toBeLessThanOrEqual(plain[grade]);
    }
    expect(guessing.good).toBeLessThan(plain.good);
    expect(guessing.easy).toBeLessThan(plain.easy);
  });
});

describe("confidence in the tuning replay", () => {
  it("replays a low-confidence 'good' as the 'hard' the scheduler applied", () => {
    const T1 = new Date(NOW.getTime() + DAY_MS);
    const asFolded = replayStabilityBefore([
      { grade: "good", confidence: 1, reviewedAt: NOW.toISOString() },
      { grade: "good", reviewedAt: T1.toISOString() },
    ]);
    const asHard = replayStabilityBefore([
      { grade: "hard", reviewedAt: NOW.toISOString() },
      { grade: "good", reviewedAt: T1.toISOString() },
    ]);
    const asPressed = replayStabilityBefore([
      { grade: "good", reviewedAt: NOW.toISOString() },
      { grade: "good", reviewedAt: T1.toISOString() },
    ]);
    expect(asFolded).toEqual(asHard);
    expect(asFolded[1]).not.toBeNull();
    expect(asPressed[1]).not.toBeNull();
    // Weaker evidence means less stability carried into the next review.
    expect(asFolded[1]!).toBeLessThan(asPressed[1]!);
  });

  it("matches the stability the live gradeCard produced for the same history", () => {
    const first = gradeCard(card(), effectiveGrade("good", 1), NOW);
    const before = replayStabilityBefore([
      { grade: "good", confidence: 1, reviewedAt: NOW.toISOString() },
      { grade: "good", reviewedAt: new Date(NOW.getTime() + DAY_MS).toISOString() },
    ]);
    expect(before[0]).toBeNull();
    // Fuzz moves due dates, never stability, so live and replay must agree:
    // entry 1 is the stability the card carried into its second review.
    expect(before[1]).toBeCloseTo(first.stability, 9);
  });
});
