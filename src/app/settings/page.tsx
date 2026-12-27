"use client";

import { NEW_CARDS_PER_DAY_OPTIONS, newCardsPerDay } from "@/domain/scheduling";
import { DESIRED_RETENTION_OPTIONS, desiredRetention, retentionEffect, retentionLabel } from "@/domain/desired-retention";
import { resolveBrowserNotificationOptIn } from "@/domain/exam-countdown";
import { personalisedSchedulerParams } from "@/domain/fsrs-tuning";
import { exportContinuityDeletions } from "@/data/learner-history";
import { privatePilotExport } from "@/domain/pilot-export";
import { exportMarkingFlags, type MarkingFlag } from "@/domain/marking-flag";
import { listMarkingFlags } from "@/data/db";
import { readReviseUserMeta, writeReviseUserMeta } from "@/data/storage-namespace";

import { useAccount } from "@/state/account";

const ARM_LABELS: Record<string, string> = {
  revise: "Revise recommendations",
  "baseline-mastery": "Weakest-topic-first baseline",
  "baseline-overdue": "Most-overdue-first baseline",
  control: "Self-directed revision (control)",
} as const;

import { useEffect, useState } from "react";
import { aiStatus } from "@/lib/optional-ai";
import { allSubjects, gradesFor, subjectLabel } from "@/domain/curriculum";
import { loadAuthoredQuestions } from "@/data/authored-questions";
import {
  buildPortabilitySnapshot,
  deletionPreview,
  parsePortabilitySnapshot,
  portabilityFilename,
  portabilityRestorePreview,
  privacyDisclosure,
  type PortabilitySnapshot,
} from "@/domain/portability";
import { clearAll } from "@/data/db";
import { restorePortableSnapshot } from "@/data/portable-restore";
import { STORAGE_PERSISTENCE_COPY, readStoragePersistence, requestPersistentStorage, type StoragePersistenceState } from "@/data/storage-persistence";
import { exportEncryptionKey, fingerprintOfJwk, importEncryptionKey, keyFingerprint } from "@/data/e2ee";
import { getSupabase, isSupabaseConfigured } from "@/data/supabase";
import {
  discardFailedOutboxItem,
  failedOutboxItems,
  failedOutboxRecoveryItem,
  retryFailedOutboxItem,
  type FailedOutboxItemSummary,
} from "@/data/sync";
import { useStoreFields } from "@/state/store";
import { aiConsentGrantedInSettings } from "@/domain/ai-consent";
import { ACCOUNT_DELETION_CONFIRMATION, ACCOUNT_DELETION_EXPLANATION, LOCAL_ERASE_EXPLANATION } from "@/domain/account-deletion";
import { recordAiConsentChoice } from "@/ai/consent-client";
import { UNIT4_OPTIONS, isUnit4Option, type Unit4Option, type YearGroup } from "@/domain/year-group";
import { Button, Field, Panel, Pill, SectionHeading, Segmented } from "@/components/ui";
import { PlusSettings } from "@/components/PlusSettings";
import { ShareDeck } from "@/components/ShareDeck";
import { ExportDeckPanel, ImportDeckPanel } from "@/components/DeckIO";
import { UnitExamTimetable } from "@/components/UnitExamTimetable";
import { PwaInstallSettings } from "@/components/PwaInstall";
import { clearPilotQueue, flushPilotEvents, pendingPilotEvents } from "@/lib/pilot-telemetry";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function SettingsPage() {
  const store = usePageStore();
  const { settings, updateSettings } = store;
  const [ai, setAi] = useState<{ available: boolean; name: string | null } | null>(null);
  const [keyRevealed, setKeyRevealed] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [keyMessage, setKeyMessage] = useState<string | null>(null);
  const [keyText, setKeyText] = useState("");
  const [keyFp, setKeyFp] = useState<string | null>(null);
  /** Fingerprint of a pasted key that would replace this device's own, awaiting a second click. */
  const [replaceFp, setReplaceFp] = useState<string | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

  useEffect(() => {
    // The fingerprint only renders inside the enabled block, so there is
    // nothing to clear when the toggle turns off.
    if (!settings.e2eeEnabled) return;
    void keyFingerprint().then(setKeyFp);
  }, [settings.e2eeEnabled]);

  async function installPastedKey() {
    const pasted = keyInput.trim();
    const pastedFp = await fingerprintOfJwk(pasted);
    if (!pastedFp) {
      setKeyMessage("That does not look like a valid key.");
      return;
    }
    // Rows this device already encrypted stay readable only with its own key,
    // so replacing it silently could strand them on the server.
    if (keyFp && pastedFp !== keyFp && replaceFp !== pastedFp) {
      setReplaceFp(pastedFp);
      setKeyMessage(`This replaces this device's key (${keyFp}). Data it already encrypted needs that key to read, so back it up first.`);
      return;
    }
    const ok = await importEncryptionKey(pasted);
    setKeyMessage(ok ? "Key installed. Pull your data to decrypt it here." : "That does not look like a valid key.");
    if (!ok) return;
    setKeyInput("");
    setReplaceFp(null);
    // The pill and a revealed backup still describe the replaced key.
    setKeyRevealed(false);
    setKeyText("");
    void keyFingerprint().then(setKeyFp);
  }

  function revealKey() {
    if (keyRevealed) {
      setKeyRevealed(false);
      setKeyText("");
      return;
    }
    void exportEncryptionKey().then((k) => {
      setKeyText(k);
      setKeyRevealed(true);
    });
  }

  useEffect(() => {
    void aiStatus().then(setAi);
  }, []);

  // A saved opt-in is honest only while the browser still grants it. Clear
  // stale state without prompting on page load; the in-app banner is independent.
  useEffect(() => {
    if (typeof window === "undefined" || !settings.examNotifications) return;
    if ("Notification" in window && window.Notification.permission === "granted") return;
    queueMicrotask(() => setNotificationMessage("Browser notifications are not allowed right now. The Today banner still works."));
    void updateSettings({ examNotifications: false });
  }, [settings.examNotifications, updateSettings]);

  // U can describe an outcome, but it is not a useful target. Clear any
  // previously saved U target when the student opens these settings.
  useEffect(() => {
    if (!Object.values(settings.targetGrades).includes("U")) return;
    const targetGrades = Object.fromEntries(
      Object.entries(settings.targetGrades).filter(([, grade]) => grade !== "U"),
    );
    void updateSettings({ targetGrades });
  }, [settings.targetGrades, updateSettings]);

  const totalWeeklyMinutes = settings.availability.reduce((a, row) => a + row.minutes, 0);

  async function toggleExamNotifications() {
    if (settings.examNotifications) {
      setNotificationMessage(null);
      await updateSettings({ examNotifications: false });
      return;
    }
    const permission = typeof window !== "undefined" && "Notification" in window ? window.Notification.permission : "unsupported";
    const choice = await resolveBrowserNotificationOptIn(permission, () => window.Notification.requestPermission());
    setNotificationMessage(choice.message);
    await updateSettings({ examNotifications: choice.enabled });
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-ink3 mt-0.5">Everything here changes what the planner and recommender do next.</p>
      </header>

      <section>
        <SectionHeading title="You" />
        <Panel className="space-y-3">
          <Field label="Display name">
            <input
              value={settings.displayName}
              onChange={(e) => void store.updateSettings({ displayName: e.target.value })}
              className="field text-sm"
            />
          </Field>
          <Field label="Year group" hint="Year 12 plans and quick checks start with the AS units (1 and 2) and leave A2-only topics for later." labelled>
            <Segmented
              ariaLabel="Year group"
              value={settings.yearGroup ?? "unknown"}
              onChange={(value) => void store.updateSettings({ yearGroup: value === "unknown" ? undefined : (value as YearGroup) })}
              options={[
                { value: "year-12", label: "Year 12" },
                { value: "year-13", label: "Year 13" },
                { value: "unknown", label: "Not sure" },
              ]}
            />
          </Field>
          {settings.yearGroup === "year-13" ? (
            <Field label="Unit 4 option" hint="Pick the one option your class studies. Plans, quick checks and Today then use only that option's topics." labelled>
              <Segmented
                ariaLabel="Unit 4 option"
                value={settings.unit4Option ?? "unknown"}
                onChange={(value) => void store.updateSettings({ unit4Option: isUnit4Option(value) ? value : undefined })}
                options={[
                  ...UNIT4_OPTIONS.map((o: Unit4Option) => ({ value: o, label: `Option ${o}` })),
                  { value: "unknown", label: "Not sure" },
                ]}
              />
            </Field>
          ) : null}
          <Field label="Session length" hint="How long one block of revision runs." labelled>
            <Segmented
              ariaLabel="Session length"
              value={String(settings.sessionLengthMinutes)}
              onChange={(value) => void store.updateSettings({ sessionLengthMinutes: Number(value) })}
              options={[
                { value: "15", label: "15 min" },
                { value: "25", label: "25 min" },
                { value: "40", label: "40 min" },
                { value: "60", label: "60 min" },
              ]}
            />
          </Field>
          <Field
            label="New cards per day"
            hint="The most new flashcards started in a day, across every session. Each one comes back as several reviews over the next week, so this sets tomorrow's workload."
            labelled
          >
            <Segmented
              ariaLabel="New cards per day"
              value={String(newCardsPerDay(settings.newCardsPerDay))}
              onChange={(value) => void store.updateSettings({ newCardsPerDay: Number(value) })}
              options={NEW_CARDS_PER_DAY_OPTIONS.map((count) => ({ value: String(count), label: String(count) }))}
            />
          </Field>
          <DesiredRetentionField
            value={desiredRetention(settings.desiredRetention)}
            suggestion={personalisedSchedulerParams(store.forgettingCalibration)?.request_retention ?? null}
            reason={store.forgettingCalibration.suggestion?.reason ?? null}
            onChange={(value) => void store.updateSettings({ desiredRetention: value })}
          />
        </Panel>
      </section>

      <section>
        <SectionHeading
          title="Exam countdown"
          hint="One-time heads-up when a subject enters the timed-paper fortnight."
        />
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink">Send a browser notification when a subject is 14 days from an exam</p>
              <p className="text-[11px] text-ink3 mt-0.5">
                Today always shows a one-time banner. Timed papers and weak-topic retests now beat opening new topics.
                This optional browser alert appears only when your browser allows it. Neither repeats for the same run-up.
              </p>
            </div>
            <Button
              size="sm"
              variant={settings.examNotifications ? "primary" : "secondary"}
              aria-pressed={Boolean(settings.examNotifications)}
              onClick={() => void toggleExamNotifications()}
            >
              {settings.examNotifications ? "On" : "Off"}
            </Button>
          </div>
          {notificationMessage ? <p role="status" className="text-xs text-ink2 mt-3">{notificationMessage}</p> : null}
        </Panel>
      </section>

      <UnitExamTimetable
        subjectIds={settings.subjectIds}
        exams={store.examDates}
        userId={store.userId}
        yearGroup={settings.yearGroup}
        onSave={store.upsertExamDate}
        onRemove={store.removeExamDate}
        onChanged={() => void store.regeneratePlan()}
      />

      <section>
        <SectionHeading title="Subjects" hint="Only these are planned, recommended and predicted." />
        <Panel>
          {[
            { title: "Spec-checked", list: allSubjects().filter((s) => s.contentTier === "flagship") },
            { title: "Reference (not spec-checked)", list: allSubjects().filter((s) => s.contentTier !== "flagship") },
          ].map((group) => (
            <div key={group.title} className="mb-4 last:mb-0">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-2">{group.title}</p>
              <ul className="space-y-2">
                {group.list.map((subject) => {
                  const on = settings.subjectIds.includes(subject.id);
                  const grades = gradesFor(subject.id).filter((grade) => grade !== "U");
                  return (
                    <li key={subject.id} className="flex items-center justify-between gap-3 max-sm:flex-wrap">
                      <div className="min-w-0">
                        <p className="text-sm text-ink">{subject.name}</p>
                        <p className="text-[11px] text-ink3 truncate">
                          {subjectLabel(subject.id)}
                          {subject.specCode ? ` · ${subject.specCode}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 max-sm:w-full max-sm:flex-wrap">
                        {on && grades.length ? (
                          <Segmented
                            ariaLabel={`Target grade for ${subject.name}`}
                            value={settings.targetGrades[subject.id] ?? ""}
                            onChange={(grade) =>
                              void store.updateSettings({
                                targetGrades: { ...settings.targetGrades, [subject.id]: grade },
                              })
                            }
                            options={grades.map((g) => ({ value: g, label: g }))}
                          />
                        ) : null}
                        <Button
                          size="sm"
                          variant={on ? "primary" : "secondary"}
                          onClick={() =>
                            void store.updateSettings({
                              subjectIds: on
                                ? settings.subjectIds.filter((id) => id !== subject.id)
                                : [...settings.subjectIds, subject.id],
                            })
                          }
                        >
                          {on ? "Taking" : "Add"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </Panel>
      </section>

      <section>
        <SectionHeading
          title="Available study time"
          hint={`${Math.round(totalWeeklyMinutes / 60)} hours a week. The planner never schedules more than this.`}
        />
        <Panel>
          <ul className="space-y-2.5">
            {WEEKDAYS.map((name, weekday) => {
              const minutes = settings.availability.find((a) => a.weekday === weekday)?.minutes ?? 0;
              return (
                <li key={weekday} className="flex items-center gap-3">
                  <span className="text-sm text-ink2 w-24 shrink-0">{name}</span>
                  <input
                    type="range"
                    min={0}
                    max={300}
                    step={15}
                    value={minutes}
                    onChange={(e) =>
                      void store.updateSettings({
                        availability: WEEKDAYS.map((_, day) => ({
                          weekday: day,
                          minutes:
                            day === weekday
                              ? Number(e.target.value)
                              : (settings.availability.find((a) => a.weekday === day)?.minutes ?? 0),
                        })),
                      })
                    }
                    className="flex-1 accent-[var(--accent)]"
                    aria-label={`${name} study minutes`}
                  />
                  <span className="text-xs text-ink3 tabular-nums w-16 text-right">
                    {minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : "none"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Button className="mt-4" onClick={() => void store.regeneratePlan()}>
            Rebuild plan with these hours
          </Button>
        </Panel>
      </section>

      <PwaInstallSettings />

      <section>
        <SectionHeading title="Appearance and accessibility" />
        <Panel className="space-y-4">
          <Field label="Theme" labelled>
            <Segmented
              ariaLabel="Theme"
              value={settings.theme}
              onChange={(value) => {
                void store.updateSettings({ theme: value as "light" | "dark" | "system" });
                // Mirrored to localStorage so the pre-paint script in the
                // layout picks the right theme on the next cold load.
                try {
                  localStorage.setItem("revise.theme", value);
                } catch {
                  /* private browsing — the in-app preference still applies */
                }
              }}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ]}
            />
          </Field>
          <ul className="space-y-2">
            {(
              [
                ["largeText", "Larger text", "Scales the whole interface up by 12.5%."],
                ["dyslexiaFont", "Dyslexia-friendly text", "Wider spacing and a rounder typeface."],
                ["highContrast", "High contrast", "Maximum contrast between text and background."],
                ["reduceMotion", "Reduce motion", "Removes animation and transitions."],
              ] as const
            ).map(([key, label, hint]) => (
              <li key={key} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-ink">{label}</p>
                  <p className="text-[11px] text-ink3">{hint}</p>
                </div>
                <Button
                  size="sm"
                  variant={settings.accessibility[key] ? "primary" : "secondary"}
                  aria-pressed={settings.accessibility[key]}
                  onClick={() =>
                    void store.updateSettings({
                      accessibility: { ...settings.accessibility, [key]: !settings.accessibility[key] },
                    })
                  }
                >
                  {settings.accessibility[key] ? "On" : "Off"}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <AiConsentSection ai={ai} />
      <PlusSettings />

      <Account />

      <FailedSyncRecovery />

      <DataControls />

      <section>
        <SectionHeading title="Sync encryption" hint="End-to-end encryption for everything that leaves this device." />
        <Panel>
          {!isSupabaseConfigured ? (
            <p className="mb-3 rounded-lg border border-line bg-surface2/60 px-3 py-2 text-[11px] text-ink3">
              Accounts and sync are not switched on yet, so nothing leaves this device. This setting applies when sync
              is on.
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink">Encrypt synced data (AES-GCM)</p>
              <p className="text-[11px] text-ink3 mt-0.5">
                When on, every card, answer and review is encrypted with a key generated on this device before it
                reaches the sync server. The server stores opaque ciphertext: a database breach yields nothing
                readable. Turn it on per device; the key never leaves unless you export it below.
              </p>
            </div>
            <Button
              size="sm"
              variant={settings.e2eeEnabled ? "primary" : "secondary"}
              aria-pressed={Boolean(settings.e2eeEnabled)}
              onClick={() => void store.updateSettings({ e2eeEnabled: !settings.e2eeEnabled })}
            >
              {settings.e2eeEnabled ? "On" : "Off"}
            </Button>
          </div>
          {settings.e2eeEnabled ? (
            <div className="mt-4 pt-3 border-t border-line space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Pill title="First 16 hex digits of the SHA-256 key fingerprint — confirms two devices hold the same key">
                  Key fingerprint: {keyFp ?? "…"}
                </Pill>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => void revealKey()}>
                  {keyRevealed ? "Hide key" : "Back up key"}
                </Button>
                {keyRevealed ? (
                  <textarea
                    readOnly
                    value={keyText}
                    rows={2}
                    aria-label="Your encryption key — copy it somewhere safe"
                    className="w-full card card-2 p-2 text-[10px] font-mono break-all"
                  />
                ) : null}
              </div>
              <div>
                <p className="text-[11px] text-ink3 mb-1">
                  Restoring on a new device: paste the key from your backup, then pull your data.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="password"
                    value={keyInput}
                    onChange={(e) => {
                      setKeyInput(e.target.value);
                      setReplaceFp(null);
                    }}
                    placeholder="Paste a backed-up key"
                    aria-label="Paste a backed-up encryption key"
                    className="flex-1 min-w-0 card p-2 text-xs font-mono"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!keyInput.trim()}
                    onClick={() => void installPastedKey()}
                  >
                    {replaceFp ? "Replace key" : "Use key"}
                  </Button>
                </div>
                {keyMessage ? (
                  <p className="text-[11px] text-ink2 mt-1" role="status">
                    {keyMessage}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </Panel>
      </section>

      <section>
        <SectionHeading title="On-device marking" hint="Optional. Keeps grading working when the AI service is down." />
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink">Grade answers with the on-device model</p>
              <p className="text-[11px] text-ink3 mt-0.5">
                When cloud AI is unreachable, a small language model running in this browser (WebGPU) can
                grade practice answers instead. The first use downloads about 2GB of model weights once; nothing is
                sent anywhere. Cloud AI is still preferred whenever it is reachable.
              </p>
            </div>
            <Button
              size="sm"
              variant={settings.localAiMarking ? "primary" : "secondary"}
              aria-pressed={Boolean(settings.localAiMarking)}
              onClick={() => void store.updateSettings({ localAiMarking: !settings.localAiMarking })}
            >
              {settings.localAiMarking ? "On" : "Off"}
            </Button>
          </div>
        </Panel>
      </section>

      <section>
        <SectionHeading title="Pulse" hint="Off by default. Nothing is shared until you switch it on." />
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink">Share study history with Pulse</p>
              <p className="text-[11px] text-ink3 mt-0.5">
                {isSupabaseConfigured
                  ? "When on, Pulse can connect to this account and correlate your reviews and attempts with outcomes like mood or study accuracy. Turning it off revokes access immediately — Pulse is refused at the source until it is switched back on."
                  : "Accounts are not switched on yet, so Pulse cannot connect to this device and nothing is shared. When accounts are on, Pulse can connect to your account and correlate your reviews and attempts with outcomes like mood or study accuracy."}
                {isSupabaseConfigured && settings.e2eeEnabled ? " Sync encryption is on, so the server cannot read your history and Pulse cannot connect until you turn encryption off." : ""}
              </p>
            </div>
            <Button
              size="sm"
              variant={settings.pulseEnabled ? "primary" : "secondary"}
              aria-pressed={settings.pulseEnabled}
              onClick={() => void store.updateSettings({ pulseEnabled: !settings.pulseEnabled })}
            >
              {settings.pulseEnabled ? "On" : "Off"}
            </Button>
          </div>
        </Panel>
      </section>

      <section>
        <SectionHeading title="Official papers" hint="Off by default. Your uploads stay practice-only until you switch this on." />
        <Panel className="space-y-3">
          <p className="text-xs text-ink2">
            When on, an uploaded paper whose file matches an official WJEC paper can have its
            questions confirmed against the paper, and those confirmations can count toward proof
            for you only. This never affects shared trust, coverage or any other learner. Only
            switch this on if the WJEC terms permit your use of the paper.
          </p>
          <label className="flex items-start gap-2 text-xs text-ink2 max-sm:min-h-11">
            <input
              type="checkbox"
              checked={settings.officialPaperTermsConfirmed === true}
              onChange={(e) => void store.updateSettings({
                officialPaperTermsConfirmed: e.target.checked,
                ...(e.target.checked ? {} : { officialPaperTrust: false }),
              })}
              className="mt-0.5"
            />
            <span>I confirm the WJEC terms permit my use of official papers in this way.</span>
          </label>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-ink">Count confirmed official-paper matches toward proof</p>
            <Button
              size="sm"
              variant={settings.officialPaperTrust ? "primary" : "secondary"}
              aria-pressed={!!settings.officialPaperTrust}
              disabled={settings.officialPaperTermsConfirmed !== true}
              onClick={() => void store.updateSettings({ officialPaperTrust: !settings.officialPaperTrust })}
            >
              {settings.officialPaperTrust ? "On" : "Off"}
            </Button>
          </div>
        </Panel>
      </section>

      <section>
        <SectionHeading title="Privacy" hint="What leaves this device, and what never does." />
        <Panel>
          <ul className="text-xs text-ink2 space-y-1 list-disc list-inside">
            {privacyDisclosure(isSupabaseConfigured).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

        </Panel>
      </section>
    </div>
  );
}

/**
 * Per-learner AI consent. Off by default; turning it on is an explicit choice
 * recorded on this device and on the server, and the server refuses every AI
 * request without it. Turning it off stops the next request immediately and
 * discards anything queued for an AI re-grade.
 */
function AiConsentSection({ ai }: { ai: { available: boolean; name: string | null } | null }) {
  const store = usePageStore();
  const enabled = aiConsentGrantedInSettings(store.settings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function choose(next: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      const { serverConfirmed } = await recordAiConsentChoice({ userId: store.userId, enabled: next, updateSettings: store.updateSettings });
      setMessage(
        next
          ? !isSupabaseConfigured
            ? "AI features are on for this device."
            : serverConfirmed
              ? "AI features are on for this account."
              : "AI features are on for this device. Your account will be updated when you are back online; until then the server keeps refusing AI requests."
          : serverConfirmed
            ? "AI features are off. Nothing more is sent to the AI service, and queued re-grades were discarded."
            : "AI features are off on this device. Your account will be updated when you are back online.",
      );
    } catch {
      setMessage("That change could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <SectionHeading title="AI" hint="Off unless you switch it on. The app is fully usable without it." />
      <Panel className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ink">Use AI for marking, explanations, generated questions and photo reading</p>
            <p className="text-[11px] text-ink3 mt-0.5">
              When on and cloud AI is available, the question, the mark scheme and your answer (or notes, or a photo of
              your work) are sent to the cloud AI service{ai?.available && ai.name ? ` (${ai.name})` : ""}. Names, emails, phone
              numbers, postcodes, school names and addresses are replaced with placeholders before anything is sent, and
              photo location data is removed — but a photo of your handwriting cannot be masked. Turning this off takes
              effect straight away:{" "}
              {isSupabaseConfigured ? "the server refuses AI requests for your account" : "this device stops sending AI requests"} until you switch it back on.
            </p>
          </div>
          <Button
            size="sm"
            variant={enabled ? "primary" : "secondary"}
            aria-pressed={enabled}
            disabled={busy}
            onClick={() => void choose(!enabled)}
          >
            {enabled ? "On" : "Off"}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {ai?.available ? (
            <Pill tone="success">Cloud AI available · {ai.name}</Pill>
          ) : (
            <Pill tone="review">Cloud AI not switched on</Pill>
          )}
        </div>
        <p className="text-[11px] text-ink3">
          {enabled
            ? ai?.available
              ? "AI marks are checked against the mark scheme on this device and labelled provisional when the checks disagree."
              : "Cloud AI is not switched on yet, so everything below still runs on this device."
            : "With AI off, marking uses the mark scheme on this device, explanations come from the stored specification content, and question generation serves the authored bank."}
        </p>
        {message ? <p className="text-[11px] text-ink2" role="status">{message}</p> : null}
      </Panel>
    </section>
  );
}

function Account() {
  const profile = useAccount();
  const store = usePageStore();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const user = profile.kind === "account" ? profile.email ?? profile.userId : null;

  if (!isSupabaseConfigured) {
    return (
      <section>
        <SectionHeading title="Effectiveness study" hint="Opt-in. Proves whether recommendations beat self-selected revision." />
        <Panel>
          {store.experimentArm ? (
            <div className="space-y-2">
              <p className="text-sm text-ink2">
                You are in the <strong className="text-ink">{ARM_LABELS[store.experimentArm.arm] ?? store.experimentArm.arm}</strong> arm.
                {" " }Your arm and the study&apos;s results are kept on this device only. This version of Revise runs without accounts, so they are not sent anywhere.
              </p>
              <Button variant="secondary" size="sm" onClick={() => void store.leaveExperiment()}>Leave study</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-ink2">
                Join a four-arm study comparing Revise&apos;s recommendations against self-chosen revision,
                weakest-topic-first and most-overdue-first baselines. Unseen assessments afterwards decide the winner.
              </p>
              <Button variant="primary" size="sm" onClick={() => void store.joinExperiment()}>Join the study</Button>
            </div>
          )}
        </Panel>

        <SectionHeading title="Account" />
        <Panel>
          <Pill>This device only</Pill>
          <p className="text-sm text-ink3 mt-2">
            Accounts and sync are not switched on yet, so your revision stays on this device. Everything works — cards,
            marking, planning, analytics — but nothing syncs to another device.
          </p>
        </Panel>
      </section>
    );
  }

  async function signIn() {
    const supabase = getSupabase();
    if (!supabase || !email.trim()) return;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/` },
    });
    setMessage(error ? error.message : "Check your email for a sign-in link.");
  }

  async function signOut() {
    const result = await getSupabase()?.auth.signOut();
    if (result?.error) setMessage(result.error.message);
  }

  return (
    <section>
      <SectionHeading title="Account" hint="Sync across your phone, tablet and laptop." />
      <Panel className="space-y-3">
        {user ? (
          <>
            <p className="text-sm text-ink">Signed in as {user}</p>
            <div className="flex gap-2">
              <Button onClick={() => void store.syncNow()}>Sync now</Button>
              <Button onClick={() => void signOut()}>Sign out</Button>
            </div>
            <DeleteAccount />
          </>
        ) : (
          <>
            <Field label="Email" hint="We send a one-time sign-in link — no password to forget.">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field text-sm"
                placeholder="you@example.com"
              />
            </Field>
            <Button variant="primary" onClick={() => void signIn()} disabled={!email.trim()}>
              Send sign-in link
            </Button>
          </>
        )}
        {message ? <p className="text-xs text-ink3">{message}</p> : null}
      </Panel>
    </section>
  );
}

/**
 * Server-side account deletion. Distinct from "Erase local data": this asks
 * the server to delete the account itself and everything synced to it, then
 * clears this device's copy of the account and signs out.
 */
function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const confirmed = typed === ACCOUNT_DELETION_CONFIRMATION;

  async function remove() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirm: typed }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; deleted?: boolean; code?: string };
      // The account itself is gone but the server could not confirm every row
      // was removed. Not a failure to retry: the account no longer exists, so
      // this device must still let go of it, and the user is told the residue
      // is being followed up rather than that everything is clean.
      const residue = body.deleted === true && body.code === "deleted_with_residue";
      if (!residue && (!res.ok || !body.deleted)) {
        setMessage(body.error ?? "Your account could not be deleted. Nothing on this device was changed.");
        return;
      }
      // The account is gone server-side. Remove this device's copy of it too,
      // then drop the browser session.
      await clearAll().catch(() => undefined);
      await getSupabase()?.auth.signOut().catch(() => undefined);
      setMessage(
        residue
          ? "Your account has been deleted and this device's copy cleared. Some server data could not yet be confirmed as removed; that has been logged for follow-up."
          : "Your account and its synced data have been deleted.",
      );
      window.setTimeout(() => location.replace("/"), residue ? 4000 : 800);
    } catch {
      setMessage("Your account could not be deleted because the server could not be reached. Nothing was changed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="pt-2 border-t border-line" open={open} onToggle={(event) => setOpen((event.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer text-sm font-medium text-danger">Delete account</summary>
      <p className="mt-2 text-xs text-ink2">{ACCOUNT_DELETION_EXPLANATION}</p>
      <p className="mt-1 text-[11px] text-ink3">{LOCAL_ERASE_EXPLANATION}</p>
      <Field label={`Type ${ACCOUNT_DELETION_CONFIRMATION} to confirm`}>
        <input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="field text-sm"
          autoComplete="off"
          spellCheck={false}
          aria-describedby="delete-account-status"
        />
      </Field>
      <Button className="mt-2" variant="secondary" disabled={!confirmed || busy} onClick={() => void remove()}>
        {busy ? "Deleting…" : "Permanently delete my account"}
      </Button>
      <p id="delete-account-status" className="mt-1 text-[11px] text-ink2" role="status">
        {message ?? ""}
      </p>
    </details>
  );
}

function FailedSyncRecovery() {
  const store = usePageStore();
  const [items, setItems] = useState<FailedOutboxItemSummary[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = async () => {
    const next = await failedOutboxItems(store.userId);
    setItems(next);
  };

  useEffect(() => {
    if (!store.syncStatus.enabled || store.syncStatus.failed === 0) return;
    let cancelled = false;
    void failedOutboxItems(store.userId).then((next) => {
      if (!cancelled) setItems(next);
    });
    return () => {
      cancelled = true;
    };
  }, [store.userId, store.syncStatus.enabled, store.syncStatus.failed]);

  if (!store.syncStatus.enabled || store.syncStatus.failed === 0) return null;

  return (
    <section id="sync-recovery">
      <SectionHeading
        title="Sync recovery"
        hint="These changes exhausted automatic retries. Nothing is discarded without your confirmation."
      />
      <Panel className="space-y-3">
        <p className="text-xs text-ink2">
          The local revision data is still saved. Only safe queue metadata is shown here; answer content stays hidden unless you explicitly export a recovery record.
        </p>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-line bg-surface2 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {item.entity} · {item.op}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink3">
                    {item.attempts} failed attempts · queued {new Date(item.queuedAt).toLocaleString("en-GB")}
                  </p>
                  {item.lastError ? (
                    <p className="mt-1 max-w-xl text-[11px] text-danger">
                      {item.lastError.slice(0, 180)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setMessage(null);
                      void retryFailedOutboxItem(item.id, store.userId).then(async (retried) => {
                        if (!retried) {
                          setMessage("That failed change is no longer available to retry.");
                          await refresh();
                          return;
                        }
                        setMessage("Retry enabled. Running sync now…");
                        await store.syncNow();
                        await refresh();
                      });
                    }}
                  >
                    Retry
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setMessage(null);
                      void failedOutboxRecoveryItem(item.id, store.userId).then((record) => {
                        if (!record) {
                          setMessage("That recovery record is no longer available.");
                          return;
                        }
                        const blob = new Blob(
                          [JSON.stringify({ app: "revise", kind: "failed-sync-recovery", exportedAt: new Date().toISOString(), record }, null, 2)],
                          { type: "application/json" },
                        );
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.href = url;
                        link.download = `revise-failed-sync-${item.entity}-${item.id.slice(0, 8)}.json`;
                        link.click();
                        URL.revokeObjectURL(url);
                        setMessage("Private recovery record exported. It may contain revision content; store it securely.");
                      });
                    }}
                  >
                    Export
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const ok = confirm(
                        "Discard this queued sync mutation? The local study record remains on this device, but this specific change will no longer be sent to the server.",
                      );
                      if (!ok) return;
                      void discardFailedOutboxItem(item.id, store.userId).then(async (discarded) => {
                        setMessage(discarded ? "Queued mutation discarded." : "That failed change was already gone.");
                        await refresh();
                      });
                    }}
                  >
                    Discard queued change
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {message ? <p className="text-xs text-ink2" role="status">{message}</p> : null}
      </Panel>
    </section>
  );
}

function PilotTelemetryToggle() {
  const store = usePageStore();
  const enabled = store.settings.pilotTelemetry === true;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Read once on mount (account switches remount this section), then refreshed
  // after this panel's own actions — never from an effect.
  const [pending, setPending] = useState(() => pendingPilotEvents(store.userId));

  async function choose(next: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      await store.updateSettings({ pilotTelemetry: next });
      if (!next) {
        // Opt-out takes effect immediately: nothing queued is sent afterwards.
        clearPilotQueue(store.userId);
        setPending(0);
        setMessage("Pilot telemetry is off. Queued events were discarded unsent.");
      } else {
        const result = await flushPilotEvents(store.userId);
        setPending(result.kept);
        setMessage(
          result.sent > 0
            ? `Pilot telemetry is on. ${result.sent} queued event${result.sent === 1 ? "" : "s"} sent.`
            : "Pilot telemetry is on. Events will be sent when you are online and signed in.",
        );
      }
    } catch {
      setMessage("That change could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2 space-y-2">
      <p className="text-sm text-ink2">
        For an agreed learner pilot. When on, Revise sends outcome counts — diagnostic
        completions, started recommendations, recovered marks, completed proofs, time from first
        loss to proof, and proof blocked by supply. Each event carries a subject name and numbers
        only: no answers, no marks detail, no free text. It is not anonymous: events are stored
        against your account so the pilot team can follow one learner over time, and deleting your
        account deletes them. Signed-in learners only; nothing is readable back by any device.
        {pending > 0 ? ` ${pending} event${pending === 1 ? "" : "s"} waiting on this device.` : ""}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant={enabled ? "primary" : "secondary"} aria-pressed={enabled} disabled={busy} onClick={() => void choose(!enabled)}>
          {enabled ? "On" : "Off"}
        </Button>
      </div>
      {message ? <p className="text-xs text-ink2" role="status">{message}</p> : null}
    </div>
  );
}

/** Whether the browser has agreed to keep this device's copy (navigator.storage.persist). */
function StoragePersistenceRow() {
  const [state, setState] = useState<StoragePersistenceState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void readStoragePersistence().then((next) => { if (live) setState(next); }).catch(() => undefined);
    return () => { live = false; };
  }, []);
  if (!state) return null;
  const copy = STORAGE_PERSISTENCE_COPY[state];
  return (
    <div className="flex flex-wrap items-start justify-between gap-2" data-storage-persistence={state}>
      <div>
        <p className="text-sm font-medium text-ink2">
          Storage on this device: <span className="text-ink">{copy.label}</span>
        </p>
        <p className="text-[11px] text-ink3">{copy.explanation}</p>
      </div>
      {state === "best-effort" ? (
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void requestPersistentStorage()
              .then(setState)
              .catch(() => undefined)
              .finally(() => setBusy(false));
          }}
        >
          Ask the browser to keep it
        </Button>
      ) : null}
    </div>
  );
}

function DataControls() {
  const store = usePageStore();
  const filename = portabilityFilename(store.userId);
  const [pendingRestore, setPendingRestore] = useState<PortabilitySnapshot | null>(null);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);
  const [pilotConsent, setPilotConsent] = useState(false);
  // Read straight from IndexedDB rather than through the store snapshot: a
  // disputed mark is device-local by design and has no place in the sync graph.
  const [markingFlags, setMarkingFlags] = useState<readonly MarkingFlag[]>([]);
  useEffect(() => {
    let live = true;
    void listMarkingFlags(store.userId)
      .then((rows) => { if (live) setMarkingFlags(rows); })
      .catch(() => undefined);
    return () => { live = false; };
  }, [store.userId]);
  const restorePreview = pendingRestore ? portabilityRestorePreview(pendingRestore) : null;
  const preview = deletionPreview(
    [
      { store: "cards", count: store.cards.length },
      { store: "reviewLogs", count: store.reviewLogs.length },
      { store: "attempts", count: store.attempts.length },
      { store: "mistakes", count: store.mistakes.length },
      { store: "plannedSessions", count: store.plannedSessions.length },
      { store: "examDates", count: store.examDates.length },
      { store: "gradePredictions", count: store.gradePredictionLog.filter((row) => row.anonId === store.userId).length },
      { store: "gradeActuals", count: store.gradeActuals.filter((row) => row.anonId === store.userId).length },
      { store: "papers", count: store.papers.length },
      { store: "questions", count: store.questions.length },
    ],
    store.cards.filter((c) => c.origin === "manual" || c.origin === "mistake").length,
  );

  return (
    <section>
      <SectionHeading title="Data" hint="Portable, private, and yours to delete." />
      <details className="mb-3">
        <summary className="cursor-pointer text-sm font-medium text-ink2">Share or import cards</summary>
        <p className="mt-2 text-sm text-ink2">
          Send a small deck as a link, or any deck as a file. A link carries the cards in the URL itself, so it never
          touches a server; larger decks travel as a file. Imports are previewed before anything is saved.
        </p>
        <div className="mt-3 space-y-3">
          <ShareDeck
            cards={store.cards}
            name={subjectLabel(store.settings.subjectIds[0] ?? "") || "Revise"}
          />
          <ExportDeckPanel
            cards={store.cards}
            defaultName={`${subjectLabel(store.settings.subjectIds[0] ?? "") || "Revise"} deck`}
          />
          <ImportDeckPanel />
        </div>
      </details>
      <Panel className="space-y-3">
        <StoragePersistenceRow />
        <details>
          <summary className="cursor-pointer text-sm font-medium text-ink2">Pilot evidence export</summary>
          <p className="mt-2 text-sm text-ink2">For an agreed learner pilot. This saves a private local file with activity dates, marks and progress under a random ID. Answers, feedback and account details are excluded. Choose whether to share the file with your pilot organiser.</p>
          <label className="mt-2 flex items-center gap-2 text-sm max-sm:min-h-11"><input type="checkbox" checked={pilotConsent} onChange={event => setPilotConsent(event.target.checked)} />I agree to export my pilot evidence</label>
          <Button className="mt-2" disabled={!pilotConsent} onClick={() => {
            void (async () => {
              let anonId = await readReviseUserMeta<string>("pilotParticipantId", store.userId);
              if (!anonId) { anonId = crypto.randomUUID(); await writeReviseUserMeta("pilotParticipantId", store.userId, anonId); }
              const payload = privatePilotExport({ userId: store.userId, anonId, capturedAt: new Date().toISOString(), events: store.funnelEvents, attempts: store.attempts, mistakes: store.mistakes });
              const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
              const link = document.createElement("a"); link.href = url; link.download = `revise-pilot-${anonId}.json`; link.click(); URL.revokeObjectURL(url);
              setRestoreMessage("Pilot evidence saved locally. Sharing is your choice.");
            })().catch(error => setRestoreMessage(error instanceof Error ? error.message : "Pilot export failed."));
          }}>Export pilot evidence</Button>
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-ink2">Pilot telemetry (outcome events, linked to your account)</summary>
          <PilotTelemetryToggle />
        </details>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-ink2">Disputed marks ({markingFlags.length})</summary>
          <p className="mt-2 text-sm text-ink2">
            Marks you flagged as wrong, one per mark. These stay on this device until you export them.
            Unlike the pilot export above, this file <strong>does</strong> contain your answer text and
            anything you typed — a marker cannot check a disputed mark without them. Send it only to a
            teacher you trust, and only after they ask for it.
          </p>
          {markingFlags.length === 0 ? (
            <p className="mt-2 text-sm text-ink3">You have not flagged any marks yet.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-xs text-ink3">
              {markingFlags.slice(0, 10).map((flag) => (
                <li key={flag.id}>
                  {flag.awarded ?? 0}/{flag.max} — {flag.reason ? flag.reason.replace(/-/g, " ") : "no reason given"}
                </li>
              ))}
              {markingFlags.length > 10 ? <li>…and {markingFlags.length - 10} more.</li> : null}
            </ul>
          )}
          <Button className="mt-2" disabled={!markingFlags.length} onClick={() => {
            void (async () => {
              // The bank is loaded on demand (and is already in memory once the store has booted).
              const seedQuestions = await loadAuthoredQuestions();
              const anonId = crypto.randomUUID();
              const payload = exportMarkingFlags({
                userId: store.userId,
                anonId,
                flags: markingFlags,
                capturedAt: new Date().toISOString(),
                questionOf: (questionId) => {
                  const question = seedQuestions.find((q: { id: string }) => q.id === questionId);
                  if (!question) return null;
                  return {
                    questionText: question.stem,
                    markScheme: question.parts.flatMap((part) => part.markScheme),
                    maximumMarks: question.totalMarks,
                    topicId: question.topicIds[0] ?? question.subjectId,
                    specification: question.specVersion ?? "unmapped",
                  };
                },
              });
              const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
              const link = document.createElement("a"); link.href = url; link.download = `revise-marking-evidence-${anonId}.json`; link.click(); URL.revokeObjectURL(url);
              setRestoreMessage("Disputed marks saved locally. Nothing has been sent anywhere.");
            })().catch(error => setRestoreMessage(error instanceof Error ? error.message : "Marking evidence export failed."));
          }}>Export disputed marks</Button>
        </details>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => { void exportDataPortable(store, filename).catch(error => setRestoreMessage(error instanceof Error ? error.message : "Export failed.")); }}>Export portable snapshot</Button>
          <Button onClick={() => exportDataLegacy(store)}>Export legacy JSON</Button>
          <label className="inline-flex min-h-9 max-sm:min-h-11 cursor-pointer items-center rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-surface2">
            Choose snapshot to restore
            <input
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setRestoreMessage(null);
                void file.text().then((text) => {
                  const parsed = parsePortabilitySnapshot(text);
                  if (!parsed.snapshot) {
                    setPendingRestore(null);
                    setRestoreMessage(parsed.warnings.join(" "));
                    return;
                  }
                  setPendingRestore(parsed.snapshot);
                  const restore = portabilityRestorePreview(parsed.snapshot);
                  setRestoreMessage(
                    restore.fullRestoreSupported
                      ? "Snapshot validated at the file level. Review the counts below before replacing this device profile."
                      : restore.reason,
                  );
                }).catch(() => {
                  setPendingRestore(null);
                  setRestoreMessage("Could not read that snapshot file.");
                });
              }}
            />
          </label>
          <Button
            onClick={async () => {
              const ok = confirm(`${preview.warning}\n\nErase every row on this device? This cannot be undone.`);
              if (!ok) return;
              await clearAll();
              location.reload();
            }}
          >
            Erase local data
          </Button>
        </div>
        <p className="text-[11px] text-ink3">Portable snapshot: {filename} — single-file, machine-readable, GDPR Art. 20 portable.</p>
        {restorePreview ? (
          <div className="rounded-lg border border-line bg-surface2 p-3 text-xs text-ink2">
            <p className="font-semibold text-ink">
              Restore preview · {restorePreview.counts.cards} cards · {restorePreview.counts.reviewLogs} reviews · {restorePreview.counts.attempts} attempts
            </p>
            <p className="mt-1">
              {restorePreview.counts.mistakes} mistakes · {restorePreview.counts.plannedSessions} planned sessions · {restorePreview.counts.examDates} exam dates · {restorePreview.counts.papers} papers
            </p>
            {restorePreview.fullRestoreSupported && pendingRestore ? (
              <Button
                className="mt-3"
                variant="secondary"
                onClick={() => {
                  const ok = confirm(
                    "Replace this device's current profile with the selected snapshot? The restore is transactional, but once it succeeds the previous local profile is replaced. Export the current profile first if you may need it."
                  );
                  if (!ok) return;
                  setRestoreMessage("Validating snapshot and restoring…");
                  void restorePortableSnapshot(pendingRestore, store.userId)
                    .then((result) => {
                      const dropped = result.droppedDeletions
                        ? ` ${result.droppedDeletions} deletion record${result.droppedDeletions === 1 ? " was" : "s were"} not applied because this file belongs to another account.`
                        : "";
                      setRestoreMessage(
                        `Restored ${result.restored.cards} cards, ${result.restored.reviewLogs} reviews and ${result.restored.attempts} attempts.${dropped} Reloading…`,
                      );
                      window.setTimeout(() => location.reload(), dropped ? 3000 : 300);
                    })
                    .catch((error: unknown) => {
                      setRestoreMessage(error instanceof Error ? error.message : "Restore failed. No partial restore was committed.");
                    });
                }}
              >
                Replace this device profile
              </Button>
            ) : null}
          </div>
        ) : null}
        {restoreMessage ? <p className="text-[11px] text-ink2" role="status">{restoreMessage}</p> : null}
        <p className="text-[11px] text-ink3">{preview.warning}</p>
        <p className="text-[11px] text-ink3">
          {isSupabaseConfigured
            ? `${LOCAL_ERASE_EXPLANATION} To delete the account and its server data, use Delete account under Account.`
            : "Sync is not switched on yet, so this device holds the only copy — export before erasing."}
        </p>
      </Panel>
    </section>
  );
}

async function exportDataPortable(store: ReturnType<typeof usePageStore>, filename: string) {
  const continuity = await exportContinuityDeletions(store.userId);
  const snap = buildPortabilitySnapshot({
    ...continuity,
    paperOutcomes: store.paperOutcomeLog,
    userId: store.userId,
    displayName: store.settings.displayName,
    cards: store.cards,
    // Preserve only question rows needed to make historical/custom attempts
    // intelligible after restore; untouched shipped content is reproducible.
    questions: store.questions.filter((question) =>
      question.origin !== "seed" &&
      (store.attempts.some((attempt) => attempt.questionId === question.id) ||
        store.papers.some((paper) => paper.questionIds.includes(question.id))),
    ),
    papers: store.papers,
    lessonProgress: store.lessonProgress,
    attempts: store.attempts,
    reviewLogs: store.reviewLogs,
    mistakes: store.mistakes,
    plannedSessions: store.plannedSessions,
    examDates: store.examDates,
    gradePredictions: store.gradePredictionLog.filter((row) => row.anonId === store.userId),
    gradeActuals: store.gradeActuals.filter((row) => row.anonId === store.userId),
    interventionOutcomes: store.interventionOutcomes,
    settings: store.settings,
    streak: store.streak,
  });
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportDataLegacy(store: ReturnType<typeof usePageStore>) {
  const payload = {
    exportedAt: new Date().toISOString(),
    settings: store.settings,
    streak: store.streak,
    cards: store.cards,
    reviewLogs: store.reviewLogs,
    questions: store.questions,
    attempts: store.attempts,
    mistakes: store.mistakes,
    papers: store.papers,
    plannedSessions: store.plannedSessions,
    examDates: store.examDates,
    gradePredictions: store.gradePredictionLog.filter((row) => row.anonId === store.userId),
    gradeActuals: store.gradeActuals.filter((row) => row.anonId === store.userId),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `revise-export-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Anki's FSRS "desired retention": the recall each card's next review is
 * scheduled for. Once 200 reviews show recall running well off the target,
 * the tuning check (domain/fsrs-tuning.ts) suggests a new one, which the
 * learner can take or ignore; nothing changes it for them.
 */
function DesiredRetentionField({
  value,
  suggestion,
  reason,
  onChange,
}: {
  value: number;
  suggestion: number | null;
  reason: string | null;
  onChange: (value: number) => void;
}) {
  const choices = [...new Set<number>([...DESIRED_RETENTION_OPTIONS, value])].sort((a, b) => a - b);
  const offer = suggestion !== null && desiredRetention(suggestion) !== value ? desiredRetention(suggestion) : null;
  return (
    <Field
      label="Desired retention"
      hint="How likely you are to remember a card when it comes back. Higher means you forget less but review more often."
      labelled
    >
      <Segmented
        ariaLabel="Desired retention"
        value={String(value)}
        onChange={(next) => onChange(Number(next))}
        options={choices.map((choice) => ({ value: String(choice), label: retentionLabel(choice) }))}
      />
      <p className="text-[11px] text-ink3 mt-1" aria-live="polite">{retentionEffect(value)}</p>
      {offer !== null ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink2">
          <span>{reason ?? `Your reviews suggest ${retentionLabel(offer)}.`}</span>
          <Button size="sm" variant="secondary" onClick={() => onChange(offer)}>
            Use {retentionLabel(offer)}
          </Button>
        </div>
      ) : null}
    </Field>
  );
}

function usePageStore() {
  return useStoreFields("attempts", "cards", "examDates", "removeExamDate", "upsertExamDate", "experimentArm", "forgettingCalibration", "funnelEvents", "gradeActuals", "gradePredictionLog", "paperOutcomeLog", "interventionOutcomes", "joinExperiment", "leaveExperiment", "lessonProgress", "mistakes", "papers", "plannedSessions", "questions", "regeneratePlan", "reviewLogs", "settings", "streak", "syncNow", "syncStatus", "updateSettings", "userId");
}
