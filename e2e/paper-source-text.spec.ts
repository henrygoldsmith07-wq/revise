import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";

type StoredCard = { userId: string; subjectId: string };
type StoredSettings = { userId: string; subjectIds: string[] };

const XSS_TEXT = '<img src="x" onerror="window.__paperSourceXss = true">';
const SOURCE_TEXT = `Q1 Explain osmosis [2]\n${XSS_TEXT}\n${"x".repeat(240)}`;
const MARK_SCHEME_TEXT = "1 mark: water moves from a high water potential to a low water potential";
const SOURCE_RECOVERY = "This paper has no questions, so the preparation, practice and exam actions are unavailable. Use View original text above to copy the original, then paste it into Upload a paper and retry.";
const SOURCE_LESS_RECOVERY = "This paper has no questions, so the preparation, practice and exam actions are unavailable. Paste the paper text into Upload a paper and retry.";

async function seedPapers(page: Page): Promise<boolean> {
  return page.evaluate(async (sourceText) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const cards = await new Promise<StoredCard[]>((resolve) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => resolve(request.result as StoredCard[]);
    });
    const card = cards[0];
    if (!card) {
      db.close();
      return false;
    }
    const settings = await new Promise<StoredSettings[]>((resolve) => {
      const request = db.transaction("settings").objectStore("settings").getAll();
      request.onsuccess = () => resolve(request.result as StoredSettings[]);
    });
    const profile = settings[0];
    const userId = profile?.userId ?? card.userId;
    const subjectId = profile?.subjectIds[0] ?? card.subjectId;

    const createdAt = new Date().toISOString();
    const tx = db.transaction("papers", "readwrite");
    tx.objectStore("papers").put({
      id: "e2e-source-paper",
      userId,
      subjectId,
      title: "E2E source paper",
      sourceText,
      markSchemeText: "1 mark: water moves from a high water potential to a low water potential",
      totalMarks: 0,
      questionIds: [],
      status: "uploaded",
      createdAt,
    });
    tx.objectStore("papers").put({
      id: "e2e-source-less-paper",
      userId,
      subjectId,
      title: "E2E source-less paper",
      totalMarks: 0,
      questionIds: [],
      status: "uploaded",
      createdAt,
    });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
    return true;
  }, SOURCE_TEXT);
}

test("saved paper originals are readable by keyboard without overflowing the page", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  await expect(async () => expect(await seedPapers(page)).toBe(true)).toPass({ timeout: 30_000 });
  await page.goto("/papers");
  await expect(page.getByText("E2E source paper", { exact: true })).toBeVisible({ timeout: 30_000 });

  const summary = page.locator('summary[aria-label="View original text for E2E source paper"]');
  await expect(summary).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('summary[aria-label="View original text for E2E source-less paper"]')).toHaveCount(0);

  const sourceCard = page.locator("li").filter({ hasText: "E2E source paper" });
  const sourceLessCard = page.locator("li").filter({ hasText: "E2E source-less paper" });
  await expect(sourceCard.getByText(SOURCE_RECOVERY, { exact: true })).toBeVisible();
  await expect(sourceLessCard.getByText(SOURCE_LESS_RECOVERY, { exact: true })).toBeVisible();
  for (const card of [sourceCard, sourceLessCard]) {
    await expect(card.getByRole("button", { name: "Plan prep", exact: true })).toBeDisabled();
    await expect(card.getByRole("button", { name: "Practise paper", exact: true })).toBeDisabled();
    await expect(card.getByRole("button", { name: "Full exam conditions", exact: true })).toBeDisabled();
  }
  await sourceCard.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-questionless-recovery-phone.png") });

  const original = page.getByText(/Q1 Explain osmosis/);
  const markScheme = page.getByText(new RegExp(MARK_SCHEME_TEXT));
  const injectedText = page.getByText(XSS_TEXT, { exact: false });
  await expect(original).toHaveCount(0);
  await expect(markScheme).toHaveCount(0);
  await expect(injectedText).toHaveCount(0);

  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(original).toBeVisible();
  await expect(markScheme).toBeVisible();
  await expect(injectedText).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)["__paperSourceXss"])).toBeUndefined();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await summary.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-source-phone.png") });

  await page.keyboard.press("Enter");
  await expect(original).toHaveCount(0);
  await expect(markScheme).toHaveCount(0);
  await expect(injectedText).toHaveCount(0);

  await summary.click();
  await expect(original).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await summary.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("paper-source-desktop.png") });
  await sourceLessCard.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("paper-questionless-recovery-desktop.png") });
});
