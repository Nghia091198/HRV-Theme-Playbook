import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

// Full-page captures of every page that has a settings group, for the settings guide images.
// Floating widgets hidden, popup suppressed, lazy content and reveal effects settled before capture.
// Usage: node capture-settings-pages.mjs [--only=01,07a]
const BASE = "https://tyt-kid.myharavan.com";
const PRODUCT = "quan-legging-chay-bo-tui-suon-fox-aw-20261112-01a1";
const CONTENT_PAGE = "/pages/about-us";
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "screenshots", "raw");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(/[,+]/);
const BATCHES = { 1: ["02", "03", "04a", "04b"], 2: ["05", "06", "07a", "07b"], 3: ["08a", "08b", "09", "10"], 4: ["11", "12", "13"], 5: ["14", "15"] };
const batch = BATCHES[process.argv.find((a) => a.startsWith("--batch="))?.slice(8)];

const JOBS = [
  { id: "01", name: "trang-chu", url: "/" },
  { id: "02", name: "trang-nhom-san-pham", url: "/collections/all" },
  { id: "03", name: "trang-san-pham", url: `/products/${PRODUCT}` },
  { id: "04a", name: "dang-nhap", url: "/account/login" },
  { id: "04b", name: "dang-ky", url: "/account/register" },
  { id: "05", name: "danh-sach-bai-viet", url: "/blogs/news" },
  { id: "06", name: "chi-tiet-bai-viet", url: "/blogs/news", firstArticle: true },
  { id: "07a", name: "mini-cart", url: "/collections/all", withCart: true, action: "mini-cart", viewport: true },
  { id: "07b", name: "trang-gio-hang", url: "/cart", withCart: true },
  { id: "08a", name: "dropdown-search", url: "/", action: "search-panel", viewport: true },
  { id: "08b", name: "trang-tim-kiem", url: "/search?q=legging&type=product" },
  { id: "09", name: "trang-noi-dung", url: "/pages/chinh-sach-doi-tra" },
  { id: "10", name: "trang-lien-he", url: "/pages/lien-he" },
  { id: "11", name: "trang-ve-chung-toi", url: `${CONTENT_PAGE}?view=about-us` },
  { id: "12", name: "trang-cong-nghe-chat-lieu", url: `${CONTENT_PAGE}?view=fabric-lab` },
  { id: "13", name: "trang-faq", url: `${CONTENT_PAGE}?view=faq` },
  { id: "14", name: "trang-yeu-thich", url: `${CONTENT_PAGE}?view=wishlist`, wishlist: true },
  { id: "15", name: "trang-huong-dan-chon-size", url: `${CONTENT_PAGE}?view=size-guide` },
];

const HIDE_CSS = `
  floating-contact, .fox-floating-contact, [class*="fox-float-"], recent-orders, newsletter-popup,
  translate-switcher, .fox-translate, [class*="translate-switcher"], fox-cursor, .fox-toc-anchor,
  [data-role="back-to-top"], .fox-back-to-top { display: none !important; }
  *, *::before, *::after { animation-duration: 1ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; transition-delay: 0s !important; scroll-behavior: auto !important; caret-color: transparent !important; }
`;

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(220);
  }
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    document.querySelectorAll("video").forEach((video) => { try { video.pause(); } catch {} });
    await Promise.all([...document.images].filter((img) => !img.complete).map((img) => new Promise((resolve) => { img.addEventListener("load", resolve, { once: true }); img.addEventListener("error", resolve, { once: true }); setTimeout(resolve, 8000); })));
    await Promise.all([...document.querySelectorAll("iframe")].map((frame) => new Promise((resolve) => { if (frame.dataset.loaded) return resolve(); frame.addEventListener("load", resolve, { once: true }); setTimeout(resolve, 8000); })));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
await mkdir(OUT, { recursive: true });
const results = [];
for (const job of JOBS) {
  if (only && !only.includes(job.id)) continue;
  if (batch && !batch.includes(job.id)) continue;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("fox-newsletter-popup", JSON.stringify({ shownAt: Date.now(), hideUntil: Date.now() + 365 * 864e5 }));
      sessionStorage.setItem("fox-recent-orders-off", "1");
    } catch {}
  });
  const page = await context.newPage();
  try {
    if (job.withCart || job.wishlist) {
      await page.goto(`${BASE}/products/${PRODUCT}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      if (job.withCart) {
        await page.evaluate(async () => {
          const product = await (await fetch(location.pathname + ".js")).json();
          const variant = product.variants.find((v) => v.available) || product.variants[0];
          await fetch("/cart/add.js", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: variant.id, quantity: 1 }) });
        });
      }
      if (job.wishlist) {
        await page.evaluate(async () => {
          const handles = [...new Set([...(await (await fetch("/collections/all/products.json?limit=6")).json()).products.map((p) => p.handle)])].slice(0, 4);
          localStorage.setItem("fox-wishlist", JSON.stringify(handles.map((handle) => ({ handle, addedAt: Date.now() }))));
        }).catch(() => {});
      }
    }
    let url = job.url;
    if (job.firstArticle) {
      await page.goto(`${BASE}/blogs/news`, { waitUntil: "domcontentloaded", timeout: 60000 });
      url = await page.evaluate(() => new URL([...document.querySelectorAll('a[href*="/blogs/news/"]')].map((a) => a.href).find((href) => !/\/tagged\//.test(href)) || location.href).pathname);
    }
    await page.goto(`${BASE}${url}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.addStyleTag({ content: HIDE_CSS });
    await settle(page);
    if (job.action === "mini-cart") {
      await page.locator('[data-action="open-cart"]').first().click();
      await page.waitForTimeout(2000);
    }
    if (job.action === "search-panel") {
      await page.locator(".js-open-search:visible").first().evaluate((button) => button.click());
      await page.waitForTimeout(800);
      await page.locator(".fox-search__input:visible").first().fill("legging");
      await page.waitForTimeout(3500);
    }
    const file = path.join(OUT, `${job.id}-${job.name}.png`);
    await page.screenshot({ path: file, fullPage: !job.viewport });
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    results.push({ file: path.basename(file), page_size: size.join("x"), kb: Math.round((await stat(file)).size / 1024), title: await page.title() });
  } catch (error) {
    results.push({ id: job.id, error: String(error?.message || error).slice(0, 160) });
  }
  await context.close();
}
await browser.close();
console.log(JSON.stringify({ out: OUT, results }, null, 1));
