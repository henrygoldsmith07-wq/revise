import { describe, expect, it } from "vitest";
import {
  buildPaperRevisionLoop,
  classifyPaperLosses,
  planPaperPractice,
  reportPaperImprovement,
  type PaperLoss,
} from "@/domain/paper-revision-loop";

// Labelled fixtures: "known" was matched to a real topic; "mystery" was not.
const losses: PaperLoss[] = [
  { questionId: "q-known", stem: "Explain the rate change", topicIds: ["chem.kinetics"], marksLost: 3, marksAvailable: 6, missedPoints: ["fewer collisions", "lower rate"] },
  { questionId: "q-mystery", stem: "An unfamiliar topic outside the tree", topicIds: [], marksLost: 2, marksAvailable: 5 },
];
const bank = [
  { id: "q-known", topicIds: ["chem.kinetics"] },
  { id: "q-fresh-1", topicIds: ["chem.kinetics"] },
  { id: "q-fresh-2", topicIds: ["chem.kinetics"] },
  { id: "q-fresh-3", topicIds: ["chem.kinetics"] },
  { id: "q-other", topicIds: ["chem.equilibrium"] },
];

describe("past-paper mistake-to-revision loop", () => {
  it("classifies a mapped loss and leaves an unmatched question explicitly unclassified", () => {
    const rows = classifyPaperLosses(losses);
    expect(rows[0]).toMatchObject({ topicId: "chem.kinetics", status: "topic-mapped" });
    expect(rows[1]).toMatchObject({ topicId: null, status: "unclassified", marksLost: 2 });
    expect(rows[1].reason).toContain("could not identify a topic");
    // No guessed first-topic fallback.
    expect(rows[1].topicId).toBeNull();
  });

  it("schedules targeted practice only on the identified topic, and a classification step for the rest", () => {
    const steps = planPaperPractice(classifyPaperLosses(losses), bank, new Set(["q-known"]));
    const practice = steps.find((step) => step.kind === "targeted-practice");
    expect(practice).toMatchObject({ topicId: "chem.kinetics", minutes: 15 });
    expect(practice?.questionIds).toEqual(["q-fresh-1", "q-fresh-2", "q-fresh-3"]);
    expect(practice?.questionIds).not.toContain("q-other");
    const classify = steps.find((step) => step.kind === "needs-classification");
    expect(classify).toMatchObject({ topicId: null, questionIds: [] });
  });

  it("reports before-only until a reattempt, then the improvement on the same question", () => {
    const classified = classifyPaperLosses(losses);
    const before = reportPaperImprovement(classified, []);
    expect(before.map((row) => row.status)).toEqual(["before-only", "unclassified"]);

    const after = reportPaperImprovement(classified, [
      { questionId: "q-known", awarded: 6, max: 6 },
    ]);
    expect(after[0]).toMatchObject({ status: "improved", marksLostBefore: 3, marksLostAfter: 0 });
    expect(after[1]).toMatchObject({ status: "unclassified", marksLostAfter: null });

    const unchanged = reportPaperImprovement(classified, [
      { questionId: "q-known", awarded: 3, max: 6 },
      { questionId: "q-mystery", awarded: 5, max: 5 },
    ]);
    expect(unchanged[0].status).toBe("unchanged");
    // A perfect reattempt of an unclassified question cannot make it classified.
    expect(unchanged[1].status).toBe("unclassified");
  });

  it("builds a complete loop with a visible unclassified total and an honest summary", () => {
    const loop = buildPaperRevisionLoop({
      losses,
      bank,
      reattempts: [{ questionId: "q-known", awarded: 5, max: 6 }],
      seenQuestionIds: new Set(["q-known"]),
    });
    expect(loop.unclassifiedMarks).toBe(2);
    expect(loop.classified).toHaveLength(2);
    expect(loop.practice.some((step) => step.kind === "needs-classification")).toBe(true);
    expect(loop.improvement[0].status).toBe("improved");
    expect(loop.summary).toContain("explicitly unclassified");
    expect(loop.summary).toContain("improved");
  });

  it("is deterministic and repeat-safe: rebuilding from the same labelled state does not duplicate steps or claim new improvement", () => {
    const input = { losses, bank, seenQuestionIds: new Set(["q-known"]) };
    const first = buildPaperRevisionLoop(input);
    const second = buildPaperRevisionLoop(input);
    expect(second).toEqual(first);
    expect(second.practice.filter((step) => step.kind === "needs-classification")).toHaveLength(1);
    expect(second.improvement.filter((row) => row.status === "improved")).toHaveLength(0);
  });

  it("survives a save/reload round-trip of its plain-data state", () => {
    const loop = buildPaperRevisionLoop({ losses, bank });
    const restored = JSON.parse(JSON.stringify(loop)) as typeof loop;
    expect(restored).toEqual(loop);
    expect(restored.classified[1].status).toBe("unclassified");
  });

  it("handles an empty paper without inventing practice or improvement", () => {
    const empty = buildPaperRevisionLoop({ losses: [], bank });
    expect(empty.classified).toEqual([]);
    expect(empty.practice).toEqual([]);
    expect(empty.unclassifiedMarks).toBe(0);
    expect(empty.summary).toContain("0 past-paper questions reviewed");
  });

  it("does not practise a fully lost question under an unclassified label", () => {
    const onlyUnknown = buildPaperRevisionLoop({ losses: [losses[1]!], bank });
    expect(onlyUnknown.practice).toHaveLength(1);
    expect(onlyUnknown.practice[0].kind).toBe("needs-classification");
    expect(onlyUnknown.improvement[0].status).toBe("unclassified");
  });
});
