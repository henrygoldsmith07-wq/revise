import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding, dismissIntro, todayOrOnboarding } from "./helpers";

const MCQ_ID = "cnt:question:aqa-gcse-chemistry-isotopes";
const MCQ_STEM = "Which statement about two isotopes of the same element is correct?";
const REPAIR_ID = "cnt:question:repair-depth-phys-drag-recall";
const REPAIR_CHECK_PROMPT = "Why does a falling object eventually reach terminal velocity?";

async function openProfile(page: Page, board: string, subjectName: string): Promise<void> {
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board, subjectNames: [subjectName], skipExamDates: true });
  }
}

test("practice MCQ choices keep the visible question as their group name", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openProfile(page, "AQA", "Chemistry");
  await page.goto(`/practice?question=${encodeURIComponent(MCQ_ID)}`);

  const group = page.getByRole("radiogroup", { name: MCQ_STEM, exact: true });
  await expect(group).toBeVisible({ timeout: 30_000 });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(4);
  await expect(page.getByRole("radiogroup", { name: "Choose one answer", exact: true })).toHaveCount(0);

  const selected = radios.first();
  await selected.click();
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Submit for marking", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Examiner marking/ })).toBeVisible({ timeout: 30_000 });
  await expect(group).toBeVisible();
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await expect(selected).toBeDisabled();

  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("practice-mcq-prompt-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("practice-mcq-prompt-desktop.png") });
});

test("repair check choices keep their question attached through the result", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openProfile(page, "WJEC", "Physics");
  await page.goto(`/practice?question=${encodeURIComponent(REPAIR_ID)}`);

  const answer = page.getByLabel("Your answer", { exact: true }).first();
  await expect(answer).toBeVisible({ timeout: 30_000 });
  await answer.fill("I do not know");
  await page.getByRole("button", { name: "Submit for marking", exact: true }).click();

  const repair = page.getByTestId("repair-teaching");
  await expect(repair).toBeVisible({ timeout: 30_000 });
  await repair.getByRole("button", { name: /Check you have it/ }).click();
  const group = repair.getByRole("radiogroup", { name: REPAIR_CHECK_PROMPT, exact: true });
  await expect(group).toBeVisible({ timeout: 30_000 });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(4);

  const checkButton = repair.getByRole("button", { name: "Check answer", exact: true });
  await expect(checkButton).toBeDisabled();
  await expect(radios.first()).toHaveAttribute("tabindex", "0");
  await expect(radios.nth(1)).toHaveAttribute("tabindex", "-1");
  await radios.first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(radios.nth(1)).toBeFocused();
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(1)).toHaveAttribute("tabindex", "0");
  await expect(radios.first()).toHaveAttribute("tabindex", "-1");
  await expect(checkButton).toBeEnabled();
  await expect(repair.getByRole("status")).toHaveCount(0);

  await page.keyboard.press("Home");
  await expect(radios.first()).toBeFocused();
  await expect(radios.first()).toHaveAttribute("aria-checked", "true");
  await expect(repair.getByRole("status")).toHaveCount(0);

  const selected = group.getByRole("radio", { name: /Drag increases with speed until it equals the weight/ });
  await selected.click();
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await expect(selected).toBeEnabled();
  await expect(repair.getByRole("status")).toHaveCount(0);

  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("repair-check-draft-phone.png") });

  await checkButton.click();
  const status = repair.getByRole("status");
  await expect(status).toContainText("Right.");
  await expect(status).toBeFocused();
  await expect(group).toBeVisible();
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await expect(selected).toBeDisabled();
  await expect(repair.getByText("Not recorded. The question in your next step is the one that counts.", { exact: true })).toBeVisible();

  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("repair-check-result-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("repair-check-result-desktop.png") });
});

test("repair check confirms an incorrect draft before showing the right answer", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openProfile(page, "WJEC", "Physics");
  await page.goto(`/practice?question=${encodeURIComponent(REPAIR_ID)}`);

  const answer = page.getByLabel("Your answer", { exact: true }).first();
  await expect(answer).toBeVisible({ timeout: 30_000 });
  await answer.fill("I do not know");
  await page.getByRole("button", { name: "Submit for marking", exact: true }).click();

  const repair = page.getByTestId("repair-teaching");
  await expect(repair).toBeVisible({ timeout: 30_000 });
  await repair.getByRole("button", { name: /Check you have it/ }).click();
  const group = repair.getByRole("radiogroup", { name: REPAIR_CHECK_PROMPT, exact: true });
  await expect(group).toBeVisible({ timeout: 30_000 });

  const wrong = group.getByRole("radio", { name: /Its weight decreases as it falls/ });
  const correct = group.getByRole("radio", { name: /Drag increases with speed until it equals the weight/ });
  await wrong.click();
  await expect(wrong).toHaveAttribute("aria-checked", "true");
  await expect(repair.getByRole("status")).toHaveCount(0);
  await repair.getByRole("button", { name: "Check answer", exact: true }).click();

  const status = repair.getByRole("status");
  await expect(status).toContainText("Not this time.");
  await expect(status).toBeFocused();
  await expect(wrong).toBeDisabled();
  await expect(wrong).toContainText("Your incorrect pick.");
  await expect(correct).toContainText("Correct answer.");
  await expect(correct).toHaveAttribute("aria-checked", "false");
});

test("onboarding diagnostic choices use native keyboard radios and keep the draft", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) !== "onboarding") {
    test.skip(true, "This browser context already has onboarding complete");
  }

  await dismissIntro(page);

  const board = page.getByRole("button", { name: /WJEC/i }).first();
  await expect(async () => {
    await board.click();
    await expect(board).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("button", { name: /^Continue$/i }).click();
  await page.getByRole("button", { name: /Physics/i }).first().click();
  await page.getByRole("button", { name: /^Continue$/i }).click();
  await page.getByRole("button", { name: /^Continue$/i }).click();

  const group = page.getByRole("radiogroup", { name: "Diagnostic choice", exact: true });
  await expect(group).toBeVisible({ timeout: 30_000 });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(2);
  const quick = radios.nth(0);
  const skip = radios.nth(1);
  await expect(quick).toBeChecked();
  await expect(skip).not.toBeChecked();

  // Native radios put the group in the tab order once, then arrows move and
  // select within it. The old custom buttons incorrectly stopped at both.
  await quick.focus();
  await page.keyboard.press("Tab");
  await expect(skip).not.toBeFocused();
  await quick.focus();
  await page.keyboard.press("ArrowDown");
  await expect(skip).toBeFocused();
  await expect(skip).toBeChecked();
  await expect(quick).not.toBeChecked();
  await page.keyboard.press("ArrowUp");
  await expect(quick).toBeFocused();
  await expect(quick).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(skip).toBeChecked();

  await page.getByRole("button", { name: /^Continue$/i }).click();
  await expect(page.getByText("Your first step is ready", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(group).toBeVisible();
  await expect(skip).toBeChecked();

  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("onboarding-diagnostic-choice-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await group.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("onboarding-diagnostic-choice-desktop.png") });
});

test("practice written answers keep each part name and prompt", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openProfile(page, "WJEC", "Mathematics");
  await page.goto(`/practice?question=${encodeURIComponent("cnt:question:maths-quadratic-discriminant")}`);

  const answers = page.getByLabel(/your answer for part/i);
  await expect(answers).toHaveCount(2, { timeout: 30_000 });
  const first = answers.nth(0);
  const second = answers.nth(1);
  await expect(first).toHaveAccessibleName(/\(a\)/i);
  await expect(second).toHaveAccessibleName(/\(b\)/i);
  await expect(first).toHaveAccessibleDescription(/Show that/);
  await expect(second).toHaveAccessibleDescription(/Hence find/);

  await first.fill("First answer stays here");
  await second.fill("Second answer stays here");
  await expect(first).toHaveValue("First answer stays here");
  await expect(second).toHaveValue("Second answer stays here");

  await expect(page.getByRole("button", { name: "Dictate for part (a)", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Dictate for part (b)", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Photo of working for part (a)", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Photo of working for part (b)", exact: true })).toBeVisible();
  await expect(page.getByLabel("Upload photo of handwritten working for part (a)", { exact: true })).toHaveCount(1);
  await expect(page.getByLabel("Upload photo of handwritten working for part (b)", { exact: true })).toHaveCount(1);

  const initialMathsA = page.getByRole("button", { name: "Maths symbols for part (a)", exact: true });
  const initialMathsB = page.getByRole("button", { name: "Maths symbols for part (b)", exact: true });
  await initialMathsA.focus();
  await page.keyboard.press("Enter");
  await expect(initialMathsA).toHaveAttribute("aria-expanded", "true");
  const initialMathsGroupA = page.getByRole("group", { name: "Maths symbols for part (a)", exact: true });
  await expect(initialMathsGroupA).toBeVisible();
  await expect(initialMathsGroupA.getByRole("button", { name: "Multiply for part (a)", exact: true })).toBeVisible();
  await initialMathsB.click();
  await expect(initialMathsB).toHaveAttribute("aria-expanded", "true");
  const initialMathsGroupB = page.getByRole("group", { name: "Maths symbols for part (b)", exact: true });
  await expect(initialMathsGroupB).toBeVisible();
  await expect(initialMathsGroupB.getByRole("button", { name: "Multiply for part (b)", exact: true })).toBeVisible();
  await initialMathsA.focus();
  await page.keyboard.press("Enter");
  await initialMathsB.click();
  await expect(initialMathsA).toHaveAttribute("aria-expanded", "false");
  await expect(initialMathsB).toHaveAttribute("aria-expanded", "false");
  await expect(first).toHaveValue("First answer stays here");
  await expect(second).toHaveValue("Second answer stays here");

  await first.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("practice-written-prompts-phone.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await first.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("practice-written-prompts-desktop.png"), fullPage: true });

  await page.getByRole("button", { name: "Submit for marking", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Examiner marking/ })).toBeVisible({ timeout: 30_000 });

  await page.setViewportSize({ width: 390, height: 844 });
  const improveA = page.getByRole("button", { name: "Improve my answer for part (a)", exact: true });
  const improveB = page.getByRole("button", { name: "Improve my answer for part (b)", exact: true });
  await expect(improveA).toBeVisible();
  await expect(improveB).toBeVisible();
  await improveA.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("group", { name: "Improve your answer to part (a)", exact: true })).toBeVisible();
  await improveB.click();
  const rewritePanels = page.getByRole("group", { name: /Improve your answer to part/i });
  await expect(rewritePanels).toHaveCount(2);
  await expect(rewritePanels.nth(0)).toHaveAccessibleName(/\(a\)/i);
  await expect(rewritePanels.nth(1)).toHaveAccessibleName(/\(b\)/i);
  const rewrites = page.getByLabel(/your rewrite for part/i);
  await expect(rewrites).toHaveCount(2);
  await expect(rewrites.nth(0)).toHaveAccessibleName(/\(a\)/i);
  await expect(rewrites.nth(1)).toHaveAccessibleName(/\(b\)/i);
  await expect(rewrites.nth(0)).toHaveAccessibleDescription(/Show that/);
  await expect(rewrites.nth(1)).toHaveAccessibleDescription(/Hence find/);
  await expect(rewrites.nth(0)).toHaveValue("First answer stays here");
  await expect(rewrites.nth(1)).toHaveValue("Second answer stays here");

  const panelA = rewritePanels.nth(0);
  const panelB = rewritePanels.nth(1);
  await expect(panelA.getByRole("button", { name: "Dictate for part (a)", exact: true })).toBeVisible();
  await expect(panelB.getByRole("button", { name: "Dictate for part (b)", exact: true })).toBeVisible();
  await expect(panelA.getByRole("button", { name: "Photo of working for part (a)", exact: true })).toBeVisible();
  await expect(panelB.getByRole("button", { name: "Photo of working for part (b)", exact: true })).toBeVisible();
  await expect(page.getByLabel("Upload photo of handwritten working for part (a)", { exact: true })).toHaveCount(1);
  await expect(page.getByLabel("Upload photo of handwritten working for part (b)", { exact: true })).toHaveCount(1);

  const mathsA = panelA.getByRole("button", { name: "Maths symbols for part (a)", exact: true });
  const mathsB = panelB.getByRole("button", { name: "Maths symbols for part (b)", exact: true });
  await mathsA.focus();
  await page.keyboard.press("Enter");
  await expect(mathsA).toHaveAttribute("aria-expanded", "true");
  const mathsGroupA = panelA.getByRole("group", { name: "Maths symbols for part (a)", exact: true });
  await expect(mathsGroupA).toBeVisible();
  await expect(mathsGroupA.getByRole("button", { name: "Multiply for part (a)", exact: true })).toBeVisible();
  await mathsB.click();
  await expect(mathsB).toHaveAttribute("aria-expanded", "true");
  const mathsGroupB = panelB.getByRole("group", { name: "Maths symbols for part (b)", exact: true });
  await expect(mathsGroupB).toBeVisible();
  await expect(mathsGroupB.getByRole("button", { name: "Multiply for part (b)", exact: true })).toBeVisible();
  await mathsA.focus();
  await page.keyboard.press("Enter");
  await mathsB.click();
  await expect(mathsA).toHaveAttribute("aria-expanded", "false");
  await expect(mathsB).toHaveAttribute("aria-expanded", "false");
  await expect(rewrites.nth(0)).toHaveValue("First answer stays here");
  await expect(rewrites.nth(1)).toHaveValue("Second answer stays here");

  await rewrites.first().scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("practice-rewrite-prompts-phone.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await rewrites.first().scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("practice-rewrite-prompts-desktop.png"), fullPage: true });
});
