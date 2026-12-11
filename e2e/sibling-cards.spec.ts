import { expect, test } from "@playwright/test";
import { completeOnboarding } from "./helpers";

interface SeededCard {
  id: string;
  [key: string]: unknown;
}

/**
 * Seed cards deliberately pair a key-point card with a cloze twin on the same
 * spec statement. The real /study entry point must not serve both in one
 * round: answering one would hand the learner the answer to the other.
 */
async function seedSiblingCards(page: import("@playwright/test").Page): Promise<void> {
  await page.evaluate(async () => {
    const db: IDBDatabase = await new Promise((res, rej) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => res(request.result);
      request.onerror = () => rej(request.error);
    });
    const existing = await new Promise<SeededCard[]>((res) => {
      const request = db.transaction("cards").objectStore("cards").getAll();
      request.onsuccess = () => res(request.result as SeededCard[]);
    });
    const template = existing.find((card) => card.kind === "basic" && typeof card.back === "string" && !String(card.back).startsWith("@diagram:")) ?? existing[0]!;
    const rows = [
      { id: "fixture:sib-a-kp", front: "Sibling A key point", back: "Answer A", kind: "basic", specPointIds: ["fixture:sp-a"] },
      { id: "fixture:sib-a-cloze", front: "Sibling A CLOZE TWIN {{c1::blank}}", back: "A", kind: "cloze", clozeSource: "Sibling A {{c1::answer}}", specPointIds: ["fixture:sp-a"] },
      { id: "fixture:sib-b-kp", front: "Sibling B key point", back: "Answer B", kind: "basic", specPointIds: ["fixture:sp-b"] },
      { id: "fixture:sib-b-cloze", front: "Sibling B CLOZE TWIN {{c1::blank}}", back: "B", kind: "cloze", clozeSource: "Sibling B {{c1::answer}}", specPointIds: ["fixture:sp-b"] },
    ];
    const tx = db.transaction("cards", "readwrite");
    for (const row of rows) await tx.objectStore("cards").put({ ...template, ...row, tags: ["sibling-fixture"], suspended: false });
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  });
}

test("a study round keeps one card per shared spec point, not the cloze twin", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Revision that knows what to do next").waitFor({ state: "visible", timeout: 60_000 });
  await completeOnboarding(page, { subjectNames: ["Biology"], skipExamDates: true });
  await seedSiblingCards(page);
  await page.goto("/study?q=tag:sibling-fixture&mode=test");
  await expect(page.locator("main#main")).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Start test" }).click();

  const prompts = await page.getByTestId("test-question").allTextContents();
  expect(prompts).toHaveLength(2);
  expect(prompts.some((text) => text.includes("Sibling A key point"))).toBe(true);
  expect(prompts.some((text) => text.includes("Sibling B key point"))).toBe(true);
  expect(prompts.some((text) => text.includes("CLOZE TWIN"))).toBe(false);
});
