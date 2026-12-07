import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import { themeSlug, workspaceFile } from "./lib/playbook-io.mjs";
import { DEFAULT_VIEWPORT_WIDTH, FONT_PACKAGES, fontFaceCss } from "./lib/render-html.mjs";
import { DEFAULT_HIDE_SELECTORS, FONT_LOADED_KEY, REF_ATTRIBUTE, SPEC_DIR, STYLE_PROPERTIES, collectRefsInPage, compareSpec } from "./lib/design-fidelity.mjs";

const USAGE = "Dùng: --name=<slug> --spec --src=design/src/<mẫu>.html [--write] | --name=<slug> --compare --spec=design/spec/<mẫu>.json --map=<map.json> --url=<trang store> [--root=<ref>] [--shot=reports/units/<unit>-fidelity.jpg]";
const BROWSER_CHANNELS = Object.freeze(["chrome", "msedge", undefined]);
const VIEWPORT_HEIGHT = 900;
const SETTLE_MS = 1500;
const SHOT_GAP = 24;

const slug = themeSlug();
const has = (flag) => process.argv.includes(`--${flag}`);

async function launchBrowser() {
  const { chromium } = await import("playwright");
  for (const channel of BROWSER_CHANNELS) {
    try { return await chromium.launch({ channel, args: ["--allow-file-access-from-files"] }); } catch {}
  }
  throw new Error("Không mở được Chrome / Edge");
}

async function fontCss() {
  const parts = [];
  for (const pkg of FONT_PACKAGES) {
    const dir = path.join(ROOT, "node_modules", pkg.name);
    for (const file of pkg.files) parts.push(fontFaceCss(await readFile(path.join(dir, file), "utf8"), pathToFileURL(path.join(dir, "files")).href));
  }
  return parts.join("\n");
}

async function openDesign(browser, source) {
  const file = workspaceFile(slug, source);
  const html = await readFile(file, "utf8");
  const width = Number(/<body[^>]*data-width="(\d+)"/.exec(html)?.[1] ?? DEFAULT_VIEWPORT_WIDTH);
  const page = await browser.newPage({ viewport: { width, height: VIEWPORT_HEIGHT } });
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.addStyleTag({ content: await fontCss() });
  await page.evaluate(() => document.fonts.ready);
  return { page, width };
}

async function buildSpec(browser) {
  const source = argumentValue("src");
  if (!source) throw new Error(USAGE);
  const { page, width } = await openDesign(browser, source);
  const names = await page.$$eval(`[${REF_ATTRIBUTE}]`, (elements, attribute) => elements.map((element) => element.getAttribute(attribute)), REF_ATTRIBUTE);
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
  const selectors = Object.fromEntries(names.map((name) => [name, `[${REF_ATTRIBUTE}="${name}"]`]));
  const refs = await page.evaluate(collectRefsInPage, { selectors, properties: STYLE_PROPERTIES, fontLoadedKey: FONT_LOADED_KEY });
  const spec = { source, viewport: { width }, refs };
  const out = path.join(SPEC_DIR, `${path.basename(source, ".html")}.json`);
  if (has("write")) {
    await mkdir(path.dirname(workspaceFile(slug, out)), { recursive: true });
    await writeFile(workspaceFile(slug, out), `${JSON.stringify(spec, null, 1)}\n`);
  }
  console.log(JSON.stringify({ write: has("write"), out, viewport: width, refs: names.length, duplicates }, null, 1));
}

async function elementShot(page, selector) {
  const locator = page.locator(selector).first();
  if (!(await locator.count())) return null;
  return locator.screenshot({ type: "png" });
}

async function sideBySide(designShot, storeShot, out) {
  const sharp = (await import("sharp")).default;
  const [left, right] = await Promise.all([designShot, storeShot].map((buffer) => sharp(buffer).metadata()));
  const canvas = sharp({ create: { width: left.width + right.width + SHOT_GAP, height: Math.max(left.height, right.height), channels: 3, background: "#ffffff" } });
  const data = await canvas.composite([{ input: designShot, left: 0, top: 0 }, { input: storeShot, left: left.width + SHOT_GAP, top: 0 }]).jpeg({ quality: 82 }).toBuffer();
  await mkdir(path.dirname(workspaceFile(slug, out)), { recursive: true });
  await writeFile(workspaceFile(slug, out), data);
}

async function compare(browser) {
  const [specFile, mapFile, url] = ["spec", "map", "url"].map((name) => argumentValue(name));
  if (!specFile || !mapFile || !url) throw new Error(USAGE);
  const spec = JSON.parse(await readFile(workspaceFile(slug, specFile), "utf8"));
  const map = JSON.parse(await readFile(workspaceFile(slug, mapFile), "utf8"));
  const page = await browser.newPage({ viewport: { width: spec.viewport.width, height: VIEWPORT_HEIGHT } });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `${DEFAULT_HIDE_SELECTORS.join(",")}{display:none!important}` });
  await page.evaluate(async (settle) => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((resolve) => setTimeout(resolve, 80)); }
    scrollTo(0, 0);
    await document.fonts.ready;
    await new Promise((resolve) => setTimeout(resolve, settle));
  }, SETTLE_MS);
  const actual = await page.evaluate(collectRefsInPage, { selectors: map, properties: STYLE_PROPERTIES, fontLoadedKey: FONT_LOADED_KEY });
  const result = compareSpec(spec, actual, map);
  const shot = argumentValue("shot");
  const root = argumentValue("root");
  if (shot && root && map[root]) {
    const design = await openDesign(browser, spec.source);
    const [designShot, storeShot] = await Promise.all([elementShot(design.page, `[${REF_ATTRIBUTE}="${root}"]`), elementShot(page, map[root])]);
    if (designShot && storeShot) await sideBySide(designShot, storeShot, shot);
  }
  console.log(JSON.stringify({ url, viewport: spec.viewport.width, checked: result.checked, unmapped: result.unmapped, mismatchCount: result.mismatches.length, mismatches: result.mismatches, shot: shot || undefined }, null, 1));
  process.exitCode = result.mismatches.length || result.unmapped.length ? 2 : 0;
}

const browser = await launchBrowser();
try {
  if (has("spec") && !argumentValue("spec")) await buildSpec(browser);
  else if (has("compare")) await compare(browser);
  else console.error(USAGE);
} finally {
  await browser.close();
}
