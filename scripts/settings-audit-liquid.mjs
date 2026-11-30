import { mkdir } from "node:fs/promises";
import path from "node:path";
import { auditTheme, readThemeConfig, resolveThemeContext, ROOT, writeJson } from "./lib/theme-io.mjs";

const context = resolveThemeContext();
const reportPath = path.join(context.reportsDir, "audit-liquid.json");

const result = await auditTheme(context, await readThemeConfig(context));
await mkdir(context.reportsDir, { recursive: true });
await writeJson(reportPath, result);

console.log(JSON.stringify({
  theme: context.themeLabel,
  filesScanned: result.filesScanned,
  imageCallSites: result.imageCallSites,
  unknownStaticKeys: result.unknownStaticKeys,
  unresolvedDynamic: result.unresolvedDynamic.length,
  schemaKeysUnused: result.schemaKeysUnused,
  orphanDataKeysUsed: result.orphanDataKeysUsed,
  orphanDataKeysUnused: result.orphanDataKeysUnused,
  report: path.relative(ROOT, reportPath),
}, null, 1));
