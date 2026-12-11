# Changelog

## 2026-11-29 Focus timer (competitor routine)

- Added an optional device-local Pomodoro timer to Study: 25 minutes of focus, a 5-minute short break, and a 15-minute long break after four focus cycles, with start/pause/resume/reset and state preserved across reloads. The next phase waits for the learner rather than ticking through cycles while the tab is away. It is a clock only: it writes to localStorage, never to cards, review logs, the outbox, the streak or any progress claim, and the UI says so.
- Adapted from Quizlet's Pomodoro timer page (25:00 countdown, Start, 25-minute blocks with breaks; proprietary) and Anki's MIT-licensed Aura add-on (pause/resume, preserved state, short/long breaks). Behaviour only; no code, wording or assets copied.
- Checks: 13 focused domain/wiring tests pass; type-check, strict type-check, lint and docs integrity clean; Chromium E2E through `/study` proves start, tick-down, pause, reload persistence and reset. Full `npm run verify`, staging and cross-browser checks were not run.

## 2026-11-18 WJEC Maths quality pack expansion - second batch

- Added 29 more original, unreviewed exam questions to `wjec-maths-quality-expansion.ts`, covering the eleven remaining contracted Maths spec points with a question-count or recall/application deficit (algebra sp-02; conditional probability sp-02..03; coordinate geometry sp-02; differentiation sp-02..03; exponentials sp-02..03; integration sp-02; probability sp-02; trigonometry sp-02). Same honest provenance and one-point-per-mark worked answers as the first batch.
- All eleven statements now clear the four-question and recall/application thresholds; only "transfer" remains, which needs a real baseline link the helper cannot supply, so no statement newly reaches the full core bar. Regenerated the backlog and updated the README inventory. Verified: 0 gate-blocked items across all 65 expansion questions, unique slugs, both type-checks clean.

## 2026-11-17 WJEC Maths quality pack expansion

- Added 36 original, unreviewed exam questions in `src/content/questions/wjec-maths-quality-expansion.ts`, covering nine WJEC Maths spec points that previously had no approvable question (algebra sp-03..06, trigonometry sp-03..04, integration sp-03, coordinate geometry sp-03, probability sp-03). Each has one awardable mark-scheme point per mark and a worked answer the offline marker credits in full. Provenance is honest: `source: "generated"`, `verification: "unverified"`, `reviewer: null`; `lastChecked` records when the arithmetic and spec mapping were checked, not a review. Two independent teacher approvals are still required before any count as proof.
- All nine statements now clear the four-question and recall/application count thresholds; only the "transfer" category remains, which needs a real baseline link the quality helper cannot supply. No statement newly reaches the full core bar (which also requires transfer), so the 10/87 ceiling is unchanged; the Maths statement-slot deficit falls from 211 to 185. Zero questions are reviewed. The backlog, README inventory and tests are updated. No trust gate was loosened and no approval was fabricated.

## 2026-11-17 deck import failure

- Importing a deck now reports a storage/quota failure in the visible error area, keeps the preview so the learner can retry, and disables the button while the write is in flight. Export preparation failures are reported in the same visible way instead of failing silently. `tests/deck-io.test.ts` (30 tests) and the build/budget gate remain green.

## 2026-11-17 Segmented picker overflow

- Segmented controls now scroll inside a narrow viewport instead of widening the page, with 2.25rem-tall options. The fix is app CSS scoped to the picker's existing classes, so the `/` route's already-tight JS budget is unchanged (verified by `perf:budget`).

## 2026-11-17 landing page CTA

- The three "Open Revise" buttons on the static landing page opened the source repository instead of the app. They now point at the canonical app URL; the generated `index.md` was regenerated and the agent-file check is green.

## 2026-11-17 Windows test portability

- `npm run verify` now passes on Windows. Generated landing-site files are pinned to LF via `.gitattributes` so `site:ai-files --check` compares identical bytes, and source-string tests that assumed `\n` or `/` now accept CRLF and backslash paths.
- The Socratic examiner source assertion follows the shared `withTimeout` helper introduced with the AI timeout.

## 2026-11-16 AI request timeout

- Every browser AI call is now bounded by a shared `withTimeout` helper (30s; the Socratic examiner keeps its 8s). A stalled request returns the same offline fallback as any other failure instead of leaving the runner waiting. The helper replaces the examiner's inline timer, so the route budget is unchanged; `tests/ai-client-timeout.test.ts` pins the behaviour.

## 2026-11-16 answer submit guard

- `useQuestionExecution.submit()` now latches synchronously, so a second call before React commits `marking` cannot mint a second attempt id and record the answer twice. The latch resets in `finally`.

## 2026-11-16 CI and security-test evidence

- Added runtime tests for `POST /api/reviewer/decisions` (`tests/reviewer-routes-behaviour.test.ts`) covering origin, body cap, strict schema, all three reviewer-context states, rate limiting and audit-chain failure without a write. The route's gates were previously asserted only by searching its source for status strings.
- A push-triggered staging job was attempted but removed: GitHub rejects `continue-on-error` on reusable-workflow jobs, and all seven staging secrets are unset, so it could only make CI red. Staging stays manual/cron until those secrets are configured.

## 2026-11-16 lesson, review and header details

- The Learn roadmap renders its title once with a coherent heading level; the Exit button moved into the same header, node status labels are 11px, and "Up next" / "Next subject" name the two cases distinctly.
- Review keeps the streak counter visible through exam-style questions and uses a properly sized `<h1>` on both focused headers.
- Timed sprint, proof-check, Best Next Step and lesson headings fall back to "this topic"/"your course" instead of printing raw record ids when a lookup misses.

## 2026-11-16 small UX and copy fixes

- Schedule no longer renders a blank page when no subject is enrolled: it shows an EmptyState linking to Settings. The `.ics` download now defers revoking its blob URL and reports a generation error instead of failing silently.
- Practice disables its topic selector while "Generate similar questions" is in flight, so the queue cannot be rebuilt under a pending request.
- Library's leftover developer note with the inaccurate "More ways" label was removed; the study-mode controls it described are already visible.

## 2026-11-16 security and reliability hardening

- Production with AI or Supabase configured now fails closed instead of silently using per-process in-memory rate limits; the shared `consume_ai_quota` backend remains required there, and local/test behaviour is unchanged.
- The pilot-events route re-reads the caller's `pilotTelemetry` consent from their own settings row under RLS before any insert, refuses stale clients with 403, and fails closed on unreadable or encrypted settings.
- Pulse cursor ids and timestamps are allowlisted before interpolation into PostgREST filters. The rules exclude filter metacharacters while accepting the ISO timestamp variants and readable legacy ids real rows use; `tests/pulse-history-pagination.test.ts` covers injection attempts.

## 2026-11-16 engineering pass: bundle-safe fallback, enforced boundaries, billing and accessibility

- The last-resort "Keep practising" action now measures enrolled-topic supply in the domain on that path only. Today supplies a mistake-scoped map whose keys this draft reserves, so the fallback could almost never fire. `tests/supply-journey.property.test.ts` now mirrors the real caller.
- `src/domain` purity is enforced rather than documented: the graph test resolves the `@` alias, and `tests/domain-purity.test.ts` scans the tree for storage, network, UI and filesystem imports.
- `/api/ai` treats `STRIPE_SECRET_KEY` as a configured third party, so a deployment that sells Plus but lacks Supabase auth fails closed instead of relenting to local mode. `subscriptionChange` refuses to grant Plus from a signed Stripe event whose price is not one this deployment sells; revoking events still apply.
- A failed diagnose re-sit of a source question no longer opens a duplicate mistake and card on the same part, the flagship trust-gate variant of the repair-debt bug.
- Accessibility: arrowing search results now scrolls the active option into view; async practice notes and question position are announced; revealing a flashcard answer moves focus to the grade buttons; one-way disclosures no longer claim a false `aria-expanded`; a timed step no longer names a command when the served question does not use it. MCQ options are now a single-tab-stop radiogroup with arrow, Home and End keys (`radioMove`), pinned by `tests/radio-navigation.test.ts`.
- `AGENTS.md` now names the real auto-skip secrets (`REVISE_STAGING_*`, `TEST_DATABASE_URL`) instead of an unused `DATABASE_URL`.

## 2026-11-15 pass 122: a search page for every WJEC Physics topic, and Schedule says why the plan changed
Search: only 6 pages of the site were indexable, and the WJEC Physics hub sent search visitors to `/library?topic=…`, an app screen that is noindex and empty without the learner's data. Each of the 19 WJEC A-level Physics topics now has its own server-rendered page at `/wjec-a-level-physics/<topic>` (`physicsTopicGuide` in `src/lib/physics-guides.ts`, route `src/app/wjec-a-level-physics/[topic]/route.ts`). Each page shows:
- how often the 2022–2025 papers examined the topic, in which units, with links to each question on WJEC's own papers;
- the specification statements, linked to their lessons where one is written;
- what earns marks and where marks are lost;
- the misconceptions;
- the definitions to learn;
- the trust position.

The past-paper topic data is Revise's own classification of 126 questions, labelled as unreviewed. No lesson check, model answer, trap or worked answer appears (a test checks every taught point). Every page has one H1, a title of at most 60 characters, a description of at most 160, a canonical URL, structured data (WebPage and a three-level BreadcrumbList that matches the visible breadcrumb) and no executable script. The pages are in the sitemap. The hub and the past-papers page link to them instead of the library. An unknown topic is a 404. A topic page's markdown twin is its library twin (`/library.md?topic=…`, the same key points, errors and misconceptions), recorded in `NO_TWIN` in `tests/markdown-twins.test.ts`.

Schedule: `replanSummary` (why the plan rebuilt itself: an exam date, target, availability, subject or topic list changed, or sessions were missed) was computed but shown nowhere. Schedule now shows it (`schedule-replan-summary`). `e2e/gcse-physics-course.spec.ts` checks it after the topics-changed rebuild of pass 120. It lives in memory, so it is shown in the visit when the rebuild happened, not after a reload.

## 2026-11-15 pass 121: GCSE chemistry is a GCSE course
Like GCSE physics before pass 119, every board's GCSE chemistry was built from the WJEC A-level outline: its lessons and flashcards taught Kc, orders of reaction, electrode potentials and NMR. `GCSE_CHEMISTRY_OUTLINE` (`src/domain/curriculum/outlines/gcse-chemistry.ts`) is the DfE GCSE chemistry content: 32 topics in nine units, 142 statements, the document's bullets under its own headings. Its "use of mathematics" lists are cross-topic skills, so they are not topics. The transition-metal and potable-water bullets are split so each statement asks one thing. No slug matches an A-level one, so the A-level seed cards a learner already has retire (pass 119) and their old mistakes are read on the new tree (pass 120). All four boards use it; the labels say so, and WJEC's says its Welsh GCSE is regulated separately. The onboarding note now names "Chemistry and Physics".

Questions: 74 shared templates reach GCSE chemistry. 37 are placed on a GCSE statement and 37 withheld (`GCSE_CHEMISTRY_PLACEMENT` in `src/content/gcse-question-scope.ts`). The withheld ones are A-level material: Kc, orders, E°cell, ionisation energies, d-orbitals and ligands, oxidation states, London forces, pH from log[H⁺], IR/NMR, carbonyl tests, amines and enthalpy per mole. Also withheld are q = mcΔT and relative atomic mass from isotope abundances: the boards teach them, but the DfE chemistry content has no statement for them, and this outline does not invent one. 19 original items (`gcse-chemistry-course-`, ×4 boards) cover the 16 topics left without a question, plus atoms and ions, electrolysis of solutions and industrial conditions for the three boards the AQA-only packs leave bare. Every topic now has a question on every board. Nine misconceptions were retagged. The four that are A-level material (pV = nRT in kelvin, 4s/3d ionisation, calorimetry mass, curly arrows) moved to A-level chemistry subjects, keeping their ids.

Tests: `tests/gcse-question-scope.test.ts` (outline, labels, no A-level idea in a topic or in a question's stem, prompts, model answers or mark schemes, every template placed or withheld, every topic covered on every board, misconception topics). `e2e/gcse-physics-course.spec.ts` also runs a GCSE chemistry student's lessons and flashcards. GCSE biology and maths still use the A-level tree. The `/` route grew by 399 bytes and went over its budget. It is back under, at 2,339,978 of 2,340,000 bytes, because the GCSE label ids are now built from boards × subjects and the two DfE disclaimers share their common text. The budget was not raised, and there is almost no headroom left.

## 2026-11-15 pass 120 (search): structured data on the indexable pages, no links to a dead landing site
A search audit of the live site (www.revise.my.id, fetched as Googlebot) found the basics already right. robots.txt allows Googlebot and every AI search crawler, the sitemap lists the indexable pages, and /welcome, /pricing and the four WJEC Physics guides are server-rendered with their own title, description, canonical and one H1. Lab vitals on those pages pass (LCP 0.2–0.9 s at 4× CPU slowdown on a Pixel 7 profile, CLS 0, no JavaScript). The app's screens stay noindex on purpose: without the learner's own data they are a 50-word shell. Two real faults are fixed. (1) The static landing site's address (`LANDING_URL`) answers DEPLOYMENT_NOT_FOUND, yet the app's Organization JSON-LD named it as `sameAs`, and llms.txt, ai.txt (`contact`) and the home page's markdown twin linked it. Nothing the app serves links to it now, and ai.txt's contact is /welcome. (2) The indexable pages carried no structured data, because route handlers bypass the root layout. Each now has an ld+json block with Organization, WebSite and WebPage, and the guides have a BreadcrumbList that matches a visible breadcrumb (Revise › WJEC A-level Physics › page). No author, FAQ, review or date markup is added: the pages name no author and have no FAQ. The zero-JavaScript tests now allow only that data block (`tests/physics-guides.test.ts`, `tests/billing.test.ts`, `tests/honest-entry.test.ts`). Not fixable in code: Search Console submission, the domain (`.my.id` is Indonesia's country code, which Google uses as a location signal), backlinks, and a named author.

## 2026-11-14 pass 120: work done before a topic tree changed is read on the new tree
Reviewing pass 119: a GCSE physics student's mistakes, attempts and plan blocks recorded before the rebuild still carried the A-level topic ids the subject no longer has (for example `aqa-gcse-physics.kinematics-dynamics`). Every filter let them through and nothing could act on them. With a lost mark stored that way, Today ignored the debt and led with an unrelated topic (checked by reverting the fix and running the new e2e), repair missions had no question to serve, and a plan block linked to an empty practice queue. The questions themselves mostly survived under the same id, retagged to the GCSE outline. `liveRecords` (`src/domain/card-retirement.ts`) now reads every record on the current tree. A mistake moves to the topic its question part now tests. A mistake whose question was withheld as A-level material, or that has no question, is retired: hidden, never deleted. An attempt takes its question's current topics, and a card made from a mistake moves with the mistake. Nothing is rewritten to move it; a relocated mistake the learner then works on is saved as read. The store, the recommender, the revision sessions, `recordAttempt` (retests, repair and mission-retry matching) and the planner all read this live view. The planner also has a new reason, `topics-changed` (`plannedTopicsLeftTree` in `src/domain/replan.ts`): a pending block on a topic its loaded subject no longer has is rebuilt at the next boot even when no other input changed. The check is against the whole tree, not the year-scoped one, and done history is kept. Tests: `tests/gcse-question-scope.test.ts` (relocation against the real bank), `tests/replan.test.ts`, and `e2e/gcse-physics-course.spec.ts`, which stores an old-topic mistake, attempt and plan block and checks that Today and Study name "Speed, velocity and acceleration", show no raw id, and keep no pending block on the old topic. Still open: the replan summary (`replanSummary`) is computed but no screen shows it, so the student is not told why the plan changed.

## 2026-11-14 pass 119: GCSE physics is a GCSE course
Every GCSE subject (16: AQA, Edexcel, OCR and WJEC, in biology, chemistry, physics and maths) was built from the WJEC A-level topic tree, so a GCSE student's lessons, flashcards and library taught photons, simple harmonic motion and gravitational potential, as the subject's own disclaimer admitted. GCSE physics, on all four boards, now builds from a GCSE outline transcribed from the DfE "GCSE subject content: biology, chemistry and physics" (May 2019), the document the England boards' specifications are built on: 8 areas, 25 topics, 116 statements (`src/domain/curriculum/outlines/gcse-physics.ts`), each topic with key points and common errors written by Revise (unreviewed). Its 190 GCSE physics questions (58 on AQA, 44 on each other board) came from templates tagged to the A-level outline, and many were A-level material; every template is now placed by hand (`src/content/gcse-question-scope.ts`): retagged part by part to the GCSE statement it tests, or withheld from GCSE subjects (photon energy, the photoelectric effect, Young modulus, simple harmonic motion, gravitational potential, centripetal acceleration, emf and internal resistance; 14 templates, 16 AQA questions). A template that is not placed is withheld, and a test lists it. That left 16 of the 25 topics with no question on three boards, so 16 new GCSE questions, one per uncovered topic, are added for every board (`src/content/questions/gcse-physics-course.ts`); every GCSE physics topic now has at least one question. Topic slugs never reuse an A-level slug, so GCSE cards install fresh; the A-level seed cards a GCSE student already has are retired from review, the library and the learner model, never deleted (`src/domain/card-retirement.ts`). The label says the topics follow the DfE content, not yet the board's own order and numbering, and for WJEC (regulated by Qualifications Wales) that its GCSE is not built on that document. GCSE biology, chemistry and maths still use the A-level tree and keep their old disclaimer. Tests: `tests/gcse-question-scope.test.ts`; four GCSE pack tests now check the questions that ship.

## 2026-11-13 pass 118: a lesson with no teaching says only what Revise has
Every pass so far walked a Physics student, the one subject with written teaching. Every other lesson is an outline: all 108 in WJEC Chemistry, 114 in Biology, 87 in Maths, and every reference subject. An outline was dressed as a full lesson built from the specification wording. It opened on a screen restating the point; its "model answer" was the statement plus stock phrases ("keep the condition, comparison or cause attached to the key term"), shown twice; its check asked which statement was this checkpoint's title; and its trap and misconception were attached by list position, so in WJEC Chemistry the trap shared no word with its point in 77 of 108 lessons. An outline now has: the point (what the specification asks, with its reference, and, once the student has said what they already know, the topic's authored key points that share at least two terms with it; 63 of 108 Chemistry points have one), the usual mistake and the misconception only when one bears on the point, as a decision with the answer not printed above it, and the summary's exam question on the point from pass 116. Nothing is invented: a point with no key point on it says so and sends the student to their notes. The repeated success-criteria panel is gone from outlines, and a lesson with no checks finishes as "Outline done." rather than "0 of 0 correct". Tests: `tests/lesson-roadmap.test.ts` (every outline in four subjects), `e2e/learning-roadmap.spec.ts`.

## 2026-11-12 pass 117: coming back days later, Today shows today
The one stage not yet walked was Revisit. A student who answered the quick check, started a flashcard session and left came back one day and five days later (the browser clock moved forward on the same profile) to a Today that showed only "Resume interrupted revision: Spaced repetition, continue at 5 of 16, last active 12 Nov" under "This is the best use of your time right now". The three marks lost in the quick check, the week line and the choice of what to study were all hidden until that card was dismissed. An interrupted run now leads Today only while it is fresh: the day it was left, or within four hours across midnight (`checkpointLeadsToday`). From the next day the recommendation leads again ("Recover 3 marks in Electric circuits") and the run is one line beneath it, "Left unfinished on 12 Nov: spaced repetition, 4 of 16 reviewed", with Resume and Dismiss. The line is left out when the recommendation is the same mission. Nothing about the checkpoint itself changes: the pages still restore from it. Tests: `tests/checkpoint-progress.test.ts`, `e2e/resume-steps-aside.spec.ts`. A session left straight after its first card also read "0 of 16 reviewed", because the position is written after the grade; the count now comes from the review log (`checkpointReviewedCount`).

## 2026-11-11 pass 116: a lesson teaches from its first screen, and ends on a question
Walking Learn as a Year 12 WJEC Physics student showed the 108 taught lessons spent their first screen (a fifth of the lesson) restating the specification point five times and then asked for it to be "recalled" before anything had been taught. Every later step repeated one generic typed recall ("Write the key idea in one clear sentence") beside its real task, with the text to be recalled still on screen; the worked example was shown whole and then asked to be "covered"; the usual-mistake step printed the right answer above the question that asked for it; titles were cut mid-word in lower case ("distinguish scalars from vectors and resolve a vector into perpendicu…"); and the summary offered only the next lesson, under "What to practise next" with a tick. A taught lesson is now the idea with a check question, a worked example revealed a step at a time ("say what comes next before you look"), an exam question answered in a box before its model and checklist are shown, and, where one is written, the usual mistake as a decision. Each step has one task (`LessonStep.task`) and the Next button says what is still to do. The summary leads with "Try an exam question on this": an unaided question on the lesson's own specification point (`lessonPracticeHref`, `/practice?…&point=…&from=lesson`), labelled practice, not proof, and the practice page says it was opened from a lesson rather than from a lost mark. The intro and the full not-teacher-reviewed note are said once, on the first step. Outline lessons (subjects with no written teaching) are unchanged. Nothing a lesson does is recorded as evidence. Tests: `tests/lesson-roadmap.test.ts`, `tests/practice-step-mode.test.ts`, `e2e/lesson-teaches-then-practises.spec.ts`.

## 2026-11-10 pass 115: a failed repair no longer grows the debt, and what follows it works
A fresh walk as a student who gets the repair wrong found four breakages after the point pass 114 stopped at. (1) Every failed repair or supported-practice question opened new mistakes and cards, so the marks "still open" went 12, 18, 26 across three runs of trying to repair them. A mission's own repair and practice questions are now a further go at its open mistakes (`missionRetryParts`): the attempt is saved and still moves mastery, but no new mistake or card is created, and the same walk now stays at 8. Unaided stages are unchanged. (2) "Continue" after a step did nothing when the next step was the same mission stage, because it linked to the page already open; it now starts a fresh run, and any other same-page next step reloads rather than doing nothing. (3) A wrong answer that shared words with the mark scheme was shown "Human review requested: AI mark confidence is 45% ... saved for a second-marker decision" for a mark made on the device, with no AI and no reviewer. A device mark now says once, in the provisional box, that Revise could not be sure of it and is leaving it out of progress; AI marks keep their box. (4) The summary of that session read "Not checked: nothing was marked" beside "1 of 1 questions completed" and promised to "turn early success into evidence" after 0/3. It now says the mark could not be counted, lists it, and points at the repair when the session moved nothing. Tests: `tests/repair-retry-and-summary.test.ts`. A second sweep then fixed what that left and what the browser suite showed once it ran again. (5) A correct calculation that restated its value in another scale (`= 0.70 = 70%`, `= 144000 J = 144 kJ`, `25.0 cm³` then `0.0250 dm³`, `2 min` then `120 s`) was reported as "contradictory working" with high confidence, which became the mistake's stored cause and held the mark back as unreliable; a value and its restatement now agree when the unit accounts for the difference, and a real conflict (`0.7` then `7%`) is still one. (6) A low-confidence AI mark said "Human review requested ... saved for a second-marker decision", but nothing in the product sends a mark to a person; it now says the AI marker was not sure, that the mark is left out of progress, and that nobody re-marks it. (7) An "Unaided exam question" or timed step could open the question a guided step had just shown with its hints, so the unaided step was recorded as supported practice; those steps now put any question whose hints were already opened last (`deferSupportedQuestions`). (8) Six browser specs had gone stale while the suite was not running (the quick-check result heading, "Start practice check" on a subject with no reviewed questions, a flashcard grade the spec navigated away from before it saved, the quick-check header lines from pass 114); all pass again. Tests: `tests/physics-marking-repairs.test.ts`, `tests/practice-step-mode.test.ts`, `tests/low-confidence-mark-escalation.test.ts`.

## 2026-11-10 pass 114: the next step follows the answer, full marks says what you did, and the question comes first
Four gaps left by pass 113, and two stale tests. (1) After a lost mark the next step was still the topic's plan, so "I don't know" and a slipped conversion both got "Guided application". `gapNextStep` now chooses from what the answer showed when that reading is clear or likely: a gap in the idea goes to a guided question on the same specification point, a slip to an unaided one, a point left out back to "Improve my answer"; an unsure reading leaves the plan in charge. The links carry `point=`, which `/practice` honours by putting questions on that point first (reviewed ones still held back for proof) and saying when it has none. (2) The reading gained one clear case: a line of the student's own arithmetic that does not add up ("600 − 420 = 190"), quoted with what it comes to; rounding, percentages and chained sums are left alone. (3) Every full-mark answer read "practice, not proof", which is a statement about the question. `readFullMarks` now says what the student did (unaided on a question they had not seen, a familiar one, or with help) and separately what Revise can claim; no ledger, gate or proof rule changes. (4) On a phone the first quick-check question started about 700px down under four statements that it was practice; the check now keeps one line while answering and the answer box is in the first screen, the runner shows one trust line per question instead of two, and a question opened by its own link is shown without the practice hub, topic row and navigator. Tests: `tests/answer-gap.test.ts`, `tests/hint-ladder-focus.test.ts`, `tests/practice-next-step-gap.test.ts` and `tests/full-marks-reading.test.ts` pin passes 113 and 114, and the two assertions left stale by 7872e41 (the lesson's renamed comparison heading, the removed topic reminders) are updated so `verify` can pass again. (5) A specification point has one authored worked example and often covers several ideas, so the example could be about a different one (a parallel network for an internal-resistance question). `chooseAnsweredExample` now prefers a question the student has already sat on the same point, with its own model answer, when it shares more of this question's words than the taught example; a question never sat is not used, because showing its answer would spend it unseen. Looked at and left alone: the mistake backlog after a weak first check (at most five mistake cards, already paced by the daily new-card limit, and Today shows one mission). Not done: wrong-option diagnosis for multiple choice (the bank has no per-option rationale to read) and an audit of the AI marking path.

## 2026-11-10 pass 113: a lost mark says why, and the repair teaches it where it was lost
Walking the app as a Year 12 WJEC Physics student showed the weak link was Repair. Asked for an efficiency, the hint ladder said "Think about: W = Fs cosθ" and warned about omitting cosθ, because it always took the topic's first key point and first common error; its "worked solution" was the mark scheme joined with dots; and in the adaptive session "Give up" recorded heavy support and showed nothing. Writing `600/420 = 1.43` got "This response does not yet address what the question is asking for", and stating that drag is bigger than weight got "drops marks on detail rather than understanding", both chosen from the percentage. "I don't know" on a data question was filed as a data-handling problem, so the first mission was built for the wrong cause, and its "Repair it" step was another question with those hints. Now: (1) `src/domain/answer-gap.ts` reads the answer itself (blank or not known, the opposite of a scheme point, a division the wrong way round, a power of ten out, points not in the answer) with a stated certainty; readings that rest on the answer feed the existing classifier, so the stored cause, the mission and Today's reason follow ("mainly through missing knowledge"), and uncertain ones are worded as possibilities and stored nowhere. (2) The marked result shows **Why the marks went**, then teaches the point in place from the authored teaching: the idea, the usual trap, a worked example revealed a step at a time and one unrecorded check, labelled not yet teacher-reviewed. (3) The hint ladder is built from the question's own specification point: which idea, the idea, a similar problem worked, then this question's model answer; subjects without authored teaching get the key point and common error closest to the question. Tiers and evidence weights are unchanged. (4) A repair mission for a gap in the idea opens each question taught and says the next step removes the help; a slip keeps help on request. Teaching is chosen by `chooseTeachingPoint`, which keeps a question's tag unless it is in doubt (55 of 1,656 written Physics questions move). Nothing here changes a mark, a trust gate or what counts as proof; no schema change. Checked by hand in a browser at 390px on a fresh profile (quick check, Today, mission repair, guided step, MCQ), with lint, both type-checks and a production build; the automated suites were not run and no test was added, at the owner's request.

## 2026-11-07 pass 112: flashcard statistics, Anki-style (future due, review calendar, card info)
Anki's statistics screen is how its users see a heavy day coming and whether their reviewing is regular. Revise had a deck panel and a per-card panel (`DeckStatsPanel`, `CardStatsPanel`) that nothing rendered. Study now has **Flashcard statistics** (also `/study?stats=1`) for the enrolled decks: **cards due over the next 30 days** (studied cards only, overdue cards counted today, buried cards on the day they return, suspended never), with today, tomorrow and the next seven days and the busiest day; a **review calendar** of the last 26 weeks (shaded by the learner's own spread, the busiest day darkest); a "show the numbers as tables" view of both; and the deck panel. The review screen's **Card info** (after the answer shows) opens the card's own panel: ease, lapses, interval, recall now, grade history and its forgetting curve. The deck panel's "199 due now" counted never-studied cards as due beside a forecast of 0; it now reads "N reviews due · M new", and its average ease and stability are taken over studied cards only (a new card's starting values are not a measured memory). Its retention verdict judges against the learner's desired retention rather than a fixed 90% (90% keeps the old 80/87/94 bands). Everything shown is a count of what is scheduled or what happened. Tests: tests/review-stats.test.ts, e2e/flashcard-statistics.spec.ts. Verified: see the PR.

## 2026-11-07 pass 111: choose how much you want to remember (desired retention)
FSRS schedules each card's next review for the day predicted recall falls to a target; Anki exposes that target as its main FSRS setting, "desired retention", and Revise had it fixed at 90%. Settings now has **Desired retention** (80%, 85%, 90% or 95%; default 90%) with a line on what it does to the gaps between reviews (80%: about 3.3× longer than at 90%, 95%: about 2.5× shorter), and the review buttons preview the intervals it sets. The tuning check (`validateFsrs`) already worked out a suggested target once 200 reviews showed recall running off target, but nothing used it; it now judges recall against the learner's own target, and Settings offers "Use N%" with its reason. Nothing changes the target for the learner. The target moves only the interval: stability and difficulty depend on the grade and on recall at the moment of review, so mastery, readiness and the forgetting curve are unchanged. Each grade records the target it used on its CRDT event (`CardGradeEvent.retention`, omitted at the default so older logs keep their shape), and sync replay schedules each event at its own target; before this, a replay would have reset every due date to the 90% interval. Tests: tests/desired-retention.test.ts. Verified: see the PR.

## 2026-11-06 pass 110: only the subjects a learner studies download at boot
Every subject's topic tree was in the first-visit bundle, all 35 of them, though a learner studies a few. The 31 reference subjects now register their metadata at startup (`src/domain/curriculum/catalog.ts`) and load their units and topics on demand, each as its own chunk; the WJEC flagships stay eager because the question bank is written against them. The store loads the learner's subjects before seeding their cards, enrolling on a new subject loads it and installs its cards (keeping any already on the device), onboarding preloads every subject in idle time so choosing one offline still works, and a page opened for another subject waits for it (`CurriculumGate`). Server-side twins, agent files, the AI route, scripts and the domain worker load everything. The `/` route fell from 2,440,782 raw / 696,654 gzip to 2,240,063 / 652,385; its budget is lowered to 2,340,000 / 685,000, which keeps room for the AQA specification structures (#162). Seed cards are now installed for the learner's subjects and the four flagships, so a profile no longer writes cards for reference subjects it never studies. Tests: tests/lazy-curriculum.test.ts, e2e/lazy-curriculum.spec.ts; offline, mobile, onboarding and fresh-student e2e re-run. Verified: see the PR.

## 2026-11-06 pass 109: AQA A-level Biology, Chemistry, Physics and Maths follow the AQA specification
All 28 reference subjects were built from one WJEC A-level outline per science, so an AQA student saw WJEC unit names and "Unit 1.1(a)" references and had no topic for whole AQA sections (the immune system, digestion, nervous coordination, gene expression, thermodynamics, Period 3 oxides, aqueous ions, amino acids and DNA, measurements and errors, particles, capacitance, and the five Physics options). These four subjects are now structured section by section from the AQA specification PDFs (7402, 7405, 7408, 7357), checked 6 Nov 2026: units are AQA's sections (3.1 Biological molecules... ; Pure A–J, Statistics K–O, Mechanics P–S), topics carry AQA titles and references, and 20 topics were added with authored notes and one exam-style question each. Every existing topic and statement id is unchanged, so learners' cards, mastery and the existing questions stay attached; four outline statements AQA does not examine (respiratory quotient, Group 2 thermal stability, diazonium coupling, 2D momentum) were dropped, and Vmax/Km stays labelled "Beyond 7402" because an existing question uses it. The subjects now say their topic lists follow the specification but are not teacher-checked; the manifest's AQA links, which had all gone 404, point at the specification PDFs. Edexcel, OCR and GCSE subjects are unchanged so far. Tests: tests/board-structure.test.ts. Verified: see the PR.

## 2026-11-06 pass 108: a daily limit on new flashcards
A review session took up to a quarter of its queue as new cards, but nothing bounded a day: five sessions in one evening started about 75 new cards, and their first reviews all fell due together a few days later, the review avalanche Anki's per-day new-card limit exists to prevent. Revise now has the same limit (Settings, "New cards per day": 5, 10, 20, 30 or 50; default 20). Cards first studied today are counted from each card's synced grade log, so a card started on another device counts too; a card with no log counts only if its one review was today. Ordinary review sessions and the Today plan's "N new, M reviews" split respect what is left; the mistakes queue (repair the learner asked for) and custom study do not spend it. The Today split used to count every installed new card. Also: four Settings fields wrap a Segmented button group, and since pass 107 made Field's label name its first control, they named and activated the first option; they now use `labelled`. Tests: tests/daily-new-card-limit.test.ts. Verified: see the PR.

## 2026-11-05 pass 107: your own diagrams become labelling cards
Anki's image occlusion is what students cite for figure-heavy subjects. Revise already reviewed diagram cards (numbered prompts, Label a diagram) but only for its six authored figures; nothing in the UI could make one. The library's "Write a card" now has a Diagram type: add a photo or screenshot, tap where each label belongs, name the numbered points. The photo goes on the card's `imageUrl` (the field sync and deck export/import carry at full size) and `back` names it with a `card:image` placeholder, because deck import caps `back` at 8000 characters. Photos are re-encoded through a canvas, dropping camera GPS/device metadata, and fitted under 1.5 MB. Share links carry text only, so photo diagrams stay out of them and the share panel says so; a file keeps them. Also fixed: `Field` set `htmlFor` to an id no child carried, which overrides a wrapping label, so all 40 Field-wrapped controls had no accessible name. Tests: tests/learner-diagrams.test.ts, e2e/learner-diagram-card.spec.ts. Verified: eslint, tsc, strict tsc, targeted vitest, production build, and the new e2e plus diagram-mode and repair-plan-step-modes e2e in Chromium.

## 2026-10-30 pass 106: Unit mocks now reach the full 80 marks
Biology and Chemistry Unit 1 mocks stopped at 79/80 because the greedy fill had no question with exactly the marks left, so the paper and clock were shortened. `repairShortfall` now swaps up to two picks for unused questions to close the gap exactly, preferring the fewest changes, then trusted/unseen questions, then closest topic shares. Verified: every Year 12 Physics, Chemistry, Biology and Maths Unit 1/2 mock is now complete (new tests; old code fails Chemistry/Biology U1). A2 Maths Units 3/4 are still bank-limited.

## 2026-10-30 pass 105: a linear board's Paper 1 no longer ends the plan, and paper days stay free
Since pass 99 onboarding saves one row per paper for AQA, Edexcel and OCR, but `subjectRunUpEnd` still ended a subject's run-up at its next whole-subject date, so a Year 13 plan stopped revising Biology at Paper 1 and left the fortnight before Papers 2 and 3 empty, and missed work could not roll past Paper 1. The run-up now always ends at the last paper still ahead (one date behaves as before). A subject takes no block, planned or rolled, on a day it sits one of its papers, and a missed block for a topic whose unit paper is already sat stays missed instead of being re-queued after the paper. Exam outlook on Today and the grade-prediction log took the first stored exam row for a subject (an arbitrary unit or paper, possibly one already sat); both now use the next paper still ahead (`nextSubjectExam`). Tests: tests/planner.test.ts, tests/exam-timetable.test.ts. Verified: eslint, tsc, strict tsc, full vitest; no browser run.

## 2026-10-29 pass 104: Biology Unit 1 gets worked cells, biochemistry, enzymes, membranes and nucleic-acid questions
Biology Unit 1 topics such as cell fractionation, glycogen/cellulose, triglycerides, protein structure, enzyme inhibition, osmosis, DNA and protein synthesis had one or two questions each. 9 new original questions (about 52 marks) include magnification (3 µm), enzyme rate and inhibitor effect (0.40 cm³ s⁻¹, 62.5%), potato osmosis (−12.0%), base-pair percentages (22% guanine) and transcription to mRNA. One scheme point per mark; not reviewer-approved, so nothing counts as Proven. Marker ratchet 715 to 728. Verified: tsc, strict tsc, authoring/content/trust/review-gates/docs checks, targeted vitest; no browser run.

## 2026-10-29 pass 103: Chemistry Unit 1 gets worked moles, atomic structure, bonding and redox questions
Unit 1 had the thinnest AS Chemistry bank (45 questions) for the calculations Year 12 sit first. 8 new original questions (about 38 marks) cover empirical and molecular formula (CH2, C4H8), titration concentration (0.0800 mol dm⁻³) with why concordant titres matter, gas volume from magnesium (480 cm³), percentage yield (75.0%), relative atomic mass from isotopes (35.5), ionisation-energy definition and group trend, shapes and bond angles (BF3, NH3, H2O) and a manganate(VII) redox titration (0.0920 mol dm⁻³). One scheme point per mark; not reviewer-approved, so nothing counts as Proven. Verified: tsc, authoring/content/trust/review-gates checks, targeted vitest; no browser run.

## 2026-10-29 pass 102: Chemistry Unit 2 gets worked energetics, kinetics and equilibria questions
Unit 2 had too few multi-part items for Hess cycles, bond enthalpies, calorimetry, Maxwell-Boltzmann, rate equations and Kc. 8 new original questions (about 38 marks) cover Hess formation of methane (−76 kJ mol⁻¹), bond-enthalpy combustion (−818 kJ mol⁻¹) and why it is approximate, calorimetry with error evaluation (−67.9 kJ mol⁻¹), Maxwell-Boltzmann temperature change, catalysis, orders and k with units from initial rates, Kc for ammonia, and Haber conditions. One scheme point per mark; not reviewer-approved, so nothing counts as Proven. Marker ratchet 705 to 715. Verified: authoring/content/trust/review-gates checks, targeted vitest; no browser run.

## 2026-10-29 pass 101: Chemistry Unit 3 gets a real question bank for electrochemical cells and p-block
Chemistry Unit 3 had only 10 questions, with electrochemical cells and p-block at two each. 12 new original multi-part questions (about 55 marks) now cover standard electrode potentials and the hydrogen electrode, E°cell calculations and feasibility (Zn/Cu, Fe³⁺ with I⁻ and Br⁻, Mg/Ag), cell diagrams, salt-bridge roles, planning a fair measurement, why E° does not predict rate, period 3 radius and ionisation-energy dips, oxide acid-base behaviour with equations, chlorine disproportionation and period 3 melting points, each with one scheme point per mark. Not reviewer-approved, so nothing counts as Proven. The marker self-consistency ratchet rose 689 to 705 (symbol-heavy model answers the offline marker misses). Verified: tsc, targeted vitest, content checks; no browser run.

## 2026-10-28 pass 100: Biology AS Unit 2 gets a real question bank
Biology Unit 2 (Biodiversity and Physiology of Body Systems) had only 27 questions, so Unit 2 mocks and missions kept repeating. 14 new original multi-part questions (about 70 marks) now cover gas exchange (surface area to volume, ventilation, counter-current flow, tracheae), the heart and blood (valves, cardiac output, tissue fluid, Bohr effect), plant transport (transpiration, cohesion-tension, mass flow) and biodiversity (Simpson's index, transects, antibiotic resistance), each with a one-mark-per-point scheme and worked numbers. Not reviewer-approved, so nothing counts as Proven.

## 2026-10-28 pass 99: AQA, Edexcel and OCR exam dates from the boards' own summer 2027 timetables
Pass 98 filled in real dates only for WJEC; every AQA, Pearson Edexcel and OCR A level got a labelled estimate (second Monday in May). All three boards have published their FINAL summer 2027 GCE timetables, so a Year 13 student on a linear board now gets every paper's date and session read off the board's own PDF (checked 28 Oct 2026, source URLs in `src/domain/exam-series.ts`): AQA Biology, Chemistry, Physics, Maths, Computer Science, Economics and Psychology (AQA May/June 2027 A-level timetable, Version 1.2); Edexcel Biology (9BI0), Chemistry, Physics and Maths (Pearson Edexcel GCE Summer 2027 FINAL); OCR Biology A, Chemistry A, Physics A and Maths A (OCR June 2027 Final Examination Timetable). The note reads "From the <board> summer 2027 timetable: Paper 1 Mon 7 Jun (pm), ..." with a Source link, and onboarding saves one whole-subject row per paper ("Biology Paper 2"), so every topic counts down to the next paper still ahead (a linear A level can examine any topic on any paper). Papers already sat drop off. Year 12 on a linear board sits in summer 2028, which no board has timetabled, so it keeps the "Estimated" label, as does any subject or series not recorded. A `provisional` status (labelled as such, with its source) is ready for when a board has only a provisional timetable; none is used today. Eduqas has no subjects in Revise, so it is not covered. Tests: tests/exam-series.test.ts, tests/onboarding-auto-board-dates.test.ts. Verified: tsc, eslint, targeted vitest; no browser run.

## 2026-10-28 pass 98: onboarding works out your exam board and exam dates
Onboarding asked for the board on its own screen and then for a date per subject that most students do not know in October. Step 1 ("You & board") now asks which year you are in and where your school is (Wales, England, Northern Ireland, Other). Wales preselects WJEC with a "Not WJEC? Change board" button; Northern Ireland would preselect CCEA, but Revise has no CCEA content, so it says so and shows the board grid; England and Other keep the grid with nothing chosen. The exam-dates step then arrives filled in from `src/domain/exam-series.ts`: Year 12 WJEC students get their AS Unit 1 and 2 dates and Year 13 their A2 Unit 3 and 4 dates from the WJEC Summer 2027 FINAL GCE timetable (Biology, Chemistry, Physics, Maths; source PDF and "checked 28 Oct 2026" in the data file), saved as one row per unit paper so the per-unit timetable and plan pick them up. Linear boards (AQA, Edexcel, OCR) and any series not on a published timetable get a clearly labelled estimate (the second Monday in May of the right summer: Year 13 this summer, Year 12 next), never shown as an exact date. "Not sure" and GCSE subjects stay blank. The series year rolls over in September. Every date is an ordinary editable input with a source line, and typing over or clearing one wins. Same five steps, 44px choices, live status lines. Tests: tests/exam-series.test.ts, tests/onboarding-auto-board-dates.test.ts (rendered with react-dom/server; no DOM test library in the repo). Verified: tsc, strict tsc, eslint, targeted vitest; no browser run.

## 2026-10-28 pass 97: 6-mark answers show their level of response
WJEC science papers mark the 6-mark extended question by level. After a 6-mark written answer the result now shows Level 0-3 (1-2, 3-4, 5-6 marks), how many marks reach the next level, which missed points to add, and a flag when full-band content reads as unlinked. It restates the awarded mark and never changes it. Tests: tests/qer-levels.test.ts. Verified: tsc, eslint, targeted vitest; no browser run.

## 2026-10-28 pass 96: the plan stops revising a unit once its paper is sat; Physics sheet gains σ, Wien and μ0
Pass 94 kept a unit-dated subject in the plan until its last paper, but every topic stayed a candidate, so after Unit 1 was sat the planner went on scheduling Unit 1 topics. `chooseActivity` now drops a topic once every dated paper for its own unit is on or before the block's day (`topicUnitSat`), scores each topic on its own unit's countdown, and applies the no-new-first-passes rule against the picked topic's own paper rather than whichever unit is nearest. One run-up end (`subjectRunUpEnd`) now drives the active-subject check, the default horizon (which stopped at the first unit paper, so a Unit 2 forty days out was never reached) and roll-forward (which dropped missed work at the first unit paper). A later whole-subject date also no longer gets cut short by an earlier unit date, since it still governs every undated unit. The Physics constants sheet also gains the Stefan constant, Wien constant and permeability of free space (CODATA 2018), which the bank's radiation and field questions use. Tests: tests/planner.test.ts (per-unit block), tests/constants-sheet.test.ts.

## 2026-10-28 pass 95: a constants reference sheet in practice and exam conditions
WJEC Physics and Chemistry papers come with a Data Booklet, but the app offered no constants, so students either memorised what the exam gives them or lost the lookup. A keyboard-operable reference sheet (CODATA 2018 values from NIST, with a note that WJEC's own booklet is authoritative) now sits above questions in practice and stays available in full exam conditions. Maths and Biology show none. Formula-booklet content is not included (no verified source). Tests: tests/constants-sheet.test.ts. Verified: tsc, eslint, targeted vitest; no browser run.

## 2026-10-28 pass 94: Today names the paper your session is for, and planning continues after Unit 1
Today's session header now counts down to the unit paper of the chosen topic (with its own label) and adds one line for the nearest dated paper in the subject ("Physics Unit 1 is in 23 days (90 minutes, 80 marks)"). A Unit 2 topic no longer borrows Unit 1's date. The planner keeps scheduling a subject until its last dated unit paper instead of dropping it once the first unit is sat. Tests: tests/today-brief.test.ts. Verified: tsc, strict tsc, eslint, targeted vitest; no browser run.

## 2026-10-27 pass 93: a date for each unit paper, and revision that counts down to the paper a topic belongs to
Exam dates could only be set once, in onboarding, one per subject, and never edited. Settings now has an Exam timetable: one date per WJEC unit paper (Year 12 sees Units 1 and 2 only, with duration, marks and topic count), validated, replaced not duplicated, clearable, and it regenerates the plan. `src/domain/exam-timetable.ts` gives each topic the date of its own unit (falling back to the old whole-subject date, never borrowing another unit's), and the recommender uses it for urgency, countdown and paper label on weak and first-pass topics. Tests: tests/exam-timetable.test.ts. Verified: tsc, eslint, targeted vitest; no browser run.

## 2026-10-27 pass 92: Year 12 Physics now includes momentum; thermal, nuclear, SHM and fields sit in the right WJEC units
Momentum was tagged Unit 3.1 so Year 12 never saw it and the Unit 1 mock skipped it; thermal physics and nuclear decay (Unit 3) were tagged Unit 4 and fields (Unit 4) Unit 3. `physicsUnitNumber` (year-group.ts) maps topics by id without changing stored data. Chemistry and the missing stars and particles topics are not changed. Tests: tests/physics-units.test.ts.

## 2026-10-27 pass 91: WJEC Maths splits into AS and A2 units, so Year 12 Maths and Unit 1/2 mocks work
Every WJEC Maths topic was numbered "Pure 1.x" or "Applied 2.x" with no unit, so a Year 12 student was quizzed on A2 content and could not sit a Maths mock. `mathsUnitNumber` (year-group.ts) now places each topic in Unit 1-4 (numerical methods and differential equations in Unit 3; Poisson, Normal, correlation tests, moments and hypothesis-testing errors in Unit 4; the rest AS). Year 12 scope drops the A2 topics, and Maths now offers Unit 1 (150 min, 120 marks) and Unit 2 (105 min, 75 marks) mocks (Units 1-4 for Year 13). Topics are placed whole, so a few A2 sub-points inside AS topics (e.g. proof by contradiction) stay in Unit 1. Tests: tests/maths-units.test.ts, tests/unit-mock.test.ts.
## 2026-10-27 pass 91: the week you studied, a run of right answers, a bar to carry on, and a board you can pick at a glance
Nothing in a session or on Today showed the rhythm of studying: the streak was only on the lesson screen, and the stored `current` kept a lapsed run alive until the next answer rolled it forward. Today now has a **this week** row under the session (Monday to Sunday, a day filled when it holds any marked answer or reviewed card, the streak beside it), hidden until there is something to show; the streak shown is `liveStreak`, which drops to zero past `touchStreak`'s one-day grace instead of repeating a run that has ended. Review and practice show **"N in a row"** from three correct answers back to back (full marks for a question, Good or Easy for a card), reset by the first miss and announced politely. After a practice question is marked, a bar rises at the bottom with the mark in one line (provisional marks say so), **Explain why** linking to the lesson checkpoint for the lost point when one is written (`relearnCheckpointFor`), and Continue / Finish session; the full feedback stays where it was. Onboarding's board step is a grid of cards with each board's short name as a tile, and its progress is one segment per step. Every number is derived from stored attempts and review logs. Tests: tests/study-week.test.ts.

## 2026-10-27 pass 90: sit a real WJEC unit paper, and see where the marks and minutes went
A Year 12 WJEC student sits AS Unit 1 and Unit 2 as two separate papers, but Revise offered Biology, Chemistry and Physics one fictional "AS Units 1 & 2" paper of 210 minutes and 160 marks, the bespoke mock ignored units and year group (and, built only from reviewed questions, is empty for every WJEC subject today), a bespoke mock with no paper format was clocked to the subject's first format (a 30-mark Physics mock got Unit 3's 135 minutes), and a finished paper showed only "Question N: x/y". Papers now has **Sit a WJEC unit paper**: Unit 1 and Unit 2 (Units 1–4 for Year 13 or an unset year, with the chosen Unit 4 option) built to the real paper from the WJEC specification (90 minutes and 80 marks per AS science unit), questions drawn only from that unit's topics, marks shared across the unit in proportion to its specification statements, unseen questions first, never over the real total, and a shorter paper (with a clock shortened at the real minutes-per-mark) only when the bank runs out, which it says. It is labelled a practice paper while no WJEC question is teacher-approved, takes approved questions first once they exist, and still never drives predicted marks (the preview filters to trusted content). The exam runner locks a unit mock to its unit and clock, times a bespoke mock to its own marks (older saved mocks from their marks), and records a paper format on attempts only when it is a real one. After any timed paper the result now shows pacing findings (blank questions, questions far over their time budget, time left unused), marks by topic with links to practise the three that lost most, and a per-question table of topic, time against budget and marks; unit mocks say plainly that no grade is given because WJEC boundaries change each series. The paper data now has the real separate AS units (`.u1`/`.u2` replace `.as`; attempts saved against the old id keep their paper title) and the WJEC Maths Unit 2–4 marks and weights from the specification (Unit 2: 75 marks, 15%; Unit 3: 35%; Unit 4: 80 marks, 25%). WJEC Maths unit mocks wait for its topics to be split into AS and A2. Tests: tests/unit-mock.test.ts, tests/paper-run-breakdown.test.ts.

## 2026-10-26 pass 89: AI agents can read Revise as markdown
Every public page now has a markdown twin, reached three ways: `/library.md?topic=…` (any public path plus `.md`, same query string), an `Accept: text/markdown` request that prefers markdown over HTML by q-value, or `/api/md/<path>`. Twins cover the home and welcome pages, the curriculum library (every subject and topic: facts, spec coverage, what earns marks, where marks are lost, misconceptions), every lesson down to each taught checkpoint, and the exam-technique guide; they are rendered from the same content modules as the HTML, carry absolute links, a canonical, `Content-Location`, `X-Markdown-Tokens`, `X-Robots-Tag: noindex, follow`, `Vary: Accept` and CORS, and return a markdown 404 for anything else. They never show a check's answer, a model answer or the question bank, and say plainly that lessons are not yet teacher-reviewed and that non-WJEC subjects are reference material. `/api/md/_catalog` lists all of them. New: `/llms.txt`, `/llms-full.txt` (478k characters, one fetch), `/ai.txt`, `/robots.txt` (every crawler allowed on public paths; the reviewer portal and private APIs closed) and `/sitemap.xml`. Every page's head carries a markdown alternate where one exists, an `ai-summary` meta and Organization/WebSite JSON-LD; the HTML looks the same. The static landing site gets the same files from `npm run site:ai-files`, which `verify` runs with `--check`. Production URLs live in `src/lib/site.ts`. Tests: tests/markdown-twins.test.ts (a page with neither a renderer nor a written reason fails), tests/honest-entry.test.ts.

## 2026-10-26 pass 88: streaks survive a date that steps back, "bury" means one day, and counts read as English
Both streaks (`touchStreak` and the lesson streak) reset to 1 when today's date was earlier than the last active day, which happens after a flight west or a sync from a device whose clock runs ahead; that day is already counted, so the streak now holds. "Bury until tomorrow" added 24 hours to the clock, so at 23:30 the night before the clocks go forward it buried a card for two days; it now adds one calendar day. Deck import and export, card stats, the quick check, paper autopsy, mock plans, the daily session card and every "N marks lost / open / to repair" line now say "1 card", "1 question", "1 mark" through the existing `countLabel`/`marksLabel` (thirty-first pass) instead of "1 cards" and "1 marks". Tests: tests/content.test.ts, tests/lesson-streak.test.ts, tests/study-tools.test.ts.

## 2026-10-26 pass 87: fair multiple choice, an unpredictable true/false key, symbol answers marked properly, and a guarded key restore
The seeded shuffle behind Learn, Test, Match and diagram rounds took `state % n` from a power-of-two LCG, whose low bits cycle: a four-option question put its answer first a third of the time and second only a sixth, and Test papers showed repeating answer keys. It is now Fisher–Yates over mulberry32, with every position equally likely. Test mode chose which true/false statements to falsify by index parity, so a paper's key read T, F, T, F…; exactly half are still false, but which half is now shuffled. Typed answers were normalised by deleting everything outside a–z and 0–9, so a symbol answer ("Ω", "λ", "∝") had no words left and a blank answer was marked right, and Welsh "dŵr" became "d r"; letters in any script now count, accents are optional, symbol-only answers compare their symbols, and a blank answer is never right. In Settings → Sync encryption, pasting a different key now asks once, naming the key it replaces, because data this device already encrypted needs that key to read. Tests: tests/study-modes.test.ts, tests/compliance.test.ts, e2e/e2ee-key-restore.spec.ts.

## 2026-10-26 pass 86: no study block runs past midnight, the calendar file stays valid, search keeps up with typing
Rescheduling a missed block put it after the day's last block without checking the clock, so a late evening (a block at 23:00) pushed the rolled work past midnight; the Schedule showed it at "00:05" on the wrong day. A day with no room before midnight now passes it to the next day, as the planner already did for new plans. The calendar export wrote such an end time as hour 24 (`T243000`), which is not a valid date-time and makes calendar apps reject the file; a time past midnight now rolls into the next date. Search compiled a regular expression per word per document on every keystroke; it now compiles them once per query and skips documents that do not contain a word, about three times faster over the full 5,127-document corpus with identical ranking. Tests: tests/planner.test.ts, tests/calendar-export.test.ts.

## 2026-10-26 pass 85: AI marking sees the student's reasoning, not placeholders
The privacy mask that runs on every answer before AI marking (browser and server) treated ordinary words as personal details. Its name pattern carried an `i` flag, so "This is because the resistance…" went out as "This is [ENTITY_1] resistance…", "I am confident that…" lost "confident that", and the propagation pass then masked every later "because the" in the answer. Its address and school patterns did the same to data: "travels 30 m along the road", "12 V cells drive" and "2 charges close" were masked as street addresses, and "so the college" lost "so the". Names, street names and school names must now be capitalised (the trigger phrase and the street or school word may take either case), "ms" and "miss" are no longer titles, a possessive ("This is Newton's second law") is not an introduction, and a name is propagated only where it is written as a name, so a student called Ray keeps every "ray of light". Emails, phones, postcodes and genuine names, schools and addresses are still masked. Tests: tests/compliance.test.ts.

## 2026-10-26 pass 84: Anki and spreadsheet decks import, exam countdowns agree after midnight, pulled timestamps stay in one form
Deck import read a current Anki export as comma-separated, because its first line (`#separator:tab`) has no tab, so every row was rejected; it now honours Anki's `#separator:` and `#tags column:` lines. A quoted spreadsheet cell with line breaks is one card again instead of several broken rows, a stray `"` inside an unquoted field no longer swallows the rows after it, and a header behind an Excel byte-order mark or after Anki's directive lines is skipped. A JSON deck with a `null` row no longer fails the whole file, and a scheduling `due` that is not a date is scheduled for today rather than stored as text. The intervention panel's "exam in N days" counted from the UTC day, so in the UK just after midnight during British Summer Time it said "in 1 day" on the exam day; it now counts from the local day like every other countdown, and the domain scan that guards this also catches `Date.UTC(now.getUTCFullYear(), …)`. Rows pulled by sync kept Postgres's `…10:00:00.5+00:00` form in `updatedAt` while this device writes `…10:00:00.500Z`; they are now stored in the device's form, so string ordering of `updatedAt` stays correct. Tests: tests/deck-io.test.ts, tests/local-day-countdowns.test.ts, tests/sync-delivery-resilience.test.ts.

## 2026-10-26 pass 83: Pulse keeps first-page history it was dropping, and a restored E2EE key shows its own fingerprint
`/api/pulse/history` filtered its first page again in memory by comparing `updated_at` and `since` as strings, after the database had already applied `updated_at > since` as timestamps. Postgres writes `…10:00:00.5+00:00` and a caller writes `…10:00:00Z`; "." sorts before "Z", so real rows after `since` were dropped and the next cursor skipped past them for good. The first page now trusts the database's comparison. In Settings → Sync encryption, pasting a backed-up key left the "Key fingerprint" pill (the check that two devices hold the same key) and any revealed backup showing the key it had just replaced; both now follow the installed key. Tests: tests/api-routes-behaviour.test.ts (mixed timestamp forms on the first page; the mock database now compares timestamps as instants, like Postgres), e2e/e2ee-key-restore.spec.ts.

## 2026-10-26 pass 82: a wrong tiny answer no longer earns the result mark just because it is tiny
Marking compared small numbers with a flat 0.005 slack, so any two values of order 1e-6 (resistivities, Planck-scale numbers, strains) counted as equal, and a number in the working (R = 4.0) could earn a chained calculation's result mark. A wrong resistivity of 1.6e7 ohm m (from R L / A) scored 2/2; it now scores 1/2. Small values are compared by ratio, and a chained "= ... = result" point needs its result (follow-through points keep the old slack). Also fixed two under-credits: "only vibrates in one plane ... can only be done to transverse waves" (polarisation) and "wider and flatter, peak a little below" (damping). Answers and marks are author judgement. Tests: tests/marking-numeric-small-values.test.ts, tests/marking-y12-physics-pass82.test.ts.

## 2026-10-25 pass 81: every API route caps its body while reading, and `/api/ai` refuses a `null` body cleanly
Four routes (marking disputes, pilot events, reviewer decisions, account deletion) checked their size cap only after `request.text()` had buffered the whole body, which `src/lib/bounded-body.ts` already names as no cap at all; a chunked or lying-length request could make them hold any amount in memory. They now read through `readBoundedText`, as `/api/ai` does. `/api/ai` also threw an unhandled 500 on a JSON body of `null`; it now answers 400. Tests: tests/api-routes-behaviour.test.ts (streamed oversized body on each route, non-object bodies), tests/security.test.ts (no route reads an unbounded body).

## 2026-10-25 pass 80: wall-rebound elasticity and cliff-projectile questions link to the right lesson
A lost mark on "is the wall collision elastic?" now opens the elastic/inelastic lesson (momentum 3.1(c)) rather than the momentum-definition one, and both cliff-projectile parts open the projectile-motion lesson (1.2(a)). Chosen by hand from the keyword audit, each with a written reason. Honest side effect: momentum.sp-01 (explanation) and kinematics-dynamics.sp-01 (calculation) now show as having one question family, so the depth count reads 98, not 100; a real second family should close them (not by retagging back). Tests: tests/physics-spec-tags.test.ts.

## 2026-10-25 pass 79: wrong inversions and "horizontal speed grows" no longer earn the final-answer mark
Seven more Year 12 Physics calculation questions (de Broglie, ideal gas, induced emf, orbital speed, projectile, specific heat, standing wave) were tested with correct and wrong own-words answers. Now n = RT/pV or a Celsius temperature in the ideal-gas law, "horizontal speed gets bigger", and c = Q x m x ΔT no longer earn the calculation mark. Answers and marks are author judgement, not moderated marks. Tests: tests/marking-y12-physics-pass79.test.ts.

## 2026-10-25 pass 78: photoelectric balance written in symbols is credited
Four more Year 12 Physics calculation questions (efficiency, Young modulus, internal resistance, work function) were tested with correct and wrong answers. "hf = phi + KEmax" now earns the photoelectric balance mark; a flipped sign still does not. Compact one-line answers that skip a stated intermediate value still lose that point (not changed). Answers and marks are author judgement. Tests: tests/marking-y12-physics-pass78.test.ts.

## 2026-10-25 pass 77: SHM, half-life, explosion and field-potential answers marked like an examiner
Four more Year 12 Physics questions were tested with a correct and a wrong own-words answer. A correct field-potential answer ("V = E x d ... potential falls along the field") now reaches 3/3. A wrong "activity falls by 320 each half-life to zero", "the second fragment also goes east" and "potential gets bigger along the field" no longer earn those marks. Answers and examiner marks are author judgement, not moderated marks. Tests: tests/marking-y12-physics-pass77.test.ts.

## 2026-10-25 pass 76: beta decay, kinetic energy, binding energy and critical-angle answers marked like an examiner
Four more Year 12 Physics questions were tested with a correct and a wrong own-words answer. A correct beta-minus answer ("an electron and an antineutrino come out... 0 and +1 and -1") scored 1/3 and now reaches 3/3. A wrong "a positron and a neutrino, so charge is +2" and a wrong "kinetic energy goes up four times when T doubles" no longer earn the explanation marks. Answers and examiner marks are author judgement, not moderated marks. Tests: tests/marking-y12-physics-pass76.test.ts.

## 2026-10-25 pass 75: missions and paper results follow your year and Unit 4 option

A Year 12 student's lost marks on A2 topics (or a Year 13 student's on another Unit 4 option) no longer feed repair missions or the paper-result mission card; they now match Today.

## 2026-10-25 pass 74: filament-lamp, polarisation, sonar and terminal-speed answers marked like an examiner
Four more Year 12 Physics questions were tested with a correct and a wrong own-words answer. A wrong "the lamp's resistance goes down as the filament heats" scored 3/3 and a wrong "polarisation shows light is longitudinal" kept a mark; both now earn 0. Correct own-words polarisation, sonar-wavelength and terminal-speed answers (were 1/3, 2/3 and 2/3) now reach 3/3. Answers and examiner marks are author judgement, not moderated marks. Tests: tests/marking-y12-physics-pass74.test.ts.

## 2026-10-24 pass 73: damping, field-strength and thermistor answers marked like an examiner
Six more Year 12 Physics questions were tested with a correct and a wrong answer in a student's own words. A wrong "heavy damping gives a bigger, sharper peak" and a wrong "thermistor resistance rises so the output rises" each kept a mark; both now earn 0, as does "field strength is inversely proportional to the distance". "The peak is much lower" and "less heat is lost" now count as the scheme's reduced amplitude and reduced heat loss. Answers and examiner marks are author judgement, not moderated marks. Tests: tests/marking-y12-physics-pass73.test.ts.

## 2026-10-24 pass 72: four more Physics questions open the right lesson
Capacitor energy (two questions), the photoelectric kinetic-energy balance and the thermistor sensor bridge were tagged to a neighbouring spec point; each now links to the lesson it tests (capacitance.sp-02, quantum.sp-01, electric-circuits.sp-02). Question ids are unchanged so saved progress stays attached; reasoning-depth sources can now carry an optional audited `specPoint` per part.

## 2026-10-24 pass 71: swapped rules, inverted formulas and plain notation in Physics marking
Ten more Year 12 Physics questions got a correct and a wrong own-words answer (author judgement, not moderated marks). Before, eight wrong answers earned marks (constructive/destructive swapped, parallel capacitors using reciprocals, efficiency upside down, polarisation "only longitudinal", diffraction as bouncing back, ...) and three correct ones lost marks. Guards now remove those marks; notation ("V_out"/"Vout", "R₂"/"R2", "R1+R2", "y-axis"/"y axis", "bigger than"/"exceeds") reads as one form, and a scheme point that is an equation with a trailing gloss ("Gradient = acceleration (rate of change ...)") is satisfied by the equation. The self-consistency baseline (687) is unchanged; tsc errors are only the missing @base-ui package in this sandbox.

## 2026-10-24 pass 70: two more Physics questions link to the right lesson
The single-slit 'narrower slit, central maximum' question now opens the single-slit diffraction lesson (waves.sp-08, was sp-06) and the 230 V rms mains heater question opens rms and peak values (alternating-currents.sp-01, was sp-02), found with the keyword audit and checked against each statement. No depth gap opens (test confirms). Not teacher-reviewed.

## 2026-10-24 pass 69: inverted formulas and swapped definitions stop earning marks
Nine more Year 12 Physics questions got a correct and a wrong own-words answer (author judgement, not moderated marks). Before, six wrong answers earned credit (inverted stress/strain/Young modulus scored 3/3, sin and cos swapped scored 2/2, swapped random/systematic, mass times acceleration for momentum, area instead of gradient on a displacement-time graph, BA sin θ to the plane). Each now loses the point via per-question "do not accept" rules. Correct answers gain from three wording equivalents (gradient = slope, "measured in" = unit, BAcosθ run together): the nine correct answers go from 16 to 18 of 23. Still under-credited: the transition-rule answer (0/2), vector point of momentum, and tangent point.

## 2026-10-24 pass 68: more correct Year 12 Physics wordings earn their mark
Six wording equivalents in `marking-language.ts` (coulomb per second, kg m/s, identical to, no external force = closed, how close X is to = closeness, adding up the areas). The impulse unit point now credits 'N s, the same as kg m/s' (3/3, was 2/3); accuracy and momentum-conservation coverage rises; the author-judged fixture still shows no wrong answer over-credited. Still under-credited: answers that omit a second scheme point (e.g. moment's F d sinθ) are correctly left at one mark.

## 2026-10-24 pass 67: two more Physics questions link to the right lesson
The pendulum period question now opens the SHM period lesson (circular-shm.sp-05, was sp-01) and the ln V against t time-constant question opens the RC curves lesson (capacitance.sp-04, was sp-03), found with the keyword audit and checked against each statement. This honestly opens two single-family depth gaps (capacitance.sp-03 application, circular-shm.sp-01 calculation) that the audit test now lists; flagship depth is 103 of the previous 105. Not teacher-reviewed.

## 2026-10-24 pass 66: swapped and inverted Physics definitions stop earning marks
Ten more Year 12 Physics questions got a correct and a plausible wrong own-words answer (author judgement, not moderated marks). Before, eight wrong answers kept keywords and earned marks (accuracy/precision swapped, resistance as I/V, impulse as force divided by time or equal to kinetic energy, SHM acceleration constant or away from equilibrium, speed instead of velocity, force/distance for a moment, bulk motion as internal energy). They now score at or below the examiner mark through hand-authored do-not-accept rules (`physics-answer-guards.ts`); rules only remove credit. Not teacher-reviewed. Still open: five correct answers are under-credited by one mark (elastic, internal energy, current, accuracy, moment).

## 2026-10-24 pass 65: correct Year 12 Physics answers worded differently now earn their marks
Four wording equivalents in `marking-language.ts` (smallest/least energy = minimum energy, free an electron = release it, angle turned through = angular displacement, how fast the angle changes = rate of change). Author-judged Year 12 fixture: correct answers 23 to 25 marks, still no wrong answer credited. Not a moderated measurement.

## 2026-10-24 pass 64: more Year 12 Physics wrong answers stop earning marks
Nine more questions got a correct and a plausible wrong own-words answer (author judgement, not moderated marks). Four wrong answers earned credit an examiner would not give: transverse/longitudinal swapped, angular velocity as metres per second, 0 °C called absolute zero, efficiency inverted with heat as a motor's useful output. Each now has a do-not-accept rule that only removes credit. Not fixed: seven correct answers still lose a mark to wording (e.g. 'how fast the angle changes with time'); a wording-equivalent attempt did not help and was dropped. Tests: tests/marking-y12-physics.test.ts.

## 2026-10-23 pass 63: Physics lesson links for four core questions
The spec-tag audit's top suspects in physics-extra.ts (WJEC and AQA copies) sent a lost mark to the wrong lesson: binding energy to activity/half-life (now nuclear.sp-04), impulse force to elastic vs inelastic collisions (now momentum.sp-01), specific heat to internal energy (now thermal.sp-02), pV = nRT to thermal.sp-04 (now thermal.sp-03). Pinned in tests/physics-spec-tags.test.ts. Keyword agreement is a triage signal, not accuracy; each retag was checked by hand. About 135 strong suspects remain, left for teacher review.

## 2026-10-23 pass 62: Year 12 Physics own-words marking
Seven Year 12 Physics questions, each answered correctly and wrongly in a student's own words (author-judged marks, tests/fixtures/marking-y12-physics-set.ts). Before: 4 wrong answers earned a mark (e.g. "drag bigger than weight" at terminal speed, "all areas as positives" for displacement); correct answers scored 10/15. Now: authored do-not-accept rules (src/content/questions/physics-answer-guards.ts, applied after the verification ledger so no review status changes) stop all four, and "air resistance"/"same size as" are read as drag/equals; correct answers score 11/15. Still under-credited: three correct answers at 1 mark short.

## 2026-10-23 pass 60: year-aware readiness and missions
Exam readiness coverage, paper readiness and mission building now respect the year group / Unit 4 option: a Year 12 student's readiness counts AS topics only, A2 papers are not listed, and missions are not built from A2 topics' lost marks. Unset year behaves as before. Tests: tests/year-aware-scope.test.ts.

## 2026-10-23 pass 61: one minute figure for a mission step
The mission card's Start button and the paper result's next step used the generic stage constant (e.g. 12 min) while Today and the session used the sum of the real questions. They now share `missionStageMinutes` (sum of per-question estimates, rounded up, minimum 3), so the button, Today and the session agree. Tests: tests/mission-stage-minutes.test.ts.

## 2026-10-23 pass 59: Year 13 Unit 4 option
Year 13 students can pick their one Unit 4 option (A–D) at onboarding or in Settings (local only, optional field on settings, restored through the existing settings read). Plan, quick check, Today/recommender scope and the replan fingerprint then use only that option's topics; a subject that does not offer the chosen letter keeps all its options. Year 12, Year 13 without a choice, and unknown year behave as before. Tests: tests/unit4-option.test.ts.

## 2026-10-23 pass 58: one minute estimate everywhere
Today, mission card, command centre, schedule, quick check and session pages now share `src/domain/minutes.ts` (round up, never 0 for real work, one "about N min" phrase) instead of mixing Math.round/ceil/raw values. Tests in tests/minutes.test.ts.

## 2026-10-23 — fifty-seventh pass

Year 12 / AS awareness. A new optional "Which year are you in?" choice (Year 12 / Year 13 / Not sure) at onboarding and in Settings, stored locally on the settings record (unset keeps today's behaviour). For Year 12, recommendations, the plan and the quick check use AS topics (Units 1–2) only, so A2-only topics (Units 3–4) are not scheduled ahead of them. Changing the year replans the pending sessions ("your year group changed"). A subject whose spec has no numbered units is never emptied. Not yet done: Year 13 single Unit 4 option choice; mission/readiness views still see every topic.

## 2026-10-22 — fifty-sixth pass

Calendar days computed from the UTC date instead of the student's local date (the rule in `src/domain/local-date.ts`). In the UK during British Summer Time, which covers the whole exam season, between midnight and 1am:

- Today's exam countdown and each paper's countdown on Readiness were a day long, so an exam on its own day read "in 1 day" (`today-brief.ts`, `paper-readiness.ts`).
- The exam command centre showed yesterday's exam date beside the countdown to the next one (`exam-command-centre.ts`).
- "New questions count from …" on the proof panel named the day before proof could actually count (`proof-of-improvement.ts`).
- Revision days were counted by UTC day, and a question's "last reviewed" date was its UTC day (`learner-intelligence.ts`, `trust-indicator.ts`).

Each now uses the local-date helpers. tests/local-day-countdowns.test.ts (and a case in tests/learner-model.test.ts) pins the process to Europe/London at 00:30 BST and failed on every case before the fix; it also fails if UTC-day truncation reappears anywhere in `src/domain` outside a short list of justified uses (filename stamps, synthetic fixtures, date-key arithmetic).

## 2026-10-22 — fifty-fifth pass

- Delayed far-transfer checks could be scheduled and counted as "due" by Exam readiness, but could never be taken: nothing linked to `/practice?retest=<check id>`, "Take a transfer check" opened plain subject practice, and the page read the id as a missing mistake ("That mistake or its source question is no longer available") and rendered no question. The page now runs the check, keeps the marked result on screen once it completes, and offers no hints on it (only an unaided answer completes the check, so one hint used to void it silently). Exam readiness opens the earliest due check, and says "Answer unaided to schedule a transfer check" when none is due. The "Proof check" banner shows on a far-transfer check only when the question can carry learner evidence. A check derived on read (its source answer stored no link, as when the question was reviewed after the answer) no longer vanishes once taken: its candidate then counts as attempted and could not be re-selected, so the check dropped out of both "due" and "completed"; the completed retest's own link now stands in. Topic reminders are now hidden wherever hints are off, which also covers timed repair steps (the fifty-second pass hid them for unaided steps only). Latent today: no shipped question can schedule a check yet (WJEC transfer needs two teacher reviews; no reference-tier question carries transfer demand). Verified with tests/far-transfer-check-route.test.ts, a new case in tests/delayed-far-transfer.test.ts, and e2e/far-transfer-check.spec.ts (fixture-only reviews in one browser), which caught the vanishing check.
- Exam readiness: "Run a timed question set" (and "Protect this level with a timed set") opened untimed practice: it linked with `mode=practice`, which `/practice` never reads. It now opens the 10-minute quick session (`/practice?quick=10&subject=…`), four questions on a clock, enough for the pace signal's three timed answers. Covered by a new case in e2e/quick-session.spec.ts.

## 2026-10-21 — fifty-fourth pass

Exam command centre: the per-lever times now read "about N min" like the rest of the app, since they are planning estimates. Copy only; not tested in a browser or with tsc (no node_modules in this sandbox).

## 2026-10-21 — fifty-third pass

Today: the mission button now reads "Start step · about N min" instead of "Start N-minute step". The mission's step length is a fixed planning estimate while the Best next step line is sized from the questions chosen, so the two could differ (for example 12 vs 9); the word "about" says both are estimates. Copy only; not tested in a browser.

## 2026-10-20 — fifty-second pass

Practice: the "Topic reminders" key points (which restate the content a question tests) are no longer shown under an unaided question or an independent/transfer adaptive step, where the hint budget is zero. They still show in supported, guided and timed-free modes. Checked with eslint only; no component test covers this page, so the behaviour was not exercised in a browser.

## 2026-10-20 — fifty-first pass

Physics fields.sp-01 (Newton's and Coulomb's laws): an explanation family (why gravity, not the much stronger electric force, controls planets), a misconception family (doubling distance does not halve the force) and a calculation family (Coulomb force between 3.0 nC and 5.0 nC at 0.050 m = 5.4×10⁻⁵ N, repulsive, checked by hand). Authored as unreviewed, so they count for nothing as Proven until two teachers approve; closes the last Physics depth gap.

## 2026-10-20 — main (AQA subjects)

- Three new subjects: AQA A-level Psychology (7182, 11 topics), Computer Science (7517, 11 topics) and Economics (7136, 14 topics). Unlike the 28 cloned reference subjects, each topic list is written for its own specification's section structure, with 182 spec-numbered statements, key points and common errors (so flashcards and lesson outlines exist from day one) and a starter bank of 72 original questions, two per topic, whose model answers all earn full marks from the offline marker. Everything is labelled unverified and reference-tier; they carry a new disclaimer that does not claim a WJEC origin, and the specification map shows each subject's own disclaimer. The per-topic expansion programmes (data, unfamiliar-context, source-stimulus, massive-authentic) stay scoped to the original 32 subjects. Guarded by tests/new-subjects.test.ts.
- Boot bundle: the 28 reference subjects were seven byte-identical copies of each of four outlines (only the reviewer stamp differed). They now build from one shared outline per family (`src/domain/curriculum/outlines`, `withReviewer` for the Edexcel/OCR stamp); the runtime curriculum is byte-identical before and after. The `/` route drops from 3,116,672 raw / 774,752 gzip (which failed the budget with the new subjects) to 2,406,001 / 684,783, and the route budget is tightened to 2,450,000 / 700,000.

## 2026-10-20 — fiftieth pass

Physics nuclear.sp-02 (nuclear radius): a second explanation family (why visible light cannot resolve a nucleus but high-energy electrons can) and a second calculation family (nucleon number from a measured radius, A = 125, checked by hand). Authored as unreviewed, so they count for nothing as Proven until two teachers approve; closes the nuclear.sp-02 depth gap (one left: fields.sp-01).

## 2026-10-20 — forty-ninth pass

Physics circular-shm.sp-02 (centripetal acceleration): a second explanation family (why constant-speed circular motion is accelerated without changing speed). Authored as unreviewed, so it counts for nothing as Proven until two teachers approve; closes the circular-shm.sp-02 depth gap (two left).

## 2026-10-20 — forty-eighth pass

Physics kinematics-dynamics.sp-01 (scalars, vectors, resolving): two explanation families (why perpendicular components act independently; distance vs displacement on a return walk) and a calculation family (resolving an angled pull). Authored as unreviewed, so they count for nothing as Proven until two teachers approve; closes the kinematics-dynamics.sp-01 depth gap (three left).

## 2026-10-20 — forty-seventh pass

Physics waves.sp-03 (stationary waves): two new explanation families (why no net energy travels along a stationary wave; in-phase within a loop, antiphase across a node). Authored as unreviewed, so they count for nothing as Proven until two teachers approve; closes the waves.sp-03 depth gap (four left).

## 2026-10-20 — forty-sixth pass

Physics fields.sp-02: two new calculation families (field strength at altitude measured from the planet centre; opposite-charge midpoint field adding as vectors). Authored as unreviewed; closes the fields.sp-02 depth gap.

## 2026-10-20 — forty-fifth pass

- Physics electric-circuits.sp-01 (charge, current and pd) gains a distinct calculation family: counting electrons from Q = It and the elementary charge (0.50 A for 2.0 min gives 3.8×10²⁰, working checked by hand). Authored unreviewed with `lastChecked` recording only the arithmetic check; it counts for nothing as Proven until two teachers approve it. Depth gaps drop to 7.

## 2026-10-20 — forty-fourth pass

- Physics energy-power.sp-01 (work, energy and power) gains a distinct calculation family: the constant braking force that stops a 1200 kg car from 20 m s⁻¹ over 48 m (5.0×10³ N, working checked by hand). It is a generated, unreviewed draft with `lastChecked` set only to record the author's arithmetic check; it counts for nothing as Proven until two teachers approve it. One of nine Physics depth gaps now closed (README inventory 3,997 / 2,312).

## 2026-10-20 — forty-third pass

- Physics thermal.sp-01 (thermal physics, internal energy and state change) gains a second, distinct calculation family: specific latent heat of vaporisation from a 60 W heater boiling off 7.5 g of water (2.4×10⁶ J kg⁻¹, working checked by hand). Authored unreviewed, so it counts for nothing as trusted until two teachers approve it. The depth-gap list in tests/subject-assessment-audit.test.ts drops to 8 and deep-complete statements rise 99 to 100.

## 2026-10-19 — forty-second pass

- Flashcards: 1,071 of the 1,900 key-point seed cards printed their whole answer on the front ("<topic> — state and explain: <the answer>"). Fronts are now recall cues that keep the subject and hide the claim ("A tangent to a circle is …"); every card now hides at least 20% of its answer, and 90%+ hide at least 40%. Common-error cards paired each error with whichever key point shared its index; they now name a correct approach only when it is about the same thing, otherwise none. Cards already on a device are upgraded on read only when their stored face is exactly the old generator's output, so edits and FSRS history are untouched. Guarded by tests/seed-card-prompts.test.ts.
- Past papers: a question-level map of all 16 WJEC A level Physics written papers, Summer 2022–2025 (122 questions), onto the topic tree, with marks and AO splits read from each official mark scheme's grid and links to the board's PDFs. No WJEC text is stored; the topic mapping is authored and unreviewed. The Papers page shows how often and for how many marks each topic has come up, and names two examined areas the topic tree has no topic for (moments and equilibrium; radiation from stars), each in every Unit 1 paper. Display-only: it feeds no mastery, proof or ranking. Guarded by tests/past-paper-coverage.test.ts.

## 2026-10-19 — forty-first pass

- Search, keyboard shortcuts and custom study now open through one shared `Modal` built on Base UI's dialog (`@base-ui/react`), replacing three hand-rolled overlays and `useFocusTrap`. The page behind a modal is now inert to screen readers and no longer scrolls, the modal is portalled above every stacking context, and focus still returns to the opener. Search and the shortcut sheet are now loaded on demand and preloaded once the page is idle, so Base UI stays out of the `/` bundle (742,573 B gzip against the 760,000 B budget) and both still open offline. Guarded by tests/a11y.test.ts (source-level) and e2e/modal.spec.ts (Chromium, run this pass, including an offline reload).
- Added `.mcp.json` registering the Col component-search MCP server (`https://usecol.com/api/mcp`) for Claude Code sessions in this repo.

## 2026-10-19 — fortieth pass

- Schedule: a pending block today whose time slot has already passed now says "Time passed, still to do" rather than looking upcoming. Guarded by tests/schedule-page.test.ts (source-level; not rendered).

## 2026-10-19 — thirty-ninth pass

- Diagnostic results screen now reads "Your diagnostic result" instead of staying on "Starting diagnostic". Guarded by tests/diagnostic-result-heading.test.ts (source-level; not rendered).

## 2026-10-19 — thirty-eighth pass

- Readiness no longer offers "Starting diagnostic" (button and link) once the student has answered any question. Guarded by tests/starting-diagnostic-offer.test.ts (source-level; not rendered, Playwright not run).

## 2026-10-19 — thirty-seventh pass

- Working check no longer says "First divergence at step 1: unit error" on a part that scored full marks, and names the part when several are checked. Guarded by tests/working-check-full-marks.test.ts (source-level; not rendered).

## 2026-10-19 — thirty-fifth pass

- When a lost mark has a written lesson but the main next step is something else (technique drill or repair plan), the lesson link is now shown under that step instead of hidden inside the collapsed "More help with this answer". Marks and proof rules unchanged. Playwright spec updated; not run this pass.

## 2026-10-19 — thirty-sixth pass

- Repair brief no longer claims 'Every question targets <cause>' (only some parts do); it says questions are chosen to target it.

## 2026-10-19 — thirty-fourth pass

- The centripetal force 'Calculate' question (WJEC and AQA copies) withheld a mark for not saying 'towards centre' without asking for direction; the prompt now asks 'and state its direction'. Marking logic unchanged.

## 2026-10-19 — thirty-third pass

- WJEC A level Physics now shows its published spec code 1420QS (was A200QS) and links to the physics-asa-level page. AS paper durations were not re-verified.

## Thirty-second pass: no Zod eval probe under the CSP — 2026-10-19

Zod v4 probes `new Function("")` on first schema build, which the nonce CSP reported
as a `script-src` violation on every page load. All schemas now import `z` from
`src/lib/zod.ts`, which sets `z.config({ jitless: true })` first;
`tests/zod-jitless.test.ts` fails if any source imports `zod` directly. Not verified
in a live browser's CSP report console.

## 360px fresh-student walkthrough: no huggingface.co fetch, correct third-law MCQ, readable lesson objectives; Physics tags beyond massive-authentic — 2026-10-18 (thirty-first pass)

- **No third-party model download on a student's first marked answer.** A
  fresh Year 12 Physics walkthrough at 360px (AI never enabled) saw the
  browser request `huggingface.co/Xenova/all-MiniLM-L6-v2` on the first
  marked diagnostic answer. `lookupCachedMark` loaded the embedding model
  before checking whether any embedded entry existed; nothing stores an
  embedding today, so the tier could never hit. The model now loads only when
  a fresh, current, embedded entry exists for the part
  (`tests/semantic-cache-egress.test.ts`). Open PR #75 removes the embedding
  tier outright; whichever lands second should take #75's version.
- **Third-law MCQ.** One distractor was itself a correct Newton's third law
  pair, so a right answer could be marked wrong. Replaced
  (`tests/third-law-mcq.test.ts`).
- **Lesson objectives read "Be able to define …"**, not "Explain that define
  …" (`tests/lesson-objectives-grammar.test.ts`).
- **Physics spec-point tags beyond massive-authentic.** The data-expansion,
  unfamiliar-context, authentic-source and evidence-expansion builders
  hard-coded (or defaulted to) sp-01 of the topic. They now take a `point`.
  `scripts/audit-physics-spec-tags.mjs` ranks likely mis-tags by keyword
  agreement (a triage tool, not an accuracy measure: agreement went from
  1,136/1,720 to 1,149/1,720 parts, strong suspects from 155 to 139); each
  retag was checked by hand against the curriculum statement. 26 parts on 23
  question templates are retagged in every Physics variant, including the
  banked-curve centripetal question moved from SHM (sp-04) to centripetal
  motion (sp-02); 8 parts are left for teacher review with their old tags.
  All pinned in `tests/physics-spec-tags.test.ts`, which also checks every
  Physics variant's tags are real points in the question's own topic; the one
  exception, `aqa-gcse-physics-practical-resistance` tagged to a nonexistent
  sp-08, is allowlisted for its owner. Consequence, reported rather than
  hidden: the internal Physics depth report drops from 102/108 to 99/108
  (kinematics-dynamics.sp-01, energy-power.sp-01, fields.sp-01 and
  thermal.sp-01 lose cells that projectile, efficiency, orbit and ideal-gas
  items were wrongly filling; quantum.sp-02 gains the photodiode item and
  is now complete). No question is approved, so no attestation is
  invalidated. `wjec-authoring-backlog.json` is refreshed.
- **Readiness fits 360px; counts read as English.** The readiness detail's
  two-column grids kept their children at min-content width (373px on a
  360px phone); `grid-cols-1` and `min-w-0` let them shrink. Students now see
  "1 mark", "1 open mark" and "No timed answers yet" (`src/domain/plural.ts`,
  `tests/count-labels.test.ts`).
- **`e2e/fresh-student-360.spec.ts`** walks onboarding → quick check →
  repair → lesson → Schedule → proof → readiness detail at 360px and fails
  on sideways scroll (`scrollWidth` against 360, not `innerWidth`, which grows
  with the overflow on a zoomed-out mobile page),
  any huggingface.co request, or "Explain that define". Run locally with
  `npm run test:e2e -- e2e/fresh-student-360.spec.ts` (the standard config
  reuses a server already on `PORT`).
- **Found, not fixed** (see the PR): Zod v4's `new Function` probe raises a
  CSP eval report (`z.config({ jitless: true })`); no Year 12/AS awareness;
  centripetal calculation marked 1/2 for omitting "towards the centre";
  WJEC spec code shown as A200QS; lesson link hidden in collapsed "More
  help"; a false "unit error" note on a full-mark part; and copy
  inconsistencies on Today, mission, results, readiness and Schedule.

## Repair keeps reviewed questions for proof; proof links reach the proof check; Physics tags point at the right lesson — 2026-10-18 (thirtieth pass)

- **Repair and supported practice no longer spend proof supply.**
  `selectProofCandidates` broke fit ties in favour of teacher-reviewed
  questions even for non-proof steps, so once approvals exist a mission's
  repair, supported practice or proof-barred unaided practice would have
  served exactly the reviewed questions the topic's unaided/delayed proof
  needs (a served question is "seen" and `unseenQuestion` then bars it from
  proof). The new `reserveReviewed` option fills from unreviewed questions
  first and spends a reviewed one only when nothing else fits; the step then
  says so (`reviewedSpent`, plus a sentence in its "why"). Repair siblings
  must still share the lost skill (`require`). Guided and worked plan steps on
  `/practice` do the same through `deferProofSupply`; timed and unaided steps
  are unchanged. Proof stages still take reviewed questions only. Every
  flagship has 0 approved questions today, so nothing changes for learners
  yet; `tests/proof-supply-reserve.test.ts` uses fixture approvals.
- **Proof-check links open the proof check.** The repair plan's "Proof check"
  step and the marked-answer panel linked to `/adaptive-session?…&proof=1`;
  that page never read `proof`, so the "Proof check" was an ordinary
  supported adaptive session. The plan step now links `proofHref`
  (`/practice?proof=<topic>&subject=…`, ProofCheckMode). The marked-answer
  "Try an unseen question" button keeps its adaptive session (its copy says
  practice) without the dead flag, and no longer logs a `proof.attempted`
  event for a proof that never ran.
- **Mission proof banner.** MissionSessionMode passed the first question id as
  `topic=` in the same dead link. It now uses `missionProofHref` (the
  delayed-proof step's topic). The "due" banner renders no link at all, so
  this was never visible; the href is now correct if it ever is.
- **Physics spec-point tags.** The 24 WJEC Physics items in
  `massive-authentic.ts` were checked one by one against the curriculum
  statement and the authored teaching for each point; 15 were tagged to the
  wrong point (e.g. a Young modulus calculation on 1.5(b) Hooke's law, a
  half-life question on 4.3(b) nuclear radius) and are retagged; 2 are left
  for teacher review. The offsets vary (−1 to +6), so there was no
  systematic off-by-one. The same items feed `aqa-alevel-physics`, whose
  topic tree is a clone of the WJEC one, so one number is right for both.
  `tests/physics-spec-tags.test.ts` pins the audit and checks every WJEC
  Physics tag in the bank is a real point in the question's own topic (all
  3,654 are). Consequences, reported rather than hidden: the internal depth
  report drops from 108/108 to 102/108 deep-complete statements (the wrong
  tags were filling seven demand cells), and the audit now flags three
  genuine duplicates the wrong tags had hidden. No question is approved, so
  no review attestation is invalidated (the content fingerprint includes
  part spec tags). `wjec-authoring-backlog.json` is refreshed for the 23
  question counts the retags change (`npm run wjec:authoring:refresh`).

## Today's headline says "Recover" once; opening a step no longer leaves a phantom "Resume interrupted revision" — 2026-10-17 (twenty-ninth pass)

**Today's headline read "Recover 3 marks: Recover Motion marks".** A generic
mission is titled "Recover <topic> marks" (`exam-mission.ts`) and the ranked
action prefixed that with its own "Recover N marks: ". The regressed form
doubled it the same way, and a deferred action's reason tripled it ("Recover
the marks you lost again first: Recover 4 marks you lost again: Recover …").

- A generic mission now carries `recoverFocus` (its topic), and
  `missionActionTitle` (`src/domain/revision-engine.ts`) composes the
  headline from the mission's parts: "Recover 3 marks in Motion",
  "Recover 3 marks you lost again in Motion". Pattern and paper missions keep
  their verb-led titles ("Recover 3 marks: Eliminate unit-conversion errors in
  Motion"). The gate reason is "Do this first: <title>".
- A delayed-check headline says "Prove it: …" only when the check would run on
  teacher-reviewed questions (the same `proofEligible` the action's
  `countsAsProof` already used); otherwise "Check it held: …". No predicate,
  gate or ranking changed.

**Opening a repair step and going back replaced Today's recommendation with
"Resume interrupted revision".** Every revision page saves a resume point as
soon as its first question is on screen, and Today showed the resume card
(hiding the recommendation, week line and exam-date nudge) for any saved
checkpoint, including one with nothing answered.

- `checkpointHasProgress` (`src/domain/revision-checkpoint.ts`): a run counts
  once the student has moved past its first item, or has answered or reviewed
  something from it since it began (its own question/card ids; for an adaptive
  run, its pinned topic). Checkpoints now carry `startedAt`, kept across saves
  of the same run; older ones fall back to their last save.
- Today and Schedule ask that question before offering the resume card. The
  checkpoint itself is still written and still used by the page to restore the
  same questions on refresh, so mission and proof-check restores are
  unchanged.

## Lessons say they are not yet teacher-reviewed; a lost mark leads to the lesson for that point — 2026-10-17 (twenty-eighth pass)

- **Review state on lessons.** The 108 authored WJEC Physics lessons
  (`src/content/teaching`) were shown with no review state, while every
  question carries one. Each taught lesson now has
  `teachingReview: "not-teacher-reviewed"`; the lesson page says "Not yet
  teacher-reviewed. Revise wrote this lesson and no teacher has checked it
  yet…", and the roadmap card and Today's roadmap card carry the same label.
  The content is unchanged and fully visible. Today's card also shows
  "Outline only" for outline lessons, which only the roadmap did before.
- **A lost mark reaches the lesson that teaches it.** Nothing after a marked
  answer linked to a lesson, and the repair plan's "Targeted explanation"
  step opened the topic's *first* checkpoint whichever point the marks were
  lost on (a Young modulus loss opened "define stress, strain…"). The
  marked result now finds the lost part's taught spec point
  (`relearnCheckpointFor`) and links `/lesson?…&checkpoint=<id>`, which the
  lesson page honours: under "More help with this answer", as the plan's
  explanation step, or as the one next step when there is no other. Every
  such link says the lesson is not yet teacher-reviewed and is practice, not
  proof. The one-primary-action rule is unchanged.
- **Study copy without accounts.** Settings told a learner on a build with no
  account server that "only anonymous counts ever leave" the device "unless
  Pulse sync is on"; nothing about the study leaves at all there, and the
  wording now says so. The `pilotTelemetry` setting's doc comment called the
  events "anonymised"; they are pseudonymous and stored against the account.

## Taught lessons, same-skill repair, resumable quick check, nonce CSP — 2026-10-17 (twenty-seventh pass)

- **Lessons teach.** All 108 WJEC A-level Physics checkpoints have authored
  teaching (`src/content/teaching`): explanation, worked example, a check on
  the physics, an exam-style task with a model answer, and the trap for that
  point. The generated version restated the spec sentence, offered "I can
  explain …" as a model answer, asked which spec sentence the checkpoint was,
  and paired traps and misconceptions to checkpoints by array index. Other
  subjects' checkpoints are labelled "Outline only".
- **Repair practises the skill, not the memory.** The repair stage took the
  questions answered minutes earlier. It now takes an unseen question from a
  different family on the lost part's spec point or capability, preferring
  one that exercises the diagnosed cause (`causeFit` gains a case for
  `data-interpretation`), and re-sits the original only when none exists.
- **The quick check survives a reload.** Its questions and recorded attempts
  are saved per subject (`quickDiagnosticRuns`), so "Question 3 of 5" stays
  question 3 of 5 instead of drawing a fresh set.
- **No inline scripts.** Pages get a per-request nonce CSP from
  `src/proxy.ts`; script-src no longer allows `'unsafe-inline'`. Every page
  now renders per request. Verified on a production build (nonces on every
  script, an injected `onerror` refused) and by the full Playwright suite.

## Fixes from using it as a new student: sync, marking, diagnosis, content and copy — 2026-10-17 (twenty-sixth pass)

A production build was driven on a phone-sized screen as a new WJEC Physics
student (onboarding, quick check, the recommended repair, Progress, a
lesson). Each item below was reproduced first, and has a regression test
where it is code.

- **Sync.** One undecryptable row (routine once two devices each hold their
  own E2EE key) stopped the pull at that page, so nothing past the next 500
  rows of that entity ever arrived. The cursor still stays pinned for the
  retry, but the pull keeps paging. Settings merged whole-row LWW, so a
  settings save on a device without encryption switched it off on one that
  had it; `e2eeEnabled` is now kept per device on pull.
- **Pulse with E2EE.** The server cannot read encrypted `user_settings`, so
  `/api/pulse/history` answered "turned off" when it was on. It now returns
  409 `code: "e2ee"`, and Settings explains the conflict.
- **Privacy wording.** Pilot telemetry was called "anonymous" in Settings,
  the data-rights summary, docs and comments, but every `product_events` row
  carries `user_id`. It now says the events are linked to the account.
- **Content.** The 470 μF capacitor question asked for the final common p.d.
  and stored energy without ever giving the charging voltage (its scheme
  assumed 12 V); the stem now states 12.0 V. Part (d) said "final charge"
  where it meant the charge at the start of discharge.
- **Diagnosis.** `rootCauseOf` filed any unclassified loss on a fast answer
  as "running short of time", so an untimed diagnostic sent a learner who did
  not know the content to a pacing drill. Only a slow part now counts, labelled
  "spending too long on some parts"; genuine rushing on a mostly-earned part
  is still diagnosed by `mistake-classification`.
- **Keyword tags presented as learner behaviour.** `classifyMistake` reads the
  question's own words, so "A book rests on a table" made a third-law loss
  "misreading the question" (and paper recovery counted it as careless). The
  `interpretation` category now maps to a new `data-interpretation` cause
  ("using the graph, table or data given"), and "table" needs to mean a data
  table. The units tag matched any "J"/"kJ" value and "per unit", so missed
  energy values and the definition of capacitance were filed as unit errors;
  it now needs the point to talk about units.
- **Marking.** `polarityConflict` treated any "lower" without "higher" as
  reversed reasoning, even for a point stating a relationship in both
  directions ("a higher voltage means lower current and lower I²R loss").
  For such points it now checks what each direction word is attached to, so
  "lower voltage" and "higher current" are still refused. Paraphrase sets are
  unchanged (design 111/115, held-out 27/29, wrong-set over-credit as before).
  The working check reported "unit error" whenever a valued line was aligned
  with a model step that states no value; it now needs a unit and the same
  magnitude, as its definition says.
- **Copy.** Lesson overviews read "I can explain distinguish scalars from
  vectors…" (now "I can distinguish…"); a single-part question whose prompt
  repeats its stem printed it twice; Today read "Then: After this:"; full
  marks still said "Read what you missed"; the forecast and pace sentences now
  name what they count (answers on checked questions; flashcard reviews).

Still open, and not closable in code: no flagship question has a human
review, most generated lessons restate the spec point rather than teach it,
and a repair re-sits the questions just answered.

## Evidence wording matches what is recorded; Schedule's Today leads with Today's recommendation — 2026-10-16 (twenty-fifth pass)

**Unaided and timed steps promised evidence on questions labelled "practice
evidence only".** No flagship question has two teacher approvals yet, so no
answer anywhere can prove a skill, but the "Unaided exam question" step said
"No hints, so this mark counts as your own evidence" directly under "Needs
human review · practice evidence only", and the repair plan listed its unaided,
timed and proof-check steps as counting ("This is the first answer that counts
as evidence", "Your answer will count as evidence") with no "(practice, not
proof)" tag.

- `prescribeIntervention` takes the topic's count of learner-evidence
  questions (`reviewedQuestionCount`, the same `learnerEvidenceTrusted`
  predicate proof uses). At 0, every step is `countsAsProof: false`, the
  unaided, timed and delayed steps say "No question on this topic has been
  checked by a teacher yet, so it is recorded as practice", a delayed step is
  labelled "Delayed check" rather than "Proof check", and `proofRequired` is
  false. Steps, links and minutes are unchanged.
- The unaided note in `QuestionRunner` depends on the question's own trust
  state: reviewed questions keep "counts as your own evidence"; unreviewed ones
  say the mark "counts as practice, not proof". The step heading no longer
  makes a claim for questions it has not seen. Guided and worked copy say only
  an unaided answer on a teacher-reviewed question can count as proof.
- No predicate, gate or review rule changed; this is wording and the plan's
  `countsAsProof` flag only.

**Schedule's "Today" could name a different topic from Today.** Schedule's
Today card listed the long-range planner's blocks and only warned that the
Today screen "can differ". Today's choice (the ranked plan's top action, or the
adaptive session when that is the top action) is now a pure function,
`todayPick` (`src/domain/today-pick.ts`), read by both screens. Schedule's
Today card leads with that same step and Start link (or "Finish the session
you started" when Today shows the resume card), marks a planned block on the
same topic "Today's pick", and calls the rest the long-range plan. The planner
and the ranking are untouched.

## The "Worked example" step shows a worked example, and plan steps fit their stated minutes — 2026-10-16 (twenty-fourth pass)

**"Worked example" opened the same lesson as "Targeted explanation".** On the
application-gap path the plan reads explain → worked example → guided try →
unaided question, but the worked step linked to `/lesson?topic=…&worked=1`
and nothing read `worked=1`: at 360px it opened the topic's learning roadmap
at a generic checkpoint orientation (probed on a production build), the page
the explanation step had just opened.

- The step now opens `/practice?topic=…&worked=1&minutes=7`: one real question
  from the topic shown with its own authored model answer and mark-scheme
  points, then one fresh question to try (outside the example's question
  family). Nothing is generated.
- The example never spends proof supply. A model answer shown is not an
  attempt, so the example is a question the student has already answered
  (lost marks first), or an unanswered one for which treating it as answered
  would make no reviewed, still-unseen question in the subject count as seen
  (`chooseWorkedExample`, reusing `unseenQuestion`). With neither, the page
  says so and runs the guided try instead.
- The try records the scaffold tier, so mastery weights it as viewed support;
  it can never be independent evidence.

**A plan step's three questions ignored its minutes.** An "Unaided exam
question" step (10 minutes in the plan) held three 4-mark questions: 18
minutes at the 90 s a mark baseline. Practice links now carry the step's
`minutes=`, and the queue takes ranked questions that fit at exam pace (still
at most three), passing over one that would overrun. When none fits, the first
is offered and the page says it is longer than the step. Every step page
states its real length ("1 question, about 6 min at exam pace").

`transfer=1` (the "Unfamiliar-context question" kind) is not emitted by any
plan; a test now fails if one starts emitting it before `/practice` reads it.

**Two open tabs could still double the plan.** The twenty-third pass queued
`replacePlan` within a tab, but two tabs (or a tab and the installed app) have
separate queues over one IndexedDB; replanning in both at once kept both
plans (reproduced in `tests/plan-replace-serial.test.ts` with two module
instances: all four rows survived). Each replacement now also holds an
origin-wide Web Lock (`revise:replace-plan`) where the browser has the API,
so the later plan replaces the earlier one across tabs; without it,
behaviour is the single-tab queue as before.

## Repair-plan links do what their labels say, and Schedule shows one plan — 2026-10-15 (twenty-third pass)

**"Guided application", "Unaided exam question" and "Timed question" all
opened the same plain practice hub.** After #64 "Start: Guided application" is
often the one next step after a lost mark, but `/practice` ignored `guided=1`
and `timed=1` (and the unaided step had hints on offer). At 360px the student
landed on "Exam questions" with the wrong-answers card, weak-topic exam, marks
at risk, ledger and quick sessions above the question.

- `src/domain/practice-step-mode.ts` (pure): parses `guided=1` / `timed=1` /
  `unaided=1` and `command=`; a flag never overrides a retest, far-transfer
  check, recall mode or adaptive rung. Timed and unaided allow no hints.
- Guided: the question's own hint rungs below the worked solution (cue,
  "think about", answer structure, all from `buildHintLadder`) are shown
  before the answer box, and recorded on the attempt as used, so mastery
  weights it as supported practice. Nothing new is authored.
- Timed: `ExamPaceTimer` counts up against 90 s a mark (the baseline the
  response-time calibration already uses), never auto-submits, and freezes
  at marking. `command=` (from the plan's command-word check) puts questions
  using that verb first and says so when the topic has none.
- A step page is a short focused try: at most three questions
  (`STEP_QUEUE_LIMIT`), with the hub cards, topic filter, subject switcher
  and "other ways to practise" hidden and "Practise normally instead" to
  leave. At 360×760 the question now starts at y≈380 (was below ~1,500 px
  of hub cards and a 151-question navigator).
- The plan's exam-style link now carries `unaided=1`.

**A fresh student's Schedule showed two blocks at the same time.** Onboarding
saves exam dates (which fires the dynamic replan) and then rebuilds the plan
from a callback captured before those saves. Both `replacePlan` calls read the
existing rows before either wrote, so neither removed the other's: a fresh
four-flagship profile had 238 rows with 14 exact duplicates and two blocks at
16:00 and 16:30 today (probed in IndexedDB on a production build).

- `src/data/repository.ts`: plan replacements run one at a time, so the later
  plan replaces the earlier one (a failed write does not block the next).
- `src/state/planning.ts`: `regeneratePlan` reads the latest committed
  snapshot, so onboarding's rebuild includes the exam dates it just saved.
  Existing doubled plans clear on the next rebuild.
- Schedule week headers read "Week of 12 Oct – 18 Oct" (was
  "WEEK OF 12 OCT – 2026-10-18"), and Today's blocks say they are the
  long-range plan and link to the Today screen's one recommendation, which
  is chosen from the latest answers and can differ.
- `/teacher` redirects (temporary) to `/classes` instead of a 404.

## A lost practice mark gets one next step, and the repair plan stops calling a first mistake a repeat — 2026-10-15 (twenty-second pass)

**After a wrong practice answer, five blocks competed to be the next step.**
Walked as a fresh four-flagship student at 360px on a production build
(`/practice?question=…`, deliberately wrong answers, real offline marking):
the result stacked a guiding question (whose authored text repeats the missed
points), "What you missed", "How to fix it", "What this taught us" (promising
"two targeted items on exactly this point" that practice never delivers, then
giving a below-threshold possible cause twice), the optional structure drill
added in #61/#63, and a four-step repair plan with its own Start and Then
buttons. The plan led with "Fix the misconception — the same wrong idea has
cost marks more than once here" after the student's first wrong answer, while
the guiding-question panel above said no known misconception matched.

- `src/domain/practice-next-step.ts` + `src/components/PracticeNextStep.tsx`:
  one "Your next step" card with one primary button. An actionable
  (above-threshold) structure diagnosis of this answer opens its technique
  drill; otherwise the repair plan's first step; otherwise no button. The
  guiding question, fix list, heuristic shape drill (never primary), the rest
  of the plan, objective pills and the mistake-log note are under "More help
  with this answer". The guiding question mounts only when that is opened, so
  an opted-in AI request is never made for a closed panel. Full-mark and
  in-check results are unchanged.
- `src/state/question-execution.ts`: the lost-mark default now says what
  happens (missed points saved as mistakes that come back for review) instead
  of promising micro-practice; the uncertain cause is no longer appended to
  the action text (the result shows it once, marked "not certain").
- `src/domain/learner-intelligence.ts`: `recurringMistakes` counts open
  mistakes whose misconception (library entry, else tag; "other" excluded)
  appears on at least two different questions. It counted every labelled
  mistake, which is what made a first loss a "repeat".
- At 360px the marked result went **2,165 → 906 px** (Physics explain,
  0/3) and **2,054 → 1,087 px** (Maths show-that, 0/6). Measured on the
  production build before and after both changes.
- Tests: `tests/practice-next-step.test.ts`, `tests/recurring-mistakes.test.ts`,
  `e2e/practice-next-step.spec.ts`; `e2e/repair-loop.spec.ts` opens "More help"
  to reach the tentative drill.

## Wrong-answer feedback lists what you missed once, and a check keeps to its own next step — 2026-10-14 (twenty-first pass)

**A wrong answer got 1.8–2.4k px of marking that said the same thing about
five times.** Walked as a fresh Biology student at 360px on a production
build (quick check, deliberately wrong answers): each missed mark-scheme point
appeared in the part list, the part comment ("No marks yet. The scheme wants:
…"), the examiner summary ("The scheme still wants: …"), an open evidence
list, a remediation card and the guiding-question panel. Inside the check it
also promised "Micro-practice the missed point" (which the check never does),
offered "Improve my answer", repeated an AO/level pill per missed point, and
left the live "Verb covered" chip beside a 0/2.

- `src/domain/marked-feedback-display.ts`: recognises the device marker's own
  restatements by exact match with the text it generates
  (`rubricPartComment`, `examinerSummaryParts` in `marking.ts`, output
  unchanged), so they are dropped; AI or any other wording is shown as is.
  The "no AI was involved" provenance line and any relevant common slip stay.
- `QuestionMarkedResult.tsx`: one "What you missed" list (missed first, then
  credited), evidence and model answer folded away, one objective pill per
  objective, remediation card only where "How to fix it" is not shown. Inside
  a check (`inDiagnostic`): no guiding-question panel, fix list, "What this
  taught us" box, pills or mistake-log footnote; the deferral line and the
  check's own Continue are the next step. The result heading is now an `h2`
  that takes focus when submitting dropped it to the page body.
- `QuestionRunner.tsx`: the live verb check hides once the answer is marked;
  Improve my answer is not offered inside a check (still offered in practice).
- Measured (scratch, same 3 questions, production builds): marked-result panel
  1,797 / 2,367 / 1,813 px → 558 / 724 / 558 px; whole page 2,824 / 3,548 /
  2,819 px → 1,585 / 1,790 / 1,506 px. Guards: `tests/marked-feedback-display.test.ts`,
  `e2e/marked-feedback-compact.spec.ts`.

## Marked feedback in the first check stops naming unrelated errors and pulling students out — 2026-10-13 (twentieth pass)

**A wrong answer in the quick check got feedback that contradicted itself and
a way out of the check.** Walked as a fresh Biology student at 360px on a
production build: every device-marked answer appended "Watch for the classic
error on this topic: <the topic's first common error>" — on the three-domains
recall probe that was "Confusing species richness with diversity", directly
below "No known misconception matches this answer". Each wrong answer also
showed a full repair plan with its own "Start: Guided application" button
after question 1 of 4, and the device footer printed literal underscores.

- `src/domain/common-error-relevance.ts`: a topic common error is offered only
  when it shares two specific words (not title words or generic verbs) with
  the question's stem, prompts or mark scheme, worded "A common slip on this
  topic", never as the student's error. Flagship bank: 2,310 questions all
  got the note before; 863 now (scratch measurement, author-judged spot check:
  mostly on-point, a few still loose).
- `inDiagnostic` on `QuestionRunner`/`MarkedResult` (quick and full
  diagnostic): no repair plan or Start button mid-check; one line says the
  repair is planned from all answers when the check ends. Feedback per wrong
  answer at 360px: 3,273–4,069 px → 2,819–3,548 px tall.
- `DEVICE_MARK_FOOTER` uses `*…*`, which RichText renders as emphasis.

## Staging RLS workflow names the missing secrets — 2026-10-13 (twentieth pass)

The scheduled "Revise staging sync and RLS" run of 2026-10-13 failed because
all seven `REVISE_STAGING_*` secrets are unset (not a code or RLS bug), but
the runner printed a generic sentence. Preflight failures now name the unset
secret *names* (never values) in an error annotation, the step summary and
the artifact; driver/TLS errors still get a fixed sentence. The runbook says
how to clear it.

## A fresh profile's first taps no longer wait for the question bank — 2026-10-13 (nineteenth pass)

**On a fresh profile the first taps in onboarding waited for the question
bank.** Building `@/content` is ~1 s of main-thread JavaScript at 1× CPU and
~3.6 s at 4×, and it ran while onboarding was on screen; the 4.3k seed cards
were then installed in one ~0.3 s (1×) / ~1 s (4×) task. Measured on a
production build at 360px, alternating against `main` (0033352): first tap
1.41–1.81 s → 0.94–1.27 s at 1×, 4.68–5.45 s → 1.84–2.21 s at 4× (CDP
throttling probably does not slow the worker, so the 4× gain is likely
overstated); longest task after onboarding 449 ms → 119 ms.

- `src/worker/content-bank.worker.ts` builds the bank for a fresh profile
  once onboarding has painted and posts the plain-data questions back once.
  Any worker error, 30 s of silence or missing `Worker` support falls back to
  the main-thread import. Returning visits keep the main-thread import.
- Modules that imported `@/content` themselves (Today's roadmap lessons, the
  marked-answer panels, the revision sheet, question execution, the AI client)
  read `@/content/misconceptions` or the loader instead, so nothing rebuilds the
  bank on the main thread; the boundary test covers every student route.
- `putMissing` does one read to find the missing rows (none on a returning
  visit) and writes them in chunks of 500, handing the main thread back
  between chunks; each chunk re-checks inside its write transaction. Wire
  tombstone hashing is skipped when there are no tombstones.
- Offline after onboarding: Turbopack bundles the worker's copy of the bank
  chunks separately from the page's, so a profile onboarded while the worker
  built the bank had only the worker's copy cached, and a later offline visit
  (main-thread import) showed "needs a connection". CI's
  `e2e/offline.spec.ts` caught it. A returning visit whose main-thread import
  fails now tries the worker before reporting the bank unavailable; the spec
  also waits for the warm load's bank before cutting the network.
- Known cost: the first returning visit after onboarding reached Today in
  1.40–1.47 s against 1.20–1.23 s on `main`, because the main thread has no V8
  code cache for the bank chunk yet (the worker built it). Later visits are
  cached again. No cheap fix was found: warming the cache means evaluating the
  bank on the main thread (~0.55 s), which would bring back the long task on
  Today that this pass removed.

## A teacher's invite link opens the reviewer portal — 2026-10-13 (eighteenth pass)

**The reviewer portal never reached a teacher on a fresh browser.** Every
route, `/reviewer/**` included, rendered inside the student shell
(`AccountBoundary` → `StoreProvider` → `AppShell`). A teacher opening
`/reviewer/pairs?subject=physics` from their invite saw "Opening your
revision profile…", then (signed in) "Use your local revision?", then the
student onboarding ("Which exam board are you studying with?"), and their
browser got a learner database in IndexedDB. The portal's server HTML was
never shown, because the account boundary renders a placeholder until a
client effect resolves. Reproduced on a production build of `main`: at
360px and desktop the onboarding showed (0.5–1.3s) and the portal text
never appeared in 8s.

- `src/components/RouteShell.tsx`: the portal renders on its own (shortcut
  registry only); every other route keeps the student shell unchanged. No
  learner profile, IndexedDB or student sync runs for a teacher. Every
  portal page and the decision API still re-check the session and the
  reviewer grant on the server; RLS is unchanged.
- `ReviewerSessionKeeper` starts the Supabase browser client on portal
  pages, which refreshes the session cookie. The student shell used to do
  this as a side effect; Server Components cannot write a refreshed cookie.
- Sign-in links that fail now say why: expired or already used
  (`error_code=otp_expired`), or opened in a different browser from the one
  that asked (Supabase's PKCE verifier lives only there). Before, the
  teacher landed silently on the same form.
- A "Code from the email" box appears after the email is sent
  (`verifyOtp`, type `email`); it works on any device once the Supabase
  Magic Link template includes `{{ .Token }}` (maintainer step,
  `docs/review-workflow.md` → *First teacher approvals*).
- After Approve / Request changes the next page says what was recorded and
  what happens next (one whitelisted word on the URL, display only); the
  confirmation used to unmount with the bar. The review screen shows how
  many decisions this reviewer has recorded and that each one saves
  immediately, so short sessions are safe.
- At phone width the decision bar is in the page flow instead of a fixed
  177px bar that hid the end of the question and squeezed the comment box
  to ~26px; checks and buttons get 44px targets. From `sm` up it is the
  same fixed bar as before.
- `e2e/reviewer-first-visit.spec.ts` (fresh 360px browser sees the portal
  from server HTML, no `revise` IndexedDB, no onboarding; the student app
  still onboards) and `tests/reviewer-teacher-journey.test.ts`.
- Not changed: two independent approvals, the six checks, every domain rule
  in `decisionProblems`, grants, RLS and the audit chain.

## The first screen paints before the question bank loads — 2026-10-13 (seventeenth pass)

**The whole authored question bank sat in the "/" shell chunk.** `@/content`
was statically imported by the store, the repository, the authored-question
reader and the search overlay, so a first visit downloaded, parsed and
evaluated ~2.2 MB of minified questions before React could paint anything:
about a second on a normal CPU, over three at 4× throttling.

- `src/data/authored-questions.ts` loads the bank on demand
  (`loadAuthoredQuestions()`): one request per page, retried once, and a
  failure is forgotten so a later call can try again. Snapshot reads and
  portable restore resolve it before opening an IndexedDB transaction.
  Misconceptions and seed cards are imported from their own small modules.
- A fresh profile's boot waits for the commit that shows onboarding and one
  painted frame before it starts the snapshot (and so the bank), so the first
  step reaches the screen first. Returning students are unaffected.
- If the bank chunk cannot be downloaded (offline before the service worker
  cached it), the student sees "Revise needs a connection to finish setting
  up", with a working Try again, instead of the storage-recovery screen and
  its "Reset this device" button. Covered by
  `e2e/content-bank-unavailable.spec.ts`.
- `tests/shell-content-boundary.test.ts` walks the real import graph
  (esbuild metafile) and fails, printing the chain, if the "/" route ever
  reaches `@/content` statically again.
- `perf:budget` route "/": 5,131,397 → 2,969,938 bytes raw, 1,353,778 →
  733,372 gzip; budget lowered from 5.4 MB / 1.42 MB to 3.06 MB / 760 kB.
- Measured on production builds of `main` and this branch, alternating runs,
  360px mobile emulation, the pass-14/15 scripts plus a DOM-insertion mark
  (Playwright's own visibility probe cannot run while the bank evaluates, so
  it reads late on this branch; a compositor screencast at 4× confirmed the
  step on screen at ~1.0–1.4s against ~3.2–3.5s on `main`). Onboarding in the
  page: 0.92–1.00s → 0.34–0.39s (normal CPU), 3.31–3.32s → 0.96–0.97s (4×).
  Unchanged within noise: the earliest a tap registers (1.42–1.52s →
  1.41–1.49s; 4.67–5.08s → 4.62–4.78s), Today after a scripted
  as-fast-as-possible onboarding (3.60–3.95s → 3.13–3.92s; 7.35–7.86s →
  7.72–7.74s) and a returning visit (1.11–1.42s → 1.16–1.46s; 3.17–3.98s →
  3.51–3.65s). With a human-paced last step the final tap reaches Today in
  0.24–0.25s → 0.20–0.23s (normal) and 0.95–1.05s → 0.57–0.64s (4×), two
  runs each. The "~1s after the last tap" from earlier passes only exists
  when a script taps faster than the bank can install.

## Correct answers in a student's own words get the marks — 2026-10-12 (sixteenth pass)

**The offline marker under-credited correct paraphrases.** It reads keyword
coverage against the scheme's own wording, so "goes up" for "rises", "four
times smaller" for "one quarter", "zero or negative" for "≤ 0" or
"inversely proportional to the square of the distance" for "∝ 1/r²" earned
nothing. The reported inverse-square answer scored 0/3.

- Equivalent wording (`PHRASE_EQUIVALENTS`, `src/domain/marking-language.ts`):
  a curated list rewrites phrases that mean the same thing in every A-level
  context to one form, on both scheme point and answer, for coverage only.
  Opposites, ambiguous words ("fall", "left", "leaves", "double", "by a
  quarter") and mark-earning terms ("diffuses into") are never merged.
- "Zero or negative" / "less than or equal to" are read as `≤` by every check,
  so the relation veto rejects "zero or positive" for a `≤ 0` point.
- An opposite claim in the new wording ("goes down" for an increase, "four
  times bigger" for a quarter) is vetoed in very short answers and in the
  labelled case a point is about ("In A, …" is judged on the sentences about A).
- Two silent zero-credit bugs: the scaffolding guard read a sentence's last
  word with its full stop ("genus." never matched the point "Genus"), and a
  point written only in notation ("P(A ∩ B) = P(A)P(B|A)") could not be
  credited even verbatim.
- Measured on a new paraphrase set of real flagship questions
  (`tests/fixtures/marking-paraphrase-set.ts`; every answer and examiner mark
  is author judgement, not a moderated mark): 50 design paraphrases
  under-credited 11 → 4 (103 → 111 of 115 marks); 13 held-out paraphrases
  written after the change 3 → 2 (26 → 27 of 29); 11 wrong answers in the new
  wording over-credited 4 → 2 (15 → 13 marks where an examiner gives 10).
  Whole flagship bank (3,170 parts): no verbatim model answer loses a mark
  (8,103 → 8,106); rubric-only model answers 71.96% → 72.27%; a same-topic
  wrong-answer probe 1,497 → 1,496 marks. The contradiction regression set
  still has no over-credited answer.
- Not fixed: answers that need comprehension rather than wording ("closer
  together" for "the gap gets smaller", "cosmological component" for "the
  expansion of the universe", number words against digits).

## Today about 3 seconds sooner on a first visit, no over-credited contradictions left, and a real "/" budget — 2026-10-12 (fifteenth pass)

**After onboarding a fresh profile still waited 4.6–4.9s (normal CPU) for
Today**, while ~4k authored questions (~15 MB) were copied into IndexedDB. A
CPU profile of that window was 76% idle: the main thread was waiting on the
writes. Those copies were also never refreshed (`putMissing` never
overwrites), so a device that installed the bank kept that version, including
any mark scheme fixed later.

- Authored questions are served from the shipped bundle
  (`src/data/authored-questions.ts`). They carry no learner state and never
  sync; the `questions` store keeps private questions (AI, imported papers)
  and retired rows. Only seed cards, which hold FSRS state, still install.
- Local and wire tombstones still hide an authored id. Nothing on disk is
  rewritten or dropped: an old device's copies stay where they are, unread,
  and the current authored version supersedes them. Portable restore treats
  authored ids as present and never writes an export's older copy.
- Same snapshot: on a fresh profile the served questions deep-equal what the
  old install-then-read path produced, in the same key order
  (`tests/authored-questions.test.ts`).
- Measured on production builds of `main` and this branch, same scripts as
  pass 14, 360px mobile emulation, alternating runs: Today visible after
  navigation 6.94/7.19s → 3.62/3.99s (normal CPU) and 11.85/11.40s →
  7.57/8.39s (4× CPU); last onboarding tap → Today 4.60/4.90s → 1.28/1.81s
  and 5.84/3.96s → 1.10/0.92s; quick-check path to the diagnostic
  7.18/7.41s → 4.00/4.14s. Onboarding-visible and returning-visit times did
  not change measurably. Numbers and method are in PR #53.

**The last two contradictions in the marker regression set were
over-credited (2 answers, 3 marks)**, both Physics. Authored "do not accept"
rules now cover the inverse-square fallacy item (in the reasoning-depth JSON;
`1/r` is rejected unless the answer states `1/r²`, `1/r^2` or "inverse
square") and the thermal-storage log (all eight Physics specs). The set now
has none; no model answer trips a rule; held-out correct answers lose no
mark. The reasoning-depth fingerprint guard proves the rules are the only
change to that item.

**`perf:budget` reported the `/` route as 0.55 MB** because it counted only
the root files. It now also measures the route's layout and page entry
chunks from the client reference manifest: 5.12 MB raw / 1.35 MB gzip,
budgeted at 5.4 MB / 1.42 MB. The content bank is still in the shell chunk.

## A cold start in about a second, and Start in the first viewport — 2026-10-12 (fourteenth pass)

**After the thirteenth pass a fresh 360px profile still waited 2.6–2.8s
(normal CPU) and 10.4–10.8s (4× CPU throttle) before onboarding appeared,
and returning visits waited the same.** A CPU profile of the boot showed the
main thread busy, not waiting: the content bank is built when the content
module first evaluates, the app shell imports it statically, and most of that
build was spent in authoring helpers rather than in the content itself.

- `hasPhrase` (`src/content/questions/wjec-quality-authoring.ts`)
  re-normalised the same prompt and compiled a fresh `RegExp` for every
  candidate phrase. It now normalises each prompt once and compiles each
  pattern once; the matching rules are unchanged.
- `provenanceFor` scanned every operation word even when a carried reasoning
  token made the result unused; it now scans only when it is needed.
- `equationFragments` (`src/domain/subject-assessment-semantic.ts`) used a
  global pattern whose backtracking was quadratic in sentence length; it now
  splits on the same delimiters, with identical results.
- Same output: the sha256 of the serialised authored questions, seeded cards
  and misconceptions is unchanged. `tests/content-boot-cost.test.ts` checks
  the new `equationFragments` against the old pattern on every authored text
  plus 2,000 generated strings, and the cached matcher against stale state.
- Measured on production builds of `main` and this branch, same script, 360px
  mobile emulation: bank build in Node 2.6–2.7s → 0.8s; onboarding visible
  2.6–2.8s → 1.0–1.3s at normal CPU and 10.4–10.8s → 3.4–4.7s at 4× CPU;
  a returning visit's main view 2.7s → 1.2–1.3s (normal) and 9.2s → 3.6s (4×).
  Numbers and method are in PR #52.
- The bank is still in the shell's 3.6 MB chunk and is still installed into
  IndexedDB after onboarding (about 4.7s before Today on a first visit).
  Moving it off the boot path is the next step, not done here.

**Today's Start button was below the fold on a 360 × 760 phone** (it ended
at y=876; the fixed bottom nav starts at y=694), behind a tall greeting card
and four lines of reasons.

- `AdaptiveSessionHero` puts Start straight under the subject, topic and exam
  line, as `BestNextStep` already did. The provisional note, lifecycle, "In
  this session" and "How" lines follow it, unchanged and still visible.
- `TodayWelcome` is compact below the `sm` breakpoint (no "Today" eyebrow,
  which the bottom nav already shows; smaller heading and padding).
- Start now ends at y=483 (y=462 at 360 × 640). A new check in
  `e2e/narrow-360.spec.ts` fails on `main` ("Start ends at y=876, fold at
  694") and passes here.

## A first visit opens in about 3 seconds, and "due" means owed everywhere — 2026-10-12 (thirteenth pass)

**A brand-new profile on a 360px phone profile waited 8.8–9.0s (normal CPU)
and ~19s (4× CPU throttle) behind "Loading your revision data…" before the
first onboarding step appeared.** A CPU profile showed the main thread idle
for most of that time: it was waiting on IndexedDB while the content bank
(~4.6k cards and questions) installed, and `putAll` made two tombstone reads
per row on top of each write.

- Onboarding no longer waits for the bank. `StoreProvider` reads the one
  `onboardedAt` row in parallel with boot and renders the onboarding flow
  for a never-onboarded profile from the first frame; the store actions
  arrive when the snapshot is ready, and a final click before then is held
  ("Finishing setting up your subjects…") rather than dropped. Nothing is
  saved early; returning students still wait for the full snapshot.
- `putMissing` (`src/data/db.ts`) installs the bank in one transaction that
  reads existing ids and tombstone keys itself, so existing rows are never
  overwritten and deleted content is never resurrected, with two key-range
  scans instead of ~9k per-row reads. The legacy content-id check on every
  boot reads keys rather than whole rows.
- Measured with the same script before and after (production build, 360px
  mobile emulation): onboarding visible 8.8–9.0s → 2.9s at normal CPU and
  19.0s → 8.9–10.0s at 4× CPU. Numbers and method are in PR #51.
- The twelfth pass stopped Today counting installed, never-studied cards as
  owed reviews; the rest of the app still did. The recommender
  (`RecommendationCard`, `RevisionTwinCard`, `CountdownPhaseBanner`),
  `store.dueCards` (the nav badge and Practice's "Review cards (N due)") and
  per-topic `cardsDue` (Library pills, knowledge map, topic status) now use
  `isDueReview` too. `/review` still introduces new cards itself.
- Today's subtitle said "chosen from your answers so far" to a student with
  no answers; it now says so only once there are answers.
- Tests: `tests/seed-boot.test.ts`, plus recommender and mastery tests whose
  fixtures had studied cards (`reps > 0`) still in the New state.

## A first visit no longer opens on a fake card backlog — 2026-10-12 (twelfth pass)

**A phone walk-through of a brand-new profile (375 × 812 and 360 × 800)
that skipped the quick check landed on "Complete your Mathematics reviews —
194 cards due; the later they are done, the more you forget", marked "This
is backed by solid recent evidence."** None of it was true. The 194 were
the seeded deck, which is installed due on day one and had never been
studied; Today counted them as owed reviews, and because every topic had
seeded cards it also treated every topic as already started, so the
"learn an unstarted topic" candidates never reached the engine.

- `isDueReview` and `studiedCardTopicIds` (`src/domain/scheduling.ts`): an
  owed review is a card studied at least once whose interval has run out;
  a topic counts as started only when one of its cards has been studied.
  This is the line `subject-allocation.ts` and the daily queue already drew.
- The adaptive session planner (`scoreTopic`, `src/domain/adaptive-scoring.ts`)
  used the same count, so the session it built opened with "3 due
  retrievals" and "9 cards are due for review" on a topic never studied; it
  now counts owed reviews only.
- Today's plan (`useRevisionPlan`, `src/components/recovery-evidence.ts`)
  uses both. Re-walked on the rebuilt app, the same first visit now opens on
  a marked session in Mathematics · Algebra and functions, labelled
  "Provisional: you have no marked answers on this topic yet, so it was
  chosen from how much of the specification this topic covers."
  Cards still appear in their own review queue; nothing was deleted.
- Removed a design note that had leaked into the last onboarding step ("you
  will leave thinking that, not that you configured a dashboard").
- Tests: `tests/first-visit-recommendation.test.ts`, and a 360px Playwright
  check that a skip-path first visit is offered a marked session, not "cards
  due".

## Mark schemes can say "do not accept" — 2026-10-12 (twelfth pass)

**Sixteen wrong answers in the regression set still earned offline marks
because no general check can see them**: swapped Type I/II definitions keep
every word of both points, "antipodal cells" is a wrong structure rather than
an opposite word, and "Percentage uncertainty = measured value ÷ uncertainty"
keeps every word of the right formula. WJEC mark schemes handle these with
"do not accept" notes beside a point; the bank now can too.

- `QuestionPart.rejects` (optional, backward compatible): per-point
  `MarkSchemeReject` rules with phrases, an optional `except` list, an
  optional whole-answer `scope` (for orderings) and a learner-facing reason.
  Validated by `defineQuestion` and `contentQuestionPartSchema`.
- `src/domain/marking-reject.ts` applies them. A phrase must appear in one
  clause, in order ("…" skips up to six words; a word of four or more letters
  covers its longer forms). A negated phrase ("not osmosis", "rather than",
  "fail to reject") is a contrast and never vetoes. Rules only remove credit:
  the offline marker drops the point and says "the mark scheme does not
  accept “…” for this point" with the reason; on an AI mark the point is
  contested, so the mark is provisional.
- The AI marking prompt gets each rule as a "Do not accept" note under its
  point (bounded in egress, schema-checked server-side; the student answer
  stays in its untrusted fence). The semantic-cache and DLQ scheme hash
  include the rules only when a part has some, so other parts' cached marks
  are unaffected.
- Rules authored for the 15 recall probes behind the regression set's known
  gaps. Regression set: over-credited contradictions 18 answers (23 marks) →
  **2 (3 marks)**, both Physics items that have no rules yet. Held-out
  answers written for this pass (20 correct, 12 wrong, worded differently):
  no correct answer loses a mark to a rule; wrong answers over-credited 7 →
  0. No model answer in the bank trips a rule. Marks are hand-judged, not
  moderated.
- Not changed: proof predicates, review gates, verification status (every
  probe is still unverified), the general contradiction checks.

## Fewer wrong answers earn offline marks — 2026-10-11 (eleventh pass)

**Writing a plainly wrong answer for each of the 40 new recall probes showed
the offline marker still crediting 19 of them.** "H₀: ρ = 1 and H₁: ρ < 0"
scored 2/2 for "H₀: ρ = 0, H₁: ρ > 0"; "dm/dt = km, so m = Ae^(kt)" 2/2 for
exponential decay; "Al₂O₃ is basic only. P₄O₁₀ is basic" 2/2 for
"amphoteric … acidic".

- A digit that belongs to a name is no longer numeric evidence on its own.
  A scheme point whose only digits are subscripts or formula digits (H₀,
  Al₂O₃, H₃N⁺CH₂COO⁻, V₁) used to be credited by any shared digit in the
  answer; now that only counts when one of those names is in the answer
  (`pointStatesNumber`, `namedDigitsPresent` in `src/domain/marking.ts`).
  Powers (v², ½kx²) still count as stated numbers, because formula points
  in the bank rely on them.
- New contradiction checks in `src/domain/marking-contradiction.ts`, each
  only removing credit: an equation identical to the scheme's apart from
  its + and − signs ("dm/dt = km", "xₙ + f(xₙ)/f′(xₙ)"); a population
  parameter set to a different value ("ρ = 1" for "ρ = 0"; ρ, μ, σ, λ only,
  since unknowns such as x take several values in working); a different
  numeric ratio ("1 : 1" for "3 : 1"); a different whole-number count of the
  same thing ("38 ATP" for "2 ATP", never a unit); Greek letters inside
  relations, so "ρ < 0" is read as the flip of "ρ > 0"; and opposite pairs
  rational/irrational, full/partial, same/different and acidic/basic/
  amphoteric, plus shortens/lengthens. A different stated value now
  overrides the symbolic layer, which called "M : M+2 = 1 : 1" equivalent
  to "3 : 1" through a shared fragment.
- Regression set `tests/fixtures/marking-contradiction-set.ts` grows to 164
  answers (67 model, 19 paraphrased-correct, 78 contradictory). Before:
  24 contradictory answers over-credited (35 marks). After: 18 (23 marks),
  every one a documented `knownGap` (swapped definitions, wrong structures
  that are not opposites, quantifiers). No contradictory answer is
  under-credited and all 19 paraphrases keep full marks.
- Whole bank, every authored model answer submitted verbatim: no part loses
  a mark. See the PR for the paraphrase-proxy measurement and the three
  parts whose proxy credit came only from unrelated digits.
- Not changed: proof predicates, review gates, the anti-recitation cap, the
  Physics reversal guards and the structured-notation path (√2, ±, ≤).

## Every flagship topic has a recall question — 2026-10-11 (eleventh pass)

**A recall gap and an application gap looked the same in 40 topics.** Early
diagnostics probe recall first and escalate to application
(`diagnostic-intake.ts`). Before this pass 12 of 23 Maths, 14 of 25 Biology
and 14 of 23 Chemistry topics had no recall-level question, so those topics
could only be probed at application level.

- 40 new recall probes in `src/content/questions/wjec-recall-probes.ts`, one
  for every remaining topic (Maths 12, Biology 14, Chemistry 14), using the
  ninth-pass pattern: two-mark definitions or standard results mapped to one
  capability node and its spec point, with a visible model answer. Examples:
  Type I/II errors, Newton–Raphson, F ≤ μR, double fertilisation, Taq
  polymerase, ΔG = ΔH − TΔS, the silver nitrate halide test.
- Original practice content, not board questions: every item is
  `unverified`, has no reviewer and is not proof-eligible until two
  independent teachers approve it in the reviewer portal.
- Recall coverage is now 23/23, 25/25 and 23/23 topics (Physics was already
  19/19). Authoring backlog refreshed: "core if every approvable question
  were approved" moves from 12/87 to 16/87 (Maths), 10/114 to 11/114
  (Biology) and 14/108 to 17/108 (Chemistry); none of it is approved.
- Writing them exposed a marker weakness: hand-written wrong answers to 17
  of the 40 still earned marks offline (see the next entry).

## The offline marker stops crediting answers that contradict the scheme — 2026-10-11 (tenth pass)

**Short wrong answers were scoring full marks.** With no AI provider (or
offline), the rubric marker credits a scheme point when enough of its words
appear in the answer. Half of "Pulmonary vein" is "pulmonary", so
"Pulmonary artery, right atrium" scored 2/2; "b² + 4ac" passed for
"b² − 4ac", "< 0" for "> 0", "centre (−3, 2), radius 25" for "(3, −2), radius
5", and "both alleles are not expressed" for "both alleles are expressed".

- New pure module `src/domain/marking-contradiction.ts`. Per scheme point it
  checks for an opposite term next to the point's subject (artery/vein,
  left/right, atrium/ventricle, oxidised/reduced, anode/cathode,
  endo/exothermic, nucleophilic/electrophilic, donor/acceptor, α/β cells,
  insulin/glucagon and ~30 more groups), a negation of one of the point's
  own words, a flipped sign in an expression, a flipped inequality, a
  different coordinate or named value (radius, roots, gradient …) where the
  scheme's value appears nowhere, and a different chemical formula (NH₂⁻ for
  NH₃). It only fires when the scheme's own term or value is absent, so a
  contrast ("the vein, not the artery") is left alone. It only ever removes
  credit.
- `markPart` applies it as a veto after the existing polarity check; the
  authored-model-answer shortcut no longer passes an answer that contradicts
  a point (its term-order canonicalisation made "1 − 2cos²θ" look like
  "2cos²θ − 1"). The symbolic layer's "equivalent" stays decisive only for a
  point that is a bare expression: on prose points it extracted a fragment
  and called "b² + 4ac" equivalent to "Discriminant = b² − 4ac".
- Scope, chosen from false-positive measurements on every model answer in
  the bank: wording checks (opposite terms, negation) run on answers of up
  to 40 words, whole-answer only up to 15; Physics parts, which have their
  own reversal guards and long multi-claim answers, get the general veto
  only for answers of up to 15 words. A negation inside a conditional
  sentence ("If substrate runs out, the rate need not double") is a
  qualification, not a reversal, and the verbatim model answer always keeps
  the authored-answer shortcut.
- Evidence now says why: "Not awarded: your answer says “artery” where the
  mark scheme needs “vein”." A credited point whose answer hedges between the
  right term and its opposite ("the pulmonary vein or the pulmonary artery")
  is flagged `contested`, and the deterministic assessment then labels the
  whole mark provisional instead of presenting it as firm. The AI path's
  `answer-evidence` check fails softly on the same flag, so an AI mark that
  credits a contradicted point is shown as provisional, never as "checked".
- `pointCoverage` no longer misses a short scheme term because the answer's
  last word carries a full stop ("E(X) = np." scored 0 for "E(X) = np"). The
  anti-recitation cap still reads `tokenise` exactly as before, so it is not
  loosened.
- Regression set `tests/fixtures/marking-contradiction-set.ts`: 27 real bank
  questions, 74 answers (27 model, 9 paraphrased-correct, 38 contradictory)
  with hand-judged examiner marks (not human-moderated). Before: 30 of 38
  contradictory answers over-credited (35 marks), 8/9 paraphrases at full
  marks. After: 5 over-credited (7 marks), all documented known gaps; 9/9
  paraphrases at full marks; no contradictory answer under-credited. On
  every model answer in the bank the veto fires on 1 of 13,288 scheme points.
- Not changed: copied-mark-scheme detection (`textOverload`), the
  anti-recitation cap, proof predicates and review gates. The veto can only
  lower a rubric mark.

## Readiness explains "Proven" next to unrecovered marks — 2026-10-11 (tenth pass)

Both signals were right but scoped differently: "Proven"/"Secure" (and an
"improved on new questions" claim) describe a topic as a whole, while "N
marks lost and not yet recovered" counts specific questions not yet won back.
`buildProgressSummary` now reports `losing.inStrongTopics` and a one-line
`scopeNote` when they overlap, and each strong topic row carries its
`openMarks`. The Progress summary shows "N lost marks here still to win back"
beside the badge and the scope sentence under the lost-marks total. No stage,
proof rule or total changed.

## Missions stop promising proof the lost marks can never give — 2026-10-11 (ninth pass)

**"Awaiting proof" was a dead end.** A mission decided whether proof was
possible only from question supply. But proof of recovery also needs the
*loss itself* to be trusted evidence (`trustedAssessmentMistake`): a WJEC
paper-mode loss needs a verified past paper and human-reviewed marking
(`authenticPaperEvidence`), and any flagship loss needs a teacher-reviewed
source question and a reliable mark. When that failed, an unaided success on
a different reviewed question stayed "provisional" forever, yet the mission
still read "Awaiting proof" and offered the apply step again.

- `mark-recovery.ts`: each review-gated loss that fails the gate now carries a
  `proofBarrier` (`loss-unverified-paper`, `loss-unreviewed-question`,
  `loss-untrusted-mark`, `loss-unlinked`) with plain wording. It is computed
  only after `trustedAssessmentMistake` has already said no: no state, total
  or predicate changes.
- `buildMission`: when every loss in a mission is barred, proof is reported
  impossible whatever the supply (new evidence limit `loss-not-provable`,
  named first), the mission is never "awaiting proof", the apply step becomes
  "Answer unaided on a different question (practice)" (and runs on unreviewed
  unseen questions rather than emptying), and the delayed check becomes
  "Spaced practice checks", blocked with the reason. Today then routes to the
  existing spaced practice Revisit ("Check it held: …") with the barrier as
  the evidence limit, instead of blaming question supply.
- The same supply-only reasoning was fixed on the mission card (no more
  dead-end with no button: "Practise it (not proof)"), Today's "Evidence
  limit", Progress's improvement story ("on the way … waiting for that check"
  no longer counts barred marks), and the paper autopsy stage reason. A
  blocked mission with marks recovered in practice now reads "Improving", as
  each lost mark already did.
- `e2e/paper-recovery-journey.spec.ts` now asserts this honest state instead
  of a proof step it could never reach, and still fakes no reviewed paper.
- Test fixtures in `tests/revision-engine.test.ts` now include the marked
  attempts their losses link to; without them those losses could never have
  been proven under the existing gate.

**Recall-level probes where there were none.** Early diagnostics probe recall
first and escalate to application (`diagnostic-intake.ts`), but most WJEC
Maths, Biology and Chemistry topics had no recall-level question (by primary
topic: 18 of 23, 20 of 25 and 20 of 23), so a recall gap and an application
gap looked the same. `src/content/questions/wjec-recall-probes.ts` adds 18
original, spec-mapped recall questions (one or two AO1 marks each) on the six
highest reviewer-priority topics without one in each subject (Maths: algebra,
integration, trigonometry, coordinate geometry, distributions, kinematics;
Biology: nucleic acids, homeostasis, transport in animals, ecosystems, gas
exchange, inheritance; Chemistry: bonding, acids and bases, kinetics,
energetics, redox, hydrocarbons). All are `unverified` with no reviewer and
pass the review gates, so they are approvable, never trusted, until two
teachers approve them. Topics still without one: 12 of 23, 14 of 25, 14 of
23. Authoring backlog refreshed (`wjec:authoring:refresh`).

## Teachers can find, judge and finish the transfer pairs — 2026-10-11 (eighth pass)

**The questions that most need two teachers were invisible to them.** A
transfer question can only help prove improvement once it and its baseline
are each approved by two different reviewers. In the portal's
capability-first queue the 14 linked Physics transfer items sat at about
positions 1,371–1,384 of 1,643 "Ready for you" rows (the table renders 200)
and their baselines anywhere from 123 to 1,273, and the review screen asked a
teacher to tick "Genuine transfer" without showing the baseline.

- `/reviewer/pairs?subject=<slug>`: every linked (baseline, transfer) pair in
  a subject, baseline first, with pairs usable for proof, questions verified,
  approvals recorded (of 56 for Physics) and who still has to act on each
  question ("needs 1 more reviewer, not teacher-a"). Linked from the queue.
- Opened from the batch, Next/Skip stay in batch order and skip anything the
  reviewer already approved or that waits for an author edit
  (`nextInBatch`); the review screen shows the linked baseline (prompt, mark
  scheme, worked answer) beside a transfer question, and the transfer items
  built on a baseline beside the baseline.
- The queue table now says when it shows only the first 200 rows.
- `src/lib/reviewer/batches.ts` is ordering and context only: states come from
  `reviewStateOf`; no rule, gate or trust predicate changes.

**Smaller fixes.** Touch targets on Today at 360px: "Skip, just start
revising", "Choose how to study", "Change subjects", "View my plan", "Set up
my plan", "View full roadmap" and "Continue roadmap" are now at least 44px
tall (`min-h-11`; `e2e/narrow-360.spec.ts` passes), and the review screen
no longer tells a teacher that approving one half of a transfer pair "unlocks
nothing new": it says the pair counts only once the other half is verified
too. E2E specs updated to the current Today lead ("Do this now"), the Tools
menu's "Review <count>" label, a settings toggle that waits for hydration, and
proof journeys re-based on fixture-reviewed WJEC Biology content (approvals
written only inside the test's own browser profile), the quick check's
"Next question" step (a marked answer stays on screen until the student
continues), and the proof stage's "Start proof check" CTA.

**Known: a paper's lost marks cannot reach delayed proof without an attested
past paper.** `e2e/paper-recovery-journey.spec.ts` now runs through repair and
the unaided step on fixture-reviewed content, then stops where the trust rule
says it must: WJEC paper-mode mistakes count only through
`authenticPaperEvidence` (verified past-paper provenance plus a human-reviewed
marking attestation). The mission still labels that state "Awaiting proof" and
offers the apply step again; that wording gap is recorded, not fixed here.

**Onboarding offline sent the student back to step 1.** `finish()` called
`onDone()` (which writes the "onboarded" marker) without waiting, then
`router.push('/diagnostic?…')`. Online that is a client-side transition and
the write finished anyway; offline the RSC fetch fails, Next falls back to a
full browser navigation and the in-flight write was lost, so the reloaded app
showed "Step 1 of 5 · Board" again. `finish()` now awaits the marker before
navigating (`AppShell` passes `completeOnboarding` itself). Found by
`e2e/offline.spec.ts` "offline banner appears when offline", which reproduced
it deterministically and now passes.

**A teacher following the sign-in link landed on the sign-in form again.**
The gate is server-rendered before the browser finishes the magic-link
exchange, and the link always returned to `/reviewer`. `ReviewerSignIn` now
re-renders the server page once a session exists (the server still checks the
grant), and the link returns to the portal page that was opened
(`reviewerReturnPath`, portal paths only), so a shared batch link survives
sign-in. Needs `https://<site>/reviewer/**` in Supabase's redirect allow-list.

**Granting a teacher took the Supabase dashboard plus hand-written SQL.**
`npm run wjec:reviewer:grant` (maintainer, service role in their own shell)
finds or invites the auth account and calls `grant_reviewer_role` /
`revoke_reviewer_role`, after validating the `reviewer_roles` constraints,
refusing a label that reuses the email and the obvious self-grant.
`npm run wjec:review:pairs` shows the maintainer, who holds no reviewer
grant, which question needs which reviewer (committed log, plus verified
portal events when the service role is set). No migration.

## Full diagnostic no longer dead-ends without recall questions — 2026-10-11 (seventh pass)

**The full diagnostic could finish before asking anything.** It opened each
topic only with a trusted recall-level question. While only a handful of
questions are teacher-reviewed, none of them may be recall-level (the e2e
fixture's 24 trusted WJEC Maths questions are all application or harder), so
the student chose "Full", saw "No diagnostic answers yet, so nothing can be
said." and had nowhere to go.

- `nextProbe` falls back to the lowest-demand trusted item for a topic when
  the wanted depth has none (`fallbackDepths`): an opening or recall check
  widens upwards; any other want steps down, but never to a depth the topic
  has already answered correctly. The probe's reason says plainly that no
  reviewed recall question exists yet. The record keeps the item's real depth,
  and a miss is no longer described as "Recall is fine" when recall was never
  tested. Untrusted items are still never used.
- `diagnosticStartBlocker` names why a diagnostic cannot ask its first
  question (`no-reviewed`, `all-seen`, `all-known`); the page explains it and
  routes to Today or practice instead of showing an empty report.
- No trust gate, proof predicate or review rule changes.
  `tests/adaptive-diagnostic.test.ts` (6 new cases),
  `tests/full-diagnostic-trusted-start.test.ts` (the 24-trusted Maths fixture).

**Five circular motion/SHM transfer items were only rearrangements.** sp-01,
sp-03, sp-04, sp-05 and sp-06 in `physics-transfer-linked.ts` passed the
Physics novelty check only as inverse problems on their baseline's own
relations (`rearrangementOnly`). Each now continues into a physical relation
its baseline never uses, as one worked chain: sp-01 carries ω and r into the
centripetal force on a stone in the tread (F = mω²r); sp-03 uses the largest
logged acceleration for the amplitude and maximum speed (a_max = ω²A,
v_max = ωA); sp-04 uses the glider's mass for k = mω² and the oscillation
energy (½mv_max², checked as ½kA²); sp-05 finds the loaded chair's maximum
speed by energy conservation (checked against ωA); sp-06 predicts the period
from the k it found (T = 2π√(m/k)). Every new number is recomputed in
`tests/physics-transfer-linked.test.ts`, which now also asserts that none of
the fourteen linked items is `rearrangementOnly`. All stay `generated`,
`unverified`, reviewer null. Physics stays 14/108 (same statements).

**Submitting offline could silently do nothing.** The AI client is a separate
chunk loaded on first use. If a student's first marked answer of the session
happened offline, the import rejected, the submit promise rejected with no
handler, and the button came back as if never pressed.
`src/lib/optional-ai.ts` now marks against the mark scheme on this device
when the chunk cannot load (`aiMarkerUnavailableMark` in
`src/lib/offline-mark.ts`, the same deterministic marker and labelling as the
existing rubric fallback, which now shares its code; nothing is sent, nothing
queued). Any other submit failure now shows "That answer was not marked or
saved. It is still here, so you can submit it again." (`role="alert"`)
instead of nothing. `tests/offline-marking-fallback.test.ts`.

**Browser checks brought up to date.** `e2e/marked-feedback-visible.spec.ts`
now rates due retrieval cards and writes the explain-the-gap recall before
revealing, so it reaches the marked step; `e2e/wjec-trusted-journey.spec.ts`
asserts Today's current "Do this now" card and that its cold-start step names
the reviewed questions it rests on. Every trust assertion is unchanged.

## Spaced revisits for the returning student; Physics-aware novelty; full-diagnostic feedback — 2026-10-11 (sixth pass)

**A returning flagship student got the same Today action for ever.** Every
flagship question is still unreviewed, so a lost mark recovered on another
question stays `provisional` (`unverifiedOnly`) and its mission is blocked on
proof supply. The engine answered that by sending the student straight back
to supported practice on the topic they had just fixed ("Recover 3 marks …"),
an hour later, the next day and a fortnight later. Nothing was spaced, the
Revisit step of the loop never happened, and repeating the practice could
never change the state.

- `mark-recovery` now derives a practice revisit schedule for those items
  (`practiceRevisit`, `practiceRevisitFor`): first check 3 days after the
  first unaided success on a different question; each unaided check on yet
  another question that holds doubles the gap (capped at 30 days); a check
  that loses marks stops the schedule, because that loss opens its own repair.
  Hinted attempts, early attempts and repeats of the same question never count.
- The engine waits ("Waiting for the delay to pass: … from <date>", shown on
  Today under the next step) and then offers **"Check it held: <topic>"**,
  labelled practice, not proof, ranked below open losses of the same stake.
- No proof state, total, predicate or trust gate changes; reviewed content is
  unaffected. `tests/practice-revisit.test.ts` (9 cases).

**Physics transfer novelty compares physics.** The generic comparison reads
reasoning from Maths/Biology/Chemistry vocabulary, so on Physics it matched
chance words ("enzyme-mechanism" on an SHM energy answer, "stoichiometric" on
a rotor ride). For WJEC A-level Physics only, the subject audit now uses
`comparePhysicsTransfer` (`src/domain/physics-transfer-novelty.ts`): the
physical relations each worked solution uses (bound to the step that shows
them), the unknowns each prompt's instruction clauses ask for, and a context
change. It fails closed when it recognises no relation or unknown, and
rejects number swaps and renamed copies that solve the same relations for
the same unknowns. Other subjects keep the graph comparison unchanged.

- All 13 existing linked Physics transfers pass; 5 of them only as inverse
  problems on the baseline's own relations (`rearrangementOnly`: circular
  motion/SHM sp-01, sp-03, sp-04, sp-05, sp-06), reported as weaker transfer.
- The electric circuits sp-04 draft withheld in the fifth pass (fixed 40 W
  from a battery with internal resistance; a quadratic, chosen on efficiency)
  is authored in full and passes: Physics authored ceiling 13/108 → 14/108,
  all unreviewed and `source: "generated"`.

**The full diagnostic shows the mark, and asks confidence first.** It used to
unmount the marked result and ask "How sure were you of that answer?" in its
place. Confidence is now captured with the submit, before the reveal
(`QuestionRunner` `onConfidence`: "Not sure · submit" / "Confident · submit"),
so each calibration record is a judgement of the answer rather than a
reaction to the mark; the marked result stays mounted until "Continue".
`tests/full-diagnostic-feedback.test.ts`.

**Browser check for held feedback.** `e2e/marked-feedback-visible.spec.ts`
drives the adaptive session and the full diagnostic and asserts the result is
still visible after the replan, until Continue. The fixture-review helper the
trusted journey used is shared as `e2e/review-fixture.ts`. `completeOnboarding`
now walks the five-step onboarding: it re-clicks the board until it reports
`aria-pressed` (the dialog can paint before hydration, which left the run on
"Step 1 of 5 · Board"), steps through the quick-check and first-step phases,
and returns to Today after "Start my quick check" redirects to `/diagnostic`.
**Not yet green locally:** with that fix all three specs get past onboarding,
then fail on spec drift — the adaptive-session walker does not rate retrieval
cards; the trusted journey still expects the old "Your highest-value session"
heading; and the fixture's trusted WJEC Maths items contain no recall-depth
question, so the full diagnostic (which opens each topic with a recall probe)
finishes with no questions.

## Marked answers stay on screen; Physics baseline integrity; two more Physics transfer items — 2026-10-10 (fifth pass)

**A student never saw feedback in the two main flows.** `useQuestionExecution`
calls `onFinished` the moment marking completes. The quick diagnostic (a new
student's first marked questions) advanced to the next probe in that same
render, and the adaptive session (Today's "Start session") recorded the step
and replanned, swapping the step panel out. Either way the marked result —
the mark, the points missed, the model answer, "How to fix it" — unmounted
before it could be read. README promised "lost marks appear immediately".

- `QuickDiagnostic` holds the marked attempt until the student taps
  "Next question" / "See what I found" (sticky above the phone nav, mark
  announced via `role="status"`).
- The adaptive session holds a marked step (`heldStep`) on screen until
  "Continue"; the record and the replan still happen at once, the completion
  screen waits, and a retest that resolves its mistake no longer remounts the
  question.
- Tests: `tests/quick-diagnostic-feedback.test.ts`,
  `tests/adaptive-session-feedback.test.ts` (source-level; there is no React
  test renderer in the repo). The WJEC trusted-journey e2e now asserts the
  mark is visible before continuing; it was not executed here (no Playwright
  browsers in the sandbox).

**Physics baseline integrity.** `validateBaselineIntegrity` rejected 9 of 11
Physics transfer baselines because its step families only knew
Maths/Biology/Chemistry vocabulary. For Physics only it now also accepts
`physicsWorkingNodes`: a supplied quantity with a unit, a substitution into a
relation (a number in standard form alone does not count) and a result with
its unit, each bound to a real span. `deriveVerifiedGraph` and every novelty
comparison are unchanged; other subjects' verdicts are unchanged (pinned by
test). Physics transfer parts with an explicit baseline link now go through
the transfer block of `auditFlagshipSubject`; all pass. The spring-period
baseline's model answer now shows its working.

**Reference-tier learning actions are practice-only.** `selectLearningAction`
labelled any item passing the permissive `trustedAssessmentContent` as
`trusted-assessment`; the label now requires `learnerEvidenceTrusted`, and
reference items (still available, including transfer/retention practice) are
`practice-only`.

**Two more linked Physics transfer items** (electric circuits sp-02: divider
worked backwards plus meter loading; electromagnetic induction sp-01: field
from search-coil charge). Physics authored ceiling 11/108 → 13/108, all
unreviewed. A drafted circuits sp-04 item was withheld: the novelty heuristic
rated it not novel because Physics derived graphs are nearly empty.

## Reference-tier mastery says "practice"; nine more linked Physics transfer items — 2026-10-10 (fourth pass)

**A reference-tier topic could still show "Proven".** `masteryStage`
(Progress → "What am I strong at?" and the topic counts under it) judged
evidence with `trustedAssessmentAttempt`, which is permissive for subjects
with no review gate. A correct, unaided, delayed answer on an unreviewed
reference question therefore produced a green **Proven** pill, the claim
#40 removed from the proof ledger but which survived in this layer.

- Reference topics now top out at Secure, labelled **"Secure in practice"**
  (`stageLabel`), with a next step that says why the topic cannot be proven
  there; the topic-count line notes how many "secure" topics rest on
  reference practice only (`practiceOnlySecure`).
- The specification map (`/readiness/spec`) carries `referenceTier`: the
  eyebrow reads "Practice layer", the reference disclaimer is shown, and
  "Secure" / "Secure but stale" become "Secure in practice" (`specStatusLabel`).
- Paper readiness flags `referenceTier`: "secure in practice", "done well on
  unfamiliar practice questions (practice, not proof)", "Next step" instead of
  "Next proof", and "Practise it on an unfamiliar-context question" instead
  of "Prove it…".
- Flagship behaviour and every proof predicate are unchanged.
  `tests/reference-tier-mastery-wording.test.ts` (7 cases, all fail on the
  previous code). `mastery-stage` and `progress-summary` fixtures use a
  non-flagship id, so their "proven"/"Secure" expectations moved to a reviewed
  flagship fixture or to the practice label.

**Nine more Physics transfer items with a real baseline.** Capacitance
sp-01..03 and circular motion/SHM sp-01..06, the statements
`wjec:authoring:plan -- physics` ranked next, in
`src/content/questions/physics-transfer-linked.ts`. Each links to an existing
application/calculation part of the same capability and passes the
structural-novelty comparison on independently derived graphs (the stricter
check that withheld the sp-02 draft last pass); tests recompute every worked
number. `source: "generated"`, `verification: "unverified"`, no reviewer.
Physics authored ceiling 2/108 → 11/108. The deeper `validateBaselineIntegrity`
check still rejects 9 of the 11 baselines (the verified-graph derivation finds
no evidence/conclusion nodes in most Physics model answers); it is not applied
to Physics and was not changed.

## Practice estimates say so; first linked Physics transfer items; honest AI re-mark notice — 2026-10-10 (third pass)

**Reference-tier subjects no longer read as exam-ready or as an exam
prediction.** Their questions pass the permissive `trustedAssessmentContent`
(no review gate), which is right for practice but was flowing into claims:

- `buildExamReadiness` could mark a reference subject **Ready** (and
  `readinessStopFor` would then cut its practice short). It now caps them at
  `nearly-ready` and sets `referenceTier`; the readiness card says why.
- `outlookRows` could give a reference subject a non-provisional band, so
  Today said "Estimate: you're most likely to score 60–80% in …" with no
  qualifier. Reference rows are now always provisional and flagged
  `referenceTier`; Today, the Progress trajectory heading and the knowledge
  map's exam node call it a **practice estimate, not an exam prediction**.
- `predictGrade` names the weakness in `uncertaintySources` for reference
  subjects (shown under "What makes this estimate uncertain?").
- `isProofCapable` used the permissive predicate; it now uses
  `learnerEvidenceTrusted`, matching `provenanceTier`.
- Left as practice-tier on purpose (labelled already, no proof/readiness
  claim): supply, mock generation, diagnostics, knowledge-graph
  covered/shaky statuses, calculation/response-time calibration.
- Flagship behaviour is unchanged. `tests/reference-tier-claims.test.ts`
  (6 of 7 cases fail on the previous code).

**First Physics transfer items with a real baseline.** Two new transfer
questions for the top-ranked authoring briefs (alternating currents sp-01,
rms from a logged peak voltage and metered energy; sp-03, minimum
transmission voltage and turns ratio from a loss limit), each linked to an
existing application/calculation part of the same capability with recomputed
setup fingerprints. `source: "generated"`, `verification: "unverified"`, no
reviewer. Physics authored ceiling 0/108 → 2/108. A drafted sp-02 item was
withheld because the structural-novelty comparison (not yet applied to
Physics) rated it too close to its baseline. No gate was relaxed and the
234 unlinked items were not touched.

**AI marking failure is explained.** When the AI marker fails and the attempt
is genuinely queued for a re-mark (consent given, cloud tried), the marked
result now says so and that the mark may update; `enqueueDeadMark` resolves
`true` only when the item was written.

## "Proven" means the same thing everywhere — 2026-10-10 (second pass)

**Four places could tell a student something was proven, or provable, when
the proof rules say it was not.** The proof ledger already required
`learnerEvidenceTrusted` (flagship + human review); the layers around it did
not.

- **Reference-tier proof steps.** `mission-session` (apply / transfer /
  delayed-proof picks) and `unseenSupplyByTopic` used the permissive
  `trustedAssessmentContent`, so a reference-tier subject could be served
  "Delayed check — this is what proves the marks are back" from unreviewed
  outline content. Both now use `learnerEvidenceTrusted`. The
  `revision-engine.test.ts` fixtures moved onto the four flagship ids with a
  reviewed bank (same intent) — the blocker recorded by the last two passes.
- **Reference-tier "Proven" marks.** `mark-recovery` reached `proven` on the
  same permissive predicate, feeding "Proven on trusted unseen" (MarksLedger)
  and "Proven improvement" (ExamCommandCentre). The answering question must
  now clear `learnerEvidenceTrusted` (or the separately verified official-paper
  tier); reference-tier marks stay provisional and say why. Proof-lifecycle
  test fixtures use new reviewed-flagship helpers in `tests/helpers-recovery.ts`.
- **"Proof check · passed" after any full-marks answer.** The marked result
  showed "<topic id> is now proven on a new question" for any unaided full
  marks on permissively-trusted content — first answers, no delay, no earlier
  loss. It now shows only when `marksProvenByAttempt` says this attempt was the
  delayed proof of an earlier loss, and uses the topic title.
- **Authored ceiling.** `wjec:authoring:*` counted gate-blocked questions as
  if they could be approved. None of the 234 Physics questions labelled
  "transfer" has a baseline link, so the reviewer portal refuses all of them,
  yet they filled every Physics statement's transfer slot: the backlog said
  108/108. Counting only `approvableByReview` questions it is 0/108 (Maths
  9→8, Biology 12→9, Chemistry 13→12 statements). The backlog
  (`part-level-depth-v2-approvable`) pins gate-blocked counts per subject, and
  `--check` names any rise in a blocking gate. No links were invented and no
  content was relabelled: choosing a baseline is an authoring judgement, and
  relabelling 234 items would rewrite authored design to make a number move.

**Today no longer goes blank while unseen questions remain.** The flaky
property `never headlines an action it cannot perform` (seed 1002749685) was a
real gap: a learner who had started every topic, lost no marks and had
nothing due got an empty Today and a note blaming review supply, with unseen
questions still in the bank. `rankRevisionActions` now falls back to "Keep
practising <topic>" when nothing else ranks and there is no adaptive plan; it
skips topics with unproven losses so practice never spends the questions a
delayed check needs, and it claims no proof.

Nothing loosened: no gate, threshold, review rule or proof predicate was
relaxed; every change above tightens a claim to match the existing rules.

## Reviewer minutes go where students gain most — 2026-10-10

**The biggest bottleneck is human review (0 reviewed flagship questions), and
the portal was spending it in alphabetical order.** "Ready for you" sorted by
question id, so a teacher's first reviews went to whatever id sorted first —
often a reskin of a question already queued, or one of the 234 Physics
questions that fail a blocking content gate. The domain already had a
capability-first plan (`buildReviewPriorities`), but only the CLI used it.

- **Queue and Next/Skip are capability-first.** `src/lib/reviewer/priority.ts`
  runs the plan against the verified combined chain, with trust read exactly
  as a student device reads it (effective ledger →
  `applyHumanVerificationLedger`). `buildReviewQueue` takes the index and
  orders ranked reviews first, then no-gain reviews, then gate-blocked ones.
  Without an index the old order is unchanged. Memoised per subject on the
  chain tail: ~1.2 s cold for Physics, ~0 warm, recomputed after any decision.
- **Reviewers see why.** Each row has a "Why review it" column in the
  domain's own words; the review screen has a "Why this question" note; the
  subject panel shows topics where proof can begin, quick-check readiness, the
  fastest route (approvals and estimated minutes) to the next provable topic,
  and gate-blocked counts by reason. On today's bank that route is 4 approvals
  (two questions × two reviewers) in every flagship.
- **What the plan shows about the bank** (computed, not changed): of 1,629
  Physics questions only 57 reviews are needed to reach every unlock the plan
  values; 234 are gate-blocked, all "labelled transfer but has no baseline
  link". Maths/Biology/Chemistry: 62/64/61 ranked reviews, 8/11/12 blocked.
- **Diagnostic never dead-ends.** With no reviewed questions, "Full" on
  `/diagnostic` said Revise would not run and offered nothing else; the empty
  quick check said "Practice is still available" without a link. Both now
  offer the labelled practice-tier quick check and/or practice for that
  subject. The header no longer says every answer "counts as unaided
  evidence": only answers on teacher-reviewed questions do.

Nothing about trust, proof predicates, review rules or gates changed; this is
ordering and copy. Not attempted again: the supply-layer consistency for
reference subjects (`mission-session` still uses `trustedAssessmentContent`
for `verifiedOnly`); switching it to `learnerEvidenceTrusted` fails
`revision-engine.test.ts > builds a delayed check…` because the fixtures use a
non-flagship subject id, exactly as the earlier attempt recorded.

## Reviewer checks now have evidence on screen — 2026-10-10

**A reviewer could not verify two of the six approvals they were attesting
to.** The review decision requires six checks, including "Worked answer
right" and "Skills mapped right" (`capabilityMapping`). The review screen
showed the mark scheme and spec refs, but the worked answer was collapsed
and the skill mapping — `capabilityIds`, the `learningClaims` behind each
mark, and the `aos` — was never surfaced anywhere. Two of the six
attestations that turn authored content into student-trusted evidence were
therefore signed off against nothing visible: a rubber stamp on the one
promise the product rests on.

`buildReviewScreen` now carries the capability evidence per part (explicit
`capabilityIds`, `learningClaims`, AO codes) and the review page renders it
as a "Skills & capability mapping" block beside the mark scheme; the worked
answer is open by default rather than hidden behind a toggle. Nothing about
the approval *rules* changed — this only makes the existing attestations
verifiable.

- `src/lib/reviewer/view.ts` — `parts` gains `capabilityIds` / `learningClaims` / `aoCodes`.
- `src/app/(reviewer)/reviewer/review/[questionId]/page.tsx` — renders the block; worked answer `open` by default.
- `tests/reviewer-runtime-ledger.test.ts` — behavioural: the screen surfaces (and defaults empty for) the skill-mapping evidence.
- `tests/reviewer-portal-ui.test.ts` — pins that the capability-mapping block and open worked answer are on the page.

Measured and deliberately not wired this pass: the capability-priority
engine (`buildReviewPriorities`, which ranks questions by capability
unlocked so reviewers unblock the most valuable first) is correct but costs
~6.5s on the physics bank — far too slow for a per-request reviewer render,
and its ranking is only reachable via CLI today. Wiring it safely needs a
precompute/cache layer rather than a live call; recorded as the next
reviewer-throughput priority.

## Onboarding honours the quick-check commitment — 2026-10-10

**The final onboarding step now starts the check it promises.** The last
phase's primary button read "Start my quick check" and the copy promised
"Revise will start with a quick check", but `finish()` only marked
onboarding done and dropped the learner on Today — where, for a flagship
subject with no human-reviewed questions yet, `planColdStart` returns null
and the check is not even the lead. The commitment was silently unfulfilled,
leaving the learner to hunt for `/diagnostic` through the Practice nav.

`finish()` now routes straight to `/diagnostic?subject=<first subject>`,
which auto-starts the check for the chosen subject (and, until review lands,
falls back to the labelled "practice, not proof" tier — already built and
honest). A learner who chose to **skip** still lands on Today, whose copy
("a first step waiting on Today") already promised exactly that.

- `src/components/Onboarding.tsx`: `useRouter`; `finish()` navigates to the
  diagnostic only when `diagnosticChoice === "quick"`.
- `tests/onboarding-first-screen.test.ts`: pins that the navigation exists,
  targets `/diagnostic?subject=`, and is gated on the quick choice.

## Proof no longer overclaims on reference material — 2026-10-10

**A trust inversion, found by audit and fixed.** `trustedAssessmentContent`
is deliberately permissive for subjects with no review gate: authoring,
supply and curriculum paths rely on that. But it was also the gate for
*learner evidence*, and every reference-tier subject (a cloned outline the
UI labels "Reference · not spec-checked" and says "cannot prove
improvement") passes it unchecked. So a correct, unaided, delayed answer
on an **unreviewed reference question** produced a learner-visible
**"Proven"** — the one claim this product must never make without a human
in the loop. Worse, it was an inversion: the four WJEC flagships, which
*do* have a review gate, could never prove (0 reviewed questions), while
unreviewed reference content could.

**The fix tightens, and loosens nothing.** Proof now requires flagship
**and** the human review contract, via a new `learnerEvidenceTrusted`
predicate in `src/domain/content-trust.ts`. `buildProofLedger` filters
its evidence through it, so a topic reaches `proven-gain` only on
reviewed flagship questions. `trustedAssessmentContent` itself is
unchanged — the authoring, supply and curriculum paths keep their
existing, tested behaviour. A reference subject still practises exactly
as before; it simply can no longer claim proof. `tests/proof-of-improvement.test.ts`
now models genuinely reviewed flagship content (full six-check
attestation whose fingerprint matches), and gains a regression test
asserting reference-tier material never proves, however well it is
answered.

**Known remaining inconsistency, recorded rather than hidden.** The
*supply* layer (`unseenSupplyByTopic` in `src/domain/supply.ts`,
`topicSupply` in `src/domain/marks-value.ts`) still counts reference
questions as "provable", because the adaptive-planner test suite
(`revision-engine`, `cold-start`, `product-journey`, `today-focus`) is
built on non-flagship synthetic subject ids and would need its fixtures
rebased onto reviewed flagship content — a separate, larger change. In
the shipped product this is benign for the four flagships (gated but
unverified → `provable=0` → proof missions correctly blocked), but a
reference-tier preview subject can still see an unblocked "Delayed
check". Closing it is the next priority.

## The repair path follows the failure mode — 2026-10-10

**Today's mark result prescribes, not just links.** Losing marks now renders
`InterventionPrescriptionPanel`: the unified learner model decides which
capability is actually missing on that topic and prescribes the ordered repair
path that follows. A learner who remembers the definition but loses the
application marks reads "You remember it — now make it score", then quick
recall → understand → worked example → guided try → unaided exam question,
each step labelled "practice, not proof" or "counts as evidence". A recall gap
gets retrieval and explanation instead; a repeated misconception is confronted
before new questions. The engine, the copy and the ordering all come from the
existing `learner-intelligence` + `intervention-engine` domain modules, which
were previously only reachable from the Library topic sheet.

**Two defects found and fixed by running verification.** This pass ran the
static checks and the suite, which had not been executed since the merge:

1. `src/components/AppShell.tsx` carried a stray `];` left over from the
   merge-conflict resolution — a syntax error that broke every build. Fixed.
2. `src/components/PdfPageImage.tsx` used a pdfjs API this version does not
   expose (`PDFDocumentProxy.destroy`, a `render` call missing `canvas`).
   Fixed against the installed types.

**Tests repaired rather than deleted.** Five failures were environmental or
stale, and each is now honest:

- Source-string tests compared multi-line text with `\n` while git checks
  files out with CRLF on Windows (`core.autocrlf=true`). `schema()` and the
  CSS reader now normalise line endings; the assertions are unchanged.
- `tests/ai-structured-output.test.ts` predated the AI consent gate: the
  request never left the browser, so the malformed-response branch could not
  run. It now seeds an explicit opt-in first.
- `tests/onboarding-first-screen.test.ts` pinned the old three-phase
  onboarding to the five-phase funnel that shipped (adding that the
  diagnostic is labelled practice-not-proof).
- `tests/a11y.test.ts` imported `AppShell` into a node test to assert it was
  a function, which pulled the whole app graph in and timed out; it now
  asserts the export in source, which is what actually pins the contract.
- `tests/marking-prompt-injection.test.ts` imported the server-only
  `@/ai/tasks`. It now asserts tariff clamping through the client-safe
  `assessMarkConfidence` instead.
- `tests/security.test.ts` gained an `insert-only` RLS expectation, so
  `product_events` and `marking_disputes` are covered by the schema contract
  (write-only for the learner, readable by nobody but the service role).

**An honesty defect in the previous pass, fixed.** A full-marks answer on an
unreviewed practice question was rendering the "Proven" proof banner. It now
renders "Full marks — practice, not proof" unless the answer can actually count
as evidence: trusted content, answered unaided, outside recall mode. The same
gate protects the ledger: with zero human-reviewed flagship questions, nothing
in the flagships can claim proof.

Also fixed in this pass: the root layout metadata had lost the "four subjects
are authored to their specification; everything else is labelled reference
material" honesty clause (restored, keeping the Physics-first framing), a
setState-in-effect lint error in the practice draft store, impure `Date.now()`
calls inside `useMemo`, and missing memo dependencies.

### Verification actually run in this pass

| Check | Result |
|---|---|
| `lint:check` | passes (0 errors, 0 warnings) |
| `type-check` / `type-check:strict` | pass |
| `docs:integrity` | OK — 44 files, 29 routes, 61 scripts |
| `validate-curriculum`, `curriculum:freshness`, `content:check` | pass |
| `wjec:authoring:check`, `wjec:trust:check`, `wjec:supply:check` | pass |
| `wjec:review:gates` | OK — 0 verified, 0 checked, 0 needing re-review |
| `vitest run` (full suite) | **315/331 files, 2899/2900 tests**. The remaining failure is a wall-clock performance assertion (`marks adversarial cases at interactive speed`, 507ms against a 400ms budget) on a loaded machine — one of the two flake classes AGENTS.md already records as pre-existing, and unrelated to any change here. It is deliberately not loosened. |
| `build` | passes; 29 routes (10 dynamic, 19 static) |
| `perf:budget` | passes — 552,708 B raw / 169,817 B gzip initial route; pdfjs, Transformers.js, WebLLM, onnxruntime and katex are all optional chunks outside the initial route |

The suite count went from **186 failed / 144 passed** files to **1 failed / 315
passed**, largely because two of those 186 were real defects and the rest were
worker-RPC timeouts that disappeared once the build was not broken and the
longest-running file stopped importing the entire app graph into node.

Not verified here: `e2e` (Playwright), staging/Postgres suites, and any
real-learner outcome. Those remain external evidence needs.

## Honest diagnosis, versioned marks, fitter plans, visible supply gaps — 2026-10-09

**Uncertain diagnoses read as uncertain.** The post-marking error diagnosis now
drives the next action only when `isActionable()` holds (gated, confident,
known category). A low-confidence read keeps the generic repair action and is
shown as "Possible cause, not certain" in both the action reason and the
"What this taught us" panel — a local 0.5–0.66 heuristic can no longer present
a guess as a finding.

**Every mark carries its provenance.** Persisted attempts record
`markProvenance` (grading tier, provider/model, `MARK_POLICY_VERSION`, and a
hash of the exact mark scheme graded against), re-stamped when the DLQ
upgrades a fallback grade to an AI grade. The semantic cache reuses a grade
only under an identical scheme hash and policy version — an edited scheme or
policy regrades, and pre-versioning entries never hit. This is what lets a
future human-marked comparison join on exact versions instead of assuming them.

**Today fits the session length.** `rankRevisionActions` accepts the
learner's `availableMinutes`: steps that do not fit defer with their reason
and the best fitting step leads, while at least one action always survives.
Ranking is otherwise unchanged.

**Supply gaps name the missing capability.** The supply audit reports
data-analysis and delayed-proof needs alongside distinct/transfer gaps, and
the Proof panel lists per-topic needs ("What each topic still needs") with a
practice alternative — reskins still never read as supply, and editorial
metrics stay out of the learner view.

**Practice keeps drafts and repair context.** Unsubmitted practice answers
persist per account on the device across refreshes (never synced, dropped on
submit), and re-attempted questions feed the session closure's repair rule.

**Practice keeps drafts and repair context.** Unsubmitted practice answers
persist per account on the device across refreshes (never synced, dropped on
submit), and re-attempted questions feed the session closure's repair rule.

## Teachers review in the browser — 2026-10-07

**Reviewer portal.** A `(reviewer)` route group at `/reviewer` replaces the CLI and
HTML pack as the way teachers review flagship questions: a server-rendered queue per
subject, one dense screen per question (stem, each part beside its mark scheme and
worked answer, specification points, provenance, gate and reskin warnings, history,
fingerprint) and keyboard decisions (`1`–`6` checks, `A` approve, `R` request
changes, `J` skip). Access comes only from `public.reviewer_roles`, granted by the
service role; RLS and a definer `is_active_reviewer()` enforce it in the database as
well as on every page and route.

**Same audit log, at runtime.** Decisions are built by `appendReviewDecisions` and
stored in `public.review_audit_events` as the continuation of the committed hash
chain, verified end to end with `auditLogIssues` on every read. The table is
insert-only (update/delete rejected for every role) and the insert trigger refuses
forks and decisions recorded under someone else's grant. `/api/review-ledger`
serves the effective ledger; student devices cache it and apply it with
`applyHumanVerificationLedger`, so a question two teachers verify joins the
provable pool without a rebuild. `npm run wjec:review:pull` brings runtime events
back into the committed log for `wjec:review:promote` and `wjec:review:gates`.

**One request per mock paper.** The outbox drains upserts through
`sync_push_batch`, one transaction for up to 200 rows across all entities, with the
same owner checks, deterministic wire ids, causal order and outbox durability, and
`sync_writes` keys committed in the same transaction. Older servers fall back to
per-table upserts.

**CLI review tools are developer-only.** The npm scripts stay for seeding and CI;
user-facing docs and the trusted-coverage page now point to the portal.

## One product loop: what to do, why, what changed, what Revise now knows — 2026-10-07

**Today leads with the highest-value session.** Both Today heroes open with "Your
highest-value session", the greeting carries the nearest exam in days (never an
invented number), and the adaptive hero names how Revise will run the session and
what happens after it. Manual study is one tap away as "Choose how to study".

**The engine chooses the method.** `src/domain/study-pathway.ts` names the sequence
the adaptive planner already chose (for example "Fix the mistake → Exam-style question
on your own → Check again in a few days"). The session intro shows it instead of a
"ladder" preview; the `/study` route is now "Choose how to study" and leads with the
recommended session. No mode was removed.

**Every session ends with "What changed".** `src/domain/what-changed.ts` builds
Before / This session / Next proof and the problem → intervention → straight after →
new context → after a delay → outcome chain from the run's own step records and the
proof ledger. Same-session success is never called proof; only the ledger can say
"proven". The old debrief list stays one tap away, so there is one summary, not two.

**One learner model, one owner per metric.** `src/domain/learner-model.ts` projects
recall, application, technique, mistakes, retention, transfer, confidence,
intervention history and outcomes from their existing owners;
`docs/learner-model.md` and `LEARNER_MODEL_OWNERS` record who owns what.

**Progress is an Exam Command Centre.** One card per subject: exam date, risk (from
readiness), the outlook band or an honest "no number yet", where the evidence points,
what is driving it and the subject's best next step. Proven improvement and
"what Revise has learned about how you learn" (intervention memory) follow. Every
specialist panel is kept, in the same order, under "Detailed readiness and evidence".

**Personal intervention memory now reaches the ranking of the adaptive session**, not
only mission stages, through the existing `estimateEffectiveness` (neutral until a
kind of session has enough durable chains).

**Navigation is Today, Learn, Practice, Progress, Library**, with Review, Past papers,
Choose how to study, Tutor and Schedule under More, and Settings separate. No route was
removed or renamed.

**Trust at the moment it matters.** Every practice question has an "About this
question" disclosure (specification match, check status, source, last review) built
from the existing trust predicates; unverified and reference content cannot read as
checked.

**Plain English.** Passport, Digital Twin, FSRS, rung and retrieval vocabulary removed
from learner-facing copy; it remains in specialist and reviewer surfaces.

## Letting a student say "this mark is wrong" — 2026-10-04

**A marked answer had no way to be contested.** A student who believes a mark is
wrong had nowhere to say so inside the product, so the dispute left as a support
email with no attempt, no mark-scheme point and no way to find the row afterwards.
There is now a **Flag this mark** control on every marked part.

**It is local-first and it says so.** Each flag is one IndexedDB row in a new
`markingFlags` store, carrying the ids, the learner's own answer as submitted, the
award and the rubric feedback as shown, an optional reason and an optional note.
The control states plainly that it is stored on this device, that nothing has been
sent to anyone, and that a flag never changes a mark — only a person can do that.
No learner free text is required: reason and note are both optional, and a note
is clamped rather than stored unbounded.

**A flag is an assertion, not evidence.** Nothing in the flag path is read by the
marking engine or by any trust gate, `resolution` is null until a human fills it
in, and re-flagging a part replaces rather than duplicates. A property test drives
arbitrary answers, reasons and awards through the export and asserts the round trip
never manufactures a human judgement.

**The export targets the reviewer tooling that already exists.** The brief asked for
an export importable by `marking:evidence:*`, and that namespace is not a new one:
`scripts/marking-evidence.mjs` (`npm run marking:evidence:init`) already reads an
answer-corpus v2 file and `pack` turns it into blind double-marking sheets. A
dispute is therefore exported **as an answer-corpus v2 file**. The one rule that
governs it: a disputed mark is not a human mark, so `humanMark1`, `humanMark2`,
`adjudicatedMark` and `humanFeedback` are all `null`, the record is `unreviewed` /
`needs_review`, and the app's own award goes in the corpus's `aiMark` field — never
in a field a human attestation flows through. Dispute specifics travel in a
sidecar `disputes` array that the corpus reader ignores. The importer re-validates
through the corpus parser itself, so a dispute file the reviewer tooling would
reject cannot be accepted here either.

**Sync stays off.** `markingFlags` is device-local. It has no server table, no RLS
policy and no opt-in, and it carries the learner's answer text — routing it into the
outbox would be a schema change needing its own migration and a per-learner opt-in.
It is adopted into a new account so a learner keeps their disputes when they sign
up, but is explicitly never queued, and it is covered by the device erase path.
Adding it to sync is recorded as deliberate future work, not an oversight.

Schema change is additive: `PERSISTED_SCHEMA_VERSION` 6 → 7, migration
`marking-flags`, a new store created only when absent. No store renamed or dropped,
and a downgrade reads old rows and ignores stores it does not know.

## What a visitor without JavaScript actually sees — 2026-10-04

**The app could never be read without JavaScript, and nothing admitted it.** `AccountBoundary` resolves
its profile in a client effect, so on the server every route — `/` included — rendered one line,
"Opening your revision profile…". A `<noscript>` in `page.tsx` would never have been seen, because
`page.tsx` never renders server-side either. The fallback now lives in the root layout, outside that
boundary, and says what Revise is, why the app cannot start without scripting, and where to go next.

**`/welcome` is a real static page.** It is a route handler, so it is served outside the app layout and
none of the client providers apply: no scripts, no hydration, no per-user data. It states the flagship
position plainly — four WJEC A-level subjects authored to their specifications, none of their questions
signed off by two independent human reviewers, so Revise can practise but cannot yet prove an
improvement. It is the only route declared indexable, because it is the only one that works without
JavaScript. `/welcome` is added to the precached app shell, which `tests/perf.test.ts` requires of any
new route; `start_url`, `scope`, `CACHE_VERSION` and the fetch logic are untouched.

**Reference-tier subjects moved behind an explicit choice.** 28 of the 32 registered subjects reuse a
WJEC A-level outline without being checked against their own board's specification. They were listed
in the ordinary subject picker next to a disclaimer, which is how a guess ends up looking like a
guarantee. They are now behind a "Show N more subjects — unverified preview" disclosure in onboarding,
rendered in a separately-named group once chosen. Nothing was dropped; only the order changed. WJEC
A-level Physics is the only subject authored to all 108 of its statements, and the README now says so
alongside the fact that all four flagships have zero reviewed questions.

**The marketing site stopped overclaiming.** It advertised "2,216 spec statements across WJEC, AQA,
Edexcel and OCR". The four flagships hold 417 WJEC A-level specification statements, of which 275 are
still to be authored in Maths, Biology and Chemistry. The stat row, the title, the meta and OG tags and
the structured data now carry the flagship scope, the real figures and the zero-reviewed-questions
position.

**A second load-dependent flake, made explicit.** `tests/perf.test.ts` asserted that compiling the
curriculum module takes under 5s while its own comment deferred the real budget to
`npm run perf:budget` — a shipped-artifact gate that is unaffected by scheduling and passes at 17% of
the raw and 18% of the gzip allowance. On a loaded box a cold transform cache took 8.4s. The wall-clock
duplicate now has room not to flake; the artifact budget is unchanged.

## Proving the loop works when there are no reviewed questions — 2026-10-04

**Every flagship subject has 0 verified questions.** The learner-facing consequences of that were
untested, so they are now properties rather than assumptions. `tests/supply-journey.property.test.ts`
drives a simulated learner through at least three cycles of the loop with 0–3 trusted questions per
topic, and holds the engine to four invariants: Today never headlines an action it cannot perform
(blocked work is always deferred with a reason), proof supply only ever counts questions the learner
has not seen and answering one can never increase it, exhaustion is stated in plain words, and a
blocked proof attempt is recorded as review demand. Trust in the fixtures comes from the real
two-reviewer audit-log path, never from a fixture flag.

**Two real defects fell out.** `RevisionPlan.authoringNeeds` measured `marksAtStake` as
`recovery.byTopic(topic).open` — which is zero for exactly the topics where a learner is blocked
awaiting proof, so the review-demand signal reported no demand for the questions that review would
most obviously unlock. It now counts every mark in the topic that is not yet proven, matching the
definition `exam-mission` already used. And an empty Today said nothing about *why*: a learner whose
subject is authored but unreviewed saw "Browse a topic that interests you", which reads as an
unfinished setup rather than an evidence gap. `reviewedSupplyNote()` now names the actual reason —
no reviewed questions, too few, or too few spread across too few topics — from counts in the bank,
and stays silent when there is no shortfall to explain.

**Blocked proof now shows up where reviewers look.** `npm run wjec:quality:report` ranks the topics
where review effort would unlock the most proof, distinguishing work that is already queued, work
that is authored but never reviewed, and topics with nothing in the bank. It is built from the bank
alone: a learner's blocked proof is a local-only funnel event and never leaves the device.

**The exhaustion policy is written down.** `docs/revision-engine.md` documents what counts as supply,
the two-question proof floor, the three-day delayed check, why blocked work is deferred rather than
shown, and what the design deliberately refuses to do — it does not relax what counts as verified or
unseen, and it does not invent supply to fill a slot. New `e2e/narrow-360.spec.ts` runs the loop at
360×800, narrower than any existing device profile.

**One reachability gap is recorded, not hidden.** A learner who has started every topic with no
mistakes to repair and no cards due reaches `plan.top === null` and gets the generic first-run
screen. Supply is not the cause, so the new note correctly stays silent. Closing it needs a new
action rather than new wording, so it is written up in `docs/revision-engine.md` and the property
test pins the boundary — an empty Today is permitted only in that state or when the reviewed supply
is genuinely too small, so the gap cannot quietly widen.

**A pre-existing flake, made explicit.** `tests/repository.test.ts`, `a11y.test.ts`,
`learner-continuity.test.ts` and `question-replication.test.ts` drive IndexedDB through
fake-indexeddb and sit at 3–4s against a 5s default timeout, so the suite failed intermittently
before this branch existed — confirmed by two consecutive baseline runs with no changes present, one
passing and one timing out. `vitest.config.mts` now budgets 30s. This changes only how long a
slow-but-correct test may run: no assertion, guard or gate is weakened, and a real hang still fails.

## A reviewer pack a teacher can use without a terminal — 2026-10-04

**Review stops requiring a terminal.** `npm run wjec:review:pack` renders the selection
`wjec:review:queue` already chose into one self-contained HTML file: each question with its
mark scheme, worked answer, specification statements, provenance, content-gate warnings, reskin
cluster and exact content fingerprint. It works from `file://`, loads nothing and cannot open a
network connection. The reviewer signs in once, works through the pack and exports a return file
that `wjec:review:import` accepts unchanged; `wjec:review:pack:import` performs that translation
and validates it exactly as the importer does, writing nothing.

**The pack cannot approve anything.** It collects only what the importer requires — named
reviewer, role, qualification, a timezone-bearing ISO instant, all six checks, approve / needs
changes / reject and a comment whenever the decision is not an approval — and refuses to export
an incomplete or partial attestation. An untouched question is omitted rather than guessed at,
two reviewers work the same pack independently, and trust still requires two different reviewers
approving the same fingerprint. Two route notes are now explicit: `wjec:review:queue` feeds
`wjec:review:import`, while `wjec:review:batch` feeds `wjec:review:apply`.

## Trusted-content workflow, review priorities and reskin-proof evidence — 2026-10-03

**Review is now a workflow, not a gap.** Questions move unverified → checked → verified through an append-only, hash-chained audit log (reviewer, role, qualification, date, six checks, comments). A question becomes trusted only after two different reviewers approve its exact content; any edit sends it back for re-review. `npm run wjec:review:priorities`, `:queue`, `:import`, `:promote` and `:gates` cover ranking, reviewer packs, external return files, promotion and the release gate. No flagship question is trusted yet: no review has been performed.

**Reskins never count as proof.** Number swaps, noun swaps and same-reasoning rewordings are now excluded from unseen supply and from independent/delayed proof, not only from the audit.

**Cold start and simpler wording.** The quick check needs several topics on flagship subjects and never reuses a seen question family; low-data outcome text reads "Too early to tell … 1 later check completed; 4 more needed"; trust is mentioned only when it limits a claim; recovery details sit behind "Evidence"/"Why?". Core-value funnel events (onboarding, diagnostic start/complete/skip, next action shown, accepted, proof blocked by supply) and `npm run wjec:quality:report` support internal measurement.

## A simpler first minute, honest summaries and a paper result you can act on — 2026-10-03

**New students get a first step, not a pile of cards.** With no trusted answers yet, Today leads with a short, skippable quick check on the subject with the nearest exam. Its answers become normal attempts, so the next recommendation comes from what was actually lost.

**Today answers six questions.** What to do, why, how long, what is at stake, what happens after, and one Start button. Ranking numbers are gone, and the streak/XP text with them.

**A paper result you can act on.** Marks lost, where, the likely reason, what is still to win back, one next button and one of the six state words. Detail sits below.

**Sessions continue and resume exactly.** A finished mission step offers the next best action; a refresh mid-step restores the same questions and support level. Summaries say Improving, Still fragile, Awaiting proof, Proven or Regressed and when Revise will check again, with no generic praise.

**Outcome measurement and supply audit.** Conservative per-method outcomes with 90% bands (needs 5 delayed checks to say a method works well for you), and `npm run wjec:supply:audit` for the four WJEC flagship subjects. See [learner-experience-2026-10-03.md](docs/learner-experience-2026-10-03.md).

## One vocabulary in the Library, and a proof journey in the browser — 2026-10-03

**The Library uses the same six words.** Topics now read Not checked, Needs work, Improving, Awaiting proof, Proven or Regressed, with the reason on tap, instead of covered/shaky plus an unexplained mastery percentage and bar. A topic you have not checked is neutral, never red.

**Proof is tested end to end in the browser.** A seeded earlier success, then a correct answer on a different question after the delay, turns the marks Proven, shows "delayed proof passed" at the end of the session, and Today stops offering the proof check.

## Mission session fixes — 2026-10-03

**No stale resume card.** Finishing a mission, recovery, paper-repair, weak-topic or quick session no longer leaves Today offering to resume a question list you never opened.

**Today reads better on a phone.** The Start button now sits straight under the task title, the shown minutes match the session you will actually get, and a mission only reads as Improving once something has succeeded. The marks-recovered line says "No marks recovered yet" rather than an empty range.

## One next best action — 2026-10-03

**One engine decides.** Missions, paper recovery, proof checks, regressions, due reviews, untouched topics, paper sections and the adaptive session now compete in a single ranking across all your subjects. Today shows only the winner, with why, why now, why before the others, what it is based on, what happens after and what would prove it worked. The order of subjects in Settings no longer matters.

**Missions run as real sessions.** A mission step picks questions for its weakness across every topic it touches, with the right amount of help, and every answer is tagged with the mission, stage and method so Revise can measure whether it worked. Proof stages only use verified, unseen questions; when there are none, Revise says it cannot prove the improvement yet.

**Marks recovered, over time.** Progress shows this week's marks targeted, provisionally recovered, proven and regressed, and where they came from (subject, topic, paper, cause, skill, method). Session endings show the standing position.

**Also:** papers get a diagnosis (knowledge versus technique, repeats across papers, weakly evidenced topics); the quick diagnostic ends with the one best next step; missions and paper losses use the same six learner words; the command centre now reads the same plan and no longer favours the first subject; a panel separates real-world evidence from benchmark validation.

## Exam missions and marks recovered — 2026-10-03

**Exam Missions.** Today now shows one mission built from your lost marks: a recurring cause, a weak topic, or a whole paper. Each stage (diagnose, repair, practise, apply, delayed proof) says why it exists. A mission only completes when a different question, answered independently after a delay, proves the marks are back. Finishing tasks never completes one.

**Marks recovered.** Lost marks are tracked as open, targeted, provisional, awaiting proof, proven or regressed. A repeat of the same question or a hinted answer is never proof, and thin evidence is shown as a range.

**Also added.** Learner states (Not checked, Needs work, Improving, Awaiting proof, Proven, Regressed) with the evidence one tap away; a 5-10 minute starting diagnostic; a pre-exam command centre on Today with 5 to 60 minute plans that change with the countdown; paper recovery (Paper, Autopsy, Repair, Equivalent retest, Delayed verification, Closed) on Papers and in each autopsy; a what-happened / why / pattern / best-fix explanation on mistake cards; and a four-part session closure. Mission order now also reflects what has worked for you: once enough delayed, different-question results exist for a type of repair, it moves up or down. Pre-exam plans leave out repair when nothing needs repairing.

## Marks value and proof — 2026-10-01

**Revise now ranks by marks, and says what it can prove.** Today weighs how much of the exam a topic carries and how you do on questions you have not seen, and "Why this session?" lists the evidence behind the choice. A new student sees that evidence is limited rather than an invented number.

**Repeats no longer look like mastery.** One question answered six times used to read as fully mastered. The first answer to a question now counts in full and repeats count for much less.

**Proof of improvement.** Readiness shows which topics have *proven* gains: new questions, answered unaided, days after you studied. It flags topics that look learned only on familiar questions, and when proof is due the plan asks for it. The session debrief no longer says the gain is tested the same day.

**Explicit evidence gaps.** Where answers cannot count as proof yet, such as WJEC questions awaiting human review, Readiness says so. Recurring mistakes that cost marks on several papers now rank first.

Design notes, constants and limits: `docs/marks-value-and-proof-2026-10-01.md`.

## Marks recovery — 2026-10-01

**See where marks are slipping, then win them back.** Readiness now shows *marks at risk*: the marks you have lost that no delayed retest has closed, split by topic, skill, error type, paper, question type and recurring mistake. One button, *Recover these marks*, builds a short set from them: the questions behind the losses, then new ones on the same topics.

**Paper autopsy.** After a paper (and from the papers list) see exactly where it lost marks, a repair plan of short targeted sessions, and an equivalent retest of different, matched questions so progress is measured on something new.

**Improve my answer.** When a part loses marks, get hints instead of the answer, rewrite it, and see the rewrite re-marked against the original. Practice only: it never changes your mastery.

**Sprints from 5 to 60 minutes**, built to a mark budget with topics mixed, and a **specification evidence** page that shows how much real proof exists for every statement. One correct answer is "not enough evidence", not "secure".

Design notes and limits: `docs/marks-recovery-2026-10-01.md`.

## Focus & foundation — 2026-09-04

**The app now does one thing at a time.** First open asks for your exam board, subjects and exam dates — everything else is built from that. Today shows a single bounded session (15–25 minutes, then stop) instead of a dashboard of spec points, and every flashcard hands you an official-style exam question on the same point, so revision always ends in exam practice, not just recall.

**Honest progress, plain language.** Topics are described as *covered / shaky / untouched* rather than raw FSRS numbers. A pace forecast says what is realistically reachable before your exam date — no invented pass percentages. Weekly weak-topic exams are built from your last seven days of missed marks.

**Exam technique, not just knowledge.** Mistakes are split into *knowledge* vs *answering*; when answering is the leak, Today steers you into timed practice with a recommended session length. As an exam enters its final 42 days the strategy shifts through countdown phases (with a notice when timed papers start beating new topics), and paper selection follows your target grade — each recommended paper explains its weakest factor, with a direct link to the fix. Sat papers feed real scores back into predictions.

**A safer content foundation.** All content ids now live in a `cnt:` namespace, ending the id-collision class that once let tooling wipe the question bank. Existing devices migrate automatically and self-heal if an upgrade is interrupted; syncing pulls from other devices are remapped too.

**Under the hood:** startup recovery and repair for damaged local data, cross-device sync with Lamport ordering and idempotency keys, an offline commute pack, and optional end-to-end encryption for synced data.

### What's new banner (in-app copy)

- **One thing at a time** — pick your exam board, subjects and dates; Today builds the plan from there.
- **Sessions that end** — 15–25 minutes of due cards, then stop, with an exam-style question after every card.
- **Plain-language progress** — see topics as covered, shaky or untouched, and a realistic pace to your exam date.
- **Technique, not just knowledge** — timed practice when answering is the leak; papers chosen to hit your target grade.
- **Nothing to migrate** — your data updates itself, self-heals if interrupted, and syncs safely across devices.
