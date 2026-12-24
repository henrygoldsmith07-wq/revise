import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

// 24 Dec 2026: the Sync encryption panel talked about "the sync server" on a
// deployment with no accounts, right below the Account panel that says
// accounts and sync are not switched on yet.
describe("settings sync encryption copy", () => {
  it("says sync encryption only applies when sync is on", () => {
    const settings = read("src/app/settings/page.tsx");
    const flat = settings.replace(/\s+/g, " ");
    expect(flat).toContain("Accounts and sync are not switched on yet, so nothing leaves this device. This setting applies when sync is on.");
    expect(settings).toContain("!isSupabaseConfigured ? (");
    expect(settings).toContain("Encrypt synced data (AES-GCM)");
  });
});
