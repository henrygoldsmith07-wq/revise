"use client";

import { useState } from "react";
import { isStarred, toggleCardStar } from "@/domain/starred-cards";
import type { Card } from "@/domain/types";
import { Button } from "./ui";

// Quizlet lets a learner star a term while studying and then run an activity
// on just those terms; Anki's flag is a toggle marker that can be searched
// later. A star is the same idea here: a private reminder on this card, never
// a grade and never a change to its schedule.

export function StarButton({
  card,
  save,
  onError,
}: {
  card: Card;
  save: (card: Card) => Promise<void>;
  onError?: (message: string) => void;
}) {
  // The card in the queue is a snapshot, so the optimistic value is kept
  // against that exact object. A different card (or one replaced by a sync)
  // falls back to the stored tag without an effect or a second render.
  const [pending, setPending] = useState<{ card: Card; starred: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const starred = pending?.card === card ? pending.starred : isStarred(card);

  const toggle = async () => {
    if (busy) return;
    const next = toggleCardStar(card);
    const wanted = isStarred(next);
    setBusy(true);
    setPending({ card, starred: wanted });
    try {
      await save(next);
    } catch {
      setPending({ card, starred: isStarred(card) });
      onError?.("Could not save your star. This card is unchanged — please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={busy}
      aria-pressed={starred}
      aria-label={starred ? "Unstar this card" : "Star this card to focus on it later"}
      title={starred ? "Remove star" : "Star to focus on later"}
      onClick={() => void toggle()}
      className={starred ? "text-accent" : undefined}
    >
      <span aria-hidden="true" className="text-base leading-none">{starred ? "★" : "☆"}</span>
      <span className="sr-only">{starred ? "Starred" : "Star"}</span>
    </Button>
  );
}
