import { describe, expect, it } from "vitest";
import { seedQuestions } from "@/content";
import { markQuestion } from "@/domain/marking";
import {
  HUMAN_MARKING_CORPUS,
  scoreHumanMarkingCorpus,
} from "@/domain/human-marking-corpus";
import { paraphraseCases } from "./fixtures/marking-paraphrase-set";
import { markingTransforms } from "./fixtures/marking-transform-set";

// ---------------------------------------------------------------------------
// Transform bench (eleventh pass, 2026-12-17).
//
// tests/fixtures/marking-paraphrase-set.ts measures hand-written rephrasings;
// this bench measures systematic ones. Each transform in
// tests/fixtures/marking-transform-set.ts rewrites an answer mechanically in
// a way that keeps its content for an examiner (noise, synonyms, symbols said
// in words, strippable lead-ins). Every design-set answer and every
// human-corpus row already has a measured baseline award, so the bench
// asserts a relative invariant that needs no new human labels:
//
//   a meaning-preserving rewrite must never score lower than the original
//   wording, and must never buy credit for an opposite-claim (wrong-set)
//   answer.
//
// Measured before the marker changes (50 design answers, 11 wrong answers
// and the 12-row corpus under 7 transforms): 12 drops and 3 gains, all
// clustered — lead-in prose defeating the working reader and the
// self-retraction cap, "equals" unread as a relation, case-sensitive variable
// and unit reading, a final full stop flipping the recitation cap. After
// those fixes: 0 drops, 0 gains. New failures name specific rewrites to
// inspect.
// ---------------------------------------------------------------------------

const byId = new Map(seedQuestions.map((q) => [q.id, q] as const));

function mark(questionId: string, answer: string) {
  const q = byId.get(questionId);
  if (!q) throw new Error(`bench question missing from the bank: ${questionId}`);
  return markQuestion(q, { [q.parts[0]!.id]: answer });
}

interface BenchFailure {
  transform: string;
  where: string;
  baseline: number;
  transformed: number;
}

const design = paraphraseCases.filter((c) => c.set === "design");
const wrong = paraphraseCases.filter((c) => c.set === "wrong");

function collectDesignDrops(): BenchFailure[] {
  const failures: BenchFailure[] = [];
  for (const c of design) {
    const baseline = mark(c.questionId, c.answer).awarded;
    for (const t of markingTransforms) {
      const rewritten = t.apply(c.answer);
      if (rewritten === c.answer) continue;
      const awarded = mark(c.questionId, rewritten).awarded;
      if (awarded < baseline) failures.push({ transform: t.id, where: c.questionId, baseline, transformed: awarded });
    }
  }
  return failures;
}

function collectWrongGains(): BenchFailure[] {
  const failures: BenchFailure[] = [];
  for (const c of wrong) {
    const baseline = mark(c.questionId, c.answer).awarded;
    for (const t of markingTransforms) {
      const rewritten = t.apply(c.answer);
      if (rewritten === c.answer) continue;
      const awarded = mark(c.questionId, rewritten).awarded;
      if (awarded > baseline) failures.push({ transform: t.id, where: c.questionId, baseline, transformed: awarded });
    }
  }
  return failures;
}

function collectCorpusDrops(): BenchFailure[] {
  const baseline = scoreHumanMarkingCorpus(HUMAN_MARKING_CORPUS, (question, answers) => markQuestion(question, answers));
  const failures: BenchFailure[] = [];
  for (const row of baseline.rows) {
    const corpusRow = HUMAN_MARKING_CORPUS.rows.find((r) => r.id === row.rowId)!;
    for (const t of markingTransforms) {
      const rewrittenAnswers = Object.fromEntries(
        Object.entries(corpusRow.answers).map(([partId, answer]) => [partId, t.apply(answer)]),
      );
      const marked = markQuestion(corpusRow.question, rewrittenAnswers);
      row.predictedAwards.forEach((base, i) => {
        const awarded = marked.marked[i]?.awarded ?? 0;
        if (awarded < base) failures.push({ transform: t.id, where: `${row.rowId} part ${i}`, baseline: base, transformed: awarded });
      });
    }
  }
  return failures;
}

describe("marking transform bench", () => {
  it("every transform rewrites a meaningful share of the design answers (no vacuous pass)", () => {
    for (const t of markingTransforms) {
      const changed = design.filter((c) => t.apply(c.answer) !== c.answer).length;
      // 3, not more: a niche transform (units said in words) honestly fires on
      // only a few of the symbol-heavy design answers; the guard exists to
      // catch a transform that silently never fires at all.
      expect(changed, `${t.id} rewrote only ${changed} of ${design.length} answers`).toBeGreaterThanOrEqual(3);
    }
  });

  it("no transform drops marks on a correct design answer (relative invariant)", () => {
    expect(collectDesignDrops()).toEqual([]);
  });

  it("no transform buys marks for an opposite-claim wrong answer", () => {
    expect(collectWrongGains()).toEqual([]);
  });

  it("no transform drops marks on any human-corpus row (relative invariant)", () => {
    expect(collectCorpusDrops()).toEqual([]);
  });
});
