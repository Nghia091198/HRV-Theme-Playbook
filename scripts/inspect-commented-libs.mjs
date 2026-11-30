import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Read-only: libraries (license banners) and <script> boundaries inside the commented Popper/Bootstrap region of
// plugins-js.liquid.
import { resolveThemeContext } from "./lib/theme-io.mjs";

const file = path.join(resolveThemeContext().themeDir, "snippets", "plugins-js.liquid");
const source = await readFile(file, "utf8");
const marker = "{% comment %}FOX: Popper + Bootstrap JS";
const labelAt = source.indexOf(marker);
if (labelAt < 0) throw new Error("commented region not found");
const start = source.indexOf("{% comment %}", labelAt + marker.length);
const end = source.indexOf("{% endcomment %}", start);
const region = source.slice(start, end);
const banners = [...region.matchAll(/\/\*[*!]?\s*\n?\s*\*?\s*([A-Z][\w.\- ]{2,40}?)\s+v?(\d+\.\d+\.\d+)/g)].map((m) => ({ at: m.index, lib: m[1].trim(), version: m[2] }));
const scripts = [...region.matchAll(/<script\b[^>]*>|<\/script>/g)].map((m) => ({ at: m.index, tag: m[0] }));
console.log(JSON.stringify({ region_kb: Math.round(region.length / 1024), banners, scripts, after_region: source.slice(end, end + 120).replace(/\s+/g, " ") }, null, 1));
