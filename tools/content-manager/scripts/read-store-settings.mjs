import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: settings values on the store (config/settings_data.json via Admin API) for keys starting with --prefix,
// next to the local copy. Usage: --prefix=fox_product_story_3_
const THEME_ID = 1001492566;
const prefix = process.argv.find((a) => a.startsWith("--prefix="))?.slice(9) || "fox_product_story_3_";
const localFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "FOX Fashion", "config", "settings_data.json");
const pick = (data) => {
  const current = typeof data.current === "string" ? data.presets?.[data.current] : data.current;
  return Object.fromEntries(Object.entries(current || data).filter(([key]) => key.startsWith(prefix)));
};
let store = null;
let error = null;
try {
  const response = await new HaravanClient().get(`/web/themes/${THEME_ID}/assets.json`, { "asset[key]": "config/settings_data.json" });
  store = pick(JSON.parse(response.data?.asset?.value || "{}"));
} catch (e) {
  error = String(e?.message || e).slice(0, 200);
}
const local = pick(JSON.parse(await readFile(localFile, "utf8")));
console.log(JSON.stringify({ prefix, store, local, error }, null, 1));
