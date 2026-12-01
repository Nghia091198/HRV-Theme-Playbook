import { spawn, spawnSync } from "node:child_process";
import { closeSync, existsSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const has = (name) => process.argv.includes(`--${name}`);
const shell = process.platform === "win32";
const quote = (value) => (shell && /[\s"&|<>^]/.test(value) ? `"${value.replaceAll('"', '\\"')}"` : value);

if (has("check")) {
  for (const args of [["--version"], ["exec", "--help"]]) {
    const result = spawnSync("codex", args, { encoding: "utf8", shell });
    console.log(`$ codex ${args.join(" ")}\n${result.stdout || ""}${result.stderr || ""}${result.error ? result.error.message : ""}`);
  }
  process.exit(0);
}

const jobFile = arg("job");
if (!jobFile) {
  console.error("Dùng: --check | --job=<job.json> [--status [--tail=60]]. job.json: { \"prompt\": \"<file>\", \"cd\": \"<thư mục>\", \"log\": \"<file>\", \"args\": [\"<cờ codex exec>\", …] }");
  process.exit(1);
}
const job = JSON.parse(readFileSync(jobFile, "utf8"));
const base = dirname(resolve(jobFile));
const log = resolve(base, job.log);
const pidFile = `${log}.pid`;

if (has("status")) {
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  let running = false;
  if (pid) {
    try { process.kill(pid, 0); running = true; } catch { running = false; }
  }
  const lines = existsSync(log) ? readFileSync(log, "utf8").split(/\r?\n/) : [];
  console.log(JSON.stringify({ pid, running, lines: lines.length }, null, 1));
  console.log(lines.slice(-Number(arg("tail") || 60)).join("\n"));
  process.exit(0);
}

if (existsSync(pidFile)) {
  const pid = Number(readFileSync(pidFile, "utf8"));
  try {
    process.kill(pid, 0);
    console.error(`Job đang chạy (pid ${pid}); xem --status.`);
    process.exit(1);
  } catch {}
}

const prompt = readFileSync(resolve(base, job.prompt), "utf8");
const args = ["exec", ...(job.args || []), "--cd", resolve(base, job.cd), "-"].map(quote);
const out = openSync(log, "a");
const child = spawn("codex", args, { detached: true, stdio: ["pipe", out, out], shell, windowsHide: true });
child.stdin.end(prompt);
writeFileSync(pidFile, String(child.pid));
child.unref();
closeSync(out);
console.log(JSON.stringify({ started: true, pid: child.pid, log, args }, null, 1));
