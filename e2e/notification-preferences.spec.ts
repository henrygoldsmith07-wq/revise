import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding } from "./helpers";

async function onboard(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
}

test("browser notifications stay off and explain themselves when permission is denied", async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    class DeniedNotification {
      static permission = "denied";
      static requestPermission = async () => "denied";
    }
    Object.defineProperty(window, "Notification", { configurable: true, value: DeniedNotification });
  });
  await onboard(page);
  await page.goto("/settings");
  const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Exam countdown", exact: true }) });
  const toggle = section.getByRole("button", { name: "Off", exact: true });
  await expect(toggle).toBeVisible({ timeout: 60_000 });
  await toggle.click();
  await expect(section.getByRole("button", { name: "Off", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(section.getByRole("status")).toContainText(/not allowed|blocked|cannot show/i);
  await expect(section.getByRole("status")).toContainText(/Today banner/i);
});

test("a saved notification opt-in is cleared when permission is withdrawn", async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    class MutableNotification {
      static get permission() {
        return sessionStorage.getItem("notification-permission") ?? "granted";
      }
      static requestPermission = async () => "granted";
    }
    Object.defineProperty(window, "Notification", { configurable: true, value: MutableNotification });
  });
  await onboard(page);
  await page.goto("/settings");
  const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Exam countdown", exact: true }) });
  await section.getByRole("button", { name: "Off", exact: true }).click();
  await expect(section.getByRole("button", { name: "On", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => sessionStorage.setItem("notification-permission", "denied"));
  await page.reload();
  await expect(section.getByRole("button", { name: "Off", exact: true })).toHaveAttribute("aria-pressed", "false", { timeout: 60_000 });
  await expect(section.getByRole("status")).toContainText(/not allowed|blocked/i);
  await expect(section.getByRole("status")).toContainText(/Today banner/i);
});
