import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

/**
 * Real-browser check for the missed-only retry round on the study screen.
 * Five synthetic text cards share one answer: buildTest then has no distinct
 * distractor, so the first option is always the right one and the check is
 * deterministic without reading app internals into the test.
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
        id: `fixture:retry-${i + 1}`,
        front: `Synthetic retry question ${i + 1}`,
        back,
        tags: ["retry-fixture"],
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

async function openTest(page: import("@playwright/test").Page): Promise<void> {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await seedSyntheticCards(page);
  await page.goto("/study?q=tag:retry-fixture&mode=test");
  await expect(page.locator("main#main")).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Start test" }).click();
  await expect(page.getByRole("button", { name: /Submit/ })).toBeVisible();
}

/** Answer one question correctly from its visible content, whatever kind it is. */
async function answerCorrectly(panel: import("@playwright/test").Locator): Promise<void> {
  const options = panel.locator("ul").getByRole("button");
  if (await options.count()) {
    const texts = await options.allTextContents();
    const trueIndex = texts.findIndex((text) => text.trim() === "True");
    if (trueIndex >= 0) {
      // True/false: the prompt shows the proposed answer, so "True" is right
      // exactly when that proposal matches the card's answer.
      const prompt = (await panel.textContent()) ?? "";
      await options.nth(prompt.includes(`Proposed answer: ${BACK}`) ? trueIndex : trueIndex + 1).click();
      return;
    }
    const rightIndex = texts.findIndex((text) => text.trim() === BACK);
    await options.nth(rightIndex >= 0 ? rightIndex : 0).click();
    return;
  }
  await panel.locator("input").fill(BACK);
}

async function answerAllCorrectly(page: import("@playwright/test").Page, testId: string): Promise<void> {
  const questions = page.getByTestId(testId);
  // count() does not wait: after starting a round the old panels are gone and
  // the new ones paint on the next render.
  await expect(questions.first()).toBeVisible();
  const count = await questions.count();
  for (let i = 0; i < count; i++) await answerCorrectly(questions.nth(i));
}

test("retry round carries only missed questions and clears each after two correct answers", async ({ page }) => {
  await openTest(page);
  const main = page.locator("main#main");

  // First round: answer every other question correctly and leave the rest blank.
  const panels = page.getByTestId("test-question");
  const total = await panels.count();
  expect(total).toBe(SIZE);
  const missedPrompts: string[] = [];
  for (let i = 0; i < total; i++) {
    if (i % 2 === 0) await answerCorrectly(panels.nth(i));
    else missedPrompts.push((await panels.nth(i).textContent()) ?? "");
  }
  expect(missedPrompts).toHaveLength(2);
  await page.getByRole("button", { name: /Submit/ }).click();

  // Only the two unanswered questions enter the retry round.
  const retryButton = page.getByRole("button", { name: "Retry the 2 you missed" });
  await expect(retryButton).toBeVisible();
  await retryButton.click();
  await expect(main).toContainText("Only the 2 you missed are here");
  const retryPrompts = await page.getByTestId("retry-question").allTextContents();
  expect(retryPrompts).toHaveLength(2);
  for (const missed of missedPrompts) {
    const number = /Synthetic retry question (\d+)/.exec(missed)?.[1];
    expect(number).toBeTruthy();
    expect(retryPrompts.some((text) => text.includes(`Synthetic retry question ${number}`))).toBe(true);
  }

  // One correct round is not enough: each needs two in a row.
  await answerAllCorrectly(page, "retry-question");
  await page.getByRole("button", { name: "Check retry answers" }).click();
  await expect(main).toContainText("2 of 2 correct this round");
  await expect(main).toContainText("Retry 2 remaining");
  await expect(main).toContainText("0 of 2 cleared");

  await page.getByRole("button", { name: "Retry 2 remaining" }).click();
  await answerAllCorrectly(page, "retry-question");
  await page.getByRole("button", { name: "Check retry answers" }).click();
  await expect(main).toContainText("Every missed question is now correct twice.");
  await expect(main).toContainText("2 of 2 cleared");
});

test("a session with no misses leaves the normal completion actions usable", async ({ page }) => {
  await openTest(page);
  const main = page.locator("main#main");
  await answerAllCorrectly(page, "test-question");
  await page.getByRole("button", { name: /Submit/ }).click();
  await expect(main).toContainText("/5");
  await expect(page.getByRole("button", { name: /Retry the .* you missed/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Take another" })).toBeVisible();
  await page.getByRole("button", { name: "Take another" }).click();
  await expect(page.getByRole("button", { name: "Start test" })).toBeVisible();
});
