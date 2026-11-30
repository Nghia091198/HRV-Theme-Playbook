import { readFile } from "node:fs/promises";

// Read-only: network requests from a saved Lighthouse JSON in start order, up to the LCP time — priority, render
// blocking, transfer size, start/end — to see what competes with the first paint. Usage: --file=output/...json
const file = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json";
const lhr = JSON.parse(await readFile(file, "utf8"));
const items = lhr.audits["network-requests"]?.details?.items ?? [];
const fcp = lhr.audits["first-contentful-paint"].numericValue;
const lcp = lhr.audits["largest-contentful-paint"].numericValue;
const short = (u) => String(u).replace(/^https?:\/\//, "").replace(/\?.*$/, "").split("/").slice(-1)[0].slice(0, 48) || u.slice(0, 48);
const rows = items
  .filter((r) => r.networkRequestTime <= lcp + 200)
  .sort((a, b) => a.networkRequestTime - b.networkRequestTime)
  .map((r) => `${String(Math.round(r.networkRequestTime)).padStart(5)}→${String(Math.round(r.networkEndTime)).padStart(5)}ms ${String(r.priority).padEnd(8)} ${r.renderBlocking === "blocking" ? "BLOCK " : "      "}${String(Math.round((r.transferSize || 0) / 1024)).padStart(4)}KB ${r.resourceType?.padEnd(10)} ${short(r.url)}`);
const mainDoc = items.find((r) => r.resourceType === "Document");
console.log(JSON.stringify({
  fcp_ms_observed_or_simulated: Math.round(fcp),
  lcp_ms: Math.round(lcp),
  document_kb: Math.round((mainDoc?.transferSize || 0) / 1024),
  requests_until_lcp: rows.length,
  rows,
}, null, 1));
