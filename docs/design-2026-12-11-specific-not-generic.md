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
