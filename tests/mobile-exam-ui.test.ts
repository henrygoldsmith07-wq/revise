import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";

function read(relativePath: string) {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("mobile exam UI contracts", () => {
  it("keeps question content readable and answer controls touchable", () => {
    const runner = read("src/components/QuestionRunner.tsx");
    const examQuestion = read("src/components/ExamConditionMode.tsx");
    const answerInput = read("src/components/AnswerInput.tsx");

    for (const source of [runner, examQuestion]) {
      expect(source).toContain("text-base leading-7");
      expect(source).toContain("min-h-12");
      expect(source).toContain("flex-1 min-w-0");
      expect(source).toContain("w-full min-h-11");
    }
    expect(answerInput).toContain("text-base leading-6");
    expect(answerInput).toContain("min-h-10");
    expect(answerInput).toContain("sm:ml-auto");
  });

  it("stacks practice filters and keeps question navigation side by side", () => {
    const practice = read("src/app/practice/page.tsx");

    expect(practice).toContain("grid grid-cols-1 sm:flex sm:flex-wrap");
    expect(practice).toContain("grid grid-cols-2 gap-2");
    expect(practice).toContain("w-full sm:w-auto");
  });

  it("keeps paper actions usable on narrow screens", () => {
    const papers = read("src/app/papers/page.tsx");

    expect(papers).toContain("flex flex-col gap-3 sm:flex-row sm:items-center");
    expect(papers).toContain("grid grid-cols-1 sm:flex");
    expect(papers).toContain("sticky top-14 lg:top-0");
  });

  it("keeps failed paper extraction honest and announced", () => {
    const papers = read("src/app/papers/page.tsx");

    expect(papers).toContain(
      "Extraction could not be completed. Your pasted text is still here. Check Your papers before retrying so you do not save it twice.",
    );
    expect(papers).not.toContain("Extraction failed — the paper is still saved as text");
    expect(papers).toContain('role="status" aria-live="polite" aria-atomic="true"');
  });

  it("reports one combined honest outcome for PDF reads", () => {
    const papers = read("src/app/papers/page.tsx");

    expect(papers).toContain("describePdfRead({");
    expect(papers).toContain("pagesRead: extracted.pagesRead");
    expect(papers).toContain("totalPages: extracted.pages");
    expect(papers).toContain("looksScanned: extracted.looksScanned");
    // The old sequential setStatus calls let the wrong-subject warning erase
    // the no-readable-text guidance; both now flow through one combined status.
    expect(papers).not.toContain('setStatus("That PDF has no readable text');
  });

  it("derives official-paper recognition from the same eligibility as extraction", () => {
    const papers = read("src/app/papers/page.tsx");

    expect(papers).toContain("describeOfficialPaperMatch({");
    expect(papers).toContain("entry: pdfMatch.entry");
    expect(papers).toContain("subjectId,");
    expect(papers).toContain("enabled: officialTierOn");
    expect(papers).not.toContain("Extracted questions can be confirmed against it below");
  });

  it("keeps PDF replacement from reusing stale match state", () => {
    const papers = read("src/app/papers/page.tsx");
    const extraction = read("src/domain/paper-extraction.ts");

    expect(papers).toContain("decidePdfReplacement({");
    expect(papers).toContain("confirmationPending:");
    expect(papers).toContain("clearPdfReadState();");
    expect(papers).toContain("describePdfReplacementFailure({");
    expect(extraction).toContain("Save or discard the current confirmation before uploading another PDF");
  });

  it("locks the upload form during reads, extraction and confirmation", () => {
    const papers = read("src/app/papers/page.tsx");
    const upload = papers.slice(papers.indexOf("function UploadPaper"), papers.indexOf("function PaperSession"));

    expect(upload).toContain("const hasPendingConfirmation = Boolean(pendingConfirm || pendingMatch || pendingPaperId)");
    expect(upload).toContain("const uploadLocked = busy !== null || hasPendingConfirmation");
    expect(upload).toContain("confirmationPending: hasPendingConfirmation");
    expect(upload.match(/readOnly=\{uploadLocked\}/g)).toHaveLength(3);
    expect(upload.match(/\sdisabled=\{uploadLocked\}/g)).toHaveLength(3);
    expect(upload.match(/aria-disabled=\{uploadLocked\}/g)).toHaveLength(3);
    expect(upload).toContain("disabled={uploadLocked || !text.trim()}");
  });

  it("keeps confirmation saving single-flight and preserves work on failure", () => {
    const papers = read("src/app/papers/page.tsx");
    const upload = papers.slice(papers.indexOf("function UploadPaper"), papers.indexOf("function PaperSession"));

    expect(upload).toContain("const saveInFlight = useRef(false)");
    expect(upload).toContain("if (saveInFlight.current) return;");
    expect(upload).toContain('setBusy("save")');
    expect(upload).toContain('setStatus("Saving your extracted paper…")');
    expect(upload).toContain("async function saveExtractedOnce");
    expect(upload).toContain("Save could not be completed.");
    expect(upload).toContain("disabled={confirmationSaving}");
    expect(upload).toContain("readOnly={confirmationSaving}");
  });

  it("keeps paper finishing single-flight and recoverable after a failed save", () => {
    const papers = read("src/app/papers/page.tsx");
    const session = papers.slice(papers.indexOf("function PaperSession"));

    expect(session).toContain("const finishInFlight = useRef(false)");
    expect(session).toContain("if (finishInFlight.current) return;");
    expect(session).toContain("const [finishError, setFinishError] = useState<string | null>(null)");
    expect(session).toContain("Finish could not be saved. This paper is still open and your answers are still here. Try again.");
    expect(session).toContain("aria-busy={finishing}");
    expect(session).toContain("catch {");
    expect(session).toContain('role="alert"');
    expect(session).toContain("finishInFlight.current = false");
    expect(session).toContain("setFinishing(false)");
  });

  it("keeps a failed paper finish resumable without duplicating a saved paper", () => {
    const papers = read("src/app/papers/page.tsx");
    const session = papers.slice(papers.indexOf("function PaperSession"));
    const finish = session.slice(session.indexOf("async function finish"));

    expect(session).toContain("const paperSaveCompleted = useRef(false)");
    expect(session).toContain("if (!questions.length) void clearRevisionCheckpoint();");
    expect(finish).toContain("if (!paperSaveCompleted.current) {");
    expect(finish).toContain("paperSaveCompleted.current = true");
    expect(finish.indexOf("await store.addPaper")).toBeLessThan(finish.indexOf("await clearRevisionCheckpoint"));
    expect(finish).toContain("The paper was saved, but the resume point could not be cleared. Try again so it does not reopen.");
  });

  it("asks before paper exit discards unsubmitted work and counts opened help", () => {
    const papers = read("src/app/papers/page.tsx");
    const session = papers.slice(papers.indexOf("function PaperSession"));
    const drafted = session.slice(session.indexOf("const drafted"), session.indexOf("const hasUnsubmittedWork"));

    expect(session).toContain("const [exitRequested, setExitRequested] = useState(false)");
    expect(drafted).toContain("draft.hintTier");
    expect(drafted).toContain("draft.repairTeachingSeen");
    expect(session).toContain("const hasUnsubmittedWork = drafted.some(Boolean)");
    expect(session).toContain("function requestExit()");
    expect(session).toContain('id="paper-exit-confirmation"');
    expect(session).toContain('aria-labelledby="paper-exit-title"');
    expect(session).toContain("Keep working");
    expect(session).toContain("Exit paper");
    expect(session).toContain('id="paper-exit-keep" variant="primary"');
    expect(session).toContain('id="paper-exit-button"');
    expect(session).toContain('draftPersistence="session"');
  });

  it("keeps full-exam exit safe-first, focused and immediate when no answer exists", () => {
    const exam = read("src/components/ExamConditionMode.tsx");
    const session = exam.slice(exam.indexOf("export function ExamConditionMode"), exam.indexOf("function ExamQuestion"));
    const confirmation = session.slice(session.indexOf("{exitRequested ? ("));

    expect(session).toContain("const hasUnsubmittedAnswers = unanswered < questions.length");
    expect(session).toContain("const exitWasRequested = useRef(false)");
    expect(session).toContain("function requestExit()");
    expect(session).toContain("if (hasUnsubmittedAnswers) setExitRequested(true);");
    expect(session).toContain("else onExit();");
    expect(session).toContain('id="exam-exit-button"');
    expect(session).toContain('aria-controls="exam-exit-confirmation"');
    expect(session).toContain('onClick={requestExit}');
    expect(session).toContain('document.getElementById("exam-exit-keep")?.focus()');
    expect(session).toContain('document.getElementById("exam-exit-button")?.focus()');
    expect(confirmation).toContain('id="exam-exit-confirmation"');
    expect(confirmation).toContain('role="group"');
    expect(confirmation).toContain('aria-labelledby="exam-exit-title"');
    expect(confirmation).toContain('id="exam-exit-keep" variant="primary"');
    expect(confirmation).toContain("flex flex-col sm:flex-row");
    expect(confirmation).not.toContain('<Button variant="primary" className="w-full sm:w-auto" onClick={onExit}>');
  });

  it("keeps full-exam submit failure explicit and stops automatic retries", () => {
    const exam = read("src/components/ExamConditionMode.tsx");
    const session = exam.slice(exam.indexOf("export function ExamConditionMode"), exam.indexOf("function ExamQuestion"));

    expect(session).toContain("const autoSubmitPaused = useRef(false)");
    expect(session).toContain("if (!autoSubmitPaused.current && secondsRemaining");
    expect(session).toContain("(timedOut && autoSubmitPaused.current)");
    expect(session).toContain("autoSubmitPaused.current = true");
    expect(session).toContain("Automatic submitting is paused");
    expect(session).toContain("check your review history before trying again");
    expect(session).toContain("const sessionErrorRef = useRef");
    expect(session).toContain("sessionErrorRef.current?.focus()");
    expect(session).toContain("Review answers and retry");
    expect(exam).toContain("retryAvailable");
    expect(exam).toContain('retryAvailable ? "Try submitting again"');
    expect(session).toContain("Any answers already saved stay in your review history.");
    expect(exam).toContain("Your answers are still editable before an explicit retry.");
  });

  it("names each full-exam written answer and describes its own prompt", () => {
    const exam = read("src/components/ExamConditionMode.tsx");
    const written = exam.slice(exam.indexOf("function ExamQuestion"), exam.indexOf("function ReviewAnswers"));

    expect(written).toContain("question.parts.map((part, partIndex) =>");
    expect(written).toContain('id={`exam-${part.id}-prompt`}');
    expect(written).toContain('aria-describedby={`exam-${part.id}-prompt`}');
    expect(written).toContain("Answer for part ${part.label?.trim() || partIndex + 1}");
  });

  it("names each practice written answer and describes its own prompt", () => {
    const runner = read("src/components/QuestionRunner.tsx");
    const input = read("src/components/AnswerInput.tsx");
    const written = runner.slice(runner.indexOf("{question.parts.map"), runner.indexOf("{!result && !retestMistake?.resolved"));

    expect(runner).toContain("question.parts.map((part, partIndex) =>");
    expect(written).toContain('id={`practice-${part.id}-prompt`}');
    expect(written).toContain('describedBy={`practice-${part.id}-prompt`}');
    expect(written).toContain("Your answer for part ${part.label?.trim() || partIndex + 1}");
    expect(written).toContain("helperContext={question.parts.length > 1 || part.label ? `part ${part.label?.trim() || partIndex + 1}` : undefined}");
    expect(input).toContain('label = "Your answer"');
    expect(input).toContain("aria-describedby={describedBy}");
  });

  it("keeps timed-session controls reachable while scrolling", () => {
    const exam = read("src/components/ExamConditionMode.tsx");
    const sprint = read("src/components/QuickSessionMode.tsx");

    for (const source of [exam, sprint]) {
      expect(source).toContain("sticky top-14 lg:top-0");
      expect(source).toContain("grid grid-cols-2 gap-2");
      expect(source).toContain("flex flex-col-reverse sm:flex-row");
      expect(source).toContain("min-h-11");
    }
  });

  it("keeps the five destinations and Tools on one row", () => {
    const shell = read("src/components/AppShell.tsx");
    const primaryCount = (shell.match(/primary: true/g) ?? []).length;
    expect(primaryCount).toBe(5);
    expect(shell).toContain("grid grid-cols-6");
    expect(shell).not.toContain("grid grid-cols-4");
  });
});
