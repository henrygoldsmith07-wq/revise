// ---------------------------------------------------------------------------
// Past-paper extraction: input limits and mark-scheme provenance. Pure.
//
// Two honesty rules for the AI extraction path (src/ai/tasks.ts
// extractQuestions, src/app/papers/page.tsx):
//
// 1. Nothing is silently cut. The paper and the uploaded mark scheme travel as
//    separate fields with separate caps, the browser refuses an over-long
//    paper before spending a request on it, and the server says when it had
//    to truncate (an older client can still send more than it reads).
// 2. A mark scheme the model wrote is never the paper's mark scheme. Each
//    extracted part records where its scheme came from. "uploaded-scheme" is
//    granted only when the model says it took the points from the upload AND
//    every point can be found in the uploaded scheme text; anything else —
//    no upload, a missing or "written" claim, a point the upload does not
//    contain — is "model-written". Only a question whose every part is
//    "uploaded-scheme" can carry official-paper trust (official-papers.ts);
//    ticking "This matches the paper" checks the question, not a scheme the
//    model invented.
// ---------------------------------------------------------------------------

import type { MarkSchemeSource, Question } from "./types";

/**
 * What one extraction request may carry. The server prompt reads exactly
 * these many characters of each, so a request the browser lets through is
 * never truncated server-side.
 */
export const EXTRACTION_LIMITS = {
  paperChars: 40_000,
  markSchemeChars: 20_000,
} as const;

export const PHOTO_BATCH_LIMIT = 12;

export type ExtractionInputCheck =
  | { ok: true }
  | { ok: false; reason: "paper-too-long" | "mark-scheme-too-long"; message: string };

function thousands(n: number): string {
  return n.toLocaleString("en-GB");
}

/** Check an extraction request before it is sent; the message is learner-facing. */
export function checkExtractionInput(paper: string, markScheme: string): ExtractionInputCheck {
  const paperChars = paper.trim().length;
  const schemeChars = markScheme.trim().length;
  if (paperChars > EXTRACTION_LIMITS.paperChars) {
    return {
      ok: false,
      reason: "paper-too-long",
      message: `That paper is too long to extract in one go (${thousands(paperChars)} characters; the limit is ${thousands(EXTRACTION_LIMITS.paperChars)}). Split it into sections and extract each one with its part of the mark scheme. Nothing was sent.`,
    };
  }
  if (schemeChars > EXTRACTION_LIMITS.markSchemeChars) {
    return {
      ok: false,
      reason: "mark-scheme-too-long",
      message: `That mark scheme is too long to send with the paper (${thousands(schemeChars)} characters; the limit is ${thousands(EXTRACTION_LIMITS.markSchemeChars)}). Paste only the part of the mark scheme for these questions. Nothing was sent.`,
    };
  }
  return { ok: true };
}

/**
 * Read a bounded photo batch without letting one failed file erase the pages
 * that already succeeded. The caller supplies the OCR function, so this module
 * stays pure and the existing consent and egress path remains unchanged.
 */
export async function readPhotoBatch<T>(
  files: readonly T[],
  read: (file: T) => Promise<{ text?: string | null; note?: string | null | undefined }>,
): Promise<{ text: string; status: string }> {
  const batch = files.slice(0, PHOTO_BATCH_LIMIT);
  const skipped = files.length - batch.length;
  const pages: string[] = [];
  const failures: { index: number; note?: string | null | undefined }[] = [];

  for (let index = 0; index < batch.length; index += 1) {
    try {
      const result = await read(batch[index]!);
      if (result.text?.trim()) pages.push(result.text);
      else failures.push({ index, note: result.note });
    } catch {
      // Provider and file errors stay out of the learner-facing status.
      failures.push({ index });
    }
  }

  const messages: string[] = [];
  const photoWord = (count: number) => count === 1 ? "photo" : "photos";
  if (pages.length) messages.push(`${pages.length} ${photoWord(pages.length)} read and added.`);
  if (skipped) {
    messages.push(
      `Only the first ${batch.length} photos were included. Add the remaining ${skipped} ${photoWord(skipped)} in another batch.`,
    );
  }
  if (failures.length) {
    const indexes = failures.map((failure) => failure.index + 1);
    const label = indexes.length === 1
      ? `photo ${indexes[0]}`
      : `photos ${indexes.slice(0, -1).join(", ")} and ${indexes[indexes.length - 1]}`;
    messages.push(`Could not read ${label}.`);
    const notes = [...new Set(
      failures
        .map((failure) => failure.note?.trim())
        .filter((note): note is string => Boolean(note)),
    )];
    messages.push(...notes.map((note) => `Note: ${note}`));
  }
  if (!messages.length) messages.push("Choose at least one photo.");

  return { text: pages.join("\n\n"), status: messages.join(" ") };
}

export type PdfReplacementDecision =
  | { allowed: true; clearCurrent: boolean; status: null }
  | { allowed: false; clearCurrent: false; status: string };

/**
 * A replacement must not inherit the previous file's digest or match. An open
 * confirmation owns its PDF bytes until the learner saves or discards it, so
 * that work is blocked rather than silently replaced.
 */
export function decidePdfReplacement(input: {
  fileAttached: boolean;
  matchAttached: boolean;
  confirmationPending: boolean;
}): PdfReplacementDecision {
  if (input.confirmationPending) {
    return {
      allowed: false,
      clearCurrent: false,
      status: "Save or discard the current confirmation before uploading another PDF. Your extracted questions and references are still here.",
    };
  }
  return {
    allowed: true,
    clearCurrent: input.fileAttached || input.matchAttached,
    status: null,
  };
}

/** Explain a failed replacement without claiming that an empty draft exists. */
export function describePdfReplacementFailure(input: {
  reason: "too-large" | "unreadable";
  hadMatch: boolean;
  hasDraft: boolean;
}): string {
  const messages = [
    input.reason === "too-large"
      ? "That PDF is over 15 MB — extract the pages you need instead."
      : "That PDF could not be read.",
  ];
  if (input.hadMatch) messages.push("The previous PDF selection was cleared.");
  if (input.hasDraft) messages.push("Your pasted text is still here.");
  else if (input.reason === "unreadable") messages.push("Paste the text instead.");
  return messages.join(" ");
}

/**
 * One honest status for a PDF read: what was added, what a page cap left out,
 * and what needs attention. The parts are combined into a single message so
 * one warning never silently overwrites another. Callers pass plain data, so
 * this module stays pure and no read, save or trust behaviour changes here.
 */
export function describePdfRead(input: {
  textAdded: boolean;
  pagesRead: number;
  totalPages: number;
  looksScanned: boolean;
  matchedTitle?: string | null;
  wrongSubject: boolean;
}): string {
  const messages: string[] = [];
  const pageWord = (count: number) => (count === 1 ? "page" : "pages");

  const capped = input.pagesRead < input.totalPages;
  if (input.textAdded) {
    // The page count describes inspection, not how many pages yielded text.
    messages.push(`${input.pagesRead} ${pageWord(input.pagesRead)} read; readable text was added to your draft.`);
    if (input.looksScanned) {
      messages.push("This PDF carries little readable text and looks like a scan — check the added text before extracting.");
    }
  } else if (capped) {
    messages.push(`No readable text was found in the first ${input.pagesRead} of ${input.totalPages} pages read (likely a scan).`);
  } else {
    messages.push("That PDF has no readable text (likely a scan) — photograph the pages or paste the text instead.");
  }
  if (capped) {
    const remaining = input.totalPages - input.pagesRead;
    messages.push(
      `Only the first ${input.pagesRead} of ${input.totalPages} pages were read. Photograph or paste the remaining ${remaining} ${pageWord(remaining)} to add them.`,
    );
  }

  if (input.wrongSubject && input.matchedTitle) {
    messages.push(
      `That file matches ${input.matchedTitle}, which belongs to a different subject — switch subjects to use the official-paper tier.`,
    );
  }

  return messages.join(" ");
}

/** The marker older clients put between paper and scheme in one text field. */
export const LEGACY_MARK_SCHEME_DIVIDER = "\n--- MARK SCHEME ---\n";

/** Split a legacy combined payload into paper and scheme; a no-op without the divider. */
export function splitLegacyExtractionText(text: string): { paper: string; markScheme: string } {
  const at = text.indexOf(LEGACY_MARK_SCHEME_DIVIDER);
  if (at < 0) return { paper: text, markScheme: "" };
  return { paper: text.slice(0, at), markScheme: text.slice(at + LEGACY_MARK_SCHEME_DIVIDER.length) };
}

function contentTokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-z]+|\d+(?:\.\d+)?/g) ?? []).filter((t) => t.length >= 3 || /\d/.test(t));
}

/** Share of a point's content words that must appear in the uploaded scheme. */
const UPLOAD_MATCH_SHARE = 0.8;

/**
 * Where one extracted part's mark scheme came from. Fails closed: the
 * model's claim alone is never enough, and a point the uploaded scheme does
 * not contain makes the whole part "model-written".
 */
export function markSchemeSourceFor(
  points: readonly string[],
  claimed: "uploaded" | "written" | undefined,
  uploadedScheme: string,
): MarkSchemeSource {
  if (claimed !== "uploaded" || !points.length || !uploadedScheme.trim()) return "model-written";
  const vocabulary = new Set(contentTokens(uploadedScheme));
  for (const point of points) {
    const tokens = contentTokens(point);
    if (!tokens.length) return "model-written";
    const found = tokens.filter((t) => vocabulary.has(t)).length;
    if (found / tokens.length < UPLOAD_MATCH_SHARE) return "model-written";
  }
  return "uploaded-scheme";
}

/**
 * True only when every part of the question has a mark scheme taken from the
 * learner's upload. A question with no parts, or any part with a model-written
 * or unrecorded scheme, is false.
 */
export function markSchemeFromUpload(question: Pick<Question, "parts">): boolean {
  return question.parts.length > 0 && question.parts.every((part) => part.markSchemeSource === "uploaded-scheme");
}
