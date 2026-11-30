import { chromium } from "playwright-core";

// Live: deferred videos on the home page (mobile). MP4 requests before/after load, skeleton state, story videos.
const BASE = "https://tyt-kid.myharavan.com";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await context.addInitScript(() => { try { localStorage.setItem("fox-newsletter-popup", JSON.stringify({ shownAt: Date.now(), hideUntil: Date.now() + 864e5 })); } catch {} });
const page = await context.newPage();
const mp4 = [];
let loaded = false;
page.on("request", (r) => { if (/\.mp4/i.test(r.url())) mp4.push({ after_load: loaded, file: r.url().split("/").pop().split("?")[0].slice(-34) }); });
page.on("load", () => { loaded = true; });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
const early = await page.evaluate(() => {
  const frame = document.querySelector("heroslider [data-video-frame]");
  return {
    slide_frame: Boolean(frame),
    skeleton_visible: frame ? getComputedStyle(frame, "::before").opacity : null,
    slide_video_src_at_start: frame?.querySelector("video")?.getAttribute("src") || null,
    defer_src_present: Boolean(frame?.querySelector("video[data-defer-src]")),
  };
});
await page.waitForLoadState("load");
await page.waitForTimeout(9000);
const late = await page.evaluate(async () => {
  const frame = document.querySelector("heroslider [data-video-frame]");
  const video = frame?.querySelector("video");
  const js = [...document.scripts].map((s) => s.src).find((s) => s.includes("cpn-slider-media"));
  const text = js ? await (await fetch(js, { cache: "no-store" })).text() : "";
  return {
    store_js_has_defer: text.includes("attachSource"),
    slide_video_src: video?.currentSrc ? video.currentSrc.split("/").pop().slice(-30) : null,
    slide_video_playing: video ? !video.paused && video.readyState >= 2 : null,
    frame_ready: frame?.classList.contains("is-video-ready"),
    skeleton_opacity: frame ? getComputedStyle(frame, "::before").opacity : null,
    story_cards_with_src: [...document.querySelectorAll(".fox-product-story__media video")].filter((v) => v.getAttribute("src")).length,
    story_frames: document.querySelectorAll(".fox-product-story__media[data-video-frame]").length,
  };
});
await browser.close();
console.log(JSON.stringify({ early, late, mp4_requests: mp4, errors }, null, 1));
