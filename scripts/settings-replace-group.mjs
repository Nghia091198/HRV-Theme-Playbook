import { readFile } from "node:fs/promises";
import path from "node:path";
import { slugifyGroupLabel, stripGroupNumber, validateSchema } from "./lib/settings-v2.mjs";
import { CONFIG_PATHS, MIGRATION_DIR, readThemeConfig, writeJson } from "./lib/theme-io.mjs";

const argumentValue = (name) => process.argv.find((argument) => argument.startsWith(`--${name}=`))?.slice(name.length + 3) ?? "";
const groupSlug = argumentValue("group");
const definitionFile = path.join(MIGRATION_DIR, "groups", `${argumentValue("from") || groupSlug}.json`);
const shouldWrite = process.argv.includes("--write");

const { schema } = await readThemeConfig();
const groupIndex = schema.findIndex((group) => slugifyGroupLabel(stripGroupNumber(group.name)) === groupSlug);
if (groupIndex < 0) {
  console.error(`Không tìm thấy group có slug "${groupSlug}".`);
  process.exit(1);
}

const replacement = JSON.parse(await readFile(definitionFile, "utf8"));
const nextSchema = schema.map((group, index) => (index === groupIndex ? replacement : group));
const issues = validateSchema(nextSchema);
const previousIds = schema[groupIndex].settings.filter((setting) => setting.id).map((setting) => setting.id);
const nextIds = new Set(replacement.settings.filter((setting) => setting.id).map((setting) => setting.id));

console.log(JSON.stringify({
  mode: shouldWrite ? "write" : "dry",
  from: schema[groupIndex].name,
  to: replacement.name,
  removedIds: previousIds.filter((id) => !nextIds.has(id)),
  addedIds: [...nextIds].filter((id) => !previousIds.includes(id)),
  schemaIssues: issues,
}, null, 1));

if (issues.length > 0) process.exit(1);
if (shouldWrite) await writeJson(CONFIG_PATHS.schema, nextSchema);
