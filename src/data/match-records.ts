import { sanitiseMatchRecords, type MatchRecords } from "@/domain/match-record";
import { readReviseMeta, writeReviseMeta } from "./storage-namespace";

// Best scores are local learner data, like the revision checkpoint. They stay
// in the meta store rather than the synced snapshot: a best is a property of
// the cards on this device, and mixing records from another profile would
// compare unlike selections.

export async function loadMatchRecords(): Promise<MatchRecords> {
  const raw = await readReviseMeta<unknown>("matchRecords");
  return sanitiseMatchRecords(raw);
}

export async function saveMatchRecords(records: MatchRecords): Promise<void> {
  await writeReviseMeta("matchRecords", records);
}
