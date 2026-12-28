import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Henry's ten UI unslop rules (DESIGN_RULES.md). These are the mechanical ones:
// coloured left borders, "unlock" copy, and a chip on every learner state.

const ROOT = process.cwd();

function files(dir: string, ext: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path, ext);
    return name.endsWith(ext) ? [path] : [];
  });
}

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const rel = (path: string) => path.slice(ROOT.length + 1).replace(/\\/g, "/");

describe("unslop UI rules", () => {
  it("rule 1: no coloured left borders on cards, rows or callouts", () => {
    const tsx = files(join(ROOT, "src"), ".tsx").map((path) => ({ path: rel(path), text: readFileSync(path, "utf8") }));
    const offenders = tsx.filter(({ text }) => /\bborder-l-/.test(text)).map(({ path }) => path);
    expect(offenders).toEqual([]);
    for (const path of ["src/app/globals.css", "src/app/le-studio.css", "src/lib/static-page.ts", "src/app/welcome/route.ts"]) {
      expect(read(path)).not.toContain("border-left");
    }
  });

  it("rule 4: learner-facing copy says what happens without 'unlock'", () => {
    const learner = [
      ...files(join(ROOT, "src/app"), ".tsx").filter((path) => !rel(path).includes("(reviewer)")),
      ...files(join(ROOT, "src/components"), ".tsx"),
      join(ROOT, "src/lib/static-page.ts"),
      join(ROOT, "src/lib/welcome.ts"),
    ];
    const offenders = learner.filter((path) => /(?<!\.)\bunlock/i.test(readFileSync(path, "utf8"))).map(rel);
    expect(offenders).toEqual([]);
  });

  it("rule 6: only Needs work and Regressed get a chip; normal learner states are plain text", () => {
    const tag = read("src/components/LearnerStateTag.tsx");
    expect(tag).toContain("EXCEPTIONS");
    expect(tag).toContain("\"needs-work\"");
    expect(tag).toContain("\"regressed\"");
    expect(tag).toContain("title={view.detail}");
  });

  it("rule 10: one skeleton — loading placeholders pulse only through the shared Skeleton", () => {
    const tsx = files(join(ROOT, "src"), ".tsx").map((path) => ({ path: rel(path), text: readFileSync(path, "utf8") }));
    const pulsing = tsx.filter(({ text }) => /animate-pulse/.test(text)).map(({ path }) => path).sort();
    // DiagramMode pulses a picked hotspot while an answer is being placed: a live
    // selection state, not a loading placeholder.
    expect(pulsing).toEqual(["src/components/modes/DiagramMode.tsx", "src/components/ui.tsx"]);
    const ui = read("src/components/ui.tsx");
    expect(ui).toContain("export function Skeleton");
    expect(ui).toContain('aria-hidden="true"');
  });

  it("rule 6: a recorded outcome's kind is plain text, not a chip", () => {
    const panel = read("src/components/GradePredictionRealityPanel.tsx");
    expect(panel).not.toContain("<Pill>{RESULT_KIND_LABEL");
    expect(panel).toContain("{RESULT_KIND_LABEL[actual.kind]} · ");
  });

  it("records the ten rules in DESIGN_RULES.md", () => {
    expect(existsSync(join(ROOT, "DESIGN_RULES.md"))).toBe(true);
    const rules = read("DESIGN_RULES.md");
    for (const heading of ["No coloured left borders", "Delete extra text", "Never nest modals", "Write plain copy", "Critique it, then delete more", "Badges are for exceptions", "No layout shift", "Make the full row clickable", "Study real apps", "Use one skeleton"]) {
      expect(rules).toContain(heading);
    }
  });
});
