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

## Round 4, 2026-12-12: headline carries the board, dead hosts removed, red main test fixed

Route: steps 1 to 3 (real material unchanged; idea sentence below is the
same sentence as rounds 1 to 3), step 4 Floor/Reflex check, step 5
signature unchanged, step 6 finish counts, step 7 swap/squint/five-second
via a fresh cold reviewer, step 8 overcorrection check, step 13 teardown,
step 15 Always tier. Solo lead plus one cold reviewer: the swarm gate does
not pass for one coupled page (no disjoint slices), and the reviewer was
briefed to read only `revise-site/index.html` with fresh context; file
isolation was not proven by the tool, so the verdict is labelled "cold
review by brief", not blind-isolated. Every claim in it was checked
against the code before anything changed.

Idea sentence (unchanged): Revise feels like an examiner's mark scheme
because every claim ends in a tick, a cross, or a stated limit, and the
thing a visitor describes to a friend is the proof cross itself.
Signature move (unchanged): the one-lost-mark ledger with "Cannot prove
yet" and 0 questions human-reviewed underneath.

### What the cold read proved, and what changed

1. **The headline and hero failed their own swap and squint tests.** At
   thumbnail size the page read as any minimal SaaS page: "WJEC" lived
   only in 18px sub-copy, and the four subjects were named only in the
   FAQ. The headline is now "Start with the WJEC mark you are losing.",
   the hero sub names Mathematics, Biology, Chemistry and Physics, and
   "spec point" at first use became "the exact point in the
   specification you dropped". A 150px thumbnail screenshot after the
   change still reads the headline, the word WJEC, the black action and
   the ledger entering the first screen (proven by screenshot).
2. **"Cloud AI marking only" contradicted what Plus unlocks.** The hero
   friction line and the cost heading used "only", while the same page
   (correctly, per `PLUS_PLAN` in `src/domain/plus.ts`: AI marking and
   feedback, the AI tutor, photo-to-text and cards from notes) sells more.
   Both now read without "only"; the live pricing page was re-checked the
   same day (revise.my.id/pricing still sells Plus at £2.99 a month or
   £24 a year).
3. **Two links pointed at a dead deployment.** The header Family link and
   the footer Le Studio family link both went to
   le-studio-site-henrygoldsmith07-9188s-projects.vercel.app, which
   answers 404 (checked live 2026-12-12). Both are removed (the footer
   keeps the words as plain text). Look-alike hosts were checked by title
   before anyone considered them: revise.vercel.app is an unrelated
   Brazilian study app and le-studio.vercel.app an unrelated French
   agency site, so neither was used. The phone media query that hid the
   first nav link (then Family, which would now have hidden "How it
   marks") is replaced by hiding the header CTA at phone widths: the
   round 3 phone screenshot showed two identical bright "Open Revise"
   buttons in one first screen. Desktop keeps header CTA plus hero CTA
   as one recorded waiver (same destination, site chrome plus page
   action, not two competing actions).
4. **The Physics guides sat inside the Honest section.** Heading
   navigation labelled resource links as honesty, and a non-Physics
   student could read the product as Physics-led. The guides are now
   their own section ("Free WJEC A-level Physics guides") stating
   "These guides are Physics-only at the moment; the app itself covers
   Mathematics, Biology, Chemistry and Physics."
5. **Developer vocabulary in student copy.** "The statistics stay behind
   that disclosure" became "The workings stay behind “why this”" (the
   button the student actually sees on Today). On /welcome (which the
   cold read did not see): "Physics first" is gone from the description,
   social description, lead and footer (the guides section heading,
   which really is Physics, keeps it); "using FSRS, a scheduler that
   predicts…" became "bringing each point back before you are likely to
   forget it"; "add dates to `/settings`" became "add your exam dates in
   Settings"; and the unverified sentence "Most exam-award software has
   that problem." was deleted (no source exists for it in the repo).
6. **Skip links landed on a non-focusable main.** All three static
   surfaces (landing, `src/lib/static-page.ts`, /welcome) now use
   `<main id="main" tabindex="-1">`.
7. **A shared link previewed only the tick icon.** `revise-site/og.png`
   (1200 × 630, verified by PNG header and by eye) shows the headline,
   the ledger with the Prove cross and the honest counts, in the page's
   own tokens; og:image and twitter:image point at it with an alt text
   that reads the whole card aloud. It is built from the round 4
   screenshot tooling in artifacts/design-audit (og-card.html,
   shoot-og.mjs), original markup, no stock asset.

### Cold-read claims rejected on evidence (no churn)

- **Delete the Prove row.** Rejected: it is the signature move recorded
  in the idea sentence since round 1 and pinned by tests; deleting the
  describable thing to raise a checklist score is exactly the churn
  step 8 warns against. The sequence is a loop (Revisit follows Prove),
  and the honest counts stay in the ledger footer either way.
- **Point the canonical at revise.my.id.** Rejected target, accepted
  underlying defect. The canonical host still answers 404 (verified
  live), but revise.my.id/ serves the app document, not this static
  page; canonicalising onto a different document would swap one false
  claim for another. `src/lib/site.ts` now carries a dated note saying
  so, and redeploying revise-site or giving it a custom domain is listed
  under approvals needed. Nothing the app serves links to the dead host.
- **Dark-mode logo blends into the background.** Rejected on the file:
  the rect carries `style="stroke:var(--ls-line);stroke-width:3"` (the
  round 3 edge fix); the reviewer read the fill only.
- **44px target for the inline pricing-page link.** Rejected under the
  recorded in-text exception (round 3): at ~26px it meets the WCAG 2.5.8
  minimum, and a 44px inline-flex box mid-paragraph would distort the
  line it sits in. All standalone links remain at 44px or more.
- **Ledger rows as a list; FAQ headings inside summaries; a date on the
  counts.** Rejected as recorded in round 3 (each row already carries
  spoken status; summary headings are deliberate for heading navigation;
  counts are build-derived facts dated in this doc, and a printed date
  would itself go stale).
- **Proof scored 0 for having no testimonials.** Scored on Appendix C
  instead: 2 is "named, dated, checkable proof or honestly none". The
  page gives checkable counts, a real worked example labelled as staged,
  and an honest none. Inventing a testimonial would break the Floor.

### Live competitor check (step 2 freshness, 2026-12-12)

Seneca's homepage still leads with "Learn 2x faster" and memes/GIFs
(it now also claims AI marking and an AI tutor, which makes the honest
"uncertain marks left out, counted as practice not proof" position the
actual wedge). Quizlet still leads with generic study-from-your-material
games and flashcards, no board specification ledger. The swap-test
premise from round 1 still holds: Seneca's or Quizlet's name on the
Prove cross and the 0-reviewed count would be false for them.

### A red test on main, fixed deterministically

GitHub CI run 48975896147 on 3060602 failed, and the same failure was
reproduced locally on the clean tree: `tests/full-diagnostic-trusted-start.test.ts`
asserted the trusted Maths fixture contains no recall-level item. The
WJEC Maths expansion shipped in 9f20c30 changed the bank, so the premise
broke; the other three tests in the file (the actual regression: fallback
first probe, session runs, all-seen blocker) still passed. The test now
makes the no-recall premise explicit by relabelling recall items to
application, and pins the fallback reason text ("No reviewed recall
question here yet…") so the behaviour under test is stronger, not weaker.
No product code changed for this; `src/domain/adaptive-diagnostic.ts` and
`src/domain/diagnostic-items.ts` are untouched.

### Teardown re-score (step 13, Appendix C anchors, judgment only)

Lead re-score on the same anchors, evidence quoted in the sections above:
before round 4 (at 3060602) 14/20 — clarity 1 (subjects in FAQ only),
value 2, action 1 (three Open Revise instances, two bright on a phone
first screen), friction 1 (price plain but contradicted by "only";
session time still unstated), proof 2, show 2, objections 1 (subject fit
buried), focus 1, copy 1 (disclosure/FSRS/settings jargon), phone 2.
After: 17/20 — clarity 2, value 2, action 2, friction 1 (time still
unstated, recorded not hidden), proof 2, show 2, objections 2, focus 1
(guides are still a second job, now honestly labelled), copy 1
(spec/scheme vocabulary remains, glossed at first use), phone 2. The
cold reviewer's harsher before-score was 12/20 on its own anchors
(proof 0, value 1); the difference is recorded, not averaged away. No
analytics baseline exists, so this is not a conversion claim.

Counts: header nav links 5 to 4; sections 4 to 5 (guides own section);
dead external links 2 to 0 in the landing header/footer; marks still 1;
fonts still 2; text sizes still the recorded four-size waiver. Solo
baseline: rounds 1 to 3 were solo-drawn with one cold reviewer in round
3; this round repeats that shape (one reviewer, lead merges), so no
swarm gate was passed and none was claimed. Loop: not used and not
proposed; the repeated check worth automating (dead-link and agent-file
drift) is already inside `npm run verify` via the site agent-files
check, and scheduling a design taste loop fails the step 6 gate.

Deliberately skipped: logo or mascot commission (one mark stands);
paywall redesign (prices verified live again, wording only); SEO link
building and directory work (approval-first); app-wide restyle (app code
untouched this round except the /welcome words and static mains);
canonical change (owner redeploy decision, above); a wholesale
plain-English rewrite (subject vocabulary stays, now glossed at first
use; the remaining terms are explained by the worked example, FAQ and
pricing context).

Unchecked: full `npm run verify` result line is in the checkpoint when
it finishes; a real screen reader (a keyboard walk in Chrome was done
this round: first Tab reaches the skip link, activating it moves focus
to MAIN#main, and the next eight stops follow reading order each with a
solid 3px outline — but that is not listening to a screen reader);
slow-network timing; live second-account security probes (the 14-row audit from
round 2 stands unchanged, no new surface); anything live — the landing
deployment host still 404s, so the new og.png and headline will only be
seen live once the owner redeploys revise-site or points a domain at it.

## Round 5, 2026-12-12: coverage depth stated, jargon glossed, page closed with an action

Route: steps 1 to 3 (idea sentence and signature unchanged), step 4
Floor check against the code, step 5 signature unchanged, step 7
swap/squint/five-second via a fresh cold reviewer (single-file brief,
fresh context; isolation by brief, not proven by the tool), step 8
overcorrection check, step 13 teardown, step 15 Always tier. Round 4's
full verify was started in the background and died unfinished with its
session (log truncated mid-suite, no result line); round 5 therefore
re-ran the closing checks on the frozen round 4+5 tree rather than
claiming that lost run. Every cold-read claim was checked against the
code or live site before anything changed, per this repo's rule that a
brief's claims are hypotheses.

Idea sentence (unchanged): Revise feels like an examiner's mark scheme
because every claim ends in a tick, a cross, or a stated limit, and the
thing a visitor describes to a friend is the proof cross itself.
Signature move (unchanged): the one-lost-mark ledger with "Cannot prove
yet" and 0 questions human-reviewed underneath.

### What the cold read proved, and what changed

1. **Coverage depth was the page's biggest unstated fact.** The
   reviewer, from markup alone, read "authored to their specifications"
   plus the 417 count as complete coverage. Checked against the code
   (`scripts/report-wjec-authoring-gaps.mjs`, run 2026-12-12): the four
   flagships hold 417 statements (Mathematics 87, Biology 114,
   Chemistry 108, Physics 108) and 370 of them are still in the
   authoring backlog below the core bar (four approvable questions
   covering recall, application and transfer). The FAQ coverage answer
   now states the per-subject totals and that most statements still
   need more questions, so depth varies. The hero phrase stays (it
   describes the specification-built structure, as the metadata
   everywhere else does), but the page no longer lets it be read as
   finished coverage. The guides section also now says there are no
   guides like these yet for Mathematics, Biology or Chemistry (only
   the Physics guide routes exist in `src/app`).
2. **"Marked like an examiner" sat unreconciled next to zero human
   review.** The lede now drops the universal "Every answer" (typed
   answers are the free path; handwriting is Plus photo-to-text) and
   adds: "The marker is software on your device, not a human examiner;
   the ledger's crossed row is that difference, kept visible." The
   Prove row now says what proving would prove: "proving you improved
   needs a question two people have reviewed."
3. **Price and Free permanence, unstated in the hero.** Friction line
   now reads "Free to start — and Free is not a trial. No account
   needed to start. Plus is £2.99 a month and adds cloud AI marking
   (£24 a year)." Evidence: `src/domain/plus.ts` ("Everything else
   stays free, including sync"; Free is a standing plan in PLUS_PLAN,
   not a trial). "To start" replaces the unqualified "No account
   needed", which the FAQ then contradicted for Plus and sync. The
   Plus paragraph also now lists cards made from your own notes, the
   third PLUS_PLAN unlock the page had omitted.
4. **Effort cost invisible.** No honest fixed session length exists
   (availability is the student's; Today asks "How much time do you
   have?" — `src/components/CommandCentreCard.tsx`). The One-next-step
   paragraph now says so: "Today asks how much time you have, and sizes
   the plan to that answer." Inventing a minutes figure was rejected.
5. **Jargon at first use.** "Specification" is glossed in the hero as
   "(the exam board's syllabus)"; the free list glosses the offline
   marker as "which marks on your device". Remaining subject
   vocabulary stays, explained by the worked example and FAQ context
   (round 4 waiver stands).
6. **FAQ boards answer was stale.** It said other boards reuse the
   WJEC outline; `src/domain/curriculum/honesty.ts` shows AQA's four
   A-level subjects follow AQA's own published specification sections
   (`BOARD_STRUCTURED_SUBJECTS`). The answer now says that, and labels
   everything else in the app's own terms without enumerating GCSE.
7. **No closing action.** A closing row after the FAQ repeats the one
   action ("Open Revise" plus "the first step takes no account and no
   payment"), so a reader who finished the objections meets a button,
   not a footer.
8. **Footer trust and share plumbing.** The footer links the existing
   /welcome page ("What it does, and what it cannot do", live 200 —
   there is no /privacy or /terms route; both 404 live, checked
   2026-12-12, so none was linked) and names the GitHub link "Source
   code" with a wider target. `twitter:card` is now
   `summary_large_image`, matching the 1200×630 og.png built in round 4
   (the card type had been left at `summary`).
9. **Tiny-phone ledger squeeze, measured.** At 320×568 the ledger note
   column measured ~106px and the hero action sat on the fold line
   (bottom 576px). A `max-width:420px` block now steps the headline to
   32px and stacks each ledger row (step and mark on one line, note
   full-width beneath): note column 230px at 320px, 300px at 390px,
   screenshots inspected. At 390×667 the hero action is fully in the
   first screen (bottom 467px); at 320×568 its label is visible at the
   fold (bottom 584px) — recorded, not hidden.

### Cold-read claims rejected on evidence (no churn)

- **Add an app screenshot / show real screens.** Rejected: no body
  images is a recorded round 1 simplification, screenshots stale fast
  and invite the fake-dashboard default; the worked example is real
  Revise content marked in the page's own ledger voice, labelled as an
  example. The caption honesty the reviewer praised stays.
- **Proof scored 0.** Scored on Appendix C instead (round 4 record
  stands): 2 is named, dated, checkable proof or honestly none. The
  reviewer scored 9/20 on student/parent anchors of its own (proof 0,
  value 1); the difference is recorded, not averaged away.
- **Canonical or CTAs point at the wrong document.** Rejected on live
  evidence: revise.my.id/ is the app (200, a different document from
  this static page), the pricing canonical is revise.my.id/pricing,
  and the dead landing host is the round 4 owner-redeploy decision
  already recorded in `src/lib/site.ts`. Nothing was repointed.
- **Header CTA hidden on phones leaves no action.** Measured false at
  common phone sizes (390×844 and 390×667: hero action fully in the
  first screen, screenshot and bounding boxes proven); true only in
  part at 320×568, handled by fix 9 and recorded there.
- **Ledger heading peer to section headings; rows should be a list;
  FAQ headings inside summaries.** Rejected as recorded in round 3:
  each row already carries spoken status text, summary headings are
  deliberate for heading navigation, and the ledger h2 is the hero
  aside's own label. The keyboard walk this round (first Tab to the
  skip link, activation moves focus to MAIN#main, next eight stops in
  reading order, each a solid 3px outline) is unchanged.
- **Small pale text fails.** Measured, not asserted: worst pair is
  light ink-3 on background at 4.87:1, dark pairs 5.59:1 and up
  (computed 2026-12-12) — AA pass for normal text in both schemes.
- **Parent trust block (contact, company, privacy links).** No
  verified contact or privacy material exists to link (no such routes;
  nothing invented). The /welcome footer link is the honest extent.

### Teardown re-score (step 13, Appendix C anchors, judgment only)

Before round 5 (at round 4 tree): 17/20 lead score stands minus the
coverage-depth silence the cold read exposed (objections 2→1) = 16/20.
After: 18/20 — clarity 2, value 2, action 2 (closing row), friction 2
(effort now stated truthfully, yearly price in hero), proof 2, show 2,
objections 2 (per-subject depth and guides scope now stated), focus 1
(guides still a second job, honestly labelled), copy 2 (specification
and offline marker glossed at first use; "spec point" remains inside
the ledger where the worked example explains it), phone 2 (stacked
rows measured). No analytics baseline exists, so this is not a
conversion claim. The cold reviewer's 9/20 used its own anchors
(proof 0 above all); recorded, not averaged.

Counts: sections unchanged (5 body sections + hero + FAQ); bright
actions on a phone first screen still 1; closing action added 1;
marks still 1; fonts still 2. Solo shape repeats (one cold reviewer,
lead merges); no swarm gate claimed. Loop still not used (round 4
record stands).

Deliberately skipped: app screenshot and second worked example (above);
wholesale subject-vocabulary rewrite (glossed at first use instead);
canonical change (owner redeploy decision); paywall redesign (prices
and PLUS_PLAN re-verified, wording only); session-time figure (no
honest source; the app asks the student instead).

Unchecked: full `npm run verify` on the frozen round 4+5 tree — result
line in the checkpoint; a real screen reader; slow-network timing;
live second-account security probes; anything live (the landing host
still 404s until the owner redeploys revise-site).

## Round 6, 2026-12-13: the jargon hunt moves inside the app; public pages reconciled

Route: steps 1 to 3 (idea sentence and signature unchanged), step 4
Floor check, step 7 swap/squint/five-second via a fresh cold reviewer
over the three public word surfaces (landing HTML, `src/lib/welcome.ts`,
`src/lib/pricing-page.ts`; isolation by brief, not proven), steps 10 to
12 for the app first-run screens the lead audited by screenshot
(onboarding, subjects, Today, quick check, Study), step 13 teardown,
step 15 Always + App tiers. One cold reviewer (its first attempt died
on a provider error and was re-run unchanged); lead merged. Every claim
checked against code or live before changing.

Idea sentence (unchanged): Revise feels like an examiner's mark scheme
because every claim ends in a tick, a cross, or a stated limit, and the
thing a visitor describes to a friend is the proof cross itself.
Signature move (unchanged): the one-lost-mark ledger with "Cannot prove
yet" and 0 questions human-reviewed underneath.

### What changed, and the evidence for each

1. **FSRS leaked into student-facing app strings.** Rounds 2 to 5 cut
   FSRS from marketing copy; the app interior still showed it. Proven
   by screenshot (Study, round 6): the daily-session phase subtitle was
   literally "FSRS job". Fixed at the source strings:
   `daily-session.ts` why is now "Brings points back before you forget
   them" (screenshot re-proven); `mistake-repair.ts` delayed-retrieval
   detail now says scheduled by spaced repetition; `adaptive-sequence.ts`
   reason drops the acronym ("retrievals due", matching its neighbour);
   `desired-retention.ts` Settings line is "The standard 90% target.";
   `DeckIO.tsx` export hints now say due dates in plain words instead
   of "FSRS history" / "stability numbers". Internal comments and the
   teacher-only mastery tile keep the term (not student copy). The one
   pinning test (`daily-session.test.ts`) updated to the new string.
2. **Pricing title/description claimed a sale the page itself denied.**
   The lead and Subscribing blocks switch on `plusOnSale()`
   (STRIPE_SECRET_KEY), but title and meta description were static
   present-tense. Both are now conditional, matching the lead in each
   variant (proven: local off-sale render titles itself "Revise
   pricing: free, Plus not on sale yet"). A consent line joins the Plus
   list: cloud AI only runs with Plus and after switching AI on in
   Settings (the per-learner opt-in the server enforces).
3. **Welcome device promise was false as a blanket statement.** "Nothing
   is sent anywhere unless you switch sync on yourself" ignored cloud
   AI. It now continues: or switch cloud AI on in Settings; cloud AI
   needs Plus and stays off until turned on. "Evidence-based" (never
   defined, next to "cannot prove an improvement") became "built on
   spaced repetition and mark-scheme marking" in description and social
   description. The muddled examiner sentence became "Marks your
   answers point by point against the mark scheme".
4. **Landing FAQ said "approvable questions".** Now "four questions
   that pass the review checks", same core-bar meaning in parent words.

### Cold-read claims rejected on evidence (no churn)

- **Landing sells Plus while pricing can say not on sale.** The switch
  is deliberate (`plusOnSale`, STRIPE_SECRET_KEY; comment in
  `pricing-page.ts` lines 6 to 8) and live was re-checked 2026-12-13:
  revise.my.id/pricing renders the on-sale lead with no "not on sale
  yet" text. The landing targets that deployment. Fix 2 covers the
  other deployments' search surfaces.
- **Examiner headline misleads.** The H2 is a manner claim ("marked
  like an examiner") corrected in the same section's lede since round
  5 ("software on your device, not a human examiner") and by the
  ledger cross above it. Kept on the record as a recorded waiver, not
  by accident.
- **Universal "no question human-reviewed" vs welcome's flagship
  scope.** Flagships are 0 (flagship gate); reference tiers carry
  not-checked-by-a-teacher disclaimers in the app. The universal claim
  stands today; no surface contradicts it.
- **A fixed session-time figure for the landing page.** No honest
  single figure exists: the diagnostic states its own ranges in-app
  (Quick 5 to 10, Full 15 to 25 minutes, screenshot-proven) and Today
  sizes to the student's stated availability (round 5). Inventing a
  typical figure was rejected again.
- **Refund, support, account-ownership and deletion copy.** No verified
  source in the three files or checked code for refund terms; account
  deletion exists in code but its public completeness was not verified
  this round, so no public claim was added. Parent-as-cardholder is
  already handled by the Under 18 block. Recorded as needs-checking,
  not silently skipped.
- **Screenshot/second worked example, canonical, proof anchor:**
  rounds 1 to 5 records stand unchanged.
- **Minor app vocabulary left alone:** "Scaffolded" session pill and
  onboarding "AS units" are standard education terms for the student
  audience; screenshot-reviewed, recorded as a deliberate skip.

### Teardown re-score (step 13, Appendix C anchors, judgment only)

Before round 6 (round 5 tree): 18/20 stands minus copy (the FSRS leaks
and "approvable" sat under the marketing copy score) = 17/20. After:
18/20 again, different composition: copy back to 2 (public words and
the five app strings now plain), no other axis moved. The cold
reviewer's 12/20 used its own anchors (proof 1, value 1); recorded,
not averaged. No analytics baseline exists.

App first-run screens audited fresh this round (phone + desktop
screenshots, `round6-*` in artifacts/design-audit): onboarding first
screen and subjects (Continue pinned, no sideways scroll), Today
(accent rule present, "Why this?" present, unreviewed limits stated on
the card), quick check (time ranges and "Needs human review · practice
evidence only · Not yet checked" on the question), Study (18-minute
session with per-phase minutes; FSRS subtitle fixed and re-proven).

Unchecked: full `npm run verify` on the frozen round 6 tree (result
line in the checkpoint); a real screen reader; slow-network timing;
live second-account security probes; Settings export screen not
re-screenshotted after its hint wording (covered by deck-io tests);
anything live.

## Inspicado pass, 2026-12-15: one pattern adapted, three rejected on evidence

Brief: deeply review Revise against real examples on inspicado.com,
one by one, then implement what is well supported. Sections reviewed:
Apps (Education), Flows (Duolingo journeys), Sites (Education
category). Skipped: Screens (the same rails as Apps), UI Elements
(component library; Revise tokens settled in rounds 1 to 6), UGC (no
creator-ad loop in Revise; school audience), Explore (aggregation of
the above). Access limits: Inspicado pre-login previews only. App
pages show a top slice of screens and a login wall ("You're seeing a
preview"); Sites listing thumbnails were seen, individual site pages
were not opened. Nothing below claims more than was seen.

Examples inspected, one by one (direct observation unless noted):

1. **Duolingo app screens** (https://inspicado.com/apps/570060128/duolingo).
   Seen: splash with "Learn for free. Forever.", mascot onboarding
   screens ("Hi there! I'm Duo!", "Just 7 quick questions before we
   start your first lesson!"), one-choice picker screens with a top
   progress bar, back arrow and persistent selected highlight.
   Revise already matches much of this (segmented progress in
   Onboarding.tsx, final step previews 1-2-3, no account, quick check
   first). The gap: Revise never states the size of setup before the
   first tap.
2. **Duolingo flows list** (same link, Flows view). Named journeys
   with screen counts: Onboarding (20), Completing the first lesson
   (28), Choosing a learning goal (9), Subscribing to Super Duolingo
   (14), Add a widget (3). Revise's equivalents exist (onboarding,
   quick check, subscribing in Settings). The widget flow does not
   apply: Revise is a web PWA with no native widget surface.
3. **Quizlet app screens preview**
   (https://inspicado.com/apps/546473125/quizlet). Seen: splash, then
   account-first creation (date-of-birth wheels, email, password,
   Student/Teacher segmented toggle). Revise deliberately does the
   opposite (no account to start, quick check first); adapting this
   would undo a recorded strength. Rejected.
4. **Sites, Education category** (https://inspicado.com/sites?cat=Education).
   Seen as listing thumbnails: Duolingo careers (one-line mission
   headline, one call to action, video) and MasterClass (rows of
   instructor faces, headline, email capture). Revise's landing already
   runs the one-headline-one-action shape; faces and email capture were
   rejected (invented people and email gates break this project's
   honesty floor and no-account record).

Implemented (the one well-supported adaptation): onboarding first
screen now says, after the existing subhead, "Five short steps, with
no account needed. A quick check near the end shows where to start,
and you can skip it." (`src/components/Onboarding.tsx`.) Every clause
checked in code: PHASES holds five steps; onboarding completes locally
with no account; the quick-check step has a skip choice
(`quickCheckSkipped`). Proven by phone screenshot (line renders inside
the existing subhead, no sideways scroll) and pinned in
`tests/onboarding-first-screen.test.ts`. Duolingo's wording was not
copied; only the expectation-setting pattern was adapted.

Parked, with what would unblock: splitting onboarding step 1 into one
question per screen (Duolingo pattern) — unblocked by user testing or
funnel evidence, since the current grouped step with pinned Continue
already reaches the quick check fast and splitting adds three taps;
home-screen widget — no native surface in a web PWA; mascot guide —
recorded no-mascot position since round 1 stands.

Unchecked: full `npm run verify` on the frozen combined tree (result
line in the checkpoint); individual Sites example pages; any
Inspicado screen behind the login preview; real screen reader.

## 15 December 2026 | Custom study

A student cramming before a paper needs to practise selected cards, stop,
and finish without moving their due dates. Code evidence: the dialog had no
caller, the cram preset ignored its preview flag for due cards, and the tab
held the only copy of that flag. Review advertised new intervals even in
preview. No usage baseline or tracking. References:
[Anki](https://docs.ankiweb.net/filtered-decks.html) and
[RemNote](https://help.remnote.com/en/articles/6904503-practicing-specific-flashcards).

Study > More ways to study > Custom study. Keep the subject and topic
boundary, let presets replace the search, show the actual count and mode,
then start, reveal, repeat or advance and finish. Due cards normally
reschedule. Preview is optional for due cards and required for early cards.
Use the existing per-learner local checkpoint for queue and mode together.
Starting replaces the previous resume point. Completion clears it. No new
service, account, permission, cost, content operator or export surface.
Empty filters disable Start. Failed local writes offer retry. A lost queue
returns to Study. Pass if preview survives a reload without a grade write,
future interval or rescheduling claim, and regular grading still works.

## 17 December 2026 | Round 7: the Custom study flow, cold-read and fixed

The merged tree (f8458bc) had one surface no design round had read: the
Custom study flow (Study > More ways to study > Custom study, then
/review?mode=custom). Method: a scripted live walkthrough of the whole flow
(onboarding > dialog > preview session > grades > reload-resume > summary,
desktop 1440 and phone 390, zero console errors, no sideways scroll at 390;
screenshots and assertions in artifacts/design-audit/r7-*), then an
independent cold reviewer with its own anchors.

Cold reviewer: 10.5/20 (clarity 2, honesty 2, efficiency 2, error/empty 3,
phone 1.5). Every claim was checked against code or a live run before
acting; two of its top findings did not survive that check:

- REJECTED "summary always claims 100%": the reviewer read
  `total: reviewed` in buildPostSessionClosure as flattery after quitting
  early. But the summary renders only when the queue is exhausted
  (`if (!current)`), and "End session" is a plain link that leaves the
  checkpoint for resume; there is no UI path that ends early and shows a
  summary. The 5/5 100% in the screenshot was a genuinely completed
  5-card session.
- PARKED "cap 100, no all": raising the cap contradicts the recorded
  bounded-queue position (15 Dec review of Smart Revise: keep the end
  point; a limit, not an infinite queue). Unblocked only if that position
  changes.

CONFIRMED and fixed (local, uncommitted on main, nothing pushed):

1. Preview grades were silently dropped without saying so. In preview,
   grade() skips store.reviewCard for every card, including cards that
   WERE due (forced preview mixes them). Copy said grades "move on", never
   that nothing is saved. Fixed in the domain sentence
   (custom-study.ts describe: "Nothing is saved: grades only move you on,
   and all due dates stay the same.") and the review banner ("Nothing is
   saved: other grades only move you on, and due dates stay the same.").
   Pins updated in tests/study-tools.test.ts.
2. Phone: the decision sat below the fold. At 390x844 the live count and
   Start were unreachable without scrolling (measured screenshot). The
   status card, error and actions are now one sticky block
   (sticky bottom-3 z-20 bg-inherit), the onboarding Continue-bar pattern;
   re-screenshot shows the count + Start pinned while the spec scrolls.
3. Tag chips spoke internal jargon: seed / key-point / cloze /
   common-error. Display-only chipLabel map (From the bank / Key-point
   cards / Cloze cards / Common errors; other tags drop hyphens); the chip
   title keeps the raw tag:x syntax. tag:seed is labelled, not hidden:
   cards minted from notes or imports lack it, so it is informative in
   mixed decks (checked src/content/seed-cards.ts:66).
4. Presets had no applied state and no semantics. Active preset now gets
   aria-pressed plus the filled accent style. A plain utility class lost
   the cascade to .pill's unlayered background (computed style proved it),
   so le-studio.css gains .pill[aria-pressed="true"] with the tokens; no
   other component pairs .pill with aria-pressed (checked all 10).
5. "Starting replaces your saved resume point" was abstract. When a
   checkpoint exists the subtitle now names it ("Right now that is
   "Custom study" (not started)"), position shown as (N of M in) when
   progress exists. Replacement itself stays a recorded decision.

Parked, unchanged: time estimate in the dialog (no invented minutes;
round 5 position), "0 of 60 / 0%" duplication (cosmetic), OR-join
explanation beyond the chip title (behaviour pinned by tests as widening,
deliberate).

Evidence source for the feature area: Inspicado was consulted and is
unreachable (live 503 with a downtime notice on / and /apps, 17 Dec; the
Wayback Machine holds no usable captures). The 15 Dec Inspicado evidence
(Duolingo flows, Quizlet preview, Sites Education) stands as recorded.
Anki's Custom Study / filtered-decks doc was re-verified live today:
"convenient preset filters for common tasks" and "All of the searches
possible in the browser are also possible for filtered decks" back the
presets + filter design this flow already uses.

Verified before the full sweep: 55 targeted tests across custom-study
chips, study-tools, retrieval-activation, revision-checkpoint and
starred-cards; type-check and type-check:strict clean; lint:check clean
(after moving the walkthrough scripts out of the repo, where eslint rightly
flagged their require()); live walkthrough re-run green with the new copy,
active preset computed style rgb(19,19,22) on rgb(255,255,255), replaces
note rendering, zero console errors, no sideways scroll at 390.

Environment note, recorded because it shaped the round: this machine's
node_modules was found stripped a third time (pdf.worker.min.mjs, sharp's
binary + index.cjs, canvas's icudtl.dat missing; dev, build and install all
failed on it). Repaired with a clean npm ci. Two tracked files
(docs/revision-engine.md, public/icon.svg) had also been deleted in the
working tree after the 16 Dec push, which alone broke predev/postinstall/
prebuild (they copy revision-engine.md into public/docs). Restored both
from HEAD; the working tree was otherwise exactly origin/main.

Full verify result line: appended to revise-goal-checkpoint.md when the
frozen-tree sweep finishes.

## Round 8 (17 December 2026): the practice loop itself

Target: the one core surface no earlier round had cold-read - the review
session (confidence, reveal, grades, intervals, exam check, resume) and the
practice question flow with its marking feedback. Tree audited at 2a1eb83
(origin main, clean). Evidence: a scripted Playwright walkthrough of the
whole loop at 1440 and 390 (onboarding to summary, resume card, exam check,
marking feedback; zero console errors, no side scroll) plus a fresh cold
reviewer with its own anchors, which scored the loop 12/20 and listed seven
defects. Every claim was verified against the code before anything changed.

Verified true and fixed:
1. Exam-check panel repeated the question stem verbatim when the single
   part prompt equals the stem (review/page.tsx rendered stem unconditionally;
   QuestionRunner and ExamConditionMode already suppress this via
   stemRepeatsOnlyPart). Now suppressed there too; live check counts one
   occurrence where there were two.
2. The sticky feedback sheet rendered "0 of 3 marksExplain why: ..." as one
   run-on line: the mark line was an inline-flex paragraph, so the Explain-why
   link flowed beside it. Now a block flex line; live check measures the two
   stacked (y 685 vs 707).
3. The sticky sheet covered the last controls ("Flag this mark", "Evidence
   for each mark") at scroll bottom because the practice page container had no
   bottom clearance. Now pb-44 / lg:pb-28 (176px measured on the phone).
4. Card info showed Ease 2.47 / Recall now 0% (amber) beside "Never reviewed,
   so there is nothing to measure yet" - FSRS defaults read as an alarm.
   The stat tiles now wait for real history.
5. The score appeared four times at once (Latest attempt line, big 0/2,
   "Answer - 0/2", sheet "0 of 2 marks"). Removed the always-redundant
   Latest-attempt line (the sheet carries the mark; its pin updated) and the
   per-part score line for single-part questions (multi-part keeps labels).
6. The 1-5 confidence row had no direction. Ends now labelled Guess and
   Certain. Deliberately NOT claimed to tune scheduling: code verification
   showed confidence is logged in the review log but never reaches gradeCard,
   so any consequence copy would be false.
7. "space" / "enter" key hints rendered on phones. New .kbd-hint rule hides
   them under (pointer: coarse); verified display:none in a touch context.
   LessonMode has the same pattern and is parked as a follow-up.

Parked with reasons (not done in this round):
- Marking paraphrase gap (the cold reviewer's top find, correct): answering
  "The rms value is the peak value divided by root two." to a scheme point
  "I_rms = I0/sqrt2 for a sinusoid" scored 0/2 with "None of what you wrote
  matched". A correct restatement must not zero-mark in a marking tool.
  Fixing it means equivalence matching in the deterministic marker
  (src/domain/marking.ts and friends) - engine work with its own benchmark
  suite, not a design-round edit. Repro kept: r8-marking-feedback.png.
- Wiring confidence into scheduling (or stating its role honestly) - engine
  work; the row stays honestly unexplained until then.
- "practice, not proof" and the ledger labels (RECOVERED ON PRACTICE /
  PROVEN ON TRUSTED UNSEEN): deliberate product vocabulary with explanatory
  sub-lines and test pins; a copy pass could soften it, not this round.
- Interval hint differences across sessions (10d vs 8d vs 9d) the reviewer
  reported: rejected as unproven - previewIntervals is deterministic for a
  new card at fixed retention; the probes compared cards in different states.
- Topic truncation on the review header: by-design truncate.

Verified before the full sweep: 139 targeted tests across 13 files
(practice-session-reliability with its updated pin, card-question,
retrieval-activation, compliance, question-display, a11y,
marked-feedback-display and neighbours); type-check and type-check:strict
clean; lint:check clean; live re-check of all six UI fixes green with zero
console errors (r8-verify.json). Full verify result line appended to
revise-goal-checkpoint.md when the frozen-tree sweep finishes.

## Round 9 (17 December 2026): the three round-8 parked items, delivered

Round 8 parked three pieces of engine work with reasons; round 9 (commit
d35e0ff, 18 files, +317/-34) delivered all three on the same tree.

1. Confidence tunes scheduling honestly. The 1-5 slider now reaches the
   scheduler: low confidence (1-2) steps a passing grade down once; failures
   and confidence 3+ are untouched, and self-reported confidence never
   lengthens an interval. The applied grade is what the card's CRDT log
   records, so replay needs no knowledge of the rule. Grade-button previews
   fold the declared confidence in (effectiveGrade) and the slider caption
   states its consequence. replayStabilityBefore folds each log row's
   confidence, keeping FSRS calibration consistent with the applied history.
   Pinned by the new tests/confidence-scheduling.test.ts (+148 lines).
2. The marker reads reworded answers - round 8's top parked find, where a
   correct restatement of "I_rms = I0/sqrt2" zero-marked. The deterministic
   marker gained phrase equivalence for verbal rms/Vrms equations, subscript
   lexing for _letters, and trailing-prose stripping on scheme points
   (parsePointMember); corpus accuracy pins updated to measured values.
   Pinned by the marking-paraphrases suite and its new shared fixture.
3. Lesson mode key hints hide on touch (.kbd-hint under pointer: coarse),
   the same rule round 8 gave the practice loop.

MarksLedger and RecoverySummary copy aligned with the teacher-reviewed /
unaided vocabulary.

Full verify on the frozen tree d35e0ff: PASSED, exit 0, 17 Dec 21:11-21:29
UTC (staged run; artifacts/verify-round9-run3/): lint, site:ai-files check,
type-check and type-check:strict, curriculum validate + freshness, content,
docs integrity, WJEC authoring/trust/supply/review gates, 4,553 tests passed
(483 files, 29 skipped, no flake, first attempt, 14.8 min), production build
clean, perf budget passed (route / 2,341,339 raw / 677,988 gzip). Three
earlier runs were false alarms: an all-green suite undone by one vitest
worker RPC timeout (onTaskUpdate), a PATH-broken relaunch (127), and a
silent mid-suite death under an unmanaged detached launch.

## 17 December 2026 | Round 10: the marker reads demonstrated working
- Standing brief (Henry, 17 Dec, pasted-text.txt): continuous product review and improvement in rounds, each building on the last; consult inspicado.com in UI-research rounds; record everything. Boundary now includes NO deploy, publish, merge or push without Henry's word. Round 10 therefore stays on branch r10-fixes (9ef0d69, rebased on origin main db14d6d); nothing merged or pushed. Working backlog: BACKLOG.md in the agent workspace.
- Henry's thread: "Fix more while you wait." Area chosen: the human-labelled marking corpus (12 rows, 8/12 exact, per-part MAE 0.375). Three fixes, all evidence-backed:
- 1) Prose-prefixed answer equations ("I used n = c × V" against "Uses n=cV with correct units") scored nothing because the answer-side equation parser choked on the lead-in. parseAnswerMember (marking-formula.ts) retries after stripping a plain-word prefix; word-shaped only (digits/operators break it), and spurious intermediate parses are harmless because equation matching requires exact variable-set equality. Applied to the evidence AND contradiction readers for symmetry. Corpus row chemistry-method-only now exact (1/2, as the human examiner gave).
- 2) Working-step reader (new src/domain/marking-working.ts): scheme points that name a process ("Expands the brackets", "Collects like terms") are credited when the script demonstrably shows the step. Expansion: the question's OWN brackets (model answer, else prompt) multiplied out with the raw term magnitudes right; sign slips forgiven anywhere (method-mark semantics); wrong brackets or dropped cross-terms earn nothing. Collection: an unmerged line followed by a collected line that parses to the SAME polynomial; wrong merges ("3x + 2x = x") denied. A bracket line never seeds the collect scan. The reader only ever ADDS evidence and is exempt from the discriminative-token guard, whose keyword check cannot see pure mathematics. Corpus: algebra-full-working now 3/3; algebra-sign-error-mid-working now exactly 1 (expand yes, collect no), matching the human examiner.
- 3) Answer-gap display edge: a part with a credited point that rounds to zero marks read "None of what you wrote matched" (off-target). detectAnswerGap now routes credited-but-zero-marks to partial; wording adjusted to "the rest of the marks".
- Kept deliberately: algebra-restated-question "(x+2)(x-3)" still 1 vs human 0 (documented rubric generosity; owner decision logged in BACKLOG.md).
- Pins updated to measured values: corpus exact 11/12, per-part MAE 1/12, marker-disagreement 1/18 + agreement 11/12; remediation integration pin updated to 1 for the sign-slip script (the human examiner's mark; probed before editing: planRemediation still routes at 1/3 with the step diagnosis quoting the failing line).
- Verify on the frozen branch HEAD 9ef0d69 (staged): gates PASS (run2, 22:48Z), 4,563 tests passed (484 files, 29 skipped, attempt 1, ~15.5 min, run2), production build PASS and perf budget PASS (run3, 23:10Z; route / initial assets within budget). run2's build had failed only on the node_modules junction: Turbopack's hermetic workspace root refuses node_modules resolving outside the worktree, so the junction was replaced with a real npm ci install. run1 had found two real items: the stale remediation pin (fixed above) and the worktree's missing gitignored public/domain-worker.js (generated by the repo's own postinstall; environmental). Logs: revise/artifacts/verify-round10-run1..3.
- Nothing pushed, merged or deployed; the branch stays local until Henry approves.

## Round 12 (18 December 2026): the first screens torn down at the skill's own widths

The loop brief's candidate 3 was the onboarding/empty-state sweep. Round 12
(commit c035283, 4 files, +33/-5) ran the full teardown on the app's first
screens at 390/360/1440 plus dark, using Playwright full-page captures
(revise/artifacts/design-r12/, 9 baseline shots + 4 after shots), every
screenshot claim checked against code before acting.

Idea sentences. Onboarding step 1: "the register before an exam" - it asks
only what an examiner would ask (year, school, board) and says what each
answer buys; the thing a student describes is that Wales gets WJEC
preselected before they pick it. Today: "an examiner's mark sheet" - it names
the exact marks lost and what will prove recovery; the line a student
describes is "4 marks you lost are still open." Both survive the swap test
(a competitor cannot show marks-lost or board preselect); the one element
that swaps cleanly, the "Good morning" greeting, is kept deliberately and
recorded as a waived reflex (one warmth line; the screen does not depend on
it).

Baseline scores (Appendix C): onboarding step 1 15/20, Today empty 17/20,
Today mission 16/20. The named gaps, all code-verified first:

1. The disabled primary button rendered at 0.4 opacity (le-studio.css
   .btn:disabled) and onboarding's sticky footer floats over scrolling
   content, so at 360/390 the disabled Continue was a translucent ghost with
   the board cards' text bleeding through it. Fixed in globals.css (token
   only: solid accent-soft surface, ink-3 text, no shadow) and the footer now
   docks on a solid bar - the same grammar the diagnostic's sticky footer
   already uses (QuickDiagnostic.tsx). No rebrand of the shared token file.
2. Every board card subtitle said "United Kingdom" (constant metadata; the
   registry carries only id/name/country, and Wales users never see the grid
   because WJEC is preselected). Dropped; cards keep monogram + name.
3. The Today lead card repeated its own title's topic in the subline
   ("Recover 4 marks in Biological molecules" / "Biology · Biological
   molecules") - the engine's titles always name the topic or the subject
   (verified across revision-engine.ts), so the subline now renders only
   what the title has not already said.
4. The "Then:" line was a third always-visible prose line and leaked engine
   labels into the page ("Then: repair: causes not yet classified later
   today." - the mission stage title carries its own colon). The after-string
   now lives where it belongs, as the first row of the "What comes after"
   queue.

After: 17/20, 18/20, 18/20. Squint: one blue-edged ledger card dominates
both screens; everything else quiet. Dark mode checked at 390 - tokens flip
cleanly, no fix needed. No new signature move by design (step 5 discipline):
the marks-ledger voice with the --speak border echo already exists; two
candidates considered and cut on the record - (a) promoting the
evidence-strength line to a chip on every card (a second accent system
competing with the echo), (b) surfacing "What will prove it worked" on the
card face (duplicates the Why this? disclosure).

Pinned copy respected: the page.tsx "Then:" prohibition holds (the string
lived in BestNextStep.tsx); no test or e2e pinned the removed subtitle, the
subline format, or the Then line's position; 67 targeted tests across 7
suites green before the staged verify.

Full verify on the frozen tree c035283: PASSED, exit 0, 18 Dec 10:13-10:33
UTC (staged run, first attempt; artifacts/verify-round12-run1/): lint,
site:ai-files check, type-check and type-check:strict, curriculum validate +
freshness, content, docs integrity, WJEC authoring/trust/supply/review gates,
4,553 tests passed (483 files passed, 1 skipped; 29 tests skipped; no flake,
16.9 min), production build clean, perf budget passed (route /
2,341,305 raw / 678,030 gzip, -34 bytes vs round 9).
Nothing merged or pushed; round 12 stays on r12-design under the
continuous-review brief.

## Round 13 (18 December 2026): the screens round 12 left uncovered

Round 13 (commit f9a2ab0, 3 files + 1 new test, +83/-1) tore down /pricing,
the 404, the profile-opening wait, and the review and practice session
screens at 390/1440 plus dark (revise/artifacts/design-r13/, 12 captures),
same discipline as round 12: every claim checked against code first.

Scores (Appendix C): /pricing 19/20 (no fix; its Georgia serif headline is a
recorded choice from the landing pass, not a leftover - design doc lines 62,
157-161; the "What Plus does not change" block even carries the ledger
echo), review session clean (topic truncation stays parked by design), 404
~7/20 before, splash a bare text wait before.

Fixed two leftovers:
1. The 404 was Next.js's framework default rendered inside the app chrome -
   "404 | This page could not be found." with no voice, no way back in the
   page, and the "did I lose my work?" objection unanswered. New
   src/app/not-found.tsx: the mark, "Page not found", "This link does not go
   anywhere in Revise. Your revision is still on this device; nothing was
   lost.", and one Back to Today action. It renders inside AppShell's main
   landmark (no nested main), and the copy makes only claims the local-first
   store can keep. After: ~17/20, verified live by capture.
2. The profile-opening wait (src/state/account.tsx) was a bare text div on
   every launch. It now carries the mark, the wordmark and the same honest
   line in the app's tokens; the wording is unchanged (the reviewer-portal
   e2e asserts its absence on portal paths). Live visual unchecked: the
   window is too short to capture even at 20x CPU throttle (two attempts);
   the markup is pinned by the new tests/not-found-splash.test.ts instead.

Parked on record, not fixed: the practice page's QuickSessionPicker (six
duration rows) sits above the question, so the first 390 viewport shows no
question content. Reasons: the picker was deliberately redesigned once
already (component comment), e2e/quick-session.spec.ts clicks its rows
directly, and there is no funnel evidence on practice-entry intent.
Promotion trigger: funnel data on /practice entry bounce, or the owner's
call.

Environment lesson recorded: after any production build in the same
checkout, the dev server must be restarted with .next cleared - the round-12
verify build contaminated dev mode and made onboarding clicks land on inert
markup, which looked like an app regression but was stale artifacts.

Pins: tests/not-found-splash.test.ts (new) guards both fixes; the lint gate
is --max-warnings 0, so both img uses carry the same eslint-disable reason
AppShell uses. Repo-wide lint:check, site:ai-files, both type-checks and 17
targeted tests green before the staged verify.

Full verify on the frozen tree f9a2ab0: PASSED, exit 0, 18 Dec 11:07-11:27
UTC (staged run, first attempt; artifacts/verify-round13-run1/): lint,
site:ai-files check, type-check and type-check:strict, curriculum validate +
freshness, content, docs integrity, WJEC authoring/trust/supply/review gates,
4,557 tests passed (484 files passed, 1 skipped; 29 tests skipped; no flake,
16.2 min), production build clean, perf budget passed (route /
2,341,621 raw / 678,079 gzip, +316 bytes vs round 12).
Nothing merged or pushed; round 13 stays on r13-design under the
continuous-review brief.

## Round 14 (18 December 2026): the last five hub screens - a no-fix round, on evidence

Round 14 tore down the five primary-nav hubs round 13 left: Learn (/lesson),
Progress (/readiness), Library (/library), Schedule (/schedule) and Settings
(/settings), at 390/1440 plus dark (revise/artifacts/design-r14/, 12
captures). inspicado.com was checked first per the brief: still 503 (seventh
check, 18 Dec); fallbacks used and the restriction recorded.

Outcome: NO CODE CHANGES. Every candidate finding was falsified against code
or the live DOM before any edit, which is the round's real result:

1. Blank topic rows in the Library capture - falsified: .cv-list uses
   content-visibility:auto (le-studio.css:364, a deliberate battery
   optimisation); off-screen rows render empty only in full-page captures.
   The 1440 capture shows every row rendered.
2. "Duplicate" subjects in Settings - falsified by DOM dump: each row is a
   distinct board + level + spec code (WJEC A00-A60 vs AQA 7402 vs Edexcel
   9MA0 ...), grouped Spec-checked / Reference, with Add/Taking toggles; the
   student's AQA Biology correctly shows Taking with grade pills.
3. "Wrong" weekly hours in Settings - falsified by DOM dump: seven per-day
   sliders (90+60+60+60+60+45+120 = 495 min) correctly total the displayed
   "8 hours a week".
4. Odd card-form copy ("Left-trim between 5 works") - misread at capture
   scale; the source string is "A question, not a heading. LaTeX between $
   works."

Scores (Appendix C): /readiness 19/20 (every empty state names what would
fill it and why - the ledger voice at its best), /library 18/20, /settings
18/20 (dark pass clean; destructive actions carry danger styling; arithmetic
verified), /lesson 18/20 (the long topic index is the product promise "every
topic in the specification", with search and a knowledge-map alternative),
/schedule 17/20 (countdown, 7-day plan, topic plan; the tall capture limited
small-text reading, so small copy on that page is marked partially checked).

Observed and kept on record: the per-row "Not checked" pill repeats the
tier notice down the Library list (honest per-row status, not spam); the
Readiness "what should I work on next" card routes through a "Go to Today"
button (honest routing, label kept).

Method lesson recorded: tall 390px full-page captures are unreliable for
small text - four candidate findings this round were screenshot misreadings,
and DOM dumps settled each one. Screenshots claim layout; the DOM claims
content.

No verify was needed (no code changed). docs:integrity, site:ai-files and
lint:check were re-run after this section was appended and pass. Nothing
merged or pushed; the records commit stays on r14-design under the
continuous-review brief.

## Round 15 (18 December 2026): the lesson player puts the task first

Round 15 (code commit d808647, 6 files, +117/-56) tore down the lesson
roadmap, taught and outline checkpoints, and the completion summary at
390/1440 plus dark. Baseline and after captures carry DOM readbacks in
revise/artifacts/design-r15/ (unprefixed and after- filenames). The work ran
solo under skill revision 35's app-screen route, with the step 13 teardown
and step 15 Always/App checks. inspicado.com returned 503 again (eighth
check, 18 Dec 12:18 UTC); the existing mark-scheme, examiner-report and
revision-timetable references were reused and no inaccessible material is
claimed.

Idea sentence: Revise's lesson player feels like an examiner's mark scheme
because every checkpoint names its spec point, what is not yet
teacher-reviewed, and the next mark-earning action; the thing a student
describes is "finish the checkpoint, then try the question". The signature
remains the marks-ledger voice, honest status pills and blue edge. No new
signature, tokens, fonts, colours, libraries or content claims were added.

Baseline findings, each proven by a capture and DOM geometry before editing:

1. A deep-linked lesson still rendered the roadmap header and subject
   picker. Its step heading sat at y=962 in an 844px phone viewport, and
   only the subject buttons and Exit were visible.
2. Step transitions kept scrollY at 255, 255 and 408. Finish opened the
   summary at scrollY 577 with its heading and main action off screen.
3. The roadmap's resume action was below the first phone viewport, and every
   future node said "Next" (the mid-list capture shows nodes 20 and 21 both
   saying it).
4. The taught first step repeated the same lesson title in its header and
   step panel.
5. The summary put the recap before the exam-question action and added a
   generic "Flawless" pill.

Fixes, all inside src/app/lesson/page.tsx and src/components/LessonMode.tsx:

- LessonMode now stays mounted while the roadmap chrome is hidden during a
  lesson or summary. An early-return version remounted it and reset
  roadmap-started lessons; the browser journeys caught that regression and
  the mounted/hidden-chrome implementation replaced it.
- Active step and summary changes return to scroll zero and focus the new
  H2/H3 with preventScroll. Answer reveals do not move focus. Exit returns
  to scroll zero and focuses the roadmap H1.
- A step title is not repeated when it equals the lesson title; focus falls
  back to the lesson H2.
- The roadmap resume button moved before the progress panel in DOM order,
  so visual and keyboard order agree. Future nodes say "Later"; only the
  current node says "Start".
- The summary's exam-question handoff moved directly below the result,
  before objectives, misses and recap. The redundant "Flawless" pill was
  removed.

Scores (Appendix C checklist judgment, not conversion or measured lift):

| Surface | Before | After | Evidence that remains honest |
|---|---|---|---|
| Roadmap at 390px | 14/20 | 17/20 | Resume is visible at y=427 and future labels are truthful; the 108-lesson document and below-card detail still keep friction/phone at 1. |
| Taught first step at 390px | 12/20 | 17/20 | The authored idea is on the first screen and height fell 2172 -> 1766px; answers still follow teaching, and the dense criteria/title ellipsis remain. |
| Summary opening at 390px | 13/20 | 18/20 | Scroll is 0 and the handoff sits at y=334..531 with its button clear of the nav; the trophy and generated title ellipsis remain. |

The outline checkpoint benefits from the same chrome fix: "Show the key
points" is visible at y=550 in the first 390x844 screen. True dark captures
were looked at after using the app's theme shortcut; an earlier localStorage
only attempt was invalid because the stored app preference overrode it. No
capture recorded sideways scroll.

Kept deliberately: the completion trophy and real streak (one warmth icon
and real return data, not a second signature), and the shared 2px focus ring
on initial programmatic heading focus (an accessibility feature). Parked
with promotion triggers in BACKLOG.md: compaction/virtualisation of the
108-lesson roadmap, and removing generated title ellipses. Neither has new
usage evidence or Henry's call.

Targeted verification: lint:check, type-check and type-check:strict clean;
36 tests across 6 lesson suites green; the roadmap, relearn and taught
Playwright journeys green. The taught journey also passed with
reducedMotion=reduce, and relearn passed the new Exit scrollY=0/H1-focus
assertions.

Full verify on frozen d808647: PASSED, exit 0, 18 Dec 12:59-13:55 UTC
(revise/artifacts/verify-round15-run1/). Gates passed at 13:05. Test attempt
1 finished all 4,557 tests green but hit the documented Vitest worker RPC
timeout and exited 1 at 13:27; the flake-only retry passed at 13:51 (484
files passed, 1 skipped; 4,557 tests passed, 29 skipped). Production build
passed at 13:55, and perf passed at 13:55 with route / unchanged at
2,341,621 raw / 678,079 gzip from round 13.

Unchecked: real screen reader, slow-network timing, physical-device motion
and haptics, full-motion video review, missed-answer summary visual and
exhaustive loading/error/no-script walks, independent blind/cold review, CI
on origin, staging/production and live security probes. A fresh verify of
the later docs-only records commit is not claimed. Nothing merged or pushed;
rounds 10-15 and round 11's 905-byte budget decision still await Henry.

## Round 16 (18 December 2026): exhaustive skill pass - honest states, keyboard, touch and install

Round 16 ran revision 35 across every section and the remaining Revise surfaces,
on `r16-deep` stacked on round 15's records (`28dd387`). Nine focused commits
(`cdff475`, `472bba2`, `6366862`, `f601615`, `b0d329a`, `ee1dcdd`, `54b2d63`,
`f26eb37`, `116a551`) sit below this records commit. Nothing merged, pushed,
deployed or published; rounds 10-16 and round 11's separate 905-byte budget
decision still await Henry.

Method: every candidate was checked against source, the live DOM or a measured
browser journey before editing. Screenshot-only suspicions were not treated as
facts. The single read-only helper was denied repository access before reading
anything, returned no findings and was not retried or routed around; the lead
completed the audit solo. Inspicado's ninth check returned HTTP 503 with
`Retry-After: 300` at 14:05 UTC, so no inaccessible competitor material is
claimed. Official documentation and app-store fallbacks remain the references.

Idea sentence: Revise feels like an examiner's mark scheme because every state
tells the truth and every action can be reached by finger or keyboard; the line
a student should be able to repeat is "it does not say On when the browser said
no". The existing marks-ledger voice, honest status labels and blue edge remain
the signature. No new theme, font, colour system, mascot or signature move was
added.

### Fixes and the evidence that justified them

1. **Shared deck import recovery (`cdff475`).** Two synchronous presses
   reproduced two writes of one ID and two visible copies through client-side
   navigation. A duplicate-press guard now prevents the second write. Successful
   saves render their success state before the empty state instead of clearing
   the fragment and then saying "Nothing to import"; failures have a visible
   error/retry path; Review and Library links go to distinct destinations;
   singular copy and all-invalid links are handled. Five deck-sharing browser
   tests pass. Hostile rich text produced no script execution or remote request
   and CSP blocked image/audio, so `RichText` was deliberately not changed on
   that evidence.
2. **Tutor opening and prompt semantics (`472bba2`, `54b2d63`).** The automatic
   opening reply formerly moved the page to `scrollY 211`; it now stays at zero
   while student-initiated activity still scrolls to the reply. The quick-prompt
   container also gained a real `group` role for its accessible name. The
   combined tutor journey passes.
3. **Cross-site AI requests (`6366862`).** `/api/ai` now rejects an explicit
   cross-site request before auth, quota or dispatch. The mocked model returned
   500 before the guard and 403 afterward. Original no-Origin behaviour and 75
   related API/billing tests pass. This is defence-in-depth evidence, not a
   claim of a working browser exploit or a live penetration test.
4. **Phone touch targets (`f601615`).** A phone-only shared rule gives otherwise
   undersized controls a 44px minimum, while reviewed explicitly small controls
   received `max-sm:min-h-11` and larger explicit targets were preserved.
   Standalone links outside paragraphs became inline-flex with a 44px minimum;
   sentence-inline links keep the recorded exception. The static renderer
   received its equivalent rule. Settings target-grade rows wrap on phones,
   fixing a measured 403px document at a 390px viewport without shrinking
   targets. `e2e/touch-targets.spec.ts` passed all 24 routes twice in 4.0
   minutes, checking target size and no page-level sideways scroll. Desktop spot
   checks were unchanged for papers, study, tutor, twin and WJEC; Settings had
   no older desktop capture, so a complete desktop before/after set is not
   claimed.
5. **Install metadata and real icons (`b0d329a`).** The manifest description had
   drifted to an undefined "evidence-based" claim; it now equals
   `SITE.shortDescription` and has a drift test. Playwright rendered standard
   192/512, maskable 512 and Apple 180 PNGs from the existing SVG masters.
   Layout, manifest, offline precache and PNG dimension tests were updated.
   `/logo.svg` remains referenced by JSON-LD and not-found/splash, so it is
   precached too. Tests failed first on the old description and missing PNGs,
   then passed; live HTML shows the SVG, 192, 512 and Apple 180 links, and every
   new asset returns `image/png`.
6. **Keyboard and contrast accessibility (`54b2d63`).** A local axe-core 4.13.0
   audit at 390px with reduced motion covered 25 routes against WCAG A/AA tags.
   It found a keyboard-inaccessible horizontal region on Trusted coverage and
   two Schedule labels at 4.41:1 on accent-soft, below AA. The table region is
   now labelled and focusable, and ArrowRight scrolls it in the browser test.
   The two labels use the existing darker secondary-ink token; the
   computed-contrast regression passes. Tutor's generic quick-prompt div also
   gained its group role. The final axe rerun on those three routes reports zero
   violations and zero incomplete checks. Other initial incompletes were
   decorative arrows or obscured/short table cells, not proven failures; this is
   not a whole-product WCAG certification. Axe remains a transitive local audit
   tool, not a new declared dependency or permanent gate.
7. **Notification permission honesty (`f26eb37`).** Settings formerly stored
   `examNotifications: true` before the permission result was known, and a saved
   opt-in survived permission withdrawal. A pure resolver now enables the switch
   only for an actual granted result; denied, dismissed, failed and unsupported
   requests stay off with a message that the independent Today banner still
   works. Settings clears a stale saved opt-in without prompting on page load.
   Unit tests cover granted, already-granted, denied, unsupported, dismissed and
   failed requests. Both browser tests pass, including reload after permission
   withdrawal.
8. **Outward pricing language (`116a551`).** `SITE.aiSummary` called the whole
   app free and `llms.txt` said "Revise is free and needs no account" while Plus
   is paid. They now say free tier, no account to start, and Plus as the paid
   tier for cloud AI. The static derived files were regenerated and their drift
   test and freshness check pass. No sale-status or conversion claim was added.
9. **Deep-link test correction (`ee1dcdd`).** The learner-diagram journey still
   clicked "More ways to study" after opening a topic URL, although that URL
   intentionally opens the picker itself. The test now asserts the expanded
   picker and passes; no product behaviour was changed for this finding.

### Specialist checks completed locally

- Targeted static checks: lint, both type-checks and generated AI-file freshness
  passed. One targeted unit run passed 202 tests across 12 related files; a later
  six-file run passed 82 tests. These runs overlap and are not added together as
  unique tests.
- Browser checks: the corrected diagram and 24-route touch run passed; six
  accessibility/schedule/tutor tests passed; the three moved keyboard/
  notification tests passed again from their final filenames; all four
  production offline journeys passed, including a real offline reload, skip link
  and search overlay.
- Production headers on the local production build: HSTS, nonce CSP without
  development `unsafe-eval`, frame/sniff/referrer/permissions policies, no-store
  APIs, static-file CSP and service-worker scope were read and matched the
  configuration. This is not a live-host header probe.
- Technical SEO: all 25 sitemap URLs returned 200, with a matching self-canonical
  and no `noindex`. Robots, AI files, markdown content type and new icon
  responses were also read locally.
- Slow network at 390px, approximately 64 KB/s down and 300ms latency: five
  client transitions kept nonblank main content, with 0ms longest measured blank
  interval (study 1165ms, tutor 653ms, lesson 1055ms, library 961ms, practice
  859ms). A separate fresh load had an 801ms initial document wait, first text
  "Revise Opening your revision profile…" at 936ms, "Loading your revision data…"
  next, and onboarding at 11.75s. The loading copy was real, so it was left
  unchanged. These are local emulation results, not physical-phone timings.
- Release/handover reading: verify and pre-release workflows, operations runbook,
  service-worker cache rules, font OFL/update README, brand SVG masters and Le
  Studio tokens were inspected. Inter's licence and update instructions exist.
  No independent blind brand review, separate logo licence or explicit
  clearspace/use sheet was found; none is invented here.

### Frozen verification, including the runner caveat

All gates passed on frozen `116a551`. The production build passed, and the
performance budget passed with route `/` at **2,342,072 bytes raw / 678,248 gzip**
(22 files), 2,928 bytes under the 2,345,000 raw limit. Initial route assets were
555,782 raw / 170,920 gzip. Evidence is in `revise/artifacts/verify-r16/`.

**No single clean monolithic `npm run verify` exit is claimed.** The first full
run passed the gates, then reported 480 test files passed / 4 failed / 1 skipped
and 4,540 tests passed / 6 failed / 49 skipped, plus four worker RPC errors. The
failures were explicit timeouts or the documented wall-clock marking benchmark
while other agents saturated the machine (100% CPU, queues of 112-150).

A complete fresh-process eight-shard run then executed every one of the 485 test
files exactly once, with the original config, assertions and timeouts. Its file
summaries totalled **483 passed / 1 failed / 1 skipped**, and its test summaries
totalled **4,565 passed / 1 failed / 29 skipped** out of 4,595. Two shards also
exited 1 for worker RPC errors even though every test in them passed. The one
failed test was the cold import-graph check's explicit 60-second timeout. That
test passed in the focused rerun; the other three import-graph tests passed in a
fresh runner; and a direct esbuild diagnostic asserted all four graph rules
without the runner abort: 24 route entries, no static bank chain, only the
authorised loader, and no offenders (`artifacts/design-r16/shell-boundary-direct.log`).
Shard 03 also reran cleanly (59 files, 545 tests). Later retries produced
different timeouts in files that had already passed and were stopped rather than
hidden or retried forever. No test, timeout, gate or budget was changed.

Thus every non-skipped assertion has a passing result across the complete shard
run and isolated runs, but this is **staged evidence with a documented runner
caveat, not a clean full-suite exit**. A quiet-machine monolithic rerun remains
open. The 29 skipped tests are the repository's environment-gated skips, not
failures; they are not evidence about staging or the runtime review log.

### Unchecked and owner-blocked, explicitly

Real screen reader, physical devices, full-motion video and haptics, independent
blind/cold review, CI on origin, live staging/RLS (the runbook records missing
staging secrets), live-host headers and security probes, store console, beta
rollout, production rollback and submission remain unrun or blocked. `ai.txt`
still names `/welcome` as contact although no real support/contact, privacy or
terms destination was found; Henry must supply the real destination and approve
the wording. Dependency findings and any major Vitest/tinypool work need Henry's
approval; no dependency changed. Non-AI rate limits are in-memory per instance;
only AI has the shared production limiter. Authenticated reviewer queue/pair and
teacher-class states were not visually proven without an authorised account or
fixture. Onboarding has no real analytics baseline, so no conversion-lift claim
is made. A fresh verify of this later docs-only records commit is not claimed.
Round 11's budget and every merge/push remain Henry's decisions.

## Round 17 (18 December 2026): honest past-paper failure recovery

The routine pinned skill revision 34, but the installed, enabled skill is
revision 35. Both were read; the current installed revision was used. This was
a small app-screen fix, so the swarm, new-direction, paywall, SEO, store and
motion-library routes were deliberately skipped. No theme, signature move or
storage/AI behaviour changed.

**Evidence and idea.** `UploadPaper` in `src/app/papers/page.tsx` catches an
exception around extraction and saving. Its old message said "the paper is
still saved as text", but an exception can happen before `saveExtracted` runs.
The idea sentence stays the existing one: Revise feels like an examiner's mark
scheme because it tells the truth about what happened. The user benefit is a
learner who can retry without believing an unsaved upload exists or accidentally
saving it twice.

**Change.** The catch now says that extraction could not be completed, the
pasted text is still in the form, and the learner should check **Your papers**
before retrying so it is not saved twice. The existing status paragraph is now
`role="status"` with `aria-live="polite"` and `aria-atomic="true"`. No extraction,
quality-gate, IndexedDB or network code changed. The existing mobile UI suite
gains a source contract, and new `e2e/paper-upload-error.spec.ts` injects a
UUID failure before `saveExtracted` to exercise the real rendered catch path.

**Research actually inspected.** Inspicado's tenth check at 22:06 UTC returned
HTTP 503, so no Inspicado product screen is claimed. Public official material
read at about 22:09 UTC:

- [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/):
  hints, typed/handwritten submission, feedback and an improve-answer step.
  Public page only; no logged-in marking flow or vendor accuracy claim verified.
- [Anki filtered decks](https://docs.ankiweb.net/filtered-decks.html), resolved
  to `https://docs.ankiweb.net/manual/filtered-decks`: filtered/custom study,
  previewing, cramming and failed-card review.
- [Quizlet flashcards help](https://help.quizlet.com/hc/en-ca/articles/360030988091-Studying-with-Flashcards):
  flipping, arrow navigation and Still learning/Know sorting. Help only.
- [Knowt Practice Test help](https://help.knowt.com/en/articles/10714642-how-do-i-use-practice-test-mode):
  options, feedback, retaking missed questions and previous-session history.
  Help only; no account flow exercised.

These references support the existing feedback/retry patterns; no new
competitor mechanic, wording, branding or assets were copied. The broader
existing review remains `Revise-competitor-review.md`; coverage is not claimed
to be exhaustive.

**Verification.** Final focused Vitest: 6/6 in `mobile-exam-ui.test.ts`; related
AI-egress, paper-topic-mapping and official-papers suites: 36/36. Both
`type-check` and `type-check:strict` pass. ESLint on the three changed code/test
files passes with the repository as working directory. Chromium fault-injection
passed on desktop and again in the final 390x844 phone run: the new status is
visible, the draft value is unchanged, Extract is enabled, no paper is saved,
and body `scrollWidth` is 390. The successful phone image was inspected; the
desktop failure capture was also inspected. The first browser attempt failed
only because the exact wrapping-label locator stopped matching after the
textarea gained a value; the stable placeholder locator fixed the test, not the
product.

**Not confirmed.** Full `npm run verify`, production build and performance
budget were not run. Final full-repo `lint:check` attempts timed out on the
loaded machine; an earlier full lint passed before the new e2e file was added,
but that is not claimed as a final-tree pass. Real screen reader, physical
device, blind review, CI, staging and live security checks remain unchecked.
No Notion write, commit, push, merge, deploy or publish was made. Files changed:
`src/app/papers/page.tsx`, `tests/mobile-exam-ui.test.ts`,
`e2e/paper-upload-error.spec.ts`, this design log and `BACKLOG.md`. Next parked
item: a quiet-machine full verify and Henry's existing integration decisions.

## Round 18 (18 December 2026): saved paper originals stay reachable

**Done.** One small local improvement is implemented on top of round 17's
uncommitted work. Focused checks pass; final production verification is not
confirmed.

**Scope, idea and design check.** The routine requested skill revision 34;
`read_agent` shows revision 35 installed. Revision 34 was read and its small-fix
route used: steps 1, 3 and 7, the relevant step 6 state and form guidance, and
the step 15 checks touching this change. The idea sentence is: "This paper list
feels like an examiner's source folder because the learner can reopen the exact
uploaded words beside the extracted questions, and the useful moment is checking
or copying the original rather than trusting a vague saved message." No new
signature move, theme, font, accent, radius or motion was added. The closest
default is the existing dense dashboard list; only a native disclosure was
extended. The disclosure mechanics would swap to another revision app, but the
content and recovery job are this learner's own Revise paper. This is a usability
fix, not a new brand idea. Self-review only; no blind review.

**Evidence.** `Paper.sourceText` and `markSchemeText` were written by
`UploadPaper`, but a repository-wide search found no interface that read them.
Questionless rows had no re-extraction action and their paper actions were
disabled. The no-provider message nevertheless said the saved paper could be
extracted later, while successful extraction cleared the form and asked the
learner to compare against an original that was no longer visible. The smallest
safe fix was to expose the existing local text, not to change saving or add a new
AI path.

**Research actually inspected.** Inspicado's eleventh check at about 23:00 UTC
returned HTTP 503, so no Inspicado product screen is claimed. Public official
pages read in this round:

- [Quizlet document scanning](https://help.quizlet.com/hc/en-us/articles/360030936511-Creating-a-set-by-scanning-a-document):
  platform, subscription and age-consent limits; website import remains available.
- [Quizlet importing content](https://help.quizlet.com/hc/en-us/articles/360029977151-Creating-sets-by-importing-content):
  structured rows and an explicit save/publish step.
- [Plumi](https://tryplumi.app/): source mark schemes beside feedback and an
  explicit warning that AI marking can make mistakes.
- [cookie](https://cookie.education/): PDFs become a question list, sample output
  can be checked before saving, and original notes remain available.
- [AI Marking](https://aimarking.ai/): paper and mark-scheme upload plus visible
  marking states. Vendor accuracy and privacy claims were not verified.
- [MarkMe](https://markme.com/): provisional mark wording, per-mark feedback and
  a visible marking state. Vendor counts and outcomes were not verified.
- [Save My Exams past papers](https://www.savemyexams.com/study-tools/past-papers/):
  exam conditions, result analysis and technique refinement.
- [StudySmarter notes](https://www.studysmarter.co.uk/features/notes/): original
  notes stay as written and suggested cards can be kept selectively.

These are public pages, not logged-in flows, and coverage is not exhaustive. The
adapted idea is to keep the source available while generated output is checked.
No branding, assets, vendor claims or wording were copied.

**Change.** `PaperSourceDetails` adds a native disclosure to each source-bearing
paper in **Your papers**. Its accessible name includes the paper title, its phone
target is at least 44px, and long content is added to the page only while open.
The question paper and optional mark scheme wrap inside a contained vertical
scroll area. Source-less papers render no empty control. Recovery, no-question,
quality-rejection and success copy now points to **View original text** instead
of implying a direct re-extraction route. The learner can copy the original and
retry. No save, AI, storage-schema, network or analytics behaviour changed.

**Verification.** The two new source-contract unit tests failed before the page
fix and pass after it. The first browser baseline was invalid because the fixture
used the first seeded card's Biology subject while onboarding had selected
Physics; the fixture now reads the enrolled subject from settings. No valid
pre-fix browser baseline is claimed. Final focused Vitest: 66/66 tests across 9
files. Both `type-check` and `type-check:strict` pass. Changed-file ESLint passes
from the repository root on the final files. Final Chromium run: both
`paper-source-text.spec.ts` and round 17's `paper-upload-error.spec.ts` pass.
The source journey covers keyboard open/close, mouse reopen, conditional content
removal, the source-less empty case, optional mark-scheme text, a 240-character
unbroken string, and body `scrollWidth` at 390 and 1440 pixels. Phone and desktop
images were inspected. A script-like upload renders as text: no image element is
created and the injected marker stays undefined.

**Not confirmed.** A final production-build attempt hit Playwright's 300,000ms
webServer timeout before the tests ran. The earlier completed build was on the
pre-fix tree and is not final-tree evidence. Full `npm run verify`, the final
production build, performance budget, full-repository lint and slow-network
checks were not completed. Real screen readers, physical devices, blind review,
CI, staging and live security checks remain unchecked. No motion or haptics
changed, and no-script behaviour was not checked.

**Security and loop scope.** The new output path has a local XSS regression check;
the existing AI-egress suite also passes, and no new upload or network path was
added. The other security rows were not re-audited in this small round. The work
ran solo with no helpers. The routine schedule, permissions and skill were not
changed. `BACKLOG.md` was read at the start and updated at the end: 1 attempt,
1 accepted, 0 rejected, 0 escalated; cost not measured and no accepted-rate
threshold is set. OpenBot reported 117 skipped runs because the previous run had
not finished; the schedule was left unchanged as the routine instructed.

**Skipped and parked.** Swarm and helper tiers were unnecessary for one contained
screen. New brand directions, SEO, paywall, store and motion-library work were
not touched. A one-click restore into the upload form remains parked because it
must not overwrite a learner's current draft or create duplicates; the new
copyable original is the complete small slice. Next parked item: a quiet-machine
full verify and Henry's existing integration decisions. No Notion write, commit,
push, merge, deploy or publish was made. Files changed in this round:
`src/app/papers/page.tsx`, new `tests/paper-source-text.test.ts`, new
`e2e/paper-source-text.spec.ts`, this design log and `BACKLOG.md`. Round 17's
other uncommitted files were preserved.

## Round 19 (18-19 December 2026): photo batches keep every readable page

**Done.** One small local improvement is implemented on top of rounds 17-18's
uncommitted work. Focused checks pass; full production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's paper tray because
each readable page stays with the learner's draft and the panel says exactly
what still needs attention; the useful moment is finishing a mixed batch without
reselecting or wondering what happened.

**Feature card.**

- **Job and labelled evidence.** A learner photographing several paper or mark-
  scheme pages needs every readable page kept and an honest batch outcome.
  Evidence is **proven in code**: `photograph` silently slices the selection to
  12 and wraps the whole loop in one `try`, so one thrown file prevents all
  previously read pages from reaching the draft. No learner complaint or usage
  count is claimed.
- **Entry and happy path.** The existing **Photograph paper** and **Photograph
  mark scheme** inputs keep their labels and 12-photo cap. Selected files go
  through the existing `imageForAi` and `aiOcr` path; readable text is appended
  once to the existing draft and a polite status reports the result.
- **Inputs and states.** Empty selection, all readable, mixed readable/
  unreadable, all unreadable, and over 12 photos have explicit outcomes. A
  thrown file is contained to that photo; provider notes are deduplicated and
  thrown error details are not displayed. Existing typed text is never cleared.
- **Data and dependency.** The only new persistent behaviour is none: the helper
  returns text and status to the same React draft, with no new stored field,
  account, integration, permission, payment, tracker or AI send. The existing AI
  consent and egress gates remain the only route. If AI is unavailable, the
  failure says so and paste/type remains available. No new setting or off route
  is needed; Settings → AI already turns the existing sender off.
- **Cut line and conflicts.** The smallest slice keeps the cap and current OCR
  provider, adds no retry button, upload server, schema or analytics event, and
  changes no PDF or question-extraction behaviour. It shares the existing status
  region rather than adding a second notification job. Upkeep is one pure batch
  helper, its unit contract and the existing component journey.
- **Data life and retirement.** Files remain learner-managed and are not newly
  retained; only the already-existing editable draft receives successful OCR
  text. There is no new user-data store to export or delete and no new retirement
  route. No launch baseline, success event, guardrail window or keep/change/
  remove date is set; Henry owns any live rollout and measurement decision.
- **Pass check.** Focused unit tests prove call count, preserved text, empty
  input, partial/all failure, deduplicated notes and the 12-photo boundary.
  Chromium must exercise loading, mixed success/error, over-limit success and
  all-failure preservation at 390 and 1440 pixels with no sideways scroll.
- **Security scope.** No file validation, consent, egress, provider or storage
  rule changes. Re-run the existing AI-egress/path tests and the affected
  prompt-injection, XSS and upload rows; unchanged rows from the earlier audit
  are not claimed as a fresh full security review.

**Research actually inspected.** Inspicado's twelfth check at about 23:48 UTC
returned HTTP 503, so no Inspicado product screen is claimed. Broad official-
product searches covered direct revision, past-paper marking and adjacent study
apps. Public pages read one by one were [Quizlet study-guide upload](https://quizlet.com/study-guides/upload),
which shows a visible `0/100,000 characters` input counter; [Knowt](https://knowt.com/),
whose public PDF/image study-tool claims were not verified; [MarkScheme](https://markscheme.app/),
which presents papers beside mark schemes and feedback; and [MasteryMind past
papers](https://masterymind.co.uk/features/past-papers), which tells learners to
review extracted text, keep originals and expect extraction or marking to fail.
These are public pages, not logged-in flows; coverage is not exhaustive and no
branding, assets, vendor claims or wording were copied. The adapted idea is
visible batch limits and preservation of readable source material.

**Design check.** The closest default is the existing dense upload panel; only
its batch outcome changes. No theme, signature move, font, accent, radius or
motion is added. The status mechanic would swap to another revision app, but the
pages, mark scheme and draft are this learner's own Revise material. Self-review
only; no blind review.

**Change.** `readPhotoBatch` in `src/domain/paper-extraction.ts` keeps the
sequential OCR path and 12-photo cap, contains a failure to its own file, and
returns the successful text beside one honest status. `UploadPaper.photograph`
appends only non-empty returned text and clears the previous status when a new
batch starts. The status counts readable photos, numbers unread photos, says how
many were left out by the cap and deduplicates provider notes. Thrown error
details are not displayed. No provider, consent, egress, file-validation,
storage-schema, permission or network rule changed.

**Verification.** Before the implementation, all four new unit tests failed
because `readPhotoBatch` did not exist; the other 12 hardening tests passed. After
it, `ai-path-hardening.test.ts` passed 16/16. The final related run passed 102/102
tests in seven files: AI path hardening, AI egress, API route behaviour, mobile
exam UI, saved paper source, paper topic mapping and official papers. Both type
checks and changed-file ESLint passed again after the final test edit. The
tracked-file `git diff --check` passed; the new untracked browser spec was
covered by ESLint and both type checks.

**Browser evidence.** The first final-code Chromium run passed all three
journeys: the new photo-batch flow, round 18's source-text flow and round 17's
failed-extraction flow. The new journey exercised the loading label, a mixed
batch with two readable pages and one failure, a 13-photo selection capped at 12,
and an all-failed batch that left the draft byte-for-byte unchanged. OCR call
counts of 3, 15 and 17 prove the expected work and cap. The AI route was mocked;
no provider or real learner record was used. The first phone captures did not
include the status below the fold, so they were not used as visual evidence. A
capture-only edit scrolled each status into view and the new journey passed again.
The corrected 390px partial, limit and error images and the 1440px partial image
were inspected: the messages wrap readably and the body has no sideways scroll.

**Security and scope.** The 102-test run includes 24 AI-egress, 42 API-route and
16 path-hardening tests. A dedicated case proves a thrown secret-like detail is
not copied into the status. Existing prompt fencing, output encoding, image
metadata handling, consent and server payload checks were not changed. A fresh
full 14-row security audit, real provider test and live staging review were not
performed and are not claimed.

**Not confirmed.** Full `npm run verify`, a production build, performance budget,
full-repository lint, slow-network checks, real screen readers, physical devices,
no-script behaviour, independent blind review, CI and staging remain unrun. The
browser evidence comes from a local Next.js dev server, not a production build.

**Observation and parked work.** The status sits below the initial phone
viewport. The existing polite live region announces it, and the corrected images
prove it is readable after scrolling; no automatic scroll or focus change was
added without evidence that it helps. Automatic focus/scroll is parked until
missed outcomes are measured or Henry calls for it. One-click restoration into
the upload form also remains parked because it must preserve current drafts and
prevent duplicates. Next parked item: a quiet-machine final production verify
and Henry's integration decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 16
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/domain/paper-extraction.ts`,
`src/app/papers/page.tsx`, `tests/ai-path-hardening.test.ts`, new
`e2e/paper-photo-batch.spec.ts`, this design log and `BACKLOG.md`. Round 17-18's
other uncommitted files were preserved.

## Round 20 (19 December 2026): questionless papers explain the next safe step

**Done.** One small local copy and empty-state improvement is implemented on top
of rounds 17-19's uncommitted work. Focused unit, type, lint and Chromium checks
pass. Full production verification is not confirmed.

**Idea sentence.** This paper card feels like an examiner's paper tray because
the learner's original and the next safe action stay beside the paper, and the
learner can tell why its actions are unavailable without hunting back through
the upload form.

**Evidence and cut line.** Code inspection proved that a paper with no
`questionIds` renders Plan prep, Practise paper and Full exam conditions as
disabled, while the recovery instruction existed only in the upload panel's
transient status. This was a code-backed empty-state finding, not a learner
complaint or usage count. The smallest slice adds explanatory text only. It does
not add one-click restoration, change saving or extraction, or alter any trust,
AI, storage, schema, network or permission rule. No feature card is required for
a copy tweak that changes no behaviour; the state and accessibility checks are
recorded below.

**Inputs and states.** The card reads the existing `questionIds`, `sourceText`
and `markSchemeText` fields. A source-bearing questionless paper says to use View
original text above, copy the original and paste it into Upload a paper to retry.
A source-less questionless paper says to paste the paper text into Upload a paper
and retry. Papers with questions are unchanged. Existing disabled actions stay
disabled, existing drafts and saved rows are not written, and no new loading or
error control is introduced. The copy says only that the paper currently has no
questions; it does not invent why they are absent.

**Research actually inspected.** Inspicado's thirteenth check at about 00:14 UTC
on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado
product screen is claimed. Broad public searches covered direct past-paper
marking, OCR/upload and adjacent revision apps. Pages opened and read one by one
were [PaperStack](https://paperstack.cc/), whose public landing page exposes product
navigation and AI-grading claims but no complete logged-in flow;
[Open Past Paper](https://openpastpaper.com/), whose public page describes topic
filters, flipping between a question and its full mark scheme, an exam builder and
a photo answer checker; and [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/),
whose public page describes typed or handwritten answers and mark-scheme-aligned
feedback. Save My Exams returned a signed-out account-endpoint 401; no sign-in was
attempted. Vendor claims were not independently verified, no logged-in flows were
inspected, and coverage is not exhaustive. The adapted idea is keeping the source
and next action visible at the moment of need. No branding, assets, screens or
wording were copied.

**Design check.** The closest default is the existing dense paper card with three
disabled buttons. Only its explanation changes. No theme, signature move, font,
accent, radius or motion is added. Self-review and the swap check find the copy
tied to this learner's own paper, saved original and Revise upload route. No blind
review was performed.

**Change.** `src/app/papers/page.tsx` renders a plain, wrapping explanation beside
the disabled actions only when `paper.questionIds.length` is zero. The two copy
variants use the existing source fields and leave every action and data path
unchanged. `tests/paper-source-text.test.ts` pins the source-aware contract.
`e2e/paper-source-text.spec.ts` now checks both variants, all three disabled
actions, keyboard source disclosure, XSS-safe text rendering and 390/1440 px
overflow, and captures the recovery state at both widths.

**Verification.** Before the UI edit, the new unit contract failed for the
intended reason: the questionless conditional and recovery copy were absent; the
two existing source tests passed. After the edit, the focused run passed 71/71
tests in seven files: source text, mobile exam UI, AI path hardening, official
papers, paper topic mapping, exam paper selection and past-paper coverage. Both
`npm run type-check` and `npm run type-check:strict` passed. The repository's full
`npm run lint:check` passed. An initial changed-file ESLint invocation was
mis-invoked from the wrong working directory and found no files; it was not a
code failure, and the full repository lint was run instead. `git diff --check`
passed.

**Browser evidence.** The final local Next.js development-server run passed all
three Chromium journeys: the new source/recovery spec, round 19's photo-batch
spec and round 17's failed-extraction spec. The source journey exercised both
questionless variants, disabled actions, keyboard opening and closing, lazy long
text, script-like text and phone/desktop overflow. The final 390 px and 1440 px
recovery images were inspected: the explanation wraps readably, the disabled
actions remain visible, and the body has no sideways scroll. This is development-
server evidence, not a production-build result.

**Not confirmed.** Full `npm run verify`, a production build, performance budget,
slow-network checks, real screen readers, physical devices, no-script behaviour,
independent blind review, CI and staging remain unrun. No fresh full security
audit or real provider test was performed. No new data, AI send, integration or
permission was added, so those paths were not changed by this round.

**Parked work.** One-click restoration into the upload form remains parked because
it must preserve current drafts and prevent duplicates. The official-paper
confirmation button's zero-confirmed semantics also remain parked for Henry: the
current call can save all extracted questions as ordinary practice-only when no
rows are confirmed, and the intended contract is not documented clearly enough to
change safely in this design round. No trust gate is bypassed by the existing
question-level confirmation checks. Next parked item: a quiet-machine final
production verify and Henry's integration decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 8
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/app/papers/page.tsx`,
`tests/paper-source-text.test.ts`, `e2e/paper-source-text.spec.ts`, this design
log and `BACKLOG.md`. Round 17-19's other uncommitted files were preserved.

## Round 21 (19 December 2026): blank photo pages stay out of the draft

**Done.** One small local improvement is implemented on top of rounds 17-20's
uncommitted work. Focused unit, type, lint and Chromium checks pass. Full
production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's paper tray because
only pages with readable text join the learner's draft, and every blank or failed
page is named honestly.

**Feature card.**

- **Job and labelled evidence.** A learner photographing paper or mark-scheme
  pages needs blank OCR output to stay out of the draft and be reported as
  unreadable. Code inspection proved that `readPhotoBatch` checked only
  truthiness, so whitespace-only text was counted as read. This is **proven in
  code**, not a learner complaint or usage count.
- **Entry and states.** The existing **Photograph paper** and **Photograph mark
  scheme** inputs keep their labels, sequential OCR path and 12-photo cap.
  Nonblank text is appended once; whitespace-only output follows the existing
  numbered failure path. Empty selections, thrown errors, mixed batches,
  all-failed batches and the cap retain their existing outcomes. Existing typed
  text is not cleared by this helper.
- **Data and cut line.** No new persistent field, account, integration,
  permission, payment, tracker or AI send is added. The only production change
  is the blank-text predicate in `src/domain/paper-extraction.ts`; provider,
  consent, egress, storage, schema, network, save and trust behaviour stay
  unchanged. No new data life or retirement route is needed.
- **Pass and security check.** The new unit contract was red before the fix and
  green afterward. The existing browser journey now includes a whitespace-only
  response beside a thrown HTTP failure and readable pages. Thrown details stay
  out of the status, and the existing AI consent and egress gates are unchanged.

**Research actually inspected.** Inspicado's fourteenth check at about 00:33 UTC
on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado
product screen is claimed. Broad public searches covered direct past-paper
marking, photo upload and adjacent revision apps. Pages opened and read one by
one were [Apollo](https://apollolearn.app/), whose public page presents photo-
based paper marking and point-by-point scheme feedback; [ExamMark](https://www.exammark.com/mock-papers),
whose public page describes uploading completed work and photographed pages;
[Momentum Studies](https://www.momentumstudies.com/), whose public page presents
topical papers, mark schemes and review tools; and [Save My Exams past papers](https://www.savemyexams.com/study-tools/past-papers/),
whose public page organises papers and mark schemes by year and difficulty.
No logged-in flows were inspected, vendor claims were not independently
verified, and coverage is not exhaustive. The adapted idea is honest handling
of source pages, not branding, assets, screens or wording.

**Design check.** The closest default is the existing dense upload panel; only
its batch outcome changes. No theme, signature move, font, accent, radius or
motion is added. Self-review and the swap check find the behaviour tied to this
learner's own photos, readable text and Revise draft. No blind review was
performed.

**Change.** `readPhotoBatch` now requires `result.text?.trim()` before counting
a page as read. It pushes the original nonblank string unchanged, while blank
output receives the existing failure index and provider note. The focused unit
test covers a blank page beside a readable page, including preservation of the
readable string's surrounding whitespace. `e2e/paper-photo-batch.spec.ts` now
mocks one blank OCR response in its mixed batch and checks the status, draft,
call count, cap and all-failed preservation in the real panel.

**Verification.** Before the production edit, the new unit test failed for the
intended reason: whitespace was appended and counted as readable. After it, the
AI-path file passed 17/17 tests. The final related run passed 72/72 tests in
seven files: AI path hardening, saved paper source, mobile exam UI, official
papers, paper topic mapping, exam paper selection and past-paper coverage. Both
`npm run type-check` and `npm run type-check:strict` passed after the final test
edit. Full `npm run lint:check`, changed-file ESLint and `git diff --check`
passed.

**Browser evidence.** The local Next.js development-server Chromium spec passed
one journey (34.8 seconds test time). Its mocked route returned a readable page,
an HTTP failure, a whitespace-only page and another readable page; the panel
reported two readable pages and photos 2 and 3 as unreadable, retained the
existing draft and made four OCR calls. The subsequent 13-photo selection made
12 calls and reported one remaining photo; the final all-failed selection left
the draft byte-for-byte unchanged and brought the total to 18 calls. The 390px
partial, limit and error captures and the 1440px partial capture were inspected
as images: status text wraps readably and the body has no sideways scroll. This
is development-server evidence with a mocked AI route, not a real provider or
production-build result.

**Not confirmed.** Full `npm run verify`, a production build, performance budget,
slow-network checks, real screen readers, physical devices, no-script behaviour,
independent blind review, CI, staging and a fresh full security audit remain
unrun. No real provider test was performed. No new data, AI send, integration or
permission was added, so those paths were not changed by this round.

**Parked work.** One-click restoration into the upload form remains parked because
it must preserve current drafts and prevent duplicates. The official-paper
zero-confirmed save semantics remain parked for Henry's product decision. Next
parked item: a quiet-machine final production verify and Henry's integration
decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 5
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/domain/paper-extraction.ts`,
`tests/ai-path-hardening.test.ts`, `e2e/paper-photo-batch.spec.ts`, this design
log and `BACKLOG.md`. Round 17-20's other uncommitted files were preserved.

## Round 22 (19 December 2026): PDF upload outcomes stay complete and honest

**Done.** One small local improvement is implemented on top of rounds 17-21's
uncommitted work. Focused unit, type, lint and Chromium checks pass. Full
production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's receipt because it
states what was read, what was left out and what the learner should do next.

**Feature card.**

- **Job and labelled evidence.** A learner uploading a PDF needs to know whether
  its text joined the draft, whether a page cap left pages unread, and whether a
  scan or subject mismatch needs attention. Code inspection proved that the old
  panel used sequential status writes, so a wrong-subject warning could erase
  the no-readable-text guidance. The parser also capped reading at 60 pages
  without exposing that count to the panel. This is **proven in code**, not a
  learner complaint or usage count.
- **Entry and states.** The existing **Upload official PDF** input keeps its
  label and local pdf.js path. Readable, sparse, unreadable, capped and
  wrong-subject outcomes now share one status. A read failure keeps the existing
  fixed error copy. Existing typed text is preserved when a later PDF has no
  readable text. The existing polite live region announces the outcome.
- **Data and cut line.** `PdfExtraction` gains only the `pagesRead` metadata
  needed to describe the existing cap. A pure domain helper combines the
  learner-facing messages. No provider, consent, egress, save, storage, schema,
  network or trust behaviour changes. No new persistent field, account,
  integration, permission, payment or tracker is added.
- **Pass and security check.** Unit cases cover singular and plural pages,
  readable and unreadable files, sparse text, the 60-of-100-page cap, a capped
  file with no readable text, and a combined wrong-subject warning. The browser
  journey uses generated PDFs through the real in-browser parser. No thrown
  provider detail or new data path is introduced.

**Research actually inspected.** Inspicado's sixteenth check at about 00:54 UTC
on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado
product screen is claimed. Broad public searches covered direct past-paper,
PDF-upload, OCR and adjacent revision apps. Pages opened and read one by one
were [StudyFetch](https://www.studyfetch.com/), whose public page presents its
AI study workflow;
[StudyFetch upload documentation](https://www.studyfetch.com/docs/docs/getting-started/upload-study-materials),
which states that free accounts have two uploads total and deleting an upload
does not free a slot; and
[Quizgecko PDF to Quiz](https://quizgecko.com/pdf-to-quiz), whose public page
describes signing up before uploading a PDF and making a quiz from it. No
logged-in flows were inspected, vendor claims were not independently verified,
and coverage is not exhaustive. The adapted idea is making limits and outcomes
visible at the moment of upload. No branding, assets, screens or wording were
copied.

**Design check.** The closest default is the existing dense upload panel; only
its outcome metadata and copy change. No theme, signature move, font, accent,
radius or motion is added. Self-review and the swap check find the behaviour
tied to this learner's own PDF, draft and Revise upload route. No blind review
was performed.

**Change.** `src/lib/pdf.ts` returns `pagesRead` alongside the existing total
page count. `describePdfRead` in `src/domain/paper-extraction.ts` combines the
read result, cap, scan guidance and subject warning; its capped-unreadable
wording says only that the first pages were checked. `src/app/papers/page.tsx`
uses that single result instead of sequential status writes. Unit and source
contracts were extended, and `e2e/paper-pdf-read.spec.ts` adds a real-parser
journey with phone and desktop captures.

**Verification.** The final related run passed 80/80 tests in seven files: AI
path hardening, saved paper source, mobile exam UI, official papers, paper topic
mapping, exam paper selection and past-paper coverage. Both `npm run type-check`
and `npm run type-check:strict` passed after the final code edit. Full
`npm run lint:check` and `git diff --check` passed after the final test edit. An
exploratory invocation for the PDF and optional-PDF test files found that
neither file exists; no existing test failed, and the new browser spec exercises
the real parser instead.

**Browser evidence.** The final local Next.js development-server run passed all
four Chromium journeys in 58.6 seconds: the new PDF read spec, photo batches,
saved source text and failed extraction. The PDF journey confirmed that readable
text joins the draft, a scan keeps the existing draft and guidance, the official
manifest message remains visible, and the body has no sideways scroll at 390px
or 1440px. The status was scrolled into view before both captures; the final
images were inspected and the message wraps readably. This is development-server
evidence with generated local PDFs, not a production-build or real-provider
result.

**Not confirmed.** Full `npm run verify`, a production build, performance budget,
slow-network checks, real screen readers, physical devices, no-script behaviour,
independent blind review, CI, staging and a fresh full security audit remain
unrun. No real AI provider test was performed. No new data, AI send, integration
or permission was added, so those paths were not changed by this round.

**Parked work.** One-click restoration into the upload form remains parked because
it must preserve current drafts and prevent duplicates. The official-paper
zero-confirmed save semantics remain parked for Henry's product decision. Next
parked item: a quiet-machine final production verify and Henry's integration
decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 2
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/lib/pdf.ts`,
`src/domain/paper-extraction.ts`, `src/app/papers/page.tsx`,
`tests/ai-path-hardening.test.ts`, `tests/mobile-exam-ui.test.ts`,
`e2e/paper-pdf-read.spec.ts`, this design log and the agent `BACKLOG.md`.
Earlier R17-R21 work remains uncommitted and was preserved.

## Round 23 (19 December 2026): PDF receipts separate reading from adding

**Done.** One small copy-and-contract fix is implemented on top of R17-R22's
uncommitted work. Focused unit, type, lint and Chromium checks pass. Full
production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's receipt because it
says which pages were read and separately says that readable text joined the
learner's draft.

**Evidence and cut line.** Code inspection proved that `pagesRead` counts pages
inspected, while `extractPdfText` adds only nonempty trimmed page text to
`chunks`. The R22 success sentence said "N pages read and added", which could
claim that blank pages contributed text. This is proven in code, not a learner
complaint or usage count. The smallest safe slice is wording plus its contract
and browser expectation; no parser, save, provider, storage, schema, network or
trust change is needed. This is a tweak, so no new feature card or design
direction is required.

**Research actually inspected.** A fresh Inspicado check at 01:07 UTC on 19
December returned HTTP 503 and the temporary-offline page; no product screen is
claimed. Broad public search covered direct past-paper marking, PDF upload and
adjacent study tools. Pages opened and read one by one were
[MasteryMind past papers](https://masterymind.co.uk/features/past-papers), whose
public page asks learners to check extracted text and keep the original paper
and official mark scheme, and
[Perplexity file uploads](https://www.perplexity.ai/help-center/en/articles/10354807-file-uploads),
whose official documentation describes partial extraction for long files and
plan upload allowances. No logged-in flows were inspected, vendor claims were
not independently verified, and coverage is not exhaustive. Only the principle
of honest source and limit feedback was adapted; no branding, assets, screens or
wording were copied.

**Design check.** The closest default is the existing dense upload panel; only
its success sentence changes. No theme, signature move, font, accent, radius or
motion is added. The swap check leaves the behaviour tied to this learner's own
PDF and Revise draft. No blind review was performed.

**Change.** `describePdfRead` now returns "N pages read; readable text was added
to your draft." instead of "N pages read and added." The existing cap, scan,
wrong-subject and error messages are unchanged. Unit expectations pin singular,
plural and capped outcomes and reject the old ambiguous phrase.
`e2e/paper-pdf-read.spec.ts` checks the new success sentence and captures it at
390px alongside the existing scan captures.

**Verification.** Before the production edit, the changed contract failed in
three intended assertions (3 failed, 21 passed). After it, 34/34 focused tests
in three files passed, both type checks passed, full `npm run lint:check`
passed, and `git diff --check` passed. The local development-server Chromium
journey passed twice, most recently in 9.4 seconds test time, using generated
local PDFs and the real in-browser parser. The revised success capture and the
390px/1440px scan captures were inspected as images; text wraps and the body
has no sideways scroll. An initial Windows `cmd /c` invocation did not execute
the tests, and an initial `npm exec` lint call used the wrong working directory;
both were corrected and are not counted as product results.

**Not confirmed.** Full `npm run verify`, production build, performance budget,
real-provider, slow-network, no-script, screen-reader, physical-device, CI and
staging checks remain unrun. No real AI provider test was performed. No new
data, AI send, integration or permission was added.

**Parked work.** One-click restoration and zero-confirmed official-paper save
semantics remain parked. Next parked item: a quiet-machine final production
verify and Henry's integration decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 4
skipped runs at the start because the last run had not finished; the routine
was not changed. No Notion write, commit, push, merge, deploy or publish was
made. Files changed in this round: `src/domain/paper-extraction.ts`,
`tests/ai-path-hardening.test.ts`, `e2e/paper-pdf-read.spec.ts`, this design log
and the agent `BACKLOG.md`. Earlier R17-R22 work remains uncommitted and was
preserved. The temporary server was stopped.

## Round 24 (19 December 2026): official-paper recognition tells the truth about eligibility

**Done.** One small copy-and-contract fix is implemented on top of R17-R23's
uncommitted work. Focused unit, type, lint and Chromium checks pass. Full
production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's receipt because it
names the file's actual tier before extraction, and the learner can trust that
the next step matches the selected subject and settings.

**Evidence and cut line.** Code inspection proved that `extract()` holds an
official-paper match for confirmation only when `officialTierOn` is true and the
manifest entry's `subjectId` equals the selected subject. The separate recognition
line nevertheless promised that extracted questions could be confirmed for every
manifest match, including a different subject or a switched-off tier. This is a
code-proven copy mismatch, not a learner complaint or usage count. The smallest
safe slice is a pure message helper and its existing status region; no parser,
save, confirmation, provider, storage, schema, network or trust rule changes.

**Research actually inspected.** A fresh Inspicado check at about 01:20 UTC on 19
December returned HTTP 503 and the temporary-offline page, so no Inspicado product
screen is claimed. Broad public searches covered direct past-paper marking, PDF
upload, adjacent study tools and upload troubleshooting. Pages opened and read one
by one were [PaperLords AI](https://ai.paperlords.org/), whose public page describes
PDF/photo script marking and offers sign-in or start-free links;
[StudyAI features](https://my-study-ai.com/features), whose public page lists past
papers and account creation; and
[StudySim upload troubleshooting](https://www.studysim.ai/support/articles/troubleshoot-file-uploads),
whose public support page asks learners to check file type and size, wait for the
current upload and split large documents. An
[AI Examiner](https://www.aiexaminer.co.uk/) attempt did not yield a reliable
snapshot after the tab unloaded during navigation, so its content is not claimed.
No logged-in flows were inspected, vendor claims were not independently verified,
and coverage is not exhaustive. Only the principle of making the next step match
the current file and eligibility was adapted; no branding, assets, screens or
wording were copied.

**Design check.** The skill route was a small fix: real material, idea sentence,
swap check, the relevant feature/state guidance and step-15 checks. Branding, SEO,
paywall, swarm and motion sections were skipped as irrelevant. The closest default
is the existing dense upload panel; no theme, signature move, font, accent, radius
or motion changes. The swap check leaves the behavior tied to this learner's own
file digest, selected subject and Revise settings. The existing polite, atomic
status region is retained. No blind review was performed.

**Change.** `describeOfficialPaperMatch` in `src/domain/official-papers.ts` now
returns distinct copy for an unmatched file, a wrong-subject match, a disabled
tier and an eligible match. `src/app/papers/page.tsx` passes `pdfMatch.entry`,
`subjectId` and `officialTierOn` to that helper instead of hardcoding the
confirmation promise. Extraction still uses its original eligibility check, and
all save and proof behavior is unchanged. Unit cases cover all four states and
the combined wrong-subject/disabled case; a source contract keeps the page wired
to the helper.

**Verification.** Before the production edit, the new source contract was
intentionally red: 1 failed and 7 passed in `tests/mobile-exam-ui.test.ts`. An
initial Windows `cmd /c` invocation opened a prompt without running Vitest; the
corrected `cmd //c` invocation produced that result, and the setup error is not
counted as a product failure. After the edit, 45/45 focused tests passed in three
files: official papers, mobile exam UI and AI-path hardening. Both `npm run
type-check` and `npm run type-check:strict` passed, full `npm run lint:check`
passed, and `git diff --check` passed. The first docs-integrity run found four
stale R22 references to two absent PDF test files; the note was corrected without
recreating tests, and the rerun passed (58 files, 48 routes, 64 scripts). The
existing real-parser Chromium PDF journey passed once in 34.0 seconds against a
temporary development server. Its
390px and 1440px captures were inspected as images; the status wraps readably and
the body has no sideways scroll. The temporary server was stopped.

**Not confirmed.** The bundled official-paper manifest is empty, so the new
recognised, wrong-subject and disabled branches are unit-tested with synthetic
fixtures but were not exercised in the browser. Full `npm run verify`, production
build, performance budget, real-provider, slow-network, no-script, screen-reader,
physical-device, CI and staging checks remain unrun. No real AI provider test was
performed. No new data, AI send, integration or permission was added.

**Parked work.** Code inspection also found that a failed replacement PDF may
leave the previous file's match metadata; this was not changed because pending
confirmation shares the same PDF bytes and needs a separate state-machine journey
and regression test. One-click restoration and zero-confirmed official-paper save
semantics remain parked. Next parked item: a quiet-machine final production verify
and Henry's integration decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 3
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/domain/official-papers.ts`,
`src/app/papers/page.tsx`, `tests/official-papers.test.ts`,
`tests/mobile-exam-ui.test.ts`, this design log and the agent `BACKLOG.md`.
Earlier R17-R23 work remains uncommitted and was preserved.

## Round 25 (19 December 2026): a failed PDF replacement cannot inherit the old file

**Done.** One small state-and-receipt fix is implemented on top of R17-R24's
uncommitted work. A new PDF attempt now clears the previous PDF selection and
match state, while an open question-confirmation flow keeps its own bytes and
unsaved references. Focused unit, type, lint and Chromium checks pass. Full
production verification is not confirmed.

**Idea sentence.** This upload panel feels like an examiner's receipt because
the file named on screen is always the file the next action will use, and a
failed replacement never borrows the previous file's official-paper status.

**Evidence and cut line.** Code inspection proved that `uploadPdf` previously
left `pdfBytes` and `pdfMatch` untouched when a replacement was oversize or
threw during reading. A successful replacement could also change those values
while `pendingConfirm` still held questions and `pendingMatch` for the earlier
file. This is a code-proven state mismatch, not a learner complaint or usage
count. The smallest safe slice is the existing upload panel and its polite
status region; no parser, save, confirmation, provider, storage, schema,
network or proof rule changes.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/)
check at about 01:32 UTC on 19 December returned HTTP 503 and the
temporary-offline page, so no Inspicado product screen is claimed. Broad public
searches covered direct past-paper marking, PDF question extraction and
adjacent study tools. Pages opened and read one by one were
[MarkBot](https://www.markbot.org/), whose public page describes PDF/photo
upload followed by AI marking and results;
[TopScore AI](https://topscoreapp.ai/), whose public page describes an in-PDF
reader for past papers and uploaded documents; and
[Classark Exam Builder](https://classark.com/exam-builder), whose public page
says learners add their own papers and mark schemes and that its question bank
stays on the computer. An [Exam-Mate](https://www.exam-mate.com/exam-marker)
attempt returned a title but no reliable readable page text, so its content is
not claimed. No logged-in flows were inspected, vendor claims were not
independently verified, and coverage is not exhaustive. Only the principle of
keeping the current file, its status and unsaved work aligned was adapted; no
branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. The route was a
small feature/state fix: real material, idea sentence, swap check, feature and
app-state guidance, and the relevant step-15 checks. Branding, SEO, paywall,
swarm and motion sections were skipped as irrelevant. The closest default is
the existing dense upload panel; no theme, signature move, font, accent, radius
or motion changes. The swap check leaves the behavior tied to this learner's
own current file, selected subject and Revise settings. The existing polite,
atomic status region is retained. No blind review was performed.

**Change.** `decidePdfReplacement` in `src/domain/paper-extraction.ts` blocks a
replacement while any confirmation state is pending and otherwise requests
clearing the current file/match. `clearPdfReadState` in
`src/app/papers/page.tsx` resets the bytes, match, page count and confirmation
page before a new attempt, including the oversize and unreadable paths.
`describePdfReplacementFailure` says why the replacement failed, whether the
previous selection was cleared, and whether a nonempty draft was preserved.
The learner's typed text, mark scheme and title are not cleared. An open
confirmation is asked to Save or Discard first, so its extracted questions,
references and PDF preview cannot be silently replaced. Save, confirmation,
provider, storage, schema, network and trust behavior is unchanged.

**Verification.** Before the production edit, the new contracts were
intentionally red: 7 failed and 8 passed across the new state suite and the
mobile source contract. After the edit, 52/52 focused tests passed in four
files: PDF replacement, mobile exam UI, official papers and AI-path hardening.
Both `npm run type-check` and `npm run type-check:strict` passed, full
`npm run lint:check` passed, and `git diff --check` passed. Four related
Chromium journeys passed in 1.4 minutes against a temporary development server:
real-parser PDF read/replacement/scan, photo batches, saved source text and
failed extraction. The PDF journey proved that a corrupt replacement removes
the earlier recognition, preserves the draft and shows the new error receipt.
The 390px error/success/scan captures and 1440px capture were inspected as
images; wrapping is readable and the body has no sideways scroll. The temporary
server was stopped.

**Not confirmed.** The bundled official-paper manifest is empty, so a recognised
official match and the open-confirmation replacement guard were exercised only
through synthetic pure state tests, not a browser fixture. Full `npm run
verify`, production build, performance budget, real-provider, slow-network,
no-script, screen-reader, physical-device, CI and staging checks remain unrun.
No real AI provider test was performed. No new data, AI send, integration or
permission was added.

**Parked work.** One-click restoration and zero-confirmed official-paper save
semantics remain parked. A recognised-match/open-confirmation browser journey
needs a real or explicitly approved fixture when the manifest is nonempty.
Next parked item: a quiet-machine final production verify and Henry's
integration decisions.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 3
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion write, commit, push, merge, deploy or publish was made.
Files changed in this round: `src/domain/paper-extraction.ts`,
`src/app/papers/page.tsx`, `tests/pdf-replacement.test.ts` (new),
`tests/mobile-exam-ui.test.ts`, `e2e/paper-pdf-read.spec.ts`, this design log
and the agent `BACKLOG.md`. Earlier R17-R24 work remains uncommitted and was
preserved.

## Round 26 (19 December 2026): one upload session at a time

**Done.** The past-paper upload form now has one explicit lock for an active
read, extraction or question confirmation. Existing text remains selectable
but cannot be edited while the lock is active, file pickers are disabled and
visibly muted, and Extract questions cannot start a second operation. The
existing draft, status messages, save behavior and trust rules are preserved.

**Idea sentence.** This upload panel behaves like an examiner's working desk:
the learner can inspect the current draft while Revise reads it, but cannot
change the materials underneath an operation that is already using them.

**Evidence and cut line.** Code inspection showed that only the Extract button
used `busy`; the title, paper text, mark scheme and three file inputs remained
editable. The same button also remained available while a confirmation was
pending. An in-flight extraction closes over the old form values and clears
them after saving, so new typing could race that save. A second file action
could likewise overlap the active read. This is a code-proven state risk, not
a learner complaint or usage measurement. The smallest safe slice is the
existing upload panel and its loading/confirmation states. No parser, save,
provider, storage, schema, network or proof rule changes.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/)
check at 02:37 UTC on 19 December returned HTTP 503 and its temporary-offline
page, so no Inspicado product screen is claimed. Broad public searches covered
direct past-paper marking, PDF extraction and adjacent study tools. Pages
opened and read one by one were [Root Tutor](https://www.roottutor.com/), whose
public page describes planner, revision, tutor and test-prep modes;
[Studyflash](https://studyflash.com/), whose public page describes uploading
PDFs, slides and notes into several study formats; and
[MasteryMind past papers](https://masterymind.co.uk/features/past-papers),
which tells learners to check extracted text, keep the original paper and
official mark scheme, and says extraction and marking can fail. Its marks are
explicitly suggested practice feedback, not official marks. A
[Test Buddy](https://mytestbuddy.app/) navigation attempt failed and yielded no
readable page, so its content is not claimed. Root Tutor's demo video also
failed to load. No logged-in flows were inspected, vendor claims were not
independently verified, and coverage is not exhaustive. Only the principle of
keeping the current material stable while it is being processed was adapted;
no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a
small feature/state fix: real material, idea sentence, swap check, app wait
and state guidance, and the relevant step-15 checks. Branding, SEO, paywall,
swarm and motion sections were skipped as irrelevant. The swap check leaves
the behavior tied to this learner's own draft, selected subject and Revise
settings. No theme, signature move, font, accent, radius or motion changed.
No blind review was performed.

**Change.** `hasPendingConfirmation` now derives from the existing pending
confirmation state, and `uploadLocked` combines it with `busy`. The three text
controls use `readOnly={uploadLocked}`, so learners can still select and copy
their input. The three file inputs use `disabled={uploadLocked}`; their labels
use `aria-disabled` and a muted unavailable style. The Extract button uses the
same lock. The existing PDF replacement decision now reuses the same
confirmation derivation. Save, confirmation, provider, storage, schema,
network and trust behavior is unchanged.

**Verification.** Before the production edit, the new source contract was
intentionally red: 1 failed and 9 passed in `tests/mobile-exam-ui.test.ts`.
After the edit, that file passed 10/10 and the focused paper suite passed
56/56 tests in five files. Both `npm run type-check` and
`npm run type-check:strict` passed. Scoped ESLint on the changed page and
tests passed, and `git diff --check` passed. The real Chromium photo-batch
journey passed with a delayed OCR response, asserting read-only text, three
disabled file inputs, and re-enabled controls after partial success; its
existing cap and error journeys also passed. Busy, partial, cap and error
phone captures plus the partial desktop capture were inspected as images.
The first Playwright wrapper attempt did not execute a test because its
server wrapper interfered with the separately started dev server. An isolated
no-webServer config then ran the journey successfully. The final capture-enabled
run also passed (1 test, 19.2s) against a fresh local dev server, including a
disabled busy Extract button and re-enabled Extract after partial success; the
server was stopped. An earlier duplicate launch reported EADDRINUSE and was not
counted as a separate verification run.

**Not confirmed.** Full lint, full `npm run verify`, production build,
performance budget, real-provider behavior, slow-network, no-script,
screen-reader, physical-device, CI and staging checks were not run. The
bundled official-paper manifest is empty, so the recognised-match and
open-confirmation browser branches remain unexercised; the new confirmation
lock is covered by the source contract only. No real AI provider test was
performed. No new data, AI send, integration or permission was added.

**Parked work.** One-click restoration, zero-confirmed official-paper save
semantics, and a recognised-match/open-confirmation browser fixture remain
parked. Next parked item: Henry's integration decision for the existing local
work and a quiet-machine final production verify.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 1
skipped run at the start because the last run had not finished; the routine
was not changed. No Notion write, commit, push, merge, deploy or publish was
made. Files changed in this round: `src/app/papers/page.tsx`,
`tests/mobile-exam-ui.test.ts`, `e2e/paper-photo-batch.spec.ts`, this design
log and the agent `BACKLOG.md`. Earlier R17-R25 work remains uncommitted and
was preserved.

## Round 27 (19 December 2026): confirmation saving stays single-flight

**Done.** The past-paper confirmation save now has one in-flight guard. Save and
Discard, the confirmation checkboxes and the question-reference fields cannot
change the work while the asynchronous save is running. The existing polite
status announces Saving when there are questions to save, and a failed save
keeps the learner's draft, extracted questions and references available with an
honest check-before-retrying message. The underlying save, confirmation,
provider, storage, schema, network and trust rules are unchanged.

**Idea sentence.** This confirmation panel behaves like an examiner's draft
desk: the learner's checked questions and references stay fixed while Revise
records them, so a second click or a Discard cannot change the work halfway
through the save.

**Evidence and cut line.** Code inspection showed that `saveExtracted` had no
in-flight guard and that Save and Discard remained enabled while its awaits were
pending. `src/state/store.tsx` appends added questions to React state, while
`src/data/repository.ts` writes and enqueues each question, so two concurrent
calls can duplicate state and outbox work. Discard could also clear the pending
confirmation while the save was still using it. This is a code-proven state risk,
not a learner complaint or usage measurement. The smallest safe slice is the
existing `UploadPaper` save wrapper and confirmation controls. No parser, save
semantics, provider, storage, schema, network or proof rule changes.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/)
check at about 02:56 UTC on 19 December returned HTTP 503 and its
temporary-offline page, so no Inspicado product screen is claimed. Broad public
searches covered direct past-paper marking, PDF/photo extraction and adjacent
study tools. Pages opened and read one by one were
[Medly past papers](https://www.medlyai.com/uk/past-papers), which describes
upload-and-mark and specification weak spots but requires sign-up for the flow;
[Revise Right quiz maker](https://reviseright.io/quiz-maker), whose full public
snapshot and prepared demo showed PDF/photo inputs, immediate short-answer
feedback and self-marked long answers, with no file or form submitted;
[ExamHall's AI import tutorial](https://examhall.net/tutorials/how-to-import-exams-from-files-images-and-pdfs-with-ai-examhall-examiner-tutorial),
which documents progress, Review Extracted Exam and creation as a draft before
candidates see it; [NoteAI](https://note-ai.xyz/), a public-page check only; and
[ExamFlow](https://examflow.app/en/gcse-a-level-revision), whose public page
labels AI marks as indicative and says official papers and mark schemes are not
included. No logged-in flows were inspected, no learner material was uploaded,
vendor claims were not independently verified, and coverage is not exhaustive.
Only the principle of an explicit pending/review state before a draft save was
adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small
feature/state fix: real material, idea sentence, swap check, relevant feature
and app wait/state guidance, step-15 checks, and the scheduled-loop and
Appendix D loop rows. Branding, SEO, paywall, swarm and motion sections were
skipped as irrelevant. The swap check leaves the behavior tied to this learner's
own draft, selected subject and Revise settings. No theme, signature move, font,
accent, radius or motion changed. No blind review was performed.

**Change.** `SaveExtractedInput` names the existing save input, and a
`saveInFlight` ref guards a new `saveExtracted` wrapper around the unchanged
`saveExtractedOnce` body. The wrapper uses `busy="save"`, rejects a second
concurrent call and rejects a save during an unrelated read operation. It sets
Saving status only when questions exist, preserving the existing empty-result
message. The confirmation container exposes `aria-busy`; Save and Discard are
disabled, checkboxes are disabled, reference inputs are read-only, and Discard
also checks the ref before clearing state. The catch path says that saving could
not be completed, preserves the existing input and confirmation state, and asks
the learner to check Your papers before retrying. Successful-save clearing and
all confirmation/proof decisions remain as they were.

**Verification.** Before the production edit, the new source contract was
intentionally red: 1 failed and 10 passed in `tests/mobile-exam-ui.test.ts`.
After the edit, that file passed 11/11 and the related paper suites passed 57/57
tests in five files: `mobile-exam-ui`, `ai-path-hardening`, `official-papers`,
`pdf-replacement` and `paper-source-text`. Both `npm run type-check` and
`npm run type-check:strict` passed. Full `npm run lint:check` passed with zero
warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and
`git diff --check` passed. The existing Chromium
`e2e/paper-photo-batch.spec.ts` journey passed (1 test, 20.2s) against a fresh
local dev server, which was stopped afterwards. No unintended files appeared in
`git status` from the server or test run.

**Not confirmed.** Full `npm run verify`, production build, performance budget,
real-provider behavior, slow-network, no-script, screen-reader, physical-device,
CI and staging checks were not run. The bundled official-paper manifest is empty,
so the recognised-match/open-confirmation browser branch was not exercised.
Actual double-click prevention and save-failure recovery were not browser-tested;
the new guard is covered by the source contract, type checks and lint only. No
new-state screenshots or real AI provider test were produced. No new data, AI
send, integration or permission was added.

**Parked work.** One-click restoration, zero-confirmed official-paper save
semantics, and a recognised-match/open-confirmation browser fixture remain
parked. That fixture should delay the save, attempt a second Save and Discard,
and inject a failure while asserting preserved references and honest status.
Next parked item: Henry's integration decision for the existing local work and a
quiet-machine final production verify.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 5
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion or other external service write, commit, push, merge,
deploy or publish was made. Files changed in this round:
`src/app/papers/page.tsx`, `tests/mobile-exam-ui.test.ts`, this design log and
the agent `BACKLOG.md`. Earlier R17-R26 work remains uncommitted and was
preserved.

## Round 28 (19 December 2026): paper finishing stays single-flight and recoverable

**Done.** The paper-session Finish and Back actions now share one in-flight
guard. A second action cannot enter while the asynchronous checkpoint and paper
writes are pending. If the local finish fails, Paper complete stays open, an
alert explains that the paper and answers are still available, and both actions
become retryable instead of leaving Saving stuck. The existing writes and all
provider, storage, schema, network, confirmation and trust rules are unchanged.

**Idea sentence.** Finishing a paper should behave like closing an exam booklet:
the learner's work stays visible until Revise has recorded the close, and a
failed close leaves a clear way back rather than a disabled dead end.

**Evidence and cut line.** Code inspection showed that `finish` relied only on
the React `finishing` state, so two calls before a render could both pass the
check. It also had no catch or finally path: a rejected checkpoint or paper
write could leave `finishing=true` and the completion actions disabled.
`src/data/repository.ts` shows that `savePaper` awaits the local write and then
enqueues it, so this is a real asynchronous state risk, not a screenshot-only
claim. The smallest safe slice is the existing `PaperSession` finish handler and
its completion actions. The separate `ExamConditionMode` already has a ref
guard; no parser, save semantics, provider, storage, schema, network or proof
rule was changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/)
check at about 03:11 UTC on 19 December returned HTTP 503 and its
temporary-offline page, so no Inspicado product screen is claimed. A broad
public search covered direct past-paper products and adjacent study tools.
Pages actually opened and read were [MasteryMind past papers](https://masterymind.co.uk/features/past-papers),
[Save My Exams past papers](https://www.savemyexams.com/study-tools/past-papers/)
and [Momentum Studies](https://www.momentumstudies.com/). MasteryMind asks
learners to check extracted text and keep originals, and says extraction or
marking can fail; Save My Exams describes timed papers and reviewing answers;
Momentum describes timed mocks and review tools. No logged-in flows, uploads or
form submissions were inspected, vendor claims were not independently verified,
and coverage is not exhaustive. Only the general principle of visible recovery
and preserved work was adapted; no branding, assets, screens or wording were
copied.

**Design check.** The installed skill was read at revision 34. This was a small
feature/state fix: real material, idea sentence, swap check, relevant feature
and app wait/state guidance, step-15 checks, and the scheduled-loop and
Appendix D loop rows. The always-tier phone and desktop captures were looked at
as images. Branding, SEO, paywall, swarm and motion sections were skipped as
irrelevant. The existing Revise closure and danger alert were retained rather
than adding a generic modal or spinner; no theme, signature move, font, accent,
radius or motion changed. The swap check keeps the behavior tied to this
learner's own paper session and local Revise store. No blind review was performed.

**Change.** `finishInFlight` is a ref guard around the existing async `finish`
handler. `finishError` holds a plain-language failure message; try/catch/finally
clears the guard and re-enables the actions after failure. The actions container
exposes `aria-busy`, and the error uses `role="alert"` with the existing danger
text style. Successful navigation and the existing checkpoint/paper writes are
unchanged. No new data, AI send, integration or permission was added.

**Verification.** Before the production edit, the new source contract was
intentionally red: 1 failed and 11 passed in `tests/mobile-exam-ui.test.ts`.
After the edit, that file passed 12/12 and the related paper suites passed
58/58 tests in five files: `mobile-exam-ui`, `ai-path-hardening`,
`official-papers`, `pdf-replacement` and `paper-source-text`. Both type checks
passed. Full ESLint passed with zero warnings, and `git diff --check` passed.
The new Chromium `e2e/paper-finish.spec.ts` journey passed after two initial
fixture-only ambiguous-selector failures were corrected: it forces an IndexedDB
paper-write failure, checks the alert and preserved completion screen, restores
the write and verifies a successful retry. The existing source-recovery and
failed-extraction Chromium journeys also passed, 3 related browser tests in
total. The final new journey passed in 23.5s; the two existing journeys passed
in 33.8s. The 390px and 1440px error captures were inspected, and both viewport
overflow assertions passed. The test server was stopped.

**Not confirmed.** Full `npm run verify`, production build, performance budget,
real-provider behavior, slow-network, no-script, screen-reader, physical-device,
CI and staging checks were not run. Actual rapid double-click prevention and
delayed-success timing were not browser-tested; the ref guard has source-
contract, type and lint coverage only. The browser journey does exercise failure
and successful retry with a fixture, not a real learner record or provider. No
real screen-reader or physical-device result is claimed.

**Parked work.** Henry's integration decision and a quiet-machine final
production verify remain next. A delayed paper-finish fixture should hold the
local write, attempt a second Finish or Back action, release it and inject a
failure; that fixture is still needed for actual double-click evidence. Earlier
parked items, including zero-confirmed official-paper semantics and one-click
restoration, remain unchanged.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated;
cost not measured and no accepted-rate threshold is set. OpenBot reported 4
skipped runs at the start because the last run had not finished; the routine was
not changed. No Notion or other external service write, commit, push, merge,
deploy or publish was made. Files changed in this round:
`src/app/papers/page.tsx`, `tests/mobile-exam-ui.test.ts`, new
`e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`.
Earlier R17-R27 work remains uncommitted and was preserved.

## Round 29 (19 December 2026): delayed paper-finish browser evidence

**Done.** A second Chromium journey now holds the local paper write, fires Back and Finish together, and checks that only one write is pending while Paper complete stays open. Releasing the write closes the paper once and marks it practised. This is test-only work; the production page and all save, AI, storage, schema, network, confirmation and trust rules are unchanged.

**Idea sentence.** Closing an exam booklet should be observable under a slow local write: the learner sees one pending close, cannot start a second, and gets one clear result when the write finishes.

**Evidence and cut line.** R28 proved failure recovery in Chromium but left rapid Finish/Back actions and delayed-success timing unexercised. The smallest safe slice was the existing `e2e/paper-finish.spec.ts`, using the real onboarding, paper session, IndexedDB repository and completion actions. No product behaviour needed to change.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at about 03:32 UTC on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado product screen is claimed. Broad public searches covered direct past-paper marking, timed mocks and adjacent revision tools. Pages opened and read one by one were [OmniStudy](https://www.omnistudy.co.uk/), [Studlo smart revision](https://studlo.app/smart-revision), [BrightRevision past papers](https://brightrevision.co.uk/students-pastpapers.html), [MoxStudy](https://moxstudy.com/) and [MasteryMind past papers](https://masterymind.co.uk/features/past-papers). MasteryMind's prepared, no-account example feedback was also opened; it shows a suggested practice mark, a corrective next attempt and an explicit statement that the example is not an official grade. OmniStudy labels its demo as scripted sample data; no AI marking form was submitted. No logged-in flows, uploads or learner forms were inspected, vendor claims were not independently verified, and coverage is not exhaustive. Only the general principles of visible pending feedback, preserved work and a clear next step were adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small test-only fix: real material, idea sentence, swap check, relevant feature and app wait/state guidance, step-15 Always and Loop tiers, and the Appendix D loop row. The step-4 Floor rules were retained: no invented facts, visible focus and disabled states, no sideways scroll, and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius or motion changed. The swap check keeps the evidence tied to this learner's own paper and local Revise store. No blind review was performed.

**Change.** `holdPaperPutSuccess` tags the fixture's IndexedDB paper requests and holds their success listeners behind a manual gate. The new journey fires Back and Finish in one browser task, waits for one paper put, checks that Paper complete remains visible and both actions are disabled, and captures the pending state at 390px and 1440px. It then releases the gate and checks one successful return to Your papers with the paper marked practised and no error alert. The existing forced-failure and successful-retry journey is unchanged. The fixture restores both IndexedDB prototypes in `finally`.

**Verification.** Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings. The final Chromium run passed both paper-finish journeys in 28.5 seconds: failure/retry in 10.4 seconds and delayed rapid-action coverage in 9.2 seconds. The first pending-phone capture missed the actions below the fold; the fixture was corrected to scroll them into view and the complete two-test run passed again. The final 390px and 1440px pending captures and the failure/retry captures were inspected as images, and all overflow assertions passed. Related unit tests passed 58/58 in five files. `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The test server was stopped.

**Not confirmed.** Full `npm run verify`, production build, performance budget, real-provider behaviour, slow-network, no-script, screen-reader, physical-device, CI and staging checks were not run. The new journey proves one user-visible pending write during rapid actions, but the disabled controls also prevent a second click, so it does not isolate the ref guard from disabled-button behaviour. The ref in isolation remains source-contract, type and lint coverage only. Delayed failure injection was not added; the existing journey covers immediate failure and retry. No real learner record or provider was used.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. A recognised-match/open-confirmation fixture for R27 still needs an official-paper fixture because the bundled manifest is empty. Zero-confirmed official-paper save semantics and one-click restoration remain parked for Henry's decision or new evidence.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 6 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R28 work remains uncommitted and was preserved.

## Round 30 (19 December 2026): a failed paper finish keeps its resume point

**Done.** Paper-session finishing now preserves the learner's resume checkpoint until the paper save succeeds. Reaching Paper complete no longer clears it. If the paper write fails, the completion screen, answers and checkpoint remain available for retry or resume. If only checkpoint cleanup fails, the alert says the paper was saved and retry clears the checkpoint without writing the paper again. The existing single-flight guard, controls, repository methods, AI, schema, network, confirmation and trust rules remain; only the finish ordering and cleanup changed.

**Idea sentence.** Closing an exam booklet should leave a bookmark until the close is safely recorded, so a failed close never sends the learner back to an empty desk.

**Evidence and cut line.** Code inspection found two checkpoint clears: the effect ran when `current` became undefined, and `finish` cleared the checkpoint before `store.addPaper`. R28 and R29 added a visible error and single-flight guard but did not preserve the resume point. `src/data/repository.ts` shows that `savePaper` awaits the local paper write and then enqueues it, while the checkpoint is separate metadata. The smallest safe slice was the existing `PaperSession` effect and finish handler plus its browser fixture. The feature card was written before the production edit and read back against the result. No parser, provider, schema, network or proof rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at about 03:48 UTC on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado product screen is claimed. Broad public searches covered direct past-paper marking, timed mocks and adjacent revision tools. Pages opened and read one by one were [Feedback Flows exam paper marking](https://feedbackflows.org/exam-paper-marking), its [view-only demo](https://feedbackflows.org/demo), its [GCSE review example](https://feedbackflows.org/ai-marking-for-uk-schools#gcse-example), [The Learning Mate AI marking](https://thelearningmate.com/ai-marking) and [Revise Track](https://revisetrack.com/). The demo explicitly labels its data as samples and disables AI marking, generation, uploads and saving. The public pages describe teacher review before release, checking marks before publishing, and a durable past-paper log. No signed-in learner flows, uploads or form submissions were inspected; vendor claims were not independently verified, and coverage is not exhaustive. Only the principles of visible pending/review states and preserved work were adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small feature/state fix: real material, idea sentence, swap check, the feature-design and app wait/state guidance, step-15 Always, Feature and Loop tiers, and the Appendix D loop row. The step-4 Floor rules were retained: no invented facts, visible focus and disabled states, no sideways scroll, and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. The existing Revise closure and danger alert were retained rather than adding a generic modal or spinner; no theme, signature move, font, accent, radius or motion changed. The swap check keeps the behavior tied to this learner's own paper and local Revise store. No blind review was performed.

**Change.** The checkpoint effect now clears only an empty question list, not the completion screen. `finish` awaits `store.addPaper` before `clearRevisionCheckpoint`. A `paperSaveCompleted` ref records a successful paper write so a cleanup-failure retry cannot save the paper twice. The cleanup error is worded separately from a paper-save failure. The existing `finishInFlight` guard, `aria-busy`, disabled actions and `role="alert"` remain. The browser helper reads the real IndexedDB checkpoint metadata; the cleanup fixture counts paper writes and fails only the checkpoint metadata write.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 12 passed in `tests/mobile-exam-ui.test.ts`. After the edit, that file passed 13/13 and the related suites passed 64/64 tests in six files: `mobile-exam-ui`, `ai-path-hardening`, `official-papers`, `pdf-replacement`, `paper-source-text` and `revision-checkpoint`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The final Chromium run passed all three `e2e/paper-finish.spec.ts` journeys in 35.5 seconds: immediate paper-save failure and retry with the checkpoint preserved then cleared; delayed rapid Finish/Back actions with one pending write and one success; and checkpoint-cleanup failure and retry with exactly one paper write. The 390px and 1440px error, pending and cleanup captures were inspected as images, and every overflow assertion passed. The test server was stopped, and no unintended files appeared in `git status`.

**Not confirmed.** Full `npm run verify`, production build, performance budget, real-provider behavior, slow-network, no-script, screen-reader, physical-device, CI and staging checks were not run. Delayed paper-save failure injection was not added; the browser covers immediate paper-save and checkpoint-cleanup failures. The rapid-action journey still does not isolate the ref guard from disabled-button behavior. No real learner record or provider was used.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. A recognised-match/open-confirmation fixture for R27 still needs an official-paper fixture because the bundled manifest is empty. Zero-confirmed official-paper save semantics and one-click restoration remain parked for Henry's decision or new evidence. Delayed paper-save failure injection and isolated ref-guard evidence remain open.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/app/papers/page.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R29 work remains uncommitted and was preserved.

## Round 31 (19 December 2026): paper Exit protects unsubmitted work

**Done.** Practising a paper no longer discards unsubmitted answers, a chosen option or opened help silently when the learner presses Exit. If any of that work exists, an inline confirmation keeps the question and draft visible. Keep working closes the confirmation, preserves the input and returns focus to Exit. Only the explicit Exit paper action leaves and discards that unsubmitted work; submitted answers remain saved. With no unsubmitted work, Exit still leaves immediately. The safe action is first and primary at phone and desktop widths. The navigator now says “draft in this session” for paper, while practice keeps “draft saved” for its device-persisted drafts.

**Idea sentence.** Leaving a paper should feel like closing an exercise book with a bookmark: the learner chooses whether to keep writing or explicitly discard the loose page, rather than losing it to one stray tap.

**Evidence and cut line.** `PaperSession` held `questionDrafts` only in memory and its header Exit called `onExit` directly. QuestionNavigator labelled those drafts as saved even though a full reload loses them, so this round also scopes the paper label to the mounted session without changing practice's device-persisted wording. `ExamConditionMode` already had an inline exit confirmation, so the smallest consistent fix was the existing paper header and draft state, not a new dialog system or storage format. The repository's `docs/review-2026-11-09-practice-draft-lifecycle.md` explicitly leaves durable paper drafts for account-scoped IndexedDB metadata with visible save failure and a guarded migration; this round does not substitute another localStorage format. No schema, repository, AI, network, confirmation, save or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at about 04:06 UTC on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado product screen is claimed. Broad public searches were used only to discover direct and adjacent products. Pages opened and read one by one were [ExamReady](https://www.examready.ai/), whose public page describes auto-saving answers and saving drafts; [MarkIt](https://www.markitapp.co.uk/), whose public page describes teacher checking before marks are released; [ExamAI Tutor](https://examaitutor.com/), which redirected to the already inspected [MoxStudy](https://moxstudy.com/) and is not claimed as separate ExamAI evidence; and [Top Marks AI](https://www.topmarks.ai/), whose public snapshot was truncated. No signed-in flows, uploads, marking forms or other learner submissions were inspected. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principles of preserved work and confirmation before release or discard were adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small feature/state fix: real material, idea sentence, swap check, relevant feature and app wait/state guidance, step-15 Always, Feature and Loop tiers, and the Appendix D loop row. The step-4 Floor rules were retained: no invented facts, visible focus, labelled controls, no sideways scroll and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The first phone capture put the destructive action first; the order and emphasis were corrected, then the complete browser file was rerun. The final swap check keeps the behaviour tied to this learner's own paper and local draft, not a generic modal. No blind review was performed.

**Change.** `hasUnsubmittedWork` reads the existing per-question drafts, including answer text, choice and support metadata. `requestExit` opens the confirmation only when that work exists. The labelled group names the consequence, Keep working receives focus on open, and cancelling returns focus to the header Exit button. Keep working is the primary action and appears first in both layouts. An optional `draftPersistence` navigator setting defaults to the existing device-saved wording; paper passes `session`, producing “draft in this session” in the live count and question state. The new Chromium journey covers a typed answer, the session-only label, draft preservation through cancel, focus return, explicit discard, an empty-draft exit and 390px/1440px overflow. Source contracts pin the safe action's primary variant and the paper/session label split.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 13 passed in `tests/mobile-exam-ui.test.ts`. After the final edit, that file passed 14/14 and the related suites passed 66/66 tests in seven files: `mobile-exam-ui`, `question-navigation`, `ai-path-hardening`, `official-papers`, `pdf-replacement`, `paper-source-text` and `paper-topic-mapping`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The final production build completed through Playwright's webServer command. The final Chromium run passed all four `e2e/paper-finish.spec.ts` journeys: the existing immediate save failure/retry (8.5s), delayed rapid-action success (7.0s), new exit guard and session label (7.3s), and existing checkpoint-cleanup retry (6.9s). The final 390px and 1440px exit captures were inspected as images after the safe-action and label corrections, and every overflow assertion passed. The test server was stopped, and no unintended files appeared in `git status`.

**Not confirmed.** Full `npm run verify` and the performance budget were not run as a complete gate, although the production build used by the browser run passed. Real-provider behaviour, slow-network, no-script, screen-reader, physical-device, CI and staging checks were not run. Delayed paper-save failure injection and the recognised-match/open-confirmation fixture remain unrun; the rapid-action journey still does not isolate the ref guard from disabled buttons. A full refresh still does not preserve unsubmitted paper drafts; this round guards the header Exit only. The completion screen's Finish and Back actions retain their existing draft-discard semantics and were not changed. No real learner record or provider was used.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. Durable paper drafts need the documented IndexedDB metadata design, explicit save-failure status and guarded migration, with Henry's approval before schema or storage work. Whether the completion screen's Finish and Back actions should also warn about remaining session drafts is a separate product decision; their contract was not changed here. The recognised-match fixture, zero-confirmed save semantics, one-click restoration, delayed failure injection and isolated ref-guard evidence remain open as before.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 5 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/app/papers/page.tsx`, `src/components/QuestionNavigator.tsx`, `tests/mobile-exam-ui.test.ts`, `tests/question-navigation.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R30 work remains uncommitted and was preserved.

## Round 32 (19 December 2026): help-only paper drafts stay visible

**Done.** Opening a hint or repair teaching now marks the paper question as a draft in the navigator even when the learner has not typed an answer or chosen an option. The navigator and the header Exit guard use the same predicate, so the screen no longer says there is no draft while Exit warns that opened help will be discarded. Keep working still preserves the question and its support state. No draft storage, save, timer, completion, schema, network or trust behavior changed.

**Idea sentence.** A learner who has opened a helping hand has already started the question; the interface should show that work before asking whether to throw it away.

**Evidence and cut line.** `QuestionDraft` stores `hintTier` and `repairTeachingSeen` alongside answers and `choice`. R31 included those fields in `hasUnsubmittedWork`, but the separate `drafted` array only checked answers and choices. Practice already treats support-only records as drafts when writing its local draft store. The smallest consistent fix was to make paper's `drafted` array include the same support fields and derive `hasUnsubmittedWork` from that array. This is a display and state-consistency fix only; it does not make paper drafts durable across refresh and does not alter the parked completion-screen contract.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at about 04:35 UTC on 19 December returned HTTP 503 and its temporary-offline page, so no Inspicado product screen is claimed. Broad public web searches were used to discover direct and adjacent products. Pages opened and read one by one were [MarkScheme](https://markscheme.app/), whose public page shows a starting-point disclosure, a disabled check until input, worked feedback and an explicit illustrative-AI label; and [AI Marking](https://aimarking.ai/), whose public page describes step-by-step help, paper and mark-scheme upload, and feedback. No sign-in, upload, marking form or learner submission was completed, and vendor claims were not independently verified. Coverage is not exhaustive. Only the general principle of making support and preserved work visible was adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small feature/state fix: real material, idea sentence, swap check, relevant feature and app wait/state guidance, and step-15 Always and Feature tiers were applied. The Floor rules were retained: no invented facts, labelled controls, visible focus, no sideways scroll and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check keeps the behavior tied to this learner's own paper and local support state, not a generic modal or a new storage format. No blind review was performed.

**Change.** `drafted` now checks answer text, a non-null choice, `hintTier` and `repairTeachingSeen`; `hasUnsubmittedWork` is `drafted.some(Boolean)`. The existing session-only navigator label and Exit confirmation are unchanged. The source contract in `tests/mobile-exam-ui.test.ts` pins both support fields and the shared predicate. The existing Chromium exit journey now opens a hint before typing, checks the visible draft count and Exit confirmation, chooses Keep working, and then continues through answer preservation, explicit discard and empty-draft exit.

**Verification.** The related Vitest run passed 66/66 tests in seven files: `mobile-exam-ui`, `question-navigation`, `ai-path-hardening`, `official-papers`, `pdf-replacement`, `paper-source-text` and `paper-topic-mapping`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The production build completed through Playwright's webServer command. The focused Chromium journey passed in 6.4 seconds (51.5 seconds including startup), including the hint-only assertions and 390px/1440px overflow checks. The final phone and desktop captures were inspected as images. The test server was stopped.

**Not confirmed.** Full `npm run verify` and the performance budget were not run as complete gates in this round. The other three paper-finish journeys were not rerun; their earlier R28-R30 results remain separate evidence. Real-provider behavior, slow-network, no-script, screen-reader, physical-device, CI and staging checks were not run. Delayed paper-save failure injection, the recognised-match/open-confirmation fixture and isolated ref-guard evidence remain open as before. A full refresh still does not preserve unsubmitted paper drafts, and completion-screen Finish/Back semantics are unchanged. No real learner record or provider was used.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. Durable paper drafts still need the documented account-scoped IndexedDB metadata design, explicit save-failure status and guarded migration, with Henry's approval before schema or storage work. The completion-action contract, recognised-match fixture, zero-confirmed save semantics, one-click restoration and delayed failure injection remain parked or open for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 9 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/app/papers/page.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R31 work remains uncommitted and was preserved.

## Round 33 (19 December 2026): full-exam Exit keeps the safe action first

**Done.** Pressing End session during a started full exam now leaves immediately when every answer is blank. When any non-blank answer exists, an inline labelled confirmation appears instead. Keep working is first and primary, receives focus, preserves the answer and returns focus to the header End session button when cancelled. Only the explicit End session action discards an answered run. No timer, marking, save, storage, schema, network or trust rule changed.

**Idea sentence.** Leaving a timed paper should protect the learner's work before protecting the interface's preference for a dramatic red button: keep writing is the easy choice, and throwing the page away is deliberate.

**Evidence and cut line.** R31 protected the separate PaperSession Exit, but `ExamConditionMode` still made its destructive End session action primary, offered no focus restoration and asked for confirmation even when there was no answer to lose. The existing `unansweredQuestionCount` and `questionHasAnswer` contract already distinguishes blank written answers and MCQ choices, so the smallest safe slice was the existing full-exam header and inline panel. No new dialog system, durable draft format or submission behavior was introduced.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 04:47 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct past-paper marking, timed mocks and adjacent revision tools. Pages opened and read one by one were [Exam Genius](https://www.exam-genius.com/), [StudyPDF AI exams](https://studypdf.net/ai-exams), [ReMarkAble AI GCSE mock marking](https://remarkableai.co.uk/gcse-mock-exam-marking) and [Save My Exams past papers](https://www.savemyexams.com/study-tools/past-papers/). Exam Genius's public product tour was followed from subject selection to board and paper selection (steps 1 and 2 of 4); Generate was not pressed. StudyPDF describes optional timing and hand-in feedback, ReMarkAble describes timed practice and answer upload, and Save My Exams describes timed conditions and answer review. No sign-in, upload, marking form, payment or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principles of explicit hand-in, preserved work and a clear safe exit were adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small feature/state fix: real material, idea sentence, swap check, relevant feature and app wait/state guidance, and step-15 Always and Feature tiers were applied. The Floor rules were retained: no invented facts, labelled controls, visible focus, no sideways scroll and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check keeps the behavior tied to this learner's own timed paper and local answers, not a generic modal. No blind review was performed.

**Change.** `hasUnsubmittedAnswers` derives from the existing unanswered count. `requestExit` bypasses the confirmation only for an empty run. The header button now exposes `aria-expanded` and `aria-controls`; the inline group has an accessible title. A ref and effect move focus to Keep working on open and back to the header button on cancel. Keep working uses the primary variant and appears first in both layouts, while End session is secondary. The source contract and Chromium journey cover the empty state, answer preservation, focus, explicit discard and narrow-screen reachability.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 14 passed in `tests/mobile-exam-ui.test.ts`. After the edit, that file passed 15/15 and the related run passed 27/27 tests in four files: `mobile-exam-ui`, `exam-conditions`, `paper-outcome-steering` and `question-navigation`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The production build completed through Playwright's webServer command. The final focused Chromium journey passed in 13.2 seconds (1.4 minutes including startup), covering empty exit, a typed answer, focus and preservation through Keep working, explicit discard, 390px/1440px overflow and the scrolled phone action row. The initial phone, scrolled phone and desktop captures were inspected as images. The test server was stopped.

**Not confirmed.** Full `npm run verify` and the performance budget were not run as complete gates. The other paper-finish journeys, the existing full-exam workflow spec and full-exam submit/marking failure paths were not rerun. The seeded browser question was written-answer based; the MCQ branch was not exercised in this run. Real-provider behavior, slow-network, no-script, screen-reader, physical-device, CI and staging checks were not run, and no real learner record or provider was used.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. Durable paper drafts still need the documented account-scoped IndexedDB metadata design, explicit save-failure status and guarded migration, with Henry's approval before schema or storage work. The completion-action contract, recognised-match fixture, zero-confirmed save semantics, one-click restoration and delayed failure injection remain parked or open for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/ExamConditionMode.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R32 work remains uncommitted and was preserved.

## Round 34 (19 December 2026): full-exam MCQs keep native keyboard behavior

**Done.** Full-exam multiple-choice options now use the same single tab stop and Arrow/Home/End keyboard behavior as practice. Focus moves with the selection and wraps at both ends, and the chosen answer survives Keep working. No timer, marking, save, storage, schema, network or trust rule changed.

**Idea sentence.** A timed paper should not make a learner relearn basic keyboard controls: the exam uses the same familiar radio-group behavior as the rest of Revise.

**Evidence and cut line.** `QuestionRunner` already implements a roving tabindex with the pure `radioMove` helper, and `tests/radio-navigation.test.ts` pins its arrow, wrapping, Home and End rules. `ExamConditionMode` instead rendered every MCQ option as a separate tab stop with no arrow-key handler. R33 had explicitly left MCQ browser coverage unrun. The smallest safe slice was the existing full-exam option list plus a regression contract and one private-fixture browser journey. No new dialog, draft format, question content or submission behavior was introduced.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 05:01 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct past-paper marking, timed mocks and adjacent revision tools. Pages opened and read one by one were [ExamReady](https://www.examready.ai/), [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/), [ReviseMRCEM](https://revisemrcem.com/app) and [ExamSolutions interactive papers](https://app.examsolutions.net/interactive-papers). ExamReady describes auto-saving and drafts, Save My Exams describes saving answers to return later or completing a timed paper in one go, and ReviseMRCEM describes save/resume, auto-submit and answer review. ExamSolutions' public page only describes uploaded-paper marking; no flow was entered. No sign-in, upload, marking form, payment or learner submission was completed. These pages supported only the general principles of preserved work and timed review; the keyboard fix came from Revise's own existing practice pattern, not a copied competitor flow. Vendor claims were not independently verified and coverage is not exhaustive.

**Design check.** The installed skill was read at revision 34. This was a small accessibility fix: real material, idea sentence, swap check, the relevant app keyboard/state guidance, and step-15 Always and Feature checks were applied. The Floor rules were retained: no invented facts, labelled controls, visible focus and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check keeps the behavior tied to this learner's timed paper and the existing radio semantics, not a generic custom widget. This was deliberately a solo small fix; no blind review was performed.

**Change.** `ExamConditionMode` now reuses `radioMove` and an option-ref array. Only the checked option, or the first before a choice, is in the tab order. Arrow keys move and wrap, Home and End jump, and focus follows the new selection; submitting still disables the controls. The existing practice component and pure helper were reused unchanged. The browser fixture adds a private three-option question only inside its own test profile and does not submit it or alter authored content or trust records.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 5 passed in `tests/radio-navigation.test.ts`. After the edit, that file passed 6/6 and the related run passed 25/25 tests in `exam-conditions`, `mobile-exam-ui` and `paper-outcome-steering`. Both `npm run type-check` and `npm run type-check:strict` passed after the final test edit, and full `npm run lint:check` passed with zero warnings. `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts). The production build completed through Playwright's webServer command. The focused Chromium journey passed in 6.2 seconds (1.1 minutes including build and startup), covering initial tab stops, ArrowDown and ArrowLeft wrapping, End and Home, focus movement, and selected-answer preservation through the Exit confirmation at 390px. `git diff --check` passed and the test server exited cleanly.

**Not confirmed.** Full `npm run verify` and the performance budget were not run as complete gates. The other paper-finish journeys and full-exam submit/marking failure paths were not rerun. A keyboard browser journey is not a real screen-reader or physical-device pass. Real-provider behavior, slow-network, no-script, CI and staging checks were not run, and no real learner record or provider was used. Partial-save retry identity in the full-exam marking loop remains unverified; no attempt or mistake identity was changed in this round.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. Durable paper drafts still need the documented account-scoped IndexedDB metadata design, explicit save-failure status and guarded migration, with Henry's approval before schema or storage work. The completion-action contract, recognised-match fixture, zero-confirmed save semantics, one-click restoration and delayed failure injection remain parked or open for the reasons already recorded. Full-exam retry after a partially completed marking loop needs separate fault-injection evidence and an identity/idempotency decision, not an untested storage edit bundled into this keyboard fix.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/ExamConditionMode.tsx`, `tests/radio-navigation.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R33 work remains uncommitted and was preserved.

## Round 35 (19 December 2026): full-exam submit recovery pauses automatic retries

**Feature card written before code.** **Job:** when a full-exam submit fails, keep the learner's answers visible and stop the clock from firing another automatic submit every second until the learner explicitly chooses to retry. **Evidence:** code inspection proves the repeat path because the timer effect restarts when `submitting` becomes false while `result` is still null; learner benefit remains a hypothesis until the forced-failure browser journey passes. **Entry:** the existing full-exam question or Review and submit screen. **Happy path:** submit, show marking progress, then show the result. **Failure path:** keep the clock and answers mounted, pause only automatic submitting, focus a plain-language alert, and offer Review answers and retry. **Data:** no new data, schema, identity, network, AI, save or trust rule; the existing attempt writes remain unchanged. **Cut line:** do not change manual-retry attempt identity or idempotency in this round because that needs separate evidence and Henry's decision. **Pass check:** one forced IndexedDB attempt-write failure produces one attempt write, no further automatic writes while the alert is open, preserved input, a focused alert and an explicit retry route.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 05:15 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public web searches covered direct timed-mock and marking products plus adjacent practice-test tools. Pages opened and read one by one were [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/), [ReMarkAble AI GCSE mock marking](https://remarkableai.co.uk/gcse-mock-exam-marking), [MockTestZone features](https://www.mocktestzone.in/features) and [PocketNote Practice Test Maker](https://pocketnote.app/tools/practice-test-maker). Save My Exams describes saved answers and timed completion, ReMarkAble describes answer submission and feedback, MockTestZone describes auto-save and session recovery, and PocketNote describes browser-kept answers and hand-in at zero. No sign-in, upload, marking form, payment or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principles of preserved work, visible recovery and explicit hand-in were adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This is a small app-state fix using real code evidence, the feature-design and app wait/state guidance, and step-15 Always and Feature checks. The step-4 Floor rules are retained: no invented facts, a labelled alert and controls, visible focus, preserved input, no sideways scroll and honest reporting of unchecked evidence. Branding, SEO, paywall, swarm and motion sections are skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changes are planned. The swap check stays tied to this learner's timed paper and local answers rather than a generic error modal. No blind review is claimed.

**Smallest slice before verification.** Add a ref that pauses only automatic submit calls after a failure while the clock continues to render, reset that pause only for an explicit manual submit, replace the raw error with cautious recovery copy, focus the alert, and label the existing review action for retry. Add a source contract and a private-fixture Chromium fault-injection journey. Manual-retry identity and partial-save idempotency remain parked.

**Done.** A failed full-exam submit no longer triggers another automatic submit every second. The clock continues to render, the answers stay mounted, and only an explicit manual submit clears the recovery pause. A focused alert explains that some answers may already be saved and points to review history before retry. Review answers and retry leads to the existing review screen, where Try submitting again is explicit. Failure-state Exit and review copy no longer claims that no answers were counted or that answers cannot be edited. No marking, attempt identity, save, storage, schema, network, AI or trust rule changed.

**Idea sentence.** A failed hand-in should leave the learner's paper on the desk with one clear way to pick it up, not quietly stamp it again while they read the error.

**Change.** `autoSubmitPaused` guards both the timer callback and timed-out calls to `finishExam`; only a manual call resets it, and `startExam` initialises it. The catch path sets the pause and uses cautious fixed recovery copy instead of exposing a raw storage error. `sessionErrorRef` focuses the alert. The existing ReviewAnswers component receives `retryAvailable`, which changes only its recovery copy and button label. The private Chromium fixture patches IndexedDB attempt writes and `Date.now` only inside its own browser profile, restores both in `finally`, and uses the private MCQ question already created for R34.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 15 passed in `tests/mobile-exam-ui.test.ts`. After the final edit, the related run passed 34/34 tests in five files: `mobile-exam-ui`, `exam-conditions`, `radio-navigation`, `paper-outcome-steering` and `question-navigation`. Both type checks and changed-file ESLint passed. Full `npm run lint:check` initially raced with Playwright removing `test-results`; after the runner exited, the clean rerun passed with zero warnings. `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The final production build completed through Playwright's webServer command. The final focused Chromium journey passed in 13.1 seconds and the runner exited with code 0. It covered one forced attempt-write failure, exactly one attempt write followed by no automatic writes during a 2.2-second observation, preserved MCQ input, alert focus, failure-specific Exit copy, the explicit review route, editable-answer copy and a successful manual retry after restoring the write. Final 390px and 1440px captures were inspected as images and both overflow assertions passed. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,254 bytes gzip, only 2 bytes below the 2,345,000 raw budget and 5,746 below the 685,000 gzip budget. No budget file was changed.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate. The other paper-finish journeys, written-answer marking, real-provider behavior, slow-network, no-script, real screen-reader, physical-device, CI and staging checks were not run. The new journey fails the first attempt write in a one-question MCQ paper; it does not prove multi-question partial-save behavior, duplicate prevention on manual retry, or attempt/mistake idempotency. Its successful retry after restoring the fixture is recovery evidence, not identity evidence. No real learner record or provider was used, and no blind or real screen-reader review is claimed.

**Parked work.** Henry's integration decision and a quiet-machine final production verify remain next. Multi-question partial-save fault injection and the manual-retry identity/idempotency decision still need Henry; this round deliberately changes no attempt IDs or storage path. Route `/` has only 2 bytes of raw budget headroom, so the next shared-shell change needs measurement and the budget must not be raised without Henry. Durable paper drafts, the completion-action contract, recognised-match fixture, zero-confirmed save semantics, one-click restoration and delayed paper-save failure injection remain parked or open for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/ExamConditionMode.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R34 work remains uncommitted and was preserved.

## Round 36 (19 December 2026): full-exam written answers keep their prompts attached

**Idea sentence.** A timed written paper should keep each prompt attached to its answer box, so a learner using a screen reader hears the part and question they are answering rather than a repeated generic label.

**Evidence and cut line.** `ExamConditionMode` labels written boxes only as "Your answer" or "a answer" while the rendered prompt sits outside the control. MDN's official `aria-labelledby` guidance distinguishes a brief accessible name from longer descriptive content, so the smallest safe slice is a brief part name plus `aria-describedby` pointing at the existing rendered prompt. A separate blank-part counting issue was found: `questionHasAnswer` accepts any filled part, and question-level counting also feeds Exit, result and pacing analytics. That broader contract is parked rather than changing only one consumer. No visual, timer, marking, attempt identity, save, storage, schema, network or trust change is in this round's cut line.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 05:32 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct timed-mock and written-marking products plus adjacent online assessment platforms. [MockAce](https://mockace.co.uk/) was followed through its public guest lesson to written Questions, a Show mark scheme self-marking state and the Mock exams setup; its two written boxes used the same placeholder, which is not a pattern to copy. [Revision Genie](https://www.revisiongenie.com/) was read publicly and its Mock Exams tab was selected, showing a part-labelled written prompt and timed-mock examples; no form was submitted. [A* AI](https://astarai.co.uk/) was read publicly for its essay-marking and timed-mock positioning, but its vendor claims and testimonials were not verified. [Talview online essay tests](https://www.talview.com/online-essay-test) describes an email-invite and signed-in candidate flow, so no candidate screens were available. The official [MDN `aria-labelledby` reference](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-labelledby) was read for accessible-name and description behavior. No sign-in, upload, marking form, payment or learner submission was completed; vendor claims were not independently verified and coverage is not exhaustive.

**Design check.** The installed skill was read at revision 34. This is a small accessibility tweak using real code and browser evidence, the idea sentence, step-4 Floor rules, relevant feature and app-state guidance, the swap check, and step-15 Always, App and Feature checks. No new datum, integration, cost, tracker, permission or owner approval is needed. Branding, SEO, paywall, swarm and motion sections are skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics change is planned. The swap check stays tied to this learner's own timed paper and rendered prompts, not a generic input pattern. No blind review is claimed.

**Smallest slice before verification.** Give each written box a brief "Answer for part a" name, using its position when no label exists, and associate the existing rendered prompt through a stable id and `aria-describedby`. Add a source contract and a private two-part structured-question Chromium fixture that checks accessible names and descriptions, keyboard order, review preservation, phone and desktop overflow, and a local written-answer submit. The broader blank-part counting contract remains parked.

**Done.** Full-exam written answer boxes now have brief part-specific accessible names and their own rendered prompt as the accessible description. Labelled parts use names such as "Answer for part a"; unlabelled parts in a multi-part question use their position, while a single unlabelled part keeps "Your answer" and gains the prompt description. The visible layout, timer, marking, attempt identity, save, storage, schema, network, AI and trust behavior are unchanged.

**Change.** The written-part map now uses `partIndex`, a stable prompt wrapper id and `aria-describedby`. The existing `RichText` content is unchanged; only its flex classes move to the wrapper so the visual layout stays the same. The private Chromium fixture adds one two-part structured question and paper only inside its disposable browser profile.

**Verification.** Before the production edit, the new source contract was intentionally red at 1 failed and 16 passed in `tests/mobile-exam-ui.test.ts`. The pre-fix Chromium journey also failed for the intended reason: no textbox named "Answer for part a" existed. After the edit, that file passed 17/17 and the related run passed 43/43 tests in six files: `mobile-exam-ui`, `exam-conditions`, `radio-navigation`, `paper-outcome-steering`, `question-navigation` and `paper-run-breakdown`. Both type checks, full `npm run lint:check` with zero warnings, `npm run docs:integrity` (58 files, 48 routes, 64 scripts) and `git diff --check` passed. The production build completed through Playwright's webServer command. The final focused Chromium journey passed in 8.0 seconds (1.0 minute total) with runner exit code 0, covering both accessible names and descriptions, Tab order, answer preservation through Review and back, 390px and 1440px overflow, a written-answer submit, and exactly one saved attempt containing both original answers. The final phone and desktop captures were inspected as images and showed the same clean layout with no sideways scroll. The test server exited cleanly. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,254 bytes gzip, leaving 2 bytes raw and 5,746 bytes gzip headroom. No budget file was changed.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate. The other paper-finish journeys were not rerun. Real-provider behavior, slow-network, no-script, CI and staging checks were not run. Browser accessible-name and description assertions are not a real screen-reader or physical-device pass, and no blind review was performed. Multi-part blank-part semantics and partial-save manual-retry identity remain unverified; no identity or storage path changed.

**Parked work.** R36 found that `questionHasAnswer` treats a written question as answered when any one part has text. Review, result and pacing copy also use question-level blank counts, while Exit must continue to protect any existing draft. A single part-level contract across those consumers needs Henry's semantics decision and one multi-part fixture; changing only one screen would make the copy contradict the analytics. Henry's integration decision and a quiet-machine final production verify remain next. Route `/` still has only 2 bytes of raw budget headroom. Durable drafts, the completion-action contract, recognised-match fixture, zero-confirmed save semantics, one-click restoration and delayed paper-save failure injection remain parked for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 5 skipped runs at the start because the last run had not finished; the routine was not changed. Competitor research submitted no form or learner work; the written submit ran only against the disposable local fixture. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/ExamConditionMode.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R35 work remains uncommitted and was preserved.

## Round 37 (19 December 2026): full-exam MCQ groups keep their question attached

**Idea sentence.** A timed multiple-choice paper should keep the question attached to its choices, so a learner using a screen reader hears the actual prompt rather than a repeated generic instruction.

**Evidence and cut line.** The full-exam `radiogroup` had only the accessible name "Choose one answer". The official W3C Radio Group Pattern calls for the group to have a label referenced by `aria-labelledby` or specified with `aria-label`; Revise already had the keyboard behavior from R34, but the group name carried no question context. A read-only bank check found 3,982 authored questions, including 119 MCQs, and 0 of those MCQs took the repeated-stem branch. The smallest safe slice was therefore the existing full-exam stem and group only. Practice, repair-check and onboarding radio groups were not bundled into this round. No visual copy, timer, marking, attempt identity, save, storage, schema, network, AI or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 05:46:53 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct timed-mock products, adjacent practice-test tools and accessible radio-group guidance. The official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) was read for group labelling and keyboard behavior. [MockAce](https://mockace.co.uk/) was followed through its public guest lesson to Questions and then Mock exams; its question screen placed the question number, marks and prompt beside the choices, and no answer or form was submitted. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) was read as a public product page. No sign-in, upload, marking form, payment or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principle of keeping prompt context with the answer controls was adapted; no branding, assets, screens or wording were copied.

**Design check.** The installed skill was read at revision 34. This was a small accessibility tweak using real code and browser evidence, the idea sentence, step-4 Floor rules, relevant build guidance, the swap check, and step-15 Always plus relevant App keyboard checks. No new feature job, datum, integration, cost, tracker, permission or owner approval was introduced, so the Feature card and Lifecycle tiers were not triggered. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check stays tied to this learner's timed paper and rendered question, not a generic input pattern. No blind review or real screen-reader pass is claimed.

**Change.** `ExamQuestion` now records whether the shared repeated-stem rule applies and gives the existing rendered MCQ stem a stable id. When that rule does not hide the stem, the group uses `aria-labelledby` pointing to the visible prompt. The previous repeated-stem rendering and generic "Choose one answer" fallback remain unchanged for that edge case. The written-answer branch was not edited. The existing private Chromium MCQ fixture now looks for the group by its visible question and captures phone and desktop screens.

**Verification.** Before the production edit, the new source contract was intentionally red at 1 failed and 6 passed in `tests/radio-navigation.test.ts`. After the edit, the related run passed 45/45 tests in seven files: `radio-navigation`, `mobile-exam-ui`, `exam-conditions`, `question-display`, `paper-outcome-steering`, `question-navigation` and `paper-run-breakdown`. Both type checks passed. Full `npm run lint:check` passed on a separate rerun with zero warnings after the combined command timed out during lint. `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The final production build completed successfully. The focused Chromium journey passed in 16.4 seconds (56.0 seconds total) with runner exit code 0, covering the visible-prompt group name, three radios, initial tab stops, ArrowDown, ArrowLeft, End and Home, focus movement, selected-answer preservation through Keep working, and 390px/1440px overflow. The final phone and desktop captures were inspected as images and showed the same clean question and controls with no sideways scroll. The test server was stopped. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,255 bytes gzip, leaving 2 bytes raw and 5,745 bytes gzip headroom. No budget file was changed.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate. The pre-fix Chromium journey was not run: Playwright's build/server startup exceeded 300 seconds, and a manual start then found no completed production `BUILD_ID`; only the pre-fix source contract is claimed as red. Other paper-finish journeys were not rerun. Real-provider behavior, slow-network, no-script, real screen-reader, physical-device, CI and staging checks were not run. Browser accessible-name assertions and keyboard journeys are not a real screen-reader pass, and no blind review was performed.

**Parked work.** The next candidates are matching visible-prompt group names in `QuestionRunner` and the repair `QuickCheck`, plus native radio keyboard behavior for the onboarding diagnostic choice and that `QuickCheck`. Onboarding is in the root entry chunk, which still has only 2 bytes of raw headroom, so that fix needs a byte-neutral simplification with a measured budget or Henry's decision; the budget must not be raised to fit it. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine was not changed. Competitor research submitted no form or learner work, and the browser journey used only the disposable local fixture. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/ExamConditionMode.tsx`, `tests/radio-navigation.test.ts`, `e2e/paper-finish.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R36 work remains uncommitted and was preserved.

## Round 38 (19 December 2026): practice and repair choices keep their prompts attached

**Idea sentence.** A practice or repair choice should keep the learner's own question attached to the answers, so a screen-reader user hears the prompt rather than a repeated generic instruction.

**Evidence and cut line.** R37 fixed the full-exam group name but left `QuestionRunner` and the repair `QuickCheck` with only "Choose one answer". The official W3C Radio Group Pattern permits a visible label referenced by `aria-labelledby`; the smallest safe slice was therefore the existing rendered stems and groups, with the repeated-stem and empty-prompt fallbacks retained. This round deliberately did not change radio keyboard behavior: the repair check locks after its first choice, so adding arrow-key selection without an explicit interaction contract could answer accidentally. No visual copy, timer, marking, attempt identity, save, storage, schema, network, AI or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 06:20 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct revision and mock-exam products, adjacent practice tools and accessible radio-group guidance. The official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) was read for group labelling and keyboard interaction. [MockAce](https://mockace.co.uk/) was followed through its public guest lesson, Questions, a shown mark scheme and Mock exams screens; its question screen placed the prompt beside the choices, and no answer, mark or form was submitted. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) and [Seneca](https://www.senecalearning.com/) were read as public product pages only. No sign-in, upload, payment, cookie-consent change or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principle of keeping prompt context with answer controls was adapted; no branding, assets, screens or wording were copied.

**Design check.** The required local skill was read at revision 34. This was a small accessibility tweak using real code and browser evidence, the idea sentence, step-4 Floor rules, relevant build guidance, the swap check, and step-15 Always plus relevant App checks. No new feature job, datum, integration, cost, tracker, permission or owner approval was introduced, so the Feature card and Lifecycle tiers were not triggered. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The work stayed solo and no blind review or real screen-reader pass is claimed.

**Change.** `QuestionRunner` now records the shared repeated-stem rule and gives the existing rendered MCQ stem a stable `practice-<question id>-stem` id. When that rule does not hide the stem, the group uses `aria-labelledby` pointing to the visible prompt; the previous generic fallback remains for the edge case. `QuickCheck` uses React `useId` for its rendered question and references it with `aria-labelledby`, retaining "Choose one answer" only when the prompt is empty. The written-answer branches, option content, selection behavior and result behavior were not edited. A new focused `e2e/radio-accessibility.spec.ts` covers both real journeys.

**Verification.** Before the production edit, the new source contracts were intentionally red at 2 failed and 7 passed in `tests/radio-navigation.test.ts`. After the edit, that file passed 9/9 and the related run passed 88/88 tests in eight files: `radio-navigation`, `a11y`, `marked-feedback-display`, `hint-ladder-focus`, `question-navigation`, `quick-diagnostic-feedback`, `practice-step-mode` and `recovery-ui`. Both type checks passed. Full `npm run lint:check` passed with zero warnings, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts), and `git diff --check` passed. The production build completed through Playwright's webServer command. The focused Chromium run passed 2/2 tests in 2.0 minutes (9.9s and 7.2s), covering the practice prompt name and four radios, selected-answer preservation through marking, the repair prompt name and four radios, its correct-result and not-recorded states, disabled choices after the existing lock, and 390px/1440px overflow. The phone and desktop captures were inspected as images and showed the same clean layouts with no sideways scroll. The test server exited cleanly. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,254 bytes gzip, leaving 2 bytes raw and 5,746 bytes gzip headroom. No budget file was changed.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate. The pre-fix Chromium journey was not run; only the pre-fix source contracts are claimed as red. Other practice, repair and paper-finish journeys were not rerun. Real-provider behavior, slow-network, no-script, real screen-reader, physical-device, CI and staging checks were not run. Browser accessible-name assertions are not a real screen-reader pass, and no blind review was performed.

**Parked work.** The onboarding diagnostic choice and repair `QuickCheck` still need native radio keyboard behavior. QuickCheck currently locks after the first choice, so its arrow-key and focus contract needs an explicit decision and a focused keyboard journey rather than a copied handler. Onboarding is in the root entry chunk with 2 bytes of raw headroom, so that part needs a byte-neutral simplification with a measured passing budget or Henry's decision; the budget must not be raised to fit it. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked for the reasons already recorded.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 10 skipped runs at the start because the last run had not finished; the routine was not changed. Competitor research submitted no form or learner work, and the browser journeys used only disposable local profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuestionRunner.tsx`, `src/components/LostMarksRepair.tsx`, `tests/radio-navigation.test.ts`, new `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R37 work remains uncommitted and was preserved.

## Round 39 (19 December 2026): quick-check preparation no longer goes blank

**Idea sentence.** A learner opening the quick check should see that Revise is preparing it, rather than meeting a blank panel while the saved run is read and the question set is chosen.

**Evidence and cut line.** `QuickDiagnostic` returned `null` whenever `selection` was still null. Its async effect restores a saved run or selects a new one, so the initial preparation interval had no visible or announced state. The existing empty-supply and completed-result screens were left unchanged. The cut line was one loading panel and one source regression test: no answer, selection, marking, attempt identity, save, storage, schema, network, AI or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 06:35:25 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct revision and mock-exam products, adjacent study tools and loading/accessibility guidance. Fresh public pages opened and read were the official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), [MockAce](https://mockace.co.uk/), [Seneca](https://www.senecalearning.com/) (redirected to its English (UK) page) and [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/). These were public-page checks only in this round; no new logged-in flow was followed. The local Next.js `loading.md` and `accessibility.md` guides were also read for meaningful loading UI and route accessibility. No sign-in, upload, payment, cookie-consent change or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principle of visible, announced preparation was adapted; no branding, assets, screens or wording were copied.

**Design check.** The required local skill was read at revision 34. This was a small app-state tweak using real code evidence, the idea sentence, the relevant build/state guidance, the swap check and step-15 Always plus relevant App checks. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check stays tied to this learner's own quick-check preparation, not a generic spinner. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** The null-selection branch now renders a labelled `section` with `aria-busy="true"` and a polite status message, `Preparing your quick check…`. It uses the existing card and ink tokens. The existing empty, start, question, feedback and result branches are untouched.

**Verification.** Before the production edit, the new regression was intentionally red: 1 failed and 4 passed in `tests/quick-diagnostic-feedback.test.ts`, because the blank return was still present. After the edit, the focused run passed 10/10 tests across `quick-diagnostic-feedback`, `quick-diagnostic-resume` and `quick-diagnostic-spread`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, and `git diff --check` passed. After correcting a path-shaped Seneca redirect in this log, `npm run docs:integrity` passed (58 files, 48 routes, 64 scripts). The final diff was inspected and contains only the loading branch and its regression assertion in code.

**Not confirmed.** Full `npm run verify`, a production build, `npm run perf:budget`, and a browser journey were not run in this short round. The source assertion is not a timed browser observation of the loading frame, and no real screen-reader, physical-device, slow-network, no-script, real-provider, CI or staging check was run. Preparation-failure retry behavior was not changed or verified; the existing read fallback and all answer behavior remain as before.

**Parked work.** The onboarding diagnostic choice and repair `QuickCheck` keyboard contract remains parked for the reasons in R38: QuickCheck locks after its first choice, and onboarding has only 2 bytes of root-bundle headroom. A deliberate preparation-error/retry state is a separate next candidate if fault-injection evidence shows the current fallback is insufficient. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine was not changed. Competitor research submitted no form or learner work. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuickDiagnostic.tsx`, `tests/quick-diagnostic-feedback.test.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R38 work remains uncommitted and was preserved.

## Round 40 (19 December 2026): blank MCQ prompts keep a spoken fallback

**Idea sentence.** A multiple-choice question should keep its own prompt attached to its choices, and when no visible prompt exists the group should still announce `Choose one answer` rather than pointing to an empty label.

**Evidence and cut line.** R38 attached visible prompts in `QuestionRunner` and `ExamConditionMode`, but their condition only checked `repeatedStem`. For an empty or whitespace-only stem, `aria-labelledby` referenced an empty element and `aria-label` was undefined. The official W3C Radio Group Pattern requires the group to have a visible label referenced by `aria-labelledby` or a label specified with `aria-label`. `validateQuestion` requires a stem for reviewed content, so this is defensive coverage for legacy, imported or fixture content; no current-bank blank-stem incidence is claimed. The cut line was the naming condition in those two runners and focused regression contracts. No answer, selection, keyboard, timing, marking, attempt identity, save, storage, schema, network, AI or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 06:44:05 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision and mock-exam products, adjacent AI marking tools, alternatives and accessible radio-group guidance. [OmniStudy](https://www.omnistudy.co.uk/) was read on its public homepage and visible answer-feedback demo, including its connected next-practice loop; no answer was submitted. [MockAce](https://mockace.co.uk/) was followed through its public guest two-minute lesson to Questions and Mock exams, where prompts, choices, written-answer marking wording and the empty recent-mocks state were visible; no answer or form was submitted. [Revisio](https://revisio.uk/) was read as a public product page, including its AI-marking caveat and timed-mock description. The official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) was read for the group-name and keyboard contract. No sign-in, upload, payment, cookie-consent change or learner submission was completed. Vendor claims were not independently verified and coverage is not exhaustive. Only the general principle of giving the group a real accessible name was adapted; no branding, assets, screens or wording were copied.

**Design check.** The required local skill was read at revision 34. This was a small accessibility fix using real code evidence, the idea sentence, steps 1, 3 and 7, the relevant build guidance, and step-15 Always plus relevant App checks. The Floor rule for an accessible name won over any visual default. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check stays tied to this learner's own rendered question, not a generic input pattern. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** Both runners now compute `hasPrompt` from the trimmed stem and `labelFromPrompt` only when the stem is visible and not repeated. A visible non-repeated stem keeps its existing `aria-labelledby` name. A repeated or blank stem uses the existing `aria-label="Choose one answer"` fallback instead of referencing an empty prompt. The rendered prompt, options, selection behavior and result behavior were not edited.

**Verification.** Before the production edit, the two new source contracts were intentionally red: 2 failed and 9 passed in `tests/radio-navigation.test.ts`. After the edit, that file passed 11/11. The related run passed 54/54 tests in eight files: `radio-navigation`, `question-display`, `mobile-exam-ui`, `question-navigation`, `a11y`, `quick-diagnostic-feedback`, `quick-diagnostic-resume` and `quick-diagnostic-spread`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check` passed with zero warnings, and `git diff --check` passed. The production build completed through Playwright's webServer command. The focused Chromium run passed 3/3 tests in 2.0 minutes (8.5s, 6.4s and 7.3s) with runner exit code 0: full-exam prompt naming, three radios, initial tab stops, ArrowDown/ArrowLeft/Home/End, focus and selection preservation through Keep working; practice prompt naming, selection and marking; and the repair prompt, correct-result and existing lock states. All six phone and desktop captures were inspected as images and showed the same clean layouts with no sideways scroll at 390px or 1440px. The test server stopped. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,253 bytes gzip, leaving 2 bytes raw headroom. No budget file was changed. `npm run docs:integrity` passed after this record (58 files, 48 routes, 64 scripts). The final diff was inspected, and the R40 code delta is limited to the naming condition and its regression contracts.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate, and the full test suite and other journeys were not rerun. The blank-stem case has source-level contracts only: no blank-stem browser fixture or real screen-reader pass was run, and no current-bank blank-stem audit was performed. Browser accessible-name assertions are not a real screen-reader pass. Physical-device, slow-network, no-script, real-provider, CI and staging checks were not run, and no blind review was performed.

**Parked work.** The onboarding diagnostic choice and repair `QuickCheck` keyboard contract remains parked for the reasons in R38: QuickCheck locks after its first choice, so arrows must not answer accidentally, and onboarding has only 2 bytes of root-bundle headroom. A preparation-error/retry state still needs fault-injection evidence. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 2 skipped runs at the start because the last run had not finished; the routine was not changed. Competitor research submitted no form or learner work, and the browser journeys used only disposable local profiles. Research tabs were closed. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuestionRunner.tsx`, `src/components/ExamConditionMode.tsx`, `tests/radio-navigation.test.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R39 work remains uncommitted and was preserved.

## Round 41 (19 December 2026): repair QuickCheck keeps keyboard choices reversible until checked

**Idea sentence.** A learner using a keyboard should be able to move between repair-check choices and change their mind before an explicit check, rather than having an arrow key or first click lock the answer accidentally.

**Evidence and cut line.** R38 to R40 attached the repair question's accessible name but left every option as a separate tab stop, with no arrow-key behavior and an immediate lock on the first choice. The official W3C Radio Group Pattern uses one tab stop and normally moves and checks with arrow keys, so copying that handler into an immediately locking check could answer by accident. The smallest safe slice was the existing repair `QuickCheck` only: a reversible draft pick, the shared `radioMove` navigation, one explicit `Check answer` action and focus on the result. Onboarding was not touched. No marking, attempt identity, save, storage, schema, network, AI, evidence or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 06:58:56 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision and mock-exam products, adjacent quiz and flashcard tools, and accessible radio-group guidance. [Cognito's revision quizzes page](https://cognito.org/features/quizzes) and its public pH demo were exercised: a choice could be selected before `Check my answer`, and checking disabled the choices, showed the result and moved focus to `Next question`. Its ArrowDown key did not move the demo choice, so no competitor keyboard behavior is claimed. [Tassomai's student page](https://www.tassomai.com/students) was read as a public page only; no logged-in or complete quiz flow was inspected. The official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) and its [roving tabindex example](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio/) were read for the one-tab-stop, Space and arrow-key contract. Vendor claims were not independently verified and coverage is not exhaustive. Only the explicit-confirmation and roving-tabindex ideas were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small app accessibility fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and app-keyboard guidance, and step-15 Always plus relevant App checks. The Floor rules for visible focus, readable content and no sideways scroll won over visual defaults. The local Next.js accessibility guidance was also read. The learner's job is unchanged: answer one unrecorded check and read its explanation, so no new feature card, datum, integration, cost, permission or Lifecycle tier was triggered. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `QuickCheck` now separates `picked` from `answered`. The options use the shared roving tabindex and `radioMove` for arrows, Home and End, with a visible draft-selected style. `Check answer` stays disabled until a pick exists. Only that action locks the options and reveals the existing correct or incorrect explanation, then moves focus to the polite status container. The R38 visible-prompt name and empty-prompt fallback are preserved, and the check remains not recorded. The no-pick state is the disabled button; both result states are covered. The existing teaching contract requires at least three options, so no empty-options branch was added. This local synchronous check has no loading or network-error state.

**Verification.** Before the production edit, the two new source contracts were intentionally red: 2 failed and 11 passed in `tests/radio-navigation.test.ts`. After the edit, that file passed 13/13. The related run passed 70/70 tests in nine files: `radio-navigation`, `question-display`, `mobile-exam-ui`, `question-navigation`, `a11y`, `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread` and `hint-ladder-focus`. The separate `lesson-teaching` contract passed 3/3, including at least three options and a valid `correctIndex` for every entry. Both type checks, full `npm run lint:check` with zero warnings, `git diff --check` and `npm run docs:integrity` passed; docs integrity reported 58 files, 48 routes and 64 scripts before and after this record. The production build completed through Playwright's webServer command. The focused Chromium run passed 3/3 tests in 59.0 seconds (5.7s, 6.8s and 6.4s) with runner exit code 0: the existing practice journey; initial tab stops, ArrowDown and Home with no premature feedback; the disabled no-pick action; draft preservation; correct and incorrect confirmation; result focus; the existing lock and not-recorded states; and 390px/1440px overflow. All five phone and desktop captures were inspected as images and showed clean layouts with no sideways scroll. The test server stopped. `npm run perf:budget` passed against that build: route `/` measured 2,344,998 bytes raw / 679,254 bytes gzip, leaving 2 bytes of raw headroom. No budget file was changed. The final diff was inspected.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate, and the full test suite and other journeys were not rerun. Real screen-reader, physical-device, slow-network, no-script, real-provider, CI and staging checks were not run. Browser keyboard, accessible-name and focus assertions are not a real screen-reader pass, and no blind review was performed.

**Parked work.** The onboarding diagnostic choice still needs native radio keyboard behavior. It is in the root entry chunk with only 2 bytes of raw headroom, so that part needs a byte-neutral simplification with a measured passing budget or Henry's decision; the budget must not be raised to fit it. A quick-check preparation-error/retry state still needs fault-injection evidence. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Cognito's public demo used a disposable answer; no account, payment, external form or real learner work was submitted, and the local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/LostMarksRepair.tsx`, `tests/radio-navigation.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R40 work remains uncommitted and was preserved.

## Round 42 (19 December 2026): onboarding diagnostic choices use native keyboard radios

**Idea sentence.** A new learner should be able to tab to the quick-check choice once, use arrow keys to change it, and keep that choice while moving through onboarding.

**Evidence and cut line.** R41 left the onboarding phase 3 choices as custom `<button role="radio">` elements. Both options were separate tab stops and had no arrow-key behavior, unlike the native radio pattern already used in `DeckIO` and `FlagThisMark`. The official W3C Radio Group Pattern and GOV.UK radios guidance support one tab stop, labelled choices and arrow-key selection. The cut line was only those two choices in `Onboarding.tsx`: the existing `diagnosticChoice` state, copy, selected-card styling, saved draft and Continue/Back behavior stay intact. No marking, attempt identity, save, storage, schema, network, AI, evidence or trust rule changed. The root route had only 2 bytes of raw headroom, so the custom circle and icon markup was removed rather than raising the budget.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 07:11:41 UTC on 19 December returned HTTP 503 and its temporary-offline page, which cited heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision and mock-exam products, adjacent quiz tools and accessible radio-group guidance. The official [W3C Radio Group Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) and [GOV.UK radios guidance](https://design-system.service.gov.uk/components/radios/) were read for the keyboard and labeling contract. [Seneca](https://www.senecalearning.com/en-gb/) was a public homepage check only; its sign-up flow was not entered. [MockAce](https://mockace.co.uk/) was followed through its disposable guest two-minute lesson to Questions, where question 1 was answered and its mark-scheme feedback showed 1/1; no account or real learner work was used. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) was a public-page check only; an account endpoint returned 401 and no sign-in was attempted. Vendor claims were not independently verified and coverage is not exhaustive. Only the native-keyboard and explicit-label ideas were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small app accessibility fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and app-keyboard guidance, and step-15 Always plus relevant App checks. The Floor rules for native semantics, visible focus, readable content and no sideways scroll won over visual defaults. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** The two custom buttons are now labelled native `<input type="radio">` elements sharing `name="diagnostic-choice"`. The browser supplies the group tab stop, arrow-key movement and checked semantics, while React retains the existing quick/skip state and draft restoration. The unused `CreditedIcon` import was removed. This synchronous local choice has no loading or network-error state; its default selected state, changed selection and forward/back preservation are covered. No other onboarding step or question runner was edited.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 13 passed in `tests/radio-navigation.test.ts`. After the edit, the related run passed 35/35 tests in four files: `radio-navigation`, `onboarding-first-screen`, `quick-diagnostic-feedback` and `quick-diagnostic-resume`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check -- --no-cache` passed with zero warnings, and `git diff --check` passed with only the existing LF/CRLF warning. The production build completed through Playwright's webServer command. The focused Chromium run passed 1/1 test in 59.0 seconds (2.6s test time) with runner exit code 0: initial checked state, Tab leaving the group instead of stopping at the second choice, ArrowDown/ArrowUp focus and selection, Continue/Back draft preservation, and 390px/1440px overflow. Both phone and desktop captures were inspected as images and showed clean layouts with visible native radios and no sideways scroll. The two existing 360px first-visit onboarding journeys also passed 2/2 in 7.5 seconds. The test server was stopped. `npm run perf:budget` passed against that build: route `/` measured 2,344,708 bytes raw / 679,240 bytes gzip, leaving 292 bytes of raw headroom under the unchanged 2,345,000-byte cap. This is 290 bytes raw below R41's measurement; no budget file was changed. `npm run docs:integrity` passed before this record (58 files, 48 routes, 64 scripts). The final code and test diff was inspected.

**Not confirmed.** Full `npm run verify` was not run as one monolithic gate, and the full test suite and other journeys were not rerun. Real screen-reader, physical-device, slow-network, no-script, real-provider, CI and staging checks were not run. Browser keyboard and focus assertions are not a real screen-reader pass, and no blind review was performed. Quick-check preparation failure/retry still lacks fault-injection evidence.

**Parked work.** The next item is a quick-check preparation-error/retry state with fault-injection evidence for a visible error, preserved input and a working retry. Henry's integration decision, the multi-part blank-answer contract, partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked. The onboarding native-radio item is resolved by this round and should not be reopened without new evidence.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used only public pages and a disposable guest lesson; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/Onboarding.tsx`, `tests/radio-navigation.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Earlier R17-R41 work remains uncommitted and was preserved.

## Round 43 (19 December 2026): quick-check preparation fails visibly and retries the same run

**Idea sentence.** If Revise cannot read or choose a quick check, the learner should see the failure and retry without losing the saved run or restarting at question 1.

**Evidence and cut line.** IndexedDB fault injection rejected the saved-run read after one answer had been recorded and the learner had moved to question 2. Before the fix, no error appeared: Revise silently showed question 1 of a fresh four-question selection. The effect converted a read rejection into `undefined`, then treated it as no saved run; an exception during selection could also leave the preparation panel indefinitely. The cut line was the initial restore/select effect and the null-selection branch in `QuickDiagnostic.tsx`. Marking, attempt identity, the existing `saveRun` write path, storage schema, network, AI, evidence and trust rules were not changed. QuestionRunner and the separate durable-drafts item were not touched.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 07:22:42 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic, so no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent quiz tools, preparation failures, retry and accessible errors. [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) recommended update, cache, network and diagnosis checks. [GOV.UK's error summary guidance](https://design-system.service.gov.uk/components/error-summary/) covered clear errors and focus for validation, not a diagnostic loading pattern. [MockAce](https://mockace.co.uk/) was followed through its disposable guest lesson to Questions, where three questions, choices, written-answer boxes and mark-scheme controls were visible; no answer or form was submitted. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) and [Cognito quizzes](https://cognito.org/features/quizzes) were public-page checks; Save My Exams returned 401 from an account endpoint and no sign-in was attempted. [W3C ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19) was read for live-region error announcements. Vendor claims were not independently verified and coverage is not exhaustive. Only the visible-error, preserved-work and explicit-retry principles were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small app-state recovery fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and wait-state guidance, and step-15 Always plus relevant App checks. The Floor rules for readable content, visible focus and no sideways scroll won over visual defaults. This is recovery for the existing quick check, not a new feature job, datum, integration, cost, tracker or permission, so the Feature and Lifecycle tiers were not triggered. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check stays tied to this learner's saved quick-check run, not a generic spinner. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `QuickDiagnostic` now catches restore and selection failures instead of converting a failed read into an empty run. A visible `role="alert"` says “We couldn’t prepare your quick check.” and “Your saved answers have not been changed.” An explicit `Try again` button increments a retry token and reruns the same restore/select effect. The existing selection, completed answers and reviewing state are not cleared, and failed preparation does not write a replacement saved row. The loading, empty-supply, start, question, feedback and result branches are otherwise unchanged. Save-write failures remain on their existing path and are not claimed as fixed.

**Verification.** Before the production edit, the two new source contracts were intentionally red: 2 failed and 5 passed in `tests/quick-diagnostic-feedback.test.ts`. The pre-fix Chromium fault injection also failed as expected after 1.2 minutes: the requested alert was absent and question 1 of 4 was visible instead; its capture was inspected. After the edit, the related run passed 40/40 tests in six files: `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread`, `radio-navigation`, `onboarding-first-screen` and `question-navigation`. Both type checks, full `npm run lint:check -- --no-cache` with zero warnings, the production build, `git diff --check` and `npm run docs:integrity` passed. The final combined Chromium run passed 2/2 tests in 21.0 seconds (7.8s and 8.7s): the visible error, identical saved row and attempt count before and after retry, return to question 2 of the same total, the existing marked-feedback reload journey, and 390px/1440px overflow. The three final phone and desktop captures were inspected and showed readable error and recovered-question layouts with no sideways scroll. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap. No budget file was changed. The test server was stopped and the final diff was inspected.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Quick-check save-write failure injection was not run, and unsaved durable drafts remain a separate parked item. Real screen-reader, physical-device, slow-network, no-script, real-provider, CI, staging and blind-review checks were not run. Browser alert visibility and overflow assertions are not a real screen-reader pass.

**Parked work.** The next item is quick-check save-write fault injection during start and answer persistence, covering a visible error, preserved learner work, a working retry and no duplicate attempt. It needs its own identity and idempotency review rather than being bundled into this read-recovery fix. Henry's integration decision, the multi-part blank-answer contract, full-exam partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked. The onboarding native-radio and quick-check read-recovery items are resolved and should not be reopened without new evidence.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used only public pages and a disposable guest lesson with no answer submission; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuickDiagnostic.tsx`, `tests/quick-diagnostic-feedback.test.ts`, new `e2e/quick-check-preparation.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R43-quick-check-error-phone.png`, `R43-quick-check-error-desktop.png` and `R43-quick-check-retry-phone.png`. Earlier R17-R42 work remains uncommitted and was preserved.

## Round 44 (19 December 2026): quick-check save failures retry the same run and attempt

**Idea sentence.** If Revise cannot save a quick check or the learner's place in it, the learner should see the failure and retry the same save without losing work or recording another attempt.

**Evidence and cut line.** R43 deliberately left the saved-run writes fire-and-forget. A rejected initial write still revealed the first question, while a rejected progress write had no visible error and allowed advancement, so a reload could resume a stale position. The cut line was `QuickDiagnostic.tsx`: initial start, progress persistence, advancement and finish cleanup. Code inspection also found that shared answer-submit retry identity is ambiguous after a post-commit failure; that separate owner decision was not changed. `QuestionRunner`, `useQuestionExecution`, marking, attempt identity, the sync outbox, storage schema, network, AI, evidence and trust rules were not edited.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 07:35:29 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic, so no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent quiz tools, offline recovery and accessible errors. [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) gave update, cache, network and diagnosis checks. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) described saving answers and returning later; its account endpoint returned 401 and no sign-in was attempted. [Cognito quizzes](https://cognito.org/features/quizzes) described immediate feedback and redoing mistakes. [MockAce](https://mockace.co.uk/) was followed through its disposable guest lesson to Questions, where an MCQ, two written-answer boxes and mark-scheme controls were visible; no answer or form was submitted. [W3C error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) requires a text description rather than merely redisplaying a form, and [GOV.UK's error summary](https://design-system.service.gov.uk/components/error-summary/) informed the visible error pattern. Vendor claims were not independently verified and coverage is not exhaustive. Only visible-error, preserved-work and same-action retry principles were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small app-state recovery fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and wait-state guidance, and step-15 Always plus relevant App checks. The Feature tier was not triggered because this adds no new learner job, datum, integration, cost, tracker or permission. The full Lifecycle tier was not triggered because no sync outbox, notification, review prompt, deletion or export route changed. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. The Floor rules for readable content, keyboard operation and no sideways scroll won over visual defaults. The specific move is same-run, same-attempt recovery, not a generic spinner. The swap check found that the alert wording alone could fit a competitor, so no new visual signature is claimed; the accepted behavior is tied to Revise's exact saved run and attempt ids. Existing card and sticky-action styles, theme, fonts, accent, radius, motion and analytics were retained. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** Saved-run read-modify-write cycles are now serialised within the quick check. A fresh manual or automatic start waits for the initial save before showing a question. Start, progress and finish failures have visible `role="alert"` copy and an explicit `Try again` action that repeats the same write. During progress recovery, Next is unavailable while the write is pending or failed, and the marked `QuestionRunner` stays mounted with the learner's answer and result. Retry stores the same attempt id in `doneAttemptIds`; it does not submit or mark the answer again. The R43 preparation-read recovery, empty-supply branch, marking, normal result and shared answer-submit error path remain unchanged.

**Verification.** Before the production edit, the three new source contracts were intentionally red: 3 failed and 6 passed in `tests/quick-diagnostic-feedback.test.ts`. After the edit, the related run passed 42/42 tests in six files: `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread`, `radio-navigation`, `onboarding-first-screen` and `question-navigation`. Both type checks, full `npm run lint:check -- --no-cache` with zero warnings, the production build, `git diff --check` and `npm run docs:integrity` passed. The combined Chromium run passed 8/8 journeys in 1.5 minutes: the two new save-recovery journeys plus preparation recovery, marked-feedback resume and four radio-accessibility journeys. The final save-recovery spec then passed 2/2 in 45.5 seconds after desktop and keyboard checks were added. IndexedDB `meta.put` fault injection proved that a failed initial save shows no question and leaves the saved row unchanged, and that a failed progress save preserves the visible mark and attempt ids. Keyboard-focused Enter retry stored the same attempt id, advanced to question 2 and created no duplicate attempt. Eight final 390px/1440px captures were inspected as images and showed readable error and recovered layouts with no sideways scroll. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap. No budget file was changed. The test server was stopped and the final diff was inspected.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Attempt-store, post-commit and outbox failure injection was not run, and the new finish-clear error branch still needs its own fault-injection journey. Empty-supply, real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run in this round. Browser focus, Enter activation, alert visibility and overflow assertions are not a real screen-reader pass.

**Parked work.** The next item is shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision and must not be inferred from this metadata-only fix. Finish-clear fault injection, Henry's integration decision, the multi-part blank-answer contract, full-exam partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked. The onboarding native-radio, quick-check read-recovery and quick-check metadata start/progress recovery items are resolved within their stated limits and should not be reopened without new evidence.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used only public pages and a disposable guest lesson with no answer submission; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuickDiagnostic.tsx`, `tests/quick-diagnostic-feedback.test.ts`, new `e2e/quick-check-save-recovery.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are the eight `R44-quick-check-start-*` and `R44-quick-check-progress-*` phone and desktop PNGs in the agent directory. Earlier R17-R43 work remains uncommitted and was preserved.

## Round 45 (19 December 2026): quick-check finish recovery stays in the first phone viewport

**Idea sentence.** If Revise cannot clear a finished quick check, the learner should see the failure and **Try again** before the report detail, with the result and attempt history unchanged.

**Evidence and cut line.** R44 added a finish-cleanup error but left its fault injection unrun. The first R45 journey rejected only the final `quickDiagnosticRuns` clear after the last progress save had succeeded. The existing retry preserved the result and attempt ids, but the 390px capture showed the alert below the report detail, outside the first phone viewport. A new source-order contract was intentionally red before the production edit: 1 failed and 9 passed in `tests/quick-diagnostic-feedback.test.ts`. The cut line was only the JSX order inside the result panel of `QuickDiagnostic.tsx`. Marking, attempt identity, save logic, storage schema, network, AI, evidence and trust rules were not changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 07:59:14 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic, so no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent quiz tools, answer autosave, recovery and accessible errors; search snippets were not treated as verified product evidence. [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) gave update, cache, network and diagnosis checks. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) described saving answers and returning later; its account endpoint returned 401 and no sign-in was attempted. [Cognito quizzes](https://cognito.org/features/quizzes) described immediate feedback, end-of-quiz marks and redoing mistakes. [GOV.UK's error summary](https://design-system.service.gov.uk/components/error-summary/), [W3C ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19) and [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) informed the visible alert, live-region and focus pattern. Vendor claims were not independently verified and coverage is not exhaustive. No external sign-in, upload, payment, answer or form was submitted. Only visible-error, preserved-work, explicit-retry and status-announcement principles were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small app-state recovery fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and wait-state guidance, and step-15 Always plus relevant App checks. The Floor rules for readable content, visible keyboard focus and no sideways scroll won over visual defaults. The Feature tier was not triggered because this adds no new learner job, datum, integration, cost, tracker or permission. The full Lifecycle tier was not triggered because no sync outbox, notification, review prompt, deletion or export route changed. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No new signature move or visual default is claimed: the subject-specific behavior remains recovery of Revise's exact saved run and attempt ids. The swap check found that the alert wording alone could fit a competitor, so no new visual signature is claimed. Existing card styles, theme, fonts, accent, radius, motion and analytics were retained. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** The existing finish alert, **Try again** button and `Saving your result…` status now sit immediately after the practice-tier note and before the report findings, instead of below the findings, next-step explanation and caveat. This keeps the failure and recovery action inside the first 390px viewport while leaving the result and all save behavior unchanged. The new browser journey covers the error and recovered success states, preserved attempt history, keyboard retry, phone and desktop overflow, and captures. Empty supply, preparation, start and progress branches were not changed.

**Verification.** Before the production edit, the new source contract was red as described above. After the edit, the related run passed 43/43 tests in six files: `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread`, `radio-navigation`, `onboarding-first-screen` and `question-navigation`. Both type checks, full `eslint . --max-warnings 0`, the production build, `git diff --check` and `npm run docs:integrity` passed. All three Chromium save-recovery journeys passed in 1.2 minutes; the new finish journey passed in 18.9 seconds. IndexedDB `meta.put` injection failed only the final clear after the last progress save. The result stayed visible, the saved run kept every `doneAttemptIds` entry and the attempt ids stayed identical. Keyboard-focused Enter retry cleared the saved run, removed the alert and created no duplicate attempt. Four final 390px/1440px captures were inspected as images: the phone alert and **Try again** were fully inside the 844px first viewport, the recovered result stayed readable and neither width scrolled sideways. Pre-fix captures are preserved as `R45-before-finish-error-phone.png` and `R45-before-finish-error-desktop.png`. The performance budget passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap. No budget file was changed. The test server was stopped and the final diff was inspected.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Attempt-store, post-commit and outbox failure injection was not run. Reload during the finish-cleanup failure, empty-supply, real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run in this round. Browser focus, Enter activation, alert viewport and overflow assertions are not a real screen-reader pass.

**Parked work.** The next item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision and must not be inferred from this metadata-only fix. Finish-clear reload injection, Henry's integration decision, the multi-part blank-answer contract, full-exam partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked. The onboarding native-radio, quick-check read-recovery and quick-check metadata start/progress/finish recovery items are resolved within their stated limits and should not be reopened without new evidence.

**Loop and files.** One attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 7 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used only public pages; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `src/components/QuickDiagnostic.tsx`, `tests/quick-diagnostic-feedback.test.ts`, `e2e/quick-check-save-recovery.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are the four `R45-quick-check-finish-*` phone and desktop PNGs in the agent directory. Earlier R17-R44 work remains uncommitted and was preserved.

## Round 46 (19 December 2026): quick-check finish recovery survives reload

**Idea sentence.** A learner who reloads while final quick-check cleanup is failing should keep the same report, visible error, saved run and attempt history, then retry once without recording another answer.

**Evidence and cut line.** R45 proved finish-cleanup retry but left reload during that failure unrun. This round extended the existing IndexedDB `meta.put` fault-injection journey with a reload while the write failure was still active. The journey passed before any production edit, so no production code was changed. The cut line was only `e2e/quick-check-save-recovery.spec.ts`: visible result and alert after reload, identical attempt ids and `doneAttemptIds`, no 390px sideways overflow, then keyboard retry with the saved run cleared and no duplicate attempt. Marking, attempt identity, save logic, storage schema, network, AI, evidence, trust and telemetry rules were not changed. Code inspection separately found a completion-analytics identity question, recorded below as parked rather than inferred into a storage edit.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 08:11:14 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent quiz and mock-exam tools, answer autosave, reload recovery and accessible status messages; search snippets were not treated as verified product evidence. [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) gave update, cache, network and diagnosis checks. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) described saving answers and returning later, then submitting for feedback; its account endpoint returned 401 and no sign-in was attempted. [Cognito quizzes](https://cognito.org/features/quizzes) described feedback after each answer, end-of-quiz marks and redoing mistakes. [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) supplied the programmatically announced waiting, result and error principle. No logged-in flow was available or inspected, and no external sign-in, upload, payment, answer or form was submitted. Vendor claims were not independently verified and coverage is not exhaustive. Only general preserved-work, explicit-submission and announced-status principles were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small verification round using real code and browser evidence, the idea sentence, steps 1, 3 and 7, relevant build and wait-state guidance, and step-15 Always plus relevant App checks. The Floor rules for readable content, keyboard operation and no sideways scroll won over visual defaults. The Feature and full Lifecycle tiers were not triggered because no learner job, datum, integration, cost, tracker, permission, sync outbox, notification, review prompt, deletion or export route was added. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check found no new visual pattern to swap; the subject-specific evidence is Revise's exact saved run and attempt ids. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** The finish journey now reloads the page while only the final cleanup write is rejected. It asserts that `Your first check is complete` and the finish alert remain visible, every attempt id and saved `doneAttemptIds` entry is unchanged, and the phone layout does not scroll sideways. It then removes the fault, focuses **Try again**, presses Enter, and asserts that the alert disappears, the saved run is cleared, the result remains and the attempt ids are still identical. The test name now states the reload guarantee. No production file changed because the new evidence did not expose a learner-facing failure.

**Verification.** Playwright completed a production build and the first reload journey passed; the final renamed journey then passed 1/1 in 25.3 seconds (20.3 seconds test time) against that build. The related unit run passed 43/43 tests in six files: `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread`, `radio-navigation`, `onboarding-first-screen` and `question-navigation`. Both type checks and full `npm run lint:check -- --no-cache` passed with exit code 0. `git diff --check` passed with only the existing LF/CRLF warning. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap. No budget file was changed. The final 390px reload capture showed the alert and **Try again** inside the first 844px viewport; the recovered phone and 1440px desktop captures showed a readable report with no sideways scroll. The test server was stopped. `npm run docs:integrity` passed after this record.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Attempt-store, post-commit and outbox failure injection was not run. Empty-supply, real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser reload, focus, Enter activation, alert viewport and overflow assertions are not a real screen-reader pass. Completion-event counts across reload were not measured; the telemetry finding below is code inspection only.

**Parked work.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. A separate code-inspection finding is that restoring a completed report runs the finished effect again, which calls `diagnostic_completed` funnel, product and opt-in pilot telemetry. Deduplicating those events across reloads needs a durable completion-event identity decision from Henry; no duplicate count is claimed and no telemetry code was changed. Henry's integration decision, the multi-part blank-answer contract, full-exam partial-save manual-retry identity, durable drafts and a quiet-machine final production verify remain parked. Finish-clear reload recovery is resolved within the stated fault-injection limits and should not be reopened without new evidence.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used only public pages; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy or publish was made. Files changed in this round: `e2e/quick-check-save-recovery.spec.ts`, this design log and the agent `BACKLOG.md`. No production file changed in this round. Final captures are `R46-quick-check-finish-reload-phone.png`, `R46-quick-check-finish-retry-phone.png` and `R46-quick-check-finish-retry-desktop.png` in the agent directory. Earlier R17-R45 work remains uncommitted and was preserved.

## Round 47 (19 December 2026): practice written answers keep their part and prompt

**Idea sentence.** A learner using a screen reader should hear which part of Revise's own exam question each written answer belongs to, and the prompt that answer addresses, without changing how the answer is written or marked.

**Evidence and cut line.** R36 gave full-exam written answers part-specific names and prompt descriptions, but the shared practice `QuestionRunner` still rendered every part through `AnswerInput` with the same `Your answer` label and no `aria-describedby`. A real two-part Mathematics question therefore exposed two identically named text boxes, including in the quick diagnostic that reuses this runner. The cut line was optional `label` and `describedBy` props on `AnswerInput`, an optional `id` on `RichText`, and the existing part map in `QuestionRunner`. Multi-part or explicitly labelled parts gain a part-specific name and their own prompt description; a single unlabelled part keeps `Your answer`. No visual copy, answer state, marking, attempt identity, save, storage, schema, network, AI, evidence or trust rule changed.

**Research actually inspected.** A fresh [Inspicado](https://inspicado.com/) check at 08:22:57 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent AI-marking and mock-exam tools, saved-answer recovery and accessibility guidance; search snippets were not treated as verified product evidence. [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) was read for its update, cache, network and diagnosis checks. [Cognito quizzes](https://cognito.org/features/quizzes) was followed through its disposable public demo: one answer produced `Correct` and `Next question`, and the next demo state returned to a disabled `Check my answer`; no account or real learner data was used. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) described saving answers and returning later before submission; its account endpoint returned 401 and no sign-in or cookie-consent change was made. [Revision Genie's AI Revision Exam Grader](https://www.revisiongenie.com/tools/ai-revision-exam-grader) was read as a public page, with no marking form submitted. [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [MDN's `aria-describedby` reference](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby) supplied the announced-status and concise-label-versus-description principles. No logged-in competitor flow was inspected, vendor claims were not independently verified and coverage is not exhaustive. Only the general part-context and preserved-work principles were adapted; no branding, assets, screens or wording were copied. Research tabs were closed.

**Design check.** The required local skill was read at revision 34. This was a small accessibility fix using real code and browser evidence, the idea sentence, steps 1, 3 and 7, the relevant form/state guidance in step 6, and step-15 Always plus relevant App checks. The Floor rules for programmatic names, visible keyboard focus, readable content and no sideways scroll won over visual defaults. The Feature and full Lifecycle tiers were not triggered because no learner job, datum, integration, cost, tracker, permission, sync outbox, notification, review prompt, deletion or export route was added. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius, motion or analytics changed. The swap check found no new visual pattern to swap; the subject-specific behavior is the relationship between Revise's rendered part label, prompt and answer box. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `AnswerInput` now accepts an optional accessible `label` and `describedBy`, defaulting to the existing `Your answer`. `RichText` accepts an optional `id` without changing its rendering. `QuestionRunner` gives each written part prompt a stable practice id, passes that id as the textarea description, and uses `Your answer for part …` only for multi-part or explicitly labelled parts. The new Chromium journey opens the real two-part Mathematics question, checks distinct `(a)` and `(b)` names, checks each prompt as the accessible description, fills both answers, verifies their values and 390px/1440px overflow, then submits through the existing marking path. Single-answer practice, repair, dictation, photo, maths-tool and full-exam behavior were not edited.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 17 passed in `tests/mobile-exam-ui.test.ts`. After the edit, that file passed 18/18. The related unit run passed 63/63 tests in eight files: `mobile-exam-ui`, `a11y`, `radio-navigation`, `quick-diagnostic-feedback`, `quick-diagnostic-resume`, `quick-diagnostic-spread`, `question-navigation` and `question-display`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check -- --no-cache` passed with zero warnings, and `git diff --check` passed with only the existing LF/CRLF warning. Playwright completed production builds through its webServer. The new journey passed 1/1 in 5.9 seconds; the combined related Chromium run passed 10/10 in 1.8 minutes, including the existing practice, repair, onboarding, persistence and new written-answer journeys. A separate recovery run passed 6/6 in 1.5 minutes: full-exam written prompts, quick-check preparation, marked-feedback resume, and start/progress/finish save recovery. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap. No budget file changed. The final 390px and 1440px captures were inspected as images and showed readable part prompts and answer boxes with no sideways scroll. `npm run docs:integrity` passed after this record.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser accessible-name, description, focus, input-preservation and overflow assertions are not a real screen-reader pass. This synchronous labeling change adds no new loading or network state; existing empty, error and success behavior was exercised only by the related journeys named above.

**Parked work.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. Completion-event deduplication after report reloads also remains parked for a durable identity decision. The separate multi-part blank-answer counting contract, full-exam partial-save manual-retry identity, durable drafts, Henry's integration decision and a quiet-machine final production verify remain parked; this round changed labels and descriptions only, not counting or analytics.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used public pages and Cognito's disposable demo; local browser journeys used disposable profiles. No Notion write, commit, push, merge, deploy, publish, payment or real learner submission was made. Files changed in this round: `src/components/AnswerInput.tsx`, `src/components/RichText.tsx`, `src/components/QuestionRunner.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R47-practice-written-prompts-phone.png` and `R47-practice-written-prompts-desktop.png` in the agent directory. Earlier R17-R46 work remains uncommitted and was preserved.

## Round 48 (19 December 2026): guided rewrites keep their part and prompt

**Idea sentence.** A learner using a screen reader should hear which part of Revise's own exam question each guided rewrite belongs to, and the prompt that rewrite addresses, without changing how the rewrite is written, marked or saved.

**Evidence and cut line.** R47 gave the initial practice answers part-specific names and prompt descriptions, but the post-marking `ImproveAnswer` panel still used the shared default `Your answer` label and had no prompt description. The real two-part Mathematics journey therefore exposed two identically named rewrite boxes after both parts lost marks. Code inspection confirmed that `MarkedResult` is rendered by `QuestionRunner`, whose original part prompts remain mounted with the stable ids `practice-<part id>-prompt`; no other `MarkedResult` caller exists in the current tree. The cut line was `ImproveAnswer.tsx` plus focused source and Chromium coverage. No visual copy, answer state, marking, attempt identity, save, storage, schema, network, AI, evidence, trust or analytics rule changed.

**Research actually inspected.** A fresh direct [Inspicado](https://inspicado.com/) check at 08:40:59 UTC on 19 December returned HTTP 503 with `Retry-After: 300` and its temporary-offline page; no Inspicado product screen is claimed. The OpenBot browser functions were not exposed in this session, so public pages were checked directly over HTTP rather than represented as OpenBot browser inspections. [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/) returned HTTP 200 and describes typed or handwritten responses, immediate feedback and an Improve my answer action; its accuracy and teacher-validation claims are vendor claims, not independently verified here. [Seneca's Analyse my answer help](https://help.senecalearning.com/en/articles/13458864-analyse-my-answer) returned HTTP 200 and describes immediate feedback while the question is still fresh. [Save My Exams mock exams](https://www.savemyexams.com/study-tools/mock-exams/) and [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen) also returned HTTP 200 and were checked as public pages. [W3C Form Instructions](https://www.w3.org/WAI/tutorials/forms/instructions/) and [W3C Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) returned HTTP 200 and distinguish a control's short accessible name from its referenced description. Broad searches covered direct UK revision products, adjacent AI-marking tools and accessibility guidance; snippets were not treated as verified product evidence. No logged-in flow, external answer, upload, payment or form submission was used, and coverage is not exhaustive. Only the general principle of keeping rewrite feedback attached to its own question context was adapted; no branding, assets, screens or wording were copied.

**Design check.** The required OpenBot `read_local_skill` revision-34 call was unavailable in this session. The installed local `SKILL.md` was read and its small-fix route was followed: real material, idea sentence, swap check, relevant form guidance and step-15 Always plus relevant App keyboard checks. The local lock currently identifies version 35, so exact revision-34 identity is not claimed. The Floor rules for programmatic names, readable content, keyboard operation and no sideways scroll won over visual defaults. Feature, Lifecycle, branding, SEO, paywall, swarm and motion tiers were not triggered or were irrelevant: this adds no learner job, datum, integration, cost, tracker, permission, notification, deletion, export or motion. No theme, signature move, font, accent, radius or analytics changed. The work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `ImproveAnswer` now derives a trimmed part label and its position in the existing question parts. Multi-part or explicitly labelled parts use `Your rewrite for part …`; a single unlabelled part uses `Your rewrite`. The rewrite textarea receives that label and, when the prompt is non-blank, `aria-describedby` through the existing `AnswerInput` prop points to the original rendered prompt id. A blank prompt gets no dangling description reference. The original answer remains the initial rewrite value, and the existing local re-marking and not-saved behavior are unchanged.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 5 passed in `tests/recovery-ui.test.ts`. After the edit, the focused run passed 37/37 tests across `recovery-ui`, `mobile-exam-ui` and `a11y`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check -- --no-cache` passed with zero warnings, and `git diff --check` passed with only the existing LF/CRLF warning. Playwright completed a production build. The first new browser run failed only at its phone overflow assertion because the existing journey had left the viewport at 1440px after its earlier desktop capture; the accessible-name, description and value assertions had already passed. The fixture was corrected to restore 390px, then the focused journey passed 1/1 (8.1 seconds on the final run), including both rewrite names, both prompt descriptions, preserved original values and 390px/1440px overflow checks. The neighboring `marked-feedback-compact` and `practice-next-step` Chromium journeys passed 2/2. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 bytes raw headroom under the unchanged 2,345,000-byte cap; no budget file changed. The final 390px and 1440px captures were inspected as images and showed readable rewrite panels with no sideways scroll. The test server was stopped.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser accessible-name, description, input-preservation and overflow assertions are not a real screen-reader pass. The exact OpenBot profile, revision-34 skill and browser tool calls were unavailable; the supplied profile, local skill copy and direct public HTTP checks were used instead. This synchronous labeling change adds no new loading or network state; existing empty, error and success behavior was exercised only by the related journeys named above.

**Parked work.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. Completion-event deduplication after report reloads also remains parked for a durable identity decision. The separate multi-part blank-answer counting contract, full-exam partial-save manual-retry identity, durable drafts, Henry's integration decision and a quiet-machine final production verify remain parked; this round changed labels and descriptions only, not counting or analytics.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 5 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used direct public pages; local browser journeys used disposable profiles. No Notion write, commit, push, merge, deploy, publish, payment or real learner submission was made. Files changed in this round: `src/components/ImproveAnswer.tsx`, `tests/recovery-ui.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R48-practice-rewrite-prompts-phone.png` and `R48-practice-rewrite-prompts-desktop.png` in the agent directory. Earlier R17-R47 work remains uncommitted and was preserved.

## Round 49 (19 December 2026): guided rewrite openers keep their part

**Idea sentence.** A learner using a screen reader should hear which part of Revise's own exam question each **Improve my answer** opener and open rewrite panel belongs to, before choosing or entering a rewrite.

**Evidence and cut line.** R48 gave the rewrite textareas part-specific names and prompt descriptions, but the existing real two-part Mathematics journey still found two buttons with the exact accessible name `Improve my answer`. Code inspection confirmed that `QuestionMarkedResult` renders one `ImproveAnswer` per marked part and that the closed opener had no part context; the open group used `part.label` only, with no position fallback for an unlabelled multi-part question. The cut line was `ImproveAnswer.tsx`, one focused source contract and the existing Chromium journey. No visual copy, answer state, marking, attempt identity, save, storage, schema, network, AI, evidence, trust or analytics rule changed.

**Research actually inspected.** A fresh OpenBot browser check of [Inspicado](https://inspicado.com/) at 08:52:44 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent onboarding references and accessibility/error-recovery guidance, but snippets were not treated as verified product evidence. Public pages actually opened and read one by one were [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/), its [AQA A-level Biology topic-question listing](https://www.savemyexams.com/a-level/biology/aqa/17/topic-questions/), [Seneca's error-screen help](https://help.senecalearning.com/en/articles/2498975-what-to-do-if-you-are-seeing-an-error-screen), [Cognito GCSE](https://go.cognitoedu.org/gcse), [Physics & Maths Tutor OCR A Physics](https://www.physicsandmathstutor.com/physics-revision/a-level-ocr-a/) and [WebAIM form validation and error recovery](https://webaim.org/techniques/formvalidation/). Smart Mark describes typed or handwritten answers, hints, feedback and an Improve my answer action; its accuracy and teacher-validation statements remain unverified vendor claims. The Smart Mark Explore link only moved to an on-page resources anchor, and the Biology link reached a public topic/PDF listing, not a logged-in marking flow. Seneca supplied update, cache, network and diagnosis recovery steps; WebAIM supplied the label, instruction, keyboard and error-recovery principles. No account, cookie-consent change, external answer, upload, payment or form submission was used, and coverage is not exhaustive. Only the general principle of keeping an action attached to its own question context was adapted; no branding, assets, screens or wording were copied.

**Design check.** The required local skill was read through `openbot.read_local_skill` at revision 34, and the small-fix route was followed: real code and browser material, an idea sentence, the swap check, relevant form guidance and step-15 Always plus relevant App keyboard checks. The Floor rules for programmatic names, visible keyboard focus, readable content and no sideways scroll won over visual defaults. This is not a new feature or lifecycle flow: no learner datum, integration, cost, tracker, permission, notification, deletion, export or motion was added, so the Feature and full Lifecycle tiers were not triggered. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius or analytics changed; there was no new visual pattern to swap. The subject-specific behavior is the relationship between Revise's rendered part label, opener, panel and rewrite. Work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `ImproveAnswer` now derives one trimmed `partContext` from the existing part label or its position, and a `hasPartContext` flag for multi-part or explicitly labelled parts. The closed opener keeps its visible `Improve my answer` text but gains `Improve my answer for part …` as its accessible name when context exists. The open group uses the same context, including the position fallback. A single unlabelled opener keeps its existing name, and the R48 rewrite label and blank-prompt description behavior are unchanged. The original answer remains the initial rewrite value; local re-marking and the not-saved behavior are untouched.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 6 passed in `tests/recovery-ui.test.ts`. After the edit, the related unit run passed 52/52 tests across `recovery-ui`, `mobile-exam-ui`, `a11y`, `marked-feedback-display` and `question-navigation`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check -- --no-cache` passed with zero warnings, and `git diff --check` passed with only the existing LF/CRLF warning. Playwright completed a production build. The final related Chromium run passed 6/6 in 1.2 minutes: `marked-feedback-compact` and all five `radio-accessibility` journeys. The two-part journey asserted distinct `(a)` and `(b)` opener names, opened `(a)` with keyboard Enter, asserted both panel names, preserved both original rewrite values and checked 390px/1440px overflow. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,240 bytes gzip, leaving 292 raw bytes headroom under the unchanged 2,345,000-byte cap; no budget file changed. The final 390px and 1440px captures were inspected as images and were SHA-256-identical to the inspected R48 captures, confirming no visual change. The test server was stopped.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser accessible-name, keyboard, input-preservation and overflow assertions are not a real screen-reader pass. This synchronous labeling change adds no loading or network state; existing empty, error and success behavior was exercised only by the related journeys named above, not exhaustively.

**Parked work and next candidate.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. Completion-event deduplication, multi-part blank-answer counting, full-exam partial-save manual-retry identity, durable drafts, Henry's integration decision and a quiet-machine final production verify remain parked. The captures also show that `Dictate`, `Photo of working` and `Maths symbols` still repeat across open rewrite panels; R49 deliberately did not expand the shared `AnswerInput` cut. That helper-control context is recorded as a separate safe candidate with a browser assertion and performance measurement required, not as completed work.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. OpenBot reported 3 skipped runs at the start because the last run had not finished; the routine was not changed and remains active. Research used the OpenBot browser and public pages; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy, publish, payment or real learner submission was made. Files changed in this round: `src/components/ImproveAnswer.tsx`, `tests/recovery-ui.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R49-rewrite-opener-parts-phone.png` and `R49-rewrite-opener-parts-desktop.png` in the agent directory. Earlier R17-R48 work remains uncommitted and was preserved.

## Round 50 (19 December 2026): guided rewrite helpers keep their part

**Idea sentence.** A learner using a screen reader should hear which part of Revise's own exam question each dictation, photo, maths and transcription helper belongs to when more than one guided rewrite is open.

**Evidence and cut line.** R49 gave the rewrite openers, panels and textareas part-specific names, but the real two-part Mathematics journey still exposed repeated `Dictate`, `Photo of working` and `Maths symbols` buttons. Code inspection also found repeated upload, maths-token and handwriting-transcription names in the shared `AnswerInput`. The cut line was one optional `helperContext` prop, passed only by `ImproveAnswer` when its existing part-context flag is true, plus the established source and Chromium contracts. No visible copy, answer state, marking, attempt identity, save, storage, schema, network, AI, evidence, trust or analytics rule changed.

**Research actually inspected.** A fresh OpenBot browser check of [Inspicado](https://inspicado.com/) at 09:09:15 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent handwriting-marking tools, dictation and maths input, and accessible-name guidance; snippets were treated as leads, not verified product evidence. Pages actually opened and read one by one were [W3C Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/), [W3C Label in Name](https://www.w3.org/WAI/WCAG21/Understanding/label-in-name.html), [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/), [Cognito quizzes](https://cognito.org/features/quizzes), [MockAce](https://mockace.co.uk/) and [Plumi](https://tryplumi.app/). W3C supplied the principles that a name must distinguish repeated controls and contain their visible wording. Smart Mark describes typed or handwritten answers and improvement feedback; MockAce and Plumi were public-page checks only, and their vendor claims were not independently verified. Cognito's disposable public demo was followed through a choice, `Check my answer`, the resulting `Correct` state and focused `Next question`, then the reset next-question state. No account, cookie-consent change, upload, payment or real learner submission was used; coverage is not exhaustive. Only the general part-context and visible-label principles were adapted, with no branding, assets, screens or wording copied. Research tabs were closed.

**Design check.** The required local skill was read through `openbot.read_local_skill` at revision 34. The small-fix route used real code and browser material, an idea sentence, the swap check, relevant form guidance and step-15 Always; the existing routine also kept its Loop tier evidence in the local state file. The Floor rules for programmatic names, visible keyboard focus, readable content and no sideways scroll won over visual defaults. This is not a new feature or lifecycle flow: no learner datum, integration, cost, tracker, permission, notification, deletion, export or motion was added. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius or analytics changed; there was no new visual pattern to swap. The subject-specific behavior is the relationship between Revise's rendered part label and each helper in that part's rewrite. Work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `AnswerInput` now accepts an optional `helperContext` and derives an empty-or-` for …` suffix. When context exists, dictation and stop-dictation, photo and upload, maths opener, maths group and tokens, handwriting transcription, and transcription use/discard controls include that context at the end of their existing accessible names. The maths palette also has `role="group"` so its label is exposed. With no context, the suffix is empty and previous names remain unchanged. `ImproveAnswer` passes `part …` only for multi-part or explicitly labelled parts. Visible wording and all answer, dictation, photo, maths-insertion, re-marking and not-saved behavior remain untouched. Other `AnswerInput` call sites were not given the prop, so this is not a claim that every initial-answer or explanation helper now has a unique name.

**Verification.** Before the production edit, the new source contract was intentionally red: 1 failed and 7 passed in `tests/recovery-ui.test.ts`. After the edit, the related unit run passed 53/53 tests across `recovery-ui`, `mobile-exam-ui`, `a11y`, `marked-feedback-display` and `question-navigation`. Both `npm run type-check` and `npm run type-check:strict` passed. Full `npm run lint:check -- --no-cache` passed with zero warnings, and `git diff --check` passed with only the existing LF/CRLF warning. Playwright completed a production build and passed 7/7 Chromium journeys in 4.3 minutes including that build: `explanation-mastery`, `marked-feedback-compact` and all five `radio-accessibility` journeys. The two-part journey asserted distinct `(a)` and `(b)` dictation, photo, upload and maths names, opened and closed maths with keyboard Enter, asserted distinct maths-group and Multiply names, preserved both original rewrite values and checked 390px/1440px overflow. The explanation journey asserted the single-answer `Dictate` and `Photo of working` defaults. `npm run perf:budget` passed against the fresh build: route `/` measured 2,344,708 bytes raw / 679,240 bytes gzip, leaving 292 raw bytes headroom under the unchanged 2,345,000-byte cap; no budget file changed. The final 390px and 1440px captures were inspected as images and showed readable rewrite panels with no sideways scroll. The test server was stopped.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser accessible-name, keyboard, input-preservation and overflow assertions are not a real screen-reader pass. The handwriting-transcription, Use this transcription and Discard contextual names were source-checked but not exercised through a real photo/OCR provider journey. This synchronous labeling change adds no loading or network state; existing empty, error and success behavior was exercised only by the related journeys named above, not exhaustively.

**Parked work and next candidate.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. Completion-event deduplication, multi-part blank-answer counting, full-exam partial-save manual-retry identity, durable drafts, Henry's integration decision and a quiet-machine final production verify remain parked. R50 deliberately passed the new prop only from `ImproveAnswer`; `QuestionRunner`'s initial multi-part answer helpers still need the same context and are the next safe candidate, with pre-submit browser assertions. No counting, analytics or learner-data rule changed.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. The pre-existing routine was not created, edited, paused or rescheduled; its one-round hard stop held, the local state was read and updated, and no skill, permission or irreversible action changed. OpenBot reported 4 skipped runs at the start because the last run had not finished; the routine remains active. Research used the OpenBot browser and public pages, with only Cognito's disposable demo answered; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy, publish, payment or real learner submission was made. Files changed in this round: `src/components/AnswerInput.tsx`, `src/components/ImproveAnswer.tsx`, `tests/recovery-ui.test.ts`, `e2e/radio-accessibility.spec.ts`, `e2e/explanation-mastery.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R50-rewrite-helper-parts-phone.png` and `R50-rewrite-helper-parts-desktop.png` in the agent directory. Earlier R17-R49 work remains uncommitted and was preserved.

## Round 51 (19 December 2026): initial practice helpers keep their part

**Idea sentence.** A learner using a screen reader should hear which part of Revise's own exam question each dictation, photo, upload and maths helper belongs to before the first answer is submitted.

**Evidence and cut line.** R50 resolved the guided rewrite helpers but deliberately left `QuestionRunner`'s initial multi-part `AnswerInput` call sites without `helperContext`, so code inspection still found repeated `Dictate`, `Photo of working`, upload and `Maths symbols` names across parts. MockAce's guest Questions screen also showed two written-answer textboxes with the same generic name, while W3C explains that accessible names should distinguish controls. The cut line was one prop passed from the existing part map, one source assertion and pre-submit browser assertions. No visible copy, answer state, marking, attempt identity, save, storage, schema, network, AI, evidence, trust or analytics rule changed.

**Research actually inspected.** A fresh OpenBot browser check of [Inspicado](https://inspicado.com/) at 09:37:34 UTC on 19 December returned HTTP 503 and its temporary-offline page citing heavy bot traffic; no Inspicado product screen is claimed. Broad public searches covered direct UK revision products, adjacent marking and mock-exam tools, dictation, photo input and accessible-name guidance; snippets were treated as leads, not verified product evidence. Pages actually opened and read one by one were [W3C Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/), [MockAce](https://mockace.co.uk/), [Save My Exams Smart Mark](https://www.savemyexams.com/study-tools/smart-mark/) and [Cognito GCSE](https://go.cognitoedu.org/gcse). MockAce's public `Try a 2-minute lesson` action reached its guest Questions screen, with question numbers and marks beside two written-answer textboxes both named `Write your answer…`; no answer was submitted. W3C supplied the principles that names distinguish repeated controls and descriptions carry longer prompt context. Smart Mark and Cognito were public-page checks only, and their vendor claims were not independently verified. No account, cookie-consent change, upload, payment or real learner submission was used; coverage is not exhaustive. Only the general part-context principle was adapted, with no branding, assets, screens or wording copied. Research tabs were closed.

**Design check.** The required local skill was read through `openbot.read_local_skill` at revision 34. The small-fix route used real code and browser material, an idea sentence, steps 1, 3 and 7, relevant form guidance in step 6, and step-15 Always plus relevant App checks. The Floor rules for programmatic names, visible keyboard focus, readable content and no sideways scroll won over visual defaults. This is not a new feature or lifecycle flow: no learner datum, integration, cost, tracker, permission, notification, deletion, export or motion was added. Branding, SEO, paywall, swarm and motion sections were skipped as irrelevant. No theme, signature move, font, accent, radius or analytics changed; there was no new visual pattern to swap. The subject-specific behavior is the relationship between Revise's rendered part label and each helper in that part's initial answer. Work stayed solo; no blind review or real screen-reader pass is claimed.

**Change.** `QuestionRunner` now passes `helperContext` as `part …` to the initial `AnswerInput` for multi-part or explicitly labelled parts, using the trimmed existing label or its one-based position. The shared suffix added in R50 therefore distinguishes dictation and stop-dictation, photo and upload, maths openers, groups and tokens, and transcription controls before submission. A single unlabelled answer omits the prop and keeps its previous default names. Visible wording and all answer, dictation, photo, maths-insertion, marking and saving behavior remain untouched. `ImproveAnswer` and other call sites were not changed in this round.

**Verification.** The focused Vitest run passed 26/26 tests across `mobile-exam-ui` and `recovery-ui`. Both `npm run type-check` and `npm run type-check:strict` passed. Docs integrity passed across 58 files, 48 routes and 64 scripts. Focused ESLint on the three changed code and test files passed with zero warnings. Full `npm run lint:check -- --no-cache` initially exceeded a 180-second foreground limit without a diagnostic, then a background run exited 0 with zero warnings. `git diff --check` passed with only the existing LF/CRLF warning. Standalone `npm run build` exited 0: compilation took 44 seconds, TypeScript 45 seconds, and all 41 static pages generated. The first Playwright combined build/start invocation hit its 300000ms `config.webServer` timeout and ran no test. The resulting production build was then served directly on port 3106 and returned HTTP 200. Against that server, the affected Chromium `practice written answers` journey passed twice, including pre-submit distinct `(a)` and `(b)` dictation, photo, upload, maths-group and Multiply names, keyboard maths open/close, preserved drafts, the existing rewrite assertions and 390px/1440px overflow checks. The existing single-answer `explanation-mastery` journey also passed, including its default `Dictate` and `Photo of working` names. `npm run perf:budget` passed against the fresh standalone build: route `/` measured 2,344,708 bytes raw / 679,241 bytes gzip, leaving 292 raw bytes headroom under the unchanged 2,345,000-byte cap; no budget file changed. The final phone and desktop captures were inspected as images and showed readable content with no sideways scroll. The test server was stopped.

**Not confirmed.** Full `npm run verify`, the full unit suite and other browser journeys were not run. Real screen-reader, physical-device, slow-network, reduced-motion, no-script, real-provider, CI, staging and blind-review checks were not run. Browser accessible-name, keyboard, input-preservation and overflow assertions are not a real screen-reader pass. The initial-answer handwriting-transcription, Use this transcription and Discard contextual names were source-inspected but not exercised through a real photo/OCR provider journey. This synchronous labeling change adds no loading or network state; existing empty, error and success behavior was exercised only by the related journeys named above, not exhaustively.

**Parked work and next candidate.** The next learner-data item remains shared answer-submit recovery after an ambiguous post-commit failure, covering stable attempt, mistake, card and outbox identity with no duplicates. That needs Henry's identity/idempotency decision. Completion-event deduplication, multi-part blank-answer counting, full-exam partial-save manual-retry identity, durable drafts, Henry's integration decision and a quiet-machine final production verify remain parked. R51 resolves the initial multi-part practice helper context recorded in item 20; no counting, analytics or learner-data rule changed.

**Loop and files.** One design attempt, one accepted, zero rejected, zero escalated; cost not measured and no accepted-rate threshold is set, so no threshold-based pause was made. The pre-existing routine was not created, edited, paused or rescheduled; its one-round hard stop held, and no skill, permission or irreversible action changed. OpenBot reported 7 skipped runs at the start because the last run had not finished. Research used the OpenBot browser and public pages; local browser journeys used disposable profiles. No Notion or other external service write, commit, push, merge, deploy, publish, payment or real learner submission was made. Files changed in this round: `src/components/QuestionRunner.tsx`, `tests/mobile-exam-ui.test.ts`, `e2e/radio-accessibility.spec.ts`, this design log and the agent `BACKLOG.md`. Final captures are `R51-practice-helper-parts-phone.png` and `R51-practice-helper-parts-desktop.png` in the agent directory. Earlier R17-R50 work remains uncommitted and was preserved.
