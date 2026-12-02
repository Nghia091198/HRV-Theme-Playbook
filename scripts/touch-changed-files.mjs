import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { themeSlug } from "./lib/playbook-io.mjs";

const slug = themeSlug();
const theme = join("themes", slug, "theme");
const base = "base-theme";
const TEXT_FILE = /\.(liquid|json|css|js|svg|txt|md)$/i;

async function list(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.filter((entry) => !entry.name.startsWith(".")).map((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? list(path) : [path];
  }));
  return nested.flat();
}

const readOrNull = (path) => readFile(path).catch(() => null);
const normalize = (path, root) => relative(root, path).replaceAll("\\", "/");

const themeFiles = await list(theme);
const changed = [];
const binaryChanged = [];
for (const path of themeFiles) {
  const rel = normalize(path, theme);
  const mine = await readFile(path);
  const original = await readOrNull(join(base, rel));
  if (original && original.equals(mine)) continue;
  if (!TEXT_FILE.test(rel)) {
    binaryChanged.push(rel);
    continue;
  }
  const text = mine.toString("utf8");
  const toggled = text.endsWith("\n\n") ? text.slice(0, -1) : `${text}\n`;
  await writeFile(path, toggled);
  changed.push(rel);
}

const themeSet = new Set(themeFiles.map((path) => normalize(path, theme)));
const removed = (await list(base)).map((path) => normalize(path, base)).filter((rel) => !themeSet.has(rel));

console.log(JSON.stringify({ touched: changed.length, binaryChangedNotTouched: binaryChanged, removedVersusBase: removed, files: changed }, null, 1));
