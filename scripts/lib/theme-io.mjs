import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SETTING_TYPES, schemaSettings } from "./settings-v2.mjs";
import { auditReferences, collectVariableSources, findReferences, legacyImageFileNames } from "./liquid-settings-refs.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const THEME_DIR = path.join(ROOT, "settings_v2");
export const MIGRATION_DIR = path.join(ROOT, "migration");
export const CONFIG_PATHS = Object.freeze({
  schema: path.join(THEME_DIR, "config", "settings_schema.json"),
  data: path.join(THEME_DIR, "config", "settings_data.json"),
});

const LIQUID_DIRS = Object.freeze(["layout", "templates", "snippets", "assets"]);

export async function readThemeConfig() {
  const schema = JSON.parse(await readFile(CONFIG_PATHS.schema, "utf8"));
  const data = JSON.parse(await readFile(CONFIG_PATHS.data, "utf8"));
  return { schema, data };
}

export async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function writeThemeFile(relativeFile, content) {
  await writeFile(path.join(THEME_DIR, relativeFile), content, "utf8");
}

export async function readLiquidFiles() {
  const files = [];
  for (const directory of LIQUID_DIRS) {
    const entries = await readdir(path.join(THEME_DIR, directory)).catch(() => []);
    for (const name of entries.filter((entry) => entry.endsWith(".liquid")).sort()) {
      files.push({ file: `${directory}/${name}`, liquid: await readFile(path.join(THEME_DIR, directory, name), "utf8") });
    }
  }
  return files;
}

export async function auditTheme({ schema, data }) {
  const liquidFiles = await readLiquidFiles();
  const sharedSources = new Map();
  for (const { liquid } of liquidFiles) {
    for (const [variable, source] of collectVariableSources(liquid)) if (!sharedSources.has(variable)) sharedSources.set(variable, source);
  }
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
