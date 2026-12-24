// The HTML and markdown for a public, zero-JavaScript content page.
//
// A page is data (a title, a lead and blocks); this module renders it two ways
// so the HTML a search engine indexes and the markdown twin an agent reads say
// exactly the same thing. Route handlers serve the HTML outside the app shell,
// like /welcome: no providers, no client boundaries, nothing per-user.
//
// Inline markup is the /welcome subset: **bold**, `code` and [text](/path or URL).

import { mdTable } from "@/lib/md/format";
import { absoluteUrl, jsonLdScript, SITE, siteJsonLd } from "@/lib/site";
import { inlineHtml, inlineMarkdown } from "@/lib/welcome";

export interface StaticTable {
  head: string[];
  rows: string[][];
  /** Column indexes holding numbers, right-aligned in HTML. */
  numeric?: number[];
}

export interface StaticBlock {
  heading: string;
  /** An h3 under the previous h2, rather than a new h2. */
  sub?: boolean;
  paragraphs?: string[];
  /** Rendered as a bulleted list. */
  items?: string[];
  table?: StaticTable;
  /** Set off as an honest statement. */
  honest?: boolean;
}

export interface StaticPage {
  path: string;
  /** The <title>: under ~60 characters. */
  title: string;
  heading: string;
  /** The meta description: one or two sentences. */
  description: string;
  lead: string;
  blocks: StaticBlock[];
  related: { label: string; path: string }[];
  /** The page above this one, shown in the breadcrumb between Revise and the page. */
  parent?: { label: string; path: string };
  /** Its markdown twin when that is not `<path>.md` (a topic page's is its library twin). */
  markdownTwin?: string;
}

const STYLE = `
  :root { color-scheme: light dark; --accent: #2a62d2; --ink: #131316; --ink2: #4d4d55; --bg: #f4f4f6; }
  @media (prefers-color-scheme: dark) { :root { --accent: #6fa0ff; --ink: #f4f4f5; --ink2: #b2b2ba; --bg: #0b0b0d; } }
  body { margin: 0; font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; }
  main { max-width: 46rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  nav.crumbs { font-size: .875rem; color: var(--ink2); }
  nav.crumbs a, li > a:only-child { display: inline-flex; align-items: center; min-height: 44px; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-size: 1.75rem; line-height: 1.2; letter-spacing: -.015em; margin: 1rem 0 .5rem; text-wrap: balance; }
  h2 { font-size: 1.25rem; margin: 2.5rem 0 .5rem; }
  h3 { font-size: 1.0625rem; margin: 1.75rem 0 .25rem; }
  p, li { margin: .5rem 0; }
  .lead { font-size: 1.0625rem; color: var(--ink2); }
  .honest { border: 1px solid rgba(127, 127, 127, .35); border-radius: 8px; padding: .75rem 1rem; margin: 1.5rem 0; }
  ul { padding-left: 1.25rem; }
  a { color: inherit; text-underline-offset: 3px; }
  a:hover { color: var(--accent); }
  a:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
  @media (max-width: 639px) {
    a:not(p a):not(.skip) { display: inline-flex; align-items: center; min-width: 44px; min-height: 44px; }
  }
  .skip { position: absolute; left: -9999px; }
  .skip:focus { position: fixed; left: 12px; top: 12px; z-index: 100; padding: 12px 16px; background: var(--ink); color: var(--bg); border-radius: 8px; font-weight: 700; font-size: 14px; text-decoration: none; }
  .table { overflow-x: auto; margin: .75rem 0; }
  table { border-collapse: collapse; width: 100%; font-size: .9375rem; }
  th, td { text-align: left; padding: .4rem .75rem .4rem 0; border-bottom: 1px solid rgba(127, 127, 127, .3); vertical-align: top; }
  th { font-weight: 600; }
  .n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  footer { margin-top: 3rem; font-size: .875rem; color: var(--ink2); }
  code { font-size: .9em; }
`;

function escapeAttribute(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function tableHtml(table: StaticTable): string {
  const cls = (index: number) => (table.numeric?.includes(index) ? ' class="n"' : "");
  const head = table.head.map((cell, index) => `<th${cls(index)}>${inlineHtml(cell)}</th>`).join("");
  const rows = table.rows
    .map((row) => `      <tr>${row.map((cell, index) => `<td${cls(index)}>${inlineHtml(cell)}</td>`).join("")}</tr>`)
    .join("\n");
  return `  <div class="table"><table>\n    <thead><tr>${head}</tr></thead>\n    <tbody>\n${rows}\n    </tbody>\n  </table></div>`;
}

function blockHtml(block: StaticBlock): string {
  const parts = [`  <${block.sub ? "h3" : "h2"}>${inlineHtml(block.heading)}</${block.sub ? "h3" : "h2"}>`];
  const paragraphs = (block.paragraphs ?? []).map((text) => `<p>${inlineHtml(text)}</p>`);
  if (paragraphs.length) parts.push(block.honest ? `  <div class="honest">\n    ${paragraphs.join("\n    ")}\n  </div>` : `  ${paragraphs.join("\n  ")}`);
  if (block.items?.length) parts.push(`  <ul>\n${block.items.map((item) => `    <li>${inlineHtml(item)}</li>`).join("\n")}\n  </ul>`);
  if (block.table) parts.push(tableHtml(block.table));
  return parts.join("\n");
}

/** The site, its publisher and one page of it, for a page's ld+json block. */
export function webPageJsonLd(page: { path: string; title: string; description: string }, breadcrumbId?: string): Record<string, unknown> {
  const site = siteJsonLd();
  const url = absoluteUrl(page.path);
  return {
    ...site,
    "@graph": [
      ...(site["@graph"] as unknown[]),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: SITE.locale,
        isPartOf: { "@id": `${SITE.url}/#website` },
        publisher: { "@id": `${SITE.url}/#organization` },
        ...(breadcrumbId ? { breadcrumb: { "@id": breadcrumbId } } : {}),
      },
    ],
  };
}

/** The breadcrumb trail: Revise, the parent page if any, then this page. */
function crumbs(page: StaticPage): { label: string; path: string }[] {
  return [{ label: SITE.name, path: "/welcome" }, ...(page.parent ? [page.parent] : []), { label: page.heading, path: page.path }];
}

/**
 * Structured data that describes only what the page shows: the site and its
 * publisher, the page itself, and the breadcrumb printed above the heading.
 * No author (none is named on the page), no FAQ or review markup, no dates
 * the page does not state.
 */
export function staticPageJsonLd(page: StaticPage): Record<string, unknown> {
  const url = absoluteUrl(page.path);
  const base = webPageJsonLd(page, `${url}#breadcrumb`);
  return {
    ...base,
    "@graph": [
      ...(base["@graph"] as unknown[]),
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbs(page).map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.label,
          item: absoluteUrl(crumb.path),
        })),
      },
    ],
  };
}

/** The page as a complete HTML document: indexable, canonical, with its markdown twin linked. */
export function renderStaticHtml(page: StaticPage): string {
  const canonical = absoluteUrl(page.path);
  const title = escapeAttribute(page.title);
  const description = escapeAttribute(page.description);
  const related = page.related.map((link) => `<li>${inlineHtml(`[${link.label}](${link.path})`)}</li>`).join("");
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f4f4f6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0b0d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${canonical}">
<link rel="alternate" type="text/markdown" href="${absoluteUrl(page.markdownTwin ?? `${page.path}.md`)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${jsonLdScript(staticPageJsonLd(page))}</script>
<style>${STYLE}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main id="main" tabindex="-1">
  <nav class="crumbs" aria-label="Breadcrumb">${crumbs(page).slice(0, -1).map((crumb) => inlineHtml(`[${crumb.label}](${crumb.path})`)).join(" › ")}</nav>
  <h1>${inlineHtml(page.heading)}</h1>
  <p class="lead">${inlineHtml(page.lead)}</p>

${page.blocks.map(blockHtml).join("\n\n")}

  <footer>
    <ul class="related">${related}</ul>
    <p>${inlineHtml(`${SITE.name}: WJEC A-level revision. Not affiliated with or endorsed by WJEC.`)}</p>
  </footer>
</main>
</body>
</html>`;
}

/** The same page as a markdown twin body. */
export function renderStaticMarkdown(page: StaticPage): string {
  const md = (text: string) => inlineMarkdown(text, absoluteUrl);
  const parts = [md(page.lead)];
  for (const block of page.blocks) {
    parts.push(`${block.sub ? "###" : "##"} ${md(block.heading)}`);
    for (const paragraph of block.paragraphs ?? []) parts.push(block.honest ? `> ${md(paragraph)}` : md(paragraph));
    if (block.items?.length) parts.push(block.items.map((item) => `- ${md(item)}`).join("\n"));
    if (block.table) parts.push(mdTable(block.table.head.map(md), block.table.rows.map((row) => row.map(md))));
  }
  return parts.join("\n\n");
}

/** A Response for a route handler: static prose with nothing per-user in it. */
export function staticHtmlResponse(page: StaticPage): Response {
  return new Response(renderStaticHtml(page), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
