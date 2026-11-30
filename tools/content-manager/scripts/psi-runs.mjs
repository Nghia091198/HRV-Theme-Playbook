// PageSpeed Insights API (Google servers, same lab as pagespeed.web.dev): mobile performance, N runs.
// Usage: --runs=3 [--host=tyt-kid.myharavan.com] [--page=/] [--strategy=mobile]
const host = process.argv.find((a) => a.startsWith("--host="))?.slice(7) || "tyt-kid.myharavan.com";
const page = process.argv.find((a) => a.startsWith("--page="))?.slice(7) || "/";
const strategy = process.argv.find((a) => a.startsWith("--strategy="))?.slice(11) || "mobile";
const runs = Number(process.argv.find((a) => a.startsWith("--runs="))?.slice(7) || 3);
const target = `https://${host}${page}`;
const results = [];
for (let i = 0; i < runs; i += 1) {
  const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(target)}&strategy=${strategy}&category=performance&t=${Date.now()}`;
  const response = await fetch(api);
  const data = await response.json();
  if (!response.ok) {
    results.push({ error: data.error?.message?.slice(0, 200) || response.status });
    continue;
  }
  const lhr = data.lighthouseResult;
  const v = (id) => lhr.audits[id]?.displayValue;
  results.push({ score: Math.round(lhr.categories.performance.score * 100), fcp: v("first-contentful-paint"), lcp: v("largest-contentful-paint"), tbt: v("total-blocking-time"), si: v("speed-index"), cls: v("cumulative-layout-shift") });
}
const scores = results.filter((r) => r.score !== undefined).map((r) => r.score).sort((a, b) => a - b);
console.log(JSON.stringify({ target, strategy, runs: results, median: scores.length ? scores[Math.floor(scores.length / 2)] : null }, null, 1));
