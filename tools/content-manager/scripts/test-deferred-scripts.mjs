import { chromium } from "playwright-core";

// Live home (mobile): deferred scripts (type="fox/deferred") not fetched before load; after load every custom element
// in the page is defined, sliders are ready when scrolled to, the mini cart opens. Lists JS errors.
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 160)}`); });
await page.goto("https://tyt-kid.myharavan.com/", { waitUntil: "commit", timeout: 90000 });
await page.waitForFunction(() => document.readyState !== "loading", null, { timeout: 60000 });
const early = await page.evaluate(() => ({
  pending_scripts: document.querySelectorAll('script[type="fox/deferred"]').length,
  js_requests_so_far: performance.getEntriesByType("resource").filter((r) => /\/14\/[^/]+\.js/.test(r.name)).map((r) => r.name.split("/").pop().split("?")[0]),
}));
await page.waitForLoadState("load");
await page.waitForTimeout(4000);
await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
await page.waitForTimeout(1000);
const late = await page.evaluate(() => {
  const tags = [...new Set([...document.querySelectorAll("*")].map((el) => el.tagName.toLowerCase()).filter((t) => t.includes("-")))];
  return {
    pending_scripts_left: document.querySelectorAll('script[type="fox/deferred"]').length,
    custom_elements: tags.length,
    undefined_elements: tags.filter((t) => !customElements.get(t)),
    sliders_ready: [...document.querySelectorAll("slider-component")].filter((s) => s.dataset.state === "ready").length,
  };
});
const cartButton = page.locator("[data-action='open-cart'], .js-open-cart").first();
let miniCart = "không có nút giỏ hàng";
if (await cartButton.count()) {
  await cartButton.tap();
  await page.waitForTimeout(1200);
  miniCart = await page.evaluate(() => {
    const cart = document.querySelector("mini-cart");
    return cart ? `open=${cart.hasAttribute("data-open") || cart.getAttribute("aria-hidden") === "false" || cart.classList.contains("is-open")}` : "không có mini-cart";
  });
}
await browser.close();
console.log(JSON.stringify({ before_load: { pending: early.pending_scripts, theme_js_requested: early.js_requests_so_far }, after_load: late, mini_cart: miniCart, errors }, null, 1));
