import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";

async function onboard(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
}

test("the trusted coverage table is a labelled keyboard-scrollable region", async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page);
  await page.goto("/readiness/trusted-coverage");
  const region = page.locator(".overflow-x-auto.card");
  await expect(region).toBeVisible({ timeout: 60_000 });
  await expect(region).toHaveAttribute("tabindex", "0");
  await expect(region).toHaveAttribute("role", "region");
  await expect(region).toHaveAccessibleName(/statement/i);
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});
