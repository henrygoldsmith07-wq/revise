"use client";

// Three intro screens before the setup questions. Each screen carries one idea
// — what Revise does with your papers, with your weak topics and with your
// proof — over a hero made from the app's own material: a past paper, topic
// cards and a check card. Copy and colour are Revise's own.

import { useState, type ReactNode } from "react";
import { cx } from "./ui";

/* The Ask pill in the hero: a quiet invitation that echoes the tutor, not a
   working input — the onboarding screens are not where a student chats. */
function AskPill() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto flex w-full max-w-[17rem] items-center gap-2 rounded-full border border-line bg-surface px-2 py-1.5 shadow-[var(--shadow-md)]"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface2 text-base leading-none text-ink2">+</span>
      <span className="flex-1 truncate text-xs text-ink3">Ask anything…</span>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-review text-onaccent">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

function PaperHero() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute left-1/2 top-2 h-44 w-32 -translate-x-1/2 -rotate-6 rounded-card border border-line bg-surface p-3 shadow-[var(--shadow-md)]">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-ink3">Past paper</p>
        <p className="mt-1 text-[11px] font-semibold leading-snug text-ink">Unit 2 · Electricity</p>
        <div className="mt-2 space-y-1">
          <span className="block h-1.5 w-full rounded-full bg-surface2" />
          <span className="block h-1.5 w-4/5 rounded-full bg-surface2" />
          <span className="block h-1.5 w-3/5 rounded-full bg-surface2" />
        </div>
        <div className="mt-2 rounded-md bg-reviewsoft px-1.5 py-1 text-[9px] font-medium text-review">3 marks lost</div>
      </div>
      <div className="absolute left-3 top-14 h-28 w-24 rotate-[-10deg] rounded-card border border-line bg-surface p-2.5 shadow-[var(--shadow-sm)]">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-ink3">Flashcard</p>
        <p className="mt-1 text-[10px] leading-snug text-ink">Define resistivity.</p>
        <div className="mt-2 h-8 rounded-md bg-speaksoft" />
      </div>
      <div className="absolute right-2 top-20 h-24 w-26 rotate-[8deg] rounded-card border border-line bg-surface p-2.5 shadow-[var(--shadow-sm)]">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-ink3">Mark scheme</p>
        <p className="mt-1 text-[10px] leading-snug text-ink">Shows the substitution.</p>
        <p className="mt-1 text-[10px] leading-snug text-ink">Unit with the answer.</p>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <AskPill />
      </div>
    </div>
  );
}

const TOPIC_CARDS = [
  { subject: "Physics", minutes: "12 min", title: "Moments and couples", fill: "bg-speaksoft", dot: "text-speak" },
  { subject: "Chemistry", minutes: "15 min", title: "Electrode potentials", fill: "bg-successsoft", dot: "text-success" },
  { subject: "Biology", minutes: "10 min", title: "The nerve impulse", fill: "bg-reviewsoft", dot: "text-review" },
];

function TopicHero() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="w-full max-w-[17rem] space-y-2">
        {TOPIC_CARDS.map((card, i) => (
          <div
            key={card.subject}
            className={cx(
              "flex items-center gap-2.5 rounded-card border border-line bg-surface px-3 py-2.5 shadow-[var(--shadow-sm)]",
              i === 0 && "-rotate-2",
              i === 1 && "translate-x-2",
              i === 2 && "-rotate-1",
            )}
          >
            <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold", card.fill, card.dot)}>
              {card.subject.slice(0, 1)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[10px] text-ink3">
                {card.subject} · {card.minutes}
              </span>
              <span className="block truncate text-xs font-semibold text-ink">{card.title}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CheckHero() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="w-full max-w-[17rem] rounded-card border border-line bg-surface p-3.5 shadow-[var(--shadow-md)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">Quick check</p>
          <span className="rounded-full bg-reviewsoft px-2 py-0.5 text-[10px] font-semibold text-review">New</span>
        </div>
        <p className="mt-1 text-[11px] text-ink3">Physics · Unit 2 · 6 questions</p>
        <div className="mt-3 rounded-md bg-surface2 px-2.5 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-ink3">Focus areas</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-4 w-4 shrink-0 rounded-full bg-speaksoft" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold text-ink">All topics</span>
              <span className="block truncate text-[10px] text-ink3">Cover every topic you listed</span>
            </span>
          </div>
        </div>
        <span className="mt-3 block rounded-full bg-accent px-3 py-2 text-center text-xs font-semibold text-onaccent">Start check</span>
      </div>
    </div>
  );
}

const SLIDES: Array<{ id: string; before: string; blue: string; after: string; subline: string; hero: ReactNode }> = [
  {
    id: "papers",
    before: "Turn ",
    blue: "past papers",
    after: " into practice",
    subline: "Pick your board and subjects. Revise builds today's session from the marks you lost.",
    hero: <PaperHero />,
  },
  {
    id: "topics",
    before: "Make ",
    blue: "hard topics",
    after: " easier",
    subline: "Every lost mark comes back as a note, a worked step and a question on the same idea.",
    hero: <TopicHero />,
  },
  {
    id: "proof",
    before: "Know what ",
    blue: "actually",
    after: " you know",
    subline: "Proof is a fresh question with no hints, marked against the scheme. The rest is practice.",
    hero: <CheckHero />,
  },
];

export function OnboardingIntro({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index]!;
  const last = index === SLIDES.length - 1;

  return (
    <div className="min-h-dvh bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm flex flex-col gap-5 app-enter motion-safe:app-enter">
        <div className="relative h-60 sm:h-64" aria-hidden="true">
          {slide.hero}
        </div>

        <div className="text-center space-y-2" aria-live="polite">
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-ink">
            {slide.before}
            <span className="text-speak">{slide.blue}</span>
            {slide.after}
          </h1>
          <p className="mx-auto max-w-[21rem] text-sm leading-relaxed text-ink3">{slide.subline}</p>
        </div>

        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Intro screens">
          {SLIDES.map((item, dot) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={dot === index}
              aria-label={`Screen ${dot + 1}: ${item.blue}`}
              onClick={() => setIndex(dot)}
              className="flex h-6 w-6 items-center justify-center rounded-full"
            >
              <span className={cx("h-1.5 rounded-full transition-all", dot === index ? "w-4 bg-ink" : "w-1.5 bg-line")} />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {last ? null : (
            <button
              type="button"
              onClick={onDone}
              className="flex-1 rounded-full bg-surface2 px-4 py-3 text-sm font-semibold text-ink2 hover:text-ink"
            >
              Skip
            </button>
          )}
          <button
            type="button"
            onClick={() => (last ? onDone() : setIndex(index + 1))}
            className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-onaccent"
          >
            {last ? "Get started" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
