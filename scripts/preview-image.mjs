import { readFile } from "node:fs/promises";
import { argumentValue } from "./lib/theme-io.mjs";
import { themeSlug, workspaceFile } from "./lib/playbook-io.mjs";

const DEFAULT_PREVIEW_WIDTH = 480;
const PREVIEW_QUALITY = 70;

const slug = themeSlug();
const fileArgument = argumentValue("file");
if (!fileArgument) {
  console.error("Cần --file=<ảnh trong themes/<slug>/>; tuỳ chọn --width, --top, --height (cắt theo pixel gốc).");
  process.exit(1);
}

const { default: sharp } = await import("sharp");
const width = Number(argumentValue("width")) || DEFAULT_PREVIEW_WIDTH;
let image = sharp(await readFile(workspaceFile(slug, fileArgument)));
const { width: sourceWidth, height: sourceHeight } = await image.metadata();
const top = Number(argumentValue("top")) || 0;
const height = Number(argumentValue("height")) || sourceHeight - top;
image = image.extract({ left: 0, top, width: sourceWidth, height: Math.min(height, sourceHeight - top) });
if (process.argv.includes("--alpha-bands")) {
  const { data, info } = await image.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bands = 10;
  const rowsPerBand = Math.ceil(info.height / bands);
  const coverage = Array.from({ length: bands }, (_, band) => {
    let opaque = 0;
    let total = 0;
    for (let row = band * rowsPerBand; row < Math.min(info.height, (band + 1) * rowsPerBand); row += 1) {
      for (let column = 0; column < info.width; column += 1) {
        total += 1;
        if (data[(row * info.width + column) * info.channels + info.channels - 1] > 127) opaque += 1;
      }
    }
    return `${Math.round((opaque / Math.max(total, 1)) * 100)}%`;
  });
  console.log(JSON.stringify({ file: fileArgument, sourceWidth, sourceHeight, opaqueByBand: coverage }));
  process.exit(0);
}
const data = await image.resize(width).flatten({ background: "#8899aa" }).jpeg({ quality: PREVIEW_QUALITY }).toBuffer();
console.log(JSON.stringify({ file: fileArgument, sourceWidth, sourceHeight, previewBytes: data.length }));
console.log(data.toString("base64"));
