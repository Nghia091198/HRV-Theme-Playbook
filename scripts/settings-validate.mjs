import { auditTheme, readThemeConfig, resolveThemeContext, writeJson } from "./lib/theme-io.mjs";
import { compactHeaders, reconcileData, validateSchema } from "./lib/settings-v2.mjs";

const shouldPrune = process.argv.includes("--prune");
const shouldWrite = process.argv.includes("--write");

const context = resolveThemeContext();
const config = await readThemeConfig(context);
const compacted = compactHeaders(config.schema);
const schema = compacted.schema;
const issues = validateSchema(schema);
const audit = await auditTheme(context, { schema, data: config.data });
const removableKeys = shouldPrune ? audit.orphanDataKeysUnused : [];
const { current, added, removed } = reconcileData(schema, config.data.current ?? {}, removableKeys);
const headerChanges = compacted.merged + compacted.renamed + compacted.removed + compacted.inserted;

console.log(JSON.stringify({
  theme: context.themeLabel,
  mode: shouldWrite ? "write" : "check",
  schemaIssues: issues,
  headers: { merged: compacted.merged, renamed: compacted.renamed, removed: compacted.removed, generalInserted: compacted.inserted },
  missingDataKeysAdded: added,
  orphanDataKeysRemoved: removed,
  orphanDataKeysUnused: shouldPrune ? [] : audit.orphanDataKeysUnused,
  orphanDataKeysUsed: audit.orphanDataKeysUsed,
  unknownStaticKeys: audit.unknownStaticKeys,
  imageCallSites: audit.imageCallSites,
}, null, 1));

if (shouldWrite) {
  await writeJson(context.schemaPath, schema);
  await writeJson(context.dataPath, { ...config.data, current });
}

const hasProblems = issues.length > 0
  || audit.unknownStaticKeys.length > 0
  || audit.imageCallSites.length > 0
  || audit.orphanDataKeysUsed.length > 0
  || (!shouldWrite && (headerChanges > 0 || added.length > 0));
process.exitCode = hasProblems ? 1 : 0;
