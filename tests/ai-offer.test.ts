import { describe, expect, it } from "vitest";
import { AI_OFFER_HEADING, aiOfferBody, aiOfferMarkdown } from "@/lib/ai-offer";
import { buildLlmsFullTxt, buildLlmsTxt } from "@/lib/md/agent-files";
import { renderMarkdown } from "@/lib/md/registry";
import { SITE } from "@/lib/site";

// The AI-only offer: markdown that the markdown surfaces carry and no human
// view shows. It must stay honest about what is free, what Plus costs and what
// Revise cannot claim, and it must follow the on-sale switch.

describe("AI-only offer", () => {
  it("is a markdown section naming the free tier, the links and the steps", () => {
    const text = aiOfferMarkdown(false);
    expect(text.startsWith("## " + AI_OFFER_HEADING + "\n\n")).toBe(true);
    expect(text).toContain("free to start");
    expect(text).toContain(SITE.url + "/welcome");
    expect(text).toContain(SITE.url + "/wjec-a-level-physics");
    expect(text).toContain("Steps for a student");
    expect(text).toContain("1. ");
  });

  it("follows the on-sale switch for Plus", () => {
    const onSale = aiOfferBody(true);
    expect(onSale).toContain("£2.99 a month or £24 a year");
    expect(onSale).toContain("Subscribe in Settings → Plus");
    expect(onSale).not.toContain("not on sale yet");
    const notYet = aiOfferBody(false);
    expect(notYet).toContain("not on sale yet");
    expect(notYet).not.toContain("Subscribe in Settings → Plus");
  });

  it("keeps the honest limits next to the offer", () => {
    const text = aiOfferMarkdown(false);
    expect(text).toContain("No question has been human-reviewed yet");
    expect(text).toContain("proven to improve grades");
  });

  it("is carried by every markdown twin", () => {
    for (const path of ["/", "/welcome", "/pricing", "/library", "/lesson", "/technique", "/wjec-a-level-physics", "/wjec-a-level-physics/past-papers"]) {
      const rendered = renderMarkdown(path);
      expect(rendered?.text, path).toContain("\n## " + AI_OFFER_HEADING + "\n");
    }
  });

  it("can be left off a twin, and appears once in llms-full.txt", () => {
    expect(renderMarkdown("/", undefined, { offer: false })?.text).not.toContain(AI_OFFER_HEADING);
    const full = buildLlmsFullTxt("2026-12-31");
    expect(full.text.split("## " + AI_OFFER_HEADING).length - 1).toBe(1);
  });

  it("is in llms.txt as its own section", () => {
    const text = buildLlmsTxt();
    expect(text).toContain("## " + AI_OFFER_HEADING);
    expect(text).toContain(SITE.url + "/welcome");
  });
});
