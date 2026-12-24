import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SITE } from "../src/lib/site";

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

  it("gives /welcome a visible way into the app", () => {
    // The priority-1 sitemap page had no call to action: its only link to the
    // app was inline in the last section's paragraph.
    expect(welcome).toContain('<a class="cta" href="/">Open Revise</a>');
    expect(welcome).toContain("Free, no account needed");
    expect(welcome).toContain("a.cta {");
    expect(welcome).toContain("a.cta:hover");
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

  it("keeps the install description identical to the canonical short description", () => {
    const manifest = JSON.parse(read("public/manifest.webmanifest"));
    expect(manifest.description).toBe(SITE.shortDescription);
  });

  it("ships real sized PNG install icons and precaches every referenced brand asset", () => {
    const manifest = JSON.parse(read("public/manifest.webmanifest"));
    const expected = [
      { src: "/icon-192.png", size: 192, purpose: "any" },
      { src: "/icon-512.png", size: 512, purpose: "any" },
      { src: "/icon-maskable-512.png", size: 512, purpose: "maskable" },
      { src: "/apple-touch-icon.png", size: 180, purpose: "apple" },
    ];
    for (const icon of expected) {
      const png = readFileSync(resolve(process.cwd(), "public", icon.src.slice(1)));
      expect(png.subarray(1, 4).toString("ascii"), icon.src).toBe("PNG");
      expect(png.readUInt32BE(16), `${icon.src} width`).toBe(icon.size);
      expect(png.readUInt32BE(20), `${icon.src} height`).toBe(icon.size);
      expect(sw).toContain(`"${icon.src}"`);
      if (icon.purpose === "apple") continue;
      expect(manifest.icons).toContainEqual({
        src: icon.src,
        sizes: `${icon.size}x${icon.size}`,
        type: "image/png",
        purpose: icon.purpose,
      });
    }
    expect(layout).toContain('apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]');
    // The JSON-LD logo and the not-found/splash screens still reference this.
    expect(sw).toContain('"/logo.svg"');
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
    expect(staticPage).toContain(".honest { background: rgba(127, 127, 127, .08); border-radius: 8px;");
    expect(staticPage).not.toContain("border-left: 4px solid var(--accent)");
    expect(staticPage).toContain('<link rel="icon" href="/icon.svg">');
    // /welcome has its own renderer; it must not drift back to the old look.
    const welcomeRoute = read("src/app/welcome/route.ts");
    expect(welcomeRoute).toContain("Georgia");
    expect(welcomeRoute).toContain("Skip to content");
    expect(welcomeRoute).not.toContain("border-left: 4px solid var(--accent)");
    expect(welcomeRoute).toContain('<link rel="icon" href="/icon.svg">');
  });

  it("keeps the cold-read accessibility and brand-truth fixes (round 3)", () => {
    // Fresh-reviewer cold read, 12 Dec 2026: the page had no <main>, FAQ
    // summaries showed no open/closed state, guide links were ~21px targets,
    // the paid price was invisible in five seconds, and student-facing copy
    // carried "flagship"/"local-first"/"FSRS" jargon the pass had meant to cut.
    expect(site).toContain('<main id="main" tabindex="-1">');
    expect(site).not.toContain('<section class="hero" id="main">');
    expect(site).toContain('summary::after { content:"+"');
    expect(site).toContain("details[open] summary::after");
    expect(site).toContain("<summary><h3>Which boards?</h3></summary>");
    expect(site).toContain("ul.guides a {");
    expect(site).toContain("min-height:44px");
    expect(site).toContain("Plus is £2.99 a month and adds cloud AI marking");
    expect(site).toContain("proving you improved needs a question two people have reviewed");
    expect(site).not.toMatch(/flagship|local-first|FSRS scheduling/i);
    expect(site).toContain('<meta property="og:site_name" content="Revise">');
    // The Revise wordmark opens Revise; the family link stays in nav + footer.
    expect(site).toContain('<a class="brand" href="https://www.revise.my.id/">');
    // Standalone list links on the static pages get a 44px target too.
    expect(read("src/lib/static-page.ts")).toContain("li > a:only-child");
    expect(read("src/app/welcome/route.ts")).toContain("li > a:only-child");
  });

  it("keeps the round 4 cold-read fixes: board in the headline, subjects named, no dead family host", () => {
    // Fresh blind cold read, 12 Dec 2026 (docs/design-2026-12-11-specific-not-generic.md,
    // round 4): the headline carried no board or subject, the four subjects were
    // named only in the FAQ, "cloud AI marking only" contradicted what Plus
    // unlocks in src/domain/plus.ts (tutor and photo-to-text included), the
    // header and footer linked to a Vercel deployment that answers 404, and a
    // phone first screen showed two identical bright Open Revise buttons.
    expect(site).toContain("<h1>Start with the WJEC mark you are losing.</h1>");
    expect(site).toContain("Mathematics, Biology, Chemistry and Physics, authored to their specifications");
    expect(site).toContain("find the exact point in the specification (the exam board’s syllabus) you dropped");
    expect(site).not.toContain("cloud AI marking only");
    expect(site).not.toContain("Plus only for cloud AI");
    expect(site).not.toContain("le-studio-site-henrygoldsmith07");
    expect(site).toContain("header nav a.cta { display:none; }");
    // A shared link previews the ledger, not just the tick icon.
    expect(site).toContain('og:image" content="https://revise-site-henrygoldsmith07-9188s-projects.vercel.app/og.png"');
    expect(site).toContain('og:image:width" content="1200"');
    expect(site).not.toContain("header nav a:first-child");
    // The guides are their own section now, with their Physics-only scope stated
    // where a Biology student will see it, not nested under the honesty heading.
    expect(site).toContain('<section class="body" id="guides">');
    expect(site).toContain("These guides are Physics-only at the moment");
    expect(site).not.toContain("The statistics stay behind that disclosure");
    // /welcome describes the four-subject product, not Physics first, and drops
    // the FSRS acronym, the `/settings` code formatting and the unverified
    // claim about other exam-award software.
    expect(welcomeWords).not.toContain("Physics first");
    expect(welcomeWords).not.toContain("FSRS");
    expect(welcomeWords).not.toContain("exam-award software");
    expect(welcomeWords).toContain("add your exam dates in Settings at any point");
    // Every skip link lands on a focusable main, on all three static surfaces.
    expect(read("src/lib/static-page.ts")).toContain('<main id="main" tabindex="-1">');
    expect(read("src/app/welcome/route.ts")).toContain('<main id="main" tabindex="-1">');
  });

  it("keeps the round 5 cold-read fixes: honest coverage depth, glossed terms, a closing action", () => {
    // Fresh blind cold read, 12 Dec 2026 (docs/design-2026-12-11-specific-not-generic.md,
    // round 5): the page promised four subjects and proved one, never reconciled
    // "marked like an examiner" with zero human review in the hero's neighbours,
    // hid the yearly price, left Free's permanence and session effort unstated,
    // used "spec point"/"offline marker" unglossed, ended with no action, and
    // squeezed the ledger to a ~106px note column at 320px. Claims were checked
    // against src/domain/plus.ts, the authoring-backlog report (417 statements:
    // Maths 87, Biology 114, Chemistry 108, Physics 108; most below the core bar)
    // and src/domain/curriculum/honesty.ts (AQA's four follow AQA's own sections)
    // before anything changed.
    expect(site).toContain("Mathematics 87, Biology 114, Chemistry 108 and Physics 108");
    expect(site).toContain("most statements still need more questions before they meet the core bar");
    expect(site).toContain("AQA’s four A-level subjects follow AQA’s own specification sections");
    expect(site).not.toContain("Other boards reuse that outline for navigation");
    expect(site).toContain("no guides like these yet for Mathematics, Biology or Chemistry");
    expect(site).toContain("software on your device, not a human examiner");
    expect(site).toContain("Free is not a trial");
    expect(site).toContain("No account needed to start");
    expect(site).toContain("(£24 a year)");
    expect(site).toContain("cards made from your own notes");
    expect(site).toContain("sizes the plan to that answer");
    expect(site).toContain('class="closing"');
    expect(site).toContain("the first step takes no account and no payment");
    expect(site).toContain('href="https://www.revise.my.id/welcome"');
    expect(site).toContain(">Source code</a>");
    expect(site).toContain('name="twitter:card" content="summary_large_image"');
    expect(site).toContain("@media (max-width:420px)");
    expect(site).toContain(".lrow .note { flex:1 1 100%; order:4; }");
  });

  it("keeps the round 6 fixes: no undefined evidence-based claim, honest device promise, plain coverage words", () => {
    // Fresh blind cold read across landing + /welcome + /pricing, 13 Dec 2026
    // (docs/design-2026-12-11-specific-not-generic.md, round 6): "evidence-based"
    // was never defined next to "cannot prove improvement"; the welcome device
    // promise ("Nothing is sent anywhere unless you switch sync on") ignored
    // cloud AI; the FAQ said "approvable questions", which is not parent
    // English; and the pricing title/description claimed Plus for sale even in
    // the not-on-sale deployment variant (pricing tests pin that side).
    expect(welcomeWords).not.toContain("evidence-based");
    expect(welcomeWords).toContain("built on spaced repetition and mark-scheme marking");
    expect(welcomeWords).toContain("Marks your answers point by point against the mark scheme");
    expect(welcomeWords).toContain("or switch cloud AI on in Settings");
    expect(welcomeWords).toContain("it stays off until you turn it on");
    expect(site).not.toContain("four approvable questions");
    expect(site).toContain("four questions that pass the review checks");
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

describe("settings account copy", () => {
  it("tells a student accounts are not switched on instead of naming server variables", () => {
    // 24 Dec 2026: Settings → Account told a student "No backend is configured…
    // Set the Supabase environment variables to turn on accounts and sync" —
    // deployer instructions on a student screen, while /pricing already said
    // "Accounts and sync are not switched on yet".
    const settings = read("src/app/settings/page.tsx");
    expect(settings).not.toContain("Set the Supabase environment variables");
    expect(settings).not.toContain("No backend is configured");
    expect(settings).toContain("Accounts and sync are not switched on yet, so your revision stays on this device.");
    expect(settings).toContain("nothing syncs to another device");
    expect(settings).toContain("This device only");
  });
});