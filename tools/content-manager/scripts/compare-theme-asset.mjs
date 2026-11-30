import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: compare theme files on the store (Admin API asset) with the local copies.
// Usage: node compare-theme-asset.mjs --key=templates/page.faq.liquid [--key=assets/page-faq.css]
const THEME_ID = 1001492566;
const { resolveThemeContext } = await import("../../../scripts/lib/theme-io.mjs");
const root = resolveThemeContext().themeDir;
const keys = process.argv.filter((a) => a.startsWith("--key=")).map((a) => a.slice(6));
const client = new HaravanClient();
const report = [];
for (const key of keys) {
  const local = (await readFile(path.join(root, key), "utf8")).replace(/\r\n/g, "\n");
  let remote = null;
  let error = null;
  try {
    const data = (await client.get(`/web/themes/${THEME_ID}/assets.json`, { "asset[key]": key })).data;
    remote = String(data?.asset?.value ?? "").replace(/\r\n/g, "\n");
  } catch (e) {
    error = String(e?.message || e).slice(0, 160);
  }
  const same = remote !== null && remote.trim() === local.trim();
  let firstDiff = null;
  if (remote !== null && !same) {
    const a = remote.split("\n");
    const b = local.split("\n");
    const line = a.findIndex((text, i) => text !== b[i]);
    firstDiff = { line: line + 1, store: (a[line] || "").slice(0, 120), local: (b[line] || "").slice(0, 120) };
  }
  report.push({ key, same, store_lines: remote?.split("\n").length ?? null, local_lines: local.split("\n").length, firstDiff, error });
}
console.log(JSON.stringify(report, null, 1));
