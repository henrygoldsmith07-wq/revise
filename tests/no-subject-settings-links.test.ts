import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const flat = (path: string) => read(path).replace(/\s+/g, " ");

// 24 Dec 2026: four no-subject empty states told a student to add a subject in
// Settings but gave them no way to get there.
describe("no-subject empty states link to Settings", () => {
  it("Library's no-subject empty state has an Open Settings action", () => {
    const library = flat("src/app/library/page.tsx");
    expect(library).toContain('title="No subject selected"');
    expect(library).toContain('action={<ButtonLink href="/settings" variant="primary">Open Settings</ButtonLink>}');
  });

  it("the diagnostic's no-subject panel has an Open Settings link", () => {
    const diagnostic = flat("src/app/diagnostic/page.tsx");
    expect(diagnostic).toContain("Choose a subject in Settings first.");
    expect(diagnostic).toContain('<ButtonLink href="/settings" variant="primary">Open Settings</ButtonLink>');
  });

  it("the lesson roadmap's no-subject note has an Open Settings link", () => {
    const lesson = flat("src/app/lesson/page.tsx");
    expect(lesson).toContain("Add a subject in Settings to open its roadmap.");
    expect(lesson).toContain('<ButtonLink href="/settings" variant="primary" className="mt-2 inline-block">Open Settings</ButtonLink>');
  });

  it("the tutor's no-subject panel has an Open Settings link", () => {
    const tutor = flat("src/app/tutor/page.tsx");
    expect(tutor).toContain("Add a subject in Settings and the tutor can teach from its specification.");
    expect(tutor).toContain('<ButtonLink href="/settings" variant="primary">Open Settings</ButtonLink>');
  });
});
