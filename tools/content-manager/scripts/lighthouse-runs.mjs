import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

// Lighthouse mobile performance, N runs (--runs=3) on one page; prints score + key metrics per run and the median.
const host = process.argv.find((a) => a.startsWith("--host="))?.slice(7) || "tyt-kid.myharavan.com";
const page = process.argv.find((a) => a.startsWith("--page="))?.slice(7) || "/";
const runs = Number(process.argv.find((a) => a.startsWith("--runs="))?.slice(7) || 3);
const results = [];
for (let i = 0; i < runs; i += 1) {
  const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-sandbox"] });
  try {
    const { lhr } = await lighthouse(`https://${host}${page}`, { port: chrome.port, onlyCategories: ["performance"], output: "json", logLevel: "error" });
    const v = (id) => lhr.audits[id]?.displayValue;
    results.push({ score: Math.round(lhr.categories.performance.score * 100), fcp: v("first-contentful-paint"), lcp: v("largest-contentful-paint"), tbt: v("total-blocking-time"), si: v("speed-index"), cls: v("cumulative-layout-shift"), ttfb: v("server-response-time") });
  } finally {
    await chrome.kill();
  }
}
const sorted = [...results].sort((a, b) => a.score - b.score);
console.log(JSON.stringify({ runs: results, median_score: sorted[Math.floor(sorted.length / 2)].score }, null, 1));
