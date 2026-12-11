import type { Card } from "./types";

// ---------------------------------------------------------------------------
// A star is a private, reversible way to say "come back to this one". It is
// stored as an ordinary tag so it rides the existing card sync and the card
// browser's `is:starred` query — no new store, schema or wire field. Unlike a
// grade, a star never touches the schedule: it is a marker for the learner,
// not evidence about their memory.
// ---------------------------------------------------------------------------

export const STAR_TAG = "starred";

/** True when a card carries the star tag, ignoring the tag's casing. */
export function isStarred(card: Card): boolean {
  return card.tags.some((tag) => tag.toLowerCase() === STAR_TAG);
}

/**
 * Add or remove the star without disturbing any other tag. Case-insensitive,
 * idempotent, stable in order, and never mutates the input array. A card that
 * somehow carries two casings of the tag loses both when unstarred.
 */
export function toggleStarTag(tags: string[]): string[] {
  const remaining = tags.filter((tag) => tag.toLowerCase() !== STAR_TAG);
  return remaining.length === tags.length ? [...tags, STAR_TAG] : remaining;
}

/** A copy of the card with its star toggled. */
export function toggleCardStar(card: Card): Card {
  return { ...card, tags: toggleStarTag(card.tags) };
}

/** How many cards in a set are starred. */
export function starredCount(cards: Card[]): number {
  return cards.reduce((total, card) => total + (isStarred(card) ? 1 : 0), 0);
}
