import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import { nextAction } from "./lib/playbook.mjs";
import { MANIFEST_PATH, THEMES_DIR } from "./lib/playbook-io.mjs";
import { jobPaths, jobScope, mergedJobIds, processState, readJob, readResult } from "./lib/agent-job-io.mjs";
import { DEFAULT_PORT, LANES, LOG_TAIL_LINES, POLL_SECONDS, STATE_TONE, deriveJobState, orchestratorQueue, phaseSummary } from "./lib/jobs-dashboard.mjs";

const USAGE = "Dùng: (không cờ) in JSON | --write | --serve [--port=4321] | --background [--open] | --stop";
const PAGE_FILE = path.join(ROOT, "scripts", "lib", "jobs-dashboard-page.html");
const STATIC_OUT = path.join(ROOT, "reports", "jobs-dashboard.html");
const HOST = "127.0.0.1";
const STATE_PLACEHOLDER = "/*__STATE__*/null";
const PID_FILE = path.join(ROOT, "reports", "jobs-dashboard.pid");

const isoMtime = (file) => (existsSync(file) ? statSync(file).mtime.toISOString() : "");
const directories = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name) : []);

function jobTitle(job) {
  const file = path.resolve(job.dir, job.prompt || "JOB.md");
  const heading = existsSync(file) ? /^#\s+(.+)$/m.exec(readFileSync(file, "utf8"))?.[1] : "";
  return heading || job.id;
}

function logTail(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(-LOG_TAIL_LINES).map((line) => line.slice(0, 220));
}

function collectJob(theme, file, merged) {
  const job = readJob(file);
  const files = jobPaths(job);
  const hasWorktree = existsSync(files.worktree);
  const { pid, running } = hasWorktree ? processState(files.pidFile) : { pid: 0, running: false };
  const { result } = hasWorktree ? readResult(files.resultFile) : { result: null };
  const scope = hasWorktree ? jobScope(job) : null;
  const state = deriveJobState({ merged: merged.has(job.id), hasWorktree, running, resultStatus: result?.status, scopeOk: scope?.ok });
  return {
    theme, id: job.id, title: jobTitle(job), agent: job.agent, model: job.model || "", effort: job.effort || "", state, tone: STATE_TONE[state],
    pid, running, filesChanged: scope?.files.length ?? 0, outside: scope?.outside || [], shared: scope?.shared || [],
    startedAt: isoMtime(files.storedJob), updatedAt: isoMtime(files.log) || isoMtime(files.resultFile),
    notes: result?.notes || "", risks: result?.risks || [], log: logTail(files.log),
  };
}

function collectState() {
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const merged = mergedJobIds();
  const themes = [];
  const jobs = [];
  for (const slug of directories(THEMES_DIR)) {
    const progressFile = path.join(THEMES_DIR, slug, "progress.json");
    if (existsSync(progressFile)) {
      const progress = JSON.parse(readFileSync(progressFile, "utf8"));
      themes.push({ slug, next: nextAction(progress, manifest), phases: phaseSummary(progress).map((phase, index) => ({ ...phase, title: manifest.phases[index]?.title || phase.id })) });
    }
    const jobsDir = path.join(THEMES_DIR, slug, "jobs");
    for (const id of directories(jobsDir)) {
      const file = path.join(jobsDir, id, "job.json");
      if (existsSync(file)) jobs.push(collectJob(slug, file, merged));
    }
  }
  return { generatedAt: new Date().toISOString(), pollSeconds: POLL_SECONDS, lanes: LANES, themes, jobs, queue: orchestratorQueue(themes, jobs) };
}

function page(state) {
  const html = readFileSync(PAGE_FILE, "utf8");
  return state ? html.replace(STATE_PLACEHOLDER, JSON.stringify(state).replaceAll("<", "\\u003c")) : html;
}

function openBrowser(url) {
  if (process.platform === "win32") spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
  else spawn(process.platform === "darwin" ? "open" : "xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
}

function serverRunning() {
  const pid = existsSync(PID_FILE) ? Number(readFileSync(PID_FILE, "utf8")) : 0;
  if (!pid) return 0;
  try { process.kill(pid, 0); return pid; } catch { return 0; }
}

if (process.argv.includes("--background")) {
  const port = Number(argumentValue("port") || DEFAULT_PORT);
  const url = `http://${HOST}:${port}`;
  let pid = serverRunning();
  if (!pid) {
    const child = spawn(process.execPath, [path.join(ROOT, "scripts", "jobs-dashboard.mjs"), "--serve", `--port=${port}`], { cwd: ROOT, detached: true, stdio: "ignore", windowsHide: true });
    child.unref();
    pid = child.pid;
    await mkdir(path.dirname(PID_FILE), { recursive: true });
    writeFileSync(PID_FILE, String(pid));
  }
  if (process.argv.includes("--open")) openBrowser(url);
  console.log(JSON.stringify({ url, pid }));
} else if (process.argv.includes("--stop")) {
  const pid = serverRunning();
  if (pid) {
    if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"]);
    else process.kill(pid);
  }
  if (existsSync(PID_FILE)) unlinkSync(PID_FILE);
  console.log(JSON.stringify({ stopped: Boolean(pid), pid }));
} else if (process.argv.includes("--serve")) {
  const port = Number(argumentValue("port") || DEFAULT_PORT);
  createServer((request, response) => {
    try {
      if (request.url.startsWith("/api/state")) {
        response.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
        response.end(JSON.stringify(collectState()));
      } else {
        response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        response.end(page(null));
      }
    } catch (error) {
      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end(String(error.stack || error));
    }
  }).on("error", (error) => {
    writeFileSync(path.join(ROOT, "reports", "jobs-dashboard.log"), `${new Date().toISOString()} ${error.code === "EADDRINUSE" ? `cổng ${port} đang bị chiếm (bảng cũ còn chạy?)` : error.message}\n`, { flag: "a" });
    process.exit(1);
  }).listen(port, HOST, () => console.log(`Dashboard: http://${HOST}:${port}  (Ctrl+C để dừng)`));
} else if (process.argv.includes("--write")) {
  await mkdir(path.dirname(STATIC_OUT), { recursive: true });
  await writeFile(STATIC_OUT, page(collectState()), "utf8");
  console.log(JSON.stringify({ written: path.relative(ROOT, STATIC_OUT) }));
} else if (process.argv.length > 2 && !process.argv.includes("--json")) {
  console.error(USAGE);
  process.exit(1);
} else {
  const state = collectState();
  console.log(JSON.stringify({ generatedAt: state.generatedAt, queue: state.queue, jobs: state.jobs.map(({ theme, id, agent, model, state: jobState, filesChanged, outside, shared }) => ({ theme, id, agent, model, state: jobState, filesChanged, outside, shared })), themes: state.themes.map((theme) => ({ slug: theme.slug, next: theme.next.message })) }, null, 1));
}
