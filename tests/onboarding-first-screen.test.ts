import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { allQualifications, allSubjects, availableBoards, gradesFor } from "@/domain/curriculum";
import { isOptionalExamDateValid } from "@/domain/onboarding";

const src = (p: string) => resolve(process.cwd(), p);

// ---------------------------------------------------------------------------
// First screen: pick board + subject + optional exam date. Everything else waits.
//
// The app hard-gates on onboarding (AppShell renders only Onboarding until
// repo.markOnboarded), so the funnel IS the product for a new student. It
// must offer only boards with real content, collect subjects on one board,
// allow a known exam date or a clear date-later path, default the rest (time
// budget, target grade) and never offer a global Skip that leaves a hollow
// profile.
// ---------------------------------------------------------------------------

describe("availableBoards: only boards with content are offered", () => {
  it("excludes boards registered without subject modules (Eduqas) and keeps AQA/Edexcel/OCR/WJEC", () => {
    const ids = availableBoards().map((b) => b.id);
    expect(ids).toContain("aqa");
    expect(ids).toContain("edexcel");
    expect(ids).toContain("ocr");
    expect(ids).toContain("wjec");
    expect(ids).not.toContain("eduqas");
  });

  it("every offered board has at least one subject a student can enrol on", () => {
    for (const board of availableBoards()) {
      const quals = allQualifications(board.id);
      const subjectCount = quals.reduce((n, q) => n + allSubjects(q.id).length, 0);
      expect(subjectCount, board.id + " offers no subjects").toBeGreaterThan(0);
    }
  });

  it("each offered subject exposes a sensible default target grade from its qualification", () => {
    for (const board of availableBoards()) {
      for (const q of allQualifications(board.id)) {
        for (const s of allSubjects(q.id)) {
          expect(gradesFor(s.id).length, s.id + " has no grades").toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("first screen collects board → subjects → optional exam dates", () => {
  // Step 1 (year, school, board) and step 3 (exam dates) live in their own components.
  const srcText = ["src/components/Onboarding.tsx", "src/components/OnboardingSchoolStep.tsx", "src/components/OnboardingExamDatesStep.tsx"]
    .map((file) => readFileSync(src(file), "utf8"))
    .join("\n");

  it("sets expectations before the first tap: step count, no account, skippable check (Inspicado round)", () => {
    // Adapted from Duolingo's onboarding as catalogued on Inspicado
    // (https://inspicado.com/apps/570060128/duolingo): state how much setup
    // there is and that it is free/open before asking anything. Revise keeps
    // its own voice and facts: PHASES holds five steps, onboarding completes
    // locally with no account (sync is optional later), and the quick check
    // step has a skip choice (quickCheckSkipped).
    expect(srcText).toContain("Five short steps, with no account needed");
    expect(srcText).toContain("you can skip it");
  });

  it("starts with year, school and exam board, then subjects of that board", () => {
    expect(srcText).toContain("Which year are you in?");
    expect(srcText).toContain("Where&apos;s your school?");
    expect(srcText).toContain("Which exam board are you studying with?");
    expect(srcText).toContain("Which subjects do you take with {board.name}?");
    expect(srcText).toContain("availableBoards()");
    // Board change resets the subject/date choices from the old board.
    expect(srcText).toContain("setBoardId(id)");
    expect(srcText).toContain("setSubjectIds([])");
    expect(srcText).toContain("setExamDates({})");
  });

  it("accepts future dates and lets students skip dates they do not know yet", () => {
    expect(srcText).toContain("When are the exams?");
    expect(srcText).toContain("(optional)");
    expect(srcText).not.toContain("required");
    expect(srcText).toContain('aria-label={`${subject.name} exam date`}');
    expect(srcText).toContain("missingDates");
    expect(srcText).toContain("invalidDates");
    expect(srcText).toContain("enteredDatesValid");
    expect(srcText).toContain("isOptionalExamDateValid(date, today)");
    expect(srcText).toContain("canContinue");
    expect(srcText).toContain("Build my plan without all dates");
    expect(srcText).toContain("add them later in Settings");
    expect(srcText).toContain("if (!date) continue");
  });

  it("defaults time budget and target grade instead of asking; board → subjects → dates → quick check → first step", () => {
    expect(srcText).toContain("STEADY_MINUTES");
    expect(srcText).toContain("gradesFor(id)[0]");
    // The old wizard's extra asks are gone.
    expect(srcText).not.toContain("What should we call you?");
    expect(srcText).not.toContain("How much time do you have?");
    expect(srcText).not.toContain("TIME_PRESETS");
    // The shipped funnel: three configuration steps, then a diagnostic offer,
    // then the promise of a personalised first step.
    expect(srcText).toContain('const PHASES = ["You & board", "Subjects", "Exam dates", "Quick check", "Your first step"] as const;');
    expect(srcText).toContain("quickCheckSkipped");
    // The diagnostic step never implies unreviewed questions are evidence.
    expect(srcText).toContain("cannot provide trusted evidence");
    expect(srcText).toContain("Start my quick check");
  });

  it("does not offer a global Skip that leaves a hollow profile", () => {
    expect(srcText).not.toContain("Skip — I will set this up later");
    expect(srcText).not.toContain('aria-label="Skip onboarding"');
  });

  it("starts the quick check the learner committed to, and only when they chose it", () => {
    // The final step's primary button says "Start my quick check" and the copy
    // promises "Revise will start with a quick check". finish() must honour
    // that by routing to the diagnostic (autoStart via ?subject=) rather than
    // silently dropping them on Today — where, before human review lands, the
    // check is not even the lead. A skipped check stays on Today.
    expect(srcText).toContain("const router = useRouter()");
    expect(srcText).toContain('router.push(`/diagnostic?subject=');
    // The navigation is gated on the quick choice, so a skipped check does not
    // pull the learner out of Today.
    const navLine = srcText.split("\n").find((l) => l.includes("router.push(`/diagnostic?subject="))!;
    const beforeNav = srcText.slice(0, srcText.indexOf("router.push(`/diagnostic?subject="));
    expect(beforeNav).toContain('if (diagnosticChoice === "quick" && subjectIds.length)');
    expect(navLine).toContain("/diagnostic?subject=");
  });

  it("keeps a deep-linked page after onboarding instead of pushing a fresh visitor to the diagnostic", () => {
    // A visitor from a guide page's "Practise this topic in Revise" link
    // (/practice?topic=…) or a lesson link is shown onboarding first; after it
    // they keep the page they asked for, and the quick check stays on Today.
    expect(srcText).toContain("const pathname = usePathname()");
    expect(srcText).toContain('const deepLink = pathname !== "/"');
    expect(srcText).toContain("if (!deepLink) router.push(`/diagnostic?subject=");
    expect(srcText).toContain("Revise will take you to the page you opened");
    expect(srcText).toContain('"Continue to your page"');
    // A deep-linked visitor did not run the quick check, so the last step does
    // not promise "what Revise found"; the fresh-visitor copy is unchanged.
    expect(srcText).toContain("See what counts as evidence, and what Revise can and cannot prove yet.");
    expect(srcText).toContain("See what Revise found, what counts as evidence, and why it suggested the next step.");
  });
});

describe("everything else waits until onboarding completes", () => {
  it("AppShell renders only Onboarding while needsOnboarding, and gate derives from the repo flag", () => {
    const shell = readFileSync(src("src/components/AppShell.tsx"), "utf8");
    expect(shell).toContain("if (needsOnboarding) {");
    expect(shell).toContain("<Onboarding onDone=");
    const store = readFileSync(src("src/state/store.tsx"), "utf8");
    expect(store).toContain("repo.hasOnboarded(");
    expect(store).toContain("repo.markOnboarded(");
  });

  it("waits for the onboarded marker before navigating, so an offline full-page navigation cannot drop it", () => {
    // Offline, the RSC fetch for /diagnostic fails and Next falls back to a
    // hard navigation; a fire-and-forget marker write was lost and the
    // student landed back on step 1 (e2e/offline.spec.ts).
    const onboarding = readFileSync(src("src/components/Onboarding.tsx"), "utf8");
    const awaited = onboarding.indexOf("await onDone();");
    expect(awaited).toBeGreaterThan(-1);
    expect(awaited).toBeLessThan(onboarding.indexOf("router.push(`/diagnostic?subject="));
    const shell = readFileSync(src("src/components/AppShell.tsx"), "utf8");
    expect(shell).toContain("<Onboarding onDone={completeOnboarding} />");
    expect(shell).not.toContain("onDone={() => void completeOnboarding()}");
  });
});

describe("optional onboarding exam-date behavior", () => {
  const today = "2026-09-25";

  it("allows no date or a current/future date and rejects a past date", () => {
    expect(isOptionalExamDateValid(undefined, today)).toBe(true);
    expect(isOptionalExamDateValid("", today)).toBe(true);
    expect(isOptionalExamDateValid(today, today)).toBe(true);
    expect(isOptionalExamDateValid("2026-10-01", today)).toBe(true);
    expect(isOptionalExamDateValid("2026-09-24", today)).toBe(false);
  });
});