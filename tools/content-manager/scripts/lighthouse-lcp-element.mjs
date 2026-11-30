import { readFile } from "node:fs/promises";

// Read-only: LCP element and its timing phases from the saved Lighthouse report.
const lhr = JSON.parse(await readFile(process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json", "utf8"));
const found = [];
const walk = (value, path) => {
  if (!value || typeof value !== "object") return;
  if (value.type === "node" && value.snippet) found.push({ path, selector: value.selector, snippet: String(value.snippet).slice(0, 200) });
  Object.entries(value).forEach(([key, child]) => walk(child, `${path}.${key}`));
};
for (const id of Object.keys(lhr.audits).filter((key) => /lcp|largest-contentful/i.test(key))) walk(lhr.audits[id].details, id);
const phases = (lhr.audits["lcp-breakdown-insight"]?.details?.items ?? []).flatMap((item) => item.items ?? []).filter((i) => i.subpart || i.phase).map((i) => `${i.label || i.subpart || i.phase}: ${Math.round(i.duration ?? i.timing ?? 0)} ms`);
console.log(JSON.stringify({ lcp: lhr.audits["largest-contentful-paint"]?.displayValue, elements: found.slice(0, 4), phases }, null, 1));
