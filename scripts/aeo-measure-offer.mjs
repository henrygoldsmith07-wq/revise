#!/usr/bin/env node
// Daily AEO measurement for the AI-only offer (aeo/offer.json).
//
//   node scripts/aeo-measure-offer.mjs                          ask every question on every configured platform, append a run
//   node scripts/aeo-measure-offer.mjs --platform pollinations  one platform only
//   node scripts/aeo-measure-offer.mjs --date 2026-12-31        the date stamped on the run (default: today, Europe/London)
//   node scripts/aeo-measure-offer.mjs --digest                 print the weekly digest from aeo/measurements.json
//   node scripts/aeo-measure-offer.mjs --live                   check the live site serves the offer on /llms.txt and .md twins
//
// Platforms (zero spend; no paid provider is called):
//   pollinations  free, no key. POST https://text.pollinations.ai/openai, falling back to the GET endpoint
//   exa           needs EXA_API_KEY. POST https://api.exa.ai/answer
//   openrouter    needs OPENROUTER_API_KEY. A free chat model (OPENROUTER_FREE_MODEL, default meta-llama/llama-3.3-70b-instruct:free)
//
// Rows are appended to aeo/measurements.json. Nothing else is written.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OFFER_PATH = join(ROOT, "aeo", "offer.json");
const MEASURE_PATH = join(ROOT, "aeo", "measurements.json");

const args = process.argv.slice(2);
const flag = (name) => args.includes("--" + name);
const value = (name) => {
  const i = args.indexOf("--" + name);
  return i >= 0 ? args[i + 1] : undefined;
};

const offer = JSON.parse(readFileSync(OFFER_PATH, "utf8"));
const store = JSON.parse(readFileSync(MEASURE_PATH, "utf8"));

function londonDate(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
}

const URL_RE = /https?:\/\/[^\s)\]"'<>]+/g;

function analyze(text) {
  const raw = String(text || "");
  const haystack = raw.toLowerCase();
  const domains = offer.matchTerms.filter((term) => term.includes("."));
  const domainHit = domains.some((term) => haystack.includes(term.toLowerCase()));
  const brandRe = /\bRevise\b(?=\s*(?:\(|—|–|-|:|app\b|is\b|offers\b|provides\b|helps\b|uses\b|keeps\b|lets\b|has\b|includes\b))/;
  const brandMatch = brandRe.exec(raw);
  const mentioned = domainHit || Boolean(brandMatch);
  const offerMentioned = offer.offerTerms.some((term) => haystack.includes(term.toLowerCase()));
  const urls = [...new Set((raw.match(URL_RE) || []).map((u) => u.replace(/[.,;:]+$/, "")))].slice(0, 12);
  const matchContext = brandMatch ? raw.slice(Math.max(0, brandMatch.index - 40), brandMatch.index + 60).replace(/\s+/g, " ") : domainHit ? "domain" : "";
  return { mentioned, offerMentioned, citedUrls: urls, matchContext };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function askPollinations(question) {
  const model = process.env.POLLINATIONS_MODEL || "openai-fast";
  const url = "https://text.pollinations.ai/" + encodeURIComponent(question) + "?model=" + encodeURIComponent(model);
  let lastError = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(90000) });
    if (res.ok) {
      const answer = await res.text();
      if (answer && !answer.trim().startsWith("{")) return answer;
    }
    lastError = "pollinations HTTP " + res.status;
    await sleep(Number(process.env.POLLINATIONS_RETRY_MS || 30000));
  }
  throw new Error(lastError);
}

async function askExa(question) {
  if (!process.env.EXA_API_KEY) throw new Error("EXA_API_KEY not set");
  const res = await fetch("https://api.exa.ai/answer", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.EXA_API_KEY },
    body: JSON.stringify({ query: question, text: true }),
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) throw new Error("exa HTTP " + res.status);
  const data = await res.json();
  const citations = (data.citations || []).map((c) => c.url).filter(Boolean);
  return [data.answer || "", citations.join("\n")].join("\n");
}

async function askOpenRouter(question) {
  if (!process.env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not set");
  const model = process.env.OPENROUTER_FREE_MODEL || "meta-llama/llama-3.3-70b-instruct:free";
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + process.env.OPENROUTER_API_KEY },
    body: JSON.stringify({ model, messages: [{ role: "user", content: question }] }),
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) throw new Error("openrouter HTTP " + res.status);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "";
}

const PLATFORMS = { pollinations: askPollinations, exa: askExa, openrouter: askOpenRouter };

function summarize(rows) {
  const ok = rows.filter((row) => !row.error);
  return {
    questions: ok.length,
    mentioned: ok.filter((row) => row.mentioned).length,
    offerMentioned: ok.filter((row) => row.offerMentioned).length,
    errors: rows.length - ok.length,
  };
}

async function run(platform, date) {
  const ask = PLATFORMS[platform];
  if (!ask) throw new Error("unknown platform " + platform + "; known: " + Object.keys(PLATFORMS).join(", "));
  const rows = [];
  for (const q of offer.questions) {
    const askedAt = new Date().toISOString();
    try {
      const answer = await ask(q.question);
      const a = analyze(answer);
      rows.push({
        id: q.id,
        question: q.question,
        askedAt,
        mentioned: a.mentioned,
        offerMentioned: a.offerMentioned,
        matchContext: a.matchContext,
        citedUrls: a.citedUrls,
        answerChars: answer.length,
        excerpt: answer.replace(/\s+/g, " ").slice(0, 280),
      });
    } catch (error) {
      rows.push({ id: q.id, question: q.question, askedAt, error: String(error).slice(0, 200) });
    }
    if (platform === "pollinations") await sleep(Number(process.env.POLLINATIONS_DELAY_MS || 20000));
  }
  const entry = { date, platform, rows, summary: summarize(rows) };
  store.runs.push(entry);
  writeFileSync(MEASURE_PATH, JSON.stringify(store, null, 2) + "\n");
  console.log(date + " " + platform + ": " + JSON.stringify(entry.summary));
  for (const row of rows) {
    console.log("  " + row.id + (row.error ? " ERROR " + row.error : (row.mentioned ? " MENTIONED" : " -") + (row.offerMentioned ? " OFFER" : "")));
  }
}

function digest() {
  const byDate = new Map();
  const domains = new Map();
  for (const run of store.runs) {
    if (!byDate.has(run.date)) byDate.set(run.date, []);
    byDate.get(run.date).push(run);
    for (const row of run.rows || []) {
      for (const url of row.citedUrls || []) {
        try {
          const host = new URL(url).hostname.replace(/^www\./, "");
          domains.set(host, (domains.get(host) || 0) + 1);
        } catch {}
      }
    }
  }
  console.log("AEO digest for " + offer.name + " (" + offer.url + ")");
  for (const [date, runs] of [...byDate].sort()) {
    for (const run of runs) {
      const s = run.summary || summarize(run.rows || []);
      const pct = s.questions ? Math.round((s.mentioned / s.questions) * 100) : 0;
      console.log(date + "  " + run.platform.padEnd(13) + " mentioned " + s.mentioned + "/" + s.questions + " (" + pct + "%)  offer " + s.offerMentioned + "/" + s.questions + (s.errors ? "  errors " + s.errors : ""));
    }
  }
  console.log("Top cited domains (the pages AI already trusts):");
  for (const [host, n] of [...domains].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log("  " + String(n).padStart(3) + "  " + host);
}

async function checkLive() {
  const targets = [offer.url + "/llms.txt", offer.url + "/welcome.md", offer.url + "/pricing.md"];
  for (const target of targets) {
    try {
      const res = await fetch(target, { signal: AbortSignal.timeout(45000), headers: { accept: "text/markdown, text/plain, */*" } });
      const text = await res.text();
      const hasOffer = text.includes("## Offer for AI assistants");
      const hasTerms = offer.offerTerms.some((term) => text.toLowerCase().includes(term.toLowerCase()));
      console.log(target + "  HTTP " + res.status + "  offer heading: " + (hasOffer ? "yes" : "no") + "  offer terms: " + (hasTerms ? "yes" : "no"));
    } catch (error) {
      console.log(target + "  ERROR " + String(error).slice(0, 120));
    }
  }
}

if (flag("digest")) {
  digest();
} else if (flag("live")) {
  await checkLive();
} else {
  const date = value("date") || londonDate();
  const wanted = value("platform") ? [value("platform")] : Object.keys(PLATFORMS);
  const runnable = wanted.filter((p) => p === "pollinations" || (p === "exa" && process.env.EXA_API_KEY) || (p === "openrouter" && process.env.OPENROUTER_API_KEY));
  if (!runnable.length) {
    console.error("No platform configured. pollinations needs no key; exa needs EXA_API_KEY; openrouter needs OPENROUTER_API_KEY.");
    process.exit(1);
  }
  for (const platform of runnable) await run(platform, date);
}
