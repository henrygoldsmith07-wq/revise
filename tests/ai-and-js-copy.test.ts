import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const flat = (path: string) => read(path).replace(/\s+/g, " ");

// 26 Dec 2026: Settings → AI said answers "are sent to the AI service this app
// is set up with" even on a deployment with no provider configured, and
// /welcome told a visitor with JavaScript already on to "Turn JavaScript on".
describe("cloud AI and JavaScript copy matches the deployment", () => {
  it("Settings → AI only promises sending when cloud AI is available", () => {
    const settings = flat("src/app/settings/page.tsx");
    expect(settings).toContain("When on and cloud AI is available, the question, the mark scheme and your answer (or notes, or a photo of your work) are sent to the cloud AI service");
    expect(settings).not.toContain("AI service this app is set up with");
  });

  it("/welcome asks for JavaScript without telling an enabled browser to turn it on", () => {
    const welcome = read("src/lib/welcome.ts");
    expect(welcome).toContain("Open [the app](/) with JavaScript on, or add your exam dates in Settings at any point");
    expect(welcome).not.toContain("Turn JavaScript on and open [the app](/)");
  });
});
