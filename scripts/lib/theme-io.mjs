import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SETTING_TYPES, schemaSettings } from "./settings-v2.mjs";
import { auditReferences, collectVariableSources, findReferences, legacyImageFileNames } from "./liquid-settings-refs.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DEFAULT_THEME = "base-theme";

const LIQUID_DIRS = Object.freeze(["layout", "templates", "snippets", "assets"]);

export function argumentValue(name, argv = process.argv) {
  const prefix = `--${name}=`;
  return argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length) ?? "";
}

export function resolveThemeContext(argv = process.argv) {
  const themeDir = path.resolve(ROOT, argumentValue("theme", argv) || DEFAULT_THEME);
  const isRootTheme = path.dirname(themeDir) === ROOT;
  const workspaceDir = isRootTheme ? path.join(ROOT, "reports", path.basename(themeDir)) : path.dirname(themeDir);
  const reportsDir = isRootTheme ? workspaceDir : path.join(workspaceDir, "reports");
  return {
    themeDir,
    themeLabel: path.relative(ROOT, themeDir),
    reportsDir,
    tmpDir: path.join(reportsDir, "tmp"),
    groupsDir: path.join(workspaceDir, "groups"),
    criticalCssDir: isRootTheme ? path.join(ROOT, "src", "critical-css") : path.join(workspaceDir, "src", "critical-css"),
    schemaPath: path.join(themeDir, "config", "settings_schema.json"),
    dataPath: path.join(themeDir, "config", "settings_data.json"),
  };
}

export async function readThemeConfig(context) {
  const schema = JSON.parse(await readFile(context.schemaPath, "utf8"));
  const data = JSON.parse(await readFile(context.dataPath, "utf8"));
  return { schema, data };
}

export async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function writeThemeFile(context, relativeFile, content) {
  await writeFile(path.join(context.themeDir, relativeFile), content, "utf8");
}

export async function readLiquidFiles(context) {
  const files = [];
  for (const directory of LIQUID_DIRS) {
    const entries = await readdir(path.join(context.themeDir, directory)).catch(() => []);
    for (const name of entries.filter((entry) => entry.endsWith(".liquid")).sort()) {
      files.push({ file: `${directory}/${name}`, liquid: await readFile(path.join(context.themeDir, directory, name), "utf8") });
    }
  }
  return files;
}

export function collectSharedSources(liquidFiles) {
  const sharedSources = new Map();
  for (const { liquid } of liquidFiles) {
    for (const [variable, source] of collectVariableSources(liquid)) if (!sharedSources.has(variable)) sharedSources.set(variable, source);
  }
  return sharedSources;
}

export async function auditTheme(context, { schema, data }) {
  const liquidFiles = await readLiquidFiles(context);
  const sharedSources = collectSharedSources(liquidFiles);
  const settings = schemaSettings(schema);
  const result = auditReferences(
    liquidFiles.map(({ file, liquid }) => ({ file, references: findReferences(liquid, sharedSources) })),
    {
      schemaIds: new Set(settings.map((setting) => setting.id)),
      imageFileNames: legacyImageFileNames(new Set(settings.filter((setting) => setting.type === SETTING_TYPES.imagePicker).map((setting) => setting.id))),
      dataKeys: new Set(Object.keys(data.current ?? {})),
    },
  );
  return { filesScanned: liquidFiles.length, ...result };
}
