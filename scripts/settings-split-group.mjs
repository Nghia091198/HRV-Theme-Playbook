import { readFile } from "node:fs/promises";
import path from "node:path";
import { sectionTitles, slugifyGroupLabel, splitGroupBySections, stripGroupNumber } from "./lib/settings-v2.mjs";
import { CONFIG_PATHS, MIGRATION_DIR, readThemeConfig, writeJson } from "./lib/theme-io.mjs";

const ARCHIVED_HTML = path.join(MIGRATION_DIR, "settings.html");
const groupArgument = process.argv.find((argument) => argument.startsWith("--group="));
const groupSlug = groupArgument ? groupArgument.slice("--group=".length) : "";
const shouldWrite = process.argv.includes("--write");

const { schema } = await readThemeConfig();
const matchedGroup = schema.find((group) => slugifyGroupLabel(stripGroupNumber(group.name)) === groupSlug);

if (!matchedGroup) {
  console.error(`Không tìm thấy group có slug "${groupSlug}". Ví dụ: --group=trang-chu`);
  console.error(schema.map((group) => `${slugifyGroupLabel(stripGroupNumber(group.name))}  ←  ${group.name}`).join("\n"));
  process.exit(1);
}

const groupLabel = stripGroupNumber(matchedGroup.name);
const titles = sectionTitles(await readFile(ARCHIVED_HTML, "utf8"), groupLabel);
const result = splitGroupBySections(schema, groupLabel, titles);

console.log(JSON.stringify({
  mode: shouldWrite ? "write" : "dry",
  group: matchedGroup.name,
  sectionTitles: titles,
  sections: result.sections,
  preambleSettings: result.preamble.length,
  unmatchedTitles: result.unmatchedTitles,
  emptySections: result.emptySections,
}, null, 1));

const isSafe = titles.length > 0 && result.unmatchedTitles.length === 0;
if (shouldWrite && isSafe) await writeJson(CONFIG_PATHS.schema, result.schema);
process.exitCode = isSafe ? 0 : 1;
