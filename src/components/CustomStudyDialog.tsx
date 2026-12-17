"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildCustomStudy, CUSTOM_STUDY_PRESETS, DEFAULT_CUSTOM_STUDY } from "@/domain/custom-study";
import { tagCounts } from "@/domain/browser";
import type { Card, CustomStudySpec } from "@/domain/types";
import type { RevisionCheckpointInput } from "@/domain/revision-checkpoint";
import { Button, Field, Panel, Pill, cx } from "./ui";
import { Modal, ModalTitle } from "./Modal";

// A session the student builds themselves. The dialog always shows how many
// cards the current spec would actually produce, so nobody starts a "cram
// everything" session and finds three cards in it.

function focusTitle(title: HTMLElement | null) {
  title?.focus();
}

/**
 * Add a tag chip to the filter without breaking the query that is already
 * there. Chips are alternatives (this tag OR the current filter), not extra
 * ANDs: the browser's parser joins bare terms within a group with AND, so
 * appending ` tag:x` to a non-empty query silently produced `everything AND
 * tag:x` — an empty session unless the text already matched. Tags already in
 * the query are not duplicated.
 */
export function addTagToQuery(query: string, tag: string): string {
  const term = `tag:${tag}`;
  const existing = query.trim();
  const wanted = existing.toLowerCase().split(/\s+/).filter(Boolean);
  if (wanted.includes(term)) return existing;
  return existing ? `${existing} or ${term}` : term;
}

// Chip labels are display-only: the filter still takes the raw `tag:x` shown
// in the chip's title. Structural tags read as card kinds or provenance, not
// as study jargon; everything else just drops its hyphens.
const CHIP_LABELS: Record<string, string> = {
  seed: "From the bank",
  "key-point": "Key-point cards",
  cloze: "Cloze cards",
  "common-error": "Common errors",
};

export function chipLabel(tag: string): string {
  return CHIP_LABELS[tag] ?? tag.replace(/-/g, " ");
}

function sameSpec(a: CustomStudySpec, b: CustomStudySpec): boolean {
  return (
    a.query === b.query &&
    a.pool === b.pool &&
    a.limit === b.limit &&
    a.order === b.order &&
    Boolean(a.ahead) === Boolean(b.ahead)
  );
}

export function CustomStudyDialog({
  saveRevisionCheckpoint,
  cards,
  initialQuery = "",
  replaces = null,
  onClose,
}: {
  cards: Card[];
  saveRevisionCheckpoint: (input: RevisionCheckpointInput) => Promise<void>;
  initialQuery?: string;
  /** The saved resume point this session will replace, when one exists. */
  replaces?: { title: string; position: number; total: number } | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [spec, setSpec] = useState<CustomStudySpec>({ ...DEFAULT_CUSTOM_STUDY, query: initialQuery });

  const result = useMemo(() => buildCustomStudy(cards, spec), [cards, spec]);
  const tags = useMemo(() => tagCounts(cards).slice(0, 12), [cards]);
  const activePreset = useMemo(
    () => CUSTOM_STUDY_PRESETS.find((preset) => sameSpec(preset.spec, spec))?.label ?? null,
    [spec],
  );
  const replacesNote = replaces
    ? ` Right now that is “${replaces.title}”${replaces.position > 0 ? ` (${replaces.position} of ${replaces.total} in)` : " (not started)"}.`
    : "";
  const set = (patch: Partial<CustomStudySpec>) => setSpec((prev) => ({ ...prev, ...patch }));

  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(false);

  async function start() {
    if (starting || !result.cards.length) return;
    setStarting(true);
    setError(false);
    const href = "/review?mode=custom&resume=1";
    try {
      await saveRevisionCheckpoint({
        activity: "review", title: "Custom study", href, position: 0,
        total: result.cards.length, queueIds: result.cards.map((card) => card.id),
        customPreview: result.isPreview, startedAt: new Date().toISOString(),
      });
      router.push(href);
    } catch {
      setStarting(false);
      setError(true);
    }
  }

  return (
    <Modal onClose={onClose} align="top" className="max-w-2xl">
      <Panel className="elev-pop space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <ModalTitle tabIndex={-1} ref={focusTitle} className="text-sm font-semibold">Custom study</ModalTitle>
            <p className="text-xs text-ink3 mt-0.5">
              Choose cards within your subject and topic filters. Starting replaces your saved resume point.{replacesNote}
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CUSTOM_STUDY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={activePreset === preset.label}
              // A preset replaces the whole spec, query included. Merging it
              // with whatever was typed produced silent surprises like
              // "cram everything" quietly meaning "cram only leeches".
              onClick={() => setSpec({ ...preset.spec })}
              title={preset.hint}
              className={cx(
                "pill transition-colors",
                activePreset === preset.label ? "border-accent bg-accent text-onaccent" : "hover:border-ink3",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <Field label="Filter" hint="Same syntax as the browser: is:leech, tag:paper-1, prop:lapses>3">
          <input
            value={spec.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Leave empty for everything in scope"
            className="field text-sm"
          />
        </Field>

        {tags.length ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                onClick={() => set({ query: addTagToQuery(spec.query, tag) })}
                title={`Widen the filter to include tag:${tag}`}
                className="pill hover:border-ink3 transition-colors"
              >
                {chipLabel(tag)} <span className="text-ink3">{count}</span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Draw from">
            <select
              value={spec.pool}
              onChange={(e) => set({ pool: e.target.value as CustomStudySpec["pool"] })}
              className="field text-sm"
            >
              <option value="due">Cards due today</option>
              <option value="new">Never seen</option>
              <option value="lapsed">Forgotten before</option>
              <option value="suspended">Suspended</option>
              <option value="all">Everything</option>
            </select>
          </Field>
          <Field label="Order">
            <select
              value={spec.order}
              onChange={(e) => set({ order: e.target.value as CustomStudySpec["order"] })}
              className="field text-sm"
            >
              <option value="due">Most overdue first</option>
              <option value="difficulty">Hardest first</option>
              <option value="lapses">Most forgotten first</option>
              <option value="added">Oldest first</option>
              <option value="random">Random</option>
            </select>
          </Field>
          <Field label={`Limit — ${spec.limit} cards`}>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={spec.limit}
              onChange={(e) => set({ limit: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </Field>
        </div>

        <label className="flex items-center gap-2 min-h-11 text-sm">
          <input type="checkbox" checked={Boolean(spec.ahead)}
            onChange={(event) => set({ ahead: event.target.checked })} />
          Preview even if all cards are due
        </label>
        {/* The count and the start action are the decision; on a phone they
            sit below the fold, so they stay pinned to the bottom while the
            spec scrolls. Same pattern as the onboarding Continue bar. */}
        <div className="sticky bottom-3 z-20 space-y-3 bg-inherit">
          <div role="status" className={cx("card card-2 p-3", !result.cards.length && "border-danger")}>
            <p className="text-sm text-ink2">{result.description}</p>
            {result.warnings.map((warning, i) => (
              <p key={i} className="text-xs text-review mt-1">
                {warning}
              </p>
            ))}
            {result.isPreview ? (
              <div className="mt-2">
                <Pill tone="review">Preview only — scheduling untouched</Pill>
              </div>
            ) : null}
          </div>

          {error ? <p role="alert" className="text-danger text-sm">Could not save this session on this device. Try again.</p> : null}
          <div className="flex gap-2">
            <Button variant="primary" onClick={start} disabled={starting || !result.cards.length}>
              {starting ? "Starting…" : result.isPreview ? "Start preview" : "Start review"}
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </div>
        </div>
      </Panel>
    </Modal>
  );
}
