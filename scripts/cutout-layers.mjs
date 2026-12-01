import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { argumentValue } from "./lib/theme-io.mjs";
import { themeSlug, workspaceFile } from "./lib/playbook-io.mjs";
import { DEFAULT_SATURATION_MIN, lowerEllipseMaskSvg, minAlpha, polygonMaskSvg, saturationAlpha } from "./lib/image-layers.mjs";

const MEDIAN_SIZE = 5;
const EDGE_BLUR = 1.2;

const slug = themeSlug();
const configArgument = argumentValue("config");
if (!configArgument) {
  console.error("Thiếu --config=<file .layers.json trong themes/<slug>/>.");
  process.exit(1);
}
const config = JSON.parse(await readFile(workspaceFile(slug, configArgument), "utf8"));
const write = process.argv.includes("--write");

if (!write) {
  console.log(JSON.stringify({ mode: "xem trước (thêm --write để tách lớp)", source: config.source, outputs: config.outputs }, null, 1));
  process.exit(0);
}

const { default: sharp } = await import("sharp");
const source = sharp(workspaceFile(slug, config.source)).removeAlpha();
const { data: pixels, info } = await source.raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const single = { raw: { width, height, channels: 1 } };

async function singleChannel(pipeline) {
  const data = new Uint8Array(await pipeline.toColourspace("b-w").raw().toBuffer());
  if (data.length !== width * height) throw new Error(`Mặt nạ có ${data.length} điểm, cần ${width * height} (sai số kênh).`);
  return data;
}

async function rasterMask(svg) {
  return singleChannel(sharp(Buffer.from(svg)).resize(width, height).flatten({ background: "#000000" }).blur(EDGE_BLUR));
}

async function smooth(alpha) {
  return singleChannel(sharp(Buffer.from(alpha), single).median(MEDIAN_SIZE).blur(EDGE_BLUR));
}

let subject = await smooth(saturationAlpha(pixels, channels, config.saturationMin ?? DEFAULT_SATURATION_MIN));
if (config.lowerEllipse) subject = minAlpha(subject, await rasterMask(lowerEllipseMaskSvg(config.lowerEllipse, width, height)));

const layers = { back: subject };
if (config.frontPolygon) layers.front = minAlpha(subject, await rasterMask(polygonMaskSvg(config.frontPolygon, width, height)));

const written = [];
for (const [name, alpha] of Object.entries(layers)) {
  const target = config.outputs?.[name];
  if (!target) continue;
  let image = sharp(pixels, { raw: { width, height, channels } }).joinChannel(Buffer.from(alpha), single);
  if (config.width) image = image.resize(config.width);
  const data = await image.png({ compressionLevel: 9 }).toBuffer();
  const destination = workspaceFile(slug, target);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, data);
  written.push({ layer: name, file: target, bytes: data.length });
}
console.log(JSON.stringify({ written }, null, 1));
