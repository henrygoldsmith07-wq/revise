import { describe, expect, it } from "vitest";
import { markPart } from "@/domain/marking";
import { HUMAN_MARKING_CORPUS } from "@/domain/human-marking-corpus";
import { workingSteps, workingStepCredited } from "@/domain/marking-working";
import type { QuestionPart } from "@/domain/types";

const algebraPart = HUMAN_MARKING_CORPUS.rows.find((r) => r.id === "algebra-full-working")!
  .question.parts[0]! as QuestionPart;
const chemistryPart = HUMAN_MARKING_CORPUS.rows.find((r) => r.id === "chemistry-method-only")!
  .question.parts[0]! as QuestionPart;

describe("working-step reading (marking-working.ts)", () => {
  it("credits the full-working script 3 of 3 through the process layer", () => {
    const marked = markPart(algebraPart, "(x+2)(x-3)\n= x^2 - 3x + 2x - 6\n= x^2 - x - 6");
    expect(marked.awarded).toBe(3);
  });

  it("credits a sign slip mid-working exactly 1 (expansion yes, collection no)", () => {
    const marked = markPart(algebraPart, "(x+2)(x-3)\n= x^2 + 3x + 2x - 6\n= x^2 + x - 6");
    expect(marked.awarded).toBe(1);
  });

  it("does not invent working for a bare factorised restatement", () => {
    const marked = markPart(algebraPart, "(x+2)(x-3)");
    expect(marked.awarded).toBe(1);
  });

  it("does not invent working for a final answer alone", () => {
    const marked = markPart(algebraPart, "x^2 - x - 6");
    expect(marked.awarded).toBe(1);
  });

  it("reads expand and collect off a correct chained script", () => {
    const steps = workingSteps(
      "(x+2)(x-3)\n= x^2 - 3x + 2x - 6\n= x^2 - x - 6",
      algebraPart,
    );
    expect(steps.map((s) => s.kind)).toEqual(["expand", "collect"]);
  });

  it("denies collect when the like terms are merged wrongly", () => {
    const steps = workingSteps("x^2 - 3x + 2x - 6\n= x^2 + 5x - 6", algebraPart);
    expect(steps.map((s) => s.kind)).toEqual([]);
    expect(workingSteps("3x + 2x = x", algebraPart)).toEqual([]);
  });

  it("denies expand for brackets other than the question's own", () => {
    const steps = workingSteps(
      "(x+1)(x-4)\n= x^2 - 4x + x - 4\n= x^2 - 3x - 4",
      algebraPart,
    );
    expect(steps.map((s) => s.kind)).toEqual(["collect"]);
  });

  it("gives no expand step when the part names no brackets", () => {
    const noBrackets = {
      ...algebraPart,
      prompt: "Expand the brackets.",
      modelAnswer: "x^2 - x - 6",
    };
    expect(workingSteps("(x+2)(x-3)\n= x^2 - 3x + 2x - 6", noBrackets)).toEqual([]);
    expect(workingSteps("(x+2)(x-3)\n= x^2 - 3x + 2x - 6")).toEqual([]);
  });

  it("supports a scalar multiplier outside the brackets", () => {
    const scaled = {
      ...algebraPart,
      prompt: "Expand 2(x+1)(x-4).",
      modelAnswer: "2(x+1)(x-4)\n= 2x^2 - 8x + 2x - 8\n= 2x^2 - 6x - 8",
    };
    const steps = workingSteps("2(x+1)(x-4)\n= 2x^2 - 8x + 2x - 8\n= 2x^2 - 6x - 8", scaled);
    expect(steps.map((s) => s.kind)).toEqual(["expand", "collect"]);
  });

  it("maps process points to steps narrowly by their own wording", () => {
    const steps = workingSteps("(x+2)(x-3)\n= x^2 - 3x + 2x - 6\n= x^2 - x - 6", algebraPart);
    expect(workingStepCredited(steps, "Expands the brackets")?.kind).toBe("expand");
    expect(workingStepCredited(steps, "Collects like terms")?.kind).toBe("collect");
    expect(workingStepCredited(steps, "Simplifies the expression")?.kind).toBe("collect");
    expect(workingStepCredited(steps, "States the final answer")).toBeNull();
    expect(workingStepCredited([], "Expands the brackets")).toBeNull();
  });

  it("credits the prose-prefixed rearranged formula as the chemistry method mark", () => {
    const marked = markPart(chemistryPart, "I used n = c × V");
    expect(marked.awarded).toBe(1);
  });
});
