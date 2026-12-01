import { spawnSync } from "node:child_process";
import { ROOT } from "./lib/theme-io.mjs";
import { summarizeAudit } from "./lib/npm-audit.mjs";

const NPM = process.platform === "win32" ? "npm.cmd" : "npm";

const result = spawnSync(NPM, ["audit", "--json"], { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" });
if (!result.stdout) {
  console.error(result.stderr || result.error?.message || "npm audit không trả kết quả.");
  process.exit(1);
}
console.log(JSON.stringify(summarizeAudit(JSON.parse(result.stdout)), null, 1));
