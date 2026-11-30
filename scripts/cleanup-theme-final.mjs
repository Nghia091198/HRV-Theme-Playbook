import { mkdir, readdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Final cleanup of the theme folder: list temp / error / log / backup files and folders (dry run), or with --write
// move them out of the theme into tmp/cleanup-final/<same relative path> (recoverable, nothing hard-deleted).
// Also lists entries outside the Haravan theme structure, for review only (never moved).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const theme = path.join(root, "FOX Fashion");
const target = path.join(root, "tmp", "cleanup-final");
const THEME_DIRS = new Set(["assets", "config", "layout", "locales", "snippets", "templates"]);
const JUNK_FILE = /(\.(tmp|err|log|bak|bakup|backup|orig|swp)$|~$|^\.DS_Store$|^Thumbs\.db$|temp)/i;
const JUNK_DIR = /^(tmp|temp|\.tmp|backup|backups|bak)$/i;

const junk = [];
const outside = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(theme, full);
    const top = rel.split(path.sep)[0];
    if (dir === theme && !THEME_DIRS.has(entry.name) && !JUNK_DIR.test(entry.name) && !JUNK_FILE.test(entry.name)) {
      outside.push(`${rel}${entry.isDirectory() ? path.sep : ""}`);
      continue;
    }
    if (entry.isDirectory()) {
      if (JUNK_DIR.test(entry.name)) { junk.push({ rel, dir: true }); continue; }
      if (THEME_DIRS.has(top) || dir !== theme) await walk(full);
    } else if (JUNK_FILE.test(entry.name)) {
      junk.push({ rel, kb: Math.round((await stat(full)).size / 1024) });
    }
  }
}
await walk(theme);

const report = { junk, outside_theme_structure: outside };
if (process.argv.includes("--write")) {
  for (const item of junk) {
    const destination = path.join(target, item.rel);
    await mkdir(path.dirname(destination), { recursive: true });
    await rename(path.join(theme, item.rel), destination);
  }
  report.moved_to = target;
}
console.log(JSON.stringify(report, null, 1));
