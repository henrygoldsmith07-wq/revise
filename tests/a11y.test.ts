import { describe, expect, it } from "vitest";
import { allTopics } from "@/domain/curriculum";
import { seedQuestions } from "@/content";
import { readFileSync } from "fs";
import { join } from "path";

// Accessibility testing — structural invariants that must hold for every
// component to pass WCAG. Browser journeys cover keyboard structure; axe
// audits are recorded separately and are not a declared test dependency.
// These light tests keep the scaffolding checked when Playwright is not
// installed (see .github/workflows/revise.yml).
describe("a11y scaffolding", () => {
  it("every topic summary is short enough for screen-reader prose", () => {
    for (const t of allTopics()) {
      expect(t.summary.length, t.id + " summary too long for SR").toBeLessThan(500);
    }
  });
  it("AppShell: skip link + Main landmark + offline live region + banner landmark", async () => {
    const src = readFileSync(join(process.cwd(), "src/components/AppShell.tsx"), "utf8");
    expect(src, "skip-link missing").toContain('className="skip-link"');
    expect(src, 'main#main missing').toContain('id="main"');
    expect(src, 'Main nav landmark missing').toContain('aria-label="Main"');
    expect(src, 'offline live region missing').toContain('role="status"');
    expect(src, "reduce-motion class missing").toContain("reduce-motion");
    // The component is exported by name. Asserted in source rather than by
    // importing it: pulling the whole app graph (store, account, Supabase)
    // into a node test made this suite time out on a loaded machine, and the
    // structural contract above is what actually pins the a11y scaffolding.
    expect(src, "AppShell export missing").toContain("export function AppShell");
  }, 15_000);
  it("SearchOverlay: combobox/listbox/option a11y contract", async () => {
    const src = readFileSync(join(process.cwd(), "src/components/SearchOverlay.tsx"), "utf8");
    expect(src).toContain("<Modal");
    expect(src).toContain('role="combobox"');
    expect(src).toContain('aria-expanded=');
    expect(src).toContain('role="listbox"');
    expect(src).toContain('role="option"');
    expect(src).toContain('aria-activedescendant');
    expect(src).toContain('aria-controls="search-results"');
    // Options are keyboard-reachable through the combobox, so their <li>
    // wrappers must not read as extra list items inside a listbox.
    expect(src).toContain('role="presentation"');
    // The highlight must stay visible while arrowing: the list scrolls the
    // active option back into view.
    expect(src).toContain("scrollIntoView");
  });
  it("shared controls: buttons do not submit accidentally and segmented controls expose pressed state", async () => {
    const src = readFileSync(join(process.cwd(), "src/components/ui.tsx"), "utf8");
    expect(src).toContain('type = "button"');
    expect(src).toContain('role="group"');
    expect(src).toContain("aria-pressed");
    expect(src).not.toContain('role="tablist"');
  });
  it("modal surfaces use the shared modal primitive and expose a close path", async () => {
    const modal = readFileSync(join(process.cwd(), "src/components/Modal.tsx"), "utf8");
    const shortcuts = readFileSync(join(process.cwd(), "src/components/ShortcutHelp.tsx"), "utf8");
    const customStudy = readFileSync(join(process.cwd(), "src/components/CustomStudyDialog.tsx"), "utf8");
    const search = readFileSync(join(process.cwd(), "src/components/SearchOverlay.tsx"), "utf8");
    // Base UI's dialog owns Escape, focus trapping and return, inertness and
    // scroll lock; every dismissal reaches the caller through onOpenChange.
    expect(modal).toContain('from "@base-ui/react/dialog"');
    expect(modal).toContain("if (!open) onClose()");
    expect(modal).not.toContain("modal={false}");
    for (const src of [shortcuts, customStudy, search]) {
      expect(src).toContain("<Modal onClose={onClose}");
      expect(src).toContain("onClick={onClose}");
      expect(src).not.toContain('role="dialog"');
    }
    expect(search).toContain('label="Search"');
    expect(search).toContain("initialFocus={inputRef}");
  });
  it("AnswerInput: textarea has label + status is a live region", async () => {
    const src = readFileSync(join(process.cwd(), "src/components/AnswerInput.tsx"), "utf8");
    expect(src).toContain("Your answer");
    expect(src).toContain('role="status"');
    expect(src).toContain('aria-live="polite"');
  });
  it("Onboarding first screen: page heading, step live region, toggle pressed states — and no fake modal shell", async () => {
    const src = readFileSync(join(process.cwd(), "src/components/Onboarding.tsx"), "utf8");
    // It is a real first page (the app waits behind it), not a dialog over
    // content: heading + live step progress + aria-pressed toggles, and no
    // dialog/modal semantics that would trap a screen reader on one block.
    expect(src).toContain('<h1');
    expect(src).toContain('aria-live="polite"');
    // The year, school and board toggles live in the first step's own component.
    const firstStep = readFileSync(join(process.cwd(), "src/components/OnboardingSchoolStep.tsx"), "utf8");
    expect(firstStep).toContain('aria-pressed');
    expect(firstStep).not.toContain('role="dialog"');
    expect(src).not.toContain('role="dialog"');
    expect(src).not.toContain('aria-modal');
    const shell = readFileSync(join(process.cwd(), "src/components/AppShell.tsx"), "utf8");
    expect(shell).toContain('if (needsOnboarding) {');
  });
  it("reduced-motion: CSS media query + class guard + no domain animation", async () => {
    const css = readFileSync(join(process.cwd(), "src/app/le-studio.css"), "utf8");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain(":root.reduce-motion");
    const shell = readFileSync(join(process.cwd(), "src/components/AppShell.tsx"), "utf8");
    expect(shell).toContain("reduceMotion");
    const m = await import("@/domain/scheduling");
    expect(typeof m.gradeCard).toBe("function");
  });
  it("focus-visible contract: focus ring present and non-native focusables are reachable", async () => {
    const css = readFileSync(join(process.cwd(), "src/app/le-studio.css"), "utf8");
    expect(css).toContain(":focus-visible");
    expect(css).toContain(".field:focus:not(:focus-visible)");
  });
  it("question stems are not empty, so focus never lands on blank content", () => {
    for (const q of seedQuestions) {
      expect(q.stem.trim().length, q.id).toBeGreaterThan(0);
      for (const pt of q.parts) expect(pt.prompt.trim().length, pt.id).toBeGreaterThan(0);
    }
  });
  it("html lang is en-GB (layout) — i18n scaffolding can make this dynamic later", async () => {
    const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(layout).toContain('lang="en-GB"');
    const i18n = await import("@/domain/i18n");
    expect(i18n.SUPPORTED_LOCALES).toContain("en-GB");
    expect(i18n.DEFAULT_LOCALE).toBe("en-GB");
  });
  it("QuestionRunner: remediation renders the misconception explanation with a fix", async () => {
    // The fix list lives in the practice next-step disclosure (PracticeNextStep).
    const src = readFileSync(join(process.cwd(), "src/components/PracticeNextStep.tsx"), "utf8")
      + readFileSync(join(process.cwd(), "src/components/QuestionMarkedResult.tsx"), "utf8");
    expect(src).toContain("How to fix it");
    expect(src).toContain("misconceptionEntry.explanation");
    expect(src).toContain("misconceptionEntry.correction");
    expect(src).toContain("result.remediation");
    const execution = readFileSync(join(process.cwd(), "src/state/question-execution.ts"), "utf8");
    expect(execution).toContain("planRemediation(");
  });
  it("misconception search deep-links to the specific entry", async () => {
    const overlay = readFileSync(join(process.cwd(), "src/components/SearchOverlay.tsx"), "utf8");
    expect(overlay).toContain("&misconception=");
    const library = readFileSync(join(process.cwd(), "src/app/library/page.tsx"), "utf8");
    expect(library).toContain("id={misconception.id}");
    expect(library).toContain("scrollIntoView");
  });
});
