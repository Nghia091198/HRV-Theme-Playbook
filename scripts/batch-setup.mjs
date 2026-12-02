import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { readFileSync } from "node:fs";

const configPath = process.argv.find((item) => item.startsWith("--config="))?.slice(9);
if (!configPath) {
  console.error("Dùng: node scripts/batch-setup.mjs --config=<setup.json> [--force]   setup.json: { from, to, resumeFrom, resumeName }");
  process.exit(1);
}
const { from: source, to: target, resumeFrom, resumeName } = JSON.parse(readFileSync(configPath, "utf8"));
mkdirSync(target, { recursive: true });
const force = process.argv.includes("--force");
const copied = [];
for (const name of readdirSync(source)) {
  const dest = join(target, name);
  if (existsSync(dest) && !force && ["manifest.json", "visual-spec.json", "products.json"].includes(name)) continue;
  copyFileSync(join(source, name), dest);
  copied.push(name);
}
if (resumeFrom && resumeName && (!existsSync(join(target, resumeName)) || force)) {
  copyFileSync(resumeFrom, join(target, resumeName));
  copied.push(resumeName);
}
console.log(JSON.stringify({ target, copied }));
