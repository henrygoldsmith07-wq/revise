import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

/**
 * Quizlet offers a 25:00 Pomodoro with a Start button; Anki's Aura add-on
 * keeps the timer running through a review session with pause/resume and
 * preserved state. Check the same journey here through the real Study page:
 * start, tick down, pause, survive a reload, reset — with no card or progress
 * changes claimed anywhere.
 */
test("a focus timer can be started, paused, resumed after reload and reset", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });

  await page.goto("/study");
  await page.getByRole("button", { name: "Focus timer" }).click();
  const panel = page.getByRole("region", { name: "Pomodoro timer" });
  const time = panel.getByTestId("focus-time");
  await expect(time).toHaveText("25:00");

  const start = panel.getByRole("button", { name: "Start", exact: true });
  await start.click();
  await expect(panel.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect.poll(async () => (await time.textContent())?.trim(), { timeout: 6_000 }).not.toBe("25:00");

  await panel.getByRole("button", { name: "Pause" }).click();
  await expect(start).toBeVisible();
  const paused = (await time.textContent())?.trim() ?? "";
  expect(paused).toMatch(/^24:\d{2}$/);

  // The saved state is device-local and survives a reload: still paused, same
  // remainder, and the panel is opt-in again on the fresh page.
  await page.reload();
  await page.getByRole("button", { name: "Focus timer" }).click();
  const reloaded = page.getByRole("region", { name: "Pomodoro timer" });
  await expect(reloaded.getByTestId("focus-time")).toHaveText(paused);

  await reloaded.getByRole("button", { name: "Reset" }).click();
  await expect(reloaded.getByTestId("focus-time")).toHaveText("25:00");
  await expect(reloaded.getByText("Time only. This timer does not change your cards, streak or progress.")).toBeVisible();
});
