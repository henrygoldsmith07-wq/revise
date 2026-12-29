# Design rules — the ten UI unslop rules

Source: @gkurttech, "How to unslop your UI, part 1 — 10 things that make an interface look AI-generated, and how to fix each one" — https://x.com/gkurttech/status/2136014514784989589. Adopted for Revise by Henry on 24 Dec 2026. Every screen in this repo follows them; tests/unslop-ui-rules.test.ts guards the mechanical ones.

1. **No coloured left borders.** No accent bar on the left of a card, row, callout or alert. Use spacing, weight, a neutral border or a plain background instead.
2. **Delete extra text.** Cut every word that does not help the student act or understand: helper sentences that repeat the label, eyebrows, subtitles under headings, filler.
3. **Never nest modals.** One layer only: inline expansion, a popover, a separate page or a sheet — never a modal on a modal.
4. **Write plain copy.** Short, concrete, human words. No jargon, no marketing voice, no "seamlessly", "effortlessly", "unlock", "supercharge", no exclamation marks. Say what the thing does and what happens next.
5. **Critique it, then delete more.** After the first pass, review the screen like a picky designer: name what is unnecessary and remove it until nothing is left that does not earn its place.
6. **Badges are for exceptions.** Status pills and chips only for the unusual state (Needs work, Regressed). Normal states are plain text; a badge on everything means nothing.
7. **No layout shift.** Reserve space for images, fonts, async data and banners so nothing jumps when content loads.
8. **Make the full row clickable.** A list row is one target — the whole row is the link or button with hover and focus state, not a small "View" button repeated on the right.
9. **Study real apps.** Copy the patterns of real, well-made products in the niche — spacing, type scale, table density, empty states — instead of inventing a look.
10. **Use one skeleton.** One loading skeleton style across the app (same shape language, same pulse, same radius), matching the real content's layout.

## The reference-pack bar (Henry, 29 Dec 2026: "Build beautiful UI like this in all apps")

Every screen is also held to the reference pack (KILO onboarding, Push, urvak workout home, HephraUI study-app onboarding, First Rep Club, free-trainer 3D, rehanxahmed tea timer, TalktoFit 3D):

- **One strong visual anchor per screen** — a physical object (a past paper, a flashcard, a mark scheme, a topic card, a quick-check sheet) or a big numeral (the session length on Today, the minutes on the quick check) — and everything else quiet.
- **One accent colour per screen on a calm ground.** Revise's blue `--speak` marks the one word in each headline and the "do this" eyebrow; `--review` (amber) marks lost marks and the New tag; the rest is ink on `--bg`.
- **Real materials, soft shadows and depth** over flat rectangles: `.card` with `elev-card` / `elev-pop`, overlapping rotated sheets, a page peeking behind.
- **One idea per screen**, heavy display type (28–36px extrabold, tight tracking) with one accent word, a grey subline, dots for progress, big pill buttons (56px primary; `.btn-pill` overrides Le Studio's 8px radius where the reference calls for a pill).
- **Skip the greeting** (unslop part 5 rule 7): open on the work, not a welcome banner.
- **Follow the nine dark-mode rules** — tinted black, ~90% white text, softened accents, thin light top edge — through Le Studio tokens, never `dark:` variants.
- **Keep the before/after screenshots** at phone size (390×844, 2×) for every design pass, in light and dark, and name the gaps each pass fixed (docs/design-2026-12-29-ui-pass.md).
