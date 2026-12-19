// ---------------------------------------------------------------------------
// Reading algebra WORKING as evidence for verbal process points.
//
// A scheme point like "Expands the brackets" or "Collects like terms" names a
// step, not a sentence. A script that shows the step in pure mathematics —
// "(x+2)(x-3) = x^2 - 3x + 2x - 6 = x^2 - x - 6" — contains no keyword from
// the point, so keyword coverage scores a fully correct expansion 1 of 3
// (human corpus row algebra-full-working: human 3, marker 1).
//
// This layer reads the steps off the script and credits a process point only
// when the matching step is demonstrably there:
//
//   expand  — a product-of-two-linear-brackets line matching the part's own
//             brackets, followed by an UNcollected line (one power written as
//             two separate terms) whose raw term magnitudes are exactly the
//             ones those brackets produce. Signs may slip anywhere — that is
//             what a method mark forgives — but wrong magnitudes (multiplied
//             out different brackets, dropped a cross term) earn nothing.
//   collect — an uncollected line followed by a collected line (every power
//             at most once) that merges the like terms CORRECTLY: the two
//             lines parse to the same polynomial. "3x + 2x = x" stays
//             uncredited, which is why the sign-error script earns the
//             expansion mark but not the collection mark, as the human
//             examiner did.
//
// The reader only ever ADDS evidence: a step it cannot verify is left to the
// keyword and symbolic layers, exactly as before.
// ---------------------------------------------------------------------------

import { parseExpression, type Polynomial } from "./maths-equivalence";

export interface WorkingStep {
  kind: "expand" | "collect";
  /** The script line that demonstrates the step. */
  line: string;
}

/** One raw term of a polynomial line: its power and the magnitude written. */
interface RawTerm {
  power: number;
  magnitude: number;
}

/**
 * A plain-word lead-in before the mathematics ("My answer is (x+2)(x-3)",
 * "equals x^2 - 3x …") is framing, not a term: rawTerms would otherwise read
 * its letters as stray terms. Stripped only when what follows starts like an
 * expression (a digit, bracket, sign, √, or a letter raised to a power), so
 * wording that IS the mathematics ("x squared plus three") survives.
 */
const LEADING_PROSE = /^(?:[A-Za-z'][A-Za-z'-]*\s+)+(?=[-+(√\d]|(?:[a-zA-Z]\^|\())/;

/** Lines of a script, with a leading "=" from a continued chain removed. */
function workingLines(answer: string): string[] {
  return answer
    .split(/\n|;|(?:\bthen\b|\bso\b)\s+/i)
    .map((line) => line.trim().replace(/^=\s*/, "").replace(LEADING_PROSE, ""))
    .filter((line) => line.length > 0 && /[a-z]/i.test(line));
}

/**
 * Raw terms of one line, read straight off the text so like terms the student
 * has NOT yet merged stay separate: "x^2 - 3x + 2x - 6" is four raw terms even
 * though as a polynomial it is three. Signs are dropped here on purpose (the
 * expand step is a method mark and forgives sign slips); a term's magnitude
 * must still be right.
 */
function rawTerms(line: string): RawTerm[] {
  const out: RawTerm[] = [];
  const normalised = line.replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/\*/g, "");
  const termPattern = /([+-]?)(\d+(?:\.\d+)?)?([a-zA-Z])(?:\^(-?\d+))?|([+-]?)(\d+(?:\.\d+)?)(?![a-zA-Z^])/g;
  for (const match of normalised.matchAll(termPattern)) {
    const sign = (match[1] ?? match[5] ?? "+") === "-" ? -1 : 1;
    if (match[3]) {
      const coefficient = match[2] ? Number(match[2]) : 1;
      const power = match[4] ? Number(match[4]) : 1;
      out.push({ power, magnitude: Math.abs(sign * coefficient) });
    } else if (match[6]) {
      out.push({ power: 0, magnitude: Math.abs(sign * Number(match[6])) });
    }
  }
  return out;
}

function sameRawTerms(a: readonly RawTerm[], b: readonly RawTerm[]): boolean {
  if (a.length !== b.length) return false;
  const key = (t: RawTerm) => `${t.power}:${t.magnitude}`;
  const tally = new Map<string, number>();
  for (const t of a) tally.set(key(t), (tally.get(key(t)) ?? 0) + 1);
  for (const t of b) {
    const k = key(t);
    const left = tally.get(k) ?? 0;
    if (left === 0) return false;
    tally.set(k, left - 1);
  }
  return true;
}

/** True when some power appears in two separate raw terms: like terms not yet merged. */
function isUncollected(terms: readonly RawTerm[]): boolean {
  const byPower = new Map<number, number>();
  for (const t of terms) byPower.set(t.power, (byPower.get(t.power) ?? 0) + 1);
  return [...byPower.values()].some((n) => n >= 2);
}

/** True when every power appears at most once. */
function isCollected(terms: readonly RawTerm[]): boolean {
  return !isUncollected(terms);
}

function numberf(value: { n: number; d: number } | undefined): number | null {
  return value ? value.n / value.d : null;
}

/**
 * A product of two linear brackets in one variable, with an optional scalar
 * in front: "(x+2)(x-3)", "2(x+1)(x-4)". Returns what expanding it must look
 * like BEFORE collection: the x^2 magnitude, the two separate cross-term
 * magnitudes, and the constant magnitude, all scaled by the scalar.
 */
function bracketProduct(line: string): { expected: RawTerm[]; polynomial: Polynomial } | null {
  if (!/\([^()]*[a-zA-Z][^()]*\)[^()]*\([^()]*[a-zA-Z][^()]*\)/.test(line)) return null;
  const polynomial = parseExpression(line.replace(/\s+/g, ""));
  if (!polynomial) return null;
  const groups = [...line.matchAll(/\(([^()]+)\)/g)].map((m) => m[1]!);
  if (groups.length !== 2) return null;
  const read = (factor: string): { lead: number; constant: number } | null => {
    const p = parseExpression(factor);
    if (!p) return null;
    const lead = numberf(p.get(1));
    const constant = numberf(p.get(0));
    return lead === null || constant === null ? null : { lead, constant };
  };
  const first = read(groups[0]!);
  const second = read(groups[1]!);
  if (!first || !second) return null;
  // A scalar multiplier outside the brackets ("2(x+1)(x-4)"): whatever the
  // line still says when both bracket groups are removed.
  const outside = line.replace(/\([^()]*\)/g, " ").replace(/[a-zA-Z]/g, "").trim();
  let scalar = 1;
  if (outside) {
    const parsed = parseExpression(outside);
    const value = parsed?.get(0);
    if (!parsed || parsed.size !== 1 || value === undefined) return null;
    scalar = value.n / value.d;
  }
  const [p, a] = [first.lead, first.constant];
  const [q, b] = [second.lead, second.constant];
  const expected: RawTerm[] = [
    { power: 2, magnitude: Math.abs(scalar * p * q) },
    { power: 1, magnitude: Math.abs(scalar * p * b) },
    { power: 1, magnitude: Math.abs(scalar * q * a) },
    { power: 0, magnitude: Math.abs(scalar * a * b) },
  ].filter((t) => t.magnitude > 0);
  return { expected, polynomial };
}

/**
 * The question's own bracket product, taken from the model answer's first
 * bracket line or the prompt, so the expand step can only be credited for
 * multiplying out THE brackets that were asked. Null when neither names one:
 * the step then cannot be verified and is never credited.
 */
function expectedBracketProduct(part?: { modelAnswer?: string; prompt?: string }): Polynomial | null {
  if (!part) return null;
  const candidates = [
    ...(part.modelAnswer ?? "").split(/\n/),
    part.prompt ?? "",
  ];
  for (const candidate of candidates) {
    const trimmed = candidate.trim();
    if (!/\([^()]*[a-zA-Z][^()]*\)[^()]*\([^()]*[a-zA-Z][^()]*\)/.test(trimmed)) continue;
    const parsed = parseExpression(trimmed.replace(/\s+/g, ""));
    if (parsed) return parsed;
  }
  return null;
}

/**
 * Read the demonstrated steps off a script. Only two are recognised; anything
 * else (substitution, factorising, completing the square) is left to the
 * keyword and symbolic layers.
 */
export function workingSteps(
  answer: string,
  part?: { modelAnswer?: string; prompt?: string },
): WorkingStep[] {
  const lines = workingLines(answer);
  const steps: WorkingStep[] = [];
  // Expansion: a bracket-product line matching the question's own brackets,
  // followed by an uncollected line with exactly the raw magnitudes those
  // brackets produce. A collected line met first means the script never
  // expanded anything; the step is not invented for it.
  const expectedPoly = expectedBracketProduct(part);
  if (expectedPoly) {
    for (let i = 0; i < lines.length; i++) {
      const brackets = bracketProduct(lines[i]!);
      if (!brackets || !polysEqual(brackets.polynomial, expectedPoly)) continue;
      for (let j = i + 1; j < lines.length; j++) {
        const candidate = lines[j]!;
        const terms = rawTerms(candidate);
        if (!terms.length) continue;
        if (isUncollected(terms) && sameRawTerms(terms, brackets.expected)) {
          steps.push({ kind: "expand", line: candidate });
          break;
        }
        if (isCollected(terms)) break;
      }
    }
  }
  // Collection: any uncollected line followed by a collected line that parses
  // to the SAME polynomial — the like terms merged correctly. This is about
  // the student's own lines, so the question's brackets are not consulted.
  for (let j = 0; j < lines.length; j++) {
    const uncollectedLine = lines[j]!;
    // A bracket line is an expansion input, not a list of unmerged terms: it
    // seeds the expand scan above, never the collect scan.
    if (bracketProduct(uncollectedLine)) continue;
    const uncollectedTerms = rawTerms(uncollectedLine);
    if (!uncollectedTerms.length || !isUncollected(uncollectedTerms)) continue;
    const uncollectedPoly = parseExpression(uncollectedLine.replace(/\s+/g, ""));
    if (!uncollectedPoly) continue;
    for (let k = j + 1; k < lines.length; k++) {
      const collectedLine = lines[k]!;
      const collectedTerms = rawTerms(collectedLine);
      if (!collectedTerms.length || !isCollected(collectedTerms)) continue;
      const collectedPoly = parseExpression(collectedLine.replace(/\s+/g, ""));
      if (collectedPoly && polysEqual(collectedPoly, uncollectedPoly)) {
        steps.push({ kind: "collect", line: collectedLine });
      }
      break;
    }
  }
  return steps;
}

function polysEqual(a: Polynomial, b: Polynomial): boolean {
  if (a.size !== b.size) return false;
  for (const [e, c] of a) {
    const other = b.get(e);
    if (!other || other.n !== c.n || other.d !== c.d) return false;
  }
  return true;
}

/**
 * Whether a verbal process point is demonstrated by the script's steps. The
 * mapping is deliberately narrow: the point's own wording must name the step.
 */
export function workingStepCredited(steps: readonly WorkingStep[], point: string): WorkingStep | null {
  if (/expand/i.test(point)) return steps.find((s) => s.kind === "expand") ?? null;
  if (/collect(?:s|ed|ing)?\b|simplif/i.test(point)) return steps.find((s) => s.kind === "collect") ?? null;
  return null;
}
