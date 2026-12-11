import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

/**
 * Real-browser check for the honest "don't know" in Learn and Test.
 * Five synthetic text cards share one answer, so choice distractors collapse
 * to the answer itself and the journey is deterministic.
 */
const BACK = "the shared answer";
const SIZE = 5;

interface SeededCard {
  id: string;
  kind?: string;
  imageUrl?: string;
  [key: string]: unknown;
}

async function seedSyntheticCards(page: import("@playwright/test").Page): Promise<void> {
  await page.evaluate(async ({ back, size }) => {
    const db: IDBDatabase = await new Promise((res, rej) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => res(request.result);
      request.onerror = () => rej(request.error);
    });
    const existing = await new Promise<SeededCard[]>((res) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => res(request.result as SeededCard[]);
    });
    const template = existing.find((card) => card.kind === "basic" && !card.imageUrl) ?? existing[0]!;
    const tx = db.transaction("cards", "readwrite");
    for (let i = 0; i < size; i++) {
      await tx.objectStore("cards").put({
        ...template,
        id: `fixture:dontknow-${i + 1}`,
        front: `Synthetic dont-know question ${i + 1}`,
        back,
        tags: ["dontknow-fixture"],
        suspended: false,
      });
    }
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, { back: BACK, size: SIZE });
}

async function openStudyMode(page: import("@playwright/test").Page, mode: "learn" | "test"): Promise<void> {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await seedSyntheticCards(page);
  await page.goto(`/study?q=tag:dontknow-fixture&mode=${mode}`);
  await expect(page.locator("main#main")).toBeVisible({ timeout: 60_000 });
}

test("Learn reveals the answer on don't know and brings the card back", async ({ page }) => {
  await openStudyMode(page, "learn");
  const main = page.locator("main#main");
  await expect(main).toContainText("Synthetic dont-know question");
  await page.getByRole("button", { name: "Don’t know" }).click();
  await expect(main).toContainText("You said you didn’t know");
  await expect(main).toContainText(BACK);
  await page.getByRole("button", { name: "Continue" }).click();
  // The card was re-queued behind the next one, not dropped from the session:
  // a different question leads, and progress still shows none learned yet.
  await expect(main).toContainText("0 of 5 learned");
  await expect(page.getByRole("button", { name: "Don’t know" })).toBeVisible();
  await expect(page.getByRole("button", { name: /I was right/ })).toHaveCount(0);
});

test("Test records don't know honestly, retries it, and only a written answer can be self-marked", async ({ page }) => {
  await openStudyMode(page, "test");
  const main = page.locator("main#main");
  await page.getByRole("button", { name: "Start test" }).click();
  const panels = page.getByTestId("test-question");
  await expect(panels.first()).toBeVisible();
  const total = await panels.count();
  expect(total).toBe(SIZE);

  // Every question: say don't know, except write a (wrong) guess into the one
  // written question so the results screen offers the self-mark there only.
  let wroteGuess = false;
  for (let i = 0; i < total; i++) {
    const panel = panels.nth(i);
    const input = panel.locator("input");
    if ((await input.count()) && !wroteGuess) {
      await input.fill("a wrong guess");
      wroteGuess = true;
    } else {
      await panel.getByRole("button", { name: "Don't know" }).click();
    }
  }
  expect(wroteGuess).toBe(true);
  await page.getByRole("button", { name: /Submit/ }).click();

  await expect(main).toContainText("0/5");
  await expect(main).toContainText("4 you said you didn’t know");
  await expect(main).toContainText("You said you didn't know.");

  // Exactly one override is offered: the written guess. Choice answers and
  // don't-knows can never be self-marked.
  const override = page.getByRole("button", { name: /I was right/ });
  await expect(override).toHaveCount(1);
  await override.click();
  await expect(main).toContainText("1/5");
  await expect(main).toContainText("marked correct by you");

  // The four don't-knows (not the overridden guess) enter the retry round.
  const retryButton = page.getByRole("button", { name: "Retry the 4 you missed" });
  await expect(retryButton).toBeVisible();
  await retryButton.click();
  await expect(page.getByTestId("retry-question")).toHaveCount(4);
  await expect(main).toContainText("Only the 4 you missed are here");
});
