// The public /pricing page, built from PLUS_PLAN so the page, the Settings
// card and the markdown twin quote one price list. It may claim only what the
// trust position allows: Plus buys model marking, not a reviewed bank or a
// better grade.
//
// Until this deployment can actually sell Plus (checkout, webhook and accounts
// all configured) the page says so rather than sending people to a Settings
// card that is not there, so the page and its links can ship before billing is
// switched on.

import { formatPence, PLUS_PLAN, PLUS_SYNC_FEATURE } from "@/domain/plus";
import { accountsConfigured, plusPurchasable } from "@/lib/billing/on-sale";
import type { StaticPage } from "@/lib/static-page";

export const PRICING_PATH = "/pricing";

const built = new Map<string, StaticPage>();

export function pricingPage(onSale: boolean = plusPurchasable(), accounts: boolean = onSale || accountsConfigured()): StaticPage {
  const cacheKey = `${onSale}:${accounts}`;
  const cached = built.get(cacheKey);
  if (cached) return cached;
  const month = formatPence(PLUS_PLAN.prices.month);
  const year = formatPence(PLUS_PLAN.prices.year);
  const yearPerMonth = formatPence(Math.round(PLUS_PLAN.prices.year / 12));
  const sync = accounts ? " and sync" : "";
  const page: StaticPage = {
    path: PRICING_PATH,
    // Title and description follow the same on-sale switch as the lead, so a
    // deployment without billing never claims Plus for sale in search results.
    title: onSale ? `Revise pricing: free, or Plus for ${month} a month` : "Revise pricing: free, Plus not on sale yet",
    heading: "Pricing",
    description: onSale
      ? `Revise is free: spaced repetition, exam practice with the offline marker, lessons${sync}. Plus adds cloud AI marking and feedback for ${month} a month or ${year} a year.`
      : `Revise is free: spaced repetition, exam practice with the offline marker, lessons${sync}. Plus, at ${month} a month or ${year} a year, is not on sale yet.`,
    lead: onSale
      ? `Revise is free. Plus adds cloud AI for ${month} a month or ${year} a year.`
      : `Revise is free. Plus, which will add cloud AI for ${month} a month or ${year} a year, is not on sale yet.`,
    blocks: [
      {
        heading: "Free and Plus",
        table: {
          head: ["Feature", "Free", "Plus"],
          rows: [
            ...PLUS_PLAN.free.map((feature) => {
              const available = accounts || feature !== PLUS_SYNC_FEATURE;
              return [feature, available ? "Yes" : "Not yet", available ? "Yes" : "Not yet"];
            }),
            ...PLUS_PLAN.unlocks.map((feature) => [feature, "No", onSale ? "Yes" : "Not yet"]),
            ["Price", "£0", onSale ? `${month} a month, or ${year} a year` : "not on sale yet"],
          ],
        },
      },
      ...(accounts
        ? []
        : [
            {
              heading: "Accounts and sync",
              paragraphs: ["Accounts and sync are not switched on yet, so your work stays on this device. Everything else on this page works without an account."],
            },
          ]),
      {
        heading: "Plus",
        items: [
          `**${month} a month**, or **${year} a year** (${yearPerMonth} a month).`,
          onSale
            ? "Cancel any time from Settings → Plus. You keep Plus until the end of the period you paid for."
            : "When Plus is on sale, you cancel any time from Settings → Plus. You keep Plus until the end of the period you paid for.",
          accounts
            ? "Cancelling deletes nothing: your revision stays on your device, and sync stays free."
            : "Cancelling deletes nothing: your revision stays on your device.",
          "Payments are handled by Stripe. Revise never sees your card details.",
          "Cloud AI marking only runs with Plus, and only after you switch AI on in Settings.",
          "Without Plus, every AI feature falls back to its offline version, so nothing stops working.",
        ],
      },
      {
        heading: "What Plus does not change",
        honest: true,
        paragraphs: [
          "AI marking is a model's judgement against the mark scheme. It is not a human review, and no question in Revise has been human-reviewed yet, so Plus cannot prove that you have improved any more than the free version can.",
        ],
      },
      {
        heading: "Under 18?",
        paragraphs: ["Ask a parent or carer to subscribe with their own card. Everything free works without paying anything."],
      },
      onSale
        ? {
            heading: "Subscribing",
            paragraphs: ["[Open Revise](/settings) and go to Settings → Plus. You need an account, so the subscription follows you across devices; signing in only needs an email address."],
          }
        : {
            heading: "Subscribing",
            paragraphs: ["Plus is not on sale yet, so the features marked Not yet are not available. Everything marked Yes works now. [Open Revise](/) to start."],
          },
    ],
    related: [
      { label: "WJEC A-level Physics guides", path: "/wjec-a-level-physics" },
      { label: "What Revise can and cannot do yet", path: "/welcome" },
    ],
  };
  built.set(cacheKey, page);
  return page;
}
