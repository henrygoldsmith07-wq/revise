import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

// Round 13 design fixes, pinned so a later edit cannot quietly return these
// screens to framework defaults. Source scans, the repo's convention for
// copy and structure that must not drift.

const notFound = () => readFileSync(join(process.cwd(), "src/app/not-found.tsx"), "utf8");
const account = () => readFileSync(join(process.cwd(), "src/state/account.tsx"), "utf8");

describe("404 page reads as Revise, not as the framework default", () => {
  it("states what happened, what is safe, and one way back", () => {
    const src = notFound();
    expect(src).toContain("Page not found");
    expect(src).toContain("nothing was lost");
    expect(src).toContain("Back to Today");
    expect(src).toContain('href="/"');
  });

  it("carries the brand mark and no nested main landmark (AppShell owns the main element)", () => {
    const src = notFound();
    expect(src).toContain("/logo.svg");
    expect(src).not.toMatch(/<main[\s>]/);
  });
});

describe("the profile-opening wait reads as the app opening", () => {
  it("keeps the honest status line and its role", () => {
    const src = account();
    expect(src).toContain('role="status"');
    expect(src).toContain("Opening your revision profile…");
  });

  it("shows the mark and wordmark beside the line", () => {
    const src = account();
    const splash = src.slice(src.indexOf("if (!profile)"));
    expect(splash).toContain("/logo.svg");
    expect(splash).toContain(">Revise</p>");
  });
});
