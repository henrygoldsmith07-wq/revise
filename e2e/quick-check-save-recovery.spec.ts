import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";
import { answerOnScreen } from "./journey-helpers";

const SUBJECT = "wjec-alevel-physics";
const FAILURE_KEY = "__reviseFailQuickCheckWrite";

type SavedState = {
  run: { doneAttemptIds?: string[]; items?: { questionId: string }[] } | null;
  attemptIds: string[];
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
    const attempts: { id: string }[] = await new Promise((resolve) => {
      const all = db.transaction("attempts").objectStore("attempts").getAll();
      all.onsuccess = () => resolve(all.result);
    });
    db.close();
    return {
      run: rows.find((row) => String(row.key).startsWith("revise.quickDiagnosticRuns.v1"))?.value?.[subject] ?? null,
      attemptIds: attempts.map((attempt) => attempt.id).sort(),
    };
  }, SUBJECT);
}

async function injectQuickCheckWriteFailure(page: Page): Promise<void> {
  await page.addInitScript((failureKey) => {
    const originalPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "meta" && String(value?.key).includes("revise.quickDiagnosticRuns.v1") && localStorage.getItem(failureKey) === "1") {
        throw new DOMException("Injected quick-check write failure", "UnknownError");
      }
      return originalPut.call(this, value, key);
    };
  }, FAILURE_KEY);
}

async function setWriteFailure(page: Page, enabled: boolean): Promise<void> {
  await page.evaluate(({ key, value }) => {
    if (value) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
  }, { key: FAILURE_KEY, value: enabled });
}

test("quick-check start save failure keeps the start panel and retries the same selection", async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await injectQuickCheckWriteFailure(page);
  await page.goto("/");
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  await page.goto("/diagnostic");
  const start = page.getByRole("button", { name: "Start quick diagnostic", exact: true });
  await expect(start).toBeVisible({ timeout: 60_000 });
  const before = await savedState(page);

  await setWriteFailure(page, true);
  await start.click();
  const error = page.getByRole("alert").filter({ hasText: "We couldn’t save your quick check." });
  await expect(error).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Nothing has been submitted. Your choices are still here.", { exact: true })).toBeVisible();
  await expect(page.getByText(/^Question \d+ of \d+/)).toHaveCount(0);
  expect(await savedState(page)).toEqual(before);
  const retry = page.getByRole("button", { name: "Try again", exact: true });
  await retry.focus();
  await expect(retry).toBeFocused();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-start-error-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("quick-check-start-error-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });

  await setWriteFailure(page, false);
  await page.keyboard.press("Enter");
  const counter = page.locator("main#main").getByText(/^Question \d+ of \d+/);
  await expect(counter).toContainText("Question 1 of", { timeout: 60_000 });
  await expect.poll(async () => (await savedState(page)).run?.items?.length ?? 0).toBeGreaterThan(0);
  expect((await savedState(page)).attemptIds).toEqual(before.attemptIds);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-start-retry-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("quick-check-start-retry-desktop.png") });
});

test("quick-check progress save failure preserves the mark and retries without a duplicate attempt", async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await injectQuickCheckWriteFailure(page);
  await page.goto("/");
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true, stayOnQuickCheck: true });
  await page.waitForURL(/\/diagnostic\?subject=wjec-alevel-physics/, { timeout: 30_000 });
  const main = page.locator("main#main");
  const counter = main.getByText(/^Question \d+ of \d+/);
  await expect(counter).toContainText("Question 1 of", { timeout: 60_000 });
  const total = (await counter.textContent())!.match(/of (\d+)/)![1];
  await expect.poll(async () => (await savedState(page)).run?.items?.length ?? 0).toBe(Number(total));

  await setWriteFailure(page, true);
  await answerOnScreen(page, false);
  await expect(main.getByText(/on this one\./)).toBeVisible({ timeout: 60_000 });
  const error = page.getByRole("alert").filter({ hasText: "We couldn’t save your place in this quick check." });
  await expect(error).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Your answer and mark are still here. Try again before moving on.", { exact: true })).toBeVisible();
  await expect(main.getByText(/on this one\./)).toBeVisible();
  await expect(page.getByRole("button", { name: /Next question|See what I found/ })).toHaveCount(0);
  await expect.poll(async () => (await savedState(page)).attemptIds.length).toBe(1);
  const before = await savedState(page);
  expect(before.run?.doneAttemptIds ?? []).toHaveLength(0);
  const retry = page.getByRole("button", { name: "Try again", exact: true });
  await retry.focus();
  await expect(retry).toBeFocused();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-progress-error-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("quick-check-progress-error-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });

  await setWriteFailure(page, false);
  await page.keyboard.press("Enter");
  await expect(error).toHaveCount(0, { timeout: 30_000 });
  await expect.poll(async () => (await savedState(page)).run?.doneAttemptIds?.length ?? 0).toBe(1);
  const retried = await savedState(page);
  expect(retried.attemptIds).toEqual(before.attemptIds);
  expect(retried.run?.doneAttemptIds).toEqual(before.attemptIds);
  await page.getByRole("button", { name: /Next question|See what I found/ }).first().click();
  await expect(counter).toContainText(`Question 2 of ${total}`, { timeout: 60_000 });
  await page.waitForFunction(() => window.scrollY === 0);
  expect((await savedState(page)).attemptIds).toEqual(before.attemptIds);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("quick-check-progress-retry-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("quick-check-progress-retry-desktop.png") });
});

test("quick-check finish cleanup failure preserves the result across reload and retries without a duplicate attempt", async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await injectQuickCheckWriteFailure(page);
  await page.goto("/");
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true, stayOnQuickCheck: true });
  await page.waitForURL(/\/diagnostic\?subject=wjec-alevel-physics/, { timeout: 30_000 });
  const main = page.locator("main#main");
  const counter = main.getByText(/^Question \d+ of \d+/);
  await expect(counter).toContainText("Question 1 of", { timeout: 60_000 });
  const total = Number((await counter.textContent())!.match(/of (\d+)/)![1]);

  for (let question = 1; question <= total; question++) {
    await expect(counter).toContainText(`Question ${question} of ${total}`, { timeout: 60_000 });
    await answerOnScreen(page, false);
    await expect(main.getByText(/on this one\./)).toBeVisible({ timeout: 60_000 });
    if (question < total) {
      await main.getByRole("button", { name: "Next question", exact: true }).click();
      continue;
    }

    // The last answer and its progress save are already durable. Fail only the
    // cleanup that clears the completed run when the result opens.
    await expect.poll(async () => (await savedState(page)).run?.doneAttemptIds?.length ?? 0).toBe(total);
    const before = await savedState(page);
    expect(before.attemptIds).toHaveLength(total);
    expect([...(before.run?.doneAttemptIds ?? [])].sort()).toEqual(before.attemptIds);
    await setWriteFailure(page, true);
    await main.getByRole("button", { name: "See what I found", exact: true }).click();

    const result = main.getByText("Your first check is complete", { exact: true });
    await expect(result).toBeVisible({ timeout: 60_000 });
    const error = page.getByRole("alert").filter({ hasText: "We couldn’t finish saving this quick check." });
    await expect(error).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Your result is still here.", { exact: true })).toBeVisible();
    const failed = await savedState(page);
    expect(failed.attemptIds).toEqual(before.attemptIds);
    expect([...(failed.run?.doneAttemptIds ?? [])].sort()).toEqual(before.attemptIds);
    await expect(result).toBeVisible();
    await page.waitForFunction(() => window.scrollY === 0);
    const errorBox = await error.boundingBox();
    expect(errorBox).not.toBeNull();
    expect(errorBox!.y).toBeGreaterThanOrEqual(0);
    expect(errorBox!.y + errorBox!.height).toBeLessThanOrEqual(844);
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("quick-check-finish-error-phone.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
    await page.screenshot({ path: testInfo.outputPath("quick-check-finish-error-desktop.png") });
    await page.setViewportSize({ width: 390, height: 844 });

    await page.reload();
    await expect(result).toBeVisible({ timeout: 60_000 });
    await expect(error).toBeVisible({ timeout: 30_000 });
    const reloaded = await savedState(page);
    expect(reloaded.attemptIds).toEqual(before.attemptIds);
    expect([...(reloaded.run?.doneAttemptIds ?? [])].sort()).toEqual(before.attemptIds);
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("quick-check-finish-reload-phone.png") });

    await setWriteFailure(page, false);
    const retry = error.getByRole("button", { name: "Try again", exact: true });
    await retry.focus();
    await expect(retry).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(error).toHaveCount(0, { timeout: 30_000 });
    await expect.poll(async () => (await savedState(page)).run).toBeNull();
    expect((await savedState(page)).attemptIds).toEqual(before.attemptIds);
    await expect(result).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("quick-check-finish-retry-phone.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
    await page.screenshot({ path: testInfo.outputPath("quick-check-finish-retry-desktop.png") });
  }
});
