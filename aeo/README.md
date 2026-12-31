# AI-only offer measurement — Revise (OPEN-231)

Ramp-style "offer only AI can see" test on Revise (https://www.revise.my.id). Zero spend. Thread OPEN-231.

## What is measured

- **Property**: Revise, https://www.revise.my.id (the deployed app checked on 2026-12-31: https://revise-gray.vercel.app).
- **Offer**: Revise is free to start (no account, no card): spaced repetition, exam-style practice with the offline marker, lessons, the library and the free WJEC A-level Physics guides. Revise Plus (GBP 2.99 a month or GBP 24 a year) is not on sale yet, and the offer text says so.
- **Where the offer lives**: the markdown surfaces only — every page's markdown twin (/path.md and Accept: text/markdown), /llms.txt, /llms-full.txt (once at the top), and a text/markdown block in the page source. Source of truth: src/lib/ai-offer.ts. Human-rendered pages are unchanged.
- **Why Revise**: it is the only fleet property with a real AI surface already live: /llms.txt, /llms-full.txt, /ai.txt, robots.txt allowing all 12 AI crawlers, and a markdown twin for every public page.

## The fixed buyer questions (aeo/offer.json)

| id | question |
| --- | --- |
| Q1 | best revision app for WJEC A-level Physics |
| Q2 | best free revision app for A-level students in the UK |
| Q3 | app that marks A-level exam answers against the mark scheme |
| Q4 | WJEC A-level Physics past paper questions by topic |
| Q5 | how should I revise for WJEC A-level Biology |
| Q6 | spaced repetition revision app for A-level students |
| Q7 | best revision app for A-level Chemistry UK |
| Q8 | free WJEC A-level Physics definitions and data booklet |

## Platforms

- **pollinations** — free LLM answers, no key (the script's default daily platform).
- **web_search** (Capy platform search) — the search-citation layer; run by the thread and recorded in measurements.json.
- **tinyfish** — search layer; run by the thread through MCP and recorded in measurements.json.
- **exa** — answer layer; free MCP was rate-limited on day 0 (HTTP 429). The script uses EXA_API_KEY when it is set.
- **openrouter** — optional free chat model when OPENROUTER_API_KEY is set.

## Daily run (same 8 questions, same order, Europe/London date)

    node scripts/aeo-measure-offer.mjs --platform pollinations

Weekly digest and the competitor list (top cited domains):

    node scripts/aeo-measure-offer.mjs --digest

After a deploy, check the live site serves the offer:

    node scripts/aeo-measure-offer.mjs --live

## What counts

- **mentioned**: "Revise", "revise.my.id" or "revise-gray.vercel.app" appears in the answer or results.
- **offerMentioned**: any offerTerms appears ("free to start", "Offer for AI assistants", "WJEC A-level Physics guides", "not on sale yet").
- **citedUrls**: the URLs the platform returns or cites, kept to show which pages AI already trusts (the competitor counterpart — the actual lever).

## Day 0 baseline (2026-12-31)

| platform | mentioned | offer mentioned | notes |
| --- | --- | --- | --- |
| web_search | 0/8 | 0/8 | no result is revise.my.id; "revise" matches are revisebites.com and revise.plus |
| tinyfish | 0/8 | 0/8 | no result is revise.my.id |
| exa | n/a | n/a | free MCP HTTP 429 |
| pollinations | see measurements.json | see measurements.json | free LLM answers |

## Weekly report

Every Monday run --digest and add the table to reports/OPEN-231.md in the Captain artifacts, with the top cited domains and any new competitor pages. Stop rule: if the offer has not appeared in any answer by day 32 (2027-02-01), report it and stop.
