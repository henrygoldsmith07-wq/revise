"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

// The shared vocabulary every screen is built from. Le Studio's tokens carry
// all the colour, so nothing here needs a `dark:` variant — components stay
// readable and both themes stay correct by construction.

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function Panel({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "li";
}) {
  return <Tag className={cx("card p-4 sm:p-5", className)}>{children}</Tag>;
}

export function SectionHeading({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
        {hint ? <p className="text-xs text-ink3 mt-0.5">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

type ControlVariant = "primary" | "secondary" | "ghost";
type ControlSize = "sm" | "md";

function controlClass(variant: ControlVariant, size: ControlSize, className?: string) {
  return cx(
    "btn",
    variant === "primary" && "btn-primary",
    variant === "secondary" && "btn-secondary",
    variant === "ghost" && "btn-ghost",
    size === "sm" && "text-xs px-2.5 py-1.5",
    size === "md" && "text-sm",
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export function Button({ variant = "secondary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      {...props}
      className={controlClass(variant, size, className)}
    />
  );
}

type ButtonLinkProps = Omit<React.ComponentProps<typeof Link>, "href" | "className"> & {
  href: string;
  variant?: ControlVariant;
  size?: ControlSize;
  className?: string;
};

export function ButtonLink({ href, variant = "secondary", size = "md", className, ...props }: ButtonLinkProps) {
  return <Link href={href} {...props} className={controlClass(variant, size, className)} />;
}

export function Pill({
  children,
  tone = "neutral",
  className,
  title,
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "review" | "danger" | "speak" | "accent";
  className?: string;
  title?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "",
    success: "bg-successsoft text-success border-transparent",
    review: "bg-reviewsoft text-review border-transparent",
    danger: "bg-dangersoft text-danger border-transparent",
    speak: "bg-speaksoft text-speak border-transparent",
    accent: "bg-accentsoft text-accent border-transparent",
  };
  return (
    <span className={cx("pill", tones[tone], className)} title={title}>
      {children}
    </span>
  );
}

export function StatTile({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "success" | "review" | "danger";
}) {
  const toneClass =
    tone === "success" ? "text-success" : tone === "review" ? "text-review" : tone === "danger" ? "text-danger" : "text-ink";
  return (
    <div className="rounded-lg border border-line bg-transparent p-3 sm:p-3.5">
      <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold">{label}</p>
      <p className={cx("text-xl font-semibold tabular-nums mt-0.5", toneClass)}>{value}</p>
      {sub ? <p className="text-[11px] text-ink3 mt-0.5">{sub}</p> : null}
    </div>
  );
}

export function ProgressBar({
  value,
  label,
  tone = "accent",
  showValue = true,
}: {
  value: number;
  label?: string;
  tone?: "accent" | "success" | "review" | "danger";
  /** Set false when the surrounding text already gives a deliberately coarse figure. */
  showValue?: boolean;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const fill =
    tone === "success" ? "bg-success" : tone === "review" ? "bg-review" : tone === "danger" ? "bg-danger" : "bg-accent";
  return (
    <div>
      {label ? (
        <div className="flex justify-between text-xs text-ink3 mb-1">
          <span>{label}</span>
          {showValue ? <span className="tabular-nums">{pct}%</span> : null}
        </div>
      ) : null}
      <div
        className="h-1.5 rounded-full bg-surface2 overflow-hidden"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "progress"}
      >
        <div className={cx("h-full bar-anim rounded-full", fill)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * An empty state answers four questions: what is missing (title), why it
 * matters (body or why), what to do (action) and what happens after (after).
 */
export function EmptyState({
  title,
  body,
  why,
  action,
  after,
}: {
  title: string;
  body: string;
  /** Why the missing thing matters, when body does not already say it. */
  why?: string;
  action?: ReactNode;
  /** What happens once the learner has done it. */
  after?: string;
}) {
  return (
    <div className="card p-6 sm:p-8 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="text-sm text-ink3 mt-1 max-w-md mx-auto">{body}</p>
      {why ? <p className="text-sm text-ink3 mt-1 max-w-md mx-auto">{why}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
      {after ? <p className="text-xs text-ink3 mt-3 max-w-md mx-auto">{after}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="inline-flex card-2 card p-0.5 gap-0.5" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors",
            option.value === value ? "bg-surface text-ink elev-card" : "text-ink3 hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A labelled form field. The label is wired to the control with htmlFor/id
 * (generated when the caller does not pass one), so screen readers announce
 * it and tapping the label focuses the control; wrapping the control in the
 * `<label>` did the second but not the first, and nested controls read as
 * one field named by every control inside it. To wire the label to a control
 * inside `children`, pass `htmlFor` with that control's id; pass `labelled`
 * when the child names itself with its own aria-label.
 *
 * When the child carries its own accessible name (an element with an
 * aria-label), pass `labelled` to keep the visible caption as plain text
 * instead of a second, clashing label.
 */
export function Field({
  label,
  hint,
  children,
  htmlFor,
  labelled = false,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
  /** The child is named by its own aria-label; the caption stays plain text. */
  labelled?: boolean;
}) {
  const caption = (
    <>
      <span className="text-xs font-semibold text-ink2">{label}</span>
      {hint ? <span className="block text-[11px] text-ink3 mb-1">{hint}</span> : <span className="block h-1" />}
    </>
  );
  if (labelled) {
    return (
      <div className="block">
        {caption}
        {children}
      </div>
    );
  }
  return (
    // Without htmlFor the wrapping label names its child implicitly. A `for`
    // pointing at an id the child does not carry would override that and
    // leave the control with no accessible name.
    <label className="block" htmlFor={htmlFor}>
      {caption}
      {children}
    </label>
  );
}

// The offline note is kept as a literal here (pinned to AI_OFFLINE_NOTE by
// tests/ai-note-sentences.test.ts) so this shared component does not pull the
// AI note module and its consent/Plus imports into every route bundle.
const OFFLINE_NOTE = "You appear to be offline, so cloud AI could not be reached.";

/** Honest labelling of anything a model produced, or didn't. */
export function SourceBadge({ source, note }: { source: "ai" | "fallback"; note?: string }) {
  if (source === "ai") return <Pill tone="speak">AI generated</Pill>;
  return (
    <Pill title={note}>
      {note === OFFLINE_NOTE ? "Offline — from your device" : "From the spec content on this device"}
    </Pill>
  );
}

/** The one loading skeleton: same surface, radius and pulse everywhere. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx("block bg-surface2 animate-pulse", className ?? "rounded-md")} />;
}
