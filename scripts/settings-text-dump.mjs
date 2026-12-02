import { readFile } from "node:fs/promises";

const prefixes = process.argv.filter((item) => item.startsWith("--prefix=")).map((item) => item.slice(9)).filter(Boolean);
const data = JSON.parse(await readFile("themes/fox-specialty/theme/config/settings_data.json", "utf8")).current;
for (const [key, value] of Object.entries(data)) {
  if (!prefixes.some((prefix) => key.startsWith(prefix))) continue;
  if (typeof value !== "string" || !value || /^https?:|^\/\/|^#[0-9a-f]{3,8}$/i.test(value)) continue;
  console.log(`${key}=${value.replace(/\s+/g, " ").slice(0, 60)}`);
}
