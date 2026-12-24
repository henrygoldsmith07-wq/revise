"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { aiExtractQuestions, aiOcr } from "@/lib/optional-ai";
import { imageForAi } from "@/lib/file-data";
import { gateGeneratedQuestions } from "@/domain/generated-question-quality";
import { checkExtractionInput, decidePdfReplacement, describePdfRead, describePdfReplacementFailure, markSchemeFromUpload, markSchemeSourceFor, readPhotoBatch } from "@/domain/paper-extraction";
import { getSubject, getTopic, topicsFor } from "@/domain/curriculum";
import { mapExtractedTopics, topicForExtracted } from "@/domain/paper-topic-mapping";
import { buildPostSessionClosure } from "@/domain/post-session-closure";
import { tokenise } from "@/domain/marking";
import { buildPaperAutopsy } from "@/domain/paper-autopsy";
import { selectNextPaper, type PaperCandidate } from "@/domain/exam-paper-selection";
import type { Paper, Question } from "@/domain/types";
import { useStoreFields, useSubjects } from "@/state/store";
import { PaperAutopsyPanel, autopsyHref } from "@/components/PaperAutopsyPanel";
import { PaperWeaknessPanel } from "@/components/PaperWeaknessPanel";
import { MockStudyPlan } from "@/components/MockStudyPlan";
import { SessionEvidenceBlock } from "@/components/SessionEvidenceBlock";
import { PaperRecoveryPanel } from "@/components/PaperRecoveryPanel";
import { PaperResultCard } from "@/components/PaperResultCard";
import { PostSessionClosure } from "@/components/PostSessionClosure";
import { QuestionNavigator } from "@/components/QuestionNavigator";
import { QuestionRunner, type QuestionDraft } from "@/components/QuestionRunner";
import { ExamConditionMode } from "@/components/ExamConditionMode";
import { GenerateMockPanel } from "@/components/GenerateMockPanel";
import { UnitMockPanel } from "@/components/UnitMockPanel";
import { TopicForecastPanel } from "@/components/TopicForecastPanel";
import { PastPaperCoveragePanel } from "@/components/PastPaperCoveragePanel";
import { Button, ButtonLink, EmptyState, Field, Panel, Pill, SectionHeading, Segmented } from "@/components/ui";
import { ICON_SIZE, PhotoIcon, TimerIcon } from "@/components/icons";
import { PdfPageImage } from "@/components/PdfPageImage";
import { extractPdfText } from "@/lib/pdf";
import {
  BUNDLED_OFFICIAL_PAPER_MANIFEST,
  describeOfficialPaperMatch,
  findOfficialPaperMatch,
  officialPaperContextEnabled,
  type OfficialPaperManifestEntry,
} from "@/domain/official-papers";

// Past papers: upload, extract, map to topics, practise by topic, or sit a
// paper under full exam conditions. Extraction needs a model; everything after
// it does not, so a paper extracted once stays fully usable offline forever.

export default function PapersPage() {
  return (
    <Suspense fallback={null}>
      <Papers />
    </Suspense>
  );
}

function Papers() {
  const params = useSearchParams();
  const store = useStoreFields("attempts", "mastery", "mistakes", "papers", "questions", "revisionCheckpoint", "settings");
  const subjects = useSubjects();
  const [subjectId, setSubjectId] = useState(params.get("subject") ?? subjects[0]?.id ?? "");
  const resumeCheckpoint =
    params.get("resume") === "1" && store.revisionCheckpoint?.activity === "paper"
      ? store.revisionCheckpoint
      : null;
  const [resumeActive, setResumeActive] = useState(Boolean(resumeCheckpoint?.paperId));
  const [activePaper, setActivePaper] = useState<Paper | null>(() =>
    resumeCheckpoint?.paperId ? store.papers.find((paper) => paper.id === resumeCheckpoint.paperId) ?? null : null,
  );
  const [examPaper, setExamPaper] = useState<Paper | null>(null);
  const [generatedPaperId, setGeneratedPaperId] = useState<string | null>(null);
  const [plannedPaperId, setPlannedPaperId] = useState<string | null>(null);

  const papers = useMemo(
    () => store.papers.filter((p) => !subjectId || p.subjectId === subjectId),
    [store.papers, subjectId],
  );

  // The most recent sitting of each paper, so its autopsy stays reachable after the paper ends.
  const latestRun = useMemo(() => {
    const latest = new Map<string, { runId: string; at: number }>();
    for (const attempt of store.attempts) {
      if (attempt.mode !== "paper" || !attempt.paperId || !attempt.paperRunId) continue;
      const at = Date.parse(attempt.createdAt);
      const known = latest.get(attempt.paperId);
      if (!known || at > known.at) latest.set(attempt.paperId, { runId: attempt.paperRunId, at });
    }
    return new Map([...latest].map(([paperId, row]) => [paperId, row.runId] as const));
  }, [store.attempts]);

  // Which paper to sit next — ranked on coverage, weakness, difficulty,
  // recency, previous exposure and predicted mark gain. Pure derivation over
  // the store's slices, so the recommendation updates after every run.
  const paperSelection = useMemo(
    () =>
      selectNextPaper({
        subjectId,
        papers,
        questions: store.questions,
        attempts: store.attempts,
        mistakes: store.mistakes,
        mastery: store.mastery,
        topics: topicsFor(subjectId),
        targetGrade: store.settings.targetGrades[subjectId] ?? null,
        gradeBoundaries: getSubject(subjectId)?.gradeBoundaries,
        now: new Date(),
      }),
    [subjectId, papers, store.questions, store.attempts, store.mistakes, store.mastery, store.settings.targetGrades],
  );
  const rankedPapers = useMemo(() => {
    const candidates = paperSelection.candidates;
    const candidateIds = new Set(candidates.map((c) => c.paperId));
    // Sit-able papers first (already ranked), then questionless uploads.
    return [
      ...candidates.map((c) => papers.find((p) => p.id === c.paperId)).filter((p): p is Paper => Boolean(p)),
      ...papers.filter((p) => !candidateIds.has(p.id)),
    ];
  }, [paperSelection.candidates, papers]);

  // Keep a preparation route visible for the best sit-able mock, while still
  // allowing the student to choose a different paper from its own card.
  const defaultPlanPaper = useMemo(
    () =>
      papers.find((paper) => paper.id === paperSelection.recommended?.paperId) ??
      papers.find((paper) => paper.questionIds.length > 0) ??
      null,
    [paperSelection.recommended?.paperId, papers],
  );
  const plannedPaper = papers.find((paper) => paper.id === plannedPaperId) ?? defaultPlanPaper;

  if (activePaper) {
    const checkpoint = resumeActive && resumeCheckpoint?.paperId === activePaper.id ? resumeCheckpoint : null;
    return (
      <PaperSession
        paper={activePaper}
        initialIndex={checkpoint?.position ?? 0}
        initialPaperRunId={checkpoint?.paperRunId}
        onExit={() => setActivePaper(null)}
      />
    );
  }

  if (examPaper) {
    return <ExamConditionMode paper={examPaper} onExit={() => setExamPaper(null)} />;
  }

  // A freshly generated mock is already in the store, so resolve it from there
  // (the same store slice every paper sits from).
  const generatedPaper = generatedPaperId ? store.papers.find((paper) => paper.id === generatedPaperId) ?? null : null;
  if (generatedPaper) {
    return <ExamConditionMode paper={generatedPaper} onExit={() => setGeneratedPaperId(null)} />;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-3 sm:flex sm:flex-wrap sm:items-end sm:justify-between sm:gap-3 sm:space-y-0">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight">Past papers</h1>
          <p className="text-sm text-ink3 mt-0.5">
            Upload a paper and its mark scheme, extract the questions, then practise them by topic or under full exam conditions.
          </p>
        </div>
        {subjects.length > 1 ? (
          <div className="w-full sm:w-auto max-w-full overflow-x-auto nice-scroll pb-1">
            <Segmented
              ariaLabel="Subject"
              value={subjectId}
              onChange={setSubjectId}
              options={subjects.map((s) => ({ value: s.id, label: s.name }))}
            />
          </div>
        ) : null}
      </header>

      <UploadPaper subjectId={subjectId} />

      <UnitMockPanel subjectId={subjectId} onStart={(paperId) => setGeneratedPaperId(paperId)} />

      <GenerateMockPanel
        subjectId={subjectId}
        onStart={(paperId) => setGeneratedPaperId(paperId)}
      />

      <TopicForecastPanel subjectId={subjectId} />

      <PastPaperCoveragePanel subjectId={subjectId} />

      <Panel className="space-y-2">
        <SectionHeading title="Full exam conditions" hint="A fixed clock, no in-paper help, and feedback only after submission." />
        <p className="text-sm text-ink2">
          Choose <span className="font-semibold">Full exam conditions</span> beside any extracted paper below. The run is timed to the selected paper format, saves each answer only when you submit, and records the marked paper for later review.
        </p>
      </Panel>

      {plannedPaper ? (
        <MockStudyPlan
          paper={plannedPaper}
          questions={store.questions}
          topics={topicsFor(plannedPaper.subjectId)}
          mastery={store.mastery}
          attempts={store.attempts}
          mistakes={store.mistakes}
          onStartMock={() => setExamPaper(plannedPaper)}
        />
      ) : null}

      {paperSelection.skipped.length ? (
        <Panel className="space-y-2">
          <SectionHeading
            title="Set aside for your target"
            hint={`Target ${paperSelection.skipped[0]!.targetGrade} needs ${paperSelection.skipped[0]!.neededPercent}% — these papers sit far from that mark right now.`}
          />
          <ul className="space-y-1.5">
            {paperSelection.skipped.map((s) => (
              <li key={s.paperId} className="text-xs text-ink2">
                <span className="font-medium text-ink">{s.title}</span> — {s.reason}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      {latestRun.size ? (
        <section aria-label="Paper recovery">
          <SectionHeading title="Paper recovery" hint="A paper stays open until its important losses are proven recovered on different questions, after a delay." />
          <div className="card divide-y divide-line">
            {papers.filter((p) => latestRun.has(p.id)).map((p) => (
              <details key={p.id} className="p-4">
                <summary className="cursor-pointer select-none text-sm font-medium text-ink">{p.title}</summary>
                <div className="mt-3 space-y-3"><PaperResultCard paperId={p.id} title={p.title} /><PaperRecoveryPanel paperId={p.id} title={p.title} /></div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <SectionHeading
          title="Your papers"
          hint="Ranked for what earns you most right now: syllabus coverage, weakness, difficulty, recency, exposure and predicted mark gain — the first is the one to sit next; the others show what is costing them most."
        />
        {rankedPapers.length ? (
          <ul className="card divide-y divide-line">
            {rankedPapers.map((paper, rank) => {
              const candidate: PaperCandidate | undefined = paperSelection.candidates.find((c) => c.paperId === paper.id);
              const recommended = paperSelection.recommended?.paperId === paper.id;
              const attempted = store.attempts.filter((a) => paper.questionIds.includes(a.questionId));
              const scored = attempted.reduce((a, x) => a + x.awarded, 0);
              const possible = attempted.reduce((a, x) => a + x.max, 0);
              return (
                <li
                  key={paper.id}
                  className={`px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center${recommended ? " ring-1 ring-accent bg-accentsoft/30" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink truncate">
                      {recommended ? (
                        <Pill tone="accent" className="mr-2 align-middle">Next paper</Pill>
                      ) : candidate ? (
                        <span className="text-ink3 mr-2 tabular-nums">#{rank + 1}</span>
                      ) : null}
                      {paper.title}
                    </p>
                    <p className="text-[11px] text-ink3">
                      {getSubject(paper.subjectId)?.name} · {paper.questionIds.length} questions ·{" "}
                      {paper.totalMarks} marks
                      {possible ? ` · scored ${scored}/${possible}` : ""}
                    </p>
                    <PaperSourceDetails paper={paper} />
                    {!paper.questionIds.length ? (
                      <p className="mt-1.5 text-xs leading-5 text-ink2">
                        {paper.sourceText || paper.markSchemeText
                          ? "This paper has no questions, so the preparation, practice and exam actions are unavailable. Use View original text above to copy the original, then paste it into Upload a paper and retry."
                          : "This paper has no questions, so the preparation, practice and exam actions are unavailable. Paste the paper text into Upload a paper and retry."}
                      </p>
                    ) : null}
                    {recommended && candidate ? (
                      <p className="text-xs text-ink2 mt-1.5" role="status">
                        {candidate.reason}
                      </p>
                    ) : null}
                    {!recommended && candidate?.weakestFactor ? (
                      <p className="text-xs text-ink3 mt-1.5">
                        <span className="text-ink2">Held back mainly by {candidate.weakestFactor.label.toLowerCase()}</span>
                        {" "}— {candidate.weakestFactor.detail}.
                        {candidate.weakestFactor.fix ? (
                          <>
                            {" "}
                            <Link
                              href={candidate.weakestFactor.fix.href}
                              className="underline decoration-ink3 underline-offset-2 hover:decoration-ink2"
                              aria-label={
                                candidate.weakestFactor.fix.kind === "review"
                                  ? `Review ${candidate.weakestFactor.fix.topicTitle ?? "the weak topic"}`
                                  : `Timed practice on ${candidate.weakestFactor.fix.topicTitle ?? "the weakest topic"}`
                              }
                            >
                              {candidate.weakestFactor.fix.kind === "review"
                                ? `Review ${candidate.weakestFactor.fix.topicTitle ?? "it"}`
                                : `Timed run on ${candidate.weakestFactor.fix.topicTitle ?? "it"}`}
                            </Link>
                            {" "}first.
                          </>
                        ) : null}
                      </p>
                    ) : null}
                    {candidate ? (
                      <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px]">
                        <Pill title={candidate.factors.coverage.detail}>
                          {candidate.factors.coverage.detail}
                        </Pill>
                        <Pill title={candidate.factors.weakness.detail}>
                          {candidate.factors.weakness.detail}
                        </Pill>
                        <Pill title={`Fitted to your measured mastery on its topics`}>
                          {candidate.factors.difficulty.detail}
                        </Pill>
                        <Pill>{candidate.factors.recency.detail}</Pill>
                        <Pill>{candidate.factors.exposure.detail}</Pill>
                        {candidate.predictedPercent != null ? (
                          <Pill tone="accent">≈{candidate.predictedPercent}% predicted</Pill>
                        ) : null}
                        {candidate.recentLossMarks > 0 ? (
                          <Pill tone="danger">
                            {candidate.recentLossMarks} recent-loss mark{candidate.recentLossMarks === 1 ? "" : "s"} in its topics
                          </Pill>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <Pill className="self-start sm:self-auto" tone={paper.status === "practised" ? "success" : undefined}>{paper.status}</Pill>
                  <div className="grid grid-cols-1 sm:flex justify-end gap-1.5 w-full sm:w-auto">
                    {latestRun.get(paper.id) ? (
                      <ButtonLink size="sm" variant="secondary" className="w-full sm:w-auto" href={autopsyHref(latestRun.get(paper.id)!)}>
                        Autopsy
                      </ButtonLink>
                    ) : null}
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-full sm:w-auto"
                      disabled={!paper.questionIds.length}
                      onClick={() => setPlannedPaperId(paper.id)}
                    >
                      Plan prep
                    </Button>
                    <Button
                      size="sm"
                      className="w-full sm:w-auto"
                      disabled={!paper.questionIds.length}
                      onClick={() => {
                        setResumeActive(false);
                        setActivePaper(paper);
                      }}
                    >
                      Practise paper
                    </Button>
                    <Button size="sm" variant="primary" className="w-full sm:w-auto" disabled={!paper.questionIds.length} onClick={() => setExamPaper(paper)}>
                      Full exam conditions
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title="No papers uploaded"
            body="Paste the text of a past paper, or photograph its pages. Questions are split out, mapped to topics and marked against the scheme. Extract one to sit it under full exam conditions."
          />
        )}
      </section>
    </div>
  );
}

function PaperSourceDetails({ paper }: { paper: Paper }) {
  const [open, setOpen] = useState(false);
  if (!paper.sourceText && !paper.markSchemeText) return null;

  return (
    <details className="mt-1 min-w-0 text-xs" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary
        className="inline-flex min-h-11 cursor-pointer select-none items-center font-medium text-ink2"
        aria-label={`View original text for ${paper.title}`}
      >
        View original text
      </summary>
      {open ? (
        <div className="nice-scroll mt-1 max-h-72 max-w-full space-y-3 overflow-y-auto rounded-lg border border-line bg-surface2/40 p-3">
          {paper.sourceText ? (
            <div className="min-w-0">
              <p className="font-semibold text-ink">Question paper</p>
              <p className="mt-1 whitespace-pre-wrap break-words leading-5 text-ink2">{paper.sourceText}</p>
            </div>
          ) : null}
          {paper.markSchemeText ? (
            <div className="min-w-0">
              <p className="font-semibold text-ink">Mark scheme</p>
              <p className="mt-1 whitespace-pre-wrap break-words leading-5 text-ink2">{paper.markSchemeText}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </details>
  );
}

type SaveExtractedInput = {
  paperId: string;
  questions: Question[];
  rejected: number;
  match: { entry: OfficialPaperManifestEntry; digest: string } | null;
  notice?: string;
};

function UploadPaper({ subjectId }: { subjectId: string }) {
  const store = useStoreFields("addPaper", "addQuestions", "questions", "userId", "settings");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [markScheme, setMarkScheme] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  // Official-paper matching: file bytes → manifest digest. Kept only while
  // this panel is open; nothing is uploaded anywhere to check it.
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [pdfPages, setPdfPages] = useState(1);
  const [pdfMatch, setPdfMatch] = useState<{ entry: OfficialPaperManifestEntry; digest: string } | { entry: null; digest: string } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<Array<{ question: Question; ref: string; confirmed: boolean }> | null>(null);
  const [pendingMatch, setPendingMatch] = useState<{ entry: OfficialPaperManifestEntry; digest: string } | null>(null);
  const [pendingRejected, setPendingRejected] = useState(0);
  const [pendingPaperId, setPendingPaperId] = useState<string | null>(null);
  const [confirmPage, setConfirmPage] = useState(1);
  const saveInFlight = useRef(false);
  const officialTierOn = officialPaperContextEnabled({
    officialPaperTrust: store.settings.officialPaperTrust,
    officialPaperTermsConfirmed: store.settings.officialPaperTermsConfirmed,
  });
  const hasPendingConfirmation = Boolean(pendingConfirm || pendingMatch || pendingPaperId);
  const uploadLocked = busy !== null || hasPendingConfirmation;
  const confirmationSaving = busy === "save";
  const uploadPickerClass = `btn btn-secondary text-sm ${uploadLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`;

  async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function clearPdfReadState() {
    setPdfBytes(null);
    setPdfMatch(null);
    setPdfPages(1);
    setConfirmPage(1);
  }

  async function uploadPdf(files: FileList) {
    const file = files[0];
    if (!file) return;
    const hadMatch = pdfMatch !== null;
    const replacement = decidePdfReplacement({
      fileAttached: pdfBytes !== null,
      matchAttached: hadMatch,
      confirmationPending: hasPendingConfirmation,
    });
    if (!replacement.allowed) {
      setStatus(replacement.status);
      return;
    }
    if (replacement.clearCurrent) clearPdfReadState();
    if (file.size > 15 * 1024 * 1024) {
      setStatus(describePdfReplacementFailure({
        reason: "too-large",
        hadMatch,
        hasDraft: Boolean(text.trim()),
      }));
      return;
    }
    setBusy("pdf");
    setStatus(null);
    try {
      const bytes = await file.arrayBuffer();
      const digest = await sha256Hex(bytes);
      const entry = findOfficialPaperMatch(BUNDLED_OFFICIAL_PAPER_MANIFEST, digest);
      const extracted = await extractPdfText(bytes);
      setPdfBytes(bytes);
      setPdfPages(Math.max(1, extracted.pages));
      setPdfMatch(entry ? { entry, digest } : { entry: null, digest });
      const textAdded = Boolean(extracted.text);
      if (textAdded) setText((t) => `${t}\n${extracted.text}`.trim());
      setStatus(
        describePdfRead({
          textAdded,
          pagesRead: extracted.pagesRead,
          totalPages: extracted.pages,
          looksScanned: extracted.looksScanned,
          matchedTitle: entry?.title ?? null,
          wrongSubject: Boolean(entry && entry.subjectId !== subjectId),
        }),
      );
    } catch {
      setStatus(describePdfReplacementFailure({
        reason: "unreadable",
        hadMatch,
        hasDraft: Boolean(text.trim()),
      }));
    } finally {
      setBusy(null);
    }
  }

  async function photograph(files: FileList, into: (value: string) => void) {
    setBusy("ocr");
    setStatus(null);
    try {
      const outcome = await readPhotoBatch(Array.from(files), async (file) => {
        const image = await imageForAi(file);
        const result = await aiOcr(image.base64, image.mediaType, "printed");
        return { text: result.data.text, note: result.note };
      });
      if (outcome.text) into(outcome.text);
      setStatus(outcome.status);
    } catch {
      setStatus("Could not read those photos — try again or paste the text.");
    } finally {
      setBusy(null);
    }
  }

  async function extract() {
    if (!text.trim() || !subjectId) return;
    // Too long for one request: say so plainly and send nothing, rather than
    // spending quota on a request the server would refuse or cut.
    const inputCheck = checkExtractionInput(text, markScheme);
    if (!inputCheck.ok) {
      setStatus(inputCheck.message);
      return;
    }
    setBusy("extract");
    setStatus(null);

    try {
      // Paper and mark scheme go as separate fields, so a long paper can
      // never push the uploaded scheme out of what the model reads.
      const result = await aiExtractQuestions(subjectId, text, markScheme);

    if (!result.data.questions.length) {
      setStatus(
        result.tooLong
          ? result.note ?? null
          : result.note
            ? `Extraction needs an AI provider — ${result.note}. The original is saved in Your papers under View original text, so you can copy it and retry.`
            : "No questions could be extracted from that text. The original is saved in Your papers under View original text.",
      );
    }
    // A model answer that had to cut the input says so; never drop that silently.
    const cutNotice = result.source === "ai" && result.note ? ` Note: ${result.note}.` : "";

    const paperId = crypto.randomUUID();
    const mappings = result.data.questions.map((generated) =>
      mapExtractedTopics(
        topicsFor(subjectId),
        tokenise,
        `${generated.stem} ${generated.parts.map((p) => p.prompt).join(" ")}`,
      ),
    );
    const unmatchedCount = mappings.filter((mapping) => mapping.status === "unmatched").length;
    const extracted: Question[] = result.data.questions.map((generated, index) => ({
      id: crypto.randomUUID(),
      subjectId,
      topicIds: mappings[index]!.topicIds,
      kind: generated.kind,
      stem: generated.stem,
      options: generated.options,
      correctIndex: generated.correctIndex,
      parts: generated.parts.map((part, i) => ({
        id: crypto.randomUUID(),
        label: part.label || (generated.parts.length > 1 ? `(${"abcdefgh"[i]})` : ""),
        prompt: part.prompt,
        marks: part.marks,
        markScheme: part.markScheme,
        modelAnswer: part.modelAnswer,
        // The model's claim checked against the uploaded scheme; fails closed.
        markSchemeSource: markSchemeSourceFor(part.markScheme, part.markSchemeSource, markScheme),
      })),
      totalMarks: generated.parts.reduce((a, p) => a + p.marks, 0),
      calculatorAllowed: true,
      difficulty: generated.difficulty as 1 | 2 | 3 | 4 | 5,
      origin: "past-paper",
      paperId,
      paperQuestionNumber: String(index + 1),
      // Never guess a topic: an unmatched question keeps an empty topicIds
      // array, the explicit "unclassified" marker used across the domain.
      createdAt: new Date().toISOString(),
    }));
    // Extraction is an AI interpretation of the upload (and may have written
    // a mark scheme where none was supplied). Deterministic quality gates
    // decide what is saved, and saved questions stay unverified imports —
    // never verified past-paper provenance.
    const gated = result.source === "ai"
      ? gateGeneratedQuestions({
          questions: extracted,
          origin: "extracted",
          topicFor: (question) => {
            const index = extracted.findIndex((candidate) => candidate.id === question.id);
            return topicForExtracted(mappings[index] ?? { status: "unmatched", topicIds: [], reason: "" }, getTopic);
          },
          bank: store.questions.filter((existing) => existing.subjectId === subjectId),
          checkedAt: new Date().toISOString(),
        })
      : { accepted: [] as Question[], rejected: [] };
    const questions = gated.accepted;
    if (!questions.length && gated.rejected.length) {
      setStatus(
        `None of the ${gated.rejected.length} extracted questions passed the quality checks, so none were added. The original is saved in Your papers under View original text.`,
      );
    }

    // Official-paper tier: when the uploaded file matched the manifest and the
    // tier is on, hold the questions for per-question confirmation instead of
    // saving immediately. Nothing here confers trust by itself.
    const match = pdfMatch && pdfMatch.entry && officialTierOn && pdfMatch.entry.subjectId === subjectId ? pdfMatch : null;
    if (match && match.entry && questions.length) {
      setPendingConfirm(questions.map((question) => ({ question, ref: question.paperQuestionNumber ?? "", confirmed: false })));
      setPendingMatch(match);
      setPendingRejected(gated.rejected.length);
      setPendingPaperId(paperId);
      setConfirmPage(1);
      setStatus(
        `That file matches ${match.entry.title}. Confirm each question against the paper before saving — only confirmed questions whose mark scheme came from your upload can count toward proof for you.${cutNotice}${unmatchedCount ? ` ${unmatchedCount} question${unmatchedCount === 1 ? "" : "s"} could not be matched to a topic and ${unmatchedCount === 1 ? "is" : "are"} unclassified.` : ""}`,
      );
      return;
    }

    const unmatchedNotice = unmatchedCount
      ? ` ${unmatchedCount} question${unmatchedCount === 1 ? "" : "s"} could not be matched to a topic and ${unmatchedCount === 1 ? "is" : "are"} unclassified, not filed under a guessed topic.`
      : "";
    await saveExtracted({ paperId, questions, rejected: gated.rejected.length, match: null, notice: `${cutNotice}${unmatchedNotice}` });

    } catch {
      setStatus("Extraction could not be completed. Your pasted text is still here. Check Your papers before retrying so you do not save it twice.");
    } finally {
      setBusy(null);
    }
  }

  async function saveExtracted(input: SaveExtractedInput) {
    if (saveInFlight.current) return;
    if (busy !== null && busy !== "extract") return;
    saveInFlight.current = true;
    setBusy("save");
    if (input.questions.length) setStatus("Saving your extracted paper…");
    try {
      await saveExtractedOnce(input);
    } catch {
      setStatus(
        pendingConfirm
          ? "Save could not be completed. Your extracted questions and references are still here. Check Your papers before retrying so you do not save them twice."
          : "Save could not be completed. Your pasted text is still here. Check Your papers before retrying so you do not save it twice.",
      );
    } finally {
      saveInFlight.current = false;
      setBusy(null);
    }
  }

  async function saveExtractedOnce(input: SaveExtractedInput) {
    const { questions } = input;
    const confirmedAt = new Date().toISOString();
    const withConfirmations = input.match
      ? questions.map((question, index) => {
          const row = pendingConfirm?.[index];
          if (!row?.confirmed || !row.ref.trim()) return question;
          // A model-written scheme is not on the paper: the tick confirms the
          // question, never a scheme the model wrote, so it stays practice-only.
          if (!markSchemeFromUpload(question)) return question;
          return {
            ...question,
            officialPaper: {
              manifestId: input.match!.entry.id,
              digest: input.match!.digest,
              confirmedAt,
              questionRef: row.ref.trim().slice(0, 40),
            },
          };
        })
      : questions;
    if (withConfirmations.length) await store.addQuestions(withConfirmations);

    const paper: Paper = {
      id: input.paperId,
      userId: store.userId,
      subjectId,
      title: title.trim() || `Paper uploaded ${new Date().toLocaleDateString("en-GB")}`,
      sourceText: text.slice(0, 60_000),
      markSchemeText: markScheme.slice(0, 60_000) || undefined,
      ...(input.match ? { sourceDigest: input.match.digest, officialPaperId: input.match.entry.id } : {}),
      totalMarks: withConfirmations.reduce((a, q) => a + q.totalMarks, 0),
      questionIds: withConfirmations.map((q) => q.id),
      status: withConfirmations.length ? "extracted" : "uploaded",
      createdAt: new Date().toISOString(),
    };
    await store.addPaper(paper);

    if (withConfirmations.length) {
      const confirmed = withConfirmations.filter((q) => q.officialPaper).length;
      const modelWritten = withConfirmations.filter((q) => !markSchemeFromUpload(q)).length;
      setStatus(
        `Extracted ${withConfirmations.length} questions worth ${paper.totalMarks} marks, mapped to topics${
          input.rejected ? ` (${input.rejected} failed the quality checks and ${input.rejected === 1 ? "was" : "were"} left out)` : ""
        }. Extracted questions are not checked by a person — open View original text in Your papers to compare them.${
          modelWritten
            ? ` ${modelWritten} ${modelWritten === 1 ? "has a mark scheme" : "have mark schemes"} written by the AI rather than taken from your uploaded mark scheme — check ${modelWritten === 1 ? "it" : "them"} against the real one${input.match ? "; these can never count toward proof" : ""}.`
            : ""
        }${
          input.match ? (confirmed ? ` ${confirmed} confirmed against ${input.match.entry.title}; only those can count toward proof for you.` : " None confirmed, so all stay practice-only.") : ""
        }${input.notice ?? ""}`,
      );
      setText("");
      setMarkScheme("");
      setTitle("");
      setPdfBytes(null);
      setPdfMatch(null);
      setPendingConfirm(null);
      setPendingMatch(null);
      setPendingPaperId(null);
    }
  }

  return (
    <Panel className="space-y-3">
      <SectionHeading
        title="Upload a paper"
        hint="Paste the text, or photograph the pages and let OCR read them."
      />
      <Field label="Title" hint="For example: Summer 2024 Unit 3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} readOnly={uploadLocked} className="field text-sm" />
      </Field>
      <Field label="Question paper text">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          readOnly={uploadLocked}
          rows={6}
          placeholder="Paste the paper here…"
          className="field nice-scroll text-sm"
        />
      </Field>
      <Field label="Mark scheme" hint="Optional, but marking is far more accurate with it.">
        <textarea
          value={markScheme}
          onChange={(e) => setMarkScheme(e.target.value)}
          readOnly={uploadLocked}
          rows={4}
          placeholder="Paste the mark scheme here…"
          className="field nice-scroll text-sm"
        />
      </Field>

      <div className="flex flex-wrap gap-2 items-center">
        <label className={uploadPickerClass} aria-disabled={uploadLocked}>
          <PhotoIcon size={ICON_SIZE.md} aria-hidden />
          Photograph paper
          <input
            type="file"
            disabled={uploadLocked}
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) void photograph(e.target.files, (value) => setText((t) => `${t}\n${value}`.trim()));
              e.target.value = "";
            }}
          />
        </label>
        <label className={uploadPickerClass} aria-disabled={uploadLocked} title="Upload the official PDF to check it against the WJEC manifest">
          <PhotoIcon size={ICON_SIZE.md} aria-hidden />
          Upload official PDF
          <input
            type="file"
            disabled={uploadLocked}
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) void uploadPdf(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <label className={uploadPickerClass} aria-disabled={uploadLocked}>
          <PhotoIcon size={ICON_SIZE.md} aria-hidden />
          Photograph mark scheme
          <input
            type="file"
            disabled={uploadLocked}
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length)
                void photograph(e.target.files, (value) => setMarkScheme((t) => `${t}\n${value}`.trim()));
              e.target.value = "";
            }}
          />
        </label>
        <Button variant="primary" onClick={() => void extract()} disabled={uploadLocked || !text.trim()}>
          {busy === "extract" ? "Extracting…" : busy === "ocr" ? "Reading pages…" : busy === "pdf" ? "Reading PDF…" : busy === "save" ? "Saving…" : "Extract questions"}
        </Button>
      </div>
      {pdfMatch ? (
        <p className="text-xs text-ink2" role="status">
          {describeOfficialPaperMatch({
            entry: pdfMatch.entry,
            subjectId,
            enabled: officialTierOn,
          })}
        </p>
      ) : null}
      {pendingConfirm && pendingMatch && pendingPaperId ? (
        <div className="rounded-xl border border-line bg-surface2/40 p-3 space-y-3" aria-label="Confirm extracted questions against the official paper" aria-busy={confirmationSaving}>
          <p className="text-sm font-semibold text-ink">Confirm against {pendingMatch.entry.title}</p>
          <p className="text-xs text-ink2">
            Tick each question you have checked against the paper, with its question number. Only
            ticked questions with a reference can count toward proof for you — everything else
            stays practice-only. This never affects shared trust or any other learner.
          </p>
          {pdfBytes ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" disabled={confirmPage <= 1} onClick={() => setConfirmPage((p) => p - 1)}>Previous page</Button>
                <span className="text-xs text-ink3 tabular-nums">Page {confirmPage} of {pdfPages}</span>
                <Button size="sm" variant="ghost" disabled={confirmPage >= pdfPages} onClick={() => setConfirmPage((p) => p + 1)}>Next page</Button>
              </div>
              <PdfPageImage bytes={pdfBytes} page={confirmPage} />
            </div>
          ) : null}
          <ul className="space-y-2">
            {pendingConfirm.map((row, index) => (
              <li key={row.question.id} className="rounded-lg border border-line bg-surface p-3">
                <p className="text-sm text-ink line-clamp-3">{row.question.stem}</p>
                <details className="mt-1">
                  <summary className="cursor-pointer select-none text-xs text-ink2">Mark scheme ({row.question.totalMarks} marks)</summary>
                  <ul className="mt-1 space-y-0.5 text-xs text-ink2">
                    {row.question.parts.flatMap((part) => part.markScheme).map((point, i) => (
                      <li key={i}>• {point}</li>
                    ))}
                  </ul>
                </details>
                {!markSchemeFromUpload(row.question) ? (
                  <p className="mt-1 text-xs text-ink3">
                    Mark scheme written by the AI, not taken from your uploaded mark scheme — this question stays practice-only even if ticked.
                  </p>
                ) : null}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 text-xs text-ink2">
                    <input
                      type="checkbox"
                      checked={row.confirmed}
                      disabled={confirmationSaving}
                      onChange={(e) => setPendingConfirm((prev) => prev ? prev.map((r, i) => i === index ? { ...r, confirmed: e.target.checked } : r) : prev)}
                    />
                    This matches the paper
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-ink2">
                    Question ref
                    <input
                      value={row.ref}
                      readOnly={confirmationSaving}
                      onChange={(e) => setPendingConfirm((prev) => prev ? prev.map((r, i) => i === index ? { ...r, ref: e.target.value } : r) : prev)}
                      placeholder="Q3(a)"
                      maxLength={40}
                      className="field field-inline text-xs w-24"
                      aria-label={`Paper reference for extracted question ${index + 1}`}
                    />
                  </label>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              disabled={confirmationSaving}
              onClick={() => {
                if (!pendingPaperId) return;
                const rows = pendingConfirm.filter((r) => r.confirmed && r.ref.trim());
                void saveExtracted({ paperId: pendingPaperId, questions: pendingConfirm.map((r) => r.question), rejected: pendingRejected, match: rows.length ? pendingMatch : null });
              }}
            >
              {confirmationSaving ? "Saving…" : `Save ${pendingConfirm.filter((r) => r.confirmed && r.ref.trim()).length} confirmed of ${pendingConfirm.length}`}
            </Button>
            <Button
              variant="ghost"
              disabled={confirmationSaving}
              onClick={() => {
                if (saveInFlight.current) return;
                setPendingConfirm(null);
                setPendingMatch(null);
                setPendingPaperId(null);
                // Clearing the match too: the next Extract saves an ordinary
                // practice-only paper instead of holding for confirmation again.
                setPdfBytes(null);
                setPdfMatch(null);
                setStatus("Confirmation discarded. Extract again to save this as an ordinary practice-only paper.");
              }}
            >
              Discard
            </Button>
          </div>
        </div>
      ) : null}
      {status ? <p className="text-xs text-ink3" role="status" aria-live="polite" aria-atomic="true">{status}</p> : null}
    </Panel>
  );
}

function PaperSession({
  paper,
  initialIndex,
  initialPaperRunId,
  onExit,
}: {
  paper: Paper;
  initialIndex: number;
  initialPaperRunId?: string;
  onExit: () => void;
}) {
  const router = useRouter();
  const store = useStoreFields("adaptiveSession", "addPaper", "attempts", "clearRevisionCheckpoint", "mistakes", "previewPaper", "questions", "saveRevisionCheckpoint");
  const { saveRevisionCheckpoint, clearRevisionCheckpoint } = store;
  const questions = useMemo(
    () => paper.questionIds.map((id) => store.questions.find((q) => q.id === id)).filter((q): q is Question => Boolean(q)),
    [paper.questionIds, store.questions],
  );
  const [paperRunId] = useState(() => initialPaperRunId ?? crypto.randomUUID());
  const [index, setIndex] = useState(() => {
    const attempted = new Set(
      initialPaperRunId
        ? store.attempts.filter((attempt) => attempt.paperRunId === initialPaperRunId).map((attempt) => attempt.questionId)
        : [],
    );
    let next = Math.max(0, Math.floor(initialIndex));
    while (next < questions.length && attempted.has(questions[next].id)) next++;
    return next;
  });
  const [startedAt] = useState(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [scores, setScores] = useState<{ questionId: string; awarded: number; max: number }[]>([]);
  const [questionDrafts, setQuestionDrafts] = useState<Record<string, QuestionDraft>>({});
  const [exitRequested, setExitRequested] = useState(false);
  const exitWasRequested = useRef(false);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);
  const finishInFlight = useRef(false);
  const paperSaveCompleted = useRef(false);

  // A paper is sat under timed conditions, so the clock has to advance on its
  // own rather than only when something else re-renders.
  useEffect(() => {
    const updateElapsed = () => setElapsedMs(Date.now() - startedAt);
    updateElapsed();
    const tick = setInterval(updateElapsed, 15_000);
    return () => clearInterval(tick);
  }, [startedAt]);

  const paperAttempts = useMemo(
    () => store.attempts.filter((attempt) => attempt.paperRunId === paperRunId),
    [paperRunId, store.attempts],
  );
  const autopsy = useMemo(
    () =>
      buildPaperAutopsy({
        paper,
        attempts: paperAttempts,
        questions,
        mistakes: store.mistakes,
        paperRunId,
        bank: store.questions,
        history: store.attempts,
      }),
    [paper, paperAttempts, paperRunId, questions, store.attempts, store.mistakes, store.questions],
  );
  const current = questions[index];
  const totalAwarded = paperAttempts.reduce((a, attempt) => a + attempt.awarded, 0);
  const totalMax = paperAttempts.reduce((a, attempt) => a + attempt.max, 0);
  const answered = questions.map((question) =>
    scores.some((score) => score.questionId === question.id) || paperAttempts.some((attempt) => attempt.questionId === question.id),
  );
  // Opened help is unsubmitted work too, so the navigator and Exit guard use
  // one predicate rather than showing no draft while Exit warns about loss.
  const drafted = questions.map((question) => {
    const draft = questionDrafts[question.id];
    return Boolean(draft && (
      draft.choice !== null ||
      Object.values(draft.answers).some((answer) => answer.trim()) ||
      draft.hintTier ||
      draft.repairTeachingSeen
    ));
  });
  const hasUnsubmittedWork = drafted.some(Boolean);

  useEffect(() => {
    if (!questions.length || !current) {
      if (!questions.length) void clearRevisionCheckpoint();
      return;
    }
    void saveRevisionCheckpoint({
      activity: "paper",
      title: paper.title,
      href: "/papers?resume=1",
      position: index,
      total: questions.length,
      queueIds: paper.questionIds,
      paperId: paper.id,
      paperRunId,
    });
  }, [clearRevisionCheckpoint, current, index, paper, paperRunId, questions.length, saveRevisionCheckpoint]);

  useEffect(() => {
    if (exitRequested) document.getElementById("paper-exit-keep")?.focus();
    else if (exitWasRequested.current) document.getElementById("paper-exit-button")?.focus();
    exitWasRequested.current = exitRequested;
  }, [exitRequested]);

  function requestExit() {
    if (hasUnsubmittedWork) setExitRequested(true);
    else onExit();
  }

  async function finish(nextHref?: string) {
    if (finishInFlight.current) return;
    finishInFlight.current = true;
    setFinishing(true);
    setFinishError(null);
    try {
      if (!paperSaveCompleted.current) {
        await store.addPaper({ ...paper, status: "practised" });
        paperSaveCompleted.current = true;
      }
      await clearRevisionCheckpoint();
      if (nextHref) router.push(nextHref);
      else onExit();
    } catch {
      setFinishError(
        paperSaveCompleted.current
          ? "The paper was saved, but the resume point could not be cleared. Try again so it does not reopen."
          : "Finish could not be saved. This paper is still open and your answers are still here. Try again.",
      );
    } finally {
      finishInFlight.current = false;
      setFinishing(false);
    }
  }

  if (!current) {
    const availableMarks = paper.totalMarks || totalMax;
    const closure = buildPostSessionClosure({
      session: "paper",
      attempted: paperAttempts.length,
      total: questions.length,
      awarded: totalAwarded,
      available: availableMarks,
      elapsedMs,
      recommended: store.adaptiveSession
        ? { href: store.adaptiveSession.startHref, label: "Start next session", reason: store.adaptiveSession.reason }
        : undefined,
    });
    const predictedBefore = (() => {
      const subject = getSubject(paper.subjectId);
      const qs = paper.questionIds.map((id) => store.questions.find((q) => q.id === id)).filter((q): q is Question => Boolean(q));
      if (!subject || !qs.length) return null;
      const psId = paper.paperSpecId ?? subject.papers[0]?.id ?? "";
      return store.previewPaper(subject.id, psId, paper.questionIds);
    })();
    const calibration = predictedBefore && predictedBefore.predictedMarks !== totalAwarded
      ? `Simulation had predicted ${predictedBefore.predictedMarks}/${predictedBefore.totalMarks} — calibration will tighten next time.`
      : null;
    return (
      <PostSessionClosure
        closure={closure}
        title="Paper complete"
        hint={paper.title}
        extra={
          <div className="space-y-3">
            <SessionEvidenceBlock attempts={paperAttempts} />
            {calibration ? <p>{calibration} See Progress for the updated calibration.</p> : null}
            <PaperWeaknessPanel analysis={autopsy.analysis} />
            <PaperAutopsyPanel autopsy={autopsy} onNavigate={(href) => void finish(href)} />
          </div>
        }
        actions={
          <div className="space-y-2" aria-busy={finishing}>
            {finishError ? <p role="alert" className="text-sm text-danger">{finishError}</p> : null}
            <div className="flex gap-2">
              <Button
                variant="primary"
                className="flex-1"
                disabled={finishing}
                onClick={() => void finish(closure.recommended?.href ?? (closure.nextAction === "mistakes" ? "/review?mode=mistakes" : undefined))}
              >
                {finishing ? "Saving…" : closure.recommended ? "Finish and continue" : closure.nextAction === "mistakes" ? "Finish and review mistakes" : "Finish paper"}
              </Button>
              <Button className="flex-1" disabled={finishing} onClick={() => void finish()}>
                Back to papers
              </Button>
            </div>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <header className="sticky top-14 lg:top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-bg/95 backdrop-blur border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-sm font-semibold truncate">{paper.title}</h1>
          <p className="text-[11px] text-ink3">
            Question {index + 1} of {questions.length} ·{" "}
            {getTopic(current.topicIds[0] ?? "")?.title ?? getSubject(current.subjectId)?.name}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Pill className="tabular-nums" tone={elapsedMs > 90 * 60_000 ? "danger" : undefined}>
            <TimerIcon size={ICON_SIZE.sm} aria-hidden />
            {Math.floor(elapsedMs / 60_000)} min
          </Pill>
          <Button
            id="paper-exit-button"
            size="sm"
            variant="ghost"
            className="min-h-10 max-sm:min-h-11"
            aria-expanded={exitRequested}
            aria-controls="paper-exit-confirmation"
            onClick={requestExit}
          >
            Exit
          </Button>
        </div>
      </header>

      {exitRequested ? (
        <Panel className="border-danger space-y-3">
          <div
            id="paper-exit-confirmation"
            role="group"
            aria-labelledby="paper-exit-title"
            className="space-y-3"
          >
            <div>
              <p id="paper-exit-title" className="text-sm font-semibold text-ink">Leave this paper without submitting?</p>
              <p className="text-xs text-ink3 mt-1">Your unsubmitted answers and opened help will be discarded. Submitted answers stay saved.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button id="paper-exit-keep" variant="primary" className="w-full sm:w-auto" onClick={() => setExitRequested(false)}>
                Keep working
              </Button>
              <Button className="w-full sm:w-auto" onClick={onExit}>
                Exit paper
              </Button>
            </div>
          </div>
        </Panel>
      ) : null}

      <QuestionNavigator
        currentIndex={index}
        total={questions.length}
        answered={answered}
        drafted={drafted}
        draftPersistence="session"
        onSelect={setIndex}
        onPrevious={() => setIndex((i) => Math.max(0, i - 1))}
        onNext={() => {
          setElapsedMs(Date.now() - startedAt);
          setIndex((i) => i + 1);
        }}
        previousDisabled={index === 0}
        nextDisabled={false}
        nextLabel={index === questions.length - 1 ? "Finish paper" : answered[index] ? "Next question" : "Skip question"}
      />
      <QuestionRunner
        key={current.id}
        question={current}
        mode="paper"
        paperId={current.paperId ?? paper.id}
        paperSpecId={paper.paperSpecId}
        paperRunId={paperRunId}
        draft={questionDrafts[current.id]}
        onDraftChange={(draft) => setQuestionDrafts((previous) => ({ ...previous, [current.id]: draft }))}
        onFinished={(attempt) => {
          setScores((prev) => [
            ...prev.filter((score) => score.questionId !== attempt.questionId),
            { questionId: attempt.questionId, awarded: attempt.awarded, max: attempt.max },
          ]);
          setQuestionDrafts((previous) => {
            const next = { ...previous };
            delete next[attempt.questionId];
            return next;
          });
        }}
      />
    </div>
  );
}
