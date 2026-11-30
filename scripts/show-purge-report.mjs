import { readFile } from "node:fs/promises";
import path from "node:path";
import { resolveThemeContext } from "./lib/theme-io.mjs";

const UTILITIES_FILE = "utilities.min.css";
const UTILITIES_SAMPLE_SIZE = 40;

const log = JSON.parse(await readFile(path.join(resolveThemeContext().tmpDir, "critical-css-purge-report.json"), "utf8"));
const out = Object.fromEntries(Object.entries(log).filter(([file, removed]) => file !== UTILITIES_FILE && removed.length));
out[`${UTILITIES_FILE} (mẫu ${UTILITIES_SAMPLE_SIZE})`] = (log[UTILITIES_FILE] || []).slice(0, UTILITIES_SAMPLE_SIZE);
console.log(JSON.stringify(out, null, 1));
