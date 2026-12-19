import { expect, test } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";

test("failed paper extraction keeps the draft and does not claim a save", async ({ page }, testInfo) => {
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  await page.goto("/papers");
  await page.setViewportSize({ width: 390, height: 844 });
  const paperText = page.getByPlaceholder("Paste the paper here…", { exact: true });
  await expect(paperText).toBeVisible({ timeout: 30_000 });
  const draft = "Q1 Explain osmosis [2]";
  await paperText.fill(draft);

  // Reach the exceptional path before saveExtracted without touching a real
  // provider or learner record. The AI client normally absorbs network errors.
  await page.evaluate(() => {
    Object.defineProperty(window.crypto, "randomUUID", {
      configurable: true,
      value: () => { throw new Error("forced extraction failure"); },
    });
  });
  await page.getByRole("button", { name: "Extract questions", exact: true }).click();

  const status = page.getByRole("status").filter({ hasText: "Extraction could not be completed." });
  await expect(status).toBeVisible({ timeout: 30_000 });
  await expect(status).toContainText("Your pasted text is still here");
  await expect(status).toContainText("Check Your papers before retrying");
  await expect(paperText).toHaveValue(draft);
  await expect(page.getByRole("button", { name: "Extract questions", exact: true })).toBeEnabled();
  await expect(page.getByText("No papers uploaded", { exact: true })).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("paper-upload-error-phone.png") });
});
