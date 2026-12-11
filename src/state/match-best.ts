"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadMatchRecords, saveMatchRecords } from "@/data/match-records";
import {
  matchScope,
  recordMatchRun,
  type MatchRecord,
  type MatchRecords,
  type MatchRun,
  type MatchRecordResult,
} from "@/domain/match-record";
import type { Card } from "@/domain/types";

// The Match game mounts fresh for every round, so its personal best is read
// once here and written once when a round finishes. A ref keeps the latest
// records across remounts and stops a slow first read from overwriting a run
// the learner has already completed.

export function useMatchBest(cards: readonly Card[]): {
  best: MatchRecord | null;
  record: (run: MatchRun) => MatchRecordResult;
} {
  const scope = useMemo(() => matchScope(cards), [cards]);
  const [records, setRecords] = useState<MatchRecords>({});
  const recordsRef = useRef<MatchRecords>({});
  const touched = useRef(false);

  useEffect(() => {
    let alive = true;
    void loadMatchRecords()
      .then((loaded) => {
        if (!alive || touched.current) return;
        recordsRef.current = loaded;
        setRecords(loaded);
      })
      .catch(() => {
        // A missing or unreadable meta row simply means no best yet.
      });
    return () => {
      alive = false;
    };
  }, []);

  const record = useCallback(
    (run: MatchRun) => {
      touched.current = true;
      const result = recordMatchRun(recordsRef.current, scope, run);
      recordsRef.current = result.records;
      setRecords(result.records);
      void saveMatchRecords(result.records).catch(() => {
        // The round is already over; a failed write must not block the result.
      });
      return result;
    },
    [scope],
  );

  return { best: records[scope] ?? null, record };
}
