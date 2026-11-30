import { chromium } from "playwright-core";

// Read-only: inside the below-the-fold home sections, find descendants that are position:fixed, <dialog>, or overflow
// their section box (would be trapped / clipped by content-visibility: auto paint containment).
const SECTIONS = [".fox-hmb", ".fox-home-marquee", ".fox-lookbook", ".fox-product-story", ".fox-testimonial-product", ".fox-product-tabs", ".fox-countdown-section", ".fox-iwto-section", ".fox-featured-product", ".fox-hed", ".fox-image-compare-section", ".fox-latest-stories"];
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(2000);
const out = await page.evaluate((selectors) => selectors.map((selector) => {
  const section = document.querySelector(selector);
  if (!section) return { section: selector, missing: true };
  const box = section.getBoundingClientRect();
  const fixed = [];
  const dialogs = [];
  const overflowing = [];
  section.querySelectorAll("*").forEach((el) => {
    const s = getComputedStyle(el);
    const cls = `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(" ").filter(Boolean).slice(0, 2).join(".")}`;
    if (s.position === "fixed") fixed.push(cls);
    if (el.tagName === "DIALOG") dialogs.push(cls);
    const r = el.getBoundingClientRect();
    if (r.width > 0 && s.visibility !== "hidden" && s.display !== "none" && (r.top < box.top - 2 || r.bottom > box.bottom + 2) && overflowing.length < 4) overflowing.push(`${cls} (${Math.round(r.top - box.top)}…${Math.round(r.bottom - box.bottom)})`);
  });
  return { section: selector, fixed: [...new Set(fixed)], dialogs: [...new Set(dialogs)], overflow_vertical: overflowing };
}), SECTIONS);
await browser.close();
console.log(JSON.stringify(out, null, 1));
