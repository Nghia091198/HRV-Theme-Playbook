import { readFile } from "node:fs/promises";

// Read-only: dump LCP / render / network-dependency related audits (ids, display values, compact details) from a
// saved Lighthouse JSON. Usage: --file=output/lighthouse-perf-_.json
const file = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json";
const lhr = JSON.parse(await readFile(file, "utf8"));
const wanted = Object.keys(lhr.audits).filter((id) => /lcp|largest|render|critical|network-dependency|document-latency|server-response|font|preconnect|third-party/.test(id));
const compact = (value, depth = 0) => {
  if (depth > 5 || value == null) return value;
  if (Array.isArray(value)) return value.slice(0, 8).map((v) => compact(v, depth + 1));
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (["headings", "debugData", "boundingRect", "lhId", "path"].includes(k)) continue;
      out[k] = typeof v === "string" ? v.slice(0, 180) : compact(v, depth + 1);
    }
    return out;
  }
  return value;
};
const out = {};
for (const id of wanted) {
  const a = lhr.audits[id];
  out[id] = { score: a.score, display: a.displayValue, details: compact(a.details) };
}
console.log(JSON.stringify(out, null, 1).slice(0, 14000));
