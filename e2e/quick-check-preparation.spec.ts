import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";
import { answerOnScreen } from "./journey-helpers";

const SUBJECT = "wjec-alevel-physics";
const FAILURE_KEY = "__reviseFailQuickCheckRead";

type SavedState = {
  run: { doneAttemptIds?: string[]; items?: { questionId: string }[] } | null;
  attempts: number;
};

async function savedState(page: Page): Promise<SavedState> {
  return page.evaluate(async (subject) => {
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      const open = indexedDB.open("revise");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const rows: { key: string; value: Record<string, { doneAttemptIds?: string[]; items?: { questionId: string }[] }> }[] = await new Promise((resolve) => {
      const all = db.transaction("meta").objectStore("meta").getAll();
      all.onsuccess = () => resolve(all.result);
    });
    const attempts: number = await new Promise((resolve) => {
      const count = db.transaction("attempts").objectStore("attempts").count();
      count.onsuccess = () => resolve(count.result);
    });
    db.close();
    return {
      run: rows.find((row) => String(row.key).startsWith("revise.quickDiagnosticRuns.v1"))?.value?.[subject] ?? null,
      attempts,
    };
  }, SUBJECT);
}

test("quick-check preparation failure preserves the saved run and retries it", async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript((failureKey) => {
    const originalGet = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (key: IDBValidKey) {
      if (String(key).includes("revise.quickDiagnosticRuns.v1") && localStorage.getItem(failureKey) === "1") {
        throw new DOMException("Injected quick-check read failure", "UnknownError");
      }
      return originalGet.call(this, key);
    };
  }, FAILURE_KEY);

  await page.goto("/");
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true, stayOnQuickCheck: true });
  await page.waitForURL(/\/diagnostic\?subject=wjec-alevel-physics/, { timeout: 30_000 });
  const main = page.locator("main#main");
  const counter = main.getByText(/^Question \d+ of \d+/);
  await expect(counter).toContainText("Question 1 of", { timeout: 60_000 });
  const total = (await counter.textContent())!.match(/of (\d+)/)![1];

  await answerOnScreen(page, false);
  await expect(main.getByText(/on this one\./)).toBeVisible({ timeout: 60_000 });
  await main.getByRole("button", { name: /Next question|See what I found/ }).first().click();
  await expect(counter).toContainText(`Question 2 of ${total}`, { timeout: 60_000 });
  await expect.poll(async () => (await savedState(page)).run?.doneAttemptIds?.length ?? 0).toBe(1);
  const before = await savedState(page);
  expect(before.run?.items?.map((item) => item.questionId)).toHaveLength(Number(total));

  // Make the next saved-run read fail. The read helper above uses getAll, so
  // it can still inspect the row while the application's get is rejected.
  await page.evaluate((key) => localStorage.setItem(key, "1"), FAILURE_KEY);
  await page.reload();
  const error = page.getByRole("alert").filter({ hasText: "We couldn’t prepare your quick check." });
  await expect(error).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Your saved answers have not been changed.", { exact: true })).toBeVisible();
  expect(await savedState(page)).toEqual(before);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-preparation-error-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("quick-check-preparation-error-desktop.png") });

  // Remove the fault only after the error is visible, then use the learner's
  // explicit recovery action. The same run and attempt history must resume.
  await page.evaluate((key) => localStorage.removeItem(key), FAILURE_KEY);
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(counter).toContainText(`Question 2 of ${total}`, { timeout: 60_000 });
  expect(await savedState(page)).toEqual(before);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-preparation-retry-phone.png") });
});
