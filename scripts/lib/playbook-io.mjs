import { readFile, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, argumentValue } from "./theme-io.mjs";

export const MANIFEST_PATH = path.join(ROOT, "playbook", "phases.json");
export const THEMES_DIR = path.join(ROOT, "themes");
export const THEME_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function themeSlug(argv = process.argv) {
  const slug = argumentValue("name", argv);
  if (!THEME_SLUG_PATTERN.test(slug)) {
    throw new Error(`Thiếu hoặc sai --name=<slug> (chữ thường, số, gạch nối), nhận được "${slug}".`);
  }
  return slug;
}

export function workspacePaths(slug) {
  const workspace = path.join(THEMES_DIR, slug);
  return {
    workspace,
    theme: path.join(workspace, "theme"),
    criticalCss: path.join(workspace, "src", "critical-css"),
    progress: path.join(workspace, "progress.json"),
    folders: ["brand", "design", path.join("design", "images"), "reports", "groups"].map((name) => path.join(workspace, name)),
  };
}

export function workspaceFile(slug, relativeFile) {
  const { workspace } = workspacePaths(slug);
  const file = path.resolve(workspace, relativeFile);
  if (path.relative(workspace, file).startsWith("..") || path.isAbsolute(path.relative(workspace, file))) {
    throw new Error(`"${relativeFile}" nằm ngoài themes/${slug}/.`);
  }
  return file;
}

export async function readManifest() {
  return JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
}

export async function readProgress(slug) {
  return JSON.parse(await readFile(workspacePaths(slug).progress, "utf8"));
}

export async function writeProgress(slug, progress) {
  await writeFile(workspacePaths(slug).progress, `${JSON.stringify(progress, null, 2)}\n`, "utf8");
}

export function readRepoDoc(relativePath) {
  try {
    return readFileSync(path.join(ROOT, relativePath), "utf8");
  } catch {
    return null;
  }
}
