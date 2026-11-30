import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Live (local critical.css + cpn-header.js): page horizontal overflow — widest elements beyond the viewport.
const { resolveThemeContext } = await import("../../../scripts/lib/theme-io.mjs");
const assets = path.join(resolveThemeContext().themeDir, "assets");
const css = await readFile(path.join(assets, "critical.css"), "utf8");
const js = await readFile(path.join(assets, "cpn-header.js"), "utf8");
const useLocal = !process.argv.includes("--store");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const out = {};
for (const width of [1100, 1280, 1440, 1920]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  if (useLocal) {
    await page.route("**/critical.css*", (route) => route.fulfill({ status: 200, contentType: "text/css", body: css }));
    await page.route("**/cpn-header.js*", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: js }));
  }
  await page.goto("https://tyt-kid.myharavan.com/collections/all", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(1500);
  out[`${width}px`] = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const escapes = (el) => {
      for (let node = el; node && node !== document.body; node = node.parentElement) {
        const s = getComputedStyle(node);
        if (s.position === "fixed" || (node !== el && /(hidden|clip|auto|scroll)/.test(s.overflowX))) return false;
      }
      return true;
    };
    const beyond = [...document.querySelectorAll("body *")]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ el, r }) => r.width > 0 && r.right > vw + 1 && escapes(el))
      .sort((a, b) => b.r.right - a.r.right)
      .slice(0, 8)
      .map(({ el, r }) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 2).join(".")} left=${Math.round(r.left)} right=${Math.round(r.right)} vis=${getComputedStyle(el).visibility}`);
    const prev = document.querySelector(".fox-header__nav-page--prev");
    const next = document.querySelector(".fox-header__nav-page--next");
    const menu = document.querySelector(".fox-header__nav > .fox-menu");
    const pr = prev?.getBoundingClientRect();
    const nr = next?.getBoundingClientRect();
    const buttons = prev && !prev.hidden ? {
      shown: true,
      side_by_side: Math.abs(pr.top - nr.top) < 1 && nr.left - pr.right >= 0 && nr.left - pr.right < 12,
      right_of_menu: pr.left >= menu.getBoundingClientRect().right,
      gap_between: Math.round(nr.left - pr.right),
    } : { shown: false };
    return { header_height: Math.round(document.querySelector("[data-role='header']").getBoundingClientRect().height), page_scroll_x: document.documentElement.scrollWidth > vw, scroll_width: document.documentElement.scrollWidth, viewport: vw, buttons, beyond };
  });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
