import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { forecastUntouched, REVIEW_PACE_WINDOW_DAYS } from "@/domain/pace-forecast";
import { allTopics } from "@/domain/curriculum";
import type { ExamDate, Id, ReviewLog } from "@/domain/types";

// The pace window is documented as REVIEW_PACE_WINDOW_DAYS calendar days
// inclusive of today (src/domain/pace-forecast.ts), and every calendar day in
// Revise is a local day (src/domain/local-date.ts). Subtracting
// (REVIEW_PACE_WINDOW_DAYS - 1) * 86_400_000 ms from `now` is 6 * 24 hours, not
// 6 calendar days: across a DST change the local start day moves by one, so
// the window is 8 days in spring and 6 days in autumn. Each case below failed
// before the fix.

const SUBJECT = "aqa-alevel-biology";
const TOPICS = allTopics([SUBJECT]).map((t) => t.id);
const topic = (i: number) => TOPICS[i];

function log(id: string, reviewedAt: string, topicId: Id): ReviewLog {
  return {
    id,
    userId: "u1",
    cardId: "c1",
    topicId,
    grade: "good",
    elapsedMs: 8000,
    reviewedAt,
  };
}

function exam(date: string): ExamDate {
  return { id: `exam-${date}`, userId: "u1", subjectId: SUBJECT, date, label: "Biology exam" };
}

describe("pace forecast window across DST changes (Europe/London)", () => {
  let previous: string | undefined;
  beforeAll(() => {
    previous = process.env.TZ;
    process.env.TZ = "Europe/London";
  });
  afterAll(() => {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  });

  it("keeps a 7-day window when the clocks go forward (00:30 BST on 30 March 2026)", () => {
    // 00:30 BST on 30 March is 23:30 UTC on 29 March. The window is 24-30 March.
    const now = new Date("2026-03-29T23:30:00.000Z");
    const logs = [
      log("outside", "2026-03-23T12:00:00.000Z", topic(0)), // local 23 March — outside
      log("inside", "2026-03-24T12:00:00.000Z", topic(1)), // local 24 March — inside
      log("today", "2026-03-29T23:15:00.000Z", topic(2)), // local 30 March 00:15 — inside
    ];
    const fc = forecastUntouched({
      now,
      subjectIds: [SUBJECT],
      mastery: [],
      reviewLogs: logs,
      examDates: [exam("2026-06-20")],
    });
    expect(fc).not.toBeNull();
    expect(fc!.activeDays).toBe(2);
    expect(fc!.topicsPerDay).toBeCloseTo(2 / REVIEW_PACE_WINDOW_DAYS);
  });

  it("keeps a 7-day window when the clocks go back (23:30 GMT on 26 October 2026)", () => {
    // 23:30 GMT on 26 October. The window is 20-26 October.
    const now = new Date("2026-10-26T23:30:00.000Z");
    const logs = [
      log("start", "2026-10-20T12:00:00.000Z", topic(0)), // local 20 October — inside
      log("middle", "2026-10-21T12:00:00.000Z", topic(1)), // local 21 October — inside
      log("today", "2026-10-26T23:00:00.000Z", topic(2)), // local 26 October — inside
    ];
    const fc = forecastUntouched({
      now,
      subjectIds: [SUBJECT],
      mastery: [],
      reviewLogs: logs,
      examDates: [exam("2026-12-01")],
    });
    expect(fc).not.toBeNull();
    expect(fc!.activeDays).toBe(3);
    expect(fc!.topicsPerDay).toBeCloseTo(3 / REVIEW_PACE_WINDOW_DAYS);
  });
});
