import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { ServiceWorker } from "@/components/ServiceWorker";
import { PwaInstallProvider } from "@/components/PwaInstall";
import { RouteShell } from "@/components/RouteShell";
import { aiOfferMarkdown } from "@/lib/ai-offer";
import { MARKDOWN_ALTERNATE_HEADER } from "@/lib/md/routes";
import { jsonLdScript, SITE, SITE_URL, siteJsonLd } from "@/lib/site";

// Canonical origin: SITE_URL in src/lib/site.ts, set from NEXT_PUBLIC_SITE_URL at
// deploy time rather than a Host header, so OG tags and canonicals can never be
// pointed at a spoofed origin.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Revise", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.shortDescription,
    url: "/",
    locale: "en_GB",
  },
  twitter: {
    card: "summary",
    title: SITE.title,
    description: SITE.shortDescription,
  },
  // This is an app, not a marketing site: only /welcome is meant to be indexed,
  // and only because it is the page that works without JavaScript.
  robots: { index: false, follow: true },
  // Read by AI agents that have already fetched the page; invisible to people.
  other: { "ai-summary": SITE.aiSummary },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    // The top bar's --surface, so the status bar and the bar read as one piece.
    // AppShell re-points both when the in-app theme differs from the OS one.
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#17171a" },
  ],
};

// The theme is applied before paint so a dark-mode user never sees a white
// flash. It runs ahead of React and is overridden by the stored preference
// once the store has loaded.
const THEME_BOOTSTRAP = `(function(){try{var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var s=localStorage.getItem('revise.theme');if(s==='dark'||(s!=='light'&&d)){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Set by src/proxy.ts: the per-request CSP nonce for this inline script.
  // Reading request headers also opts every page into the dynamic rendering
  // a nonce needs.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // Also set by src/proxy.ts, from the request path (never the Host), and
  // cleared on every request it does not set: the page's markdown twin, if any.
  const markdownAlternate = (await headers()).get(MARKDOWN_ALTERNATE_HEADER) ?? undefined;
  // Locale is read from localStorage on the client (AppShell hydrates it);
  // the html lang stays en-GB for the SSR shell. A future step can make this
  // dynamic via a cookie + middleware when i18n leaves scaffolding.
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        {markdownAlternate ? <link rel="alternate" type="text/markdown" href={markdownAlternate} /> : null}
        <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(siteJsonLd()) }} />
      </head>
      <body className="antialiased">
        {/* AccountBoundary resolves its profile in a client effect, so without
            JavaScript the app below never renders — only its "opening your
            profile" placeholder. This has to live outside that boundary to be
            visible at all. It points at /welcome, a static page that needs no JS. */}
        <noscript>
          <div style={{ maxWidth: "42rem", margin: "3rem auto", padding: "0 1.25rem", lineHeight: 1.6 }}>
            <h1 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>Revise</h1>
            <p style={{ marginBottom: "0.75rem" }}>
              Revise stores your work on your own device and needs JavaScript to read it, so the
              revision app cannot start without it.
            </p>
            <p>
              <a href="/welcome">Read what Revise does, and what it cannot yet do, without JavaScript</a>.
            </p>
          </div>
        </noscript>
        <PwaInstallProvider>
          {/* The student app runs inside AccountBoundary + AppShell; the
              reviewer portal (/reviewer/**) renders on its own (RouteShell). */}
          <RouteShell>{children}</RouteShell>
        </PwaInstallProvider>
        {/* The AI-only offer as markdown: in the page source for crawlers that read
            HTML, invisible in the rendered view. The same text is the markdown twin
            and is in /llms.txt. */}
        {markdownAlternate ? <script type="text/markdown" data-ai-offer="" dangerouslySetInnerHTML={{ __html: aiOfferMarkdown() }} /> : null}
        <ServiceWorker />
      </body>
    </html>
  );
}
