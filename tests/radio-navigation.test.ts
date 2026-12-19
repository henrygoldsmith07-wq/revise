import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { radioMove } from "@/domain/question-display";

// The MCQ options are role="radio" buttons. Arrow keys must move the single
// tab stop the way native radios do, or a screen reader announces a control
// that does not behave as promised.
describe("radioMove", () => {
  it("moves forward and wraps at the last option", () => {
    expect(radioMove("ArrowDown", 0, 3)).toBe(1);
    expect(radioMove("ArrowRight", 2, 3)).toBe(0);
  });

  it("moves backward and wraps at the first option", () => {
    expect(radioMove("ArrowUp", 1, 3)).toBe(0);
    expect(radioMove("ArrowLeft", 0, 3)).toBe(2);
  });

  it("jumps to the first or last option", () => {
    expect(radioMove("Home", 1, 3)).toBe(0);
    expect(radioMove("End", 1, 3)).toBe(2);
  });

  it("leaves other keys and an empty group alone", () => {
    for (const key of ["Tab", "Enter", " ", "a", "Escape"]) expect(radioMove(key, 1, 3)).toBeNull();
    expect(radioMove("ArrowDown", 0, 0)).toBeNull();
  });

  it("keeps a single option on itself", () => {
    expect(radioMove("ArrowDown", 0, 1)).toBe(0);
    expect(radioMove("ArrowLeft", 0, 1)).toBe(0);
  });
});

describe("full-exam MCQ keyboard wiring", () => {
  it("uses the shared roving tabindex and arrow-key behavior", () => {
    const source = readFileSync("src/components/ExamConditionMode.tsx", "utf8");

    expect(source).toContain("radioMove");
    expect(source).toContain("const optionRefs = useRef");
    expect(source).toContain("tabIndex={choice === optionIndex || (choice === null && optionIndex === 0) ? 0 : -1}");
    expect(source).toContain("const next = radioMove(e.key, optionIndex, question.options?.length ?? 0);");
    expect(source).toContain("optionRefs.current[next]?.focus();");
  });
});

describe("full-exam MCQ accessible naming", () => {
  it("labels the radio group by its visible stem and keeps a fallback", () => {
    const source = readFileSync("src/components/ExamConditionMode.tsx", "utf8");
    const question = source.slice(source.indexOf("function ExamQuestion"), source.indexOf("function ReviewAnswers"));

    expect(question).toContain("const repeatedStem = stemRepeatsOnlyPart(question);");
    expect(question).toContain("const promptId = `exam-${question.id}-stem`;");
    expect(question).toContain("<div id={promptId}>");
    expect(question).toContain("aria-labelledby={labelFromPrompt ? promptId : undefined}");
    expect(question).toContain('aria-label={labelFromPrompt ? undefined : "Choose one answer"}');
    expect(question).not.toContain('aria-label="Choose one answer"');
  });
});

describe("practice and repair MCQ accessible naming", () => {
  it("labels the practice group by its visible stem and keeps the repeated-stem fallback", () => {
    const source = readFileSync("src/components/QuestionRunner.tsx", "utf8");

    expect(source).toContain("const repeatedStem = stemRepeatsOnlyPart(question);");
    expect(source).toContain("const promptId = `practice-${question.id}-stem`;");
    expect(source).toContain("<div id={promptId}>");
    expect(source).toContain("aria-labelledby={labelFromPrompt ? promptId : undefined}");
    expect(source).toContain('aria-label={labelFromPrompt ? undefined : "Choose one answer"}');
  });

  it("labels the repair check by its visible question and keeps an empty-prompt fallback", () => {
    const source = readFileSync("src/components/LostMarksRepair.tsx", "utf8");

    expect(source).toContain("const promptId = useId();");
    expect(source).toContain("const hasPrompt = check.question.trim().length > 0;");
    expect(source).toContain("<div id={promptId}>");
    expect(source).toContain("aria-labelledby={hasPrompt ? promptId : undefined}");
    expect(source).toContain('aria-label={hasPrompt ? undefined : "Choose one answer"}');
  });
});

describe("blank MCQ prompt accessible naming", () => {
  it("uses the generic fallback in practice when the stem has no visible text", () => {
    const source = readFileSync("src/components/QuestionRunner.tsx", "utf8");

    expect(source).toContain("const hasPrompt = question.stem.trim().length > 0;");
    expect(source).toContain("const labelFromPrompt = !repeatedStem && hasPrompt;");
    expect(source).toContain("aria-labelledby={labelFromPrompt ? promptId : undefined}");
    expect(source).toContain('aria-label={labelFromPrompt ? undefined : "Choose one answer"}');
  });

  it("uses the generic fallback in a timed paper when the stem has no visible text", () => {
    const source = readFileSync("src/components/ExamConditionMode.tsx", "utf8");
    const question = source.slice(source.indexOf("function ExamQuestion"), source.indexOf("function ReviewAnswers"));

    expect(question).toContain("const hasPrompt = question.stem.trim().length > 0;");
    expect(question).toContain("const labelFromPrompt = !repeatedStem && hasPrompt;");
    expect(question).toContain("aria-labelledby={labelFromPrompt ? promptId : undefined}");
    expect(question).toContain('aria-label={labelFromPrompt ? undefined : "Choose one answer"}');
  });
});

describe("onboarding diagnostic native radios", () => {
  it("uses labelled native inputs with one shared name instead of custom radio buttons", () => {
    const source = readFileSync("src/components/Onboarding.tsx", "utf8");
    const phase = source.slice(source.indexOf("{phase === 3 ? ("), source.indexOf("{phase === 4 ? ("));

    expect(phase).toContain('type="radio"');
    expect(phase).toContain('name="diagnostic-choice"');
    expect(phase).toContain('checked={diagnosticChoice === "quick"}');
    expect(phase).toContain('checked={diagnosticChoice === "skip"}');
    expect(phase).not.toContain('role="radio"');
    expect(phase).not.toContain("<button");
  });
});

describe("repair QuickCheck keyboard and confirmation", () => {
  it("uses one tab stop and shared arrow-key navigation for the draft choice", () => {
    const source = readFileSync("src/components/LostMarksRepair.tsx", "utf8");

    expect(source).toContain("const optionRefs = useRef");
    expect(source).toContain("tabIndex={picked === index || (picked === null && index === 0) ? 0 : -1}");
    expect(source).toContain("const next = radioMove(e.key, index, check.options.length);");
    expect(source).toContain("setPicked(next);");
    expect(source).toContain("optionRefs.current[next]?.focus();");
  });

  it("locks only from Check answer and moves focus to the result", () => {
    const source = readFileSync("src/components/LostMarksRepair.tsx", "utf8");

    expect(source).toContain("const [answered, setAnswered] = useState(false);");
    expect(source).not.toContain("const answered = picked !== null;");
    expect(source).toContain("disabled={picked === null}");
    expect(source).toContain("onClick={() => setAnswered(true)}");
    expect(source).toContain("disabled={answered}");
    expect(source).toContain("if (answered) feedbackRef.current?.focus();");
    expect(source).toContain("ref={feedbackRef}");
    expect(source).toContain("tabIndex={-1}");
  });
});
