import { readFile } from "node:fs/promises";

// Read-only: LCP element and LCP phase breakdown, plus main-thread work by category, from a saved Lighthouse JSON.
// Usage: --file=output/lighthouse-perf-_.json
const file = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json";
const lhr = JSON.parse(await readFile(file, "utf8"));
const pick = (id) => lhr.audits[id];
const insight = pick("lcp-breakdown-insight") || pick("lcp-phases-insight");
const tables = insight?.details?.items ?? [];
const nodes = [];
const phases = [];
const walk = (value) => {
  if (!value || typeof value !== "object") return;
  if (value.node?.snippet) nodes.push({ selector: value.node.selector, snippet: String(value.node.snippet).slice(0, 260) });
  if (value.type === "node" && value.snippet) nodes.push({ selector: value.selector, snippet: String(value.snippet).slice(0, 260) });
  if (value.subpart || value.phase || value.label) {
    const ms = value.duration ?? value.timing ?? value.value;
    if (typeof ms === "number") phases.push(`${value.label || value.subpart || value.phase}: ${Math.round(ms)} ms`);
  }
  Object.values(value).forEach(walk);
};
walk(tables);
walk(pick("largest-contentful-paint-element")?.details);
const mainThread = (pick("mainthread-work-breakdown")?.details?.items ?? []).map((i) => `${i.groupLabel || i.group}: ${Math.round(i.duration)} ms`);
const discovery = pick("lcp-discovery-insight")?.details?.items ?? [];
console.log(JSON.stringify({
  lcp: pick("largest-contentful-paint")?.displayValue,
  lcp_nodes: [...new Map(nodes.map((n) => [n.snippet, n])).values()].slice(0, 3),
  lcp_phases: [...new Set(phases)].slice(0, 8),
  lcp_discovery: JSON.stringify(discovery).slice(0, 600),
  main_thread: mainThread,
}, null, 1));
