import { chromium } from "playwright-core";

// Live: which critical.css the store serves (fixed build keeps the Swiper bullet rules) and the state of every
// swiper on the page (initialized, slide sizes, bullets, navigation buttons).
const target = process.argv.find((a) => a.startsWith("--page="))?.slice(7) || "/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
await page.goto(`https://tyt-kid.myharavan.com${target}`, { waitUntil: "load", timeout: 60000 });
await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 200)); } window.scrollTo(0, 0); });
await page.waitForTimeout(1500);
const out = await page.evaluate(async () => {
  const link = [...document.querySelectorAll("link")].find((l) => l.href.includes("critical.css"));
  const css = link ? await (await fetch(link.href, { cache: "no-store" })).text() : "";
  const swipers = [...document.querySelectorAll(".swiper")].filter((s) => s.getClientRects().length).map((s) => {
    const slides = [...s.querySelectorAll(":scope > .swiper-wrapper > .swiper-slide")];
    const widths = slides.slice(0, 4).map((slide) => Math.round(slide.getBoundingClientRect().width));
    const bullet = s.parentElement?.querySelector(".swiper-pagination-bullet") || s.querySelector(".swiper-pagination-bullet");
    const host = s.closest("slider-component, [class*='fox-']");
    return {
      host: host ? (host.className || host.tagName).toString().split(" ")[0] : null,
      initialized: s.classList.contains("swiper-initialized"),
      wrapper_display: getComputedStyle(s.querySelector(".swiper-wrapper") || s).display,
      slides: slides.length,
      first_widths: widths,
      bullet: bullet ? `${Math.round(bullet.getBoundingClientRect().width)}x${Math.round(bullet.getBoundingClientRect().height)} ${getComputedStyle(bullet).display}` : null,
    };
  });
  return {
    critical_version: link?.href.split("?")[1],
    critical_kb: Math.round(css.length / 1024),
    has_bullet_rule: css.includes(".swiper-pagination-bullet"),
    has_button_reset: /(^|[,}])\s*button\s*[,{]/.test(css),
    swipers,
  };
});
out.errors = errors;
await browser.close();
console.log(JSON.stringify(out, null, 1));
