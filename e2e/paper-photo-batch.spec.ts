import { expect, test, type Page, type Route } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function photos(count: number, prefix: string) {
  return Array.from({ length: count }, (_, index) => ({
    name: `${prefix}-${index + 1}.png`,
    mimeType: "image/png",
    buffer: PNG,
  }));
}

async function enableAiConsent(page: Page): Promise<void> {
  await page.goto("/settings");
  const section = page.locator("section", { hasText: "Use AI for marking, explanations" });
  const toggle = section.getByRole("button", { name: /^(On|Off)$/ });
  await expect(toggle).toBeVisible({ timeout: 30_000 });
  await expect(async () => {
    await expect(toggle).toBeEnabled({ timeout: 10_000 });
    if ((await toggle.getAttribute("aria-pressed")) !== "true") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true", { timeout: 5_000 });
  }).toPass({ timeout: 30_000 });
}

test("paper photo batches preserve readable pages and explain every outcome", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  let ocrCalls = 0;
  let failAll = false;
  let releaseFirst = () => {};
  const firstRequest = new Promise<void>((resolve) => { releaseFirst = resolve; });

  await page.route("**/api/ai", async (route: Route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.fallback();
    const body = request.postDataJSON() as { task?: string } | null;
    if (body?.task !== "ocr") return route.fallback();

    ocrCalls += 1;
    const call = ocrCalls;
    if (call === 1) await firstRequest;
    if (failAll || call === 2) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "test unreadable" }),
      });
      return;
    }
    if (call === 3) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          source: "ai",
          note: "blank page",
          data: { text: " \n\t ", confidence: 0.01 },
        }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        source: "ai",
        data: { text: `OCR page ${call}`, confidence: 0.99 },
      }),
    });
  });

  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }
  await enableAiConsent(page);
  await page.goto("/papers");
  await page.setViewportSize({ width: 390, height: 844 });

  const input = page.locator("label").filter({ hasText: "Photograph paper" }).locator('input[type="file"]');
  const fileInputs = page.locator('input[type="file"]');
  const paperText = page.getByPlaceholder("Paste the paper here…", { exact: true });
  const markSchemeText = page.getByPlaceholder("Paste the mark scheme here…", { exact: true });
  await expect(paperText).toBeVisible({ timeout: 30_000 });
  await paperText.fill("Existing draft");

  await input.setInputFiles(photos(4, "mixed"));
  try {
    const busyButton = page.getByRole("button", { name: "Reading pages…", exact: true });
    await expect(busyButton).toBeVisible();
    await expect(busyButton).toBeDisabled();
    await expect(paperText).toHaveJSProperty("readOnly", true);
    await expect(markSchemeText).toHaveJSProperty("readOnly", true);
    await expect(fileInputs).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) await expect(fileInputs.nth(index)).toBeDisabled();
    await page.screenshot({ path: testInfo.outputPath("paper-photo-busy-phone.png") });
  } finally {
    releaseFirst();
  }

  const partialStatus = page.getByRole("status").filter({ hasText: "Could not read photos 2 and 3" });
  await expect(partialStatus).toBeVisible({ timeout: 30_000 });
  await expect(paperText).toHaveJSProperty("readOnly", false);
  await expect(markSchemeText).toHaveJSProperty("readOnly", false);
  for (let index = 0; index < 3; index += 1) await expect(fileInputs.nth(index)).toBeEnabled();
  await expect(page.getByRole("button", { name: "Extract questions", exact: true })).toBeEnabled();
  await expect(partialStatus).toContainText("2 photos read and added");
  await expect(partialStatus).toContainText("Note: Cloud AI is not switched on yet.");
  await expect(partialStatus).toContainText("Note: blank page");
  const partialText = await paperText.inputValue();
  expect(partialText).toContain("Existing draft");
  expect(partialText).toContain("OCR page 1");
  expect(partialText).toContain("OCR page 4");
  expect(partialText).not.toContain("OCR page 2");
  expect(partialText).not.toContain("OCR page 3");
  expect(ocrCalls).toBe(4);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await partialStatus.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-photo-partial-phone.png") });

  await page.setViewportSize({ width: 1440, height: 900 });
  await partialStatus.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-photo-partial-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });

  await input.setInputFiles(photos(13, "limited"));
  const limitStatus = page.getByRole("status").filter({ hasText: "remaining 1 photo" });
  await expect(limitStatus).toBeVisible({ timeout: 60_000 });
  await expect(limitStatus).toContainText("12 photos read and added");
  await expect(limitStatus).toContainText("Only the first 12 photos were included");
  expect(ocrCalls).toBe(16);
  const limitedText = await paperText.inputValue();
  expect(limitedText).toContain("Existing draft");
  expect(limitedText).toContain("OCR page 1");
  expect(limitedText).toContain("OCR page 16");
  expect(limitedText).not.toContain("OCR page 17");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await limitStatus.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-photo-limit-phone.png") });

  failAll = true;
  const beforeFailure = await paperText.inputValue();
  await input.setInputFiles(photos(2, "failed"));
  const errorStatus = page.getByRole("status").filter({ hasText: "Could not read photos 1 and 2" });
  await expect(errorStatus).toBeVisible({ timeout: 30_000 });
  expect(await paperText.inputValue()).toBe(beforeFailure);
  expect(ocrCalls).toBe(18);
  expect((await errorStatus.textContent())?.match(/Cloud AI is not switched on yet\./g)).toHaveLength(1);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await errorStatus.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("paper-photo-error-phone.png") });
});
