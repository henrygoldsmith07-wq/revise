import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const flat = (path: string) => read(path).replace(/\s+/g, " ");

// 24 Dec 2026: the offline AI fallbacks and Settings → AI still talked to the
// deployer ("No AI provider configured", "Add a provider key in settings",
// "configured on the server") on a deployment where a student cannot do any of
// that. The paid tier is cloud AI, so a student reading those lines sees a
// broken product.
describe("AI copy talks to the student, not the deployer", () => {
  it("the offline explain fallback says cloud AI is not switched on, not to add a provider key", () => {
    const fallback = flat("src/ai/fallback.ts");
    expect(fallback).toContain(
      "Cloud AI is not switched on yet, and this topic is not in the local curriculum, so there is nothing to explain offline. Pick a topic from the library.",
    );
    expect(fallback).toContain("Cloud AI is not available right now, so here is the spec content for **${topic.title}**");
    expect(fallback).not.toContain("Add a provider key");
    expect(fallback).not.toContain("No AI provider is configured");
    expect(fallback).not.toContain("No AI provider is available");
  });

  it("the OCR fallback note says cloud AI is not switched on yet", () => {
    const tasks = flat("src/ai/tasks.ts");
    expect(tasks).toContain('note: "Cloud AI is not switched on yet.",');
    expect(tasks).not.toContain("No AI provider configured");
  });

  it("the practice page says cloud AI is not available instead of naming a provider", () => {
    const practice = flat("src/app/practice/page.tsx");
    expect(practice).toContain("Cloud AI is not available right now, so this is showing questions from the authored bank instead.");
    expect(practice).not.toContain("No AI provider available");
  });

  it("Settings → AI labels the provider state in student words", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain("Cloud AI available · {ai.name}");
    expect(settings).toContain("Cloud AI not switched on");
    expect(settings).toContain("Cloud AI is not switched on yet, so everything below still runs on this device.");
    expect(settings).toContain("When cloud AI is unreachable, a small language model running in this browser (WebGPU) can");
    expect(settings).not.toContain("No provider configured");
    expect(settings).not.toContain("No AI provider is configured on the server");
    expect(settings).not.toContain("When the AI provider is unreachable");
  });

  it("Settings → Data says sync is not switched on yet, not that it is not configured", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain("Sync is not switched on yet, so this device holds the only copy — export before erasing.");
    expect(settings).not.toContain("Sync is not configured");
  });
});
