import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./theme-io.mjs";
import { BRANCH_PREFIX, JOB_DIR_NAME, WORKTREES_DIR, checkScope, parseResult } from "./agent-job.mjs";

export function git(args, cwd = ROOT) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", windowsHide: true });
  return { ok: result.status === 0, out: (result.stdout || "").trim(), err: (result.stderr || "").trim() };
}

export function readJob(file) {
  const job = JSON.parse(readFileSync(file, "utf8"));
  return { ...job, dir: path.dirname(path.resolve(file)) };
}

export function jobPaths(job) {
  const worktree = path.join(ROOT, WORKTREES_DIR, job.id);
  const jobDir = path.join(worktree, JOB_DIR_NAME);
  return { worktree, jobDir, log: path.join(jobDir, "run.log"), pidFile: path.join(jobDir, "run.pid"), resultFile: path.join(jobDir, "result.json"), storedJob: path.join(jobDir, "job.json") };
}

export function processState(pidFile) {
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  if (!pid) return { pid, running: false };
  try { process.kill(pid, 0); return { pid, running: true }; } catch { return { pid, running: false }; }
}

export function withBaseCommit(job) {
  const { storedJob } = jobPaths(job);
  const stored = existsSync(storedJob) ? JSON.parse(readFileSync(storedJob, "utf8")) : {};
  return { ...job, baseCommit: stored.baseCommit || "HEAD" };
}

export function changedFiles(job, worktree) {
  const status = git(["status", "--porcelain", "-uall"], worktree).out.split(/\r?\n/).filter(Boolean)
    .map((line) => line.slice(3).replace(/^"|"$/g, "").split(" -> ").pop());
  const committed = git(["diff", "--name-only", `${job.baseCommit}...HEAD`], worktree).out.split(/\r?\n/).filter(Boolean);
  return [...new Set([...status, ...committed])];
}

export function readResult(resultFile) {
  return existsSync(resultFile) ? parseResult(readFileSync(resultFile, "utf8")) : { ok: false, result: null };
}

export function jobScope(job) {
  const running = withBaseCommit(job);
  const { worktree } = jobPaths(job);
  return existsSync(worktree) ? checkScope(changedFiles(running, worktree), running) : null;
}

export function mergedJobIds() {
  const subjects = git(["log", "--merges", "--format=%s", "-n", "500"]).out.split(/\r?\n/);
  const pattern = new RegExp(`'${BRANCH_PREFIX}([a-z0-9-]+)'`);
  return new Set(subjects.map((subject) => pattern.exec(subject)?.[1]).filter(Boolean));
}
