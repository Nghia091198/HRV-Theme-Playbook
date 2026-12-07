import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const argument = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const url = argument("url");
const name = argument("name");
const outDir = argument("out") || "reports/screens";
const onlyDevice = argument("device");
if (!/^https:\/\//.test(url) || !/^[a-z0-9-]+$/.test(name)) throw new Error("Cần --url=<https://…> và --name=<chữ-thường-gạch-nối>");

const IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const DEVICES = [
  { name: "desktop", options: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  { name: "mobile", options: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: IPHONE_UA } },
];
const WARM_UP_PAUSE_MS = 300;
const SEGMENT_PAUSE_MS = 1200;
const IMAGE_WAIT_MS = 6000;
const SETTLE_MS = 2500;
const NEWSLETTER_HIDDEN_FOR_MS = 7 * 24 * 60 * 60 * 1000;
const PINNED_MARK = "data-capture-pinned";
const UNSTUCK_MARK = "data-capture-unstuck";

const scrollTo = (page, y) =>
  page.evaluate((top) => {
    window.scrollTo({ top, behavior: "instant" });
    return window.scrollY;
  }, y);

const pageHeight = (page) => page.evaluate(() => document.documentElement.scrollHeight);

async function warmUp(page) {
  const step = await page.evaluate(() => window.innerHeight);
  for (let top = 0; top < (await pageHeight(page)); top += step) {
    await scrollTo(page, top);
    await page.waitForTimeout(WARM_UP_PAUSE_MS);
  }
  await scrollTo(page, 0);
  await page.waitForTimeout(SETTLE_MS);
}

async function hideOverlays(page) {
  await page.addStyleTag({
    content: "html { scroll-behavior: auto !important; overflow-anchor: none !important; } *, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; }",
  });
  await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
    document.querySelectorAll("recent-orders, newsletter-popup").forEach((node) => { node.style.display = "none"; });
  });
}

async function unstickElements(page) {
  await page.evaluate((mark) => {
    document.querySelectorAll("body *").forEach((node) => {
      if (getComputedStyle(node).position === "sticky") node.setAttribute(mark, "");
    });
    const style = document.createElement("style");
    style.textContent = `[${mark}] { position: relative !important; top: auto !important; bottom: auto !important; }`;
    document.head.append(style);
  }, UNSTUCK_MARK);
}

async function hidePinnedElements(page) {
  await page.evaluate((mark) => {
    document.querySelectorAll("body *").forEach((node) => {
      if (getComputedStyle(node).position === "fixed") node.setAttribute(mark, "");
    });
    if (!document.getElementById("capture-pinned-style")) {
      const style = document.createElement("style");
      style.id = "capture-pinned-style";
      style.textContent = `[${mark}], [${mark}] * { opacity: 0 !important; visibility: hidden !important; transition: none !important; animation: none !important; }`;
      document.head.append(style);
    }
  }, PINNED_MARK);
}

async function waitForVisibleImages(page) {
  await page
    .waitForFunction(
      () =>
        Array.from(document.images).every((image) => {
          const box = image.getBoundingClientRect();
          const inView = box.bottom > 0 && box.top < window.innerHeight && box.width > 0;
          return !inView || (image.complete && image.naturalWidth > 0);
        }),
      null,
      { timeout: IMAGE_WAIT_MS },
    )
    .catch(() => {});
}

async function capture(browser, device) {
  const scale = device.options.deviceScaleFactor;
  const context = await browser.newContext(device.options);
  await context.addInitScript((hiddenUntil) => {
    try {
      window.localStorage.setItem("fox-newsletter-popup", String(hiddenUntil));
      window.sessionStorage.setItem("fox-recent-orders-off", "1");
    } catch {}
  }, Date.now() + NEWSLETTER_HIDDEN_FOR_MS);
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load", timeout: 90000 });
    await hideOverlays(page);
    await warmUp(page);
    await hideOverlays(page);
    await unstickElements(page);

    const viewportHeight = device.options.viewport.height;
    const segments = [];
    let target = 0;
    let height = await pageHeight(page);
    while (target < height) {
      await scrollTo(page, Math.min(target, height - viewportHeight));
      await page.waitForTimeout(SEGMENT_PAUSE_MS);
      await waitForVisibleImages(page);
      if (segments.length > 0) await hidePinnedElements(page);
      const top = await page.evaluate(() => window.scrollY);
      segments.push({ top, input: await page.screenshot({ type: "png" }) });
      height = await pageHeight(page);
      if (top + viewportHeight >= height) break;
      target = top + viewportHeight;
    }

    const file = join(outDir, `${name}-${device.name}.png`);
    await sharp({
      create: { width: device.options.viewport.width * scale, height: height * scale, channels: 3, background: "#ffffff" },
      limitInputPixels: false,
    })
      .composite(segments.map((segment) => ({ input: segment.input, left: 0, top: Math.round(segment.top * scale) })))
      .png({ compressionLevel: 9 })
      .toFile(file);
    return { device: device.name, file, cssWidth: device.options.viewport.width, cssHeight: height, scale, segments: segments.length };
  } finally {
    await context.close();
  }
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const results = [];
  for (const device of DEVICES.filter((item) => !onlyDevice || item.name === onlyDevice)) results.push(await capture(browser, device));
  console.log(JSON.stringify({ url, results }, null, 1));
} finally {
  await browser.close();
}
