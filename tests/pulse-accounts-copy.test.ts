import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const flat = (path: string) => read(path).replace(/\s+/g, " ");

// 27 Dec 2026: Settings → Pulse said "Pulse can connect to this account" on a
// deployment without accounts, where /api/pulse/history answers 503 "Revise
// cloud history is not configured." (src/app/api/pulse/history/route.ts).
describe("Settings → Pulse copy matches the deployment", () => {
  it("says accounts are not switched on yet instead of promising a connection to an account", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain('"Accounts are not switched on yet, so Pulse cannot connect to this device and nothing is shared. When accounts are on, Pulse can connect to your account and correlate your reviews and attempts with outcomes like mood or study accuracy."');
    expect(settings).toContain('isSupabaseConfigured ? "When on, Pulse can connect to this account and correlate your reviews and attempts with outcomes like mood or study accuracy. Turning it off revokes access immediately — Pulse is refused at the source until it is switched back on."');
  });

  it("the Pulse history route refuses when Supabase is not configured", () => {
    const route = flat("src/app/api/pulse/history/route.ts");
    expect(route).toContain('return NextResponse.json({ error: "Revise cloud history is not configured." }, { status: 503 });');
  });
});
