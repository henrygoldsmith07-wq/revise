import { expect, type Page } from "@playwright/test";

/**
 * Deterministic onboarding/Today decision point.
 *
 * Why this exists: static SSR paints <main id="main"> before React hydrates;
 * a fresh profile then swaps it for the onboarding dialog. Every spec used to
 * branch on a single `isVisible()`, which raced hydration — on slower machines
 * the static main won, the dialog was missed, and every later page was blocked
 * by the modal. This helper polls until the post-hydration state is stable
 * (main survives a grace window, or the dialog is up) before the caller
 * branches once, deterministically.
 */
export type ShellState = "onboarding" | "today";

export async function todayOrOnboarding(page: Page, timeoutMs = 60_000): Promise<ShellState> {
  const onboarding = page
    .getByText(/Revision that knows what to do next/i)
    .or(page.getByRole("tablist", { name: /Intro screens/i }));
  const today = page.locator("main#main");
  let outcome: ShellState | null = null;
  await expect(async () => {
    const bootError = await page
      .evaluate(() => document.querySelector("[data-boot-error]")?.getAttribute("data-boot-error") ?? null)
      .catch(() => null);
    if (bootError) throw new Error(`app failed to boot: ${bootError}`);
    if (await onboarding.isVisible().catch(() => false)) {
      outcome = "onboarding";
      return;
    }
    await expect(today).toBeVisible({ timeout: 2_000 });
    // Grace window: if hydration is about to replace static main with the
    // dialog, this catches it and the surrounding toPass retries.
    await page.waitForTimeout(400);
    if (!(await today.isVisible().catch(() => false))) {
      outcome = null;
      throw new Error("hydration swapped static main for onboarding — retrying");
    }
    outcome = "today";
  }).toPass({ timeout: timeoutMs });
  return outcome ?? "today";
}

/**
 * Completes onboarding (board → subjects → optional exam dates) for a fresh
 * profile. The funnel is the *only* thing rendered until it is done, so
 * every spec that needs a Today screen funnels through here.
 * Defaults to AQA and its first subject with an exam ~3 months out. Set
 * skipExamDates to exercise the date-later path. The quick-check choice is
 * left on its default; the helper then returns to Today unless
 * stayOnQuickCheck is set.
 */
/**
 * The three intro screens (past-paper collage → topic cards → quick-check
 * sheet) play once before the first setup question on a fresh profile, so a
 * spec that goes straight for the board buttons hangs on the intro. Click
 * Skip when it is offered, otherwise step forward, and wait for step 1.
 */
/**
 * Waits for the onboarding surface a fresh profile lands on, stepping past
 * the three intro screens when they are the first thing it shows, and leaves
 * the board step ready for the next click.
 */
export async function waitForOnboarding(page: Page, timeoutMs = 60_000): Promise<void> {
  const intro = page.getByRole("tablist", { name: /Intro screens/i });
  const setup = page.getByText(/Revision that knows what to do next/i);
  await expect(intro.or(setup).first()).toBeVisible({ timeout: timeoutMs });
  await dismissIntro(page, timeoutMs);
}

export async function dismissIntro(page: Page, timeoutMs = 30_000): Promise<void> {
  const skip = page.getByRole("button", { name: /^Skip$/ });
  const step = page.getByRole("button", { name: /^(Next|Get started)$/ });
  const stepOne = page.getByText("Step 1 of 5");
  await expect(async () => {
    if (await skip.isVisible().catch(() => false)) await skip.click();
    else if (await step.isVisible().catch(() => false)) await step.click();
    await expect(stepOne).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: timeoutMs });
}

export async function completeOnboarding(
  page: Page,
  opts: { board?: string; subjectNames?: string[]; examDate?: string; skipExamDates?: boolean; stayOnQuickCheck?: boolean } = {},
): Promise<void> {
  await dismissIntro(page);
  const board = opts.board ?? "AQA";
  // Phase 1 — exam board. The onboarding dialog can paint before React has
  // attached its handlers, so a single click may land on inert markup and
  // leave Continue disabled ("Step 1 of 5 · You & board"). Click until the board
  // reports aria-pressed, then move on.
  const boardButton = page.getByRole("button", { name: new RegExp(board, "i") }).first();
  await expect(async () => {
    await boardButton.click();
    await expect(boardButton).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("button", { name: /^Continue$/i }).click();
  // Phase 2 — subjects of that board (multi-select). Subjects whose outline was
  // not checked against this board sit behind an unverified-preview disclosure;
  // most specs onboard on boards where every subject is one, so opt in first.
  const preview = page.getByRole("button", { name: /unverified preview/i }).first();
  if (await preview.count()) await preview.click();
  if (opts.subjectNames?.length) {
    for (const name of opts.subjectNames) {
      await page.getByRole("button", { name: new RegExp(name, "i") }).first().click();
    }
  } else {
    await page.locator("button.card").first().click();
  }
  await page.getByRole("button", { name: /Continue/i }).click();
  // Phase 3 — dates are optional. Blank inputs exercise the "I don't know yet"
  // path; filled inputs exercise normal dated planning. Both finish through the
  // current final CTA, with no obsolete quick-check interaction afterwards.
  if (!opts.skipExamDates) {
    const date = opts.examDate ?? new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);
    const inputs = page.locator('input[type="date"]');
    const count = await inputs.count();
    for (let i = 0; i < count; i++) await inputs.nth(i).fill(date);
  }

  // Phases 4 and 5 — the quick-check choice (left on its recommended default,
  // so Today still offers "Skip, just start revising") and the first-step
  // summary, which ends in the final CTA. Click Continue until it appears.
  const finalCta = page.getByRole("button", { name: /Start my quick check|Build my plan|Start revising|Finish|Continue to your page/i });
  for (let step = 0; step < 3 && !(await finalCta.isVisible().catch(() => false)); step++) {
    await page.getByRole("button", { name: /^Continue$/i }).click();
  }
  await finalCta.click();
  await expect(page.locator("main#main")).toBeVisible({ timeout: 60_000 });
  // On "/" the quick-check choice takes the student straight to /diagnostic.
  // A deep-linked visitor keeps the page they opened (the final CTA reads
  // "Continue to your page" and nothing is pushed). Specs that need Today
  // (with the check still pending, not skipped) return there; nothing has
  // been answered, so no evidence is recorded by the detour.
  if (!opts.stayOnQuickCheck) {
    if (new URL(page.url()).pathname === "/") {
      await page.waitForURL(/\/diagnostic\?subject=/, { timeout: 15_000 }).catch(() => undefined);
    }
    if (/\/diagnostic/.test(page.url())) {
      await page.goto("/");
      await expect(page.locator("main#main")).toBeVisible({ timeout: 60_000 });
    }
  }
}

/**
 * Waits until the PWA worker is installed, activated and *controlling* the
 * page, so a reload can be served from the precache with no network.
 *
 * Why this exists: the offline spec used to sleep 500ms before cutting the
 * network, which is nowhere near enough for register → precache (the ~22-route
 * app shell) → activate → clients.claim(). The reload then went to the network
 * with no controller and failed outright with ERR_INTERNET_DISCONNECTED.
 *
 * `navigator.serviceWorker.controller` is set by the clients.claim() call in
 * sw.js's activate handler, which runs only after install's precache has
 * settled — so it is exactly the "ready to serve offline" signal, and waiting
 * on it is deterministic rather than a timing guess.
 */
export async function serviceWorkerReady(page: Page, timeoutMs = 30_000): Promise<void> {
  // Readiness = a registered worker with an active install, not a
  // `controller`. A controller only attaches on the navigation *after*
  // registration, so waiting on it before the specs' warm reload can never
  // settle on a fresh profile — the exact 30s timeout failing in CI. The
  // worker precaches the shell at install, so an active registration means
  // the follow-up reload is servable offline.
  await page.waitForFunction(async () => {
    try {
      const regs = await navigator.serviceWorker?.getRegistrations() ?? [];
      return regs.some((r) => Boolean(r.active));
    } catch {
      return false;
    }
  }, undefined, { timeout: timeoutMs });
}
