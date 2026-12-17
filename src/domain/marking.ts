import { tokenise, pointCoverage, stem, wordRoot, STOP_WORDS, withinEditDistance, canonicalTokenSet, canonicalPhrases, inequalityWordsToSymbols, notationOnlyPoint, notationPresent, canonicalDirectionConflict, canonicalScalingConflict, labelledAnswerScope } from "./marking-language";
export { tokenise, pointCoverage } from "./marking-language";
import { numericEquivalent, numericMatch, extractNumbersCached, requiresStructuredNumericMatch, isNumericPoint, sameToTwoSigFigs } from "./marking-numeric";
export { numericEquivalent, isNumericPoint } from "./marking-numeric";
import { symbolicMatch } from "./maths-equivalence";
import { markCalculationWorking } from "./calculation-rubric";
import { contradictionExplanation, schemeContested, schemeContradiction, VERY_SHORT_ANSWER_WORDS } from "./marking-contradiction";
import { rejectedStatement, rejectExplanation } from "./marking-reject";
import { formulaContradicted, formulaEvidence, joinThousands } from "./marking-formula";
import { workingSteps, workingStepCredited, type WorkingStep } from "./marking-working";
import type { MarkEvidence, MarkedPart, Question, QuestionPart } from "./types";

// ---------------------------------------------------------------------------
// Offline marking. This is the floor the product stands on: when no AI
// provider is configured, or the network is gone, or the model call fails,
// answers are still marked — deterministically, against the same mark scheme
// an examiner would use. It is keyword/lemma overlap rather than
// comprehension, so it is generous about wording and strict about content,
// and the UI always labels rubric-marked work as such.
// ---------------------------------------------------------------------------

const CREDIT_THRESHOLD = 0.5;

export interface PartialCreditCalibration {
  /** Per-point threshold override keyed by scheme point text (lower = more generous). */
  thresholds?: Record<string, number>;
  /** When true, require both keyword coverage and numeric match for calculation points. */
  strictNumericPoints?: boolean;
}

export function perPointThreshold(point: string, calibration?: PartialCreditCalibration): number {
  if (calibration?.thresholds?.[point] != null) return calibration.thresholds[point]!;
  if (isNumericPoint(point)) return 0.45;
  return CREDIT_THRESHOLD;
}

const EVIDENCE_EXCERPT_LIMIT = 240;

function answerFragments(answer: string): string[] {
  return (answer ?? "")
    .split(/\r?\n|=>|;|[!?]\s+|\.\s+(?=[A-Z])/)
    .map((fragment) => fragment.trim())
    .filter(Boolean);
}

function evidenceScore(point: string, answer: string): number {
  const symbolic = symbolicMatch(answer, point);
  if (symbolic === "equivalent") return 1;
  if (symbolic === "not-equivalent") return 0;
  if (requiresStructuredNumericMatch(point)) return numericEquivalent(point, answer) ? 1 : 0;
  return Math.max(pointCoverage(point, answer), numericEquivalent(point, answer) ? 0.9 : 0);
}

interface EvidenceMatch {
  text: string | null;
  score: number;
}

function bestEvidence(point: string, answer: string): EvidenceMatch {
  const candidates = answerFragments(answer);
  if (answer.trim() && !candidates.includes(answer.trim())) candidates.push(answer.trim());
  return candidates.reduce<EvidenceMatch>(
    (best, fragment) => {
      const score = evidenceScore(point, fragment);
      return score > best.score ? { text: fragment, score } : best;
    },
    { text: null, score: 0 },
  );
}

function excerpt(text: string | null): string | null {
  if (!text) return null;
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > EVIDENCE_EXCERPT_LIMIT ? `${clean.slice(0, EVIDENCE_EXCERPT_LIMIT - 1)}…` : clean;
}

function evidenceStrength(point: string, match: EvidenceMatch): MarkEvidence["evidenceStrength"] {
  if (!match.text || match.score <= 0) return "none";
  return match.score >= perPointThreshold(point) ? "strong" : "partial";
}

function explanationFor(
  status: MarkEvidence["status"],
  evidence: string | null,
  strength: MarkEvidence["evidenceStrength"],
): string {
  const quote = evidence ? `“${evidence}”` : null;
  if (status === "credited") {
    if (strength === "strong" && quote) return `Awarded: your answer includes ${quote}, which covers this point.`;
    if (quote) return `Awarded, but the supporting wording is only partial: ${quote}. Review this mark if needed.`;
    return "Awarded, but no clear supporting excerpt was found in the submitted answer; review this mark.";
  }
  if (status === "missed") {
    if (strength === "strong" && quote) return `Not awarded even though the answer contains strong matching evidence: ${quote}. Review the marking.`;
    if (quote) return `Not awarded: the answer mentions ${quote}, but it does not cover the full point.`;
    return "Not awarded: No matching evidence for this point appears in your answer.";
  }
  if (quote) return `The marking result did not report a decision for this point. The strongest matching evidence is ${quote}.`;
  return "The marking result did not report a decision for this point, and no matching evidence was found.";
}

/**
 * Confidence that a rubric mark is correct, derived from the evidence mix:
 * strong credits are certain, partial-strength credits less so, and a missed
 * point that still shows partial evidence is the classic ambiguous case.
 * Null when no evidence exists (MCQs) — those are certain by construction.
 */
export function rubricConfidence(marked: MarkedPart[]): number | null {
  let sum = 0;
  let n = 0;
  for (const part of marked) {
    for (const ev of part.evidence ?? []) {
      n++;
      sum +=
        ev.status === "credited"
          ? ev.contested
            ? 0.3
            : ev.evidenceStrength === "strong"
            ? 1
            : 0.6
          : ev.contradiction
            ? 0.95
            : ev.evidenceStrength === "partial"
            ? 0.45
            : 0.95;
    }
  }
  return n ? Math.round((sum / n) * 100) / 100 : null;
}

/** Build a deterministic explanation for every point reported by a marker. */
export function evidenceForMarkedPart(
  part: QuestionPart,
  answer: string,
  marked: Pick<MarkedPart, "creditedPoints" | "missedPoints">,
): MarkEvidence[] {
  const credited = new Set(marked.creditedPoints);
  const missed = new Set(marked.missedPoints);
  const points = [...new Set([...part.markScheme, ...marked.creditedPoints, ...marked.missedPoints])].filter(Boolean);

  return points.map((point) => {
    const status: MarkEvidence["status"] = credited.has(point)
      ? "credited"
      : missed.has(point)
        ? "missed"
        : "unreported";
    const match = bestEvidence(point, answer);
    const strength = evidenceStrength(point, match);
    const supportingEvidence = excerpt(match.text);
    const evidence: MarkEvidence = {
      point,
      status,
      evidence: supportingEvidence,
      evidenceStrength: strength,
      confidence: Math.round(match.score * 100) / 100,
      explanation: explanationFor(status, supportingEvidence, strength),
    };
    // An authored "do not accept" line comes first: it is the scheme's own
    // word on this point. On a missed point it is the reason; on a credited
    // point (an AI mark, or a contrast the offline marker let through) it
    // makes the mark provisional.
    const pointIndex = part.markScheme.indexOf(point);
    const rejected = status === "unreported" || pointIndex < 0 ? null : rejectedStatement(part, pointIndex, answer);
    if (rejected && !rejected.contrastOnly) {
      evidence.contradiction = rejectExplanation(rejected);
      if (status === "missed") evidence.explanation = evidence.contradiction;
      else {
        evidence.contested = true;
        evidence.explanation = `Awarded, but treat this mark as provisional: ${evidence.contradiction.replace(/^Not awarded: /, "")}`;
      }
      return evidence;
    }
    if (rejected && status === "credited") {
      evidence.contested = true;
      evidence.explanation = `Awarded, but treat this mark as provisional: your answer also mentions “${rejected.said}”, which the mark scheme does not accept for this point.`;
      return evidence;
    }
    // Say WHY a contradicted point was not awarded, and never let a credited
    // point that the answer contradicts or hedges look like a firm mark.
    const contradiction = status === "unreported" || !contradictionApplies(part, answer) ? null : schemeContradiction(point, answer);
    if (contradiction) {
      evidence.contradiction = contradictionExplanation(contradiction);
      if (status === "missed") evidence.explanation = evidence.contradiction;
      else {
        evidence.contested = true;
        evidence.explanation = `Awarded, but treat this mark as provisional: ${evidence.contradiction.replace(/^Not awarded: /, "")}`;
      }
    } else if (status === "credited" && contradictionApplies(part, answer) && schemeContested(point, answer)) {
      evidence.contested = true;
      evidence.explanation = `Awarded, but treat this mark as provisional: your answer also states the opposite of this point, so it may be hedging.`;
    }
    return evidence;
  });
}

/** Add deterministic answer evidence to rubric or AI marking output. */
export function withMarkEvidence<T extends { marked: MarkedPart[] }>(
  question: Question,
  answers: Record<string, string>,
  result: T,
): T {
  if (question.kind === "mcq") return result;
  return {
    ...result,
    marked: result.marked.map((marked) => {
      const part = question.parts.find((candidate) => candidate.id === marked.partId);
      return part
        ? { ...marked, evidence: part.calculationRules && marked.evidence ? marked.evidence : evidenceForMarkedPart(part, answers[part.id] ?? "", marked) }
        : marked;
    }),
  } as T;
}

/**
 * Wrong-reasoning detection: the answer asserts the opposite direction to the
 * scheme point (scheme says "increases", answer says "decreases") without ever
 * stating the scheme's own word. Conservative — both-words answers are
 * contrast structures, not reversals, and are left to coverage.
 */
const ANTONYM_STEMS: Array<[string, string]> = [
  ["increas", "decreas"], ["higher", "lower"], ["more", "less"], ["faster", "slower"],
  ["greater", "smaller"], ["gain", "lose"], ["absorb", "release"], ["endothermic", "exothermic"],
  ["longer", "shorter"], ["stronger", "weaker"],
];

/**
 * The scaffolding guard's distinctive word, in another form of the same word:
 * "symmetrical" for "symmetry", or one slip of the pen (the bounded typo
 * match coverage itself uses). Two words are one family when they share a
 * root (wordRoot in marking-language.ts); words that only start alike
 * ("hydroxide", "hydroxyl") never are.
 */
function sameWordFamily(token: string, given: Set<string>): boolean {
  if (token.length < 5 || /\d/.test(token)) return false;
  const root = wordRoot(token);
  for (const candidate of given) {
    if (candidate.length < 4 || /\d/.test(candidate)) continue;
    if (withinEditDistance(token, candidate, 1) || wordRoot(candidate) === root) return true;
  }
  return false;
}

/** Units and function names the anti-recitation cap does not count as wording. */
const CAP_UNIT_WORDS = new Set(["mol", "kbq", "mbq", "gbq", "min", "kpa", "mpa", "kwh", "sin", "cos", "tan", "log", "ohm", "rad"]);

/** A direction word as a word of its own: "less" is not in "colourless", "gain" is not in "against". */
const STEM_AT_WORD_START = new Map(ANTONYM_STEMS.flat().map((s) => [s, new RegExp(`(?<![a-z])${s}`)]));
const hasDirection = (text: string, s: string) => STEM_AT_WORD_START.get(s)!.test(text);

function polarityConflict(point: string, answer: string): boolean {
  const p = point.toLowerCase();
  const a = answer.toLowerCase();
  return ANTONYM_STEMS.some(([x, y]) => {
    // A point that uses both directions ("a higher voltage means lower
    // current") is a relationship, so one direction word in the answer says
    // nothing by itself: "the current is lower" is right. It is reversed only
    // when it is attached to what the point gives the other direction:
    // "lower voltage", or "the current is higher" — and the answer does not
    // also state the point's own pairing for it (an answer that weighs a
    // lower and a higher temperature in turn has not reversed either).
    if (hasDirection(p, x) && hasDirection(p, y)) {
      return [[x, y], [y, x]].some(([said, other]) => {
        const reversed = directionTargets(p, other!);
        const kept = directionTargets(p, said!);
        const statedAsPoint = directionTargets(a, other!);
        return [...directionTargets(a, said!)].some((word) => reversed.has(word) && !kept.has(word) && !statedAsPoint.has(word));
      });
    }
    return (hasDirection(p, x) && hasDirection(a, y) && !hasDirection(a, x) && !aboutSomethingElse(p, a, x, y)) ||
      (hasDirection(p, y) && hasDirection(a, x) && !hasDirection(a, y) && !aboutSomethingElse(p, a, y, x));
  });
}

const POLARITY_CLAUSE = /[.;,:!?]\s|\s(?:but|while|whereas|although|so|because|since|and|which|therefore)\s/;

/**
 * True when every place the answer says the opposite direction (`said`) is
 * not a reversal of the point (which says `wanted`):
 *  - a comparison stated from the other side: "A is less diverse than B" is
 *    "B is more even rather than dominated like A" (the answer's "than"
 *    names the point's subject);
 *  - the other direction of a reaction: "the forward reaction is exothermic"
 *    for "favours the endothermic reverse reaction";
 *  - in a longer answer, a different claim: the opposite word is attached
 *    to a quantity the point never mentions, in a clause that shares almost
 *    nothing with the point ("more insect larvae" beside "less phosphate").
 * A very short answer gets only the first two: its words are all about the
 * point. Any occurrence that fits none of these keeps the veto.
 */
function aboutSomethingElse(point: string, answer: string, wanted: string, said: string): boolean {
  const pointTokens = new Set([...canonicalTokenSet(point)].filter((t) => !ANTONYM_STEMS.flat().some((s) => t.startsWith(s))));
  const shortAnswer = answer.split(/\s+/).filter(Boolean).length <= VERY_SHORT_ANSWER_WORDS;
  const pointWords = point.split(/[^a-z0-9²³]+/).filter(Boolean);
  const wantedAt = pointWords.findIndex((w) => w.startsWith(wanted));
  const pointThan = pointWords.indexOf("than", wantedAt);
  const subject = new Set(pointWords.slice(0, wantedAt).flatMap((w) => [...canonicalTokenSet(w)]));
  const object = new Set(pointThan > wantedAt ? pointWords.slice(pointThan + 1).flatMap((w) => [...canonicalTokenSet(w)]) : []);
  const reactionSide = (words: string[], at: number) => {
    const near = words.slice(Math.max(0, at - 3), at + 4);
    return near.includes("forward") ? "forward" : near.some((w) => w === "reverse" || w === "backward") ? "reverse" : null;
  };
  const pointSide = wantedAt >= 0 ? reactionSide(pointWords, wantedAt) : null;
  const clauses = answer.split(POLARITY_CLAUSE).filter((clause) => (clause ?? "").trim());
  let any = false;
  for (const clause of clauses) {
    const words = clause.split(/[^a-z0-9²³]+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      if (!words[i]!.startsWith(said)) continue;
      any = true;
      // Swapped comparison: the answer's "than" names the point's subject.
      const than = words.indexOf("than", i);
      if (pointThan > wantedAt && than > i) {
        const tail = words.slice(than + 1).flatMap((w) => [...canonicalTokenSet(w)]);
        const onSubject = tail.filter((t) => subject.has(t)).length;
        const onObject = tail.filter((t) => object.has(t)).length;
        if (onSubject > 0 && onSubject > onObject) continue;
      }
      // The other direction of the reaction.
      const side = reactionSide(words, i);
      if (pointSide && side && side !== pointSide && /thermic$/.test(said)) continue;
      if (shortAnswer) return false;
      const targets = [...directionTargets(words.join(" "), said)];
      if (!targets.length || targets.some((t) => [...canonicalTokenSet(t)].some((token) => pointTokens.has(token)))) return false;
      const clauseTokens = canonicalTokenSet(clause);
      const shared = [...pointTokens].filter((t) => clauseTokens.has(t)).length;
      if (!pointTokens.size || shared / pointTokens.size > 0.25) return false;
    }
  }
  return any;
}

/** Words that link a quantity to its direction, never the quantity itself. */
const DIRECTION_LINK_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "becomes", "become", "gets", "get", "getting",
  "will", "would", "and", "or", "so", "than", "for", "much", "even", "far", "very", "means", "mean", "gives", "give",
  "makes", "make", "to", "of", "in", "with", "at", "by", "its", "their", "this", "that", "it",
]);
const COPULAS = new Set(["is", "are", "was", "were", "be", "been", "becomes", "become", "gets", "get", "getting"]);

/**
 * The quantity each word starting with `stem` is attached to: the word right
 * after it ("lower current" → "current") or, in predicate form, the word
 * before it or before its verb ("the current is higher", "makes the current
 * higher" → "current").
 */
function directionTargets(text: string, stem: string): Set<string> {
  const out = new Set<string>();
  const words = text.split(/[^a-z0-9²³]+/).filter(Boolean);
  const quantity = (word: string | undefined) => word !== undefined && !DIRECTION_LINK_WORDS.has(word) && !word.startsWith(stem);
  for (let i = 0; i < words.length; i++) {
    if (!words[i]!.startsWith(stem)) continue;
    if (quantity(words[i + 1])) out.add(words[i + 1]!);
    const before = COPULAS.has(words[i - 1] ?? "") ? words[i - 2] : words[i - 1];
    if (quantity(before)) out.add(before!);
  }
  return out;
}

/**
 * Authored answers are a useful floor for explicitly mapped content, but the
 * floor must not depend on sentence order or harmless numeric notation. A
 * canonical multiset of content tokens lets an answer such as
 * "0.40 m" -> "2/5 m", or a reordered chain of sentences, reach the same
 * authored result without accepting added claims, changed values or
 * paraphrases that still need rubric marking.
 */
function canonicalAuthoredAnswer(text: string): string[] {
  // Model answers recur across every adversarial variant and every retry of a
  // question. Keep the canonical form bounded so the full authored-answer
  // equivalence path does not repeatedly rescan the same prose.
  const cached = AUTHORED_CANONICAL_CACHE.get(text);
  if (cached) return cached;
  const expanded = text
    .replace(/[−–—]/g, "-")
    .replace(
      /([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*[x×]\s*10\s*\^?\s*\{?([+-]?\d+)\}?/gi,
      (_match, mantissa: string, exponent: string) => String(Number(mantissa) * 10 ** Number(exponent)),
    );
  const tokenPattern =
    /-?\d+(?:,\d{3})*(?:\.\d+)?\s*\/\s*-?\d+(?:,\d{3})*(?:\.\d+)?|-?\d+(?:,\d{3})*(?:\.\d+)?(?:e[+-]?\d+)?|[a-z]+/gi;
  const fragments = expanded.split(/(?<=[.!?])\s+/).map((fragment) => {
    const tokens: string[] = [];
    for (const match of fragment.matchAll(tokenPattern)) {
      const raw = match[0] ?? "";
      if (/^[a-z]+$/i.test(raw)) {
        const word = stem(raw.toLowerCase());
        // Negation and comparison change the claim even when other words match.
        if (word && (!STOP_WORDS.has(word) || ["not", "no", "less", "more", "without", "never"].includes(word))) tokens.push("w:" + word);
        continue;
      }
      const numeric = extractNumbersCached(raw.replace(/\s+/g, "")).find((hit) => hit.value != null)?.value;
      if (numeric != null && Number.isFinite(numeric)) tokens.push("n:" + numeric.toPrecision(12));
      else tokens.push("r:" + raw.toLowerCase());
    }
    return tokens.sort().join("|");
  }).filter(Boolean);
  const result = fragments.sort();
  if (AUTHORED_CANONICAL_CACHE.size > 1024) AUTHORED_CANONICAL_CACHE.clear();
  AUTHORED_CANONICAL_CACHE.set(text, result);
  return result;
}

const AUTHORED_CANONICAL_CACHE = new Map<string, string[]>();

/** The authored model answer itself, verbatim apart from whitespace. */
function sameAsAuthored(part: QuestionPart, answer: string): boolean {
  const model = part.modelAnswer?.trim();
  return Boolean(model) && model!.replace(/\s+/g, " ") === answer.trim().replace(/\s+/g, " ");
}

function authoredAnswerEquivalent(part: QuestionPart, answer: string): boolean {
  const model = part.modelAnswer?.trim();
  if (!model || !answer.trim()) return false;
  const compact = (text: string) => text.replace(/\s+/g, " ");
  if (compact(model) === compact(answer.trim())) return true;
  const expected = canonicalAuthoredAnswer(model);
  const actual = canonicalAuthoredAnswer(answer);
  if (expected.length === 0 || expected.length !== actual.length) return false;
  return expected.every((fragment, index) => {
    if (fragment === actual[index]) return true;
    const wanted = fragment.split("|");
    const given = actual[index]!.split("|");
    if (wanted.length !== given.length) return false;
    const used = new Set<number>();
    return wanted.every((token) => {
      const match = given.findIndex((candidate, candidateIndex) => {
        if (used.has(candidateIndex)) return false;
        if (token === candidate) return true;
        // A single transposed/substituted letter in a content word is normal
        // handwriting/OCR noise. Numeric tokens stay exact after canonical
        // value conversion; a changed number must still go through the rubric.
        return token.startsWith("w:") && candidate.startsWith("w:") &&
          withinEditDistance(token.slice(2), candidate.slice(2), 1);
      });
      if (match < 0) return false;
      used.add(match);
      return true;
    });
  });
}

/** A stated numerical result must match the result, not an input in the working.
 * Restrict the guard to explicit SI results in Physics schemes. Method-only and
 * authored follow-through points still use their separate evidence paths.
 */
function physicsResultMatches(point: string, answer: string): boolean | undefined {
  if (/follow.through|alternatively|accept an? equivalent/i.test(point)) return undefined;
  // Most Physics rubric points are explanatory prose. Skip the numeric regex
  // pipeline unless the point actually states an explicit equality result.
  if (!/=\s*[+-]?(?:\d|\.)/.test(point)) return undefined;
  const value = "([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:(?:[eE][+-]?\\d+)|(?:\\s*[x×*]\\s*10\\s*\\^?\\s*[+-]?\\d+))?)";
  // A unit said in words ("+3600 joules") states the same result as its
  // symbol; canonicalised below, so the comparison never depends on spelling.
  const units = "([kmunpµμM]?)(J|V|F|C|N|W|Pa|Hz|ohm|s|m|kg|joules?|volts?|farads?|coulombs?|newtons?|watts?|pascals?|hertz|ohms?|seconds?|metres?|meters?|kilograms?)";
  // This guard handles simple units only. Never truncate a compound unit
  // (m/s, m s^-1, J kg^-1) into a different physical quantity.
  const unitEnd = "(?![a-zA-Zµμ]|\\s*(?:[/·^]|[a-zA-Z]+\\s*\\^))(?=\\b|[.;,)]|$)";
  const unitSymbol: Record<string, string> = {
    joule: "J", joules: "J", volt: "V", volts: "V", farad: "F", farads: "F",
    coulomb: "C", coulombs: "C", newton: "N", newtons: "N", watt: "W", watts: "W",
    pascal: "Pa", pascals: "Pa", hertz: "Hz", ohm: "ohm", ohms: "ohm",
    second: "s", seconds: "s", metre: "m", metres: "m", meter: "m", meters: "m",
    kilogram: "kg", kilograms: "kg",
  };
  const canonUnit = (unit: string) => unitSymbol[unit] ?? unit;
  const expand = (s: string) => s.replace(/[−–]/g, "-").replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, r => "^" + [...r].map(c => ({ "⁻": "-", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" }[c] ?? c)).join(""));
  const expected = [...expand(point).matchAll(new RegExp("=\\s*" + value + "\\s*" + units + unitEnd, "g"))].at(-1);
  if (!expected) return undefined;
  const read = (raw: string) => {
    const scientific = raw.match(/^([+-]?[\d.]+)\s*[x×*]\s*10\s*\^?\s*([+-]?\d+)$/);
    return scientific ? Number(scientific[1]) * 10 ** Number(scientific[2]) : Number(raw);
  };
  const scales: Record<string, number> = { "": 1, k: 1e3, M: 1e6, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12 };
  const target = read(expected[1]!) * scales[expected[2]!]!;
  if (!Number.isFinite(target)) return undefined;
  return [...expand(answer).matchAll(new RegExp(value + "\\s*" + units + unitEnd, "g"))].some(hit => {
    const actual = read(hit[1]!) * scales[hit[2]!]!;
    return canonUnit(hit[3]!) === canonUnit(expected[3]!) && Number.isFinite(actual) &&
      (Math.abs(actual - target) <= Math.max(Number.MIN_VALUE, Math.abs(target) * 0.015) ||
        /two significant figures/i.test(point) && sameToTwoSigFigs(actual, target));
  });
}

/** Catch an otherwise identical assertion with its explicit negation reversed.
 * Clause-local comparison avoids vetoing an unrelated correct sentence simply
 * because another sentence in the answer contains "not".
 */
function explicitNegationConflict(point: string, answer: string): boolean {
  const negative = /\b(?:not|never)\b/i;
  if (!negative.test(point) && !negative.test(answer)) return false;
  // This check only distinguishes a reversed polarity in an otherwise
  // identical clause. Token multisets are sufficient here and avoid invoking
  // the more expensive authored-answer canonicaliser for every Physics mark.
  const withoutNegation = (text: string) => text
    .toLowerCase()
    .replace(/\b(?:not|never)\b/gi, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .sort()
    .join("|");
  const expected = withoutNegation(point);
  return answerFragments(answer).some(fragment => negative.test(point) !== negative.test(fragment) &&
    withoutNegation(fragment) === expected);
}

/**
 * Physics parts carry their own reversal and result guards (below) and are
 * mostly multi-claim explanations, where an opposite word usually belongs to a
 * different claim; the general contradiction veto covers only their very
 * short answers. Every other subject gets it in full.
 */
function isPhysicsPart(part: Pick<QuestionPart, "capabilityIds">): boolean {
  return Boolean(part.capabilityIds?.some((id) => id.startsWith("phys.")));
}

export function contradictionApplies(part: Pick<QuestionPart, "capabilityIds">, answer: string): boolean {
  if (!part.capabilityIds?.some((id) => id.startsWith("phys."))) return true;
  return answer.trim().split(/\s+/).filter(Boolean).length <= VERY_SHORT_ANSWER_WORDS;
}

/** A scheme point that is prose around an expression ("Discriminant = b² − 4ac"), not a bare expression. */
/**
 * True when a scheme point states a number of its own, not only digits that
 * belong to a name: subscripts (H₀, Al₂O₃, H₃N⁺CH₂COO⁻) or digits written
 * inside a chemical formula (H2O, P4O10). A shared digit in a formula or a
 * label is not evidence for the point on its own (see namedDigitsPresent).
 * Powers (v², ½kx²) count as stated: formula points rely on them.
 */
export function pointStatesNumber(point: string): boolean {
  return /[\d⁰¹²³⁴-⁹½¼¾⅓⅔]/.test(point.replace(/[₀-₉]+/g, "").replace(/(?<=\b[A-Z][a-z]?|[A-Z][a-z]?\d*[A-Z][a-z]?)\d+/g, ""));
}

const SUBSCRIPT_DIGITS: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };

function plainSubscripts(text: string): string {
  return text.replace(/[₀-₉]/g, (c) => SUBSCRIPT_DIGITS[c] ?? c).toLowerCase();
}

/**
 * For a point whose only digits belong to names (V₁, A₀, CH₃CH₂), a numeric
 * match counts only when one of those names is in the answer: "H₂NCH₂COOH"
 * shares digits with "H₃N⁺CH₂COO⁻" but is a different formula.
 */
export function namedDigitsPresent(point: string, answer: string): boolean {
  const names = point.match(/[A-Za-zα-ωΔε][A-Za-z0-9₀-₉⁺⁻]*[0-9₀-₉][A-Za-z0-9₀-₉⁺⁻]*/g) ?? [];
  const given = plainSubscripts(answer);
  return names.some((name) => given.includes(plainSubscripts(name)));
}

function proseEmbeddedPoint(point: string): boolean {
  return /[a-z]{3,}/i.test(point.replace(/\b(?:sin|cos|tan|ln|log|sqrt|exp|sec|cosec|cot)\b/gi, ""));
}

/** A lead-in frame ("My answer is …", "I think that …") presents the answer; it is not part of it. */
const ANSWER_LEAD_IN =
  /^(?:(?:my|the)\s+answer\s+(?:is|would\s+be)|i\s+(?:think|believe|would\s+say|reckon)(?:\s+that)?|in\s+my\s+opinion,?)\s+/i;

function stripAnswerLeadIn(answer: string): string {
  return answer.replace(ANSWER_LEAD_IN, "");
}

export function markPart(part: QuestionPart, answer: string, calibration?: PartialCreditCalibration): MarkedPart {
  const calculation = markCalculationWorking(part, answer);
  if (calculation) return calculation;
  // Stripped before every reader below: a lead-in frame changes no claim, so
  // it must not defeat the very-short-answer gates, the working reader's
  // first line, or the self-retraction tail ("My answer is Reversing …"
  // reads "answer" as a self-reference and caps a correct script).
  const trimmed = stripAnswerLeadIn((answer ?? "").trim());
  // The authored complete answer must remain reachable. Its wording is not
  // evidence of cheating or support; the runner records actual hint exposure.
  // Limit this contract to explicitly skill-mapped content with one point per mark.
  // Term order is canonicalised there, so "1 − 2cos²θ" and "2cos²θ − 1" look
  // alike: an answer that contradicts any point never takes this shortcut.
  if (part.capabilityIds?.length && part.markScheme.length === part.marks && trimmed.length > 0 &&
    authoredAnswerEquivalent(part, trimmed) &&
    (sameAsAuthored(part, trimmed) || !part.markScheme.some((point) => schemeContradiction(point, trimmed))) &&
    !part.markScheme.some((_, index) => rejectedStatement(part, index, trimmed)?.contrastOnly === false)) {
    const marked: MarkedPart = { partId: part.id, awarded: part.marks, max: part.marks,
      creditedPoints: [...part.markScheme], missedPoints: [], comment: "Complete authored answer — every point is present." };
    return { ...marked, evidence: evidenceForMarkedPart(part, trimmed, marked) };
  }
  const credited: string[] = [];
  const missed: string[] = [];
  // Same tokens as coverage (equivalent wording canonicalised, a sentence's
  // last word stemmed without its full stop), so the guard below never vetoes
  // a point that coverage credited through "genus." or "goes up".
  const givenTokens = canonicalTokenSet(trimmed);

  // Scaffolding guard: sibling scheme points often share most vocabulary
  // ("chlorine is reduced to chloride…" vs "chlorine is oxidised to
  // chlorate(I)…"). When a point has distinctive tokens — unique to it across
  // the whole scheme — and the answer contains NONE of them, coverage came
  // from shared scaffolding alone and cannot credit the point.
  const pointTokenSets = part.markScheme.map((p) => canonicalTokenSet(p));
  const documentFrequency = new Map<string, number>();
  for (const set of pointTokenSets) for (const t of set) documentFrequency.set(t, (documentFrequency.get(t) ?? 0) + 1);

  // "ΔG is zero or negative" is judged exactly as "ΔG ≤ 0" by every check below.
  const judged = inequalityWordsToSymbols(trimmed);
  // The phrase layer's canonical form of the answer, computed once. Coverage
  // reads it inside pointCoverage; the numeric layer reads the raw text, so a
  // verbal equation ("the rms value is the peak value divided by root two")
  // gets one numeric chance against its own canonical notation
  // ("I_rms = I₀/√2"). Most answers canonicalise to themselves; the extra
  // numeric check runs only when the rewrite changed something.
  const judgedCanon = canonicalPhrases(judged);
  // Values the part's own scheme and model answer reach: a substituted
  // formula counts only when it evaluates to one of them (marking-formula.ts).
  let expectedValues: number[] | null = null;
  const expected = () => (expectedValues ??= extractNumbersCached(joinThousands([...part.markScheme, part.modelAnswer ?? ""].join(" ")).replace(/[−–—]/g, "-"))
    .flatMap((hit) => (hit.value == null ? [] : [hit.value])));
  // Process-step reading of the script, asked once for the whole scheme the
  // first time a verbal process point needs it (marking-working.ts).
  let workingStepsCache: WorkingStep[] | null = null;
  for (const [pointIndex, point] of part.markScheme.entries()) {
    const thresh = perPointThreshold(point, calibration);
    const scope = labelledAnswerScope(point, judged);
    const cov = notationOnlyPoint(point) ? (notationPresent(point, judged) ? 1 : 0) : pointCoverage(point, scope, thresh);
    // A digit inside a formula or label (H₃N⁺, V₁) is not a stated value: it
    // is evidence only when that name itself is in the answer.
    const num =
      (numericMatch(point, judged) || (judgedCanon !== judged && numericMatch(point, judgedCanon))) &&
      (pointStatesNumber(point) || namedDigitsPresent(point, judged));
    // Symbolic layer: when both the point and the answer contain a parseable
    // algebra expression, accept equivalent forms (`(x+2)(x-3)` for `x^2 - x - 6`)
    // and reject a pure expression that differs, even if a stray digit matches.
    // Unknown (unparseable/prose) never hurts: it falls through to the rubric.
    const sym = symbolicMatch(judged, point);
    const structuredNumeric = requiresStructuredNumericMatch(point);
    const numeric = isNumericPoint(point);
    const strict = Boolean(calibration?.strictNumericPoints && numeric);
    let ok =
      sym === "equivalent"
        ? true
        : sym === "not-equivalent"
          ? false
          : structuredNumeric
            ? num
            : strict
              ? (num && cov >= thresh)
              : numeric
                ? (num || cov >= thresh)
                : (cov >= thresh || num);
    // Verbal process points ("Expands the brackets", "Collects like terms")
    // are demonstrated by pure-mathematics working, which keyword coverage
    // cannot see (marking-working.ts). Asked lazily: most points never need
    // it, and a step the reader cannot verify adds nothing.
    const processStep = !structuredNumeric && !numeric && sym === "unknown"
      ? workingStepCredited(workingStepsCache ??= workingSteps(judged, part), point)
      : null;
    if (!ok && processStep) ok = true;
    // An equation point the answer shows rearranged, substituted with the
    // right numbers, or worked to the same value (marking-formula.ts).
    // Asked lazily: most points never need it.
    let formulaChecked: boolean | null = null;
    const formula = () => (formulaChecked ??= formulaEvidence(point, judged, expected));
    if (!ok && formula()) ok = true;
    // A point credited by a verified working step is exempt from the
    // discriminative-token guard below: its demonstration is the
    // mathematics, not the point's own words.
    if (ok && !num && sym === "unknown" && !processStep) {
      const discriminative = [...(pointTokenSets[pointIndex] ?? [])].filter(
        (t) => (documentFrequency.get(t) ?? 0) === 1,
      );
      if (discriminative.length >= 1 && !discriminative.some((t) => givenTokens.has(t) || sameWordFamily(t, givenTokens)) && !formula()) ok = false;
    }
    // Reversed reasoning vetoes the point even when its keywords otherwise land.
    if (ok && sym !== "equivalent" && polarityConflict(point, judged) && !formula()) ok = false;
    // An equation point the answer writes differently in the same quantities
    // ("v² = u² − 2as" for "v² = u² + 2as"): coverage cannot see the sign.
    if (ok && formulaContradicted(point, judged)) ok = false;
    // The same check after equivalent wording is canonicalised ("goes down"
    // for "rises", "four times bigger" for "one quarter"). Only where the
    // answer's words are about this point: a very short answer, or the
    // labelled case the point is about. In a longer answer an opposite word
    // usually belongs to another claim ("the increased glucose ... returning
    // it towards the set point"), and a ratio is often stated from the other
    // side ("the nearer station measures four times the intensity"). Not the
    // direction words in Physics, where "falls" and "rises" usually describe
    // motion, not a change.
    const focused = scope !== judged || judged.split(/\s+/).filter(Boolean).length <= VERY_SHORT_ANSWER_WORDS;
    if (ok && focused && sym !== "equivalent" && !isPhysicsPart(part) && canonicalDirectionConflict(point, scope)) ok = false;
    if (ok && focused && sym !== "equivalent" && isPhysicsPart(part) && canonicalScalingConflict(point, scope)) ok = false;
    // Contradiction veto: an opposite term (artery for vein, left for right),
    // a flipped sign or inequality, a different stated value or formula, or a
    // negated claim. Only ever removes credit (marking-contradiction.ts).
    // The symbolic layer extracts a fragment from prose points, so it can call
    // "b² + 4ac" equivalent to "Discriminant = b² − 4ac"; it stays decisive
    // only for a point that is itself a pure expression.
    // A different stated value ("M : M+2 = 1 : 1" for "3 : 1") overrides the
    // symbolic layer too, which can match on a shared fragment.
    if (ok && contradictionApplies(part, judged)) {
      const contradiction = schemeContradiction(point, judged);
      if (contradiction && (sym !== "equivalent" || proseEmbeddedPoint(point) || contradiction.kind === "value")) ok = false;
    }
    if (part.capabilityIds?.some(id => id.startsWith("phys."))) {
      if (explicitNegationConflict(point, judged)) ok = false;
      const resultMatches = physicsResultMatches(point, judged);
      if (resultMatches === false) ok = false;
      const selected = point.match(/^Only ([A-D]) is suitable\.?$/);
      if (selected) ok = new RegExp("\\b(?:only|choose|select)\\s+" + selected[1] + "\\b", "i").test(judged) &&
        !new RegExp("\\b(?:only|choose|select)\\s+[" + "ABCD".replace(selected[1]!, "") + "]\\b", "i").test(judged);
    }
    // Last, so no earlier rule can restore the mark. Authored "do not accept" line for this point (marking-reject.ts): the
    // answer states something the scheme names as wrong. Only removes credit.
    if (ok && rejectedStatement(part, pointIndex, judged)?.contrastOnly === false) ok = false;
    (ok ? credited : missed).push(point);
  }

  // Mark-scheme points map onto marks proportionally: a 3-mark part with 4
  // points still awards out of 3.
  const ratio = part.markScheme.length ? credited.length / part.markScheme.length : 0;
  let awarded = Math.round(ratio * part.marks);
  if (!trimmed) awarded = 0;
  // An answer that says almost nothing cannot score full marks however many
  // keywords it happens to contain.
  // Words are counted between spaces, commas and equals signs, so compact
  // working ("u_2=3(1)+2=5, u_3=3(5)+2=17") is not mistaken for two words.
  if (trimmed.split(/[\s,;=]+/).filter(Boolean).length < 3 && part.marks > 1) awarded = Math.min(awarded, 1);

  // Physics uses recorded support exposure to judge independence. Correct
  // reasoning cannot lose an exam mark merely for using the rubric's wording.
  // Preserve the legacy vocabulary heuristic for other subjects here.
  // Anti-regurgitation: when almost every content word in the answer comes
  // from the scheme's own vocabulary, the response recites rather than
  // engages — an examiner caps it below full marks. Genuine answers
  // paraphrase, so they keep novel wording. Filler words and stray
  // punctuation do not count as engagement, on either side.
  // The cap reads words only. Numbers, units and one- or two-letter symbols
  // are not wording: correct working for a calculation necessarily repeats
  // the scheme's values and units ("q = 50.0 × 4.18 × 7.5 = 1567.5 J"), so
  // counting them capped every terse correct calculation, while a recited
  // prose scheme is still caught by its words.
  const stripEdges = (t: string) => t.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
  const contentTokens = [...tokenise(trimmed)].map(stripEdges)
    .filter((t) => t && !STOP_WORDS.has(t) && /[a-z]{3}/.test(t) && !CAP_UNIT_WORDS.has(t));
  // A short natural answer necessarily reuses a keyword scheme's nouns
  // ("Nuclear charge increases and shielding is similar, so first ionisation
  // energy increases" is the human-labelled full-mark wording): the cap reads
  // only longer scripts, where recitation has room to replace engagement.
  if (!part.capabilityIds?.some(id => id.startsWith("phys.")) &&
    contentTokens.length >= 10 && awarded >= part.marks && part.marks > 1) {
    const schemeVocabulary = new Set(
      part.markScheme.flatMap((p) => [...tokenise(p)]).map(stripEdges).filter((t) => t && !STOP_WORDS.has(t)),
    );
    // Vocabulary membership is fuzzy so a transposed word still counts as
    // recited — noise must not let a restatement escape the cap.
    const inSchemeVocabulary = (t: string): boolean => {
      if (schemeVocabulary.has(t)) return true;
      if (!t.length) return false;
      for (const s of schemeVocabulary) {
        if (Math.abs(s.length - t.length) > 1) continue;
        if (withinEditDistance(s, t, 1)) return true;
      }
      return false;
    };
    const coveredShare = contentTokens.filter(inSchemeVocabulary).length / contentTokens.length;
    if (coveredShare >= 0.92) awarded = part.marks - 1;
  }

  // Explicit self-retraction: an answer whose closing lines declare ITSELF
  // wrong, reversed or contradicted cannot be worth full marks. A bare
  // "contradicts …" is how proofs work, so the cue must be self-referential.
  // Cue words are matched with single-edit tolerance so handwriting noise
  // cannot silently un-retract an answer ("reversed"→"reversde").
  const tailFragments = trimmed.split(/\.\s+/).slice(-2);
  const retractTail = tailFragments.join(". ");
  // "The reverse reaction" names a reaction, not a retraction: a cue word
  // directly before "reaction" or "direction" is not a cue.
  const tailWords = retractTail.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const wordsOfTail = tailWords.filter((w) => w.length >= 4);
  const cueWords = tailWords.filter((w, i) => w.length >= 4 && !/^(?:reactions?|directions?)$/.test(tailWords[i + 1] ?? ""));
  const CUE_WORDS = ["opposite", "reversed", "reverse", "incorrect", "wrong", "instead"];
  // "Overall" refers to the answer's own conclusion ("therefore the overall
  // effect reverses").
  const SELF_WORDS = ["answer", "statement", "claim", "assumption", "conclusion", "itself", "initial", "overall"];
  const tailHasCue = CUE_WORDS.some((cue) =>
    cueWords.some((w) => w === cue || (cue.length >= 5 && withinEditDistance(w, cue, 1)) || (w.startsWith(cue.slice(0, 5)) && Math.abs(w.length - cue.length) <= 2)),
  );
  const tailHasSelfRef = SELF_WORDS.some((cue) =>
    // A self-reference is the word itself, an inflection of it ("claims",
    // "statements") or one slip of the pen from it. A four-letter prefix was
    // too loose: it read "concentration" as "conclusion", so "the reverse
    // reaction ... the concentration decreases" lost a mark as a retraction.
    wordsOfTail.some((w) => w === cue || (w.startsWith(cue) && w.length - cue.length <= 2) || (cue.length >= 5 && withinEditDistance(w, cue, 1))),
  );
  if (awarded >= part.marks && part.marks > 1 && tailHasCue && tailHasSelfRef) {
    awarded = part.marks - 1;
  }

  const marked: MarkedPart = {
    partId: part.id,
    awarded,
    max: part.marks,
    creditedPoints: credited,
    missedPoints: missed,
    comment: rubricPartComment(awarded, part.marks, missed),
  };
  return { ...marked, evidence: evidenceForMarkedPart(part, trimmed, marked) };
}

/**
 * The device marker's per-part comment. Exported so the marked-result view
 * can recognise a comment that only restates the missed points it already
 * lists (see marked-feedback-display.ts).
 */
export function rubricPartComment(awarded: number, max: number, missed: string[]): string {
  if (awarded >= max) return "Full marks — every mark-scheme point is there.";
  if (!missed.length) {
    return `${awarded}/${max}. Every mark-scheme point is there, but the whole answer loses a mark (for reciting the scheme or saying it is wrong).`;
  }
  if (awarded === 0) return `No marks yet. The scheme wants: ${missed.slice(0, 2).join("; ")}.`;
  return `${awarded}/${max}. Still missing: ${missed.slice(0, 2).join("; ")}.`;
}

export function markMcq(question: Question, chosenIndex: number): MarkedPart {
  const part = question.parts[0];
  const correct = chosenIndex === question.correctIndex;
  const point = part?.markScheme[0] ?? "Correct option";
  const selected = question.options?.[chosenIndex];
  const selectedLabel = chosenIndex < 0
    ? "no option"
    : `${String.fromCharCode(65 + chosenIndex)}${selected ? `: ${selected}` : ""}`;
  return {
    partId: part?.id ?? question.id,
    awarded: correct ? question.totalMarks : 0,
    max: question.totalMarks,
    creditedPoints: correct ? [point] : [],
    missedPoints: correct ? [] : [point],
    comment: correct
      ? "Correct."
      : `Not this one — the answer is ${String.fromCharCode(65 + (question.correctIndex ?? 0))}.`,
    evidence: [{
      point,
      status: correct ? "credited" : "missed",
      evidence: `Selected option ${selectedLabel}`,
      evidenceStrength: correct ? "strong" : "none",
      confidence: 1,
      explanation: correct
        ? `Awarded: you selected option ${selectedLabel}, the keyed answer.`
        : `Not awarded: you selected option ${selectedLabel}; the keyed answer is option ${String.fromCharCode(65 + (question.correctIndex ?? 0))}.`,
    }],
  };
}

export interface RubricResult {
  marked: MarkedPart[];
  awarded: number;
  max: number;
  feedback: string;
}

export function markQuestion(question: Question, answers: Record<string, string>, calibration?: PartialCreditCalibration): RubricResult {
  const mcqRaw = answers[question.parts[0]?.id ?? question.id];
  // "" (unanswered) must not coerce to 0 — that would grade "option A selected".
  const mcqIndex = mcqRaw != null && /^\d+$/.test(mcqRaw.trim()) ? Number(mcqRaw.trim()) : -1;
  const marked =
    question.kind === "mcq"
      ? [markMcq(question, mcqIndex)]
      : question.parts.map((part) => markPart(part, answers[part.id] ?? "", calibration));

  const awarded = marked.reduce((a, m) => a + m.awarded, 0);
  const max = marked.reduce((a, m) => a + m.max, 0);
  return withMarkEvidence(question, answers, { marked, awarded, max, feedback: examinerSummary(awarded, max, marked) });
}

/** Examiner-voice summary: what was earned, what was dropped, what to do. */
export function examinerSummary(awarded: number, max: number, marked: MarkedPart[]): string {
  const { score, opening, detail, advice } = examinerSummaryParts(awarded, max, marked);
  return `${score} ${opening}${detail}${advice}`;
}

/**
 * The pieces of examinerSummary. `score` and `detail` restate the mark and the
 * missed points, which the marked-result view already shows on their own.
 */
export function examinerSummaryParts(awarded: number, max: number, marked: MarkedPart[]): { score: string; opening: string; detail: string; advice: string } {
  const pct = max ? awarded / max : 0;
  const missed = marked.flatMap((m) => m.missedPoints);
  const opening =
    pct === 1
      ? "A complete answer — this would score full marks."
      : pct >= 0.6
        ? "A sound answer that drops marks on detail rather than understanding."
        : pct > 0
          ? "Partly there, but the response is not yet earning most of the available marks."
          : "This response does not yet address what the question is asking for.";

  const detail = missed.length
    ? ` The scheme still wants: ${missed.slice(0, 3).map((m) => `"${m}"`).join(", ")}.`
    : "";
  const advice = missed.length
    ? " Write the missing points explicitly — examiners award the statement, not the implication."
    : " Keep this structure under timed conditions.";

  return { score: `${awarded}/${max}.`, opening, detail, advice };
}
