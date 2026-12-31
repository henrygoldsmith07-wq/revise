# UI design pass — the reference-pack bar, 2026-12-29

Henry's brief (29 Dec 2026): "Build beautiful UI like this in all apps" — a full
UI design pass on Revise against the reference pack (docs/ui-references.md in
the captain drive), the ten unslop rules (DESIGN_RULES.md), the taste rules and
the nine dark-mode rules. This pass starts from the HephraUI study-app
onboarding WIP (branch `feat/onboarding-intro-hephra`) and takes it to the bar,
then carries the same language into the setup steps, Today and the quick check.

## The bar, restated for Revise

- One strong visual anchor per screen: a physical object (past paper, flashcard,
  mark scheme, topic card, quick-check sheet) or a big numeral (the session
  length on Today, the minutes on the quick check).
- One accent colour per screen on a calm ground. Revise's blue `--speak` marks
  the one word in each headline and the "do this" eyebrow; `--review` (amber)
  marks lost marks and the New tag; everything else is ink on `--bg`.
- Real materials, soft shadows and depth over flat rectangles: `.card` surfaces
  with `elev-card` / `elev-pop`, overlapping rotated sheets, a page peeking
  behind the quick-check card.
- One idea per screen, heavy display type with one accent word, a grey subline,
  dots for progress, big pill buttons (56px primary, 60% width Skip / 100% Next).
- All nine dark-mode rules hold by construction: every colour is a Le Studio
  token, so `--bg` #0b0e12 (tinted, not pure black), `--ink` #e4e4e6 (~90%
  white), softened `--speak` #6fa0ff / `--review` #f2933a, and `.card`'s thin
  light top edge come from the theme itself; no `dark:` variants were added.

## Audit — what the screens looked like before

Screenshots at phone size (390×844, 2×) were taken before any edit
(`before/`), then after each iteration (`after/`), from the running app.

| Screen | Gaps against the bar and the rules |
|---|---|
| Onboarding intro (WIP) | Hero cards 9–11px type on a 240px stage, vertically centred so a quarter of the screen was empty above; slide 2 was a plain vertical list, not a floating collage; slide 3 a flat card with no depth; equal-width Skip/Next pills; headline 28px; copy "Know what actually you know" (wrong order); no slide transition; nothing told the e2e suite the intro existed. |
| Onboarding step 1 (`/` first run) | Five-line header paragraph above every step (unslop 2); 14px section headings inside one dense panel; board tiles with small monograms; `Not sure` pre-pressed so a black chip shouted the default; `.btn` 8px-radius footer buttons. |
| Onboarding step 2 (subjects) | Internal jargon in the header ("Flagship subjects are authored against the spec…"); "0 subjects selected" in a tall grey tile; 13px subject names in 12px-radius rows. |
| Onboarding step 4 (quick check) | Radio cards with 14px titles; paragraph explaining "authored questions labelled practice, not proof" before the student has chosen. |
| Today (`/`) | Greeting "Good afternoon, Student" as the biggest text on the screen (unslop 5.7 "skip the greeting"); hero headline the same size as the greeting; no anchor numeral; flat 12px-radius card; 48px 8px-radius Start button; four paragraphs of reasoning under the button. |
| Quick check (`/diagnostic`) | 20px headline; five-line intro; small 8px-radius length pills; start card with no anchor. |
| Practice / Library / Readiness | Readiness carries a five-line intro above the first card (unslop 2). Left for a later pass — no layout changes this round. |

## What changed

### 1. Onboarding intro — `src/components/OnboardingIntro.tsx`

- **Slide 1, the past-paper collage:** a rotated past-paper sheet ("Unit 2 ·
  Electricity", "Calculate the resistance of the wire.", "3 marks lost" in
  amber), a flashcard with the resistivity formula `ρ = RA / L` in a soft blue
  strip, the mark scheme that pays for it (two green ticks and "1 mark for each
  step"), and the Ask-anything pill underneath: `+` disc, "Ask anything…", a
  round amber mic. Cards overlap at −10°, −5° and +7° and drift ±6px on their
  own clocks (`.intro-float`, 7s, staggered; stopped under reduced motion).
- **Slide 2, floating topic cards:** three cards (Chemistry · 15 min — Electrode
  potentials; Biology · 12 min — The nerve impulse; Physics · 10 min — Moments
  and couples) with soft-tinted round initials, over a quiet back sheet.
- **Slide 3, the quick-check sheet:** a second page peeking behind, a grabber,
  a rotated amber "New" tag, the paper ("Physics · Unit 2", "6 questions ·
  5–10 min"), a "Focus areas / All topics" row with a chevron, and a soft blue
  "Start check" pill.
- **Type and controls:** headline 36px extrabold, tracking −0.035em, one blue
  word (`past papers`, `hard topics`, `actually`); subline 15px `--ink-3`;
  three dots (24×44 hit area) with the active dot a 20px pill; Skip (60% width)
  and Next (100%) as 56px pills, Skip hidden on the last slide where "Get
  started" takes the full width.
- **Copy:** "Turn past papers into practice", "Make hard topics easier", "Know
  what you actually know" (word order fixed), sublines kept to one concrete
  sentence each; slide 2's subline trimmed to two lines.
- **Motion and accessibility:** each slide enters with `.intro-enter` (0.34s
  strong ease-out); the slide panel is a `tabpanel` labelled by its dot, the
  live region is stable so screen readers hear the new headline, the hero is
  `aria-hidden`, and both animations stop under `prefers-reduced-motion` and
  `:root.reduce-motion`.
- **Dark mode:** no `dark:` variants — tokens flip the whole screen.
- **Bundle:** the intro is a `next/dynamic` chunk in `Onboarding.tsx`, so it
  stays out of the "/" entry bundle (the route was 11.7 KB over its raw budget
  with the intro inlined; moving it out brings `perf:budget` back under).

### 2. Setup flow — `src/components/Onboarding.tsx`, `OnboardingSchoolStep.tsx`, `OnboardingExamDatesStep.tsx`, `SubjectPicker.tsx`

- Header cut from a five-line paragraph to one line of promise ("Five short
  steps, with no account needed. Revise works out your board and exam dates — a
  quick check near the end shows where to start, and you can skip it."), 28px
  extrabold title on two lines; step indicator "Step 1 of 5 · You & board" with
  five slim segments.
- Step 1: section headings 18px bold; choice chips become pills, pressed state
  filled with `--accent`; board tiles 16px radius with 48px monograms; `Not
  sure` no longer pre-pressed (the year is optional and starts unanswered);
  board hint trimmed to "Pick the one your school uses."
- Step 2: heading 22px bold, "Pick every subject you're sitting."; count as a
  compact pill ("2 subjects selected"); subject rows 15px names, 40px initials
  tiles, 16px section containers; selection summary and "Clear all" unchanged
  in behaviour.
- Step 3: 22px heading, 48px date inputs.
- Step 4: 22px heading, radio cards as 16px-radius rows with a clear pressed
  border and soft fill.
- Step 5: 22px heading, "What happens next" card at 13px with room to breathe.
- Footer: a docked pill bar — 52px Back pill (`--surface-2`) and Continue /
  Start my quick check pill (`--accent`), 16px-radius stacked on phones when
  the last step shows two buttons.

### 3. Today — `src/app/page.tsx`, `src/components/AdaptiveSessionHero.tsx`, `src/components/BestNextStep.tsx`

- Opens on the work (unslop 5.7): a quiet row with "TODAY" and the greeting at
  13px, so the session card is the screen's headline.
- The hero card (16px radius, `card-lg`) gets the anchor numeral: the session
  length as a 40px extrabold number with a small "MIN" label, top-right; 30px
  extrabold "Your next session is ready"; 17px subject line; a 56px pill "Start
  session" button (`btn-pill`).
- The reasoning stays visible but moves under a hairline as a 13px muted block;
  order, copy and `role="note"` are unchanged so the narrow-phone and
  trusted-journey specs still pass.
- `BestNextStep` gets the same treatment (numeral from `action.minutes`, 30px
  title, pill button, reasoning under a hairline).

### 4. Quick check — `src/app/diagnostic/page.tsx`, `src/components/QuickDiagnostic.tsx`

- 32px extrabold "Quick check" / "Full diagnostic" / "Your diagnostic result"
  (expression unchanged, pinned by tests/diagnostic-result-heading.test.ts);
  length and subject pickers as 44px pills.
- Start card: 16px radius, 40px minutes numeral, 17px "N questions across M
  topics", "No hints…" line, and a 56px pill "Start quick diagnostic".
- The evidence sentence "Answers on teacher-reviewed questions count as unaided
  evidence; anything else is labelled practice, not proof." is kept verbatim
  (tests/diagnostic-fallback.test.ts).

### 5. Shared CSS — `src/app/globals.css`

- `.btn-pill` (9999px radius) and `.card-lg` (16px) as unlayered overrides next
  to the existing `.field-inline` overrides, so Le Studio's `.btn` and `.card`
  keep their 8px/12px defaults everywhere else.
- `@keyframes intro-enter`, `@keyframes intro-float` and their reduced-motion
  stops.

### 6. Tests and e2e

- New `tests/onboarding-intro.test.ts` (6 tests): renders the intro with
  react-dom/server and pins the three headlines and blue words, the sublines,
  the hero material, the three dots, `aria-live="polite"`, the single "Get
  started" pill with no Skip on the last slide, token-only classes, the
  keyframes and the Onboarding gate (restored draft skips the intro).
- `e2e/helpers.ts`: `dismissIntro` and `waitForOnboarding` skip the three intro
  screens; `todayOrOnboarding` and `completeOnboarding` use them, and the 17
  specs that waited on the onboarding heading directly now call
  `waitForOnboarding`. `e2e/offline.spec.ts` goes through `todayOrOnboarding`
  first instead of waiting on the heading or Today only.
- Existing pins kept: onboarding-first-screen, a11y (h1, aria-live, no dialog),
  onboarding-auto-board-dates (`min-h-[44px]` choice chips, Wales → WJEC, the
  date inputs), subject-picker ("Clear all", "subjects selected"), today-screen
  (Start before the notes, "Why this session?"), design-discipline,
  unslop-ui-rules, dark-mode-rules.

## Verification

- `npx vitest run` targeted suites: onboarding-intro, onboarding-first-screen,
  onboarding-auto-board-dates, subject-picker, radio-navigation, a11y,
  design-discipline, unslop-ui-rules, dark-mode-rules, today-screen,
  adaptive-today-screen, product-hierarchy, proof-ui, today-focus, today-brief,
  diagnostic-fallback, quick-diagnostic-feedback, diagnostic-result-heading —
  all green.
- `npx tsc --noEmit` and `tsc --noEmit -p tsconfig.strict.json`: clean.
- `npm run verify` on the dock (lint:check, type-check, strict, curriculum,
  content, docs integrity, wjec gates, full vitest, build, perf budget): run
  recorded in the thread report.
- Screenshots: before/after at 390×844 in light and dark, from the running app
  on openbot-dock (Next 16 dev server, Chromium via Playwright 1.62.1).
