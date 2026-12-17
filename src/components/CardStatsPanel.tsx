"use client";

import { useMemo } from "react";
import { cardStats, deckStats, retentionVerdict } from "@/domain/card-stats";
import { curveStats, ForgettingCurveChart } from "./ForgettingCurve";
import type { Card, ReviewLog } from "@/domain/types";
import { Panel, Pill, ProgressBar, StatTile, cx } from "./ui";
import { countLabel } from "@/domain/plural";

// Statistics that answer a question rather than filling a dashboard: is this
// card worth keeping, and are my intervals right?

const STATE_TONE: Record<string, "success" | "review" | "danger" | undefined> = {
  mastered: "success",
  review: undefined,
  learning: "review",
  leech: "danger",
  new: undefined,
  suspended: undefined,
  buried: "review",
};

const GRADE_COLOUR: Record<string, string> = {
  again: "bg-danger",
  hard: "bg-review",
  good: "bg-accent",
  easy: "bg-success",
};

const GRADE_LABEL: Record<string, string> = {
  again: "Again",
  hard: "Hard",
  good: "Good",
  easy: "Easy",
};

// Visible legend text next to each colour swatch, so grade history is
// decipherable without colour perception (WCAG 1.4.1).
const GRADE_LEGEND = Object.entries(GRADE_LABEL) as [string, string][];

export function CardStatsPanel({ card, logs }: { card: Card; logs: ReviewLog[] }) {
  const stats = useMemo(() => cardStats(card, logs), [card, logs]);

  return (
    <div className="space-y-3">
      {/* Until the first review these numbers are FSRS defaults, not evidence
          about this card — showing them next to "nothing to measure yet" reads
          as an alarm. Measurable tiles wait for real history. */}
      {stats.history.length ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <StatTile label="Ease" value={stats.ease.toFixed(2)} sub={`difficulty ${stats.difficulty.toFixed(1)}/10`} />
          <StatTile
            label="Lapses"
            value={stats.lapses}
            sub={stats.lapses >= 4 ? "leech — rewrite it" : "times forgotten"}
            tone={stats.lapses >= 4 ? "danger" : undefined}
          />
          <StatTile label="Reviews" value={stats.reps} sub={`interval ${stats.intervalDays}d`} />
          <StatTile
            label="Recall now"
            value={`${Math.round(stats.retention * 100)}%`}
            sub={`stability ${stats.stability.toFixed(1)}d`}
            tone={stats.retention < 0.7 ? "review" : "success"}
          />
        </div>
      ) : null}

      <Panel className="card-2">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Pill tone={STATE_TONE[stats.state]}>{stats.state}</Pill>
          {stats.trueRetention != null ? (
            <Pill>{Math.round(stats.trueRetention * 100)}% recalled on this card</Pill>
          ) : null}
          {stats.medianSeconds != null ? <Pill>{stats.medianSeconds.toFixed(1)}s typical</Pill> : null}
        </div>

        {stats.history.length ? (
          <>
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-1.5">
              Review history · oldest first
            </p>
            <div className="flex gap-0.5 flex-wrap">
              {stats.history.map((entry, i) => (
                <span
                  key={i}
                  role="img"
                  aria-label={`${GRADE_LABEL[entry.grade] ?? entry.grade} on ${new Date(entry.reviewedAt).toLocaleDateString("en-GB")} (${entry.seconds.toFixed(1)}s)`}
                  title={`${new Date(entry.reviewedAt).toLocaleString("en-GB")} — ${entry.grade} (${entry.seconds.toFixed(1)}s)`}
                  className={cx("h-5 w-2 rounded-full", GRADE_COLOUR[entry.grade])}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-2.5 gap-y-1 mt-1.5 text-[10px] text-ink3">
              {GRADE_LEGEND.map(([grade, label]) => (
                <span key={grade} className="inline-flex items-center gap-1">
                  <span aria-hidden="true" className={cx("inline-block h-2 w-2 rounded-full", GRADE_COLOUR[grade])} />
                  {label}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-ink3 mt-2">
              First seen {new Date(stats.firstReviewedAt!).toLocaleDateString("en-GB")} ·{" "}
              {Math.round(stats.totalSeconds)}s spent in total
            </p>
            <div className="mt-3 text-ink">
              <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-1">When you will forget this</p>
              <ForgettingCurveChart stats={curveStats([card], new Date())} cards={[card]} now={new Date()} />
            </div>
          </>
        ) : (
          <p className="text-sm text-ink3">Never reviewed, so there is nothing to measure yet.</p>
        )}
      </Panel>
    </div>
  );
}

export function DeckStatsPanel({ cards, logs, target = 0.9 }: { cards: Card[]; logs: ReviewLog[]; target?: number }) {
  const stats = useMemo(() => deckStats(cards, logs), [cards, logs]);
  const mix = stats.gradeMix;
  const totalGrades = mix.again + mix.hard + mix.good + mix.easy;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile label="Cards" value={stats.total} sub={`${countLabel(stats.dueReviews, "review")} due · ${stats.new} new`} />
        <StatTile
          label="True retention"
          value={stats.trueRetention == null ? "—" : `${Math.round(stats.trueRetention * 100)}%`}
          sub={countLabel(stats.reviewsTotal, "review")}
          tone={
            stats.trueRetention == null ? undefined : stats.trueRetention >= target - 0.03 ? "success" : "review"
          }
        />
        <StatTile
          label="Average ease"
          value={stats.averageEase ? stats.averageEase.toFixed(2) : "—"}
          sub={stats.averageEase ? `stability ${stats.averageStability}d` : "nothing studied yet"}
        />
        <StatTile
          label="Leeches"
          value={stats.leeches}
          sub={stats.leeches ? "forgotten 4+ times" : "none"}
          tone={stats.leeches ? "danger" : undefined}
        />
      </div>

      <Panel>
        <p className="text-sm text-ink2">{retentionVerdict(stats.trueRetention, stats.reviewsTotal, target)}</p>

        <div className="mt-4 space-y-2">
          <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Card states</p>
          {(
            [
              ["Mastered", stats.mastered, "success"],
              ["In review", stats.review, "accent"],
              ["Learning", stats.learning, "review"],
              ["New", stats.new, "accent"],
              ["Suspended", stats.suspended, "danger"],
              ["Buried", stats.buried, "review"],
            ] as const
          ).map(([label, value, tone]) =>
            value > 0 ? (
              <div key={label}>
                <div className="flex justify-between text-xs text-ink3 mb-0.5">
                  <span>{label}</span>
                  <span className="tabular-nums">{value}</span>
                </div>
                <ProgressBar value={stats.total ? value / stats.total : 0} tone={tone} />
              </div>
            ) : null,
          )}
        </div>

        {totalGrades > 0 ? (
          <div className="mt-4">
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold mb-1.5">
              How you graded · {stats.hoursStudied}h studied
            </p>
            <div className="flex h-2 rounded-full overflow-hidden">
              {(["again", "hard", "good", "easy"] as const).map((grade) =>
                mix[grade] ? (
                  <span
                    key={grade}
                    className={GRADE_COLOUR[grade]}
                    style={{ width: `${(mix[grade] / totalGrades) * 100}%` }}
                    title={`${grade}: ${mix[grade]}`}
                  />
                ) : null,
              )}
            </div>
            <div className="flex gap-3 mt-1.5 text-[11px] text-ink3">
              {(["again", "hard", "good", "easy"] as const).map((grade) => (
                <span key={grade}>
                  {grade} {Math.round((mix[grade] / totalGrades) * 100)}%
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
