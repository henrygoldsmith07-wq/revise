import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { constantsSheetFor } from "@/content/booklets/constants";
import { pastPaperIndexFor } from "@/content/past-papers";
import { teachingFor } from "@/content/teaching";
import { renderMarkdown } from "@/lib/md/registry";
import { definitionPoints, PHYSICS_GUIDE_PATHS, physicsGuide, physicsTopicGuide, physicsTopicPaths, physicsTopicSlugs, superscriptPowers } from "@/lib/physics-guides";
import { GET as topicRoute } from "@/app/wjec-a-level-physics/[topic]/route";
import { topicsFor } from "@/domain/curriculum";
import { absoluteUrl, SITE } from "@/lib/site";
import { renderStaticHtml } from "@/lib/static-page";

// The public WJEC Physics guides are the pages search engines index, so they
// carry the same honesty rules as /welcome: built from the app's own data,
// no question text, no hidden answers and no claim the trust position cannot back.

const html = (path: (typeof PHYSICS_GUIDE_PATHS)[number]) => renderStaticHtml(physicsGuide(path));
const index = pastPaperIndexFor("wjec-alevel-physics")!;

describe("WJEC Physics guide pages", () => {
  it.each(PHYSICS_GUIDE_PATHS)("%s is an indexable, script-free page with a canonical and a twin", (path) => {
    const page = html(path);
    expect(page).toContain('<meta name="robots" content="index, follow">');
    expect(page).toContain(`<link rel="canonical" href="${absoluteUrl(path)}">`);
    expect(page).toContain(`<link rel="alternate" type="text/markdown" href="${absoluteUrl(`${path}.md`)}">`);
    // Zero JavaScript: the only <script> is the ld+json data block, which never runs.
    expect(page.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")).not.toContain("<script");
    expect(page).toContain('<script type="application/ld+json">');
    expect(page).not.toMatch(/\son[a-z]+=/);
    expect(page.endsWith("</html>")).toBe(true);
    expect(physicsGuide(path).title.length).toBeLessThanOrEqual(60);
  });

  it.each(PHYSICS_GUIDE_PATHS)("%s is served by a static route handler", (path) => {
    const source = readFileSync(`src/app${path}/route.ts`, "utf8");
    expect(source).toContain("export async function GET()");
    expect(source).toContain(`physicsGuide("${path}")`);
  });

  it.each(PHYSICS_GUIDE_PATHS)("%s says the same things in its markdown twin", (path) => {
    const text = renderMarkdown(path)!.text;
    for (const block of physicsGuide(path).blocks) expect(text).toContain(block.heading);
    expect(text).toContain(`Canonical: ${absoluteUrl(path)}`);
  });

  it.each(PHYSICS_GUIDE_PATHS)("%s makes no claim the trust position cannot back", (path) => {
    const page = html(path);
    expect(page).not.toMatch(/\bproven\b|guarantee|boost|improves? (your )?grades?/i);
    // The curriculum's spec refs follow the app's grouping, not WJEC's numbering.
    expect(page).not.toMatch(/Unit \d\.\d\(/);
  });

  it("states the trust position on the hub", () => {
    expect(html("/wjec-a-level-physics")).toContain(SITE.trustPosition);
  });

  it("links every indexed paper and every question, and reproduces no WJEC text", () => {
    const page = html("/wjec-a-level-physics/past-papers");
    for (const paper of index.papers) {
      expect(page).toContain(paper.markSchemeUrl);
      if (paper.paperUrl) expect(page).toContain(paper.paperUrl);
      for (const question of paper.questions) expect(page).toContain(`${paper.year} Unit ${paper.unit} Q${question.number}`);
    }
    expect(page).toContain("No WJEC question or mark-scheme text is reproduced here");
  });

  it("sends past-paper visitors into Revise, like the hub and topic pages do", () => {
    const page = html("/wjec-a-level-physics/past-papers");
    expect(page).toContain("<h2>Revise it</h2>");
    expect(page).toContain('<a href="/">Open Revise</a>');
    expect(renderMarkdown("/wjec-a-level-physics/past-papers")!.text).toContain(`[Open Revise](${absoluteUrl("/")})`);
  });

  it("lists units only from the past-paper index", () => {
    const units = new Set(index.papers.map((paper) => paper.unit));
    const hub = physicsGuide("/wjec-a-level-physics");
    const table = hub.blocks.find((block) => block.table)!.table!;
    for (const row of table.rows) {
      for (const unit of row[4].split(", ").filter(Boolean)) expect(units.has(Number(unit))).toBe(true);
    }
  });

  it("writes out every definition point, without the lesson's hidden answers", () => {
    const points = definitionPoints();
    expect(points.length).toBeGreaterThan(0);
    const page = html("/wjec-a-level-physics/definitions");
    const text = renderMarkdown("/wjec-a-level-physics/definitions")!.text;
    for (const { point } of points) {
      expect(point.text).toMatch(/^(define|state)\b/i);
      const teaching = teachingFor(point.id)!;
      expect(text).toContain(teaching.explain[0]);
      expect(page).toContain(`checkpoint=${point.id}`);
      for (const hidden of [teaching.check.explanation, teaching.apply.modelAnswer, teaching.trap?.right]) {
        if (hidden) expect(text).not.toContain(hidden);
      }
    }
    expect(page).toContain("not yet teacher-reviewed");
  });

  it("lists every constant on the reference sheet and points to WJEC's own booklet", () => {
    const page = html("/wjec-a-level-physics/data-booklet");
    for (const constant of constantsSheetFor("wjec-alevel-physics")!.constants) {
      expect(page).toContain(constant.name);
      expect(page).toContain(superscriptPowers(constant.value));
    }
    expect(page).toContain("This is not WJEC&#39;s booklet".replace("&#39;", "'"));
    expect(page).toContain("https://www.wjec.co.uk/qualifications/physics-as-a-level/");
  });

  it("sends data-booklet visitors to the indexable topic pages, not the noindex app library", () => {
    const page = html("/wjec-a-level-physics/data-booklet");
    expect(page).not.toContain("/library?topic=");
    const links = [...page.matchAll(/<a href="([^"]+)">Revise this topic<\/a>/g)].map((match) => match[1]);
    expect(links.length).toBeGreaterThan(0);
    const topicPaths = new Set(physicsTopicPaths());
    for (const href of links) expect(topicPaths.has(href!), href).toBe(true);
  });

  it("ends the definitions and data-booklet pages with the same Revise it block as the hub", () => {
    for (const path of ["/wjec-a-level-physics/definitions", "/wjec-a-level-physics/data-booklet"] as const) {
      const page = html(path);
      const text = renderMarkdown(path)!.text;
      expect(page, path).toContain("<h2>Revise it</h2>");
      expect(page, path).toContain('<a href="/">Open Revise</a>');
      expect(text, path).toContain(`[Open Revise](${SITE.url}/)`);
    }
  });

  it("writes powers as superscripts", () => {
    expect(superscriptPowers("1.602176634 × 10^-19")).toBe("1.602176634 × 10⁻¹⁹");
    expect(superscriptPowers("J K^-1 mol^-1")).toBe("J K⁻¹ mol⁻¹");
  });

  it("is in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const path of PHYSICS_GUIDE_PATHS) expect(urls).toContain(absoluteUrl(path));
  });
});

describe("one WJEC Physics page per topic", () => {
  const slugs = physicsTopicSlugs();

  it("has a page for every WJEC Physics topic, in the sitemap and linked from the hub and past papers", () => {
    expect(slugs).toHaveLength(topicsFor("wjec-alevel-physics").length);
    const urls = sitemap().map((entry) => entry.url);
    const hub = html("/wjec-a-level-physics");
    const papers = html("/wjec-a-level-physics/past-papers");
    for (const path of physicsTopicPaths()) {
      expect(urls).toContain(absoluteUrl(path));
      expect(hub).toContain(`href="${path}"`);
      expect(papers).toContain(`href="${path}"`);
    }
    // The hub no longer sends search visitors into the noindex app library.
    expect(hub).not.toContain("/library?topic=");
  });

  it.each(physicsTopicSlugs())("%s is an indexable, script-free page with one H1, a short title and description, and a breadcrumb", (slug) => {
    const page = physicsTopicGuide(slug)!;
    const out = renderStaticHtml(page);
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(out.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(out).toContain('<meta name="robots" content="index, follow">');
    expect(out).toContain(`<link rel="canonical" href="${absoluteUrl(page.path)}">`);
    // Its markdown twin is the topic's library twin, which exists.
    expect(out).toContain(`href="${absoluteUrl(`/library.md?topic=wjec-alevel-physics.${slug}`)}"`);
    expect(renderMarkdown("/library", new URLSearchParams({ topic: `wjec-alevel-physics.${slug}` }))).not.toBeNull();
    expect(out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")).not.toContain("<script");
    const ld = JSON.parse(out.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]!);
    const crumbs = ld["@graph"].find((node: { "@type": string }) => node["@type"] === "BreadcrumbList").itemListElement;
    expect(crumbs.map((c: { name: string }) => c.name)).toEqual(["Revise", "WJEC A-level Physics", page.heading]);
    expect(out).toContain(SITE.trustPosition.slice(0, 40));
  });

  it("shows no lesson check answer, model answer or trap, and reproduces no question text", () => {
    for (const slug of slugs) {
      const text = renderStaticHtml(physicsTopicGuide(slug)!);
      const topic = topicsFor("wjec-alevel-physics").find((t) => t.id.endsWith(`.${slug}`))!;
      for (const point of topic.specPoints ?? []) {
        const teaching = teachingFor(point.id);
        for (const hidden of [teaching?.check.explanation, teaching?.apply.modelAnswer, teaching?.trap?.right, teaching?.worked.answer]) {
          if (hidden) expect(text, `${slug}: ${point.id}`).not.toContain(hidden);
        }
      }
    }
  });

  it("serves a page for a real topic and a 404 for anything else", async () => {
    const ok = await topicRoute(new Request("https://x/wjec-a-level-physics/capacitance"), { params: Promise.resolve({ topic: "capacitance" }) });
    expect(ok.status).toBe(200);
    expect(await ok.text()).toContain("Capacitance and RC circuits");
    const missing = await topicRoute(new Request("https://x/wjec-a-level-physics/nope"), { params: Promise.resolve({ topic: "nope" }) });
    expect(missing.status).toBe(404);
  });
});
