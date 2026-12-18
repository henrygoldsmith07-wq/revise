import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

test("the tutor opening stays at the top and a student message can still scroll to activity", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });

  await page.goto("/tutor");
  const log = page.getByRole("log", { name: "Tutor conversation" });
  await expect(log).toBeVisible({ timeout: 60_000 });
  await expect(log.locator(":scope > div").first()).toBeVisible({ timeout: 60_000 });
  await expect(log).toHaveAttribute("aria-busy", "false", { timeout: 60_000 });
  await expect(page.getByRole("group", { name: "Quick prompts" })).toBeVisible();
  // Let any smooth scroll triggered by the opening reply finish.
  await page.waitForTimeout(500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  const composer = page.getByLabel("Ask the tutor");
  await composer.fill("Explain one key idea.");
  await composer.evaluate((element) => {
    window.scrollTo(0, 0);
    element.closest("form")?.requestSubmit();
  });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
