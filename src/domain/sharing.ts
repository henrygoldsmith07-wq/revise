import { exportDeck, normaliseKind } from "./deck-io";
import { diagramNeedsCardImage } from "./diagrams";
import type { Card, DeckExport } from "./types";

// ---------------------------------------------------------------------------
// Sharing a deck.
//
// There is no server to upload to — the app is local-first and works with no
// account — so a shared deck travels in one of two ways:
//
// * as a **link** whose fragment carries the deck itself. The fragment is
//   never sent to any server by the browser, so a deck shared this way stays
//   between the two people sharing it. Links have a hard size limit, so this
//   is for small decks only and the UI says so.
// * as a **file**, via the Web Share API on a phone or a plain download
//   everywhere else. No size limit, no third party.
//
// Shared decks always drop scheduling: see deck-io.
// ---------------------------------------------------------------------------

/** Comfortably inside what browsers, iMessage and WhatsApp will carry. */
export const MAX_LINK_BYTES = 8000;

/**
 * A compact wire form. Long JSON keys would eat a third of the link budget,
 * so shared decks use one-letter keys — this is a transport encoding, not a
 * storage format, and it never touches the domain model.
 */
interface WireCard {
  f: string;
  b: string;
  t?: string[];
  k?: string;
}

interface WireDeck {
  v: 1;
  n: string;
  d?: string;
  c: WireCard[];
}

export function encodeDeckForLink(deck: DeckExport): string {
  const wire: WireDeck = {
    v: 1,
    n: deck.name.slice(0, 80),
    d: deck.description?.slice(0, 200),
    c: deck.cards.map((card) => ({
      f: card.front,
      b: card.back,
      ...(card.tags.length ? { t: card.tags } : {}),
      ...(card.kind !== "basic" ? { k: card.kind } : {}),
    })),
  };
  return toBase64Url(JSON.stringify(wire));
}

export function decodeDeckFromLink(encoded: string): DeckExport | null {
  try {
    const wire = JSON.parse(fromBase64Url(encoded)) as WireDeck;
    if (wire?.v !== 1 || !Array.isArray(wire.c) || !wire.c.length) return null;
    const cards = wire.c
      .filter((card) => typeof card?.f === "string" && typeof card?.b === "string")
      .map((card) => ({
        front: String(card.f).slice(0, 4000),
        back: String(card.b).slice(0, 4000),
        kind: normaliseKind(card.k),
        tags: Array.isArray(card.t) ? card.t.map(String).slice(0, 10) : [],
      }));
    if (!cards.length) return null;
    return {
      formatVersion: 1,
      name: String(wire.n ?? "Shared deck").slice(0, 120),
      description: wire.d ? String(wire.d).slice(0, 500) : undefined,
      exportedAt: new Date().toISOString(),
      source: "shared-link",
      cards,
    };
  } catch {
    return null;
  }
}

export interface ShareLink {
  url: string;
  bytes: number;
  /** False when the deck is too big to travel in a URL. */
  withinLimit: boolean;
  cardsIncluded: number;
}

/**
 * Build a share link, trimming to whatever fits rather than failing outright —
 * a partial deck plus an honest count beats a dead end.
 */
export function buildShareLink(cards: Card[], name: string, origin: string): ShareLink {
  // A learner's photo diagram needs its image, which a link cannot carry; it
  // would arrive as an unreadable payload. Share it as a file instead.
  const shippable = cards.filter((card) => !diagramNeedsCardImage(card));
  const encodePrefix = (count: number) => encodeDeckForLink(exportDeck(shippable.slice(0, count), { name, includeScheduling: false }));
  let included = shippable;
  let encoded = encodePrefix(included.length);

  if (encoded.length > MAX_LINK_BYTES && shippable.length > 1) {
    // Halving finds a fitting count in O(log n) encodes, but overshoots badly
    // on small decks (three oversized cards would keep only one even when two
    // fit). Binary-search the largest prefix that fits so the link carries as
    // much of the deck as it can. Still O(log n) encodes for a 500-card deck.
    let low = 1; // one card never fits here, or we would not be trimming
    let high = shippable.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (encodePrefix(mid).length <= MAX_LINK_BYTES) low = mid;
      else high = mid - 1;
    }
    included = shippable.slice(0, low);
    encoded = encodePrefix(low);
  }

  return {
    url: `${origin.replace(/\/$/, "")}/shared#${encoded}`,
    bytes: encoded.length,
    withinLimit: encoded.length <= MAX_LINK_BYTES,
    cardsIncluded: included.length,
  };
}

/** Base64url, unicode-safe — card text is full of °, ⇌, α and −. */
export function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  // Chunked: String.fromCharCode(...bytes) blows the call stack on a big deck.
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
