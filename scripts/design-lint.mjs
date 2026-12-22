import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import { DEFAULT_VIEWPORT_WIDTH, FONT_PACKAGES, fontFaceCss } from "./lib/render-html.mjs";
import { GRID_ATTRIBUTE, RULES, SECTION_ATTRIBUTE, STATE_ATTRIBUTE, calibrationReport, collectMockup, evaluate, hexPalette } from "./lib/design-lint.mjs";

const USAGE = "Dùng: --html=<file .html> [--only=<chuỗi trong data-out>] [--expect=<expect.json>] [--json] | --calibrate=<calibration.json>";
const BROWSER_CHANNELS = Object.freeze(["chrome", "msedge", undefined]);
const VIEWPORT_HEIGHT = 900;
const OUT_ATTRIBUTE = "data-out";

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

async function resolveExpectations(source, baseDir) {
  const raw = source.expect ?? source;
  const expectations = { ...raw };
  if (raw.paletteFrom) expectations.palette = [...(raw.palette || []), ...hexPalette(await readFile(path.resolve(baseDir, raw.paletteFrom), "utf8"))];
  return expectations;
}

async function lintFile(browser, css, htmlFile, only) {
  const html = await readFile(htmlFile, "utf8");
  const width = Number(/<body[^>]*data-width="(\d+)"/.exec(html)?.[1] ?? DEFAULT_VIEWPORT_WIDTH);
  const page = await browser.newPage({ viewport: { width, height: VIEWPORT_HEIGHT } });
  await page.goto(pathToFileURL(htmlFile).href, { waitUntil: "load" });
  await page.addStyleTag({ content: css });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => (image.complete ? null : new Promise((resolve) => { image.onload = image.onerror = resolve; }))));
  });
  const outs = await page.$$eval(`[${OUT_ATTRIBUTE}]`, (elements, attribute) => elements.map((element) => element.getAttribute(attribute)), OUT_ATTRIBUTE);
  const mockups = [];
  for (const out of outs.filter((value) => !only || value.includes(only))) {
    const rootSelector = `[${OUT_ATTRIBUTE}="${out.replaceAll('"', '\\"')}"]`;
    const data = await page.evaluate(collectMockup, { rootSelector, sectionAttribute: SECTION_ATTRIBUTE, gridAttribute: GRID_ATTRIBUTE, stateAttribute: STATE_ATTRIBUTE });
    mockups.push({ out, data });
  }
  await page.close();
  return mockups;
}

function summarize(out, data, verdict) {
  const failed = Object.entries(verdict.checks).filter(([, check]) => check.pass === false).map(([id, check]) => `${RULES[id].title}: ${check.detail}`);
  return { out, score: verdict.score, sections: data.sections.length, failed };
}

async function single(browser, css) {
  const htmlFile = path.resolve(ROOT, argumentValue("html"));
  const expectFile = argumentValue("expect");
  const expectations = expectFile ? await resolveExpectations(JSON.parse(await readFile(path.resolve(ROOT, expectFile), "utf8")), path.dirname(path.resolve(ROOT, expectFile))) : {};
  const mockups = await lintFile(browser, css, htmlFile, argumentValue("only"));
  const results = mockups.map(({ out, data }) => {
    const verdict = evaluate(data, expectations);
    return process.argv.includes("--json") ? { out, ...verdict, data: { ...data, texts: undefined } } : summarize(out, data, verdict);
  });
  console.log(JSON.stringify(results, null, 1));
}

async function calibrate(browser, css) {
  const file = path.resolve(ROOT, argumentValue("calibrate"));
  const config = JSON.parse(await readFile(file, "utf8"));
  const groups = [];
  for (const group of config.groups) {
    const expectations = await resolveExpectations(group.expect || {}, path.dirname(file));
    const items = [];
    for (const item of group.items) {
      const [mockup] = await lintFile(browser, css, path.resolve(ROOT, item.html), item.only);
      if (!mockup) { items.push({ ...item, score: -1, failed: ["không tìm thấy data-out"] }); continue; }
      const verdict = evaluate(mockup.data, expectations);
      items.push({ only: item.only, verdict: item.verdict, ...summarize(mockup.out, mockup.data, verdict), out: undefined });
    }
    groups.push({ id: group.id, items });
  }
  const report = calibrationReport(groups.map((group, index) => ({ ...group, auto: config.groups[index].auto })));
  console.log(JSON.stringify({ agreement: `${report.filter((row) => row.agrees).length}/${report.filter((row) => !row.manual).length}`, report, groups }, null, 1));
  process.exitCode = report.every((row) => row.manual || row.agrees) ? 0 : 2;
}

if (!argumentValue("html") && !argumentValue("calibrate")) {
  console.error(USAGE);
  process.exit(1);
}
const browser = await launchBrowser();
try {
  const css = await fontCss();
  if (argumentValue("calibrate")) await calibrate(browser, css);
  else await single(browser, css);
} finally {
  await browser.close();
}
