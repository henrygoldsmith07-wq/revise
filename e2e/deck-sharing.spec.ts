import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

/**
 * The deck panels existed as components and pure domain logic but no page
 * mounted them. This checks the normal entry point: Settings -> Data ->
 * Share or import cards, with synthetic cards and no network or account.
 */
const CARD_LINE = "Synthetic browser card, The synthetic answer, browser-fixture";

interface SeededCard {
  id: string;
  kind?: string;
  imageUrl?: string;
  [key: string]: unknown;
}

async function seedLargeDeck(page: import("@playwright/test").Page): Promise<void> {
  await page.evaluate(async () => {
    const db: IDBDatabase = await new Promise((res, rej) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => res(request.result);
      request.onerror = () => rej(request.error);
    });
    const existing = await new Promise<SeededCard[]>((res) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => res(request.result as SeededCard[]);
    });
    // buildShareLink keeps the largest fitting prefix. Make the *first*
    // shippable card oversized so even a one-card link exceeds the cap.
    const first = existing.find((card) => typeof card.back === "string" && !card.back.startsWith("@diagram:"));
    if (!first) throw new Error("no shippable card to enlarge");
    const tx = db.transaction("cards", "readwrite");
    await tx.objectStore("cards").put({
      ...first,
      front: `Oversized card ${"x".repeat(9000)}`,
      back: `Oversized answer ${"y".repeat(9000)}`,
    });
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  });
}

async function openDeckTools(page: import("@playwright/test").Page, seed?: (page: import("@playwright/test").Page) => Promise<void>): Promise<import("@playwright/test").Locator> {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  if (seed) await seed(page);
  await page.goto("/settings");
  const section = page.locator("section").filter({ hasText: "Portable, private, and yours to delete." }).first();
  await expect(section).toBeVisible({ timeout: 60_000 });
  await section.getByText("Share or import cards").click();
  const tools = section.locator("details").filter({ hasText: "Share or import cards" });
  await expect(tools.getByText("Share", { exact: true })).toBeVisible();
  await expect(tools.getByText("Import", { exact: true })).toBeVisible();
  return tools;
}

test("deck tools are reachable and a pasted deck imports with duplicate protection", async ({ page }) => {
  const tools = await openDeckTools(page);

  // Export is offered for the enrolled deck.
  await expect(tools.getByRole("button", { name: "Download .revise.json" })).toBeEnabled();

  const textarea = tools.getByPlaceholder(/What is the unit of force/);
  await textarea.fill(CARD_LINE);
  await tools.getByRole("button", { name: "Read pasted text" }).click();
  await expect(tools).toContainText("1 card read");
  await tools.getByRole("button", { name: "Import 1 card" }).click();
  await expect(tools).toContainText('Imported 1 card');

  const saved = await page.evaluate(async () => {
    const db: IDBDatabase = await new Promise((res, rej) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => res(request.result);
      request.onerror = () => rej(request.error);
    });
    const cards = await new Promise<{ front: string; tags?: string[] }[]>((res) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => res(request.result as { front: string; tags?: string[] }[]);
    });
    db.close();
    return cards.filter((card) => card.front === "Synthetic browser card");
  });
  expect(saved).toHaveLength(1);
  expect(saved[0]!.tags).toContain("imported");

  // The same paste is now recognised as a duplicate and cannot be committed twice.
  await textarea.fill(CARD_LINE);
  await tools.getByRole("button", { name: "Read pasted text" }).click();
  await expect(tools).toContainText("1 duplicate");
  await expect(tools.getByRole("button", { name: "Import 0 card" })).toBeDisabled();
});

test("a deck too big for a link cannot be copied", async ({ page }) => {
  const tools = await openDeckTools(page, seedLargeDeck);
  // Synthetic text cards push the encoded deck past the link cap.
  await expect(tools).toContainText("Too big for a link");
  await expect(tools.getByRole("button", { name: "Copy a link" })).toBeDisabled();
});
