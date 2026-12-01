import path from "node:path";

export const OUTPUT_FORMATS = Object.freeze({ ".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".ico": "ico" });
export const DEFAULT_JPEG_QUALITY = 82;
export const DEFAULT_VIEWPORT_WIDTH = 1440;
export const FULL_PAGE_TARGET = "body";

export const FONT_PACKAGES = Object.freeze([
  Object.freeze({ name: "@fontsource/playfair-display", family: "Playfair Display", files: Object.freeze(["400.css", "600.css", "700.css", "400-italic.css"]) }),
  Object.freeze({ name: "@fontsource/be-vietnam-pro", family: "Be Vietnam Pro", files: Object.freeze(["400.css", "500.css", "600.css"]) }),
  Object.freeze({ name: "@fontsource/inter", family: "Inter", files: Object.freeze(["500.css", "700.css"]) }),
]);
export const FONT_FAMILIES = Object.freeze(FONT_PACKAGES.map((pkg) => pkg.family));

const ICO_HEADER_BYTES = 6;
const ICO_ENTRY_BYTES = 16;
const ICO_MAX_SIZE = 256;

export function outputFormat(file) {
  const format = OUTPUT_FORMATS[path.extname(file).toLowerCase()];
  if (!format) throw new Error(`"${file}": chỉ hỗ trợ ${Object.keys(OUTPUT_FORMATS).join(", ")}.`);
  return format;
}

function parseDimensions(spec, file) {
  if (!spec) return {};
  const match = /^(\d+)(?:x(\d+))?$/.exec(spec);
  if (!match) throw new Error(`"${file}": kích thước "@${spec}" phải dạng N hoặc WxH.`);
  const width = Number(match[1]);
  return { width, height: match[2] ? Number(match[2]) : width };
}

export function parseIcoSizes(spec, file) {
  const sizes = String(spec || "").split(",").filter(Boolean).map(Number);
  if (!sizes.length || sizes.some((size) => !Number.isInteger(size) || size < 1 || size > ICO_MAX_SIZE)) {
    throw new Error(`"${file}": .ico cần danh sách cỡ 1–${ICO_MAX_SIZE}, vd "@16,32,48".`);
  }
  return sizes;
}

export function parseOutSpec(spec) {
  return String(spec).trim().split(/\s+/).filter(Boolean).map((entry) => {
    const [file, size] = entry.split("@");
    const format = outputFormat(file);
    if (format === "ico") return { file, format, sizes: parseIcoSizes(size, file) };
    return { file, format, ...parseDimensions(size, file) };
  });
}

export function listDeclaredOutputs(html) {
  return [...html.matchAll(/data-out="([^"]+)"/g)].flatMap((match) => parseOutSpec(match[1]));
}

export function fontFaceCss(packageCss, filesDirUrl) {
  return packageCss.replaceAll("url(./files/", `url(${filesDirUrl.replace(/\/$/, "")}/`);
}

export function buildIco(images) {
  const sorted = [...images].sort((a, b) => a.size - b.size);
  const header = Buffer.alloc(ICO_HEADER_BYTES);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sorted.length, 4);
  let offset = ICO_HEADER_BYTES + ICO_ENTRY_BYTES * sorted.length;
  const entries = sorted.map(({ size, png }) => {
    const entry = Buffer.alloc(ICO_ENTRY_BYTES);
    const side = size >= ICO_MAX_SIZE ? 0 : size;
    entry.writeUInt8(side, 0);
    entry.writeUInt8(side, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...sorted.map(({ png }) => png)]);
}
