import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Read-only: print the selectors removed from the theme's own CSS files (everything except utilities.min.css).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const log = JSON.parse(await readFile(path.join(root, "tmp", "critical-css-purge-report.json"), "utf8"));
const out = Object.fromEntries(Object.entries(log).filter(([file, removed]) => file !== "utilities.min.css" && removed.length));
out["utilities.min.css (mẫu 40)"] = (log["utilities.min.css"] || []).slice(0, 40);
console.log(JSON.stringify(out, null, 1));
