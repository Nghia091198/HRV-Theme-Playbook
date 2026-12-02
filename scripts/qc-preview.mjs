import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const config = JSON.parse(readFileSync(`themes/${arg("theme") || "fox-specialty"}/content-prompts/jobs/${arg("config") || "p1-loop"}.config.json`, "utf8"));
const sharp = createRequire(import.meta.url)(config.sharp);
const manifest = JSON.parse(readFileSync(join(config.root, "manifest.json"), "utf8"));
const keys = process.argv.filter((item) => item.startsWith("--key=")).map((item) => item.slice(6));
const out = `themes/.preview/${arg("name") || "qc-preview"}.jpg`;

const files = keys.map((entry) => {
  const [item, sid, variant] = entry.split(".");
  const key = `${item}/${sid}`;
  const scene = manifest.scenes[key];
  if (!scene) throw new Error(`Không có cảnh ${key}`);
  if (variant === "ref") return scene.superseded_images?.at(-1)?.path || scene.reference_path;
  if (variant) return join(config.root, "raw", item, `${sid}-new-try${variant}.png`);
  if (!scene.path) throw new Error(`${key} chưa có ảnh đạt`);
  return scene.path;
});
const cell = { width: 448, height: 560 };
const columns = Math.min(4, files.length);
const rows = Math.ceil(files.length / columns);
const tiles = await Promise.all(files.map(async (file, index) => ({
  input: await sharp(file).resize(cell.width, cell.height, { fit: "cover" }).toBuffer(),
  left: (index % columns) * cell.width,
  top: Math.floor(index / columns) * cell.height,
})));
mkdirSync(join(out, ".."), { recursive: true });
await sharp({ create: { width: columns * cell.width, height: rows * cell.height, channels: 3, background: "#ffffff" } })
  .composite(tiles).jpeg({ quality: 82 }).toFile(out);
console.log(JSON.stringify({ out, files: files.length }));
