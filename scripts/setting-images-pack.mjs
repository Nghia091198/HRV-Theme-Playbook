import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { themeSlug, workspacePaths } from "./lib/playbook-io.mjs";
import {
  CHECKLIST_FILE, UPLOAD_DIR_NAME, UPLOAD_STATUS, checklistMarkdown, groupFolderName, imageSettings, indexImageFiles,
  parseUploadOverrides, pickSource, sizeLimitKb, uploadStatus,
} from "./lib/setting-images.mjs";

const SOURCE_DIRS = Object.freeze([path.join("design", "images"), "upload"]);
const IMAGES_README = path.join("design", "images", "README.md");

const slug = themeSlug();
const write = process.argv.includes("--write");
const { workspace } = workspacePaths(slug);
const themeDir = path.join(workspace, "theme");
const outDir = path.join(workspace, UPLOAD_DIR_NAME);

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(full));
    else files.push(full);
  }
  return files;
}

async function currentSettings() {
  const data = JSON.parse(await readFile(path.join(themeDir, "config", "settings_data.json"), "utf8"));
  return typeof data.current === "string" ? data.presets?.[data.current] || {} : data.current || data;
}

async function imageMeta(file) {
  const sharp = (await import("sharp")).default;
  const { width = 0, height = 0 } = await sharp(file).metadata().catch(() => ({}));
  return { width, height, kb: Math.round((await stat(file)).size / 1024) };
}

const schema = JSON.parse(await readFile(path.join(themeDir, "config", "settings_schema.json"), "utf8"));
const settings = await currentSettings();
const overrides = parseUploadOverrides(await readFile(path.join(workspace, IMAGES_README), "utf8").catch(() => ""));
const sourceFiles = (await Promise.all(SOURCE_DIRS.map((dir) => listFiles(path.join(workspace, dir))))).flat()
  .map((file) => path.relative(workspace, file).split(path.sep).join("/"));
const index = indexImageFiles(sourceFiles);

const rows = [];
for (const setting of imageSettings(schema)) {
  const { file, duplicates } = pickSource(setting.id, index, overrides);
  const absolute = file ? path.join(workspace, file) : "";
  const exists = absolute ? await stat(absolute).then(() => true, () => false) : false;
  const meta = exists ? await imageMeta(absolute) : {};
  const limitKb = meta.width ? sizeLimitKb(meta.width) : undefined;
  rows.push({
    ...setting,
    ...meta,
    folder: groupFolderName(setting.groupIndex, setting.group),
    source: exists ? file : "",
    fileName: exists ? `${setting.id}${path.extname(file).toLowerCase()}` : "",
    duplicates,
    limitKb,
    overLimit: Boolean(limitKb && meta.kb > limitKb),
    status: uploadStatus(settings[setting.id], exists),
  });
}

if (write) {
  await rm(outDir, { recursive: true, force: true });
  for (const row of rows.filter((item) => item.source)) {
    await mkdir(path.join(outDir, row.folder), { recursive: true });
    await copyFile(path.join(workspace, row.source), path.join(outDir, row.folder, row.fileName));
  }
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, CHECKLIST_FILE), checklistMarkdown(slug, rows), "utf8");
}

const pick = (status) => rows.filter((row) => row.status === status).map((row) => row.id);
console.log(JSON.stringify({
  write,
  out: path.relative(process.cwd(), outDir),
  total: rows.length,
  packed: rows.filter((row) => row.source).length,
  pending: pick(UPLOAD_STATUS.pending),
  missingSource: pick(UPLOAD_STATUS.missingSource).filter((id) => !settings[id]),
  overLimit: rows.filter((row) => row.overLimit).map((row) => `${row.id} ${row.kb}KB>${row.limitKb}KB`),
  duplicates: rows.filter((row) => row.duplicates.length).map((row) => `${row.id}: ${row.source} | ${row.duplicates.join(" | ")}`),
}, null, 1));
