import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

// The repo's one scripted check for a recurring miss class: a calendar day
// taken from an ISO instant by slicing the string (`instant.slice(0, 10)`).
// That is the UTC day, which is wrong around local midnight and across BST —
// Round 12 (revision skip messages), Round 13 (mistake-pattern days) and
// Round 14 (reviewer history) were all this same bug. Calendar days go through
// src/domain/local-date.ts. Every remaining slice(0, 10) in src/ must be an
// array slice or listed here with the reason it is safe; a new one fails.

const ALLOWED: Record<string, string> = {
  "src/app/llms-full.txt/route.ts": "UTC date stamp for the generated llms-full file header",
  "src/app/settings/page.tsx": "array slice of marking flags, plus a UTC file-name stamp",
  "src/components/StorageRecovery.tsx": "UTC file-name stamp for the recovery download",
  "src/lib/pulse-history.ts": "validates a day key against the UTC day of its own parsed midnight",
  "src/lib/rate-limit.ts": "UTC day bucket for the rate limiter (deliberately UTC)",
  "src/lib/pilot-telemetry.ts": "UTC day bucket for pilot telemetry",
  "src/domain/recommender.ts": "synthetic benchmark days from a fixed UTC base",
  "src/domain/large-history-fixture.ts": "test fixture day keys",
  "src/domain/portability.ts": "file-name stamp for the export file",
  "src/domain/sharing.ts": "array slice of tags",
  "src/domain/today-brief.ts": "exam dates are already day keys; the slice only drops a time part",
  "src/domain/exam-command-centre.ts": "exam dates are already day keys",
  "src/domain/calendar-export.ts": "UTC arithmetic on a YYYY-MM-DD key (isoDatePlusDays)",
  "src/domain/exam-timetable.ts": "validates a day key by its own UTC round trip",
  "src/domain/local-date.ts": "documentation comments naming the anti-pattern",
  "src/domain/pace-forecast.ts": "guarded: a full instant goes through localDayOfInstant",
  "src/domain/paper-readiness.ts": "exam date is already a day key",
  "src/domain/i18n.ts": "fallback in formatDateLocale when Intl throws",
  "src/ai/egress.ts": "array slice of mark-scheme items",
};

const SLICE_TEN = /\.slice\(\s*0\s*,\s*10\s*\)/;

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) sourceFiles(path, out);
    else if (/\.(ts|tsx)$/.test(entry)) out.push(path);
  }
  return out;
}

const root = join(process.cwd(), "src");
const slivers = sourceFiles(root)
  .filter((file) => SLICE_TEN.test(readFileSync(file, "utf8")))
  .map((file) => relative(process.cwd(), file).split(sep).join("/"))
  .sort();

describe("local-day audit", () => {
  it("every slice(0, 10) in src is an array slice or listed with its reason", () => {
    const unlisted = slivers.filter((file) => !(file in ALLOWED));
    expect(unlisted).toEqual([]);
  });

  it("keeps the allowlist honest: no entry outlives its slice", () => {
    const stale = Object.keys(ALLOWED).filter((file) => !slivers.includes(file));
    expect(stale).toEqual([]);
  });
});

