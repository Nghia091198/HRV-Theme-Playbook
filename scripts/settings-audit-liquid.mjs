import { mkdir } from "node:fs/promises";
import path from "node:path";
import { auditTheme, MIGRATION_DIR, readThemeConfig, ROOT, writeJson } from "./lib/theme-io.mjs";

const REPORT_PATH = path.join(MIGRATION_DIR, "audit-liquid.json");

const result = await auditTheme(await readThemeConfig());
await mkdir(MIGRATION_DIR, { recursive: true });
await writeJson(REPORT_PATH, result);

console.log(JSON.stringify({
  filesScanned: result.filesScanned,
  imageCallSites: result.imageCallSites,
  unknownStaticKeys: result.unknownStaticKeys,
  unresolvedDynamic: result.unresolvedDynamic.length,
  schemaKeysUnused: result.schemaKeysUnused,
  orphanDataKeysUsed: result.orphanDataKeysUsed,
  orphanDataKeysUnused: result.orphanDataKeysUnused,
  report: path.relative(ROOT, REPORT_PATH),
}, null, 1));
