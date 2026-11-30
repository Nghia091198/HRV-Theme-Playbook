import { chromium } from "playwright-core";

// Read-only: DOM element count per area of the home page (top-level sections in main, header parts, hidden
// drawers / templates / svg sprite) right after load, mobile viewport.
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(1500);
const out = await page.evaluate(() => {
  const count = (el) => (el ? el.getElementsByTagName("*").length + 1 : 0);
  const label = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${typeof el.className === "string" && el.className ? "." + el.className.split(" ").filter(Boolean).slice(0, 2).join(".") : ""}`;
  const rows = [];
  const main = document.querySelector("#MainContent, main");
  [...document.body.children].forEach((child) => {
    if (child === main || child.contains(main)) return;
    rows.push({ area: label(child), elements: count(child) });
  });
  if (main) [...main.children].forEach((child) => rows.push({ area: `main > ${label(child)}`, elements: count(child) }));
  const detail = (selector) => [...document.querySelectorAll(selector)].reduce((s, el) => s + count(el), 0);
  return {
    total: document.getElementsByTagName("*").length,
    biggest: rows.sort((a, b) => b.elements - a.elements).slice(0, 18),
    inside: {
      svg_symbols_sprite: detail("svg[style*='display: none'], svg[style*='display:none']"),
      product_cards: `${document.querySelectorAll("product-card").length} thẻ, ${detail("product-card")} phần tử`,
      swatches: detail(".pro-swatch, .fox-swatch, [class*='swatch']"),
      templates: detail("template"),
      header_mega: detail(".fox-menu__mega"),
    },
  };
});
await browser.close();
console.log(JSON.stringify(out, null, 1));
