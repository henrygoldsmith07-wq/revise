import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

const routes = [
  ["today", "/", null],
  ["adaptive", "/adaptive-session", null],
  ["lesson", "/lesson", null],
  ["library", "/library", null],
  ["papers", "/papers", /Past papers/],
  ["practice", "/practice", null],
  ["readiness", "/readiness", null],
  ["readiness-spec", "/readiness/spec", null],
  ["trusted-coverage", "/readiness/trusted-coverage", null],
  ["diagnostic", "/diagnostic", null],
  ["review", "/review", null],
  ["schedule", "/schedule", null],
  ["settings", "/settings", null],
  ["shared", "/shared", /Nothing to import/],
  ["study", "/study", /Choose how to study/],
  ["classes", "/classes", /Your classes/],
  ["technique", "/technique", /Make the command word work for you/],
  ["practicals", "/practicals", /Practical-topic pathways/],
  ["twin", "/twin", /Revision Digital Twin/],
  ["tutor", "/tutor", /Tutor/],
  ["welcome", "/welcome", null],
  ["wjec", "/wjec-a-level-physics", null],
  ["wjec-papers", "/wjec-a-level-physics/past-papers", null],
  ["reviewer", "/reviewer", null],
] as const;

test("standalone phone controls are at least 44px without sideways page scroll", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics", "Biology"], skipExamDates: true });

  for (const [name, path, heading] of routes) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    if (heading) await page.getByText(heading).first().waitFor({ state: "visible", timeout: 45_000 }).catch(() => undefined);
    else await page.waitForTimeout(1800);
    if (name === "study") {
      const more = page.getByRole("button", { name: "More ways to study" });
      if (await more.count()) await more.click();
    }
    if (name === "tutor") await page.waitForTimeout(4000);

    const result = await page.evaluate(() => {
      const small = [];
      for (const el of document.querySelectorAll("button, a[href], input, select, textarea, summary")) {
        if (el.matches(".skip, .skip-link")) continue;
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (!rect.width || !rect.height || style.display === "none" || style.visibility === "hidden") continue;
        const labelRect = el.matches('input[type="checkbox"], input[type="radio"], input[type="file"]')
          ? el.closest("label")?.getBoundingClientRect()
          : null;
        const width = labelRect ? Math.max(rect.width, labelRect.width) : rect.width;
        const height = labelRect ? Math.max(rect.height, labelRect.height) : rect.height;
        if (rect.width <= 1 && rect.height <= 1 && !labelRect) continue;
        const paragraph = el.tagName === "A" ? el.closest("p") : null;
        const inlineSentence = Boolean(paragraph && (paragraph.textContent ?? "").replace(el.textContent ?? "", "").trim());
        if (inlineSentence) continue;
        // Entry transforms can put a 44px box a fraction below 44 for one frame.
        if (Math.round(width) < 44 || Math.round(height) < 44) {
          small.push({
            tag: el.tagName,
            text: ((el as HTMLElement).innerText || el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 80),
            width: Math.round(width * 10) / 10,
            height: Math.round(height * 10) / 10,
            className: typeof el.className === "string" ? el.className.slice(0, 120) : "",
          });
        }
      }
      return {
        small,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      };
    });
    expect(result.small.slice(0, 20), `${name}: ${result.small.length} standalone controls below 44px`).toEqual([]);
    expect(result.scrollWidth, `${name}: sideways page scroll`).toBe(result.clientWidth);
  }
});
