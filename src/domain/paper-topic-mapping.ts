// ---------------------------------------------------------------------------
// Topic mapping for questions extracted from a past paper.
//
// The old page-level mapper always returned something: when nothing scored it
// stamped the subject's first topic on the question. That silently invented a
// topic, and every later mistake, repair plan and retest trusted the guess.
// This pure version keeps a no-match explicitly unmatched so the question can
// be shown as unclassified and filed by the learner or a reviewer instead.
// ---------------------------------------------------------------------------

import type { Id } from "./types";

export interface TopicCandidate {
  id: Id;
  title: string;
  keyPoints: readonly string[];
}

export interface TopicMapping {
  status: "mapped" | "unmatched";
  topicIds: Id[];
  reason: string;
}

const MIN_SCORE = 0.02;

/** Cheap, deterministic token overlap against a topic's title and key points. */
export function mapExtractedTopics(
  topics: readonly TopicCandidate[],
  tokenise: (text: string) => Set<string>,
  text: string,
  limit = 2,
): TopicMapping {
  const words = tokenise(text);
  const scored = topics
    .map((topic) => {
      const terms = tokenise(`${topic.title} ${topic.keyPoints.join(" ")}`);
      let overlap = 0;
      for (const term of terms) if (words.has(term)) overlap++;
      return { id: topic.id, score: overlap / Math.max(8, terms.size) };
    })
    .filter((row) => row.score > MIN_SCORE)
    .sort((a, b) => b.score - a.score);
  const picked = scored.slice(0, limit).map((row) => row.id);
  if (picked.length) {
    return { status: "mapped", topicIds: picked, reason: `Mapped to ${picked.join(", ")} by term overlap.` };
  }
  return {
    status: "unmatched",
    topicIds: [],
    reason: "No topic matched the extracted question, so it stays unclassified rather than being filed under a guessed topic.",
  };
}

/**
 * Build the quality-gate topic context for an extracted question. A mapped
 * question may be assessed against its topic; an unmatched one must not be
 * assessed against a fabricated topic, so the caller gets `null`.
 */
export function topicForExtracted<T>(
  mapping: TopicMapping,
  getTopic: (id: Id) => T | null | undefined,
): T | null {
  if (mapping.status !== "mapped" || !mapping.topicIds.length) return null;
  return getTopic(mapping.topicIds[0]!) ?? null;
}
