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

## Failure log (step 15)

- Locally, `revise-site/icon.svg` and the icon PNGs are deleted in the
  working tree (pre-existing, preserved). The old page showed three broken
  images; the new page has no body images, so it renders whole locally.
  The favicon link still 404s locally until those files are restored.
- The old coverage card quoted per-subject statement gaps that no longer
  match the honest position; removed instead of re-quoted.
- Unchecked: a real screen-reader pass, slow-network phone timing, any
  conversion effect, and a screenshot of the app's Today card after its
  margin rule (CSS-only change, covered by the today-screen source tests).
  Screenshots are the judgement here, not traffic.
