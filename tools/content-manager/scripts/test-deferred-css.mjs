import { chromium } from "playwright-core";

// Live home (mobile): deferred stylesheets (link[data-defer-href]) are not requested before load, are applied after.
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "commit", timeout: 90000 });
await page.waitForSelector("footer, .fox-footer", { state: "attached", timeout: 60000 }).catch(() => {});
const early = await page.evaluate(() => ({
  ready_state: document.readyState,
  deferred_links: document.querySelectorAll("link[data-defer-href]").length,
  css_requests_so_far: performance.getEntriesByType("resource").filter((r) => /\.css/.test(r.name)).length,
}));
await page.waitForLoadState("load");
await page.waitForTimeout(3000);
const late = await page.evaluate(() => {
  const sheets = [...document.querySelectorAll("link[rel='stylesheet']")].filter((l) => l.href && /cdn\.hstatic\.net/.test(l.href));
  const failed = sheets.filter((l) => { try { return !l.sheet || l.sheet.cssRules.length === 0; } catch { return false; } }).map((l) => l.href.split("/").pop().split("?")[0]);
  const footer = document.querySelector(".fox-footer, footer");
  return {
    deferred_links_left: document.querySelectorAll("link[data-defer-href]").length,
    stylesheets_loaded: sheets.length,
    empty_or_failed: failed,
    footer_styled: footer ? getComputedStyle(footer).backgroundColor : null,
    hmb_styled: document.querySelector(".fox-hmb") ? getComputedStyle(document.querySelector(".fox-hmb")).position : null,
    overflow_x: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});
await browser.close();
console.log(JSON.stringify({ before_load: early, after_load: late, errors }, null, 1));
