import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Read-only: which utility classes of utilities.min.css are used anywhere in the theme (Liquid, JS, settings data).
// Reports how much of the file could be dropped. A class counts as used when it appears as a whole token anywhere,
// including inside JS strings and settings values.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const theme = path.join(root, "FOX Fashion");
const css = await readFile(path.join(root, "src", "fox-fashion", "critical-css", "utilities.min.css"), "utf8");

let corpus = "";
for (const dir of ["layout", "templates", "snippets", "assets", "config"]) {
  for (const name of await readdir(path.join(theme, dir))) {
    if (!/\.(liquid|js|json|html)$/.test(name)) continue;
    if (/^(jquery|flatpickr|swiper|lazysizes|toast-notify)/i.test(name)) continue;
    corpus += `\n${await readFile(path.join(theme, dir, name), "utf8")}`;
  }
}
for (const name of await readdir(path.join(root, "src", "fox-fashion", "critical-css"))) {
  if (name !== "utilities.min.css") corpus += `\n${await readFile(path.join(root, "src", "fox-fashion", "critical-css", name), "utf8")}`;
}

const classNames = [...new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*(?:\\:[\w-]+)*)/g)].map((m) => m[1].replace(/\\/g, "")))];
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const used = [];
const unused = [];
for (const name of classNames) {
  const pattern = new RegExp(`(^|[^\\w-])${escape(name)}($|[^\\w-])`);
  (pattern.test(corpus) ? used : unused).push(name);
}

const rules = [];
const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
let depth = 0;
let start = 0;
let media = "";
for (let index = 0; index < text.length; index += 1) {
  const char = text[index];
  if (char === "{") {
    const head = text.slice(start, index).trim();
    if (depth === 0 && head.startsWith("@")) media = head;
    else rules.push({ head, open: index });
    depth += 1;
    start = index + 1;
  } else if (char === "}") {
    depth -= 1;
    if (depth === 0) media = "";
    const last = rules[rules.length - 1];
    if (last && last.close === undefined && last.open < index) { last.close = index; last.media = media; }
    start = index + 1;
  }
}
const unusedSet = new Set(unused);
let droppableBytes = 0;
let droppableRules = 0;
for (const rule of rules) {
  if (rule.close === undefined) continue;
  const names = [...rule.head.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);
  if (names.length && names.every((name) => unusedSet.has(name))) {
    droppableRules += 1;
    droppableBytes += rule.close - rule.open + rule.head.length + 1;
  }
}
console.log(JSON.stringify({
  file_kb: Math.round(css.length / 1024),
  classes: classNames.length,
  used: used.length,
  unused: unused.length,
  rules_total: rules.length,
  rules_droppable: droppableRules,
  droppable_kb: Math.round(droppableBytes / 1024),
  used_sample: used.slice(0, 60),
}, null, 1));
