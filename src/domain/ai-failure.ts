// What a student reads when /api/ai refuses or fails. The route's own error
// text is written for the deployer (a 503 that names Supabase settings or an
// env var), so only the messages written for students pass through; anything
// else becomes a plain note that says what happened to the answer.
//
// Every note is a full sentence ending in a full stop: callers put their own
// sentence straight after it (AnswerInput: "... Type your answer instead.",
// /papers: "... The original is saved in Your papers ...").

import { AI_CONSENT_REQUIRED_MESSAGE } from "./ai-consent";
import { PLUS_REQUIRED_MESSAGE, PLUS_UNAVAILABLE_MESSAGE } from "./plus";

export const AI_NOT_SWITCHED_ON_NOTE = "Cloud AI is not switched on yet.";
export const AI_FAILED_NOTE = "Cloud AI could not answer.";
export const AI_UNREACHABLE_NOTE = "Cloud AI could not be reached.";
export const AI_OFFLINE_NOTE = "You appear to be offline, so cloud AI could not be reached.";
export const AI_TIMEOUT_NOTE = "Cloud AI took too long to answer.";
export const AI_UNREADABLE_NOTE = "Cloud AI's reply could not be read.";
export const AI_NO_REPLY_NOTE = "Cloud AI did not respond.";

// Every /api/ai error written for the student rather than the deployer.
const STUDENT_MESSAGES = new Set([
  AI_CONSENT_REQUIRED_MESSAGE,
  PLUS_REQUIRED_MESSAGE,
  PLUS_UNAVAILABLE_MESSAGE,
  "Sign in to use AI features.",
  "AI rate limiting is unavailable right now. The rest of the app keeps working — try again shortly.",
  "Daily AI allowance used up. The rest of the app keeps working — try again tomorrow.",
  "Too many AI requests. The rest of the app keeps working — try again shortly.",
  "The AI service failed unexpectedly.",
]);

/** The note for a failed /api/ai response: a known student message, else a plain fallback. */
export function aiFailureNote(status: number, error: string | undefined): string {
  if (error && STUDENT_MESSAGES.has(error)) return error;
  return status === 503 ? AI_NOT_SWITCHED_ON_NOTE : AI_FAILED_NOTE;
}
