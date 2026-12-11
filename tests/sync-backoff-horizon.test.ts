import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearAll, getDb } from "@/data/db";
import { resetSyncBatchSupportForTests, sync } from "@/data/sync";
import { readReviseUserMeta } from "@/data/storage-namespace";
import { SYNC_BACKOFF_MAX_MS, syncBackoffActive, type SyncBackoffState } from "@/domain/sync-retry";
import type { OutboxItem, SyncEntity } from "@/domain/types";
import { fakeSyncServer } from "./helpers-fake-sync-server";

// The persisted push backoff is the one place the sync path trusts the device
// clock absolutely. Every other ordering decision here uses the Lamport clock
// precisely because wall clocks jump (domain/lamport.ts, device.ts), and the
// backoff itself is documented as capped at SYNC_BACKOFF_MAX_MS (AGENTS.md:
// "15 s doubling to 15 min"). A clock corrected backwards after a failure
// leaves a stamp far past the cap, and `syncBackoffActive` believed it: the
// drain then skipped every pass for as long as the clock stayed behind, while
// the UI said it would keep trying.

const USER = "11111111-1111-4111-8111-111111111111";

let lamport = 0;
function queued(entity: SyncEntity, id: string): OutboxItem {
  lamport++;
  return {
    id: crypto.randomUUID(),
    entity,
    op: "upsert",
    payload: { id, userId: USER, subjectId: "wjec-alevel-physics", updatedAt: "2026-09-01T10:00:00.000Z" },
    ownerId: USER,
    queuedAt: new Date(Date.UTC(2026, 8, 1, 10, 0, lamport)).toISOString(),
    attempts: 0,
    idempotencyKey: crypto.randomUUID(),
    lamport,
    deviceId: "device-a",
  };
}

beforeEach(async () => {
  await clearAll();
  resetSyncBatchSupportForTests();
  lamport = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("push backoff horizon", () => {
  it("does not honour a stamp further out than the longest delay it can mint", () => {
    const now = new Date("2026-10-01T09:00:00.000Z");
    const stamp = (ms: number): SyncBackoffState => ({
      failures: 1,
      nextAttemptAt: new Date(now.getTime() + ms).toISOString(),
    });
    expect(syncBackoffActive(stamp(SYNC_BACKOFF_MAX_MS), now)).toBe(true);
    expect(syncBackoffActive(stamp(SYNC_BACKOFF_MAX_MS + 1), now)).toBe(false);
    // A clock corrected a day backwards after the failure wrote its stamp.
    expect(syncBackoffActive(stamp(24 * 60 * 60_000), now)).toBe(false);
    expect(syncBackoffActive(stamp(-1), now)).toBe(false);
    expect(syncBackoffActive(null, now)).toBe(false);
  });

  it("drains once the clock is corrected instead of waiting out the stale stamp", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // This device's clock runs a day ahead while the network is failing.
    vi.setSystemTime(new Date("2026-10-02T09:00:00.000Z"));
    const db = await getDb();
    await db.put("outbox", queued("attempts", "attempt-1"));
    const server = fakeSyncServer(USER);
    server.setRpcHook(() => ({ error: { code: "57014", message: "statement timeout" } }));

    const failed = await sync(USER, { client: server.client, online: true });
    expect(failed.failed).toBe(1);
    const backoff = await readReviseUserMeta<SyncBackoffState>("outboxBackoff", USER);
    expect(backoff?.failures).toBe(1);
    // Written against the skewed clock, so it names an instant a day away.
    expect(Date.parse(backoff!.nextAttemptAt)).toBe(Date.parse("2026-10-02T09:00:15.000Z"));

    // NTP corrects the clock: the same instant is now a day in the future.
    vi.setSystemTime(new Date("2026-10-01T09:00:00.000Z"));
    server.setRpcHook(null);

    const recovered = await sync(USER, { client: server.client, online: true });

    expect(recovered.deferred ?? 0).toBe(0);
    expect(recovered.pushed).toBe(1);
    expect(await db.count("outbox")).toBe(0);
    expect(await readReviseUserMeta("outboxBackoff", USER)).toBeUndefined();
  });
});
