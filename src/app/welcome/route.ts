// A static, zero-JavaScript page.
//
// This is a route handler rather than a page component on purpose: handlers are
// served outside src/app/layout.tsx, so none of the app shell, providers or
// client boundaries apply. It renders for a browser with scripting disabled,
// which is the only situation that reaches it — the app itself links here from
// the <noscript> block in the root layout.
//
// The words live in src/lib/welcome.ts so this page and /welcome.md say the
// same thing; the claims they may make are explained there.

import { absoluteUrl, jsonLdScript, SITE } from "@/lib/site";
import { webPageJsonLd } from "@/lib/static-page";
import { inlineHtml, WELCOME, type WelcomeSection } from "@/lib/welcome";

const CANONICAL = absoluteUrl("/welcome");

function section(block: WelcomeSection): string {
  const items = block.items ? `\n  <ul>\n${block.items.map((item) => `    <li>${inlineHtml(item)}</li>`).join("\n")}\n  </ul>` : "";
  const paragraphs = (block.paragraphs ?? []).map((text) => `<p>${inlineHtml(text)}</p>`).join("\n    ");
  const body = paragraphs ? (block.honest ? `\n  <div class="honest">\n    ${paragraphs}\n  </div>` : `\n  ${paragraphs}`) : "";
  return `  <h2>${inlineHtml(block.heading)}</h2>${items}${body}`;
}

const PAGE = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${WELCOME.title}</title>
<meta name="description" content="${WELCOME.description}">
<meta name="ai-summary" content="${SITE.aiSummary}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${CANONICAL}">
<link rel="alternate" type="text/markdown" href="${absoluteUrl("/welcome.md")}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${WELCOME.title}">
<meta property="og:description" content="${WELCOME.socialDescription}">
<meta property="og:url" content="${CANONICAL}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${WELCOME.title}">
<meta name="twitter:description" content="${WELCOME.socialDescription}">
<script type="application/ld+json">${jsonLdScript(webPageJsonLd({ path: "/welcome", title: WELCOME.title, description: WELCOME.description }))}</script>
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f4f4f6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0b0d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg">
<style>
  :root { color-scheme: light dark; --accent: #2a62d2; --ink: #131316; --ink2: #4d4d55; --bg: #f4f4f6; }
  @media (prefers-color-scheme: dark) { :root { --accent: #6fa0ff; --ink: #f4f4f5; --ink2: #b2b2ba; --bg: #0b0b0d; } }
  body { margin: 0; font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; }
  main { max-width: 42rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-size: 1.75rem; line-height: 1.2; letter-spacing: -.015em; margin: 0 0 .5rem; text-wrap: balance; }
  h2 { font-size: 1.125rem; margin: 2.25rem 0 .5rem; }
  p, li { margin: .5rem 0; }
  .lead { font-size: 1.0625rem; color: var(--ink2); }
  .cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1rem; margin: 1.25rem 0 0; }
  a.cta { display: inline-flex; align-items: center; min-height: 48px; background: var(--ink); color: var(--bg); font-weight: 700; text-decoration: none; padding: 10px 24px; border-radius: 8px; font-size: 16px; }
  a.cta:hover { color: var(--bg); opacity: .85; }
  .cta-note { font-size: .875rem; color: var(--ink2); }
  .honest { border: 1px solid rgba(127, 127, 127, .35); border-radius: 8px; padding: .75rem 1rem; margin: 1.5rem 0; }
  ul { padding-left: 1.25rem; }
  li > a:only-child { display: inline-flex; align-items: center; min-height: 44px; }
  a { color: inherit; text-underline-offset: 3px; }
  a:hover { color: var(--accent); }
  a:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
  .skip { position: absolute; left: -9999px; }
  .skip:focus { position: fixed; left: 12px; top: 12px; z-index: 100; padding: 12px 16px; background: var(--ink); color: var(--bg); border-radius: 8px; font-weight: 700; font-size: 14px; text-decoration: none; }
  footer { margin-top: 3rem; font-size: .875rem; color: var(--ink2); }
  code { font-size: .9em; }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main id="main" tabindex="-1">
  <h1>${SITE.name}</h1>
  <p class="lead">${inlineHtml(WELCOME.lead)}</p>
  <p class="cta-row"><a class="cta" href="/">Open Revise</a><span class="cta-note">Free, no account needed. Five short steps, and you can skip the quick check.</span></p>

${WELCOME.sections.map(section).join("\n\n")}

  <footer>
    ${inlineHtml(WELCOME.footer)}
  </footer>
</main>
</body>
</html>`;

export async function GET(): Promise<Response> {
  return new Response(PAGE, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      // Static prose with nothing per-user in it.
      "cache-control": "public, max-age=3600",
    },
  });
}
