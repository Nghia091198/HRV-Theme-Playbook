import { chromium } from "playwright-core";

// Live, no side effects: POSTs to /account/contact are intercepted (never reach Haravan). Checks the deferred
// reCAPTCHA: nothing loaded on page load, loaded on focus, token present and one request per submit (footer + popup).
const BASE = "https://tyt-kid.myharavan.com";
const browser = await chromium.launch({ channel: "chrome", headless: true });

async function run(label, prepare, submit) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(prepare);
  const page = await context.newPage();
  const recaptcha = [];
  const posts = [];
  page.on("request", (r) => { if (/recaptcha\/api\.js|recaptcha__/.test(r.url())) recaptcha.push(r.url().split("?")[0].split("/").pop()); });
  await page.route("**/account/contact**", async (route) => {
    if (route.request().method() === "POST") {
      const body = new URLSearchParams(route.request().postData() || "");
      posts.push({ token: (body.get("g-recaptcha-response") || "").length, email: body.get("contact[email]") });
      await route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>ok</body></html>" });
      return;
    }
    await route.continue();
  });
  await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(4000);
  const before = { recaptcha_requests: recaptcha.length, noscript_in_forms: await page.evaluate(() => document.querySelectorAll('form noscript[src*="recaptcha/api.js"]').length), script_in_forms: await page.evaluate(() => document.querySelectorAll('form script[src*="recaptcha"]').length) };
  const result = await submit(page);
  await page.waitForTimeout(5000);
  await context.close();
  return { label, before, ...result, recaptcha_loaded_after: recaptcha.length > 0, posts };
}

const out = [];
out.push(await run("footer", () => { try { localStorage.setItem("fox-newsletter-popup", String(Date.now() + 864e5)); } catch {} }, async (page) => {
  const input = page.locator("#FoxFooterEmail");
  await input.scrollIntoViewIfNeeded();
  await input.fill("test-fox@example.com");
  await page.locator(".fox-footer__newsletter-button").click();
  return {};
}));
out.push(await run("popup", () => { try { localStorage.removeItem("fox-newsletter-popup"); } catch {} }, async (page) => {
  if (!(await page.locator("newsletter-popup .fox-np__form").count())) return { skipped: "popup đang ở chế độ banner, không có form" };
  await page.waitForSelector("newsletter-popup dialog[open] .fox-np__form input[type='email']", { timeout: 15000 });
  await page.locator("newsletter-popup .fox-np__form input[type='email']").fill("test-fox@example.com");
  await page.locator("newsletter-popup [data-np-submit]").click();
  await page.waitForTimeout(4000);
  return { popup_view: await page.evaluate(() => document.querySelector("newsletter-popup")?.dataset.view || null) };
}));
await browser.close();
console.log(JSON.stringify(out, null, 1));
