import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const arg = (name, fallback = "") => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || fallback;
const host = arg("host");
const themeId = arg("themeid");
const path = arg("path", "/");
if (!host) {
  console.error("Thiếu --host=<shop>.myharavan.com (tuỳ chọn --themeid=<id> để xem theme chưa xuất bản, vd -1 cho theme đang sửa; --path=/).");
  process.exit(1);
}

const url = new URL(path, `https://${host}`);
if (themeId) url.searchParams.set("themeid", themeId);
const viewports = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1100", width: 1100, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
];

const measure = () => {
  const box = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { left: Math.round(rect.left), right: Math.round(rect.right), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) };
  };
  const visible = (element) => Boolean(element) && getComputedStyle(element).display !== "none" && element.getBoundingClientRect().width > 0;
  const header = document.querySelector("header-component");
  const logo = document.querySelector(".fox-header__logo");
  const navStart = document.querySelector(".fox-header__nav--start");
  const navEnd = document.querySelector(".fox-header__nav--end");
  const logoBox = box(logo);
  const topbar = document.querySelector(".block-topbar");
  return {
    split: header?.dataset.navSplit,
    paged: Boolean(document.querySelector(".fox-header__nav[data-paged]")),
    barHeight: box(document.querySelector(".fox-header__bar"))?.height,
    logo: logoBox,
    logoCenterOffset: logoBox ? Math.round(logoBox.left + logoBox.width / 2 - window.innerWidth / 2) : null,
    navStartItems: navStart ? Array.from(navStart.querySelectorAll(":scope > .fox-menu > .fox-menu__item")).filter(visible).map((item) => item.dataset.menuTitle) : [],
    navEndItems: navEnd ? Array.from(navEnd.querySelectorAll(":scope > .fox-menu > .fox-menu__item")).filter(visible).map((item) => item.dataset.menuTitle) : [],
    navStartVisible: visible(navStart),
    navEndVisible: visible(navEnd),
    menuToggleVisible: visible(document.querySelector(".fox-header__menu-toggle")),
    cartLabelVisible: visible(document.querySelector(".fox-header-action__label")),
    actions: Array.from(document.querySelectorAll(".fox-header__actions > *")).filter(visible).map((item) => item.getAttribute("aria-label") || item.className),
    overlapLogoNav: Boolean(navStart && logoBox && visible(navStart) && box(navStart).right > logoBox.left) || Boolean(navEnd && logoBox && visible(navEnd) && box(navEnd).left < logoBox.right),
    topbar: topbar ? { height: box(topbar).height, slides: topbar.querySelectorAll(".swiper-slide").length, background: getComputedStyle(topbar.querySelector(".topbar")).backgroundColor } : null,
    headerBackground: getComputedStyle(document.querySelector(".fox-header__bar")).backgroundColor,
    fontTitle: getComputedStyle(document.documentElement).getPropertyValue("--base-font-title").trim(),
    fontBody: getComputedStyle(document.documentElement).getPropertyValue("--base-font").trim(),
    hasSizeGuide: Boolean(document.querySelector("[data-size-guide-open], size-guide")),
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
  };
};

await mkdir("output", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const result = { url: url.toString(), viewports: {} };
const errors = [];
try {
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    page.on("pageerror", (error) => errors.push(`${viewport.name}: ${error.message}`));
    await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2500);
    const atTop = await page.evaluate(measure);
    await page.screenshot({ path: `output/header-${viewport.name}.jpg`, type: "jpeg", quality: 70, clip: { x: 0, y: 0, width: viewport.width, height: Math.min(260, viewport.height) } });
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(800);
    const sticky = await page.evaluate(() => ({ fixed: document.querySelector("header-component")?.hasAttribute("data-fixed"), top: Math.round(document.querySelector(".fox-header__bar").getBoundingClientRect().top) }));
    result.viewports[viewport.name] = { ...atTop, sticky };
    await page.close();
  }
} finally {
  await browser.close();
}
result.jsErrors = errors;
await writeFile("output/debug-header.json", JSON.stringify(result, null, 1));
console.log(JSON.stringify(result, null, 1));
