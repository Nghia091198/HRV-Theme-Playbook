import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const themeId = arg("theme");
const out = arg("out");
if (!themeId || !out) {
  console.error("Dùng: node scripts/haravan-settings-pull.mjs --theme=<theme id> --out=<file.json>");
  process.exit(1);
}
const token = process.env.HARAVAN_ACCESS_TOKEN?.trim();
if (!token) {
  console.error("Thiếu HARAVAN_ACCESS_TOKEN");
  process.exit(1);
}
const url = `https://apis.haravan.com/web/themes/${themeId}/assets.json?asset[key]=${encodeURIComponent("config/settings_data.json")}`;
const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, signal: AbortSignal.timeout(60_000) });
const text = await response.text();
if (!response.ok) {
  console.error(JSON.stringify({ ok: false, status: response.status, body: text.slice(0, 200) }));
  process.exit(1);
}
const { asset } = JSON.parse(text);
const data = JSON.parse(asset.value);
const target = resolve(out);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ ok: true, theme: themeId, keys: Object.keys(data.current || {}).length, updated_at: asset.updated_at, out: target }));
