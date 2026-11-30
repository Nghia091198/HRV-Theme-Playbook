import { chromium } from "playwright-core";

// Live: why swipers are not initialized — Swiper global, slider component state, slider script loaded, console.
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) logs.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message.slice(0, 160)}`));
const response = await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "load", timeout: 60000 });
const html = await response.text();
await page.waitForTimeout(2500);
const out = await page.evaluate(() => ({
  swiper_global: typeof window.Swiper,
  slider_defined: Boolean(customElements.get("slider-component")),
  sliders: [...document.querySelectorAll("slider-component")].slice(0, 4).map((s) => ({ state: s.dataset.state || null, has_instance: Boolean(s.swiper), attrs: [...s.attributes].map((a) => a.name).slice(0, 8) })),
  scripts: [...document.scripts].map((s) => s.src.split("/").pop().split("?")[0]).filter((n) => /slider|swiper|component/.test(n)),
}));
out.html_has_swiper_bundle = /Swiper \d+\.\d+\.\d+|new Swiper|swiper-bundle/.test(html);
out.html_swiper_inside_comment = (() => {
  const index = html.search(/Swiper \d+\.\d+\.\d+/);
  return index >= 0 ? html.lastIndexOf("{% comment %}", index) > html.lastIndexOf("{% endcomment %}", index) : null;
})();
out.console = logs.slice(0, 8);
await browser.close();
console.log(JSON.stringify(out, null, 1));
