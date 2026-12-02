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

if (has("stop")) {
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  if (!pid) {
    console.error("Không có pid của job.");
    process.exit(1);
  }
  const result = shell
    ? spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { encoding: "utf8" })
    : spawnSync("kill", ["-TERM", `-${pid}`], { encoding: "utf8" });
  console.log(`${result.stdout || ""}${result.stderr || ""}`.trim() || `Đã dừng pid ${pid}.`);
  process.exit(result.status ?? 0);
}

if (has("status")) {
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  let running = false;
  if (pid) {
    try { process.kill(pid, 0); running = true; } catch { running = false; }
  }
  const lines = existsSync(log) ? readFileSync(log, "utf8").split(/\r?\n/) : [];
  const errors = existsSync(`${log}.err`) ? readFileSync(`${log}.err`, "utf8").split(/\r?\n/) : [];
  console.log(JSON.stringify({ pid, running, lines: lines.length, errorLines: errors.length }, null, 1));
  console.log(lines.slice(-Number(arg("tail") || 60)).join("\n"));
  if (errors.some(Boolean)) console.log(`--- stderr ---\n${errors.slice(-20).join("\n")}`);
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

const isNodeJob = Boolean(job.node);
const promptPath = isNodeJob ? "" : resolve(base, job.prompt);
const execArgs = isNodeJob
  ? [resolve(base, job.node), ...(job.args || [])]
  : ["exec", "--json", ...(job.args || []), "--cd", resolve(base, job.cd), "-"];
const program = isNodeJob ? "node" : "codex";

if (shell) {
  const psQuote = (value) => `'${String(value).replaceAll("'", "''")}'`;
  const argumentList = execArgs.map((value) => (/[\s"]/.test(value) ? `"${value.replaceAll('"', '\\"')}"` : value)).join(" ");
  const script = [
    ...(job.envFromUser || []).map((name) => `$v = [Environment]::GetEnvironmentVariable(${psQuote(name)}, 'User'); if (-not $v) { $v = [Environment]::GetEnvironmentVariable(${psQuote(name)}, 'Machine') }; if ($v) { [Environment]::SetEnvironmentVariable(${psQuote(name)}, $v, 'Process') } else { Write-Error ${psQuote(`Thiếu biến môi trường ${name} (User / Machine)`)}; exit 2 }`),
    isNodeJob
      ? `$p = Start-Process -FilePath 'node' -ArgumentList ${psQuote(argumentList)} -WorkingDirectory ${psQuote(resolve(base, job.cd || "."))} -RedirectStandardOutput ${psQuote(log)} -RedirectStandardError ${psQuote(`${log}.err`)} -WindowStyle Hidden -PassThru`
      : `$p = Start-Process -FilePath 'codex.cmd' -ArgumentList ${psQuote(argumentList)} -RedirectStandardInput ${psQuote(promptPath)} -RedirectStandardOutput ${psQuote(log)} -RedirectStandardError ${psQuote(`${log}.err`)} -WindowStyle Hidden -PassThru`,
    `Set-Content -Path ${psQuote(pidFile)} -Value $p.Id`,
    "Write-Output $p.Id",
  ].join("\n");
  const launcher = `${log}.launch.ps1`;
  writeFileSync(launcher, script, "utf8");
  const result = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", launcher], { encoding: "utf8" });
  console.log(JSON.stringify({ started: result.status === 0, pid: (result.stdout || "").trim(), log, error: (result.stderr || "").trim() || undefined }, null, 1));
  process.exit(result.status ?? 1);
}

const args = execArgs.map(quote);
const out = openSync(log, "a");
const child = spawn(program, args, { detached: true, stdio: ["pipe", out, out], shell, windowsHide: true, cwd: isNodeJob ? resolve(base, job.cd || ".") : undefined });
child.stdin.end(isNodeJob ? "" : readFileSync(promptPath, "utf8"));
writeFileSync(pidFile, String(child.pid));
child.unref();
closeSync(out);
console.log(JSON.stringify({ started: true, pid: child.pid, log, args }, null, 1));
