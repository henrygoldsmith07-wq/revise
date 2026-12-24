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
