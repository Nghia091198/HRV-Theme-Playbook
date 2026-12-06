import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveThemeContext } from "./lib/theme-io.mjs";

const context = resolveThemeContext();
const theme = context.themeDir;
const assets = path.join(theme, "assets");
const sourceDir = context.criticalCssDir;
const contentCorpusPath = path.join(context.tmpDir, "content-corpus.txt");
const purgeReportPath = path.join(context.tmpDir, "critical-css-purge-report.json");
const dirFor = (file) => (BUNDLE.includes(file) ? sourceDir : assets);

const BUNDLE = ["utilities.min.css", "breadcrumb.css", "style-global.scss.liquid", "section.css", "button.css", "cpn-form-controls.css", "cpn-slider.css", "media-progress.css", "scroll-style.css", "header.css", "product-card.css", "wishlist.css"];
const LOAD_ORDER = ["utilities.min.css", "breadcrumb.css", "style-global.scss.liquid", "section.css", "button.css", "link-effect.css", "cpn-overlay.css", "cpn-form-controls.css", "cpn-modal.css", "cpn-popover.css", "product.css", "floating-contact.css", "quick-view.css", "cpn-slider.css", "media-progress.css", "scroll-style.css", "effect-cursor.css", "cpn-offcanvas.css", "header.css", "mini-account.css", "footer.css", "product-card.css", "tabs.css", "accordion.css", "menu-accordion.css", "expand-content.css", "search-panel.css", "translate-switcher.css", "wishlist.css"];

function parse(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  let nested = false;
  const walk = (chunk, media) => {
    let index = 0;
    while (index < chunk.length) {
      const open = chunk.indexOf("{", index);
      if (open < 0) break;
      const head = chunk.slice(index, open).trim();
      let depth = 1;
      let cursor = open + 1;
      while (cursor < chunk.length && depth) {
        if (chunk[cursor] === "{") depth += 1;
        else if (chunk[cursor] === "}") depth -= 1;
        cursor += 1;
      }
      const body = chunk.slice(open + 1, cursor - 1);
      if (/^@(media|supports|container)/.test(head)) walk(body, `${media}${head.replace(/\s+/g, " ")} | `);
      else if (!head.startsWith("@")) {
        if (body.includes("{")) nested = true;
        const props = new Set(body.split(";").map((d) => d.split(":")[0].trim().toLowerCase()).filter((p) => p && !p.includes("{")));
        const selectors = [];
        let level = 0;
        let current = "";
        for (const char of head) {
          if (char === "(" || char === "[") level += 1;
          if (char === ")" || char === "]") level -= 1;
          if (char === "," && level === 0) { selectors.push(current); current = ""; } else current += char;
        }
        selectors.push(current);
        selectors.map((s) => s.trim().replace(/\s+/g, " ")).filter(Boolean).forEach((selector) => rules.push({ key: `${media}${selector}`, props }));
      }
      index = cursor;
    }
  };
  walk(text, "");
  return { rules, nested };
}

const sources = {};
for (const file of LOAD_ORDER) sources[file] = await readFile(path.join(dirFor(file), file), "utf8").catch(() => null);
const missing = LOAD_ORDER.filter((file) => sources[file] === null);

const scss = BUNDLE.map((file) => {
  const text = sources[file] ?? "";
  const parsed = parse(text);
  const issues = [];
  if (/^\s*\$[\w-]+\s*:/m.test(text)) issues.push("biến $");
  if (/@(mixin|include|extend)\b/.test(text)) issues.push("@mixin/@include/@extend");
  if (/\{%|\{\{/.test(text)) issues.push("Liquid");
  if (parsed.nested) issues.push("lồng quy tắc");
  return issues.length ? { file, issues } : null;
}).filter(Boolean);

const themeFiles = [];
for (const dir of ["layout", "templates", "snippets", "assets"]) {
  for (const name of await readdir(path.join(theme, dir))) if (/\.(liquid|js)$/.test(name)) themeFiles.push(path.join(dir, name));
}
const references = [];
for (const file of BUNDLE) {
  const needle = file.replace(".scss.liquid", ".scss.css");
  for (const rel of themeFiles) {
    if (rel.endsWith("head_styles.liquid")) continue;
    const text = await readFile(path.join(theme, rel), "utf8");
    if (text.includes(needle)) references.push({ file, used_in: rel });
  }
}

const parsedAll = Object.fromEntries(LOAD_ORDER.map((file) => [file, parse(sources[file] ?? "").rules]));
const conflicts = [];
const firstIndex = LOAD_ORDER.indexOf(BUNDLE[0]);
for (const member of BUNDLE) {
  const memberIndex = LOAD_ORDER.indexOf(member);
  const between = LOAD_ORDER.slice(firstIndex + 1, memberIndex).filter((file) => !BUNDLE.includes(file));
  for (const other of between) {
    const otherRules = parsedAll[other];
    for (const rule of parsedAll[member]) {
      for (const candidate of otherRules) {
        if (candidate.key !== rule.key) continue;
        const shared = [...rule.props].filter((prop) => candidate.props.has(prop));
        if (shared.length) conflicts.push({ moved: member, now_before: other, selector: rule.key, properties: shared });
      }
    }
  }
}

const report = { missing, scss_issues: scss, other_references: references, cascade_conflicts: conflicts.slice(0, 40), conflict_count: conflicts.length };

const CONTENT_SAFELIST = /^(text-(left|center|right|justify)|img-fluid|table|table-(responsive|bordered|striped|sm)|embed-responsive.*)$/;
const HARAVAN_SAFELIST = /^(errors?|current|page|deco|prev|next|pagination|selector-wrapper|single-option-selector|rte|note|form-success|form-error|swiper.*|lazy.*|toast.*)$/;

async function themeCorpus() {
  let corpus = "";
  for (const dir of ["layout", "templates", "snippets", "assets", "config"]) {
    for (const name of await readdir(path.join(theme, dir))) {
      if (!/\.(liquid|js|json|html)$/.test(name) || /\.(s?css)\.liquid$/.test(name) || /^(jquery|flatpickr|swiper|lazysizes|toast-notify)/i.test(name)) continue;
      corpus += `\n${await readFile(path.join(theme, dir, name), "utf8")}`;
    }
  }
  corpus += `\n${await readFile(contentCorpusPath, "utf8").catch(() => "")}`;
  return corpus;
}

function usageChecker(corpus, safelist) {
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cache = new Map();
  return (name) => {
    if (cache.has(name)) return cache.get(name);
    let used = safelist.test(name) || HARAVAN_SAFELIST.test(name) || new RegExp(`(^|[^\\w-])${escape(name)}($|[^\\w-])`).test(corpus);
    if (!used) {
      const parts = name.split(/(?<=-)/);
      for (let cut = parts.length - 1; cut > 0 && !used; cut -= 1) {
        const prefix = parts.slice(0, cut).join("");
        used = [`${prefix}{{`, `${prefix}\${`, `${prefix}' +`, `${prefix}" +`, `${prefix}{%`].some((token) => corpus.includes(token));
      }
    }
    cache.set(name, used);
    return used;
  };
}

function purge(css, isUsed, removed) {
  let out = "";
  let index = 0;
  const closeOf = (open) => {
    let depth = 0;
    for (let cursor = open; cursor < css.length; cursor += 1) {
      if (css[cursor] === "{") depth += 1;
      else if (css[cursor] === "}") { depth -= 1; if (depth === 0) return cursor; }
    }
    return css.length - 1;
  };
  while (index < css.length) {
    const open = css.indexOf("{", index);
    if (open < 0) { out += css.slice(index); break; }
    const head = css.slice(index, open);
    const close = closeOf(open);
    const trimmed = head.trim();
    if (/^@(media|supports)/.test(trimmed)) {
      const inner = purge(css.slice(open + 1, close), isUsed, removed);
      if (inner.trim()) out += `${head}{${inner}}`;
    } else if (trimmed.startsWith("@")) {
      out += css.slice(index, close + 1);
    } else {
      const selectors = [];
      let level = 0;
      let current = "";
      for (const char of trimmed) {
        if (char === "(" || char === "[") level += 1;
        if (char === ")" || char === "]") level -= 1;
        if (char === "," && level === 0) { selectors.push(current); current = ""; } else current += char;
      }
      selectors.push(current);
      const alive = selectors.filter((selector) => {
        const names = [...selector.replace(/:not\([^)]*\)/g, "").matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);
        return !names.length || names.some(isUsed);
      });
      const dead = selectors.filter((selector) => !alive.includes(selector));
      if (dead.length) removed.push(...dead.map((selector) => selector.trim().replace(/\s+/g, " ")));
      if (alive.length === selectors.length) out += css.slice(index, close + 1);
      else if (alive.length) out += `${alive.map((selector) => selector.trim()).join(",")}${css.slice(open, close + 1)}`;
    }
    index = close + 1;
  }
  return out;
}

function aboveFoldFilter(css, used) {
  const tagOk = (tag) => used.tags.has(tag) || ["html", "body", ":root", "*"].includes(tag);
  const keepSelector = (selector) => {
    const plain = selector.replace(/:not\([^)]*\)/g, "").replace(/::?[\w-]+(\([^)]*\))?/g, "");
    const classes = [...plain.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);
    const ids = [...plain.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);
    const attrs = [...plain.matchAll(/\[\s*([\w:-]+)/g)].map((m) => m[1]);
    const tags = [...plain.replace(/\[[^\]]*\]/g, "").matchAll(/(?:^|[\s>+~])([a-z][a-z0-9-]*)/g)].map((m) => m[1]);
    return classes.every((name) => used.classes.has(name)) && ids.every((name) => used.ids.has(name))
      && attrs.every((name) => used.attrs.has(name)) && tags.every(tagOk);
  };
  let out = "";
  let index = 0;
  const closeOf = (open) => {
    let depth = 0;
    for (let cursor = open; cursor < css.length; cursor += 1) {
      if (css[cursor] === "{") depth += 1;
      else if (css[cursor] === "}") { depth -= 1; if (depth === 0) return cursor; }
    }
    return css.length - 1;
  };
  while (index < css.length) {
    const open = css.indexOf("{", index);
    if (open < 0) break;
    const head = css.slice(index, open).trim();
    const close = closeOf(open);
    if (/^@(media|supports)/.test(head)) {
      const inner = aboveFoldFilter(css.slice(open + 1, close), used);
      if (inner.trim()) out += `${head}{${inner}}`;
    } else if (/^@(font-face|keyframes|-webkit-keyframes)/.test(head)) {
      out += css.slice(index, close + 1).trim();
    } else if (!head.startsWith("@")) {
      const selectors = [];
      let level = 0;
      let current = "";
      for (const char of head) {
        if (char === "(" || char === "[") level += 1;
        if (char === ")" || char === "]") level -= 1;
        if (char === "," && level === 0) { selectors.push(current); current = ""; } else current += char;
      }
      selectors.push(current);
      const alive = selectors.map((selector) => selector.trim().replace(/\s+/g, " ")).filter((selector) => selector && keepSelector(selector));
      if (alive.length) out += `${alive.join(",")}{${css.slice(open + 1, close).trim()}}`;
    }
    index = close + 1;
  }
  return out;
}

const corpus = await themeCorpus();
const NO_SAFELIST = /^$/;
const utilityCheck = usageChecker(corpus, CONTENT_SAFELIST);
const themeCheck = usageChecker(corpus, NO_SAFELIST);
const purgeLog = {};
report.purge = {};
for (const file of BUNDLE) {
  const before = sources[file].replace(/\/\*[\s\S]*?\*\//g, "");
  const removed = [];
  const after = purge(before, file === "utilities.min.css" ? utilityCheck : themeCheck, removed);
  sources[file] = after;
  purgeLog[file] = removed;
  report.purge[file] = { before_kb: Math.round(before.length / 1024 * 10) / 10, after_kb: Math.round(after.length / 1024 * 10) / 10, rules_removed: removed.length };
}

const INLINE = { file: "style-index.css", snippet: "critical-index-style.liquid" };
const inlineSource = await readFile(path.join(sourceDir, INLINE.file), "utf8").catch(() => null);
if (inlineSource === null) report.inline = `thiếu ${INLINE.file} trong src`;
else if (/\{\{|\{%/.test(inlineSource)) throw new Error(`${INLINE.file} contains Liquid; cannot inline as-is`);
const eol = "\n";
const bundle = BUNDLE.map((file) => sources[file].trim()).join(eol + eol) + eol;
const currentBundle = await readFile(path.join(assets, "critical.css"), "utf8").catch(() => "");
const normalizeLineEndings = (text) => text.replace(/\r\n?/g, "\n");
report.drift = normalizeLineEndings(currentBundle) !== normalizeLineEndings(bundle);
if (report.drift) {
  const builtLines = normalizeLineEndings(bundle).split("\n");
  const currentLines = normalizeLineEndings(currentBundle).split("\n");
  const firstDiff = builtLines.findIndex((line, index) => line !== currentLines[index]);
  report.drift_detail = {
    built_lines: builtLines.length,
    current_lines: currentLines.length,
    differing_lines: builtLines.filter((line, index) => line !== currentLines[index]).length,
    first_diff_line: firstDiff + 1,
    built: builtLines[firstDiff]?.slice(0, 160),
    current: currentLines[firstDiff]?.slice(0, 160),
  };
}
const aboveFoldOutputs = [];
for (const name of (await readdir(sourceDir)).filter((file) => /^above-fold-[\w-]+\.json$/.test(file)).sort()) {
  const key = name.replace(/^above-fold-|\.json$/g, "");
  const list = JSON.parse(await readFile(path.join(sourceDir, name), "utf8"));
  const used = Object.fromEntries(["classes", "ids", "tags", "attrs"].map((field) => [field, new Set(list[field] ?? [])]));
  let source = bundle;
  for (const file of list.files ?? []) {
    const extra = await readFile(path.join(assets, file), "utf8").catch(() => null);
    if (extra === null) throw new Error(`${name}: thiếu assets/${file}`);
    if (/\{\{|\{%/.test(extra)) throw new Error(`${name}: assets/${file} có Liquid`);
    source += eol + extra.replace(/\/\*[\s\S]*?\*\//g, "");
  }
  const css = aboveFoldFilter(source, used).replace(/\s*\n\s*/g, "");
  const snippet = `critical-${key}-atf.liquid`;
  aboveFoldOutputs.push({ snippet, css });
  report.above_fold ??= {};
  report.above_fold[key] = { snippet, kb: Math.round(Buffer.byteLength(css) / 1024 * 10) / 10, files: list.files ?? [] };
  const current = await readFile(path.join(theme, "snippets", snippet), "utf8").catch(() => "");
  if (normalizeLineEndings(current) !== `<style>${css}</style>${eol}`) report.drift = true;
}
if (process.argv.includes("--write")) {
  if (missing.length || scss.length || conflicts.length) throw new Error("checks failed, nothing written");
  await writeFile(path.join(assets, "critical.css"), bundle, "utf8");
  report.written = { file: "assets/critical.css", kb: Math.round(Buffer.byteLength(bundle) / 1024) };
  await mkdir(context.tmpDir, { recursive: true });
  await writeFile(purgeReportPath, JSON.stringify(purgeLog, null, 1), "utf8");
  report.written.purge_report = path.relative(context.themeDir, purgeReportPath);
  if (inlineSource !== null) {
    const snippet = `<style>${eol}${inlineSource.trim()}${eol}</style>${eol}`;
    await writeFile(path.join(theme, "snippets", INLINE.snippet), snippet, "utf8");
    report.written.inline = { file: `snippets/${INLINE.snippet}`, kb: Math.round(Buffer.byteLength(snippet) / 1024) };
  }
  for (const output of aboveFoldOutputs) {
    await writeFile(path.join(theme, "snippets", output.snippet), `<style>${output.css}</style>${eol}`, "utf8");
  }
  if (aboveFoldOutputs.length) report.written.above_fold = aboveFoldOutputs.map((output) => `snippets/${output.snippet}`);
}
console.log(JSON.stringify(report, null, 1));
if (!process.argv.includes("--write") && (report.drift || missing.length || scss.length || conflicts.length)) process.exitCode = 1;
