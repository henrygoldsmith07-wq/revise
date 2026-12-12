# Specific, not generic — landing page pass, 2026-12-11

Route taken: new page / hero (steps 1 to 8, step 6 measurable rules, step 15),
with the step 13 teardown used for the before score. The app's Today card
received only the matching margin rule; the shared Le Studio tokens in
`src/app/le-studio.css` were not changed (project tokens win over examples).

## Real material (step 1)

- Subject: WJEC A-level revision; audience: a student who is losing marks now.
- One action: open Revise and start the one session Today picks.
- Verified facts used: 417 WJEC A-level spec statements, 4 flagship subjects
  (Mathematics, Biology, Chemistry, Physics), 0 questions human-reviewed,
  the Diagnose → Repair → Practise → Prove → Revisit loop, point-by-point
  marking against the scheme, FSRS revisit, free to start, no account needed.
- Real intent (mined from this repo's own history and copy): Revise must never
  dress practice up as proof. The page therefore shows the workings, including
  the one step it cannot award itself yet.

## Idea sentence (step 3)

This page feels like an examiner's mark scheme because every claim is tied to
a spec point, a tick, or an honest cross, and the thing a visitor will
describe to a friend is the ledger: four ticks down the loop and one cross on
Prove, with 0 questions human-reviewed printed underneath.

## References (step 2), ideas only

1. The exam mark scheme. Works because: ticks and crosses are the native
   language of marks; a student reads it in seconds; the allocation of points
   is visible, not summarised away. Adapted as the five-step ledger.
2. The examiner's report. Works because: it names where marks are actually
   lost, in plain sentences; it is calm rather than salesy; its authority
   comes from evidence quoted, not adjectives. Adapted as the serif
   headline voice and the "where the marks go" rows.
3. The revision timetable on a classroom wall. Works because: time to the
   exam is the real constraint; one day holds one session; a missed block
   rolls forward visibly. Adapted as the single next step, not a dashboard.

Competitor check (live, December 2026): Seneca leads with speed claims,
memes and coloured cards; Quizlet with bright indigo, games and study-set
counts. Neither uses the mark scheme itself as the layout, and neither puts
its own unreviewed count on the first screen. Swap test after the pass: put
Seneca's or Quizlet's name on the ledger page and the Prove cross reads as a
false claim about them; the test passes. Before the pass it failed.

## Three directions (step 2), one picked

- A. Mark-scheme ledger (picked): text left, five loop steps as ticked rows
  right, honest counts as the ledger footer.
- B. Exam countdown ruler (rejected): needs the visitor's exam date, which
  the static page does not have; would have meant inventing a date.
- C. Big-number proof board (rejected): that is default look 3 (dashboard
  KPI cards) with better numbers; the counts belong in the ledger footer.

## Tokens (step 6), existing values by job

- Background `#f4f4f6`, surface `#ffffff`, line `#dcdce1`, ink `#131316`,
  ink-2 `#4d4d55`, ink-3 `#6a6a74` (dark values from the same token file).
- One accent (`#2a62d2` light, `#6fa0ff` dark) spent only on ticks, link
  hover and the focus outline. Primary buttons stay ink-filled, as before.
- Type: Georgia serif for short headlines only; system sans for everything
  else. Two families, no download, no licence question.
- Radii: controls 8px, the one ledger panel 16px. No shadows, no gradients.
- App echo: the Today focus card in `src/app/globals.css` gains the same
  accent as a 4px left margin rule, so the app and the page share the mark.

## Simplification counts (step 6 rescue)

| Thing | Before | After |
|---|---|---|
| Page sections | 9 | 4 (hero, how it marks, honest + guides, FAQ) |
| Stat cards | 6 | 0 (3 numbers in the ledger footer) |
| Feature cards | 6 identical | 3 hairline rows, no boxes |
| Boxed note sections | 5 (incl. synthetic case studies) | 1 |
| Inline card icons | 6 | 0 (1 brand tick in the header) |
| Body images | 3 (broken locally, see failure log) | 0 |

Deleted, not relocated: the "Measured, not claimed", onboarding-benchmark
and synthetic case-study boxes, and the stale per-subject gap numbers on the
old coverage card (they disagreed with the current honest position).

## Teardown score (step 13), checklist judgment only

Before 10/20: clarity 1, value 1, action 2, friction 1, proof 1, show 0,
objections 1, focus 0, copy 1, phone/speed 2 (no sideways scroll measured;
broken local images counted under show).
After: clarity 2, value 2, action 2, friction 2, proof 2, show 1,
objections 1, focus 2, copy 2, phone/speed 2 = 18/20. Show stays 1 because
the ledger diagrams the loop but there is no real product screenshot asset
supplied. No analytics baseline exists in the repo, so this is not a
conversion claim; re-score on the same ten checks after any real traffic.

## Deliberately skipped

- Step 9 (logo/brand/mascot): no new logo was commissioned; one original
  inline tick-in-square replaces the broken image usage in the header.
- Step 12 (paywall): no price or plan changed. Prices already on the page's
  structured data (£0 free; £2.99/month or £24/year Plus) match the domain
  plan, checked live in code, so only the free/no-account line was added.
- Step 14 (search/AI visibility): facts, canonical and markdown twin were
  preserved and regenerated; no ranking work was claimed or attempted.
- Native-app parts of step 10 and the cinematic-hero rules: this is a web
  page with a type-led hero and no media; the principles (focus, real
  states, no fake waits) were applied, the platform specifics were not.
- App-wide rebrand: the Le Studio token system is shared across the family
  and stays; only the Today margin rule echoes the signature.

## Insane-depth second pass, 2026-12-11 (same day)

Route: the full library, not the small-fix route. Steps 1 to 15 were each
either applied or named below as deliberately skipped, with the reason. The
first pass fixed the hero; this pass re-audited everything underneath it with
the stricter evidence rule from step 13 (no evidence, no score).

Real intent, in the owner's wording from this repo: never dress practice up
as proof, and never let the page look more finished than the product is.
Conflicts found in the raw state: the first pass claimed friction 2 and copy
2 for the landing page, but the price existed only in structured data and an
FSRS jargon word sat unexplained in the hero. Both are corrected below; the
re-score uses the stricter reading, so the numbers move honestly.

### Ranked fixes made (step 13 order)

1. **Show it (was the weakest check).** The ledger diagrams the loop but
   showed no actual marking. Added a worked example inside “How it marks”:
   a real Revise Physics question (gravitational potential energy, 2 marks,
   from `src/content/questions/physics-depth-completion-energy-quantum.ts`)
   with its two real scheme points ticked and crossed. The example answer is
   labelled on the page as written for the page, not a student's work, so
   nothing is invented about a learner.
2. **Price clarity (step 6 anatomy 6).** The body now states Free £0 and
   Plus £2.99 a month or £24 a year (£2 a month, full year beside the
   per-month figure), what Plus buys, cancellation, and that Plus does not
   change the proof position. Verified live against
   https://www.revise.my.id/pricing and `PLUS_PLAN` in
   `src/domain/plus.ts` on 2026-12-11; the live page currently sells Plus,
   so the landing text carries prices but no sale-status claim (the pricing
   page owns that status).
3. **Objections (step 6 anatomy 7).** FAQ gained “Is the marking just AI
   guessing?” (offline marker, uncertain marks left out of progress,
   optional consented cloud AI labelled as a model) and the boards answer
   now covers GCSE and other listed boards as preview, not spec-checked.
4. **Copy.** Hero sub shortened from 55 words to 31 and the unexplained
   “FSRS” removed from the landing page; the Revisit row now says it brings
   the point back before you forget it.
5. **Brand (step 9) — three marks found, one kept.** `public/icon.svg` was
   an “R”, `public/logo.svg` an open book, `revise-site/icon.svg` an “Rv”
   bubble, and the landing header a fourth tick outline. All now carry the
   one master: the tick in the ink rounded square, geometry
   `M150 260l80 80 132-170`, legible at 16px favicon size; the maskable
   variant keeps the tick inside the safe zone, and the landing PNG icons
   (192/512) were regenerated from the same master. Blind test result: the
   old set fails (a stranger meets four different marks); the new set was
   cold-reviewed by the author only, no fresh reviewer, so that part is a
   guess, recorded as such.
6. **Static pages in the same family (steps 6 and 15).** `/welcome`,
   `/pricing` and the Physics guides rendered in a second, plainer system
   (no serif voice, no visible focus style, honest blocks in plain ink,
   favicon 404 in the dev screenshots). `src/lib/static-page.ts` and the
   welcome route now share the landing rules: Georgia headline, system
   sans body, accent only on links/focus/the honest margin rule, skip
   link, `color-scheme` and theme-color, and `/icon.svg`. Still zero
   JavaScript; the existing script-free tests still pass.
7. **Search titling (step 14, Part 2).** Landing title 79 characters and
   meta description 242 characters (both over the ~600px / ~150-character
   guidance) trimmed to 54 and about 140 characters, keyword first
   (“WJEC A-level revision”), honest claims kept. Robots.txt was read live
   in the repo copy: AI crawlers allowed. No named author was added: none
   is real and supplied, and inventing one is banned by Part 4, so the
   static-page rule “no author markup it does not display” stands.

Swap test (step 7), four swaps: name (Seneca/Quizlet on the ledger makes
the Prove cross and the 0-reviewed count false for them), headline alone
(“Start with the marks you are losing” would fit any tutor — recorded,
the signature ledger under it carries the subject), prices (£2.99/£24 are
Plus's real prices; a rival's would clash with the pricing link), and
image (there is none to swap; the worked example is Revise's own content).
Squint pass: at thumbnail size the phone hero keeps the serif headline,
the black Open Revise action and the ledger panel entering the first
screen; desktop keeps headline plus ledger. Pass bar met for hero,
signature and the section below.

Motion (step 11): the landing page animates only button opacity on hover
and disables it under reduced motion (CSS read, proven); the app's shared
motion was not changed in this pass, so press/sheet feel is not re-proven
here. The app typing dots animate only while a real AI wait is running,
which is the state-based exception, not idle motion.

Counts (step 15, landing): two fonts; one accent hue spent on ticks,
links, focus and the worked-answer margin rule; radii 8 controls / 16
panels; no shadows; two text left edges (body edge and ledger step
column). Recorded waiver: four text sizes sitewide (display serif,
18px lede, 16px body, 14px labels/captions) instead of three per screen —
each size has exactly one job on a stated scale, per Appendix A, and the
waiver is on the record rather than silent.

### Teardown re-score (step 13, checklist judgment only)

Re-audit before this pass: 16/20 (clarity 2, value 2, action 2,
friction 1 — price only in structured data, proof 2, show 1 — loop
diagrammed, no marking shown, objections 1, focus 2, copy 1 — FSRS
jargon and a 55-word subline, phone/speed 2). After: 19/20 (friction 2,
show 2, objections 2, copy 1: “spec point” remains subject vocabulary a
student at this level meets daily, kept deliberately). No analytics
baseline exists in the repo, so this is not a conversion claim.

### Pre-launch security audit (step 6, 14 rows)

Evidence is code search and the repo's own tests on the owner's build;
no live or staging attack was run in this pass, so live claims stay
unchecked where marked.

| # | Row | Evidence and status |
|---|---|---|
| 1 | Admin routes | No admin route exists. Reviewer portal authorises every read/write server-side per request (`getReviewerContext` in `src/lib/reviewer/server.ts`: verified JWT, active `reviewer_roles` grant, role allowlist) with RLS behind it. Code-proven; live probe not run. |
| 2 | IDOR | Billing reads the caller's own subscription from their verified session (`src/lib/billing/session.ts`); reviewer rows are bound to the caller's grant in SQL. Second-account live test not run: guessed, not proven. |
| 3 | Secrets in frontend | Search of `src/` found no secret keys or `NEXT_PUBLIC_` secrets; provider credentials are read only in server code (`src/ai/provider.ts`, route header in `src/app/api/ai/route.ts`). Rotation history not checked. |
| 4 | Client-side price trust | Checkout builds the Stripe session server-side from configured prices (`src/lib/billing/stripe.ts`); the browser sends only the interval, validated against an allowlist. Billing tests pass (32). |
| 5 | Quantities | Not present: Plus is a monthly/yearly subscription with no quantity field. |
| 6 | Fake payment confirmation | Paid status comes only from the webhook after signature and timestamp verification over the raw body (`src/app/api/billing/webhook/route.ts`); the apply function ignores older events, so retries act once. Webhook tests pass. |
| 7 | Coupon reuse | Not present: no coupons in the build. |
| 8 | Role escalation at signup | Reviewer roles are granted only by the maintainer SQL function, never from signup fields; new accounts hold no reviewer row. Code-proven; live signup probe not run. |
| 9 | Brute-force | Supabase Auth owns login; app routes that need it use the shared rate limiter (`src/lib/rate-limit.ts`, applied in AI, reviewer, pilot and disputes routes). Supabase's own auth throttling settings were not inspected live: partially checked. |
| 10 | Prompt injection | One AI entry point with an allowlisted task set and payload schemas, consent re-read per request, server-side egress masking, and rate limits before any provider call (steps 1–6 in `src/app/api/ai/route.ts`). No live adversarial probe in this pass: code-proven, exploit test unchecked. |
| 11 | XSS in user fields | React escapes by default; the one raw-HTML path (`RichText`) escapes input before adding markup and allowlists image/audio URLs, so imported-deck content cannot inject a script URL. Live script-field test not run: code-proven. |
| 12 | File uploads | Photo-to-text is bounded at the route (1.5M-char body, 1.2M-char OCR caps) and validated by task payload schemas; there is no scanner in the project, recorded as unchecked rather than passed. |
| 13 | Exposed `.env` / `.git` | `.env.local` is gitignored. The live addresses were not probed in this pass: unchecked. |
| 14 | SQL injection | Data access goes through Supabase's query builder and RPC parameters; schema SQL uses bound parameters. Code-proven by search; reviewer SQL/test parity is pinned by `tests/reviewer-sql.test.ts`. |

No blocking row was found by search; rows 2, 9, 10, 12 and 13 carry named
unchecked parts, so the launch claim for this pass is limited to the
landing and static-page changes, not a whole-product security pass.

### Deliberately skipped in this pass

- Step 9 mascot/logo commissioning beyond unification: one mark now, no
  new character; a commission is the owner's call and spend.
- Step 12 paywall redesign: prices, trial (none offered) and cancel route
  already match the plan in code and on the live pricing page; only the
  landing page's silence about price was fixed.
- Step 14 link building, directory claims and AI-chat visibility runs:
  approval-first work for the owner, not done here; titling and robots
  were checked only.
- A fresh cold reviewer for the blind test and a real screen-reader pass:
  no fresh reviewer was available in this session; contrast was measured
  numerically instead (all landing pairs clear WCAG AA, worst measured
  ink-3 on background at 4.87:1 light and 5.59:1 dark on surface).
- App-wide restyle: the Le Studio tokens and app screens stay; the app
  already carries the signature in its lost-mark repair flow
  (`LostMarksRepair`), which source-string tests pin.

## Failure log (step 15)

- Locally, `revise-site/icon.svg` and the icon PNGs are deleted in the
  working tree (pre-existing, preserved). The old page showed three broken
  images; the new page has no body images, so it renders whole locally.
  The favicon link still 404s locally until those files are restored.
  (Superseded by the second pass above: the files were restored by the
  merge to origin main, then unified into the one tick mark; the local
  screenshot run after the second pass showed no failed requests on the
  landing page. The static pages' favicon 404 seen in dev was fixed by
  linking `/icon.svg`.)
- The old coverage card quoted per-subject statement gaps that no longer
  match the honest position; removed instead of re-quoted.
- Unchecked: a real screen-reader pass, slow-network phone timing, any
  conversion effect, and a screenshot of the app's Today card after its
  margin rule (CSS-only change, covered by the today-screen source tests).
  Screenshots are the judgement here, not traffic.

## Round 3, 2026-12-12: fresh cold read closes the self-review gaps

Route: steps 7, 13 and 15 (swap, squint, five-second, teardown, verification)
plus the step 15 Always tier, re-run after two author-reviewed passes. A fresh
reviewer subagent that had not seen this doc cold-read `revise-site/index.html`
only (first spawn failed to execute; the retry completed). Its verdicts were
checked against the code before anything changed; three of its claims were
rejected on evidence (below).

### What the cold read proved, and what changed

1. **No `<main>` landmark; skip link pointed at a hero `<section>`.** The
   landing now wraps its content in `<main id="main">` (hero section keeps its
   class, so the markdown generator anchor is unchanged). FAQ summaries wrap
   their text in `<h3>` so heading navigation finds the questions, and each
   summary grew a visible state marker (`+` closed, `–` open) — the old CSS
   removed the native marker and replaced it with nothing.
2. **Standalone links measured 19–26px tall.** Guide links on the landing,
   standalone list links on `/welcome`, `/pricing` and the guides, breadcrumb
   links, and the static pages' related-links footer (was one cramped
   paragraph of links joined by dots, now a list) all now get a 44px target.
   Sentence-inline links ("pricing page", "Open Revise" mid-paragraph) stay
   inline under the usual in-text exception.
3. **Price invisible in the five-second test.** The hero friction line now
   reads "Free to start. No account needed. Plus is £2.99 a month for cloud
   AI marking only." Live check 12 Dec: revise.my.id/pricing sells Plus (no
   "not on sale" line, buy CTA present), so the static claim matches the live
   deployment; the pricing page still owns sale status.
4. **Jargon the earlier passes claimed to have cut.** "flagship" (ledger
   counts, FAQ), "local-first" (honest section and the machine-readable ai
   summary), "provenance / a validator in CI" (coverage FAQ), and "FSRS"
   (structured data only) are gone from the landing, replaced with plain
   words. The structured-data two-reviewer claim was kept: the code's
   double-marked tier is real (`humanMark1`/`humanMark2`,
   `src/domain/product-quality.ts`), and the visible ledger now matches it
   ("this needs a question two people have reviewed").
5. **Brand truth.** The wordmark linked to the Le Studio family site while
   the nav already carried a Family link; the wordmark now opens Revise
   itself (family links remain in nav and footer), `og:site_name` is
   "Revise" instead of "Le Studio", and "Physics first" was removed from
   `src/lib/site.ts` descriptions and the static-page footer so machine
   metadata matches the four-subject hero. The header tick gained a
   line-coloured edge so it no longer merges into the dark background.
   Worked-example heading demoted h2 → h3 under its parent section.
6. **Tablet and Today closed.** 768px screenshots of landing, pricing,
   welcome, onboarding and Today all inspected: no sideways scroll, hero
   two-column layout holds, onboarding Continue visible. The app's Today
   focus card screenshot (fresh profile onboarded locally) shows the accent
   left rule rendering. Dark-mode desktop/phone pairs inspected for the
   landing. Contrast re-measured: worst pair still ink-3 on background,
   4.87:1 light / 5.59:1 dark on surface, AA pass.

Blind verdicts recorded without churn: squint passes at reading size (the
subhead's first words are "WJEC A-level revision") but is generic at pure
thumbnail squint — the headline-alone swap weakness already recorded in
pass 2 stands; prices-only swap survives everything (modular by design,
the body copy around them is Revise-specific); one rendered brand mark in
the header, as intended.

### Deliberately skipped, with reasons

- Canonical/share URLs stay on the vercel.app deployment: that is this
  site's own deployment URL; app links correctly point at revise.my.id.
- Ledger rows stay labelled paragraphs, not a list: each row already
  carries screen-reader status text, and list conversion is churn against
  the markdown generator for marginal gain.
- Remaining "Physics first" in `src/lib/welcome.ts`, the lesson layout and
  the markdown registry: those pages describe content that really is
  Physics-authored first (teaching checkpoints, guides), unlike the
  landing and site metadata fixed above.
- Inline-in-sentence links stay inline (in-text exception); panel borders
  at 1.24:1 are decorative — meaning is carried by text, not the border.

### Teardown re-score (step 13, checklist judgment only)

Re-audit before round 3: 16/20 (clarity 1 — jargon, value 2, action 2,
friction 1 — price after scroll, proof 2, show 2, objections 2, focus 1 —
no main landmark, no summary state, small standalone targets, copy 1,
phone/speed 2). The pass-2 self-score of 19/20 missed these because the
author reviewed their own work; that is now recorded rather than repeated.
After: 19/20 (clarity 2, friction 2, focus 2, copy 2). No analytics
baseline exists, so this is not a conversion claim.

Verified in round 3: 106 tests (honest-entry incl. new cold-read pins,
markdown-twins, onboarding-first-screen, today-screen, physics-guides) +
32 billing; both type checks; eslint on changed files; docs integrity
(58 files); site agent-files check; production build and perf budget pass
(route `/` 2,340,248 raw / 677,637 gzip, unchanged — round 3 touches no
client bundle); screenshots desktop/tablet/phone light+dark for landing,
pricing, welcome, onboarding and Today, with a measured touch-target
audit (standalone links now ≥44px; sentence-inline links excepted).
Unchecked: full `npm run verify`, a real screen reader (keyboard/focus
order was checked by code and screenshot, not listened to), slow-network
timing, live security probes, and anything live — nothing was pushed,
merged or deployed in any round of this work.
