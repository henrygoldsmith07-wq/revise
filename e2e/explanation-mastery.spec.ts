import { expect, test } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";

test("Study exposes an explanation mastery mode", async ({ page }) => {
  await page.goto("/");

  const today = page.locator("main#main");
  if ((await todayOrOnboarding(page)) === "onboarding") {
    await completeOnboarding(page);
    await expect(today).toBeVisible({ timeout: 15_000 });
  }

  await page.goto("/study");
  // The mode picker sits behind the "More" disclosure; the daily session is the default.
  await page.getByRole("button", { name: "More ways to study" }).click();
  await expect(today).toContainText("Explain mastery");
  await page.getByRole("button", { name: "Start explain mastery" }).click();
  await expect(today).toContainText("Explain a topic from memory");
  await expect(today).toContainText("Check my explanation");
  await expect(page.getByRole("button", { name: "Dictate", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Photo of working", exact: true })).toBeVisible();

  await page.getByLabel("Your answer").fill("Force equals mass times acceleration.");
  await page.getByRole("button", { name: "Check my explanation" }).click();
  await expect(today).toContainText("Reference summary");
  await expect(today).toContainText("Still to add");
});
