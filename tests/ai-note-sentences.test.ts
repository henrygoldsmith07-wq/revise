import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { AI_OFFLINE_NOTE } from "@/domain/ai-failure";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

// 25 Dec 2026: the AI client still returned the raw tokens "offline" and
// "timeout" as notes, and the server's fallbackNote returned lowercase
// fragments — so a student saw "offline Type your answer instead." in the
// answer box and "Extraction needs an AI provider — offline." on /papers.
describe("every AI failure note is a sentence a student can read", () => {
  it("every note constant in ai-failure.ts is a full sentence ending in a full stop", () => {
    const source = read("src/domain/ai-failure.ts");
    const notes = [...source.matchAll(/export const (AI_[A-Z_]+_NOTE) = "([^"]+)";/g)];
    expect(notes.length).toBeGreaterThanOrEqual(7);
    for (const [, name, value] of notes) {
      expect(value.endsWith("."), name).toBe(true);
      expect(value[0], name).toBe(value[0].toUpperCase());
    }
  });

  it("the client uses sentence notes instead of the raw offline and timeout tokens", () => {
    const client = read("src/ai/client.ts");
    expect(client).toContain("note: AI_OFFLINE_NOTE");
    expect(client).toContain("note: AI_TIMEOUT_NOTE");
    expect(client).toContain("note: AI_UNREADABLE_NOTE");
    expect(client).not.toContain('note: "offline"');
    expect(client).not.toContain('note: "timeout"');
    expect(client).not.toContain("structured output contract");
  });

  it("the server's fallbackNote returns the same sentence notes", () => {
    const tasks = read("src/ai/tasks.ts");
    expect(tasks).toContain("return AI_UNREADABLE_NOTE;");
    expect(tasks).toContain("return AI_NO_REPLY_NOTE;");
    expect(tasks).not.toContain("the AI provider did not respond");
    expect(tasks).not.toContain("the AI reply did not match its required format");
  });

  it("SourceBadge still labels an offline fallback without pulling the AI note module into the bundle", () => {
    const ui = read("src/components/ui.tsx");
    const literal = ui.match(/const OFFLINE_NOTE = "([^"]+)";/)?.[1];
    expect(literal).toBe(AI_OFFLINE_NOTE);
    expect(ui).toContain('note === OFFLINE_NOTE ? "Offline — from your device"');
    expect(ui).not.toContain('note === "offline"');
    expect(ui).not.toContain("@/domain/ai-failure");
  });

  it("the papers page appends its hint after the note instead of naming an AI provider", () => {
    const papers = read("src/app/papers/page.tsx").replace(/\s+/g, " ");
    expect(papers).toContain("`${result.note} The original is saved in Your papers under View original text, so you can copy it and retry.`");
    expect(papers).not.toContain("Extraction needs an AI provider");
  });

  it("AnswerInput still appends its type-it hint after the note", () => {
    const input = read("src/components/AnswerInput.tsx");
    expect(input).toContain("`${result.note} Type your answer instead.`");
  });
});
