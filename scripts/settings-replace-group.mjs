import { readFile } from "node:fs/promises";
import path from "node:path";
import { slugifyGroupLabel, stripGroupNumber, validateSchema } from "./lib/settings-v2.mjs";
import { argumentValue, readThemeConfig, resolveThemeContext, ROOT, writeJson } from "./lib/theme-io.mjs";

const context = resolveThemeContext();
const groupSlug = argumentValue("group");
const definitionFile = path.join(context.groupsDir, `${argumentValue("from") || groupSlug}.json`);
const shouldWrite = process.argv.includes("--write");

const { schema } = await readThemeConfig(context);
const groupIndex = schema.findIndex((group) => slugifyGroupLabel(stripGroupNumber(group.name)) === groupSlug);
if (groupIndex < 0) {
  console.error(`Không tìm thấy group có slug "${groupSlug}" trong ${context.themeLabel}.`);
  console.error(schema.map((group) => `${slugifyGroupLabel(stripGroupNumber(group.name))}  ←  ${group.name}`).join("\n"));
  process.exit(1);
}

const replacement = JSON.parse(await readFile(definitionFile, "utf8"));
const nextSchema = schema.map((group, index) => (index === groupIndex ? replacement : group));
const issues = validateSchema(nextSchema);
const previousIds = schema[groupIndex].settings.filter((setting) => setting.id).map((setting) => setting.id);
const nextIds = new Set(replacement.settings.filter((setting) => setting.id).map((setting) => setting.id));

console.log(JSON.stringify({
  theme: context.themeLabel,
  mode: shouldWrite ? "write" : "dry",
  definition: path.relative(ROOT, definitionFile),
  from: schema[groupIndex].name,
  to: replacement.name,
  removedIds: previousIds.filter((id) => !nextIds.has(id)),
  addedIds: [...nextIds].filter((id) => !previousIds.includes(id)),
  schemaIssues: issues,
}, null, 1));

if (issues.length > 0) process.exit(1);
if (shouldWrite) await writeJson(context.schemaPath, nextSchema);
