import { spawn, spawnSync } from "node:child_process";
import { closeSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import {
  BRANCH_PREFIX, JOB_DIR_NAME, RESULT_STATUS, WORKTREES_DIR, agentCommand, checkScope, overlappingJobs, parseResult, validateJob,
} from "./lib/agent-job.mjs";

const USAGE = "Dùng: --job=<job.json> --start|--status|--guard|--merge|--stop|--cleanup [--force] | --plan=<thư mục chứa */job.json>";
const windows = process.platform === "win32";
const has = (flag) => process.argv.includes(`--${flag}`);
const print = (value) => console.log(JSON.stringify(value, null, 1));

function git(args, cwd = ROOT) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return { ok: result.status === 0, out: (result.stdout || "").trim(), err: (result.stderr || "").trim() };
}

function readJob(file) {
  const job = JSON.parse(readFileSync(file, "utf8"));
  return { ...job, dir: path.dirname(path.resolve(file)) };
}

function paths(job) {
  const worktree = path.join(ROOT, WORKTREES_DIR, job.id);
  const jobDir = path.join(worktree, JOB_DIR_NAME);
  return { worktree, jobDir, log: path.join(jobDir, "run.log"), pidFile: path.join(jobDir, "run.pid"), resultFile: path.join(jobDir, "result.json") };
}

function changedFiles(job, worktree) {
  const status = git(["status", "--porcelain", "-uall"], worktree).out.split(/\r?\n/).filter(Boolean).map((line) => line.slice(3).replace(/^"|"$/g, "").split(" -> ").pop());
  const committed = git(["diff", "--name-only", `${job.baseCommit}...HEAD`], worktree).out.split(/\r?\n/).filter(Boolean);
  return [...new Set([...status, ...committed])];
}

function isRunning(pidFile) {
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  if (!pid) return { pid, running: false };
  try { process.kill(pid, 0); return { pid, running: true }; } catch { return { pid, running: false }; }
}

function launch(job, files) {
  const command = agentCommand(job, { windows });
  const stdinFile = path.join(files.jobDir, "kickoff.txt");
  writeFileSync(stdinFile, command.stdin, "utf8");
  if (windows) {
    const psQuote = (value) => `'${String(value).replaceAll("'", "''")}'`;
    const argumentList = command.args.map((value) => (/[\s"]/.test(value) ? `"${value.replaceAll('"', '\\"')}"` : value)).join(" ");
    const script = [
      `$p = Start-Process -FilePath ${psQuote(command.program)} -ArgumentList ${psQuote(argumentList)} -WorkingDirectory ${psQuote(files.worktree)} -RedirectStandardInput ${psQuote(stdinFile)} -RedirectStandardOutput ${psQuote(files.log)} -RedirectStandardError ${psQuote(`${files.log}.err`)} -WindowStyle Hidden -PassThru`,
      `Set-Content -Path ${psQuote(files.pidFile)} -Value $p.Id`,
      "Write-Output $p.Id",
    ].join("\n");
    const launcher = path.join(files.jobDir, "launch.ps1");
    writeFileSync(launcher, `\ufeff${script}`, "utf8");
    const result = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", launcher], { encoding: "utf8" });
    const pid = (result.stdout || "").trim();
    return { started: result.status === 0 && Boolean(pid), pid, error: (result.stderr || "").trim() || undefined };
  }
  const out = openSync(files.log, "a");
  const child = spawn(command.program, command.args, { cwd: files.worktree, detached: true, stdio: ["pipe", out, out] });
  child.stdin.end(command.stdin);
  writeFileSync(files.pidFile, String(child.pid));
  child.unref();
  closeSync(out);
  return { started: true, pid: child.pid };
}

function start(job) {
  const problems = validateJob(job);
  if (problems.length) return print({ started: false, problems });
  const files = paths(job);
  if (!existsSync(files.worktree)) {
    const base = job.base || "HEAD";
    const added = git(["worktree", "add", "-b", `${BRANCH_PREFIX}${job.id}`, files.worktree, base]);
    if (!added.ok) return print({ started: false, error: added.err });
  }
  if (isRunning(files.pidFile).running) return print({ started: false, error: "job đang chạy; xem --status" });
  mkdirSync(files.jobDir, { recursive: true });
  copyFileSync(path.resolve(job.dir, job.prompt), path.join(files.jobDir, "JOB.md"));
  const baseCommit = git(["rev-parse", "HEAD"], files.worktree).out;
  writeFileSync(path.join(files.jobDir, "job.json"), JSON.stringify({ ...job, dir: undefined, baseCommit }, null, 1));
  print({ id: job.id, worktree: path.relative(ROOT, files.worktree), branch: `${BRANCH_PREFIX}${job.id}`, baseCommit, ...launch(job, files) });
}

function loadRunning(job) {
  const files = paths(job);
  const stored = existsSync(path.join(files.jobDir, "job.json")) ? JSON.parse(readFileSync(path.join(files.jobDir, "job.json"), "utf8")) : {};
  return { files, job: { ...job, baseCommit: stored.baseCommit || "HEAD" } };
}

function status(job) {
  const { files, job: running } = loadRunning(job);
  const result = existsSync(files.resultFile) ? parseResult(readFileSync(files.resultFile, "utf8")) : { ok: false, result: null };
  const scope = existsSync(files.worktree) ? checkScope(changedFiles(running, files.worktree), running) : null;
  const tail = Number(argumentValue("tail") || 15);
  const log = existsSync(files.log) ? readFileSync(files.log, "utf8").split(/\r?\n/).filter(Boolean).slice(-tail) : [];
  print({ id: job.id, ...isRunning(files.pidFile), result: result.result, resultValid: result.ok, scope, logTail: log });
}

function guard(job) {
  const { files, job: running } = loadRunning(job);
  const scope = checkScope(changedFiles(running, files.worktree), running);
  const result = existsSync(files.resultFile) ? parseResult(readFileSync(files.resultFile, "utf8")) : { ok: false, result: null };
  const reported = new Set(result.result?.files || []);
  const unreported = scope.files.filter((file) => !reported.has(file));
  return { ...scope, resultValid: result.ok, resultStatus: result.result?.status, unreported };
}

function merge(job) {
  const { files } = loadRunning(job);
  const check = guard(job);
  if (!check.ok || check.resultStatus !== RESULT_STATUS.done) return print({ merged: false, reason: "guard chưa đạt hoặc result chưa done", ...check });
  if (isRunning(files.pidFile).running) return print({ merged: false, reason: "job còn đang chạy" });
  git(["add", "-A", "--", ".", `:(exclude)${JOB_DIR_NAME}`], files.worktree);
  const message = job.commit || `job ${job.id}`;
  const staged = git(["diff", "--cached", "--quiet"], files.worktree);
  if (!staged.ok) {
    const commit = git(["commit", "-m", message], files.worktree);
    if (!commit.ok) return print({ merged: false, error: commit.err });
  }
  const merged = git(["merge", "--no-ff", "--no-edit", `${BRANCH_PREFIX}${job.id}`]);
  print({ merged: merged.ok, files: check.files, output: merged.out, error: merged.err || undefined });
}

function stop(job) {
  const { files } = loadRunning(job);
  const { pid, running } = isRunning(files.pidFile);
  if (!running) return print({ stopped: false, reason: "không chạy", pid });
  const result = windows ? spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { encoding: "utf8" }) : spawnSync("kill", ["-TERM", String(pid)]);
  print({ stopped: result.status === 0, pid });
}

function cleanup(job) {
  const { files } = loadRunning(job);
  const branch = `${BRANCH_PREFIX}${job.id}`;
  const merged = git(["branch", "--merged", "HEAD", "--list", branch]).out.includes(branch);
  if (!merged && !has("force")) return print({ cleaned: false, reason: "nhánh chưa merge; thêm --force để bỏ" });
  const removed = git(["worktree", "remove", "--force", files.worktree]);
  const deleted = git(["branch", merged ? "-d" : "-D", branch]);
  print({ cleaned: removed.ok && deleted.ok, worktree: removed.err || "removed", branch: deleted.err || "deleted" });
}

function plan(dir) {
  const jobs = readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory())
    .map((entry) => path.join(dir, entry.name, "job.json")).filter(existsSync).map(readJob);
  print({ jobs: jobs.map((job) => ({ id: job.id, agent: job.agent, model: job.model, problems: validateJob(job) })), overlaps: overlappingJobs(jobs) });
}

const planDir = argumentValue("plan");
const jobFile = argumentValue("job");
if (planDir) plan(path.resolve(planDir));
else if (!jobFile) { console.error(USAGE); process.exit(1); }
else {
  const job = readJob(jobFile);
  if (has("start")) start(job);
  else if (has("status")) status(job);
  else if (has("guard")) print(guard(job));
  else if (has("merge")) merge(job);
  else if (has("stop")) stop(job);
  else if (has("cleanup")) cleanup(job);
  else { console.error(USAGE); process.exit(1); }
}
