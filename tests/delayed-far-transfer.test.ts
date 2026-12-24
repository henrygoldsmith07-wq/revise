import { describe, expect, it } from "vitest";
import {
  DELAYED_FAR_TRANSFER_DELAY_DAYS,
  FAR_TRANSFER_PASS_THRESHOLD,
  FAR_TRANSFER_SOURCE_THRESHOLD,
  completeDelayedFarTransfer,
  delayedFarTransferReport,
  delayedFarTransferRetests,
  scheduleDelayedFarTransfer,
  scoreFarTransferRetest,
} from "@/domain/delayed-far-transfer";
import type { Attempt, Question } from "@/domain/types";

const NOW = "2026-08-01T09:00:00.000Z";

function question(
  id: string,
  stem: string,
  overrides: Partial<Question> = {},
): Question {
  return {
    id,
    subjectId: "physics",
    topicIds: ["physics.fields"],
    kind: "structured",
    stem,
    parts: [
      {
        id: `${id}:p1`,
        label: "",
        prompt: "Apply the relationship.",
        marks: 2,
        markScheme: ["Uses the relationship", "Gives a valid result"],
        modelAnswer: "A valid result.",
        specPointIds: ["physics.fields.sp-01"],
        learningClaims: ["apply the inverse-square relationship"],
      },
    ],
    totalMarks: 2,
    calculatorAllowed: true,
    difficulty: 3,
    learning: { familyId: id, contextId: id, demand: "transfer", expectedMinutes: 3 },
    origin: "seed",
    specPointIds: ["physics.fields.sp-01"],
    createdAt: "2026-07-01T09:00:00.000Z",
    ...overrides,
  };
}

function attempt(
  id: string,
  questionId: string,
  awarded: number,
  max = 2,
  overrides: Partial<Attempt> = {},
): Attempt {
  return {
    id,
    userId: "local",
    questionId,
    subjectId: "physics",
    topicIds: ["physics.fields"],
    answers: {},
    marked: [],
    awarded,
    max,
    feedback: "Marked.",
    markedBy: "rubric",
    elapsedMs: 20_000,
    mode: "practice",
    createdAt: NOW,
    ...overrides,
  };
}

describe("delayed far-transfer retesting", () => {
  it("schedules a successful answer against a novel question with the same learning anchor", () => {
    const source = question("q-source", "A satellite orbits a planet. Calculate the force.");
    const sameStem = question("q-copy", source.stem);
    const far = question("q-far", "A probe travels past a moon. Determine the gravitational field strength.", {
      kind: "calculation",
    });

    const retest = scheduleDelayedFarTransfer({
      attempt: attempt("a-source", source.id, 2),
      question: source,
      questions: [source, sameStem, far],
      attemptedQuestionIds: [source.id],
    });

    expect(retest).toMatchObject({
      retestId: "far-transfer:a-source",
      role: "source",
      sourceAttemptId: "a-source",
      sourceQuestionId: source.id,
      candidateQuestionId: far.id,
      scheduledFor: "2026-08-08",
      delayDays: DELAYED_FAR_TRANSFER_DELAY_DAYS,
    });
    expect(retest?.candidateQuestionId).not.toBe(sameStem.id);
  });

  it("requires a high-confidence source mark and a candidate that has not already been attempted", () => {
    const source = question("q-source", "Calculate the force in context A.");
    const far = question("q-far", "Calculate the field strength in context B.");
    const alternate = question("q-alt", "Explain the field in context C.", { kind: "short" });
    const questions = [source, far, alternate];

    expect(
      scheduleDelayedFarTransfer({
        attempt: attempt("a-low", source.id, 1),
        question: source,
        questions,
        attemptedQuestionIds: [source.id],
      }),
    ).toBeUndefined();

    expect(
      scheduleDelayedFarTransfer({
        attempt: attempt("a-good", source.id, 2, 2, {
          markEscalation: {
            status: "pending",
            reason: "low-confidence",
            priority: "standard",
            target: "human-review",
            confidence: 0.4,
            threshold: 0.6,
            requestedAt: NOW,
          },
        }),
        question: source,
        questions,
        attemptedQuestionIds: [source.id],
      }),
    ).toBeUndefined();

    const retest = scheduleDelayedFarTransfer({
      attempt: attempt("a-good", source.id, 2),
      question: source,
      questions,
      attemptedQuestionIds: [source.id, far.id],
    });
    expect(retest?.candidateQuestionId).toBe(alternate.id);
  });

  it("moves from scheduled to due to completed without creating a duplicate", () => {
    const source = question("q-source", "A satellite orbits a planet. Calculate the force.");
    const far = question("q-far", "A probe passes a moon. Determine the gravitational field strength.");
    const sourceAttempt = attempt("a-source", source.id, 2);
    const link = scheduleDelayedFarTransfer({
      attempt: sourceAttempt,
      question: source,
      questions: [source, far],
      attemptedQuestionIds: [source.id],
    });
    expect(link).toBeTruthy();

    const upcoming = delayedFarTransferRetests({
      attempts: [{ ...sourceAttempt, farTransfer: link }],
      questions: [source, far],
      today: "2026-08-07",
    });
    expect(upcoming[0]).toMatchObject({ status: "scheduled", candidateQuestionId: far.id });

    const due = delayedFarTransferRetests({
      attempts: [{ ...sourceAttempt, farTransfer: link }],
      questions: [source, far],
      today: "2026-08-08",
    });
    expect(due[0]).toMatchObject({ status: "due", retestId: link?.retestId });

    const retestAttempt = attempt("a-retest", far.id, 1, 2, { createdAt: "2026-08-08T09:00:00.000Z" });
    const completed = completeDelayedFarTransfer(due[0], retestAttempt);
    const history = delayedFarTransferRetests({
      attempts: [
        { ...sourceAttempt, farTransfer: link },
        { ...retestAttempt, farTransfer: completed },
      ],
      questions: [source, far],
      today: "2026-08-09",
    });

    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ status: "completed", outcome: { percentage: 0.5, passed: false } });
    expect(delayedFarTransferReport(history)).toMatchObject({ scheduled: 1, completed: 1, passed: 0, passRate: 0 });
  });

  it("completes on the scheduled local day, not at UTC midnight", () => {
    const source = question("q-source", "A satellite orbits a planet. Calculate the force.");
    const far = question("q-far", "A probe passes a moon. Determine the gravitational field strength.");
    const sourceAttempt = attempt("a-source", source.id, 2);
    const link = scheduleDelayedFarTransfer({
      attempt: sourceAttempt,
      question: source,
      questions: [source, far],
      attemptedQuestionIds: [source.id],
    });
    expect(link?.scheduledFor).toBe("2026-08-08");
    const due = delayedFarTransferRetests({
      attempts: [{ ...sourceAttempt, farTransfer: link }],
      questions: [source, far],
      today: "2026-08-08",
    })[0]!;

    const previous = process.env.TZ;
    try {
      // 00:30 BST on 8 August is 23:30 UTC on 7 August: still the scheduled local day.
      process.env.TZ = "Europe/London";
      const earlyBst = attempt("a-early-bst", far.id, 2, 2, { createdAt: "2026-08-07T23:30:00.000Z" });
      expect(completeDelayedFarTransfer(due, earlyBst)).toMatchObject({ role: "retest", retestId: link?.retestId });

      // 20:30 EDT on 7 August is 00:30 UTC on 8 August: the day before in the student's zone.
      process.env.TZ = "America/New_York";
      const earlyEdt = attempt("a-early-edt", far.id, 2, 2, { createdAt: "2026-08-08T00:30:00.000Z" });
      expect(completeDelayedFarTransfer(due, earlyEdt)).toBeUndefined();
    } finally {
      if (previous === undefined) delete process.env.TZ;
      else process.env.TZ = previous;
    }
  });

  it("keeps a completed check whose source attempt stored no link", () => {
    // A source answered before its question was reviewed has no stored link;
    // its check is derived on read. Once the candidate is attempted it is no
    // longer selectable, so the completed check must come from the retest's
    // own link instead of vanishing.
    const source = question("q-source", "A satellite orbits a planet. Calculate the force.");
    const far = question("q-far", "A probe passes a moon. Determine the gravitational field strength.");
    const sourceAttempt = attempt("a-source", source.id, 2);
    const due = delayedFarTransferRetests({ attempts: [sourceAttempt], questions: [source, far], today: "2026-08-08" });
    expect(due[0]).toMatchObject({ status: "due", candidateQuestionId: far.id });

    const retestAttempt = attempt("a-retest", far.id, 2, 2, { createdAt: "2026-08-08T09:00:00.000Z" });
    const history = delayedFarTransferRetests({
      attempts: [sourceAttempt, { ...retestAttempt, farTransfer: completeDelayedFarTransfer(due[0], retestAttempt) }],
      questions: [source, far],
      today: "2026-08-09",
    });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ retestId: "far-transfer:a-source", status: "completed", outcome: { passed: true } });
  });

  it("scores transfer independently from the original answer", () => {
    const strong = attempt("a-strong", "q-far", 2, 2, { createdAt: "2026-08-08T09:00:00.000Z" });
    const partial = attempt("a-partial", "q-far", 3, 5, { createdAt: "2026-08-08T09:00:00.000Z" });
    const weak = attempt("a-weak", "q-far", 0, 2, { createdAt: "2026-08-08T09:00:00.000Z" });

    expect(FAR_TRANSFER_SOURCE_THRESHOLD).toBe(0.8);
    expect(scoreFarTransferRetest(strong)).toMatchObject({ percentage: 1, passed: true, band: "secure" });
    expect(scoreFarTransferRetest(partial)).toMatchObject({
      percentage: FAR_TRANSFER_PASS_THRESHOLD,
      passed: true,
      band: "partial",
    });
    expect(scoreFarTransferRetest(weak)).toMatchObject({ percentage: 0, passed: false, band: "not-secure" });
  });
});
