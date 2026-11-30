import { readFile } from "node:fs/promises";

// Read-only: which <img> elements load oversized images, from the saved Lighthouse report (output/lighthouse-perf-*.json).
const file = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json";
const lhr = JSON.parse(await readFile(file, "utf8"));
const items = lhr.audits["uses-responsive-images"]?.details?.items ?? [];
console.log(JSON.stringify(items.slice(0, 12).map((i) => ({
  url: String(i.url).split("/").pop().slice(0, 70),
  kb: Math.round(i.totalBytes / 1024),
  saving_kb: Math.round(i.wastedBytes / 1024),
  selector: i.node?.selector,
  snippet: String(i.node?.snippet ?? "").slice(0, 260),
})), null, 1));
