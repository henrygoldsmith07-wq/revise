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

function sharedLink(deck: unknown): string {
  return `/shared#${Buffer.from(JSON.stringify(deck), "utf8").toString("base64url")}`;
}

async function openSharedDeck(page: import("@playwright/test").Page, deck: unknown): Promise<void> {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await page.goto(sharedLink(deck));
}

test("a shared link saves once after two presses and offers distinct next steps", async ({ page }) => {
  const front = "Synthetic shared-link card";
  await openSharedDeck(page, { v: 1, n: "Synthetic shared deck", c: [{ f: front, b: "The synthetic answer" }] });
  await expect(page.getByRole("heading", { name: "Synthetic shared deck" })).toBeVisible({ timeout: 60_000 });

  await page.evaluate((front) => {
    const probe = window as unknown as { __sharedWrites: string[] };
    probe.__sharedWrites = [];
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "cards" && value?.front === front) probe.__sharedWrites.push(value.id);
      return original.call(this, value, key);
    };
  }, front);

  await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find((candidate) =>
      (candidate.textContent ?? "").startsWith("Keep 1 card"),
    );
    if (!(button instanceof HTMLButtonElement)) throw new Error("shared Keep button not found");
    button.click();
    button.click();
  });

  await expect(page.getByText("1 card added.", { exact: true })).toBeVisible({ timeout: 15_000 });
  const writes = await page.evaluate(() => (window as unknown as { __sharedWrites: string[] }).__sharedWrites);
  expect(writes).toHaveLength(1);

  const review = page.getByRole("link", { name: "Start reviewing" });
  const library = page.getByRole("link", { name: "See them in Library" });
  await expect(review).toHaveAttribute("href", /\/review\?topic=/);
  await expect(library).toHaveAttribute("href", /\/library\?topic=/);

  await library.click();
  await expect(page).toHaveURL(/\/library\?topic=/);
  await expect(page.getByText("Cards in this deck", { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("main p").filter({ hasText: new RegExp(`^${front}$`) })).toHaveCount(1);
});

test("a failed shared-deck save explains the uncertainty and offers a way to check", async ({ page }) => {
  const front = "Synthetic shared write failure";
  await page.addInitScript((front) => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "cards" && value?.front === front) {
        throw new DOMException("Synthetic write failure", "UnknownError");
      }
      return original.call(this, value, key);
    };
  }, front);
  await openSharedDeck(page, { v: 1, n: "Synthetic failed deck", c: [{ f: front, b: "The synthetic answer" }] });
  await expect(page.getByRole("heading", { name: "Synthetic failed deck" })).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Keep 1 card", exact: true }).click();

  const alert = page.getByRole("alert").filter({ hasText: "could not confirm the save" });
  await expect(alert).toContainText("could not confirm the save", { timeout: 15_000 });
  await expect(alert).toContainText("Nothing has been deleted");
  await expect(alert.getByRole("link", { name: "Check Library" })).toHaveAttribute("href", "/library");
  await expect(page.getByRole("button", { name: "Keep 1 card", exact: true })).toBeEnabled();
  await expect(page.getByText("1 card added.", { exact: true })).toHaveCount(0);
});

test("a link whose rows are all invalid shows the empty state, not a zero-card deck", async ({ page }) => {
  await openSharedDeck(page, { v: 1, n: "Synthetic invalid deck", c: [{ f: "missing back" }] });
  await expect(page.getByText("Nothing to import", { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("link", { name: "Go to my cards" })).toHaveAttribute("href", "/library");
  await expect(page.getByText(/0 cards/)).toHaveCount(0);
});
