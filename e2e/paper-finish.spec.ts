import { expect, test, type Page } from "@playwright/test";
import { completeOnboarding, todayOrOnboarding } from "./helpers";
import { appQuestions, firstCard } from "./review-fixture";

const TITLE = "E2E finish recovery paper";

type PaperPutPrototype = {
  put: (this: IDBObjectStore, value: unknown, key?: IDBValidKey) => IDBRequest;
};
type PaperPutWindow = Window & { __paperPutOriginal?: PaperPutPrototype["put"] };
type PaperRequestEventTarget = {
  addEventListener: (
    this: IDBRequest,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => void;
};
type DelayedPaperPutWindow = Window & {
  __delayedPaperOriginalPut?: PaperPutPrototype["put"];
  __delayedPaperOriginalAddEventListener?: PaperRequestEventTarget["addEventListener"];
  __delayedPaperRelease?: () => void;
  __delayedPaperCalls?: number;
};

async function seedFinishPaper(page: Page): Promise<string> {
  const { subjectId, userId } = await firstCard(page);
  const question = (await appQuestions(page)).find((candidate) => candidate.subjectId === subjectId);
  if (!question) throw new Error("No authored question is available for the finish fixture");

  await page.evaluate(async ({ questionId, totalMarks, subjectId: paperSubjectId, userId: ownerId }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction("papers", "readwrite");
    tx.objectStore("papers").put({
      id: "e2e-finish-recovery-paper",
      userId: ownerId,
      subjectId: paperSubjectId,
      title: "E2E finish recovery paper",
      totalMarks,
      questionIds: [questionId],
      status: "uploaded",
      createdAt: new Date().toISOString(),
    });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, { questionId: question.id, totalMarks: question.totalMarks, subjectId, userId });

  return subjectId;
}

async function failPaperPuts(page: Page): Promise<void> {
  await page.evaluate(() => {
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const original = prototype.put;
    (window as unknown as PaperPutWindow).__paperPutOriginal = original;
    prototype.put = function (value, key) {
      if (this.name === "papers") throw new Error("forced paper save failure");
      return Reflect.apply(original, this, key === undefined ? [value] : [value, key]) as IDBRequest;
    };
  });
}

async function restorePaperPuts(page: Page): Promise<void> {
  await page.evaluate(() => {
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const original = (window as unknown as PaperPutWindow).__paperPutOriginal;
    if (original) prototype.put = original;
    delete (window as unknown as PaperPutWindow).__paperPutOriginal;
  });
}

test("paper finish recovers from a failed local save and can retry", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedFinishPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: TITLE });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Practise paper", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Question navigation" });
  await expect(navigation.getByText("Question 1 of 1", { exact: true })).toBeVisible({ timeout: 30_000 });
  await navigation.getByRole("button", { name: "Finish paper", exact: true }).click();
  await expect(page.getByText("Paper complete", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect.poll(async () => (await readPaperCheckpoint(page))?.paperId).toBe("e2e-finish-recovery-paper");

  await failPaperPuts(page);
  await page.getByRole("button", { name: "Back to papers", exact: true }).click();
  const error = page.getByRole("alert").filter({ hasText: "Finish could not be saved." });
  await expect(error).toBeVisible({ timeout: 30_000 });
  await expect(error).toContainText("This paper is still open and your answers are still here");
  expect(await readPaperCheckpoint(page)).toMatchObject({
    activity: "paper",
    paperId: "e2e-finish-recovery-paper",
  });
  await expect(page.getByText("Paper complete", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Back to papers", exact: true })).toBeEnabled();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("paper-finish-error-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await error.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("paper-finish-error-desktop.png") });

  await restorePaperPuts(page);
  await page.getByRole("button", { name: "Back to papers", exact: true }).click();
  await expect(page.locator("ul.card > li").filter({ hasText: TITLE })).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => readPaperCheckpoint(page)).toBeNull();
  await expect(page.getByRole("alert").filter({ hasText: "Finish could not be saved." })).toHaveCount(0);
  await expect(page.locator("ul.card > li").filter({ hasText: TITLE }).getByText("practised", { exact: true })).toBeVisible();
});

async function readPaperCheckpoint(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const request = db.transaction("meta").objectStore("meta").get("revise.revisionCheckpoint.v1");
    const row = await new Promise<unknown>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    if (!row || typeof row !== "object") return null;
    const value = (row as { value?: unknown }).value;
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const candidates = "activity" in record ? [record] : Object.values(record);
    return candidates.find((candidate): candidate is Record<string, unknown> => {
      if (!candidate || typeof candidate !== "object") return false;
      return (candidate as Record<string, unknown>).activity === "paper";
    }) ?? null;
  });
}

async function holdPaperPutSuccess(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as DelayedPaperPutWindow;
    const putPrototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const requestPrototype = IDBRequest.prototype as unknown as PaperRequestEventTarget;
    const originalPut = putPrototype.put;
    const originalAddEventListener = requestPrototype.addEventListener;
    const paperRequests = new WeakSet<IDBRequest>();
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = () => resolve();
    });

    probe.__delayedPaperOriginalPut = originalPut;
    probe.__delayedPaperOriginalAddEventListener = originalAddEventListener;
    probe.__delayedPaperRelease = release;
    probe.__delayedPaperCalls = 0;

    putPrototype.put = function (value, key) {
      const request = Reflect.apply(originalPut, this, key === undefined ? [value] : [value, key]) as IDBRequest;
      if (this.name === "papers") {
        probe.__delayedPaperCalls = (probe.__delayedPaperCalls ?? 0) + 1;
        paperRequests.add(request);
      }
      return request;
    };
    requestPrototype.addEventListener = function (type, listener, options) {
      if (type === "success" && paperRequests.has(this)) {
        const delayedListener: EventListener = (event) => {
          void gate.then(() => {
            if (typeof listener === "function") listener.call(this, event);
            else listener.handleEvent(event);
          });
        };
        Reflect.apply(originalAddEventListener, this, [type, delayedListener, options]);
        return;
      }
      Reflect.apply(originalAddEventListener, this, [type, listener, options]);
    };
  });
}

async function delayedPaperPutCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as DelayedPaperPutWindow).__delayedPaperCalls ?? 0);
}

async function releaseDelayedPaperPut(page: Page): Promise<void> {
  await page.evaluate(() => (window as unknown as DelayedPaperPutWindow).__delayedPaperRelease?.());
}

async function restoreDelayedPaperPut(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as DelayedPaperPutWindow;
    const putPrototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const requestPrototype = IDBRequest.prototype as unknown as PaperRequestEventTarget;
    probe.__delayedPaperRelease?.();
    if (probe.__delayedPaperOriginalPut) putPrototype.put = probe.__delayedPaperOriginalPut;
    if (probe.__delayedPaperOriginalAddEventListener) {
      requestPrototype.addEventListener = probe.__delayedPaperOriginalAddEventListener;
    }
    delete probe.__delayedPaperOriginalPut;
    delete probe.__delayedPaperOriginalAddEventListener;
    delete probe.__delayedPaperRelease;
    delete probe.__delayedPaperCalls;
  });
}

test("paper finish keeps one pending write during rapid Finish and Back actions", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedFinishPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: TITLE });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Practise paper", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Question navigation" });
  await expect(navigation.getByText("Question 1 of 1", { exact: true })).toBeVisible({ timeout: 30_000 });
  await navigation.getByRole("button", { name: "Finish paper", exact: true }).click();
  await expect(page.getByText("Paper complete", { exact: true })).toBeVisible({ timeout: 30_000 });

  await holdPaperPutSuccess(page);
  try {
    await page.evaluate(() => {
      const buttons = [...document.querySelectorAll("button")];
      const back = buttons.find((candidate) => candidate.textContent?.trim() === "Back to papers");
      const finish = buttons.find((candidate) =>
        /^(Finish paper|Finish and continue|Finish and review mistakes)$/.test(candidate.textContent?.trim() ?? ""),
      );
      if (!(back instanceof HTMLButtonElement) || !(finish instanceof HTMLButtonElement)) {
        throw new Error("Paper completion actions not found");
      }
      back.click();
      finish.click();
    });

    await expect.poll(() => delayedPaperPutCalls(page)).toBe(1);
    await expect(page.getByText("Paper complete", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Back to papers", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Saving…", exact: true })).toBeDisabled();
    expect(await delayedPaperPutCalls(page)).toBe(1);
    await page.getByRole("button", { name: "Back to papers", exact: true }).scrollIntoViewIfNeeded();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("paper-finish-pending-phone.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
    await page.screenshot({ path: testInfo.outputPath("paper-finish-pending-desktop.png") });

    await releaseDelayedPaperPut(page);
    await expect(page.locator("ul.card > li").filter({ hasText: TITLE })).toBeVisible({ timeout: 30_000 });
    expect(await delayedPaperPutCalls(page)).toBe(1);
    await expect(page.getByRole("alert").filter({ hasText: "Finish could not be saved." })).toHaveCount(0);
    await expect(page.locator("ul.card > li").filter({ hasText: TITLE }).getByText("practised", { exact: true })).toBeVisible();
  } finally {
    await restoreDelayedPaperPut(page);
  }
});

test("paper exit protects unsubmitted work and allows an explicit discard", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedFinishPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: TITLE });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Practise paper", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Question navigation" });
  await expect(navigation.getByText("Question 1 of 1", { exact: true })).toBeVisible({ timeout: 30_000 });

  const hint = page.getByRole("button", { name: /^Reveal / }).first();
  await expect(hint).toBeVisible({ timeout: 30_000 });
  await hint.click();
  await expect(navigation.getByText(/1 draft in this session/)).toBeVisible();
  await page.getByRole("button", { name: "Exit", exact: true }).click();
  await expect(page.getByRole("group", { name: "Leave this paper without submitting?" })).toBeVisible();
  await page.getByRole("button", { name: "Keep working", exact: true }).click();
  await expect(page.getByRole("group", { name: "Leave this paper without submitting?" })).toHaveCount(0);

  const answer = page.locator("main textarea").first();
  const hasTextAnswer = (await answer.count()) > 0;
  if (hasTextAnswer) await answer.fill("Keep this unsubmitted answer");
  else await page.getByRole("radio").first().click();
  await expect(navigation.getByText(/1 draft in this session/)).toBeVisible();

  const exit = page.getByRole("button", { name: "Exit", exact: true });
  await exit.click();
  const confirmation = page.getByRole("group", { name: "Leave this paper without submitting?" });
  await expect(confirmation).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toContainText("Your unsubmitted answers and opened help will be discarded. Submitted answers stay saved.");
  await expect(page.getByRole("button", { name: "Keep working", exact: true })).toBeFocused();
  if (hasTextAnswer) await expect(answer).toHaveValue("Keep this unsubmitted answer");
  else await expect(page.getByRole("radio").first()).toHaveAttribute("aria-checked", "true");
  await confirmation.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("paper-exit-confirm-phone.png") });

  await page.getByRole("button", { name: "Keep working", exact: true }).click();
  await expect(confirmation).toHaveCount(0);
  await expect(exit).toBeFocused();
  if (hasTextAnswer) await expect(answer).toHaveValue("Keep this unsubmitted answer");
  else await expect(page.getByRole("radio").first()).toHaveAttribute("aria-checked", "true");

  await exit.click();
  await expect(confirmation).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await confirmation.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("paper-exit-confirm-desktop.png") });
  await page.getByRole("button", { name: "Exit paper", exact: true }).click();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toHaveCount(0);

  await card.getByRole("button", { name: "Practise paper", exact: true }).click();
  await expect(navigation.getByText("Question 1 of 1", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(navigation.getByText(/draft in this session/)).toHaveCount(0);
  await exit.click();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toHaveCount(0);
});

test("full exam end session keeps answers safe and exits an empty run", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedFinishPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: TITLE });
  await expect(card).toBeVisible({ timeout: 30_000 });

  async function startFullExam() {
    await card.getByRole("button", { name: "Full exam conditions", exact: true }).click();
    await page.getByRole("button", { name: "Start full exam", exact: true }).click();
    await expect(page.locator("#exam-exit-button")).toBeVisible({ timeout: 30_000 });
  }

  await startFullExam();
  await page.locator("#exam-exit-button").click();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("group", { name: "End this exam without submitting?" })).toHaveCount(0);

  await startFullExam();
  const answer = page.locator("main textarea").first();
  const hasTextAnswer = (await answer.count()) > 0;
  if (hasTextAnswer) await answer.fill("Keep this exam answer");
  else await page.locator("main").getByRole("radio").first().click();
  if (hasTextAnswer) await expect(answer).toHaveValue("Keep this exam answer");
  else await expect(page.locator("main").getByRole("radio").first()).toHaveAttribute("aria-checked", "true");

  const exit = page.locator("#exam-exit-button");
  await exit.click();
  const confirmation = page.getByRole("group", { name: "End this exam without submitting?" });
  await expect(confirmation).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toContainText("Your answers will be discarded and this run will not be counted.");
  const keep = page.getByRole("button", { name: "Keep working", exact: true });
  await expect(keep).toBeFocused();
  if (hasTextAnswer) await expect(answer).toHaveValue("Keep this exam answer");
  else await expect(page.locator("main").getByRole("radio").first()).toHaveAttribute("aria-checked", "true");
  await confirmation.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("exam-exit-confirm-phone.png") });
  const discard = confirmation.getByRole("button", { name: "End session", exact: true });
  await discard.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(discard).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("exam-exit-confirm-phone-actions.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await confirmation.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("exam-exit-confirm-desktop.png") });

  await keep.click();
  await expect(confirmation).toHaveCount(0);
  await expect(exit).toBeFocused();
  if (hasTextAnswer) await expect(answer).toHaveValue("Keep this exam answer");
  else await expect(page.locator("main").getByRole("radio").first()).toHaveAttribute("aria-checked", "true");

  await exit.click();
  await discard.click();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(confirmation).toHaveCount(0);
});

type CleanupPaperPutWindow = Window & {
  __cleanupOriginalPut?: PaperPutPrototype["put"];
  __cleanupFailureEnabled?: boolean;
  __cleanupPaperCalls?: number;
};

async function failCheckpointCleanup(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as CleanupPaperPutWindow;
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const original = prototype.put;
    probe.__cleanupOriginalPut = original;
    probe.__cleanupFailureEnabled = true;
    probe.__cleanupPaperCalls = 0;
    prototype.put = function (value, key) {
      if (this.name === "papers") probe.__cleanupPaperCalls = (probe.__cleanupPaperCalls ?? 0) + 1;
      const row = value as { key?: unknown };
      if (this.name === "meta" && probe.__cleanupFailureEnabled && row?.key === "revise.revisionCheckpoint.v1") {
        throw new Error("forced checkpoint cleanup failure");
      }
      return Reflect.apply(original, this, key === undefined ? [value] : [value, key]) as IDBRequest;
    };
  });
}

async function allowCheckpointCleanup(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as CleanupPaperPutWindow).__cleanupFailureEnabled = false;
  });
}

async function cleanupPaperCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as CleanupPaperPutWindow).__cleanupPaperCalls ?? 0);
}

async function restoreCheckpointCleanup(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as CleanupPaperPutWindow;
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    if (probe.__cleanupOriginalPut) prototype.put = probe.__cleanupOriginalPut;
    delete probe.__cleanupOriginalPut;
    delete probe.__cleanupFailureEnabled;
    delete probe.__cleanupPaperCalls;
  });
}

test("paper finish retries checkpoint cleanup without a second paper save", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedFinishPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: TITLE });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Practise paper", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Question navigation" });
  await expect(navigation.getByText("Question 1 of 1", { exact: true })).toBeVisible({ timeout: 30_000 });
  await navigation.getByRole("button", { name: "Finish paper", exact: true }).click();
  await expect(page.getByText("Paper complete", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect.poll(async () => (await readPaperCheckpoint(page))?.paperId).toBe("e2e-finish-recovery-paper");

  await failCheckpointCleanup(page);
  try {
    await page.getByRole("button", { name: "Back to papers", exact: true }).click();
    const error = page.getByRole("alert").filter({ hasText: "The paper was saved, but the resume point could not be cleared." });
    await expect(error).toBeVisible({ timeout: 30_000 });
    expect(await cleanupPaperCalls(page)).toBe(1);
    expect(await readPaperCheckpoint(page)).toMatchObject({
      activity: "paper",
      paperId: "e2e-finish-recovery-paper",
    });
    await error.scrollIntoViewIfNeeded();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("paper-finish-cleanup-error-phone.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await error.scrollIntoViewIfNeeded();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
    await page.screenshot({ path: testInfo.outputPath("paper-finish-cleanup-error-desktop.png") });

    await allowCheckpointCleanup(page);
    await page.getByRole("button", { name: "Back to papers", exact: true }).click();
    await expect(card).toBeVisible({ timeout: 30_000 });
    expect(await cleanupPaperCalls(page)).toBe(1);
    await expect.poll(() => readPaperCheckpoint(page)).toBeNull();
    await expect(page.getByRole("alert").filter({ hasText: "The paper was saved, but the resume point could not be cleared." })).toHaveCount(0);
    await expect(card.getByText("practised", { exact: true })).toBeVisible();
  } finally {
    await restoreCheckpointCleanup(page);
  }
});

async function seedMcqExamPaper(page: Page): Promise<string> {
  const { subjectId, userId } = await firstCard(page);
  const base = (await appQuestions(page)).find((candidate) => candidate.subjectId === subjectId);
  if (!base) throw new Error("No authored subject is available for the MCQ keyboard fixture");

  // Private fixture only: this id is not in the authored bundle, so the normal
  // question loader serves it from this browser profile without changing content.
  const question = {
    id: "e2e-mcq-keyboard-question",
    subjectId,
    topicIds: base.topicIds,
    kind: "mcq",
    stem: "Which option is selected by the keyboard?",
    options: ["First option", "Second option", "Third option"],
    correctIndex: 0,
    parts: [{
      id: "e2e-mcq-keyboard-part",
      label: "",
      prompt: "Choose one option.",
      marks: 1,
      markScheme: ["First option"],
      modelAnswer: "First option",
    }],
    totalMarks: 1,
    calculatorAllowed: true,
    difficulty: 1,
    origin: "seed",
    createdAt: new Date().toISOString(),
  };

  await page.evaluate(async ({ fixtureQuestion, ownerId, paperSubjectId }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(["questions", "papers"], "readwrite");
    tx.objectStore("questions").put(fixtureQuestion);
    tx.objectStore("papers").put({
      id: "e2e-mcq-keyboard-paper",
      userId: ownerId,
      subjectId: paperSubjectId,
      title: "E2E MCQ keyboard paper",
      totalMarks: 1,
      questionIds: [fixtureQuestion.id],
      status: "uploaded",
      createdAt: new Date().toISOString(),
    });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, { fixtureQuestion: question, ownerId: userId, paperSubjectId: subjectId });

  return subjectId;
}

test("full exam MCQ options support keyboard radio navigation", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedMcqExamPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: "E2E MCQ keyboard paper" });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Full exam conditions", exact: true }).click();
  await page.getByRole("button", { name: "Start full exam", exact: true }).click();

  const group = page.getByRole("radiogroup", { name: "Which option is selected by the keyboard?" });
  const radios = group.getByRole("radio");
  await expect(radios).toHaveCount(3);
  await expect(radios.nth(0)).toHaveAttribute("tabindex", "0");
  await expect(radios.nth(1)).toHaveAttribute("tabindex", "-1");
  await expect(radios.nth(2)).toHaveAttribute("tabindex", "-1");

  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("exam-mcq-prompt-phone.png") });
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("exam-mcq-prompt-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });

  await radios.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(radios.nth(1)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(1)).toBeFocused();
  await expect(radios.nth(1)).toHaveAttribute("tabindex", "0");
  await expect(radios.nth(0)).toHaveAttribute("tabindex", "-1");

  await page.keyboard.press("End");
  await expect(radios.nth(2)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(2)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(0)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(radios.nth(2)).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
  await expect(radios.nth(0)).toBeFocused();

  await page.locator("#exam-exit-button").click();
  const confirmation = page.getByRole("group", { name: "End this exam without submitting?" });
  await expect(confirmation).toBeVisible();
  await page.getByRole("button", { name: "Keep working", exact: true }).click();
  await expect(confirmation).toHaveCount(0);
  await expect(radios.nth(0)).toHaveAttribute("aria-checked", "true");
});

type ExamRecoveryWindow = Window & {
  __examRecoveryOriginalPut?: PaperPutPrototype["put"];
  __examRecoveryOriginalNow?: () => number;
  __examRecoveryAttemptCalls?: number;
};

async function failExamAttempts(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as ExamRecoveryWindow;
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    const original = prototype.put;
    probe.__examRecoveryOriginalPut = original;
    probe.__examRecoveryAttemptCalls = 0;
    prototype.put = function (value, key) {
      if (this.name === "attempts" && (value as { mode?: string } | null)?.mode === "paper") {
        probe.__examRecoveryAttemptCalls = (probe.__examRecoveryAttemptCalls ?? 0) + 1;
        throw new Error("forced full-exam attempt save failure");
      }
      return Reflect.apply(original, this, key === undefined ? [value] : [value, key]) as IDBRequest;
    };
  });
}

async function advanceExamClock(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as ExamRecoveryWindow;
    const original = Date.now;
    probe.__examRecoveryOriginalNow = original;
    Date.now = () => original() + 24 * 60 * 60 * 1000;
  });
}

async function examAttemptCalls(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as ExamRecoveryWindow).__examRecoveryAttemptCalls ?? 0);
}

async function restoreExamRecovery(page: Page): Promise<void> {
  await page.evaluate(() => {
    const probe = window as unknown as ExamRecoveryWindow;
    const prototype = IDBObjectStore.prototype as unknown as PaperPutPrototype;
    if (probe.__examRecoveryOriginalPut) prototype.put = probe.__examRecoveryOriginalPut;
    if (probe.__examRecoveryOriginalNow) Date.now = probe.__examRecoveryOriginalNow;
    delete probe.__examRecoveryOriginalPut;
    delete probe.__examRecoveryOriginalNow;
    delete probe.__examRecoveryAttemptCalls;
  });
}

test("full exam submit failure pauses automatic retries and keeps an explicit recovery", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedMcqExamPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: "E2E MCQ keyboard paper" });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Full exam conditions", exact: true }).click();
  await page.getByRole("button", { name: "Start full exam", exact: true }).click();

  const selected = page.getByRole("radiogroup", { name: "Which option is selected by the keyboard?" }).getByRole("radio").first();
  await selected.click();
  await expect(selected).toHaveAttribute("aria-checked", "true");
  await failExamAttempts(page);

  try {
    await advanceExamClock(page);
    const error = page.getByRole("alert").filter({ hasText: "Submitting could not be completed." });
    await expect(error).toBeVisible({ timeout: 30_000 });
    await expect(error).toContainText("Automatic submitting is paused");
    await expect(error).toContainText("your answers are still here");
    await expect(error).toContainText("check your review history before trying again");
    await expect(error).toBeFocused();
    await expect(selected).toHaveAttribute("aria-checked", "true");

    const callsAfterFailure = await examAttemptCalls(page);
    expect(callsAfterFailure).toBe(1);
    await page.waitForTimeout(2_200);
    expect(await examAttemptCalls(page)).toBe(callsAfterFailure);

    await error.scrollIntoViewIfNeeded();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
    await page.screenshot({ path: testInfo.outputPath("exam-submit-error-phone.png") });
    await page.setViewportSize({ width: 1440, height: 900 });
    await error.scrollIntoViewIfNeeded();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
    await page.screenshot({ path: testInfo.outputPath("exam-submit-error-desktop.png") });

    await page.locator("#exam-exit-button").click();
    const exitConfirmation = page.getByRole("group", { name: "End this exam without submitting?" });
    await expect(exitConfirmation).toContainText("Any answers already saved stay in your review history.");
    await page.getByRole("button", { name: "Keep working", exact: true }).click();
    await expect(exitConfirmation).toHaveCount(0);

    await page.getByRole("button", { name: "Review answers and retry", exact: true }).click();
    await expect(page.getByText("Answered", { exact: true })).toBeVisible();
    await expect(page.getByText(/Your answers are still editable before an explicit retry\./)).toBeVisible();
    const retry = page.getByRole("button", { name: "Try submitting again", exact: true });
    await expect(retry).toBeVisible();

    await restoreExamRecovery(page);
    await retry.click();
    await expect(page.getByText("Exam submitted", { exact: true })).toBeVisible({ timeout: 30_000 });
  } finally {
    await restoreExamRecovery(page);
  }
});

async function seedWrittenExamPaper(page: Page): Promise<string> {
  const { subjectId, userId } = await firstCard(page);
  const base = (await appQuestions(page)).find((candidate) => candidate.subjectId === subjectId);
  if (!base) throw new Error("No authored subject is available for the written-answer fixture");

  // Private fixture only: two written parts make the accessible-name and
  // description contract observable without changing authored content.
  const question = {
    id: "e2e-written-prompt-question",
    subjectId,
    topicIds: base.topicIds,
    kind: "structured",
    stem: "Read the shared context before answering both parts.",
    parts: [
      {
        id: "e2e-written-prompt-part-a",
        label: "a",
        prompt: "Describe the first process.",
        marks: 1,
        markScheme: ["First process"],
        modelAnswer: "First process",
      },
      {
        id: "e2e-written-prompt-part-b",
        label: "b",
        prompt: "Explain the second process.",
        marks: 1,
        markScheme: ["Second process"],
        modelAnswer: "Second process",
      },
    ],
    totalMarks: 2,
    calculatorAllowed: true,
    difficulty: 1,
    origin: "seed",
    createdAt: new Date().toISOString(),
  };

  await page.evaluate(async ({ fixtureQuestion, ownerId, paperSubjectId }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(["questions", "papers"], "readwrite");
    tx.objectStore("questions").put(fixtureQuestion);
    tx.objectStore("papers").put({
      id: "e2e-written-prompt-paper",
      userId: ownerId,
      subjectId: paperSubjectId,
      title: "E2E written prompt paper",
      totalMarks: 2,
      questionIds: [fixtureQuestion.id],
      status: "uploaded",
      createdAt: new Date().toISOString(),
    });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, { fixtureQuestion: question, ownerId: userId, paperSubjectId: subjectId });

  return subjectId;
}

test("full exam written answers keep their prompts attached through review and submit", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await todayOrOnboarding(page) === "onboarding") {
    await completeOnboarding(page, { board: "WJEC", subjectNames: ["Physics"], skipExamDates: true });
  }

  const subjectId = await seedWrittenExamPaper(page);
  await page.goto(`/papers?subject=${encodeURIComponent(subjectId)}`);
  const card = page.locator("ul.card > li").filter({ hasText: "E2E written prompt paper" });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await card.getByRole("button", { name: "Full exam conditions", exact: true }).click();
  await page.getByRole("button", { name: "Start full exam", exact: true }).click();

  const firstAnswer = page.getByRole("textbox", { name: "Answer for part a", exact: true });
  const secondAnswer = page.getByRole("textbox", { name: "Answer for part b", exact: true });
  await expect(firstAnswer).toBeVisible({ timeout: 30_000 });
  await expect(secondAnswer).toBeVisible();
  await expect(firstAnswer).toHaveAccessibleDescription(/Describe the first process\./);
  await expect(secondAnswer).toHaveAccessibleDescription(/Explain the second process\./);

  await firstAnswer.fill("First answer stays here");
  await secondAnswer.fill("Second answer stays here");
  await firstAnswer.focus();
  await page.keyboard.press("Tab");
  await expect(secondAnswer).toBeFocused();

  await page.getByRole("button", { name: "Review and submit", exact: true }).click();
  await expect(page.getByText("Ready to submit?", { exact: true })).toBeVisible();
  await expect(page.getByText(/Every question has an answer\./)).toBeVisible();
  await page.getByRole("button", { name: /Question 1 Answered/ }).click();
  await expect(firstAnswer).toHaveValue("First answer stays here");
  await expect(secondAnswer).toHaveValue("Second answer stays here");

  await firstAnswer.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: testInfo.outputPath("exam-written-prompts-phone.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await firstAnswer.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 1440);
  await page.screenshot({ path: testInfo.outputPath("exam-written-prompts-desktop.png"), fullPage: true });

  await page.getByRole("button", { name: "Review and submit", exact: true }).click();
  await page.getByRole("button", { name: "Submit full paper", exact: true }).click();
  await expect(page.getByText("Exam submitted", { exact: true })).toBeVisible({ timeout: 30_000 });

  const savedAnswers = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("revise");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const request = db.transaction("attempts").objectStore("attempts").getAll();
    const rows = await new Promise<Array<{ questionId?: string; answers?: Record<string, string> }>>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as Array<{ questionId?: string; answers?: Record<string, string> }>);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return rows.filter((row) => row.questionId === "e2e-written-prompt-question").map((row) => row.answers);
  });
  expect(savedAnswers).toHaveLength(1);
  expect(savedAnswers[0]).toMatchObject({
    "e2e-written-prompt-part-a": "First answer stays here",
    "e2e-written-prompt-part-b": "Second answer stays here",
  });
});
