import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";

interface SeededCard {
  id: string;
  [key: string]: unknown;
}

/**
 * Quizlet's Match asks the learner to beat their best time; Revise's Match
 * used to score a round and forget it. Seed six synthetic cards, play through
 * the real /study entry point, then reload and confirm the best survived and
 * can only improve.
 */
async function seedMatchCards(page: Page): Promise<void> {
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
    const template = existing.find((card) => card.kind === "basic" && typeof card.back === "string" && !String(card.back).startsWith("@diagram:")) ?? existing[0]!;
    const tx = db.transaction("cards", "readwrite");
    for (let i = 1; i <= 6; i += 1) {
      await tx.objectStore("cards").put({
        ...template,
        id: `fixture:match-best-${i}`,
        front: `Best Q${i}`,
        back: `Best A${i}`,
        kind: "basic",
        tags: ["match-fixture"],
        suspended: false,
      });
    }
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  });
}

async function playRound(page: Page): Promise<void> {
  const tiles = page.locator("main#main ul li button");
  await expect(tiles).toHaveCount(12);
  for (let i = 1; i <= 6; i += 1) {
    await tiles.filter({ hasText: `Best Q${i}` }).click();
    await tiles.filter({ hasText: `Best A${i}` }).click();
  }
  await expect(page.getByTestId("match-score")).toBeVisible();
}

test("a Match best survives a reload and can only improve", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await seedMatchCards(page);

  const url = "/study?q=tag:match-fixture&mode=match";
  await page.goto(url);
  await expect(page.locator("main#main ul li button")).toHaveCount(12);

  // A deliberately slow first round gives the faster second round room to
  // beat it, so the "new best" path is exercised and not left to chance.
  const tiles = page.locator("main#main ul li button");
  for (let i = 1; i <= 5; i += 1) {
    await tiles.filter({ hasText: `Best Q${i}` }).click();
    await tiles.filter({ hasText: `Best A${i}` }).click();
  }
  await page.waitForTimeout(2500);
  await tiles.filter({ hasText: "Best Q6" }).click();
  await tiles.filter({ hasText: "Best A6" }).click();
  const slowScore = Number((await page.getByTestId("match-score").textContent())?.trim());
  await expect(page.getByText("New best")).toBeVisible();
  await expect(page.getByTestId("match-best")).toContainText(`${slowScore}s`);

  // Reload through the same entry point: the best is read back from IndexedDB.
  await page.reload();
  await expect(page.locator("main#main ul li button")).toHaveCount(12);
  await expect(page.getByText(`Best ${slowScore}s`)).toBeVisible();

  // A faster round either beats it or, if the machine is slow, leaves it
  // standing — but it can never make the recorded best worse.
  await playRound(page);
  const shown = (await page.getByTestId("match-best").textContent()) ?? "";
  const bestScore = Number(shown.match(/Your best: (\d+)s/)?.[1]);
  expect(bestScore).toBeLessThanOrEqual(slowScore);
});
