import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Live home, mobile emulation + CPU 4x: total blocking time (sum of long-task time over 50 ms) until load + 5 s,
// store cpn-slider.js vs local one; then checks lazy slider init (hero now, others when scrolled to).
const { resolveThemeContext } = await import("../../../scripts/lib/theme-io.mjs");
const local = await readFile(path.join(resolveThemeContext().themeDir, "assets", "cpn-slider.js"), "utf8");
const browser = await chromium.launch({ channel: "chrome", headless: true });

async function run(useLocal) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  if (useLocal) await page.route("**/cpn-slider.js*", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: local }));
  await page.addInitScript(() => {
    window.__longTasks = [];
    new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__longTasks.push(e.duration))).observe({ type: "longtask", buffered: true });
  });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "load", timeout: 90000 });
  await page.waitForTimeout(5000);
  const tbt = await page.evaluate(() => {
    const tasks = window.__longTasks;
    return { long_tasks: tasks.length, blocking_ms: Math.round(tasks.reduce((s, d) => s + Math.max(0, d - 50), 0)), longest_ms: Math.round(Math.max(0, ...tasks)) };
  });
  const slidersBefore = await page.evaluate(() => [...document.querySelectorAll("slider-component")].map((s) => s.dataset.state));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); } });
  await page.waitForTimeout(1000);
  const slidersAfter = await page.evaluate(() => [...document.querySelectorAll("slider-component")].map((s) => `${s.dataset.preset || "-"}:${s.dataset.state}`));
  await context.close();
  const count = (list, state) => list.filter((s) => s.endsWith(state)).length;
  return {
    ...tbt,
    sliders_ready_on_load: `${count(slidersBefore, "ready")}/${slidersBefore.length}`,
    sliders_ready_after_scroll: `${count(slidersAfter, "ready")}/${slidersAfter.length}`,
    not_ready_after_scroll: slidersAfter.filter((s) => !s.endsWith("ready")),
    errors,
  };
}

const store = await run(false);
const withLocal = await run(true);
await browser.close();
console.log(JSON.stringify({ store_cpn_slider: store, local_cpn_slider: withLocal }, null, 1));
