"use client";

import { useMemo, useState } from "react";
import {
  answerMissedRetry,
  buildMissedRetryQuestions,
  buildTest,
  canOverrideWrittenAnswer,
  DEFAULT_TEST_SPEC,
  DONT_KNOW_ANSWER,
  gradeTest,
  isDontKnowAnswer,
  RETRY_CORRECT_TO_CLEAR,
  startMissedRetry,
} from "@/domain/study-modes";
import type { MissedRetrySession, TestQuestion, TestSpec } from "@/domain/study-modes";
import type { Card, Id } from "@/domain/types";
import { RichText } from "../RichText";
import { Button, EmptyState, Field, Panel, Pill, ProgressBar, cx } from "../ui";
import { CreditedIcon, ICON_SIZE, MissedIcon } from "../icons";

/** Honest blank: records "don't know" instead of forcing a guess. Tapping again undoes it. */
function DontKnowButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <Button size="sm" variant="ghost" className="mt-2" aria-pressed={active} onClick={onToggle}>
      {active ? "You said you don't know — tap to undo" : "Don't know"}
    </Button>
  );
}

// Test mode: a fixed paper, answered end to end, graded only at the finish.
// The delay is the point — knowing you got the last one right changes how you
// approach the next, and the real exam gives you no such feedback.

export function TestMode({ cards, onExit }: { cards: Card[]; onExit: () => void }) {
  const [spec, setSpec] = useState<TestSpec>(DEFAULT_TEST_SPEC);
  const [started, setStarted] = useState(false);
  const [seed] = useState(() => Math.floor(Math.random() * 100000));
  const [answers, setAnswers] = useState<Record<Id, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [retry, setRetry] = useState<MissedRetrySession | null>(null);
  const [retryAnswers, setRetryAnswers] = useState<Record<Id, string>>({});
  const [retrySubmitted, setRetrySubmitted] = useState(false);
  // Written answers the learner marks correct themselves on the results
  // screen. Session-local and labelled; choice questions can never join it.
  const [overrides, setOverrides] = useState<ReadonlySet<Id>>(new Set());

  const questions = useMemo(() => (started ? buildTest(cards, spec, seed) : []), [started, cards, spec, seed]);
  const result = useMemo(() => (submitted ? gradeTest(questions, answers, overrides) : null), [submitted, questions, answers, overrides]);
  const answeredCount = questions.filter((q) => (answers[q.id] ?? "").trim()).length;
  // The retry round is built from the graded result, so only missed cards can
  // appear in it. It is rebuilt once per result, not per answer.
  const retryQuestions = useMemo(
    () => (result ? buildMissedRetryQuestions(result, cards, seed) : []),
    [result, cards, seed],
  );

  if (!cards.length) {
    return <EmptyState title="Nothing to test" body="No cards match this selection." action={<Button onClick={onExit}>Back</Button>} />;
  }

  if (!started) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <Panel className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold">Set the test</h2>
            <p className="text-xs text-ink3 mt-0.5">
              Answer everything, then it is marked in one go — as an exam would be.
            </p>
          </div>
          <div className="space-y-1.5">
            {(
              [
                ["multipleChoice", "Multiple choice"],
                ["written", "Written answers"],
                ["trueFalse", "True or false"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm cursor-pointer min-h-[2.25rem] max-sm:min-h-11">
                <input
                  type="checkbox"
                  checked={spec[key]}
                  onChange={(e) => setSpec({ ...spec, [key]: e.target.checked })}
                  className="accent-[var(--accent)] w-4 h-4"
                />
                {label}
              </label>
            ))}
          </div>
          <Field label={`Questions — ${spec.limit}`}>
            <input
              type="range"
              min={5}
              max={Math.min(40, Math.max(5, cards.length))}
              step={5}
              value={spec.limit}
              onChange={(e) => setSpec({ ...spec, limit: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </Field>
          <Button
            variant="primary"
            className="w-full"
            disabled={!spec.multipleChoice && !spec.written && !spec.trueFalse}
            onClick={() => setStarted(true)}
          >
            Start test
          </Button>
        </Panel>
      </div>
    );
  }

  if (retry && result) {
    const visible = retryQuestions.filter((question) => retry.queue.includes(question.cardId));
    const retryAnswered = visible.filter((q) => (retryAnswers[q.id] ?? "").trim()).length;
    if (!retrySubmitted) {
      return (
        <div className="max-w-2xl mx-auto space-y-4">
          <Panel className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">Retry the questions you missed</p>
              <Pill>Round {retry.rounds}</Pill>
            </div>
            <p className="text-xs text-ink3">
              Only the {retryQuestions.length} you missed are here. Each clears after {RETRY_CORRECT_TO_CLEAR} correct answers in a row; a miss sends it back for another try.
            </p>
            <ProgressBar value={visible.length ? retryAnswered / visible.length : 0} label={`${retryAnswered} answered`} />
            <p aria-live="polite" className="text-[11px] text-ink3">
              {retry.cleared.length} of {retryQuestions.length} cleared
              {retry.queue.length ? ` · ${retry.queue.length} still to retry` : ""}
            </p>
          </Panel>

          <ul className="space-y-3">
            {visible.map((question) => (
              <Panel as="li" key={question.id}>
                <div data-testid="retry-question">
                <RichText className="text-sm text-ink">{question.prompt}</RichText>
                {question.options ? (
                  <ul className="mt-3 space-y-1.5">
                    {question.options.map((option, optionIndex) => (
                      <li key={optionIndex}>
                        <button
                          type="button"
                          onClick={() => setRetryAnswers((prev) => ({ ...prev, [question.id]: String(optionIndex) }))}
                          className={cx(
                            "w-full text-left card px-3 py-2.5 min-h-[2.75rem] transition-colors",
                            retryAnswers[question.id] === String(optionIndex)
                              ? "border-ink3 bg-surface2"
                              : "hover:border-ink3",
                          )}
                        >
                          <RichText className="text-sm">{option}</RichText>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <input
                    value={isDontKnowAnswer(retryAnswers[question.id] ?? "") ? "" : (retryAnswers[question.id] ?? "")}
                    onChange={(e) => setRetryAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                    placeholder="Your answer"
                    aria-label={`Retry answer for: ${question.prompt.slice(0, 60)}`}
                    className="field mt-3"
                  />
                )}
                <DontKnowButton
                  active={isDontKnowAnswer(retryAnswers[question.id] ?? "")}
                  onToggle={() =>
                    setRetryAnswers((prev) => ({
                      ...prev,
                      [question.id]: isDontKnowAnswer(prev[question.id] ?? "") ? "" : DONT_KNOW_ANSWER,
                    }))
                  }
                />
                </div>
              </Panel>
            ))}
          </ul>

          <div className="flex gap-2">
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => setRetrySubmitted(true)}
              disabled={retryAnswered < visible.length}
            >
              Check retry answers
            </Button>
            <Button className="flex-1" onClick={() => setRetry(null)}>End retry</Button>
          </div>
        </div>
      );
    }

    // Grade this retry round and apply the two-correct rule per card.
    const graded = gradeTest(visible, retryAnswers);
    const next = graded.rows.reduce(
      (session, row) => answerMissedRetry(session, row.question.cardId, row.correct),
      retry,
    );
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Panel className="space-y-2">
          <p className="text-sm font-semibold">Round {retry.rounds} checked</p>
          <p aria-live="polite" className="text-sm text-ink2">
            {graded.correct} of {graded.total} correct this round · {next.cleared.length} of {retryQuestions.length} cleared.
          </p>
        </Panel>
        <div className="flex gap-2">
          {next.queue.length ? (
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                setRetry(next);
                setRetryAnswers({});
                setRetrySubmitted(false);
              }}
            >
              Retry {next.queue.length} remaining
            </Button>
          ) : (
            <Panel className="flex-1 text-sm text-success">Every missed question is now correct twice.</Panel>
          )}
          <Button className="flex-1" onClick={() => setRetry(null)}>Back to results</Button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Panel>
          <p className="text-3xl font-semibold tabular-nums">
            {result.correct}
            <span className="text-ink3 text-xl">/{result.total}</span>
          </p>
          <div className="mt-2">
            <ProgressBar
              value={result.percent / 100}
              tone={result.percent >= 80 ? "success" : result.percent >= 50 ? "review" : "danger"}
            />
          </div>
          <p className="text-sm text-ink3 mt-2">{result.percent}% — every wrong answer is listed below.</p>
          {result.dontKnowCount ? (
            <p className="text-sm text-ink3 mt-1">
              {result.dontKnowCount} you said you didn&rsquo;t know — honest, and they are in the retry below.
            </p>
          ) : null}
        </Panel>

        <ul className="space-y-2">
          {result.rows.map(({ question, given, correct, dontKnow, overridden }) => (
            <Panel as="li" key={question.id} className={cx(!correct && "border-danger")}>
              <div className="flex items-start gap-2">
                {correct ? (
                  <CreditedIcon size={ICON_SIZE.md} aria-hidden className="text-success shrink-0 mt-0.5" />
                ) : (
                  <MissedIcon size={ICON_SIZE.md} aria-hidden className="text-danger shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <RichText className="text-sm text-ink">{question.prompt}</RichText>
                  {!correct ? (
                    <>
                      <p className="text-xs text-danger mt-1.5">
                        {dontKnow ? "You said you didn't know." : <>You put: {formatGiven(question, given) || "(blank)"}</>}
                      </p>
                      <div className="mt-1">
                        <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Answer</p>
                        <RichText className="text-sm">{question.answer}</RichText>
                      </div>
                      {canOverrideWrittenAnswer(question, given, correct) ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="mt-2"
                          onClick={() => setOverrides((prev) => new Set(prev).add(question.id))}
                        >
                          I was right — mark it correct
                        </Button>
                      ) : null}
                    </>
                  ) : overridden ? (
                    <p className="text-xs text-ink3 mt-1.5">
                      You put: {formatGiven(question, given)} · marked correct by you
                    </p>
                  ) : null}
                </div>
              </div>
            </Panel>
          ))}
        </ul>

        {result.wrongCardIds.length ? (
          <Button
            className="w-full"
            onClick={() => {
              setRetry(startMissedRetry(result, cards, seed));
              setRetryAnswers({});
              setRetrySubmitted(false);
            }}
          >
            Retry the {result.wrongCardIds.length} you missed
          </Button>
        ) : null}

        <div className="flex gap-2">
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setStarted(false);
              setRetry(null);
              setOverrides(new Set());
            }}
          >
            Take another
          </Button>
          <Button className="flex-1" onClick={onExit}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Pill>{questions.length} questions</Pill>
        <Button size="sm" variant="ghost" onClick={onExit}>
          End
        </Button>
      </div>
      <ProgressBar value={questions.length ? answeredCount / questions.length : 0} label={`${answeredCount} answered`} />

      <ul className="space-y-3">
        {questions.map((question, index) => (
          <Panel as="li" key={question.id}>
            <div data-testid="test-question">
            <p className="text-[11px] text-ink3 font-semibold mb-1.5">Question {index + 1}</p>
            <RichText className="text-sm text-ink">{question.prompt}</RichText>

            {question.options ? (
              <ul className="mt-3 space-y-1.5">
                {question.options.map((option, optionIndex) => (
                  <li key={optionIndex}>
                    <button
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: String(optionIndex) }))}
                      className={cx(
                        "w-full text-left card px-3 py-2.5 min-h-[2.75rem] transition-colors",
                        answers[question.id] === String(optionIndex)
                          ? "border-ink3 bg-surface2"
                          : "hover:border-ink3",
                      )}
                    >
                      <RichText className="text-sm">{option}</RichText>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <input
                value={isDontKnowAnswer(answers[question.id] ?? "") ? "" : (answers[question.id] ?? "")}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                placeholder="Your answer…"
                className="field mt-3"
              />
            )}
            <DontKnowButton
              active={isDontKnowAnswer(answers[question.id] ?? "")}
              onToggle={() =>
                setAnswers((prev) => ({
                  ...prev,
                  [question.id]: isDontKnowAnswer(prev[question.id] ?? "") ? "" : DONT_KNOW_ANSWER,
                }))
              }
            />
            </div>
          </Panel>
        ))}
      </ul>

      <Button variant="primary" className="w-full" onClick={() => setSubmitted(true)}>
        {answeredCount < questions.length
          ? `Submit — ${questions.length - answeredCount} unanswered`
          : "Submit test"}
      </Button>
    </div>
  );
}

function formatGiven(question: TestQuestion, given: string): string {
  if (isDontKnowAnswer(given)) return "";
  if (!question.options) return given;
  const index = Number(given);
  return Number.isFinite(index) ? (question.options[index] ?? "") : "";
}
