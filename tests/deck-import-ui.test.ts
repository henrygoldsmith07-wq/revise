import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

// Execute the production file handler in its real closure without rendering
// the settings page. Only the React state setters are stubbed.
const source = readFileSync("src/components/DeckIO.tsx", "utf8");
const handlerBody = source.match(
  /  async function onFileChange\(e: ChangeEvent<HTMLInputElement>\) \{([\s\S]*?)\r?\n  \}\r?\n\r?\n  async function commit/,
)?.[1];
if (!handlerBody) throw new Error("Deck import file handler not found");

function runHandler(file: { name: string; text: () => Promise<string> } | undefined, read: (text: string, name: string) => void) {
  const setReport = vi.fn();
  const setStatus = vi.fn();
  const setReadError = vi.fn();
  const input = { files: file ? [file] : [], value: file ? "C:\\deck.csv" : "" };
  const invoke = new Function("e", "read", "setReport", "setStatus", "setReadError", `
    return (async () => { ${handlerBody} })();
  `) as (e: unknown, read: (text: string, name: string) => void, setReport: (v: unknown) => void, setStatus: (v: unknown) => void, setReadError: (v: unknown) => void) => Promise<void>;
  return {
    run: () => invoke({ currentTarget: input }, read, setReport, setStatus, setReadError),
    input,
    setReport,
    setStatus,
    setReadError,
  };
}

describe("deck import file handling", () => {
  it("reports an unreadable file instead of failing silently, and clears the picker so it can be retried", async () => {
    const read = vi.fn();
    const h = runHandler({ name: "deck.csv", text: () => Promise.reject(new Error("storage gone")) }, read);
    await expect(h.run()).resolves.toBeUndefined();
    expect(h.setReadError).toHaveBeenCalledWith(expect.stringContaining("could not be read"));
    expect(h.setReport).toHaveBeenCalledWith(null);
    expect(h.setStatus).toHaveBeenCalledWith(null);
    expect(h.input.value).toBe("");
    expect(read).not.toHaveBeenCalled();
  });

  it("still reads a valid file and clears the picker", async () => {
    const read = vi.fn();
    const h = runHandler({ name: "deck.csv", text: () => Promise.resolve("front,back") }, read);
    await h.run();
    expect(read).toHaveBeenCalledWith("front,back", "deck.csv");
    expect(h.setReadError).not.toHaveBeenCalled();
    expect(h.input.value).toBe("");
  });

  it("tolerates an empty selection", async () => {
    const read = vi.fn();
    const h = runHandler(undefined, read);
    await h.run();
    expect(read).not.toHaveBeenCalled();
    expect(h.setReadError).not.toHaveBeenCalled();
  });
});
