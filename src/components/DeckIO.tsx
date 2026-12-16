"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { allTopics, topicsFor } from "@/domain/curriculum";
import { exportDeck, materialiseDeck, parseDeckFile, serialiseDeck } from "@/domain/deck-io";
import type { ImportReport } from "@/domain/deck-io";
import type { Card, Id } from "@/domain/types";
import { useStoreFields, useSubjects } from "@/state/store";
import { Button, Field, Panel, Pill, SectionHeading } from "./ui";
import { countLabel } from "@/domain/plural";

/** A downloaded deck's blob URL outlives the click by this long before revoking. */
const DOWNLOAD_REVOKE_MS = 10_000;

// ---------------------------------------------------------------------------
// Import and export.
//
// The import flow shows exactly what will happen *before* anything is written:
// how many cards parsed, how many were rejected and why, how many duplicate an
// existing card, and where cards with unknown topics will land. A silent
// importer that dumps 400 half-broken cards into a deck is worse than no
// importer, because the mess then has to be found by hand.
// ---------------------------------------------------------------------------

export function ExportDeckPanel({ cards, defaultName }: { cards: Card[]; defaultName: string }) {
  const [name, setName] = useState(defaultName);
  const [includeScheduling, setIncludeScheduling] = useState(true);
  const [done, setDone] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const revokeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (revokeTimer.current) clearTimeout(revokeTimer.current);
    },
    [],
  );

  function download() {
    setExportError(null);
    try {
      const deck = exportDeck(cards, { name, includeScheduling, subjectId: cards[0]?.subjectId });
      const blob = new Blob([serialiseDeck(deck)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${name.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() || "deck"}.revise.json`;
      link.click();
      // Chrome tears the download down with the element, so the URL must outlive
      // it: revoking synchronously aborts large exports mid-save. Revoke after
      // a tick, tracked so a quick exit from settings leaves no timer running.
      if (revokeTimer.current) clearTimeout(revokeTimer.current);
      revokeTimer.current = setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_REVOKE_MS);
      setDone(`Exported ${countLabel(cards.length, "card")}${includeScheduling ? " with scheduling" : " as a shared deck"}.`);
    } catch {
      setDone(null);
      setExportError("The deck could not be prepared. Nothing was downloaded; try again.");
    }
  }

  return (
    <Panel className="space-y-3">
      <SectionHeading
        title="Export"
        hint={`${cards.length} card${cards.length === 1 ? "" : "s"} in scope — whatever the current filter shows.`}
      />
      <Field label="Deck name">
        <input value={name} onChange={(e) => setName(e.target.value)} className="field text-sm" />
      </Field>
      <div className="space-y-1.5">
        {(
          [
            [true, "Backup", "Keeps when each card is due next, so re-importing restores the deck exactly."],
            [false, "Share with someone", "Strips the due-date history, leaving just your cards and topics."],
          ] as const
        ).map(([value, label, hint]) => (
          <label key={label} className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              checked={includeScheduling === value}
              onChange={() => setIncludeScheduling(value)}
              className="mt-1 accent-[var(--accent)]"
            />
            <span>
              <span className="text-sm text-ink block">{label}</span>
              <span className="text-[11px] text-ink3">{hint}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="primary" onClick={download} disabled={!cards.length}>
          Download .revise.json
        </Button>
        {done ? <span className="text-xs text-success">{done}</span> : null}
        {exportError ? <span role="alert" className="text-xs text-danger">{exportError}</span> : null}
      </div>
    </Panel>
  );
}

export function ImportDeckPanel({ onImported }: { onImported?: (count: number) => void }) {
  const store = useStoreFields("addCards", "cards", "userId");
  const subjects = useSubjects();
  const fileInput = useRef<HTMLInputElement>(null);

  const [report, setReport] = useState<ImportReport | null>(null);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [topicId, setTopicId] = useState(topicsFor(subjects[0]?.id ?? "")[0]?.id ?? "");
  const [keepScheduling, setKeepScheduling] = useState(false);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [status, setStatus] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [pasted, setPasted] = useState("");

  const knownTopicIds = useMemo(() => new Set(allTopics().map((t) => t.id)), []);
  const existingFronts = useMemo(
    () => new Set(store.cards.map((c) => c.front.trim().toLowerCase())),
    [store.cards],
  );

  const preview = useMemo(() => {
    if (!report?.deck) return null;
    return materialiseDeck(report.deck, {
      userId: store.userId,
      fallbackSubjectId: subjectId,
      fallbackTopicId: topicId,
      knownTopicIds,
      existingFronts: skipDuplicates ? existingFronts : new Set(),
      keepScheduling,
      // Tagged so an import can always be found, reviewed or undone in bulk.
      extraTags: ["imported"],
    });
  }, [report, store.userId, subjectId, topicId, knownTopicIds, existingFronts, skipDuplicates, keepScheduling]);

  function read(text: string, filename: string) {
    try {
      const parsed = parseDeckFile(text, filename);
      setReport(parsed);
      setStatus(null);
      setReadError(null);
      if (parsed.deck?.cards.some((c) => c.scheduling)) setKeepScheduling(true);
    } catch (error) {
      // A malformed file or paste must not crash the settings page: report it
      // where the student is looking, and drop any half-read preview so an
      // earlier import cannot be committed by mistake.
      setReport(null);
      setStatus(null);
      setReadError(
        error instanceof Error && error.message
          ? `That file could not be read: ${error.message}`
          : "That file could not be read as a Revise deck or a CSV/TSV of cards.",
      );
    }
  }

  async function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    try {
      if (file) read(await file.text(), file.name);
    } catch {
      // A file can fail to read after selection (renamed, moved, storage
      // error). Report it where the learner is looking and clear the input,
      // or picking the same file again fires no change event at all.
      setReport(null);
      setStatus(null);
      setReadError("That file could not be read. Try selecting it again, or paste the cards instead.");
    } finally {
      input.value = "";
    }
  }

  async function commit() {
    if (!preview?.cards.length || importing) return;
    setImporting(true);
    setStatus(null);
    setReadError(null);
    try {
      await store.addCards(preview.cards);
      setStatus(
        `Imported ${countLabel(preview.cards.length, "card")}${preview.duplicates ? `, skipped ${countLabel(preview.duplicates, "duplicate")}` : ""}. Tagged "imported".`,
      );
      onImported?.(preview.cards.length);
      setReport(null);
      setPasted("");
    } catch {
      // Keep the preview so the learner can retry after a quota or storage
      // failure, and say so where they are looking instead of doing nothing.
      setReadError("Those cards could not be saved on this device. Nothing was imported; try again.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <Panel className="space-y-3">
      <SectionHeading
        title="Import"
        hint="A Revise export, or any Anki/Quizlet CSV or TSV with front, back and optional tags."
      />

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => fileInput.current?.click()}>Choose a file</Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,.csv,.tsv,.txt"
          className="sr-only"
          onChange={(e) => void onFileChange(e)}
        />
        {pasted.trim() ? (
          <Button onClick={() => read(pasted, pasted.trimStart().startsWith("{") ? "pasted.json" : "pasted.csv")}>
            Read pasted text
          </Button>
        ) : null}
      </div>

      <Field label="…or paste it" hint="One card per line: front, back, tags">
        <textarea
          value={pasted}
          onChange={(e) => {
            setPasted(e.target.value);
            if (readError) setReadError(null);
          }}
          rows={3}
          placeholder="What is the unit of force?, The newton (N), physics"
          className="field nice-scroll text-sm"
        />
      </Field>

      {readError ? (
        <p className="text-xs text-danger" role="alert">
          {readError}
        </p>
      ) : null}

      {report ? (
        <div className="space-y-3 border-t border-line pt-3">
          {report.warnings.map((warning, i) => (
            <p key={i} className="text-xs text-review">
              {warning}
            </p>
          ))}

          {report.deck ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="success">{countLabel(report.accepted, "card")} read</Pill>
                {report.rejected.length ? <Pill tone="danger">{report.rejected.length} rejected</Pill> : null}
                {preview?.duplicates ? <Pill tone="review">{countLabel(preview.duplicates, "duplicate")}</Pill> : null}
                {preview?.retargeted ? <Pill>{preview.retargeted} need a topic</Pill> : null}
              </div>

              {report.rejected.length ? (
                <details className="text-xs text-ink3">
                  <summary className="cursor-pointer">Why rows were rejected</summary>
                  <ul className="mt-1 space-y-0.5">
                    {report.rejected.map((row) => (
                      <li key={row.row}>
                        Row {row.row}: {row.reason}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}

              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Subject" hint="Where cards without a known topic land.">
                  <select
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      setTopicId(topicsFor(e.target.value)[0]?.id ?? "");
                    }}
                    className="field text-sm"
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Topic">
                  <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="field text-sm">
                    {topicsFor(subjectId).map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.title}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={skipDuplicates}
                    onChange={(e) => setSkipDuplicates(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Skip cards whose front already exists
                </label>
                {report.deck.cards.some((c) => c.scheduling) ? (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepScheduling}
                      onChange={(e) => setKeepScheduling(e.target.checked)}
                      className="accent-[var(--accent)]"
                    />
                    Keep the file&apos;s scheduling history
                    <span className="text-[11px] text-ink3">(only sensible for your own backup)</span>
                  </label>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                <Button variant="primary" onClick={() => void commit()} disabled={!preview?.cards.length || importing}>
                  Import {countLabel(preview?.cards.length ?? 0, "card")}
                </Button>
                <Button onClick={() => setReport(null)}>Cancel</Button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {status ? <p className="text-xs text-success">{status}</p> : null}
    </Panel>
  );
}

/** Small helper so both panels can name a deck after the current filter. */
export function deckNameFor(subjectName: string | undefined, query: string): Id {
  const base = subjectName ?? "Revise deck";
  return query.trim() ? `${base} — ${query.trim()}` : base;
}
