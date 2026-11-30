import { cp, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LEGACY = "D:\\Theme by claude";
const THEME_V2 = "D:\\Theme_v2";

const MEDIA_PATTERN = /\.(png|jpe?g|webp|gif|avif|bmp|tiff?|psd|heic|ico|mp4|webm|mov|m4v|zip|rar|7z|log|bak)$/i;
const ALWAYS_SKIPPED = Object.freeze([".haravan-cli_local.json", "node_modules", ".git", "output"]);
const ONE_OFF_CONTENT_SCRIPT = /^(generate-fox|publish-fox|render-|debug-(?!field-focus|page-overflow|newsletter-popup|recent-orders)|inspect-|test-(?!recent-orders|deferred-css|deferred-scripts)|trace-|find-|combine-|relabel-|analyze-home|measure-(?!mobile-tbt)|list-home|read-home)/;

const DOCS = Object.freeze({
  "coding-standard.md": "coding-standard.md",
  "haravan-guidelines.md": "haravan-guidelines.md",
  "component-library.md": "component-library.md",
  "image-guide.md": "image-guide.md",
  "icon-guide.md": "icon-guide.md",
  "brand-logo-guide.md": "brand-logo-guide.md",
  "PATTERN-DISCOVERY.md": "pattern-discovery.md",
  "fox-scroll-viewport.md": "scroll-viewport.md",
  "core-features.md": "core-features.md",
  "architecture.md": "_merge/architecture.md",
  "fox-fashion-architecture.md": "_merge/fox-fashion-architecture.md",
  "pagespeed-lessons.md": "_merge/pagespeed-lessons.md",
  "performance-optimization-plan.md": "_merge/performance-optimization-plan.md",
  "GUIDANCE-CONFLICTS.md": "_merge/guidance-conflicts.md",
  "FOXTHEME_Setting_Libs_Full_v3.md": "_merge/foxtheme-setting-libs.md",
  "THEME-BUILD-PLAYBOOK.md": "_merge/theme-build-playbook-v1.md",
  "AGENT-ROUTING.md": "_merge/agent-routing-v1.md",
});

const LEGACY_SCRIPTS = Object.freeze([
  "build-critical-css.mjs",
  "audit-custom-element-display.mjs",
  "audit-form-controls.mjs",
  "check-liquid-blocks.mjs",
  "check-file-format.mjs",
  "qc-theme-audit.mjs",
  "strip-css-comments.mjs",
  "strip-liquid-comments.mjs",
  "cleanup-theme-final.mjs",
  "analyze-utilities-usage.mjs",
  "show-purge-report.mjs",
  "brand",
]);

const SETTINGS_SCRIPTS = Object.freeze([
  "lib",
  "settings-validate.mjs",
  "settings-audit-liquid.mjs",
  "settings-annotate-text.mjs",
  "settings-split-group.mjs",
  "settings-replace-group.mjs",
]);

const COPIES = [
  { from: path.join(THEME_V2, "theme-final"), to: "base-theme", keepMedia: true },
  { from: path.join(LEGACY, "src", "fox-fashion", "critical-css"), to: path.join("src", "critical-css") },
  ...SETTINGS_SCRIPTS.map((name) => ({ from: path.join(THEME_V2, "scripts", name), to: path.join("scripts", name) })),
  { from: path.join(THEME_V2, "tests"), to: "tests" },
  { from: path.join(THEME_V2, "docs", "settings-v2-guide.md"), to: path.join("guides", "settings-v2-guide.md") },
  ...LEGACY_SCRIPTS.map((name) => ({ from: path.join(LEGACY, "scripts", name), to: path.join("scripts", name) })),
  ...Object.entries(DOCS).map(([source, target]) => ({ from: path.join(LEGACY, "docs", source), to: path.join("guides", target) })),
  { from: path.join(LEGACY, ".claude", "agents"), to: path.join(".claude", "agents"), skip: (name) => name === "migration-reviewer.md" },
  { from: path.join(LEGACY, ".claude", "skills"), to: path.join(".claude", "skills"), skip: (name) => name === "migration" },
  { from: path.join(LEGACY, ".claude", "settings.json"), to: path.join(".claude", "settings.json") },
  { from: path.join(LEGACY, ".agents", "skills"), to: path.join(".agents", "skills"), skip: (name) => name === "migration" },
  { from: path.join(LEGACY, "haravan-content-manager"), to: path.join("tools", "content-manager"), skip: (name, source) => source.includes(`${path.sep}scripts${path.sep}`) && ONE_OFF_CONTENT_SCRIPT.test(name) },
];

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

const report = { copied: [], missing: [] };
for (const { from, to, skip, keepMedia } of COPIES) {
  if (!(await exists(from))) {
    report.missing.push(from);
    continue;
  }
  const target = path.join(ROOT, to);
  if (await exists(target)) {
    report.copied.push({ to, status: "đã có, bỏ qua" });
    continue;
  }
  await mkdir(path.dirname(target), { recursive: true });
  let files = 0;
  await cp(from, target, {
    recursive: true,
    errorOnExist: true,
    force: false,
    filter: (source) => {
      const name = path.basename(source);
      if (ALWAYS_SKIPPED.includes(name)) return false;
      if (!keepMedia && MEDIA_PATTERN.test(name)) return false;
      if (skip?.(name, source)) return false;
      files += 1;
      return true;
    },
  });
  report.copied.push({ to, entries: files });
}

console.log(JSON.stringify(report, null, 1));
