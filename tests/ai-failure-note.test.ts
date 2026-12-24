import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { aiFailureNote, AI_FAILED_NOTE, AI_NOT_SWITCHED_ON_NOTE, AI_UNREACHABLE_NOTE } from "../src/domain/ai-failure";
import { AI_CONSENT_REQUIRED_MESSAGE } from "../src/domain/ai-consent";
import { PLUS_REQUIRED_MESSAGE, PLUS_UNAVAILABLE_MESSAGE } from "../src/domain/plus";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("AI failure notes", () => {
  it("never shows the server's deployment error to a student", () => {
    // 24 Dec 2026: the live /api/ai answers 503 with the deployer message
    // "AI authentication is not configured. Set Supabase auth before enabling
    // AI providers, billing or the error classifier (unset CLASSIFIER_ENABLED
    // to turn it off)." and the client passed body.error straight through to
    // the photo-to-text status line and every SourceBadge tooltip.
    const deployer = "AI authentication is not configured. Set Supabase auth before enabling AI providers, billing or the error classifier (unset CLASSIFIER_ENABLED to turn it off).";
    const note = aiFailureNote(503, deployer);
    expect(note).toBe(AI_NOT_SWITCHED_ON_NOTE);
    expect(note).not.toMatch(/Supabase|CLASSIFIER|environment|configured/i);
  });

  it("keeps the messages the route writes for students", () => {
    expect(aiFailureNote(402, PLUS_REQUIRED_MESSAGE)).toBe(PLUS_REQUIRED_MESSAGE);
    expect(aiFailureNote(503, PLUS_UNAVAILABLE_MESSAGE)).toBe(PLUS_UNAVAILABLE_MESSAGE);
    expect(aiFailureNote(403, AI_CONSENT_REQUIRED_MESSAGE)).toBe(AI_CONSENT_REQUIRED_MESSAGE);
    expect(aiFailureNote(401, "Sign in to use AI features.")).toBe("Sign in to use AI features.");
    expect(aiFailureNote(429, "Too many AI requests. The rest of the app keeps working — try again shortly.")).toContain("Too many AI requests");
  });

  it("falls back to a plain note for anything else", () => {
    expect(aiFailureNote(500, "The AI service failed unexpectedly.")).toBe("The AI service failed unexpectedly.");
    expect(aiFailureNote(500, "TypeError: cannot read properties of undefined")).toBe(AI_FAILED_NOTE);
    expect(aiFailureNote(400, "Invalid payload: foo bar")).toBe(AI_FAILED_NOTE);
    expect(aiFailureNote(502, undefined)).toBe(AI_FAILED_NOTE);
    expect(AI_UNREACHABLE_NOTE).toBe("Cloud AI could not be reached.");
  });

  it("the client routes every failed response through aiFailureNote and never passes body.error raw", () => {
    const client = read("src/ai/client.ts");
    expect(client).toContain("aiFailureNote(res.status, body.error)");
    expect(client).not.toContain("note: body.error");
    expect(client).toContain("note: AI_UNREACHABLE_NOTE");
    expect(client).not.toContain("error instanceof Error ? error.message : \"request failed\"");
    const input = read("src/components/AnswerInput.tsx");
    expect(input).toContain("Type your answer instead.");
  });
});
