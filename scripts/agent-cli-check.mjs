import { spawnSync } from "node:child_process";

const shell = process.platform === "win32";
const PROBES = Object.freeze([
  ["kiro-cli", ["--version"]],
  ["kiro-cli", ["chat", "--list-models", "-f", "json"]],
  ["codex", ["--version"]],
]);

for (const [program, args] of PROBES) {
  const result = spawnSync(program, args, { encoding: "utf8", shell, timeout: 20000 });
  const output = `${result.stdout || ""}${result.stderr || ""}${result.error ? result.error.message : ""}`.trim();
  console.log(`$ ${program} ${args.join(" ")} (exit ${result.status})\n${output.slice(0, 4000)}\n`);
}
