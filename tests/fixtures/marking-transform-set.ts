// Systematic meaning-preserving transforms for the marker bench.
//
// Each transform rewrites an answer in a way that keeps its content for an
// examiner: same claims, same quantities, different surface wording. Unlike
// tests/fixtures/marking-paraphrase-set.ts (hand-written answers with
// author-judged marks), these are mechanical rewrites of answers that already
// have a measured baseline award, so the bench can assert a relative
// invariant: a meaning-preserving rewrite must never score lower than the
// original wording. A failure names a phrasing the marker punishes, without
// needing new human labels.

export interface MarkingTransform {
  id: string;
  /** Why the rewrite preserves meaning for an examiner. */
  why: string;
  apply: (answer: string) => string;
}

const SYNONYMS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bbecause\b/gi, "since"],
  [/\bso\b/gi, "therefore"],
  [/\bincreases\b/gi, "rises"],
  [/\bdecreases\b/gi, "falls"],
  [/\bbigger\b/gi, "larger"],
  [/\ba lot of\b/gi, "many"],
  [/\bin order to\b/gi, "to"],
];

export const markingTransforms: readonly MarkingTransform[] = [
  {
    id: "punctuation-noise",
    why: "a present or missing final full stop and extra internal spacing carry no content",
    apply: (answer) => {
      const spaced = answer.replace(/[ \t]{2,}/g, " ").replace(/\s+$/, "");
      if (/\.$/.test(spaced)) return spaced.slice(0, -1);
      return /[A-Za-z]$/.test(spaced) ? `${spaced}.` : spaced;
    },
  },
  {
    id: "case-noise",
    why: "a lower-case first letter changes no claim; the marker already compares case-insensitively",
    apply: (answer) => (answer ? answer[0]!.toLowerCase() + answer.slice(1) : answer),
  },
  {
    id: "synonym-swap",
    why: "connectives and plain quantifiers said with a common synonym carry the same link or quantity",
    apply: (answer) => {
      let out = answer;
      for (const [pattern, replacement] of SYNONYMS) out = out.replace(pattern, replacement);
      return out;
    },
  },
  {
    id: "verbalise-symbols",
    why: "an operator or relation said in words names the same operation (=, ×, ÷, ∝, vulgar fractions)",
    apply: (answer) =>
      answer
        .replace(/(?<![<>=≤≥≠≈!])=(?![=])/g, " equals ")
        .replace(/\s*×\s*/g, " times ")
        .replace(/\s*÷\s*/g, " divided by ")
        .replace(/\s*∝\s*/g, " is proportional to ")
        .replace(/½/g, "1/2")
        .replace(/¼/g, "1/4")
        .replace(/¾/g, "3/4"),
  },
  {
    id: "units-in-words",
    why: "a unit said in words names the same quantity (cm, mm, km, kJ, J, mol, °C, %, N, W, V, Pa, Hz, kg, g)",
    apply: (answer) =>
      answer
        .replace(/(\d)\s*cm\b(?![¹²³⁴])/g, "$1 centimetres")
        .replace(/(\d)\s*mm\b(?![¹²³⁴])/g, "$1 millimetres")
        .replace(/(\d)\s*km\b/g, "$1 kilometres")
        .replace(/(\d)\s*kJ\b/g, "$1 kilojoules")
        .replace(/(\d)\s*kg\b/g, "$1 kilograms")
        .replace(/(\d)\s*J\b/g, "$1 joules")
        .replace(/(\d)\s*mol\b/gi, "$1 moles")
        .replace(/(\d)\s*N\b/g, "$1 newtons")
        .replace(/(\d)\s*W\b/g, "$1 watts")
        .replace(/(\d)\s*V\b/g, "$1 volts")
        .replace(/(\d)\s*Pa\b/g, "$1 pascals")
        .replace(/(\d)\s*Hz\b/g, "$1 hertz")
        .replace(/(\d)\s*g\b/g, "$1 grams")
        .replace(/°\s?C/g, " degrees Celsius")
        .replace(/%/g, " per cent"),
  },
  {
    id: "prose-wrap-hedge",
    why: "a hedged lead-in ('I think that ...') presents the same claims; the marker treats lead-in prose as strippable",
    apply: (answer) => `I think that ${answer}`,
  },
  {
    id: "prose-wrap-lead",
    why: "an answer-style lead-in ('My answer is ...') presents the same claims; the marker treats lead-in prose as strippable",
    apply: (answer) => `My answer is ${answer}`,
  },
];
