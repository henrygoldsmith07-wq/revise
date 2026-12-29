"use client";

// Three intro screens before the setup questions. Each screen carries one idea
// — what Revise does with your papers, with your weak topics and with your
// proof — over a hero built from the app's own material: a past-paper collage,
// floating topic cards and a quick-check sheet. Copy and colour are Revise's
// own (docs/ui-references.md: HephraUI study-app onboarding).
//
// Layout follows the reference: the hero fills the top half, the headline with
// one blue word sits under it, then the dots and two pill buttons pinned to
// the bottom of the phone. Every colour is a Le Studio token, so the dark
// theme flips without a `dark:` variant.

import { useState, type ReactNode } from "react";
import { CreditedIcon, DictateIcon } from "./icons";
import { cx } from "./ui";

/* The Ask pill in the hero: a quiet invitation that echoes the tutor, not a
   working input — the onboarding screens are not where a student chats. */
function AskPill() {
  return (
    <div className="elev-pop flex w-full max-w-[20.5rem] items-center gap-2.5 rounded-full border border-line bg-surface p-2 pl-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface2 text-ink2">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <span className="flex-1 truncate text-[14px] text-ink3">Ask anything…</span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-reviewsoft text-review">
        <DictateIcon size={18} aria-hidden />
      </span>
    </div>
  );
}

/* Slide 1 — the collage of real study material: a past-paper sheet with a
   lost-marks chip, a flashcard with the resistivity formula, the mark scheme
   that pays for it, and the Ask pill floating underneath. */
function PaperHero() {
  return (
    <div className="relative h-full w-full">
      <div className="intro-float absolute left-1/2 top-1 flex h-[17rem] w-[12.5rem] -translate-x-1/2 -rotate-[5deg] flex-col rounded-card border border-line bg-surface p-4 elev-pop">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink3">Past paper</p>
          <p className="text-[10.5px] font-medium tabular-nums text-ink3">Q4</p>
        </div>
        <p className="mt-1 text-[15px] font-bold leading-tight tracking-tight text-ink">Unit 2 · Electricity</p>
        <p className="mt-2 text-[11.5px] leading-snug text-ink2">Calculate the resistance of the wire.</p>
        <div className="mt-2.5 space-y-1.5" aria-hidden="true">
          <span className="block h-1.5 w-full rounded-full bg-surface2" />
          <span className="block h-1.5 w-[86%] rounded-full bg-surface2" />
          <span className="block h-1.5 w-[58%] rounded-full bg-surface2" />
        </div>
        <span className="mt-auto inline-flex w-fit items-center rounded-full bg-reviewsoft px-2.5 py-1 text-[10.5px] font-semibold text-review">
          3 marks lost
        </span>
      </div>

      <div
        className="intro-float absolute left-0 top-[7.5rem] w-[8.75rem] -rotate-[10deg] rounded-card border border-line bg-surface p-3.5 elev-card"
        style={{ animationDelay: "-2.2s" }}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink3">Flashcard</p>
        <p className="mt-1 text-[12.5px] font-semibold leading-snug text-ink">Define resistivity.</p>
        <p className="mt-2.5 rounded-lg bg-speaksoft px-2 py-2 text-center text-[13px] font-semibold tracking-tight text-speak">ρ = RA / L</p>
      </div>

      <div
        className="intro-float absolute right-0 top-[9rem] w-[9.5rem] rotate-[7deg] rounded-card border border-line bg-surface p-3.5 elev-card"
        style={{ animationDelay: "-4.4s" }}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink3">Mark scheme</p>
        <ul className="mt-2 space-y-1.5 text-[11.5px] leading-snug text-ink2">
          <li className="flex items-start gap-1.5">
            <CreditedIcon size={12} className="mt-0.5 shrink-0 text-success" aria-hidden />
            Substitution
          </li>
          <li className="flex items-start gap-1.5">
            <CreditedIcon size={12} className="mt-0.5 shrink-0 text-success" aria-hidden />
            Unit: Ω m
          </li>
        </ul>
        <p className="mt-2 text-[10px] leading-snug text-ink3">1 mark for each step.</p>
      </div>

      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[20.5rem]">
        <AskPill />
      </div>
    </div>
  );
}

const TOPIC_CARDS = [
  {
    subject: "Chemistry",
    minutes: "15 min",
    title: "Electrode potentials",
    initial: "C",
    badge: "bg-successsoft text-success",
    position: "right-0 top-0 w-[12.75rem] rotate-[4deg]",
    delay: "-1.1s",
  },
  {
    subject: "Biology",
    minutes: "12 min",
    title: "The nerve impulse",
    initial: "B",
    badge: "bg-reviewsoft text-review",
    position: "left-0 top-[5.75rem] w-[12.75rem] -rotate-[7deg]",
    delay: "-3.3s",
  },
  {
    subject: "Physics",
    minutes: "10 min",
    title: "Moments and couples",
    initial: "P",
    badge: "bg-speaksoft text-speak",
    position: "right-1 top-[11.5rem] w-[12.75rem] rotate-[3deg]",
    delay: "-5.5s",
  },
] as const;

/* Slide 2 — three floating topic cards, each with a soft-tinted initial, the
   subject and time, the topic, and the shape of the explanation under it. */
function TopicHero() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute left-1/2 top-5 h-[13.5rem] w-[15rem] -translate-x-1/2 -rotate-[2deg] rounded-card border border-line bg-surface2/70" />
      {TOPIC_CARDS.map((card) => (
        <div
          key={card.subject}
          className={cx(
            "intro-float absolute rounded-card border border-line bg-surface p-3.5 elev-pop",
            card.position,
          )}
          style={{ animationDelay: card.delay }}
        >
          <div className="flex items-center gap-2">
            <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold", card.badge)}>
              {card.initial}
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-medium text-ink3">
                {card.subject} · {card.minutes}
              </span>
              <span className="block truncate text-[12px] font-semibold leading-tight text-ink">{card.title}</span>
            </span>
          </div>
          <div className="mt-3 space-y-1.5" aria-hidden="true">
            <span className="block h-1.5 w-full rounded-full bg-surface2" />
            <span className="block h-1.5 w-[82%] rounded-full bg-surface2" />
            <span className="block h-1.5 w-[56%] rounded-full bg-surface2" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* Slide 3 — the quick-check sheet: a second page peeking behind, a grabber,
   a rotated New tag, the paper it covers, the focus-area row and a soft blue
   Start pill. */
function CheckHero() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute left-1/2 top-0 h-10 w-[70%] -translate-x-1/2 rounded-t-2xl border border-b-0 border-line bg-surface2" />
      <div className="intro-float absolute inset-x-0 top-3 mx-auto w-[19rem] rounded-card border border-line bg-surface p-5 elev-pop">
        <span className="mx-auto block h-1.5 w-12 rounded-full bg-surface2" aria-hidden="true" />
        <span className="absolute -right-2 top-3 rotate-[8deg] rounded-full bg-reviewsoft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-review elev-card">
          New
        </span>

        <p className="mt-3 text-[16px] font-bold tracking-tight text-ink">Quick check</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-speaksoft text-[13px] font-bold text-speak">
            Ph
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold leading-tight text-ink">Physics · Unit 2</span>
            <span className="block text-[11px] text-ink3">6 questions · 5–10 min</span>
          </span>
        </div>

        <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink3">Focus areas</p>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-surface2 px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-reviewsoft text-[12px] font-bold text-review">
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-semibold leading-tight text-ink">All topics</span>
            <span className="block truncate text-[10.5px] text-ink3">Covers every topic you chose</span>
          </span>
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </div>

        <span className="mt-4 block rounded-full bg-speaksoft px-3 py-2.5 text-center text-[13px] font-semibold text-speak">
          Start check
        </span>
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
    subline: "Every lost mark comes back as a note, a worked step and a question.",
    hero: <TopicHero />,
  },
  {
    id: "proof",
    before: "Know what you ",
    blue: "actually",
    after: " know",
    subline: "A fresh question with no hints, marked against the scheme, shows what stuck.",
    hero: <CheckHero />,
  },
];

export function OnboardingIntro({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index]!;
  const last = index === SLIDES.length - 1;

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-[26rem] flex-col justify-center px-5 pb-[max(env(safe-area-inset-bottom),1.75rem)] pt-5 sm:pt-8">
        <div key={slide.id} className="intro-enter relative h-[min(48dvh,25rem)] w-full shrink-0" aria-hidden="true">
          {slide.hero}
        </div>

        <div aria-live="polite">
          <div
            key={slide.id}
            id={`intro-panel-${slide.id}`}
            role="tabpanel"
            aria-labelledby={`intro-tab-${slide.id}`}
            className="intro-enter mt-5 text-center"
          >
            <h1 className="mx-auto max-w-[20rem] text-[2.25rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-ink sm:text-[2.5rem]">
              {slide.before}
              <span className="text-speak">{slide.blue}</span>
              {slide.after}
            </h1>
            <p className="mx-auto mt-3 max-w-[20.5rem] text-[0.95rem] leading-[1.5] text-ink3">{slide.subline}</p>
          </div>
        </div>

        <div className="pt-5">
          <div className="flex items-center justify-center" role="tablist" aria-label="Intro screens">
            {SLIDES.map((item, dot) => (
              <button
                key={item.id}
                id={`intro-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={dot === index}
                aria-controls={`intro-panel-${item.id}`}
                aria-label={`Screen ${dot + 1}: ${item.blue}`}
                onClick={() => setIndex(dot)}
                className="group flex h-11 w-6 min-h-11 items-center justify-center rounded-full"
              >
                <span
                  className={cx(
                    "h-1.5 rounded-full transition-all duration-300",
                    dot === index ? "w-5 bg-ink" : "w-1.5 bg-line group-hover:bg-ink3",
                  )}
                />
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            {last ? null : (
              <button
                type="button"
                onClick={onDone}
                className="press h-14 flex-[0.6] rounded-full bg-surface2 text-[0.95rem] font-semibold text-ink2 hover:text-ink"
              >
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? onDone() : setIndex(index + 1))}
              className="press h-14 flex-1 rounded-full bg-accent text-[0.95rem] font-semibold text-onaccent elev-card"
            >
              {last ? "Get started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
