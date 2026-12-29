import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The nine dark-mode rules (docs/dark-mode-rules.md, Luckforest, 28 Dec 2026).
// These are the ones a token sheet can be held to.

const css = readFileSync(join(process.cwd(), "src/app/le-studio.css"), "utf8");
const darkBlock = css.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)?.[1] ?? "";
const token = (name: string) => darkBlock.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "";
const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

describe("dark mode rules", () => {
  it("rule 1: the dark background is tinted, never pure black", () => {
    const bg = rgb(token("bg"));
    expect(bg).toHaveLength(3);
    expect(bg.every(Number.isFinite)).toBe(true);
    expect(Math.max(...bg)).toBeGreaterThan(0);
    expect(Math.max(...bg) - Math.min(...bg)).toBeGreaterThanOrEqual(4);
  });

  it("rule 5: the main text is about 90% white, not full white", () => {
    const ink = rgb(token("ink"));
    expect(Math.min(...ink)).toBeGreaterThanOrEqual(200);
    expect(Math.max(...ink)).toBeLessThanOrEqual(240);
  });

  it("rule 8: cards get a thin light top edge in dark mode", () => {
    expect(css).toContain(':root[data-theme="dark"] .card');
    expect(css).toMatch(/inset 0 1px 0 rgba\(255, ?255, ?255, ?0\.0\d\)/);
  });
});
