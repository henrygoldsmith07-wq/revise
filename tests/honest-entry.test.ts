import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const layout = read("src/app/layout.tsx");
const welcome = read("src/app/welcome/route.ts");
// The words on /welcome and the site-wide descriptions live in data modules
// shared with the markdown twins and /llms.txt; the claims are asserted there.
const welcomeWords = read("src/lib/welcome.ts");
const site = read("src/lib/site.ts");
const sw = read("public/sw.js");

// The honest entry point: what a browser without JavaScript, or a crawler, or a
// parent deciding whether to install this, actually gets. These are the claims
// the outside world sees, so they are asserted rather than assumed.

describe("no-JS entry point", () => {
  it("explains itself without JavaScript, outside the client-only boundary", () => {
    // AccountBoundary resolves its profile in a client effect, so anything inside
    // it never renders on the server. A <noscript> placed there can never be seen.
    const noscript = layout.indexOf("<noscript>");
    expect(noscript).toBeGreaterThan(-1);
    expect(noscript).toBeLessThan(layout.indexOf("<PwaInstallProvider>"));
    // The student shell (AccountBoundary) now sits inside RouteShell.
    expect(noscript).toBeLessThan(layout.indexOf("<RouteShell>"));
    // It says why the app cannot start, instead of showing a dead shell.
    expect(layout).toContain("needs JavaScript");
    expect(layout).toMatch(/href="\/welcome"/);
  });

  it("serves /welcome as a static page with no scripts and no per-user data", () => {
    expect(welcome).toContain("export async function GET()");
    expect(welcome).toContain("text/html; charset=utf-8");
    // A route handler is served outside the app layout, so none of the client
    // providers apply. It must therefore ship no script at all.
    // Zero JavaScript: the only <script> is the ld+json data block, which never runs.
    expect(welcome.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")).not.toContain("<script");
    expect(welcome).toContain('<script type="application/ld+json">');
    expect(welcome).not.toMatch(/\son[a-z]+=/);
    expect(welcome).not.toContain("dangerouslySetInnerHTML");
  });

  it("states the current trust position rather than implying a finished product", () => {
    expect(welcome).toContain('from "@/lib/welcome"');
    expect(welcomeWords).toMatch(/No question has been through human review yet/);
    expect(welcomeWords).toMatch(/cannot yet prove|cannot certify/i);
    expect(welcomeWords).toMatch(/Practising works/i);
    // The four flagships are named, and the reference-tier position is honest.
    expect(welcomeWords).toContain("Mathematics, Biology, Chemistry and Physics");
    expect(welcomeWords).toMatch(/None of their questions have been signed off by two\s+independent human reviewers/);
  });

  it("gives /welcome the metadata a shared link needs", () => {
    for (const tag of [
      '<meta name="description"',
      '<link rel="canonical"',
      'property="og:title"',
      'property="og:description"',
      'property="og:url"',
      'name="twitter:card"',
    ]) {
      expect(welcome, tag).toContain(tag);
    }
    expect(welcome).toContain('lang="en-GB"');
  });

  it("keeps the static page inside the precached app shell", () => {
    // tests/perf.test.ts derives the expected route list from src/app, so a new
    // route that is not precached would fail the build gate instead.
    expect(sw).toContain('"/welcome"');
    // The offline shell must not change shape underneath existing users, so
    // the cache base is pinned; each deploy's build id (sw.js?v=…) completes
    // the cache name, so activating a new build deletes the old caches
    // (tests/sw-offline.test.ts runs that).
    expect(sw).toContain('const CACHE_BASE = "revise-v8"');
    expect(sw).toContain("const CACHE_VERSION = `${CACHE_BASE}-${BUILD_ID}`");
    expect(read("public/manifest.webmanifest")).toContain('"start_url": "/"');
    expect(read("public/manifest.webmanifest")).toContain('"scope": "/"');
  });
});

describe("metadata honesty", () => {
  it("describes the flagship scope rather than every registered board", () => {
    expect(layout).toContain("export const metadata: Metadata");
    expect(layout).toContain("description: SITE.description");
    expect(site).toMatch(/authored to their specification/);
    expect(site).toMatch(/everything else is labelled reference material/);
    expect(site).toMatch(/no question has been human-reviewed yet/i);
    expect(layout).toContain("openGraph:");
    expect(layout).toContain("twitter:");
    expect(layout).toContain('alternates: { canonical: "/" }');
  });

  it("keeps the PWA and accessibility fields that are pinned elsewhere", () => {
    expect(layout).toContain('lang="en-GB"');
    expect(layout).toContain('manifest: "/manifest.webmanifest"');
    expect(layout).toContain("THEME_BOOTSTRAP");
    expect(layout).toMatch(/viewportFit: "cover"/);
  });

  it("uses a deploy-time origin rather than a request header for canonicals", () => {
    // A Host-derived canonical can be pointed at a spoofed origin.
    expect(site).toContain("process.env.NEXT_PUBLIC_SITE_URL");
    expect(layout).toContain("metadataBase: new URL(SITE_URL)");
    // The layout reads request headers only for the CSP nonce (src/proxy.ts),
    // never the host, so canonicals cannot follow a spoofed Host header.
    const headerReads = [...layout.matchAll(/\(await headers\(\)\)\.get\(["']([^"']+)["']\)/g)].map((m) => m[1]);
    expect(headerReads).toEqual(["x-nonce"]);
    expect(layout).not.toMatch(/get\(["'](?:host|x-forwarded-host)["']\)/i);
    // The only other header it reads is the markdown twin's URL, which the
    // proxy derives from the request path and always overwrites or removes,
    // so a client cannot choose what the page links to.
    expect(layout).toContain("(await headers()).get(MARKDOWN_ALTERNATE_HEADER)");
    const proxy = read("src/proxy.ts");
    expect(proxy).toContain("requestHeaders.set(MARKDOWN_ALTERNATE_HEADER, alternate)");
    expect(proxy).toContain("requestHeaders.delete(MARKDOWN_ALTERNATE_HEADER)");
    expect(proxy).not.toMatch(/get\(["'](?:host|x-forwarded-host)["']\)/i);
  });
});

describe("the marketing site no longer overclaims", () => {
  const site = read("revise-site/index.html");

  it("drops the board-wide claim in favour of the flagship position", () => {
    expect(site).not.toContain("2,216 spec statements");
    expect(site).not.toContain("every spec statement across WJEC, AQA, Edexcel and OCR");
    expect(site).toContain("417");
    expect(site).toContain("WJEC A-level spec statements");
  });

  it("publishes the unreviewed position in the headline stats", () => {
    expect(site).toMatch(/0<\/b><span> questions human-reviewed/);
    expect(site).toMatch(/cannot yet certify|cannot yet prove/i);
  });

  it("shows a real question marked point by point, labelled as an example", () => {
    // Insane-depth pass (docs/design-2026-12-11-specific-not-generic.md):
    // the ledger diagrams the loop, but a visitor also sees the marking
    // itself on a real Revise question, without invented student work.
    expect(site).toContain("One question, marked point by point");
    expect(site).toContain("State the equation for gravitational potential energy");
    expect(site).toContain("not a student’s work");
    expect(site).not.toContain("FSRS brings it back");
  });

  it("states the price in the page body, not only in structured data", () => {
    expect(site).toContain("Free — £0");
    expect(site).toContain("£2.99 a month, or £24 a year (£2 a month)");
    expect(site).toContain("Is the marking just AI guessing?");
  });

  it("uses one tick mark, not three different logos", () => {
    for (const path of ["public/icon.svg", "public/logo.svg", "revise-site/icon.svg"]) {
      const svg = read(path);
      expect(svg, path).toContain("M150 260l80 80 132-170");
      expect(svg, path).not.toContain("Rv");
    }
    expect(site).toContain("M150 260l80 80 132-170");
  });

  it("keeps the static pages in the same family: serif voice, visible focus, skip link", () => {
    const staticPage = read("src/lib/static-page.ts");
    expect(staticPage).toContain("Georgia");
    expect(staticPage).toContain(":focus-visible");
    expect(staticPage).toContain("Skip to content");
    expect(staticPage).toContain("border-left: 4px solid var(--accent)");
    expect(staticPage).toContain('<link rel="icon" href="/icon.svg">');
    // /welcome has its own renderer; it must not drift back to the old look.
    const welcomeRoute = read("src/app/welcome/route.ts");
    expect(welcomeRoute).toContain("Georgia");
    expect(welcomeRoute).toContain("Skip to content");
    expect(welcomeRoute).toContain('<link rel="icon" href="/icon.svg">');
  });

  it("keeps the cold-read accessibility and brand-truth fixes (round 3)", () => {
    // Fresh-reviewer cold read, 12 Dec 2026: the page had no <main>, FAQ
    // summaries showed no open/closed state, guide links were ~21px targets,
    // the paid price was invisible in five seconds, and student-facing copy
    // carried "flagship"/"local-first"/"FSRS" jargon the pass had meant to cut.
    expect(site).toContain('<main id="main">');
    expect(site).not.toContain('<section class="hero" id="main">');
    expect(site).toContain('summary::after { content:"+"');
    expect(site).toContain("details[open] summary::after");
    expect(site).toContain("<summary><h3>Which boards?</h3></summary>");
    expect(site).toContain("ul.guides a {");
    expect(site).toContain("min-height:44px");
    expect(site).toContain("Plus is £2.99 a month for cloud AI marking only");
    expect(site).toContain("this needs a question two people have reviewed");
    expect(site).not.toMatch(/flagship|local-first|FSRS scheduling/i);
    expect(site).toContain('<meta property="og:site_name" content="Revise">');
    // The Revise wordmark opens Revise; the family link stays in nav + footer.
    expect(site).toContain('<a class="brand" href="https://www.revise.my.id/">');
    // Standalone list links on the static pages get a 44px target too.
    expect(read("src/lib/static-page.ts")).toContain("li > a:only-child");
    expect(read("src/app/welcome/route.ts")).toContain("li > a:only-child");
  });

  it("leads with the mark-scheme ledger, not the generic card grids", () => {
    // The specific-not-generic pass (docs/design-2026-12-11-specific-not-generic.md):
    // the signature proof row stays, the stat-card and feature-card grids do not return.
    expect(site).toContain("One lost mark, marked");
    expect(site).toContain("Cannot prove yet");
    expect(site).not.toContain('class="stat"');
    expect(site).not.toContain('class="card"');
    expect(site).not.toContain('class="product"');
  });
});