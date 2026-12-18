"use client";

import { cardSpeechText, isTextCard } from "@/domain/card-display";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { allTopics, topicsFor } from "@/domain/curriculum";
import { materialiseDeck } from "@/domain/deck-io";
import { countLabel } from "@/domain/plural";
import { decodeDeckFromLink } from "@/domain/sharing";
import type { DeckExport } from "@/domain/types";
import { useStoreFields, useSubjects } from "@/state/store";
import { RichText } from "@/components/RichText";
import { Button, ButtonLink, EmptyState, Field, Panel, Pill, SectionHeading } from "@/components/ui";

// The receiving end of a shared link. The deck lives in the URL fragment,
// which the browser never sends to a server — so opening someone's link
// reveals nothing to anyone, and works with the app installed and offline.

// The fragment is only readable on the client. useSyncExternalStore lets the
// server snapshot be "nothing" while the client reads the live location hash —
// no effect, no hydration mismatch, no flash of the wrong empty state.
const NO_SUBSCRIBE = () => () => {};
const readFragment = () => window.location.hash;
const noFragment = () => "";

export default function SharedDeckPage() {
  const store = useStoreFields("addCards", "cards", "userId");
  const subjects = useSubjects();

  const rawFragment = useSyncExternalStore(NO_SUBSCRIBE, readFragment, noFragment);
  const deck = useMemo<DeckExport | null>(() => {
    const bare = rawFragment.replace(/^#/, "");
    return bare ? decodeDeckFromLink(bare) : null;
  }, [rawFragment]);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [topicId, setTopicId] = useState(topicsFor(subjects[0]?.id ?? "")[0]?.id ?? "");
  const [saved, setSaved] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);

  const knownTopicIds = useMemo(() => new Set(allTopics().map((t) => t.id)), []);
  const existingFronts = useMemo(
    () => new Set(store.cards.map((c) => c.front.trim().toLowerCase())),
    [store.cards],
  );

  const preview = useMemo(() => {
    if (!deck) return null;
    return materialiseDeck(deck, {
      userId: store.userId,
      fallbackSubjectId: subjectId,
      fallbackTopicId: topicId,
      knownTopicIds,
      existingFronts,
      keepScheduling: false,
      extraTags: ["shared"],
    });
  }, [deck, store.userId, subjectId, topicId, knownTopicIds, existingFronts]);

  async function keep() {
    if (!preview?.cards.length || pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      await store.addCards(preview.cards);
      setSaved(preview.cards.length);
      // Clear the fragment so a refresh does not offer the same import again.
      history.replaceState(null, "", "/shared");
    } catch {
      setError("Revise could not confirm the save. Check Library before trying again, so you do not add duplicates. Nothing has been deleted.");
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  if (saved != null) {
    const reviewHref = `/review?topic=${encodeURIComponent(topicId)}`;
    const libraryHref = `/library?topic=${encodeURIComponent(topicId)}`;
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <Panel>
          <p className="text-sm font-semibold text-success">{countLabel(saved, "card")} added.</p>
          <p className="text-xs text-ink3 mt-1">
            Tagged “shared”, and due immediately. They start with no scheduling history — whoever shared them
            cannot tell you how well you know them.
          </p>
        </Panel>
        <div className="flex gap-2">
          <ButtonLink variant="primary" className="flex-1" href={reviewHref}>
            Start reviewing
          </ButtonLink>
          <ButtonLink className="flex-1" href={libraryHref}>
            See them in Library
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (!deck) {
    return (
      <EmptyState
        title="Nothing to import"
        body="This link does not carry a deck. Ask whoever sent it to share the file instead — links have a size limit, so larger decks travel as files."
        action={<ButtonLink href="/library">Go to my cards</ButtonLink>}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">{deck.name}</h1>
        <p className="text-sm text-ink3 mt-0.5">
          Someone shared {countLabel(deck.cards.length, "card")} with you. Nothing is saved until you choose to keep them.
        </p>
      </header>

      <Panel className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <Pill>{countLabel(deck.cards.length, "card")}</Pill>
          {preview?.duplicates ? <Pill tone="review">{preview.duplicates} you already have</Pill> : null}
          <Pill>No scheduling history</Pill>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Add to subject">
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setTopicId(topicsFor(e.target.value)[0]?.id ?? "");
              }}
              className="field text-sm"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Topic">
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="field text-sm">
              {topicsFor(subjectId).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {error ? (
          <div role="alert" className="rounded-lg border border-review/30 bg-reviewsoft px-3 py-2 text-xs text-ink2">
            <p>{error}</p>
            <ButtonLink href="/library" variant="ghost" size="sm" className="mt-1">
              Check Library
            </ButtonLink>
          </div>
        ) : null}
        <Button
          variant="primary"
          className="w-full min-h-[3rem]"
          onClick={() => void keep()}
          disabled={pending || !preview?.cards.length}
        >
          {pending ? "Saving…" : `Keep ${countLabel(preview?.cards.length ?? 0, "card")}`}
        </Button>
      </Panel>

      <SectionHeading title="What is in it" hint="Every card, before you decide." />
      <ul className="card divide-y divide-line cv-list">
        {deck.cards.slice(0, 60).map((card, i) => (
          <li key={i} className="px-4 py-2.5">
            <RichText className="text-sm text-ink line-clamp-2">{card.front}</RichText>
            <RichText className="text-xs text-ink3 line-clamp-2 mt-0.5">{isTextCard(card) ? card.back : cardSpeechText(card, true)}</RichText>
          </li>
        ))}
      </ul>
      {deck.cards.length > 60 ? (
        <p className="text-xs text-ink3 text-center">…and {deck.cards.length - 60} more.</p>
      ) : null}
    </div>
  );
}
