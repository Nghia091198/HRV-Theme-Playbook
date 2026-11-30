import { cp, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./lib/theme-io.mjs";
import { createProgress, nextAction } from "./lib/playbook.mjs";
import { readManifest, themeSlug, workspacePaths, writeProgress } from "./lib/playbook-io.mjs";

const EXCLUDED_FROM_COPY = Object.freeze([".haravan-cli_local.json"]);

const slug = themeSlug();
const paths = workspacePaths(slug);
if (await stat(paths.workspace).then(() => true, () => false)) {
  console.error(`themes/${slug} đã tồn tại; không ghi đè. Dùng playbook-check để xem tiến độ.`);
  process.exit(1);
}

const copyFilter = (source) => !EXCLUDED_FROM_COPY.includes(path.basename(source));
await cp(path.join(ROOT, "base-theme"), paths.theme, { recursive: true, errorOnExist: true, force: false, filter: copyFilter });
await cp(path.join(ROOT, "src", "critical-css"), paths.criticalCss, { recursive: true, errorOnExist: true, force: false });
for (const folder of paths.folders) await mkdir(folder, { recursive: true });

const manifest = await readManifest();
const progress = createProgress(manifest, { theme: slug, createdAt: new Date().toISOString() });
await writeProgress(slug, progress);

console.log(JSON.stringify({
  created: path.relative(ROOT, paths.workspace),
  theme: path.relative(ROOT, paths.theme),
  progress: path.relative(ROOT, paths.progress),
  next: nextAction(progress, manifest),
}, null, 1));
