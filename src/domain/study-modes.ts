import { shuffleWithSeed } from "./shuffle";
import type { Card, Id } from "./types";

// ---------------------------------------------------------------------------
// Study modes: several ways to work the *same* cards, because different modes
// train different things.
//
// * **Learn** promotes a card through recognition → production. Multiple
//   choice first (cheap, builds familiarity), then typed recall (expensive,
//   what the exam actually asks for). A card only graduates once it has been
//   produced from memory, not merely recognised.
// * **Test** is a one-shot graded paper over a fixed set, marked at the end
//   rather than card-by-card — the point is to simulate not knowing how you
//   are doing until it is over.
// * **Match** is a timed pairing game. It is the one mode that is genuinely
//   about speed, which is why it uses fronts and backs rather than recall.
//
// All of it is pure: the components own presentation, this owns the rules.
// ---------------------------------------------------------------------------

export type StudyMode = "learn" | "test" | "match" | "diagram" | "audio" | "explanation";

// --- sibling de-duplication ------------------------------------------------
//
// Seed cards deliberately pair a key-point card with a cloze twin on the same
// spec statement. Both are text cards, so a study mode that simply shuffles
// the pool can serve the answer to one as the question of the other. Keep one
// representative per shared spec point or source mistake: the key-point card
// wins over its cloze twin, and the original order is otherwise preserved.

/** Lower wins when choosing which sibling stays in the round. */
function siblingRank(card: Card, index: number): number {
  return (card.kind === "cloze" ? 1000 : 0) + (card.origin === "seed" ? 0 : 10) + index;
}

export function burySiblingCards(cards: readonly Card[]): Card[] {
  const ranked = cards.map((card, index) => ({ card, index }));
  const owner = new Map<string, number>();
  const kept = new Set<number>();
  for (const { card, index } of [...ranked].sort((a, b) => siblingRank(a.card, a.index) - siblingRank(b.card, b.index))) {
    const keys = [
      ...(card.specPointIds ?? []).map((id) => `spec:${id}`),
      ...(card.sourceMistakeId ? [`mistake:${card.sourceMistakeId}`] : []),
    ];
    if (!keys.length) {
      kept.add(index);
      continue;
    }
    const taken = keys.find((key) => owner.has(key));
    if (taken !== undefined) {
      const incumbent = owner.get(taken)!;
      if (siblingRank(card, index) >= siblingRank(ranked[incumbent]!.card, incumbent)) continue;
      kept.delete(incumbent);
      // Move every key the old representative owned to this one, so a third
      // sibling on another of those keys cannot slip through as a new fact.
      for (const [key, value] of owner) if (value === incumbent) owner.set(key, index);
    }
    kept.add(index);
    for (const key of keys) owner.set(key, index);
  }
  return cards.filter((_, index) => kept.has(index));
}

// --- learn mode ------------------------------------------------------------

/** How many correct answers at a stage promote a card to the next one. */
const PROMOTE_AFTER = 1;
/** Cards seen this many times without progress are surfaced for a rewrite. */
export const STRUGGLE_THRESHOLD = 3;

export type LearnStage = "multiple-choice" | "typed" | "done";

export interface LearnCardState {
  cardId: Id;
  stage: LearnStage;
  correctAtStage: number;
  wrongTotal: number;
  /** Times the learner said "don't know" instead of guessing. Counted inside wrongTotal. */
  dontKnowTotal: number;
  seen: number;
}

/**
 * How a Learn answer was given. "dont-know" is honest non-recall: it demotes
 * and re-queues exactly like a wrong guess (so the card comes back), but it is
 * counted separately so a session can say so — a guess and an admitted blank
 * are different evidence, and neither is ever a correct production.
 */
export type LearnOutcome = "correct" | "wrong" | "dont-know";

export interface LearnSession {
  states: Record<Id, LearnCardState>;
  /** Ids in the order they should next be shown. */
  queue: Id[];
  answered: number;
  correct: number;
}

export function startLearnSession(cards: Card[], seed = 1): LearnSession {
  const ordered = shuffleWithSeed(cards, seed);
  return {
    states: Object.fromEntries(
      ordered.map((card) => [
        card.id,
        { cardId: card.id, stage: "multiple-choice" as LearnStage, correctAtStage: 0, wrongTotal: 0, dontKnowTotal: 0, seen: 0 },
      ]),
    ),
    queue: ordered.map((c) => c.id),
    answered: 0,
    correct: 0,
  };
}

/**
 * Apply an answer. A right answer promotes (or graduates); a wrong one drops
 * the card back to recognition and re-queues it a few places later, so it is
 * met again within the session rather than at the end of it.
 */
export function answerLearnOutcome(session: LearnSession, cardId: Id, outcome: LearnOutcome): LearnSession {
  const previous = session.states[cardId];
  if (!previous) return session;
  const correct = outcome === "correct";

  const state: LearnCardState = {
    ...previous,
    seen: previous.seen + 1,
    wrongTotal: previous.wrongTotal + (correct ? 0 : 1),
    dontKnowTotal: previous.dontKnowTotal + (outcome === "dont-know" ? 1 : 0),
    correctAtStage: correct ? previous.correctAtStage + 1 : 0,
  };

  if (correct && state.correctAtStage >= PROMOTE_AFTER) {
    state.stage = previous.stage === "multiple-choice" ? "typed" : "done";
    state.correctAtStage = 0;
  } else if (!correct) {
    // Demote: producing it from memory is clearly not secure yet.
    state.stage = "multiple-choice";
  }

  const rest = session.queue.filter((id) => id !== cardId);
  const queue = state.stage === "done" ? rest : reinsertAt(rest, cardId, correct ? 5 : 2);

  return {
    states: { ...session.states, [cardId]: state },
    queue,
    answered: session.answered + 1,
    correct: session.correct + (correct ? 1 : 0),
  };
}

/** Boolean form kept for existing callers: a plain wrong guess, never a "don't know". */
export function answerLearn(session: LearnSession, cardId: Id, correct: boolean): LearnSession {
  return answerLearnOutcome(session, cardId, correct ? "correct" : "wrong");
}

function reinsertAt<T>(queue: T[], item: T, gap: number): T[] {
  const next = [...queue];
  next.splice(Math.min(gap, next.length), 0, item);
  return next;
}

export function learnProgress(session: LearnSession): { done: number; total: number; accuracy: number; dontKnow: number } {
  const states = Object.values(session.states);
  return {
    done: states.filter((s) => s.stage === "done").length,
    total: states.length,
    accuracy: session.answered ? session.correct / session.answered : 0,
    dontKnow: states.reduce((sum, s) => sum + s.dontKnowTotal, 0),
  };
}

/** Cards that keep coming back wrong — worth rewriting rather than re-drilling. */
export function strugglingCards(session: LearnSession): Id[] {
  return Object.values(session.states)
    .filter((s) => s.wrongTotal >= STRUGGLE_THRESHOLD)
    .sort((a, b) => b.wrongTotal - a.wrongTotal)
    .map((s) => s.cardId);
}

/**
 * Distractors for a multiple-choice prompt. Drawn from the same topic first,
 * because a wrong option from another subject teaches nothing — the student
 * eliminates it on vibes rather than on knowing the material.
 */
export function buildChoices(card: Card, pool: Card[], count = 4, seed = 1): string[] {
  const sameTopic = pool.filter((c) => c.id !== card.id && c.topicId === card.topicId);
  const sameSubject = pool.filter((c) => c.id !== card.id && c.topicId !== card.topicId && c.subjectId === card.subjectId);
  const rest = pool.filter((c) => c.id !== card.id && c.subjectId !== card.subjectId);

  const candidates: string[] = [];
  for (const source of [sameTopic, sameSubject, rest]) {
    for (const other of shuffleWithSeed(source, seed)) {
      const text = other.back.trim();
      if (text && text !== card.back.trim() && !candidates.includes(text)) candidates.push(text);
      if (candidates.length >= count - 1) break;
    }
    if (candidates.length >= count - 1) break;
  }

  return shuffleWithSeed([card.back.trim(), ...candidates], seed + 7);
}

// --- test mode -------------------------------------------------------------

export type TestQuestionKind = "multiple-choice" | "written" | "true-false";

export interface TestQuestion {
  id: Id;
  cardId: Id;
  kind: TestQuestionKind;
  prompt: string;
  /** Multiple choice and true/false only. */
  options?: string[];
  correctIndex?: number;
  /** The expected answer, for written questions and for showing afterwards. */
  answer: string;
}

export interface TestSpec {
  multipleChoice: boolean;
  written: boolean;
  trueFalse: boolean;
  limit: number;
}

export const DEFAULT_TEST_SPEC: TestSpec = { multipleChoice: true, written: true, trueFalse: true, limit: 15 };

export function buildTest(cards: Card[], spec: TestSpec, seed = 1): TestQuestion[] {
  const kinds: TestQuestionKind[] = [
    ...(spec.multipleChoice ? (["multiple-choice"] as const) : []),
    ...(spec.written ? (["written"] as const) : []),
    ...(spec.trueFalse ? (["true-false"] as const) : []),
  ];
  if (!kinds.length) return [];

  const chosen = shuffleWithSeed(cards, seed).slice(0, Math.max(1, spec.limit));
  // Half the true/false questions are given a wrong answer to judge —
  // otherwise "true" is always right and the question tests nothing. Which
  // half is shuffled: deciding by parity made the key alternate T, F, T, F.
  const trueFalseIndices = chosen.map((_, index) => index).filter((index) => kinds[index % kinds.length] === "true-false");
  const lies = new Set(shuffleWithSeed(trueFalseIndices, seed + 1).slice(0, Math.floor(trueFalseIndices.length / 2)));

  return chosen.map((card, index) => {
    const kind = kinds[index % kinds.length];
    if (kind === "multiple-choice") {
      const options = buildChoices(card, cards, 4, seed + index);
      return {
        id: `${card.id}:q`,
        cardId: card.id,
        kind,
        prompt: card.front,
        options,
        correctIndex: options.indexOf(card.back.trim()),
        answer: card.back,
      };
    }
    if (kind === "true-false") {
      const lie = lies.has(index);
      const other = cards.find((c) => c.id !== card.id && c.back.trim() !== card.back.trim());
      const shown = lie && other ? other.back : card.back;
      return {
        id: `${card.id}:q`,
        cardId: card.id,
        kind,
        prompt: `${card.front}\n\nProposed answer: ${shown}`,
        options: ["True", "False"],
        correctIndex: lie && other ? 1 : 0,
        answer: card.back,
      };
    }
    return { id: `${card.id}:q`, cardId: card.id, kind: "written", prompt: card.front, answer: card.back };
  });
}

/**
 * The stored answer for "don't know". A sentinel, not typed text: a learner
 * who types the words gets the words back on the review screen, while the
 * button's honest blank is recorded distinctly from a skipped question.
 */
export const DONT_KNOW_ANSWER = "__revise_dont_know__";

export function isDontKnowAnswer(given: string): boolean {
  return given.trim() === DONT_KNOW_ANSWER;
}

/**
 * Whether the learner may mark a written answer correct themselves when the
 * device matcher said no. Written only — a choice question has one right
 * option and self-marking it would prove nothing — and never for a blank or
 * a "don't know", neither of which contains an answer to credit.
 */
export function canOverrideWrittenAnswer(question: TestQuestion, given: string, correct: boolean): boolean {
  return question.kind === "written" && !correct && given.trim() !== "" && !isDontKnowAnswer(given);
}

export interface TestResult {
  total: number;
  correct: number;
  percent: number;
  /** How many questions the learner honestly said they did not know. Always wrong. */
  dontKnowCount: number;
  /** Per question, for the review screen. */
  rows: { question: TestQuestion; given: string; correct: boolean; dontKnow: boolean; overridden: boolean }[];
  wrongCardIds: Id[];
}

export function gradeTest(
  questions: TestQuestion[],
  answers: Record<Id, string>,
  overrides?: ReadonlySet<Id> | readonly Id[],
): TestResult {
  const overriddenIds = new Set(overrides ?? []);
  const rows = questions.map((question) => {
    const given = (answers[question.id] ?? "").trim();
    const dontKnow = isDontKnowAnswer(given);
    let correct: boolean;
    if (dontKnow) {
      correct = false;
    } else if (question.kind === "written") {
      correct = matchesWritten(given, question.answer);
    } else {
      correct = given !== "" && Number(given) === question.correctIndex;
    }
    const overridden = !correct && overriddenIds.has(question.id) && canOverrideWrittenAnswer(question, given, correct);
    return { question, given, correct: correct || overridden, dontKnow, overridden };
  });

  const right = rows.filter((r) => r.correct).length;
  return {
    total: questions.length,
    correct: right,
    percent: questions.length ? Math.round((right / questions.length) * 100) : 0,
    dontKnowCount: rows.filter((r) => r.dontKnow).length,
    rows,
    wrongCardIds: rows.filter((r) => !r.correct).map((r) => r.question.cardId),
  };
}

/**
 * Written answers are marked leniently on form and strictly on content: case,
 * punctuation and articles are ignored, but the content words have to be there.
 * A student who writes "the newton" for "newton (N)" knew the answer.
 */
export function matchesWritten(given: string, expected: string): boolean {
  // Letters in any script count, so "Ω", "λ" and Welsh "dŵr" are words, and an
  // accent is optional ("dwr" is "dŵr"). Stripping everything outside a–z
  // left a symbol answer with no words, and a blank answer then matched it.
  const normalise = (text: string) =>
    text
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w && !["the", "a", "an", "is", "are", "of", "to", "in", "and", "it"].includes(w));

  if (!given.trim()) return !expected.trim();
  const all = normalise(expected);
  const got = new Set(normalise(given));
  // An answer that is only symbols ("∝", "→") has no words: compare the symbols.
  if (!all.length) return given.normalize("NFKC").replace(/\s+/g, "") === expected.normalize("NFKC").replace(/\s+/g, "");
  if (!got.size) return false;

  // Single characters in an expected answer are almost always a bracketed
  // symbol — "The newton (N)", "current (I)". Requiring them would mark a
  // complete answer wrong, so they earn credit but are never demanded.
  const wanted = all.filter((word) => word.length > 1);
  if (!wanted.length) return all.some((word) => got.has(word));

  const hits = wanted.filter((word) => got.has(word)).length;
  // Short answers must be exact-ish; long ones pass on most content words,
  // since an expected answer of twenty words rarely needs all twenty.
  const required = wanted.length <= 3 ? wanted.length : Math.ceil(wanted.length * 0.6);
  return hits >= required;
}

/**
 * A second round over only the cards missed in a first round. An unanswered
 * round has no retry. This is adapted from the common study-app behaviour of
 * re-serving just the missed items instead of repeating the whole set: short,
 * focused, and it never re-tests a card the learner already got right.
 */
export function buildMissedRetryQuestions(
  result: TestResult,
  cards: readonly Card[],
  seed = 1,
): TestQuestion[] {
  if (!result.wrongCardIds.length) return [];
  // Recreate each missed question in the kind it was missed in, so the retry
  // asks for the same form of recall — and is graded the same way. Relabelling
  // a rebuilt question's kind would leave its options or prompt mismatched to
  // the grader. The full pool stays the distractor source, as in round one.
  const missedRows = result.rows.filter((row) => !row.correct);
  const retry: TestQuestion[] = [];
  missedRows.forEach((row, index) => {
    const kind = row.question.kind;
    const spec: TestSpec = {
      multipleChoice: kind === "multiple-choice",
      written: kind === "written",
      trueFalse: kind === "true-false",
      limit: Math.max(1, cards.length),
    };
    const built = buildTest([...cards], spec, seed + 101 + index).find((q) => q.cardId === row.question.cardId);
    if (built) retry.push(built);
  });
  return retry;
}

/** How many consecutive correct retries finish a missed card. */
export const RETRY_CORRECT_TO_CLEAR = 2;

export interface MissedRetrySession {
  /** Cards still needing a retry, in the order they will be shown. */
  queue: Id[];
  /** Consecutive correct retries per card; a miss resets it. */
  streak: Record<Id, number>;
  rounds: number;
  cleared: Id[];
}

/** Start a focused retry round from a graded first round. */
export function startMissedRetry(result: TestResult, cards: readonly Card[], seed = 1): MissedRetrySession {
  const questions = buildMissedRetryQuestions(result, cards, seed);
  return {
    queue: questions.map((question) => question.cardId),
    streak: Object.fromEntries(questions.map((question) => [question.cardId, 0] as const)),
    rounds: 1,
    cleared: [],
  };
}

/**
 * Record one retry answer. A card clears after two consecutive correct
 * answers; a miss puts it back in the queue and resets its streak. Cards that
 * cleared are never re-served, so the round always shortens as it progresses.
 */
export function answerMissedRetry(session: MissedRetrySession, cardId: Id, correct: boolean): MissedRetrySession {
  if (!session.queue.includes(cardId)) return session;
  const streak = correct ? (session.streak[cardId] ?? 0) + 1 : 0;
  const cleared = streak >= RETRY_CORRECT_TO_CLEAR
    ? [...session.cleared, cardId]
    : session.cleared;
  const queue = session.queue.filter((id) => id !== cardId);
  if (!cleared.includes(cardId) || streak < RETRY_CORRECT_TO_CLEAR) queue.push(cardId);
  return {
    queue,
    streak: { ...session.streak, [cardId]: streak },
    rounds: session.rounds + 1,
    cleared,
  };
}

// --- match game ------------------------------------------------------------

export interface MatchTile {
  id: string;
  cardId: Id;
  side: "front" | "back";
  text: string;
}

/** Six pairs is the most that fits a phone screen without scrolling. */
export const MATCH_PAIRS = 6;

export function buildMatchBoard(cards: Card[], pairs = MATCH_PAIRS, seed = 1): MatchTile[] {
  // Duplicate fronts or backs make pairs ambiguous (two tiles match the same
  // text), so identical texts are skipped rather than dealt twice.
  const seenFront = new Set<string>();
  const seenBack = new Set<string>();
  const usable: Card[] = [];
  for (const card of cards) {
    const front = card.front.trim();
    const back = card.back.trim();
    if (!front || !back || seenFront.has(front) || seenBack.has(back)) continue;
    seenFront.add(front);
    seenBack.add(back);
    usable.push(card);
    if (usable.length >= Math.max(2, pairs)) break;
  }
  const tiles = usable.flatMap((card) => [
    { id: `${card.id}:front`, cardId: card.id, side: "front" as const, text: card.front },
    { id: `${card.id}:back`, cardId: card.id, side: "back" as const, text: card.back },
  ]);
  return shuffleWithSeed(tiles, seed);
}

export function isMatch(a: MatchTile, b: MatchTile): boolean {
  return a.cardId === b.cardId && a.side !== b.side;
}

/**
 * Remove both tiles of a matched pair. Passing the second tile twice left the
 * first in play, so a board could never be completed.
 */
export function matchedPairIds(matched: ReadonlySet<string>, firstId: string, secondId: string): Set<string> {
  return new Set([...matched, firstId, secondId]);
}

/** Seconds, penalised for wrong pairs so speed alone does not win. */
export function matchScore(elapsedMs: number, mistakes: number): number {
  return Math.round(elapsedMs / 1000 + mistakes * 5);
}
