import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const page = () => readFileSync(join(process.cwd(), "src/app/papers/page.tsx"), "utf8");

describe("saved paper source text", () => {
  it("keeps an accessible, lazily rendered disclosure on source-bearing papers only", () => {
    const source = page();

    expect(source).toContain("function PaperSourceDetails");
    expect(source).toContain("if (!paper.sourceText && !paper.markSchemeText) return null;");
    expect(source).toContain("aria-label={`View original text for ${paper.title}`}");
    expect(source).toContain("{open ? (");
    expect(source).toContain("<PaperSourceDetails paper={paper} />");
  });

  it("points recovery and comparison copy to the saved original", () => {
    const source = page();

    expect(source).toContain("The original is saved in Your papers under View original text");
    expect(source).toContain("open View original text in Your papers to compare them");
    expect(source).not.toContain("The paper is saved, so you can extract it later.");
  });

  it("explains recovery beside disabled actions on questionless papers", () => {
    const source = page();

    expect(source).toContain("{!paper.questionIds.length ? (");
    expect(source).toContain(
      "This paper has no questions, so the preparation, practice and exam actions are unavailable.",
    );
    expect(source).toContain(
      "Use View original text above to copy the original, then paste it into Upload a paper and retry.",
    );
    expect(source).toContain("Paste the paper text into Upload a paper and retry.");
  });
});
