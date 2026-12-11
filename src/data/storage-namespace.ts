import { deleteMeta, readMeta, writeMeta } from "./db";

/** Revise-owned metadata keys. These are shared-origin names, not private globals. */
export const REVISE_META_KEYS = {
  lastPullAt: "revise.lastPullAt.v1",
  onboardedAt: "revise.onboardedAt.v1",
  seedVersion: "revise.seedVersion.v1",
  revisionCheckpoint: "revise.revisionCheckpoint.v1",
  experimentAssignment: "revise.experimentAssignment.v1",
  /** Random study identity, deliberately unrelated to account/user ids. */
  experimentParticipantId: "revise.experimentParticipantId.v1",
  pilotParticipantId: "revise.pilotParticipantId.v1",
  experimentEvents: "revise.experimentEvents.v1",
  funnelEvents: "revise.funnelEvents.v1",
  gradePredictions: "revise.gradePredictions.v1",
  gradeActuals: "revise.gradeActuals.v1",
  revisionTwin: "revise.revisionTwin.v1",
  /** Sat papers with their sit-time prediction frozen in (outcome feedback loop). */
  paperOutcomes: "revise.paperOutcomes.v1",
  /** Immediate, transfer and delayed-retention evidence for interventions. */
  interventionOutcomes: "revise.interventionOutcomes.v1",
  /** Highest applied level of the cnt: content-id namespacing migration. */
  contentIdMigration: "revise.contentIdMigration.v1",
  /** One adaptive session run: executed steps + outcomes, for resumable replanning. */
  adaptiveRun: "revise.adaptiveRun.v1",
  /** Stable per-device identity (id + label) used to order concurrent edits. */
  device: "revise.device.v1",
  /** Per-device Lamport counter — the logical clock behind sync ordering. */
  lamport: "revise.lamport.v1",
  /** Per-entity pull cursors for keyset pagination — resume points per table. */
  pullCursors: "revise.pullCursors.v1",
  /** An AI consent change made on this device that the server has not confirmed yet. */
  aiConsentPending: "revise.aiConsentPending.v1",
  /** Last verified human-verification ledger fetched from /api/review-ledger (reviewer portal approvals). */
  runtimeReviewLedger: "revise.runtimeReviewLedger.v1",
  /** Unfinished quick-diagnostic runs by subject, so a reload resumes the same questions. */
  quickDiagnosticRuns: "revise.quickDiagnosticRuns.v1",
  /** In-progress first-run setup, kept on this device until onboarding succeeds. */
  onboardingDraft: "revise.onboardingDraft.v1",
  /** Push backoff after a transient sync failure (consecutive failures + next attempt time). */
  outboxBackoff: "revise.outboxBackoff.v1",
  /** Result of the last navigator.storage.persist() request on this device. */
  storagePersistence: "revise.storagePersistence.v1",
  /** Personal bests for the Match game, keyed by card selection. */
  matchRecords: "revise.matchRecords.v1",
} as const;

// New keys have no legacy spelling; lookups fall back gracefully.

const LEGACY_KEYS = {
  lastPullAt: "lastPullAt",
  onboardedAt: "onboardedAt",
  seedVersion: "seedVersion",
  revisionCheckpoint: "revisionCheckpoint",
} as Partial<Record<keyof typeof REVISE_META_KEYS, string>>;

// device and lamport have no legacy spelling; they were introduced with the
// namespaced keys already in place.

/** Read a namespaced key and migrate its old unprefixed spelling once. */
export async function readReviseMeta<T>(name: keyof typeof REVISE_META_KEYS): Promise<T | undefined> {
  const currentKey = REVISE_META_KEYS[name];
  const current = await readMeta<T>(currentKey);
  if (current !== undefined) return current;

  const legacyKey = LEGACY_KEYS[name];
  const legacy = legacyKey ? await readMeta<T>(legacyKey) : undefined;
  if (legacy === undefined) return undefined;
  await writeMeta(currentKey, legacy);
  if (legacyKey) await deleteMeta(legacyKey);
  return legacy;
}

export async function writeReviseMeta(name: keyof typeof REVISE_META_KEYS, value: unknown): Promise<void> {
  await writeMeta(REVISE_META_KEYS[name], value);
}

/** Account-scoped metadata used for onboarding and sync cursors. */
function userMetaKey(name: keyof typeof REVISE_META_KEYS, userId: string): string {
  return `${REVISE_META_KEYS[name]}::user:${userId}`;
}

export async function readReviseUserMeta<T>(name: keyof typeof REVISE_META_KEYS, userId: string): Promise<T | undefined> {
  return readMeta<T>(userMetaKey(name, userId));
}

export async function writeReviseUserMeta(name: keyof typeof REVISE_META_KEYS, userId: string, value: unknown): Promise<void> {
  await writeMeta(userMetaKey(name, userId), value);
}

export async function deleteReviseUserMeta(name: keyof typeof REVISE_META_KEYS, userId: string): Promise<void> {
  await deleteMeta(userMetaKey(name, userId));
}
