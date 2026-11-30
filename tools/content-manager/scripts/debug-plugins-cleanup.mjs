import { chromium } from "playwright-core";

// Live: after commenting out Popper/Bootstrap/jQuery UI and merging cpn-header.css into header.css —
// JS errors, header styling, cpn-header.css request, HTML size, per page.
const BASE = "https://tyt-kid.myharavan.com";
const PAGES = ["/", "/collections/all", "/products/quan-legging-chay-bo-tui-suon-fox-aw-20261112-01a1", "/cart", "/account/login", "/account/register", "/pages/lien-he"];
const browser = await chromium.launch({ channel: "chrome", headless: true });
const out = [];
for (const url of PAGES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  const css = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 140)));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|recaptcha|net::ERR/i.test(m.text())) errors.push(`console: ${m.text().slice(0, 140)}`); });
  page.on("request", (r) => { if (/cpn-header\.css|header\.css/.test(r.url())) css.push(r.url().split("/").pop().split("?")[0]); });
  const response = await page.goto(`${BASE}${url}`, { waitUntil: "load", timeout: 60000 });
  const html = await response.text();
  await page.waitForTimeout(2500);
  const header = await page.evaluate(() => {
    const el = document.querySelector(".fox-header, header, .main-header");
    if (!el) return null;
    const s = getComputedStyle(el);
    return { tag: el.className.split(" ")[0] || el.tagName, height: Math.round(el.getBoundingClientRect().height), position: s.position, background: s.backgroundColor };
  });
  out.push({
    url,
    html_kb: Math.round(html.length / 1024),
    bootstrap_in_html: html.includes("Bootstrap v4.5.2"),
    jquery_ui_in_html: html.includes("jQuery UI - v1.13.2"),
    bootstrap_loaded: await page.evaluate(() => typeof window.bootstrap !== "undefined" || typeof window.jQuery?.fn?.modal === "function"),
    header_css_requests: [...new Set(css)],
    header,
    errors: errors.slice(0, 4),
  });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
