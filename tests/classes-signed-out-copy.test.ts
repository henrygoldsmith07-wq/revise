import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

// 26 Dec 2026: on the live deployment (no Supabase settings) /classes told a
// visitor "Sign in to use real classes — Classes need a configured online
// school account" and sent them to Settings → Account, which says accounts
// are not switched on yet and has no sign-in form.
describe("/classes signed-out copy", () => {
  it("says classes are not switched on yet when accounts are not configured", () => {
    const page = read("src/app/classes/page.tsx");
    expect(page).toContain('import { isSupabaseConfigured } from "@/data/supabase";');
    expect(page).toContain("Classes are not switched on yet");
    expect(page).toContain("Classes need accounts, and accounts are not switched on yet.");
    expect(page).not.toContain("configured online school account");
  });

  it("keeps the sign-in panel for a deployment that has accounts", () => {
    const page = read("src/app/classes/page.tsx");
    expect(page).toContain("Sign in to use real classes");
    expect(page).toContain("Classes need an online school account.");
    expect(page).toContain("isSupabaseConfigured");
    expect(page).toContain("Open account settings");
  });

  it("the e2e boundary test expects the not-switched-on panel", () => {
    const spec = read("e2e/revision-paths.spec.ts");
    expect(spec).toContain('name: "Classes are not switched on yet"');
    expect(spec).not.toContain('name: "Sign in to use real classes"');
  });
});
