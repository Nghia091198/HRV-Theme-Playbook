import { chromium } from "playwright-core";

// Live, no side effects (every POST intercepted): contact page with two Haravan forms — no recaptchaElm error,
// each form gets its own token on submit.
const BASE = "https://tyt-kid.myharavan.com";
const browser = await chromium.launch({ channel: "chrome", headless: true });

async function submitOn(which) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  const posts = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.resourceType() === "document") {
      const body = new URLSearchParams(request.postData() || "");
      posts.push({ path: new URL(request.url()).pathname, token_length: (body.get("g-recaptcha-response") || "").length, form_type: body.get("form_type") });
      await route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>ok</body></html>" });
      return;
    }
    await route.continue();
  });
  await page.goto(`${BASE}/pages/lien-he`, { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(2500);
  const markup = await page.evaluate(() => ({
    wrapped_inline_scripts: [...document.scripts].filter((s) => s.textContent.startsWith("{let recaptchaElm=")).length,
    noscript_sources: document.querySelectorAll('form noscript[src*="recaptcha/api.js"]').length,
  }));
  if (which === "contact") {
    const form = page.locator("form:has(textarea)").first();
    for (const input of await form.locator("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea").all()) {
      const type = await input.getAttribute("type");
      await input.fill(type === "email" ? "test-fox@example.com" : type === "tel" ? "0900000000" : "Kiểm thử");
    }
    await form.locator("button[type=submit], input[type=submit]").first().click();
  } else {
    await page.locator("#FoxFooterEmail").fill("test-fox@example.com");
    await page.locator(".fox-footer__newsletter-button").click();
  }
  await page.waitForTimeout(6000);
  await page.close();
  return { which, markup, posts, errors };
}

const out = [await submitOn("contact"), await submitOn("footer")];
await browser.close();
console.log(JSON.stringify(out, null, 1));
