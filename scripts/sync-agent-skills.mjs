import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./lib/theme-io.mjs";

const CLAUDE_OWNED_SKILLS = Object.freeze(["haravan-theme-settings", "haravan-icons"]);
const SKILL_FILE = "SKILL.md";

const shouldWrite = process.argv.includes("--write");
const report = [];
for (const skill of CLAUDE_OWNED_SKILLS) {
  const source = path.join(ROOT, ".claude", "skills", skill, SKILL_FILE);
  const target = path.join(ROOT, ".agents", "skills", skill, SKILL_FILE);
  const sourceText = await readFile(source, "utf8");
  const targetText = await readFile(target, "utf8").catch(() => null);
  const inSync = targetText === sourceText;
  if (!inSync && shouldWrite) {
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, sourceText, "utf8");
  }
  report.push({ skill, status: inSync ? "đồng bộ" : shouldWrite ? "đã chép" : targetText === null ? "thiếu ở .agents" : "lệch" });
}

console.log(JSON.stringify(report, null, 1));
if (!shouldWrite && report.some((item) => item.status !== "đồng bộ")) process.exitCode = 1;
