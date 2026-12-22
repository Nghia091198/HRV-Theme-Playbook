import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";
import { WORKTREES_DIR } from "./lib/agent-job.mjs";

const USAGE = "Dùng: --prepare [--katas=a,b | --kata=a --kata=b] [--agent=kiro] [--model=…] [--effort=…] [--run=<id>] | --start --run=<id> | --score --run=<id> | --history";
const TRAINING_DIR = path.join(ROOT, "training", "design");
const KATAS_DIR = path.join(TRAINING_DIR, "katas");
const RUNS_DIR = path.join(ROOT, "training", "runs");
const HISTORY_FILE = path.join(TRAINING_DIR, "history.md");
const WORKER_RULES = path.join(TRAINING_DIR, "rules-for-worker.md");
const DEFAULT_MODEL = Object.freeze({ kiro: "claude-sonnet-5.5", codex: "" });
const SELF_CHECK_ROUNDS = 2;

const posix = (file) => file.split(path.sep).join("/");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const print = (value) => console.log(JSON.stringify(value, null, 1));
const katas = () => readdirSync(KATAS_DIR).filter((id) => existsSync(path.join(KATAS_DIR, id, "kata.json")));
const jobId = (run, kata) => `train-${run}-${kata}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
const outFile = (run, kata) => `training/runs/${run}/out/${kata}.html`;

function node(args) {
  const result = spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  return { ok: result.status === 0 || result.status === 2, out: result.stdout || "", err: result.stderr || "" };
}

function jobPrompt(run, kata) {
  const definition = readJson(path.join(KATAS_DIR, kata, "kata.json"));
  const task = readFileSync(path.join(KATAS_DIR, kata, "TASK.md"), "utf8");
  const lintScript = posix(path.join(ROOT, "scripts", "design-lint.mjs"));
  const workerHtml = posix(path.resolve(ROOT, WORKTREES_DIR, jobId(run, kata), outFile(run, kata)));
  const kataJson = posix(path.join(KATAS_DIR, kata, "kata.json"));
  return `# Bài tập thiết kế ${kata} — ${definition.title}

${task}
${readFileSync(WORKER_RULES, "utf8")}
## Đầu ra (bắt buộc)

- Một file HTML tự chứa: \`${outFile(run, kata)}\` (CSS trong \`<style>\`, không JS bắt buộc, không tải tài nguyên mạng).
- \`<body data-width="1440">\`; khung mẫu là một phần tử \`<div data-out="${kata}.jpg">\` bọc toàn bộ trang.
- Font chỉ khai báo bằng \`font-family\` theo brief (máy chấm tự nạp Be Vietnam Pro, Playfair Display, Inter).
- Không xem / sao chép mẫu cũ trong \`themes/*/design/\` (đây là bài kiểm tra).

## Tự kiểm (tối đa ${SELF_CHECK_ROUNDS} lần)

\`\`\`
node "${lintScript}" --html="${workerHtml}" --expect="${kataJson}"
\`\`\`

Sửa mọi mục trong \`failed\` rồi chạy lại.

## Kết quả: ghi \`.job/result.json\`

{"status":"done|blocked","files":["${outFile(run, kata)}"],"checks":[{"cmd":"design-lint","result":"<điểm và failed>"}],"notes":"<ý tưởng chính của mẫu>","risks":[]}
`;
}

function prepare() {
  const run = argumentValue("run") || new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
  const agent = argumentValue("agent") || "kiro";
  const named = process.argv.filter((value) => value.startsWith("--kata=")).map((value) => value.slice("--kata=".length));
  const chosen = named.length ? named : (argumentValue("katas") || katas().join(",")).split(",").filter(Boolean);
  const runDir = path.join(RUNS_DIR, run);
  for (const kata of chosen) {
    const dir = path.join(runDir, "jobs", kata);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "JOB.md"), jobPrompt(run, kata), "utf8");
    writeFileSync(path.join(dir, "job.json"), JSON.stringify({
      id: jobId(run, kata), agent, model: argumentValue("model") || DEFAULT_MODEL[agent], effort: argumentValue("effort") || "medium",
      prompt: "JOB.md", allowed: [outFile(run, kata), `training/runs/${run}/out/${kata}/**`], commit: `training ${run} ${kata}`,
    }, null, 1));
  }
  writeFileSync(path.join(runDir, "run.json"), JSON.stringify({ run, agent, model: argumentValue("model") || DEFAULT_MODEL[agent], katas: chosen, createdAt: new Date().toISOString() }, null, 1));
  print({ run, katas: chosen, jobs: posix(path.relative(ROOT, path.join(runDir, "jobs"))), next: `node scripts/training-run.mjs --start --run=${run}` });
}

function start() {
  const run = argumentValue("run");
  const { katas: chosen } = readJson(path.join(RUNS_DIR, run, "run.json"));
  const started = chosen.map((kata) => {
    const result = node([path.join("scripts", "agent-job.mjs"), `--job=${posix(path.join("training", "runs", run, "jobs", kata, "job.json"))}`, "--start"]);
    return { kata, output: (result.out || result.err).trim().slice(0, 300) };
  });
  print({ run, started });
}

function lint(htmlFile, kataJson, only) {
  const args = [path.join("scripts", "design-lint.mjs"), `--html=${htmlFile}`, `--expect=${kataJson}`, "--json"];
  if (only) args.push(`--only=${only}`);
  const result = node(args);
  try { return JSON.parse(result.out)[0] || null; } catch { return null; }
}

function score() {
  const run = argumentValue("run");
  const meta = readJson(path.join(RUNS_DIR, run, "run.json"));
  const rows = [];
  for (const kata of meta.katas) {
    const definition = readJson(path.join(KATAS_DIR, kata, "kata.json"));
    const kataJson = posix(path.relative(ROOT, path.join(KATAS_DIR, kata, "kata.json")));
    const candidates = [path.join(WORKTREES_DIR, jobId(run, kata), outFile(run, kata)), outFile(run, kata)];
    const html = candidates.find((file) => existsSync(path.join(ROOT, file)));
    const golden = lint(definition.golden.html, kataJson, definition.golden.only);
    const worker = html ? lint(posix(html), kataJson) : null;
    const failed = worker ? Object.entries(worker.checks).filter(([, check]) => check.pass === false).map(([id, check]) => `${id}: ${check.detail}`) : ["không có file đầu ra"];
    rows.push({ kata, score: worker?.score ?? 0, golden: golden?.score ?? null, file: html ? posix(html) : null, failed });
  }
  const average = Math.round(rows.reduce((sum, row) => sum + row.score, 0) / (rows.length || 1));
  const report = { run, agent: meta.agent, model: meta.model, average, rows, scoredAt: new Date().toISOString() };
  writeFileSync(path.join(RUNS_DIR, run, "scores.json"), JSON.stringify(report, null, 1));
  if (!existsSync(HISTORY_FILE)) writeFileSync(HISTORY_FILE, "# Lịch sử phòng tập thiết kế\n\n| Run | Agent · model | Điểm TB | Từng bài (điểm / mẫu chốt) | Phiếu người (/25) |\n|---|---|---|---|---|\n", "utf8");
  const line = `| ${run} | ${meta.agent} · ${meta.model} | ${average} | ${rows.map((row) => `${row.kata} ${row.score}/${row.golden ?? "?"}`).join(" · ")} |  |\n`;
  writeFileSync(HISTORY_FILE, readFileSync(HISTORY_FILE, "utf8") + line, "utf8");
  print(report);
}

function history() {
  console.log(existsSync(HISTORY_FILE) ? readFileSync(HISTORY_FILE, "utf8") : "Chưa có lần chạy nào.");
}

if (process.argv.includes("--prepare")) prepare();
else if (process.argv.includes("--start") && argumentValue("run")) start();
else if (process.argv.includes("--score") && argumentValue("run")) score();
else if (process.argv.includes("--history")) history();
else { console.error(USAGE); process.exit(1); }
