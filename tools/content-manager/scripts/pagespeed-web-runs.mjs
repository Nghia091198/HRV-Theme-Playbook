import { chromium } from "playwright-core";

// pagespeed.web.dev (Google servers): open the analysis page for a URL, wait for the mobile report, read the
// performance score and metrics shown. N runs (--runs=3). Usage: [--host=tyt-kid.myharavan.com] [--page=/]
const host = process.argv.find((a) => a.startsWith("--host="))?.slice(7) || "tyt-kid.myharavan.com";
const pagePath = process.argv.find((a) => a.startsWith("--page="))?.slice(7) || "/";
const runs = Number(process.argv.find((a) => a.startsWith("--runs="))?.slice(7) || 3);
const target = `https://${host}${pagePath}`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];
for (let i = 0; i < runs; i += 1) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  try {
    await page.goto(`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(target)}&form_factor=mobile`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.locator(".lh-exp-gauge__percentage, .lh-gauge__percentage").first().waitFor({ state: "visible", timeout: 180000 });
    await page.locator(".lh-metric__value").first().waitFor({ state: "visible", timeout: 60000 });
    await page.waitForTimeout(1500);
    const data = await page.evaluate(() => {
      const panel = [...document.querySelectorAll('[role="tabpanel"]')].find((p) => !p.hidden && p.offsetParent !== null) || document;
      const gauge = panel.querySelector(".lh-exp-gauge__percentage, .lh-gauge__percentage");
      const metric = (id) => panel.querySelector(`#${id} .lh-metric__value, [id*="${id}"] .lh-metric__value`)?.textContent.trim() || null;
      const metrics = [...panel.querySelectorAll(".lh-metric")].map((m) => `${m.querySelector(".lh-metric__title")?.textContent.trim()}: ${m.querySelector(".lh-metric__value")?.textContent.trim()}`);
      return { score: gauge ? Number(gauge.textContent.trim()) : null, metrics: metrics.slice(0, 5), url: location.href, fcp: metric("first-contentful-paint") };
    });
    results.push({ score: data.score, metrics: data.metrics, report: data.url });
  } catch (error) {
    results.push({ error: String(error.message || error).slice(0, 160) });
  } finally {
    await page.close();
  }
}
await browser.close();
const scores = results.filter((r) => typeof r.score === "number").map((r) => r.score).sort((a, b) => a - b);
console.log(JSON.stringify({ target, form_factor: "mobile", runs: results, median: scores.length ? scores[Math.floor(scores.length / 2)] : null }, null, 1));
