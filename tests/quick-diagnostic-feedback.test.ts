import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A new student's first marked questions are the quick diagnostic. Moving to
// the next probe the instant marking finished unmounted the marked result, so
// the student never saw their mark, the points they missed or the model
// answer (README promises "lost marks appear immediately"). The attempt is now
// held on screen until the student chooses to continue.

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8").replace(/\r\n/g, "\n");
const quick = read("src/components/QuickDiagnostic.tsx");
const runner = read("src/components/QuestionRunner.tsx");

describe("quick diagnostic feedback", () => {
  it("does not advance to the next probe when marking finishes", () => {
    expect(quick).not.toContain("onFinished={(attempt) => setDone((prev) => [...prev, attempt])}");
    expect(quick).toContain("onFinished={(attempt) => setReviewing(attempt)}");
  });

  it("advances only after the progress save succeeds, from an explicit control", () => {
    const start = quick.indexOf("const advance = async () => {");
    const wait = quick.indexOf("await", start);
    const done = quick.indexOf("setDone(next)", start);
    expect(start).toBeGreaterThan(-1);
    expect(wait).toBeGreaterThan(start);
    expect(done).toBeGreaterThan(wait);
    expect(quick).toContain("onClick={() => void advance()}");
    expect(quick).toContain('"See what I found" : "Next question"');
  });

  it("keeps a failed initial save on the start panel and offers a retry", () => {
    expect(quick).toContain("We couldn’t save your quick check.");
    expect(quick).toContain("Nothing has been submitted. Your choices are still here.");
    expect(quick).toContain("const begin = async (run: QuickDiagnosticRun)");
    expect(quick).toContain("const retrySave = async () => {");
  });

  it("keeps marked feedback mounted when its progress save fails", () => {
    expect(quick).toContain("We couldn’t save your place in this quick check.");
    expect(quick).toContain("Your answer and mark are still here. Try again before moving on.");
    expect(quick).toContain('saveFailure === "progress"');
    expect(quick).toContain("progressSaveRef");
  });

  it("announces the mark to assistive technology and keeps the control reachable on a phone", () => {
    expect(quick).toContain('role="status" aria-live="polite"');
    expect(quick).toContain("sticky bottom-20 lg:bottom-4");
    expect(quick).toContain("min-h-11");
  });

  it("keeps showing the marked result while the runner stays mounted", () => {
    // The runner renders MarkedResult itself once it has a result; holding the
    // same question (same key) on screen is what keeps the feedback visible.
    expect(runner).toContain("<MarkedResult");
    expect(quick).toContain("<QuestionRunner key={question.id} question={question} hintBudget={0}");
  });

  it("announces preparation instead of rendering a blank screen", () => {
    expect(quick).not.toContain("if (!selection) return null;");
    expect(quick).toContain('aria-label="Quick check" aria-busy="true"');
    expect(quick).toContain("Preparing your quick check…");
    expect(quick).toContain('role="status" aria-live="polite"');
  });

  it("does not turn a failed saved-run read into a fresh selection", () => {
    expect(quick).not.toContain(".catch(() => undefined)");
    expect(quick).toContain("setPreparationFailed(true)");
    expect(quick).toContain("setRetryToken((token) => token + 1)");
  });

  it("announces preparation failure and offers an explicit retry without changing saved answers", () => {
    expect(quick).toContain("We couldn’t prepare your quick check.");
    expect(quick).toContain("Your saved answers have not been changed.");
    expect(quick).toContain('role="alert"');
    expect(quick).toContain("Try again");
  });

  it("puts finish cleanup failure and retry before the report detail", () => {
    const report = quick.indexOf("if (report) {");
    const failure = quick.indexOf('saveFailure === "finish"', report);
    const lines = quick.indexOf("report.lines.found.map", report);
    expect(report).toBeGreaterThan(-1);
    expect(failure).toBeGreaterThan(report);
    expect(lines).toBeGreaterThan(failure);
    expect(quick).toContain("We couldn’t finish saving this quick check.");
    expect(quick).toContain("Your result is still here.");
    expect(quick).toContain("Saving your result…");
  });
});
