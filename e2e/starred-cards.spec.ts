import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";

interface SeededCard {
  id: string;
  kind?: string;
  back?: unknown;
  [key: string]: unknown;
}

/**
 * Quizlet lets a learner star terms while studying and then run an activity on
 * just those terms; Revise parsed `is:starred` but offered no way to set it.
 * Seed one synthetic due card, star it through the real review screen, then
 * focus a study session on it and unstar it again.
 */
async function seedOneDueCard(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const db: IDBDatabase = await new Promise((res, rej) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => res(request.result);
      request.onerror = () => rej(request.error);
    });
    const all = await new Promise<SeededCard[]>((res) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => res(request.result as SeededCard[]);
    });
    const template =
      all.find((card) => card.kind === "basic" && typeof card.back === "string" && !String(card.back).startsWith("@diagram:")) ??
      all[0]!;
    const today = new Date().toISOString().slice(0, 10);
    const tx = db.transaction("cards", "readwrite");
    // Only the fixture is due, so the review screen cannot show another card.
    for (const card of all) tx.objectStore("cards").put({ ...card, due: "2099-01-01", suspended: true });
    tx.objectStore("cards").put({
      ...template,
      id: "fixture:starred-card",
      front: "Star fixture question",
      back: "Star fixture answer",
      kind: "basic",
      tags: ["star-fixture"],
      due: today,
      suspended: false,
    });
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  });
}

test("a starred card can be studied on its own and unstarred", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await seedOneDueCard(page);

  await page.goto("/review");
  const star = page.getByRole("button", { name: "Star this card to focus on it later" });
  await expect(star).toBeVisible({ timeout: 30_000 });
  await star.click();
  const unstar = page.getByRole("button", { name: "Unstar this card" });
  await expect(unstar).toHaveAttribute("aria-pressed", "true");

  // The star is on the card, not just in this component: a fresh page reads it
  // back from IndexedDB and the starred-only study link lands on the card.
  await page.goto("/study?q=is:starred");
  await expect(page.getByText("1 cards selected")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Starred", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Start learn" }).click();
  await expect(page.getByText("Star fixture question")).toBeVisible();

  // Unstarring removes it from the focus set without deleting the card.
  await page.getByRole("button", { name: "End" }).click();
  await page.goto("/review");
  await expect(page.getByRole("button", { name: "Unstar this card" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Unstar this card" }).click();
  await expect(page.getByRole("button", { name: "Star this card to focus on it later" })).toBeVisible();

  await page.goto("/study");
  await page.getByRole("button", { name: "Study starred cards" }).click();
  await expect(page.getByText("Nothing in this selection")).toBeVisible();
});
