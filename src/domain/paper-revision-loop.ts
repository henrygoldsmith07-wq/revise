// ---------------------------------------------------------------------------
// Past-paper mistake -> revision loop.
//
// A paper question that cannot be identified with a topic must stay explicitly
// unclassified. Guessing the subject's first topic, or dropping the loss
// silently, would invent evidence and hide marks the learner still needs.
// This module is pure: it takes labelled fixtures (question, topic ids, audit
// marks, attempts) and returns the classification, the targeted practice step
// and the before/after improvement. It never writes to the bank or the store.
// ---------------------------------------------------------------------------

import type { Id } from "./types";

export interface PaperLoss {
  questionId: Id;
  stem: string;
  /** Topic ids actually established for this question; empty means unknown. */
  topicIds: readonly Id[];
  marksLost: number;
  marksAvailable: number;
  /** The mark-scheme points that were dropped, when marked. */
  missedPoints?: readonly string[];
}

export interface ClassifiedLoss {
  questionId: Id;
  /** `null` when no topic was identified: the loss stays unclassified. */
  topicId: Id | null;
  status: "topic-mapped" | "unclassified";
  marksLost: number;
  marksAvailable: number;
  reason: string;
}

export interface PracticeStep {
  kind: "targeted-practice" | "needs-classification";
  topicId: Id | null;
  questionIds: Id[];
  minutes: number;
  reason: string;
}

export interface ImprovementRow {
  questionId: Id;
  topicId: Id | null;
  status: "unclassified" | "before-only" | "improved" | "unchanged";
  marksLostBefore: number;
  marksLostAfter: number | null;
}

export interface RevisionLoop {
  classified: ClassifiedLoss[];
  practice: PracticeStep[];
  improvement: ImprovementRow[];
  summary: string;
  /** Marks with no topic, kept visible rather than guessed or dropped. */
  unclassifiedMarks: number;
}

/** Classify each lost question; an empty topic list is never guessed. */
export function classifyPaperLosses(losses: readonly PaperLoss[]): ClassifiedLoss[] {
  return losses.map((loss) => {
    const topicId = loss.topicIds.length ? loss.topicIds[0]! : null;
    return {
      questionId: loss.questionId,
      topicId,
      status: topicId ? "topic-mapped" : "unclassified",
      marksLost: loss.marksLost,
      marksAvailable: loss.marksAvailable,
      reason: topicId
        ? `Identified as topic ${topicId}.`
        : "Revise could not identify a topic for this question, so it stays unclassified rather than being filed under a guessed topic.",
    };
  });
}

/**
 * Schedule one short targeted practice step per topic with a mapped loss.
 * Unclassified losses get a visible step that asks for classification first;
 * no question is invented for them and they are not mixed into a topic queue.
 */
export function planPaperPractice(
  classified: readonly ClassifiedLoss[],
  bank: readonly { id: Id; topicIds: readonly Id[] }[],
  seenQuestionIds: ReadonlySet<Id> = new Set(),
): PracticeStep[] {
  const steps: PracticeStep[] = [];
  const byTopic = new Map<Id, ClassifiedLoss[]>();
  for (const row of classified) {
    if (row.topicId && row.marksLost > 0) byTopic.set(row.topicId, [...(byTopic.get(row.topicId) ?? []), row]);
  }
  for (const [topicId, rows] of byTopic) {
    const fresh = bank.filter((q) => q.topicIds.includes(topicId) && !seenQuestionIds.has(q.id)).slice(0, 3);
    steps.push({
      kind: "targeted-practice",
      topicId,
      questionIds: fresh.map((q) => q.id),
      minutes: 15,
      reason: `Revisit ${topicId}: ${rows.reduce((sum, row) => sum + row.marksLost, 0)} mark(s) lost.`,
    });
  }
  if (classified.some((row) => row.status === "unclassified" && row.marksLost > 0)) {
    steps.push({
      kind: "needs-classification",
      topicId: null,
      questionIds: [],
      minutes: 5,
      reason: "Identify the topic of the unclassified paper question before scheduling practice on it.",
    });
  }
  return steps;
}

/**
 * Compare the original paper loss with a later reattempt of the same question.
 * A reattempt that has not happened yet is reported as `before-only`, never as
 * an improvement. Nothing is inferred from a different question id.
 */
export function reportPaperImprovement(
  classified: readonly ClassifiedLoss[],
  reattempts: readonly { questionId: Id; awarded: number; max: number }[],
): ImprovementRow[] {
  const byQuestion = new Map(reattempts.map((attempt) => [attempt.questionId, attempt] as const));
  return classified.map((row) => {
    if (row.status === "unclassified") {
      return { questionId: row.questionId, topicId: null, status: "unclassified", marksLostBefore: row.marksLost, marksLostAfter: null };
    }
    const attempt = byQuestion.get(row.questionId);
    if (!attempt) {
      return { questionId: row.questionId, topicId: row.topicId, status: "before-only", marksLostBefore: row.marksLost, marksLostAfter: null };
    }
    const marksLostAfter = Math.max(0, attempt.max - attempt.awarded);
    return {
      questionId: row.questionId,
      topicId: row.topicId,
      status: marksLostAfter < row.marksLost ? "improved" : "unchanged",
      marksLostBefore: row.marksLost,
      marksLostAfter,
    };
  });
}

/** The full loop over labelled fixtures, in one call for the normal entry point. */
export function buildPaperRevisionLoop(input: {
  losses: readonly PaperLoss[];
  bank: readonly { id: Id; topicIds: readonly Id[] }[];
  reattempts?: readonly { questionId: Id; awarded: number; max: number }[];
  seenQuestionIds?: ReadonlySet<Id>;
}): RevisionLoop {
  const classified = classifyPaperLosses(input.losses);
  const practice = planPaperPractice(classified, input.bank, input.seenQuestionIds);
  const improvement = reportPaperImprovement(classified, input.reattempts ?? []);
  const unclassifiedMarks = classified.filter((row) => row.status === "unclassified").reduce((sum, row) => sum + row.marksLost, 0);
  const improved = improvement.filter((row) => row.status === "improved");
  const beforeOnly = improvement.filter((row) => row.status === "before-only");
  const summary = [
    `${classified.length} past-paper question${classified.length === 1 ? "" : "s"} reviewed.`,
    unclassifiedMarks > 0 ? `${unclassifiedMarks} mark(s) are explicitly unclassified and need a topic before practice.` : null,
    improved.length ? `${improved.length} improved after targeted practice.` : null,
    beforeOnly.length ? `${beforeOnly.length} still waiting for a reattempt.` : null,
  ].filter(Boolean).join(" ");
  return { classified, practice, improvement, summary, unclassifiedMarks };
}
