import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const flat = (path: string) => read(path).replace(/\s+/g, " ");

// 26 Dec 2026: on a deployment without accounts, Settings → AI still said
// "the server refuses AI requests for your account" and, after switching AI
// on, "AI features are on for this account." There is no account and no
// server-side consent row there: recordAiConsentChoice returns
// { serverConfirmed: true } in local mode and the device gate
// (localAiConsentGranted) is what enforces the choice.
describe("Settings → AI consent copy matches the deployment", () => {
  it("says this device stops sending AI requests when accounts are not configured", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain('{isSupabaseConfigured ? "the server refuses AI requests for your account" : "this device stops sending AI requests"} until you switch it back on.');
    expect(settings).not.toContain("effect straight away: the server refuses AI requests for your account until you switch it back on.");
  });

  it("confirms AI is on for this device, not for an account, when accounts are not configured", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain('? !isSupabaseConfigured ? "AI features are on for this device." : serverConfirmed ? "AI features are on for this account."');
  });

  it("recordAiConsentChoice reports a confirmed server write in local mode", () => {
    const client = flat("src/ai/consent-client.ts");
    expect(client).toContain('if (!isSupabaseConfigured || input.userId === "local") return { serverConfirmed: true };');
  });
});
