import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import { themeSlug, workspaceFile, workspacePaths } from "./lib/playbook-io.mjs";
import {
  DEFAULT_JPEG_QUALITY, DEFAULT_VIEWPORT_WIDTH, FONT_FAMILIES, FONT_PACKAGES, FULL_PAGE_TARGET, buildIco, fontFaceCss, listDeclaredOutputs, parseOutSpec,
} from "./lib/render-html.mjs";

const SOURCE_DIRS = Object.freeze([path.join("design", "src"), path.join("brand", "src")]);
const BROWSER_CHANNELS = Object.freeze(["chrome", "msedge", undefined]);
const TRANSPARENT = Object.freeze({ r: 0, g: 0, b: 0, alpha: 0 });

const slug = themeSlug();
const write = process.argv.includes("--write");
const { workspace } = workspacePaths(slug);

async function sourceFiles() {
  const single = argumentValue("src");
  if (single) return [workspaceFile(slug, single)];
  const found = [];
  for (const dir of SOURCE_DIRS) {
    const entries = await readdir(path.join(workspace, dir)).catch(() => []);
    found.push(...entries.filter((name) => name.endsWith(".html")).sort().map((name) => path.join(workspace, dir, name)));
  }
  return found;
}

async function fontCss() {
  const parts = [];
  for (const pkg of FONT_PACKAGES) {
    const dir = path.join(ROOT, "node_modules", pkg.name);
    for (const file of pkg.files) parts.push(fontFaceCss(await readFile(path.join(dir, file), "utf8"), pathToFileURL(path.join(dir, "files")).href));
  }
  return parts.join("\n");
}

async function launchBrowser() {
  const { chromium } = await import("playwright");
  const failures = [];
  for (const channel of BROWSER_CHANNELS) {
    try {
      return await chromium.launch({ channel, args: ["--allow-file-access-from-files"] });
    } catch (error) {
      failures.push(`${channel ?? "playwright"}: ${error.message.split("\n")[0]}`);
    }
  }
  throw new Error(`Không mở được trình duyệt (cần Chrome hoặc Edge):\n${failures.join("\n")}`);
}

async function encode(sharp, buffer, output, quality) {
  if (output.format === "ico") {
    const images = await Promise.all(output.sizes.map(async (size) => ({ size, png: await sharp(buffer).resize(size, size, { fit: "contain", background: TRANSPARENT }).png().toBuffer() })));
    return buildIco(images);
  }
  let pipeline = sharp(buffer);
  if (output.width) pipeline = pipeline.resize(output.width, output.height, { fit: "contain", background: TRANSPARENT });
  if (output.format === "jpeg") return pipeline.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: true }).toBuffer();
  return pipeline.png({ compressionLevel: 9 }).toBuffer();
}

async function renderFile(browser, sharp, css, file) {
  const html = await readFile(file, "utf8");
  const width = Number(/<body[^>]*data-width="(\d+)"/.exec(html)?.[1] ?? DEFAULT_VIEWPORT_WIDTH);
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.addStyleTag({ content: css });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => (image.complete ? null : new Promise((resolve) => { image.onload = image.onerror = resolve; }))));
  });
  const targets = await page.$$eval("[data-out]", (elements) => elements.map((element, index) => {
    element.setAttribute("data-render-index", String(index));
    return { index, spec: element.getAttribute("data-out"), tag: element.tagName.toLowerCase(), quality: element.getAttribute("data-quality") };
  }));
  const fonts = await page.evaluate((families) => {
    const loaded = [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/["']/g, ""));
    return Object.fromEntries(families.map((family) => [family, loaded.includes(family)]));
  }, FONT_FAMILIES);
  const missingImages = await page.$$eval("img", (images) => images.filter((image) => !image.naturalWidth).map((image) => image.getAttribute("src")));
  const rendered = [];
  for (const target of targets) {
    const shot = target.tag === FULL_PAGE_TARGET
      ? await page.screenshot({ fullPage: true, type: "png" })
      : await page.locator(`[data-render-index="${target.index}"]`).screenshot({ omitBackground: true, type: "png" });
    for (const output of parseOutSpec(target.spec)) {
      const data = await encode(sharp, shot, output, Number(target.quality) || DEFAULT_JPEG_QUALITY);
      const destination = workspaceFile(slug, output.file);
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, data);
      rendered.push({ file: output.file, bytes: data.length });
    }
  }
  await page.close();
  return { rendered, fonts, missingImages };
}

const files = await sourceFiles();
if (!files.length) {
  console.error(`Không có file HTML trong ${SOURCE_DIRS.map((dir) => `themes/${slug}/${dir}`).join(", ")}.`);
  process.exit(1);
}

if (!write) {
  const plan = await Promise.all(files.map(async (file) => ({ source: path.relative(workspace, file), outputs: listDeclaredOutputs(await readFile(file, "utf8")).map((output) => output.file) })));
  console.log(JSON.stringify({ mode: "xem trước (thêm --write để render)", plan }, null, 1));
} else {
  const { default: sharp } = await import("sharp");
  const css = await fontCss();
  const browser = await launchBrowser();
  try {
    const result = [];
    for (const file of files) result.push({ source: path.relative(workspace, file), ...(await renderFile(browser, sharp, css, file)) });
    console.log(JSON.stringify(result, null, 1));
  } finally {
    await browser.close();
  }
}
