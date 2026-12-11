import { describe, expect, it } from "vitest";
import { allTopics } from "@/domain/curriculum";
import {
  diagramScore,
  isDiagramCard,
  isDiagramComplete,
  parseDiagram,
  placeLabel,
  serialiseDiagram,
  startDiagramRound,
} from "@/domain/diagrams";
import { createCard } from "@/domain/scheduling";
import { shuffleWithSeed } from "@/domain/shuffle";
import {
  answerLearn,
  answerLearnOutcome,
  answerMissedRetry,
  buildChoices,
  buildMatchBoard,
  buildMissedRetryQuestions,
  buildTest,
  burySiblingCards,
  canOverrideWrittenAnswer,
  DEFAULT_TEST_SPEC,
  DONT_KNOW_ANSWER,
  gradeTest,
  isDontKnowAnswer,
  isMatch,
  learnProgress,
  matchScore,
  matchesWritten,
  startLearnSession,
  startMissedRetry,
  strugglingCards,
} from "@/domain/study-modes";
import type { Card } from "@/domain/types";

const NOW = new Date("2025-06-10T09:00:00.000Z");
const TOPIC = allTopics()[0];
const OTHER_TOPIC = allTopics().find((t) => t.subjectId !== TOPIC.subjectId)!;

function card(id: string, front: string, back: string, topicId = TOPIC.id, subjectId = TOPIC.subjectId): Card {
  return createCard({ id, userId: "u", subjectId, topicId, front, back }, NOW);
}

const deck = [
  card("a", "What is the unit of force?", "The newton"),
  card("b", "What is the unit of energy?", "The joule"),
  card("c", "What is the unit of power?", "The watt"),
  card("d", "What is the unit of charge?", "The coulomb"),
  card("e", "What is the unit of pressure?", "The pascal"),
];

describe("shuffleWithSeed", () => {
  it("is deterministic for a seed and never mutates its input", () => {
    const order = deck.map((c) => c.id);
    expect(shuffleWithSeed(deck, 7).map((c) => c.id)).toEqual(shuffleWithSeed(deck, 7).map((c) => c.id));
    expect(deck.map((c) => c.id)).toEqual(order);
  });

  it("keeps every element", () => {
    expect(shuffleWithSeed(deck, 3).map((c) => c.id).sort()).toEqual(deck.map((c) => c.id).sort());
  });

  it("puts a multiple-choice answer in each of four positions equally often", () => {
    // The old LCG took `state % 4` from its low bits and put the answer first
    // a third of the time and second only a sixth.
    const counts = [0, 0, 0, 0];
    for (let seed = 1; seed <= 20_000; seed++) counts[shuffleWithSeed([0, 1, 2, 3], seed).indexOf(0)]!++;
    for (const count of counts) expect(Math.abs(count / 20_000 - 0.25)).toBeLessThan(0.02);
  });
});

describe("learn mode", () => {
  it("starts every card at recognition", () => {
    const session = startLearnSession(deck, 1);
    expect(session.queue).toHaveLength(deck.length);
    expect(Object.values(session.states).every((s) => s.stage === "multiple-choice")).toBe(true);
  });

  it("promotes recognition → production → done, never skipping production", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];

    session = answerLearn(session, id, true);
    expect(session.states[id].stage).toBe("typed");
    // Still in the queue: recognising it is not the same as knowing it.
    expect(session.queue).toContain(id);

    session = answerLearn(session, id, true);
    expect(session.states[id].stage).toBe("done");
    expect(session.queue).not.toContain(id);
  });

  it("demotes to recognition on a wrong answer and re-queues it soon", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];
    session = answerLearn(session, id, true);
    session = answerLearn(session, id, false);

    expect(session.states[id].stage).toBe("multiple-choice");
    expect(session.states[id].wrongTotal).toBe(1);
    // Re-queued near the front, not dumped at the end of the session.
    expect(session.queue.indexOf(id)).toBeLessThanOrEqual(3);
  });

  it("tracks progress and accuracy", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];
    session = answerLearn(session, id, true);
    session = answerLearn(session, id, true);

    const progress = learnProgress(session);
    expect(progress.done).toBe(1);
    expect(progress.total).toBe(deck.length);
    expect(progress.accuracy).toBe(1);
  });

  it("flags cards that keep coming back wrong", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];
    for (let i = 0; i < 3; i++) session = answerLearn(session, id, false);
    expect(strugglingCards(session)).toContain(id);
  });

  it("ignores an answer for a card that is not in the session", () => {
    const session = startLearnSession(deck, 1);
    expect(answerLearn(session, "not-here", true)).toBe(session);
  });
});

describe("buildChoices", () => {
  it("always includes the right answer and fills to the requested count", () => {
    const choices = buildChoices(deck[0], deck, 4, 1);
    expect(choices).toContain(deck[0].back);
    expect(choices).toHaveLength(4);
    expect(new Set(choices).size).toBe(4);
  });

  it("prefers distractors from the same topic, which are the plausible ones", () => {
    const mixed = [...deck, card("far", "Unrelated", "Something else entirely", OTHER_TOPIC.id, OTHER_TOPIC.subjectId)];
    const choices = buildChoices(deck[0], mixed, 4, 1);
    expect(choices).not.toContain("Something else entirely");
  });

  it("copes with a pool too small to fill the options", () => {
    const choices = buildChoices(deck[0], [deck[0]], 4, 1);
    expect(choices).toEqual([deck[0].back]);
  });
});

describe("matchesWritten", () => {
  it("ignores case, punctuation and articles", () => {
    expect(matchesWritten("the newton", "The newton (N)")).toBe(true);
    expect(matchesWritten("NEWTON!", "newton")).toBe(true);
  });

  it("requires the content words on a short answer", () => {
    expect(matchesWritten("joule", "The newton")).toBe(false);
    expect(matchesWritten("", "The newton")).toBe(false);
  });

  it("never marks a blank answer right, even when the expected answer is a symbol", () => {
    for (const symbol of ["Ω", "λ", "∝", "π"]) {
      expect(matchesWritten("", symbol), symbol).toBe(false);
      expect(matchesWritten("   ", symbol), symbol).toBe(false);
    }
    expect(matchesWritten("Ω", "Ω")).toBe(true);
    expect(matchesWritten("ω", "Ω")).toBe(true);
    expect(matchesWritten("λ", "Ω")).toBe(false);
    expect(matchesWritten("∝", "∝")).toBe(true);
    expect(matchesWritten("→", "∝")).toBe(false);
  });

  it("reads accented and Greek letters as letters, with accents optional", () => {
    expect(matchesWritten("dwr", "dŵr")).toBe(true);
    expect(matchesWritten("dŵr", "dŵr")).toBe(true);
    expect(matchesWritten("tân", "dŵr")).toBe(false);
    expect(matchesWritten("lambda λ", "wavelength λ")).toBe(false);
    expect(matchesWritten("wavelength", "wavelength λ")).toBe(true);
  });

  it("passes a long answer on most of its content words, not all", () => {
    const expected = "Concentration of reactants falls so there are fewer successful collisions per second";
    expect(matchesWritten("concentration of reactants falls, fewer successful collisions per second", expected)).toBe(true);
    expect(matchesWritten("something about chemistry", expected)).toBe(false);
  });
});

describe("cloze across active study modes", () => {
  const cloze = card("cloze", "ATP is produced by […].", "aerobic respiration");
  cloze.kind = "cloze";
  cloze.clozeSource = "ATP is produced by aerobic respiration.";

  it("tests the missing fragment rather than the completed sentence", () => {
    const choices = buildChoices(cloze, [cloze, ...deck], 4, 3);
    expect(choices).toContain("aerobic respiration");

    const [written] = buildTest(
      [cloze],
      { multipleChoice: false, written: true, trueFalse: false, limit: 1 },
      1,
    );
    expect(written.prompt).toBe("ATP is produced by […].");
    expect(written.answer).toBe("aerobic respiration");

    const board = buildMatchBoard([cloze, ...deck], 2, 1);
    expect(board.some((tile) => tile.text === "ATP is produced by […].")).toBe(true);
    expect(board.some((tile) => tile.text === "aerobic respiration")).toBe(true);
  });
});

describe("test mode", () => {
  it("builds only the requested question kinds", () => {
    const mcqOnly = buildTest(deck, { multipleChoice: true, written: false, trueFalse: false, limit: 5 }, 1);
    expect(mcqOnly.every((q) => q.kind === "multiple-choice")).toBe(true);
    expect(buildTest(deck, { multipleChoice: false, written: false, trueFalse: false, limit: 5 }, 1)).toEqual([]);
  });

  it("respects the limit", () => {
    expect(buildTest(deck, { ...DEFAULT_TEST_SPEC, limit: 2 }, 1)).toHaveLength(2);
  });

  it("points multiple choice at a real option index", () => {
    const questions = buildTest(deck, { multipleChoice: true, written: false, trueFalse: false, limit: 5 }, 1);
    for (const question of questions) {
      expect(question.options![question.correctIndex!]).toBe(question.answer.trim());
    }
  });

  it("does not alternate the true/false key, and makes about half of them false", () => {
    const many = Array.from({ length: 24 }, (_, i) => card(`tf${i}`, `Q${i}`, `A${i}`));
    for (const seed of [1, 2, 4242]) {
      const key = buildTest(many, { multipleChoice: false, written: false, trueFalse: true, limit: 24 }, seed)
        .map((q) => (q.correctIndex === 0 ? "T" : "F"))
        .join("");
      expect(key, `seed ${seed}`).not.toMatch(/^(?:TF)+T?$|^(?:FT)+F?$/);
      expect(key.split("F").length - 1, `seed ${seed}`).toBe(12);
    }
  });

  it("makes some true/false statements false, or the mode tests nothing", () => {
    const questions = buildTest(deck, { multipleChoice: false, written: false, trueFalse: true, limit: 5 }, 1);
    const answers = new Set(questions.map((q) => q.correctIndex));
    expect(answers.size).toBeGreaterThan(1);
  });

  it("grades every kind and lists the cards to revisit", () => {
    const questions = buildTest(deck, DEFAULT_TEST_SPEC, 1);
    const answers: Record<string, string> = {};
    for (const question of questions) {
      answers[question.id] =
        question.kind === "written" ? question.answer : String(question.correctIndex);
    }
    const perfect = gradeTest(questions, answers);
    expect(perfect.correct).toBe(questions.length);
    expect(perfect.percent).toBe(100);
    expect(perfect.wrongCardIds).toEqual([]);

    const blank = gradeTest(questions, {});
    expect(blank.correct).toBe(0);
    expect(blank.wrongCardIds).toHaveLength(questions.length);
  });
});

describe("match game", () => {
  it("lays out two tiles per card and shuffles them", () => {
    const board = buildMatchBoard(deck, 4, 1);
    expect(board).toHaveLength(8);
    expect(board.filter((t) => t.side === "front")).toHaveLength(4);
  });

  it("matches only a front with its own back", () => {
    const board = buildMatchBoard(deck, 3, 1);
    const front = board.find((t) => t.side === "front")!;
    const ownBack = board.find((t) => t.cardId === front.cardId && t.side === "back")!;
    const otherBack = board.find((t) => t.cardId !== front.cardId && t.side === "back")!;

    expect(isMatch(front, ownBack)).toBe(true);
    expect(isMatch(front, otherBack)).toBe(false);
    // Two fronts of the same card cannot exist, but two identical sides must
    // never count as a pair either.
    expect(isMatch(front, front)).toBe(false);
  });

  it("penalises mistakes in the score", () => {
    expect(matchScore(30_000, 0)).toBe(30);
    expect(matchScore(30_000, 2)).toBe(40);
  });
});

describe("diagrams", () => {
  const spec = {
    imageUrl: "data:image/png;base64,AAAA",
    hotspots: [
      { id: "1", x: 20, y: 30, label: "Nucleus" },
      { id: "2", x: 70, y: 60, label: "Mitochondrion" },
    ],
  };
  const diagramCard = card("diagram", "Label the cell", serialiseDiagram(spec));

  it("round-trips through a card's back", () => {
    expect(isDiagramCard(diagramCard)).toBe(true);
    expect(parseDiagram(diagramCard)).toEqual(spec);
  });

  it("is not confused by an ordinary card", () => {
    expect(parseDiagram(deck[0])).toBeNull();
    expect(isDiagramCard(deck[0])).toBe(false);
  });

  it("refuses a damaged payload rather than half-rendering it", () => {
    expect(parseDiagram(card("x", "f", "@diagram:{not json"))).toBeNull();
    expect(parseDiagram(card("x", "f", "@diagram:{\"imageUrl\":\"u\",\"hotspots\":[]}"))).toBeNull();
  });

  it("clamps out-of-range coordinates into the image", () => {
    const wild = card("x", "f", '@diagram:{"imageUrl":"u","hotspots":[{"id":"1","x":-40,"y":900,"label":"L"}]}');
    const parsed = parseDiagram(wild)!;
    expect(parsed.hotspots[0].x).toBe(0);
    expect(parsed.hotspots[0].y).toBe(100);
  });

  it("accepts a correct placement and rejects a wrong one", () => {
    const round = startDiagramRound(spec, 1);
    expect(round.bank).toHaveLength(2);

    const wrong = placeLabel(round, "1", "Mitochondrion");
    expect(wrong.correct).toBe(false);
    expect(wrong.round.wrong).toBe(1);
    // Rejected, not stuck on the diagram in the wrong place.
    expect(wrong.round.placed["1"]).toBeUndefined();

    const right = placeLabel(round, "1", "Nucleus");
    expect(right.correct).toBe(true);
    expect(right.round.placed["1"]).toBe("Nucleus");
    expect(right.round.bank).not.toContain("Nucleus");
  });

  it("ignores case and spacing when comparing labels", () => {
    const round = startDiagramRound(spec, 1);
    expect(placeLabel(round, "1", "  nucleus ").correct).toBe(true);
  });

  it("reports completion and accuracy", () => {
    let round = startDiagramRound(spec, 1);
    expect(isDiagramComplete(round)).toBe(false);

    round = placeLabel(round, "1", "Mitochondrion").round; // a miss
    round = placeLabel(round, "1", "Nucleus").round;
    round = placeLabel(round, "2", "Mitochondrion").round;

    expect(isDiagramComplete(round)).toBe(true);
    const score = diagramScore(round);
    expect(score.placed).toBe(2);
    expect(score.total).toBe(2);
    expect(score.accuracy).toBeCloseTo(2 / 3, 5);
  });
});

describe("sibling card de-duplication", () => {
  const sibling = (id: string, kind: Card["kind"], specPointIds: string[], overrides: Partial<Card> = {}) =>
    createCard({ id, userId: "u", subjectId: TOPIC.subjectId, topicId: TOPIC.id, front: id, back: `Answer ${id}`, kind, specPointIds, ...overrides }, NOW);

  it("keeps the key-point card and drops its cloze twin on the same spec point", () => {
    const key = sibling("key", "basic", ["sp-01"]);
    const cloze = sibling("cloze", "cloze", ["sp-01"], { clozeSource: "Answer {{c1::key}}" });
    expect(burySiblingCards([key, cloze]).map((card) => card.id)).toEqual(["key"]);
    expect(burySiblingCards([cloze, key]).map((card) => card.id)).toEqual(["key"]);
  });

  it("keeps cards on different spec points and cards with no spec point", () => {
    const a = sibling("a", "basic", ["sp-01"]);
    const b = sibling("b", "basic", ["sp-02"]);
    const plain = sibling("plain", "basic", []);
    expect(burySiblingCards([a, b, plain]).map((card) => card.id)).toEqual(["a", "b", "plain"]);
  });

  it("keeps one card per source mistake", () => {
    const a = sibling("a", "mistake", [], { sourceMistakeId: "m1" });
    const b = sibling("b", "basic", [], { sourceMistakeId: "m1" });
    expect(burySiblingCards([a, b])).toHaveLength(1);
  });

  it("does not mutate its input and is deterministic", () => {
    const cards = [
      sibling("kp", "basic", ["sp-01", "sp-02"]),
      sibling("cloze", "cloze", ["sp-02"]),
      sibling("other", "basic", ["sp-03"]),
    ];
    const ids = cards.map((card) => card.id);
    const first = burySiblingCards(cards);
    expect(first.map((card) => card.id)).toEqual(["kp", "other"]);
    expect(cards.map((card) => card.id)).toEqual(ids);
    expect(burySiblingCards(cards)).toEqual(first);
  });
});

describe("missed-only retry round", () => {
  const questions = buildTest(deck, { ...DEFAULT_TEST_SPEC, limit: 3 }, 1);
  // Answer the first question wrong and the others right. Written questions
  // need their answer text, not a choice index.
  const wrong = questions[0]!;
  const answerCorrectly = (question: (typeof questions)[number]) =>
    question.kind === "written" ? question.answer : String(question.correctIndex);
  const firstRound = gradeTest(questions, Object.fromEntries(
    questions.map((question) => [question.id, question.id === wrong.id ? "-1" : answerCorrectly(question)]),
  ));

  it("re-serves only the missed card, never the ones already answered correctly", () => {
    expect(firstRound.wrongCardIds).toEqual([wrong.cardId]);
    const retry = buildMissedRetryQuestions(firstRound, deck, 1);
    expect(retry).toHaveLength(1);
    expect(retry[0]!.cardId).toBe(wrong.cardId);
    expect(retry[0]!.kind).toBe(wrong.kind);
  });

  it("has no retry round when nothing was missed", () => {
    const perfect = gradeTest(questions, Object.fromEntries(
      questions.map((question) => [question.id, answerCorrectly(question)]),
    ));
    expect(buildMissedRetryQuestions(perfect, deck, 1)).toEqual([]);
  });

  it("clears a card only after two consecutive correct retries", () => {
    let session = startMissedRetry(firstRound, deck, 1);
    const id = wrong.cardId;
    expect(session.queue).toContain(id);
    session = answerMissedRetry(session, id, true);
    expect(session.cleared).toEqual([]);
    expect(session.queue).toContain(id);
    session = answerMissedRetry(session, id, true);
    expect(session.cleared).toEqual([id]);
    expect(session.queue).not.toContain(id);
  });

  it("resets the streak on a miss and cannot clear an absent card", () => {
    let session = startMissedRetry(firstRound, deck, 1);
    const id = wrong.cardId;
    session = answerMissedRetry(session, id, true);
    session = answerMissedRetry(session, id, false);
    expect(session.streak[id]).toBe(0);
    expect(session.queue).toContain(id);
    const unchanged = answerMissedRetry(session, "not-in-round", true);
    expect(unchanged).toBe(session);
  });
});

describe("honest don't know", () => {
  it("demotes and re-queues like a wrong answer, but counts separately in Learn", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];
    session = answerLearnOutcome(session, id, "correct");
    expect(session.states[id].stage).toBe("typed");
    session = answerLearnOutcome(session, id, "dont-know");
    const state = session.states[id];
    expect(state.stage).toBe("multiple-choice");
    expect(state.wrongTotal).toBe(1);
    expect(state.dontKnowTotal).toBe(1);
    expect(session.queue).toContain(id);
    expect(session.queue.indexOf(id)).toBeLessThanOrEqual(3);
    const progress = learnProgress(session);
    expect(progress.dontKnow).toBe(1);
    expect(progress.accuracy).toBeCloseTo(0.5);
    expect(progress.done).toBe(0);
  });

  it("never promotes a card, at either stage, and repeated don't-knows flag it as struggling", () => {
    let session = startLearnSession(deck, 1);
    const id = session.queue[0];
    for (let i = 0; i < 3; i++) session = answerLearnOutcome(session, id, "dont-know");
    expect(session.states[id].stage).toBe("multiple-choice");
    expect(session.states[id].dontKnowTotal).toBe(3);
    expect(strugglingCards(session)).toContain(id);
    expect(learnProgress(session).done).toBe(0);
  });

  it("is always wrong in Test, distinct from blank, and enters the missed retry", () => {
    const questions = buildTest(deck, { ...DEFAULT_TEST_SPEC, limit: 3 }, 1);
    const answers = Object.fromEntries(questions.map((q) => [q.id, DONT_KNOW_ANSWER]));
    const result = gradeTest(questions, answers);
    expect(result.correct).toBe(0);
    expect(result.dontKnowCount).toBe(3);
    expect(result.rows.every((r) => r.dontKnow && !r.correct && !r.overridden)).toBe(true);
    expect(result.wrongCardIds).toHaveLength(3);
    expect(buildMissedRetryQuestions(result, deck, 1)).toHaveLength(3);
    expect(isDontKnowAnswer(` ${DONT_KNOW_ANSWER} `)).toBe(true);
    expect(isDontKnowAnswer("the newton")).toBe(false);
  });

  it("rebuilds each retry question in the kind it was missed, with matching shape", () => {
    const questions = buildTest(deck, { multipleChoice: false, written: false, trueFalse: true, limit: 5 }, 7);
    const result = gradeTest(questions, {});
    const retry = buildMissedRetryQuestions(result, deck, 1);
    expect(retry).toHaveLength(5);
    expect(retry.every((q) => q.kind === "true-false" && q.options?.length === 2)).toBe(true);
    // Grading a retry answer the same way round one does: correct index passes.
    const graded = gradeTest(retry, Object.fromEntries(retry.map((q) => [q.id, String(q.correctIndex)])));
    expect(graded.correct).toBe(retry.length);
  });

  it("lets a written answer with content be marked correct by the learner, labelled overridden", () => {
    const questions = buildTest(deck, { multipleChoice: false, written: true, trueFalse: false, limit: 5 }, 3);
    const answers = Object.fromEntries(questions.map((q) => [q.id, "a wrong guess"]));
    const before = gradeTest(questions, answers);
    expect(before.correct).toBe(0);
    const after = gradeTest(questions, answers, [questions[0].id]);
    expect(after.correct).toBe(1);
    expect(after.rows[0]).toMatchObject({ overridden: true, correct: true });
    expect(after.wrongCardIds).toHaveLength(4);
    expect(canOverrideWrittenAnswer(questions[0], "a wrong guess", false)).toBe(true);
  });

  it("never lets an override credit a choice answer, a blank, a don't-know or an already-right answer", () => {
    const mcq = buildTest(deck, { multipleChoice: true, written: false, trueFalse: false, limit: 5 }, 3);
    const mcqAnswers = Object.fromEntries(mcq.map((q) => [q.id, "-1"]));
    const mcqResult = gradeTest(mcq, mcqAnswers, mcq.map((q) => q.id));
    expect(mcqResult.correct).toBe(0);
    expect(mcqResult.rows.every((r) => !r.overridden)).toBe(true);

    const written = buildTest(deck, { multipleChoice: false, written: true, trueFalse: false, limit: 5 }, 3);
    const blank = gradeTest(written, {}, written.map((q) => q.id));
    expect(blank.correct).toBe(0);
    const dontKnow = gradeTest(
      written,
      Object.fromEntries(written.map((q) => [q.id, DONT_KNOW_ANSWER])),
      written.map((q) => q.id),
    );
    expect(dontKnow.correct).toBe(0);
    expect(dontKnow.rows.every((r) => r.dontKnow && !r.overridden)).toBe(true);

    const right = gradeTest(
      written,
      Object.fromEntries(written.map((q) => [q.id, q.answer])),
      written.map((q) => q.id),
    );
    expect(right.rows.every((r) => r.correct && !r.overridden)).toBe(true);
  });
});
