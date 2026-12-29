import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { OnboardingIntro } from "@/components/OnboardingIntro";

// ---------------------------------------------------------------------------
// The three intro screens before the setup questions (HephraUI study-app
// onboarding reference, docs/ui-references.md). Each screen carries one idea
// over a hero of the app's own material; the headline keeps one blue word and
// the last screen ends in a single Get started pill. Rendered with
// react-dom/server, as the rest of the suite does.
// ---------------------------------------------------------------------------

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const intro = read("src/components/OnboardingIntro.tsx");
const onboarding = read("src/components/Onboarding.tsx");
const globals = read("src/app/globals.css");

const html = renderToStaticMarkup(createElement(OnboardingIntro, { onDone: () => {} }));

describe("onboarding intro — three screens in the HephraUI shape", () => {
  it("opens on the papers screen: past-paper collage, blue accent word, Skip and Next", () => {
    expect(html).toContain("<h1");
    expect(html).toContain("Turn ");
    expect(html).toContain('<span class="text-speak">past papers</span>');
    expect(html).toContain(" into practice");
    expect(html).toContain("Pick your board and subjects. Revise builds today&#x27;s session from the marks you lost.");
    expect(html).toContain(">Skip</button>");
    expect(html).toContain(">Next</button>");
    // The hero is the app's own material, decorative for assistive tech.
    expect(html).toContain("Past paper");
    expect(html).toContain("Unit 2 · Electricity");
    expect(html).toContain("3 marks lost");
    expect(html).toContain("Flashcard");
    expect(html).toContain("Mark scheme");
    expect(html).toContain("Ask anything…");
    expect(html).toMatch(/aria-hidden="true"[^>]*>[\s\S]*Past paper/);
  });

  it("shows three progress dots and announces the slide change politely", () => {
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Intro screens"');
    expect((html.match(/role="tab"/g) ?? []).length).toBe(3);
    expect((html.match(/aria-selected="true"/g) ?? []).length).toBe(1);
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('role="tabpanel"');
  });

  it("keeps the three ideas, each with one blue word and one grey subline", () => {
    expect(intro).toContain('blue: "past papers"');
    expect(intro).toContain('blue: "hard topics"');
    expect(intro).toContain('blue: "actually"');
    expect(intro).toContain("Make ");
    expect(intro).toContain(" easier");
    expect(intro).toContain("Know what you ");
    expect(intro).toContain(" know");
    expect(intro).toContain("Every lost mark comes back as a note, a worked step and a question.");
    expect(intro).toContain("A fresh question with no hints, marked against the scheme, shows what stuck.");
    // The topic cards and the quick-check sheet are real revise material.
    for (const text of ["Electrode potentials", "The nerve impulse", "Moments and couples", "Quick check", "Focus areas", "All topics", "Start check"]) {
      expect(intro, text).toContain(text);
    }
  });

  it("ends on a single Get started pill with no Skip", () => {
    expect(intro).toContain('{last ? "Get started" : "Next"}');
    expect(intro).toContain("{last ? null : (");
    expect(intro).toContain("onClick={onDone}");
    // Skip and the primary pill are the reference's two shapes: a quiet
    // surface-2 pill and a filled accent pill, 56px tall.
    expect(intro).toContain("bg-surface2");
    expect(intro).toContain("bg-accent");
    expect(intro).toContain("text-onaccent");
    expect(intro).toContain("h-14");
  });

  it("follows the design discipline: tokens only, no arbitrary radius, no gradients", () => {
    expect(intro).not.toMatch(/\brounded(?:-[trblse]{1,2})?-\[/);
    expect(intro).not.toMatch(/(linear|radial|conic)-gradient\(/);
    expect(intro).not.toContain("unlock");
    // Motion is defined once in globals.css and stopped under reduced motion.
    expect(globals).toContain("@keyframes intro-enter");
    expect(globals).toContain("@keyframes intro-float");
    expect(globals).toContain(":root.reduce-motion .intro-enter");
    expect(intro).toContain("intro-float");
    expect(intro).toContain("intro-enter");
  });

  it("gates the setup flow behind the intro, and a restored draft skips it", () => {
    expect(onboarding).toContain('dynamic(() => import("./OnboardingIntro").then((m) => m.OnboardingIntro)');
    expect(onboarding).toContain("const [introDone, setIntroDone] = useState(false);");
    expect(onboarding).toContain("if (!introDone && !restoredDraft) return <OnboardingIntro onDone={() => setIntroDone(true)} />;");
  });
});
