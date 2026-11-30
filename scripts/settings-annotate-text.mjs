import { schemaSettings } from "./lib/settings-v2.mjs";
import { TEXT_SETTING_TYPES, annotateTextSettings, findUnannotatedTextOutputs } from "./lib/text-setting-annotations.mjs";
import { collectSharedSources, readLiquidFiles, readThemeConfig, resolveThemeContext, writeThemeFile } from "./lib/theme-io.mjs";

const shouldWrite = process.argv.includes("--write");

const context = resolveThemeContext();
const { schema } = await readThemeConfig(context);
const settings = schemaSettings(schema);
const typeOf = new Map(settings.map((setting) => [setting.id, setting.type]));
const textIds = new Set(settings.filter((setting) => TEXT_SETTING_TYPES.includes(setting.type)).map((setting) => setting.id));

const liquidFiles = await readLiquidFiles(context);
const sharedSources = collectSharedSources(liquidFiles);

let annotatedTotal = 0;
const changedFiles = [];
const skippedByReason = {};
const remaining = [];
for (const { file, liquid } of liquidFiles) {
  if (file.startsWith("assets/")) continue;
  const result = annotateTextSettings(liquid, typeOf, sharedSources);
  result.skipped.forEach((item) => { skippedByReason[item.reason] = (skippedByReason[item.reason] ?? 0) + 1; });
  if (result.annotated.length > 0) {
    annotatedTotal += result.annotated.length;
    changedFiles.push({ file, count: result.annotated.length });
    if (shouldWrite) await writeThemeFile(context, file, result.liquid);
  }
  findUnannotatedTextOutputs(result.liquid, textIds).forEach((finding) => remaining.push({ file, ...finding }));
}

console.log(JSON.stringify({
  theme: context.themeLabel,
  mode: shouldWrite ? "write" : "dry",
  annotatedTotal,
  changedFiles,
  skippedByReason,
  remainingStaticTextOutputs: remaining.length,
  remaining,
}, null, 1));
