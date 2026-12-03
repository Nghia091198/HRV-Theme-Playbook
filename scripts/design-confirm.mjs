import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const slug = arg("name");
if (!slug) {
  console.error("Dùng: node scripts/design-confirm.mjs --name=<slug> [--archive] [--dry]");
  process.exit(1);
}
const dry = process.argv.includes("--dry");
const archiveRest = process.argv.includes("--archive");
const themeRoot = resolve("themes", slug);
const designDir = join(themeRoot, "design");
const confirmedDir = join(themeRoot, "design-confirmed");
const archiveDir = join(designDir, "archive");
const manifestPath = join(designDir, "confirmed.json");
if (!existsSync(manifestPath)) {
  console.error(`Thiếu ${manifestPath}. Ghi mẫu đã chốt vào design/confirmed.json trước (02.4).`);
  process.exit(1);
}
const { items } = JSON.parse(readFileSync(manifestPath, "utf8"));
const pad = (value) => String(value).padStart(2, "0");
const moves = [];
const missing = [];
const rows = [];

items.forEach((item, index) => {
  const prefix = `${pad(index + 1)}-${item.slug}`;
  const targets = item.files.map((file, fileIndex) => ({
    source: file,
    target: item.files.length > 1 ? `${prefix}-${fileIndex + 1}.jpg` : `${prefix}.jpg`,
  }));
  for (const { source, target } of targets) {
    const from = join(designDir, source);
    const to = join(confirmedDir, target);
    if (existsSync(from)) moves.push({ from, to });
    else if (!existsSync(to)) missing.push(source);
  }
  const files = targets.length ? targets.map(({ target }) => `[${target}](${target})`).join("<br>") : "—";
  const sources = targets.length ? targets.map(({ source }) => `\`${source}\``).join("<br>") : "—";
  rows.push(`| ${pad(index + 1)} | ${item.page} | ${item.choice} | ${files} | ${sources} | ${item.note || ""} |`);
});

if (missing.length) {
  console.error(JSON.stringify({ ok: false, missing }, null, 1));
  process.exit(1);
}

const readme = [
  "# Mẫu thiết kế đã chốt",
  "",
  "Mỗi trang / khối một file, đánh số theo thứ tự dựng. Lời user và ghi chú chi tiết: `../design/choices.md`.",
  "Mẫu không chọn nằm ở `../design/archive/`.",
  "",
  "| # | Trang / khối | Mẫu chốt | File | Tên gốc | Ghi chú |",
  "|---|---|---|---|---|---|",
  ...rows,
  "",
].join("\n");

const rest = archiveRest
  ? readdirSync(designDir).filter((file) => file.toLowerCase().endsWith(".jpg") && !moves.some(({ from }) => from === join(designDir, file)))
  : [];

if (!dry) {
  mkdirSync(confirmedDir, { recursive: true });
  for (const { from, to } of moves) renameSync(from, to);
  writeFileSync(join(confirmedDir, "README.md"), readme, "utf8");
  if (rest.length) {
    mkdirSync(archiveDir, { recursive: true });
    for (const file of rest) renameSync(join(designDir, file), join(archiveDir, file));
  }
}
console.log(JSON.stringify({ ok: true, dry, confirmed: moves.length, archived: rest.length, folder: confirmedDir }, null, 1));
