import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readManifest, readProgress, themeSlug, writeProgress } from "./lib/playbook-io.mjs";
import { applyAction, nextAction, validateProgress } from "./lib/playbook.mjs";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const slug = themeSlug();
const jobPath = arg("job");
if (!jobPath) {
  console.error([
    "Dùng: node scripts/unit-check.mjs --name=<slug> --job=<file.json trong themes/<slug>/>",
    "job.json: {",
    '  "unit": "<id unit>" (tuỳ chọn, cần khi có steps),',
    '  "phase": "05-build" (mặc định),',
    '  "js": ["theme/assets/x.js", …]  (kiểm cú pháp, đường dẫn trong themes/<slug>/),',
    '  "critical": true                (build-critical-css --write rồi kiểm lại),',
    '  "prune": false                  (settings-validate --prune),',
    '  "steps": [{ "step": "U.1", "evidence": "…" }, …] (ghi tiến độ khi mọi kiểm tra đạt),',
    '  "commit": "<message>"           (git add -A + commit khi mọi kiểm tra đạt)',
    "}",
  ].join("\n"));
  process.exit(1);
}

const themeDir = join("themes", slug);
const theme = join(themeDir, "theme");
const job = JSON.parse(await readFile(join(themeDir, jobPath), "utf8"));
const report = { slug, unit: job.unit || null, checks: {}, ok: true };

const runNode = (script, args) => {
  const result = spawnSync(process.execPath, [join("scripts", script), ...args], { encoding: "utf8" });
  const text = `${result.stdout || ""}${result.stderr || ""}`.trim();
  let data = null;
  try { data = JSON.parse(result.stdout); } catch {}
  return { status: result.status, data, text };
};

const fail = (name, detail) => {
  report.ok = false;
  report.checks[name] = { ok: false, detail };
};

const validateArgs = [`--theme=${theme}`, "--write", ...(job.prune ? ["--prune"] : [])];
const validateWrite = runNode("settings-validate.mjs", validateArgs);
const validateCheck = runNode("settings-validate.mjs", [`--theme=${theme}`]);
const validateIssues = validateCheck.data
  ? [...validateCheck.data.schemaIssues, ...validateCheck.data.missingDataKeysAdded, ...validateCheck.data.orphanDataKeysUnused, ...validateCheck.data.unknownStaticKeys]
  : [validateCheck.text];
if (validateCheck.status !== 0 || validateIssues.length) fail("settings", validateIssues);
else report.checks.settings = { ok: true, added: validateWrite.data?.missingDataKeysAdded ?? [], removed: validateWrite.data?.orphanDataKeysRemoved ?? [], headersRenamed: validateWrite.data?.headers?.renamed ?? 0 };

const liquid = runNode("check-liquid-blocks.mjs", [`--theme=${theme}`]);
if (liquid.status !== 0 || !liquid.data?.balanced) fail("liquid", liquid.data?.unbalanced ?? liquid.text);
else report.checks.liquid = { ok: true, files: liquid.data.filesChecked };

if (Array.isArray(job.js) && job.js.length) {
  const errors = [];
  for (const file of job.js) {
    try {
      new Function(await readFile(join(themeDir, file), "utf8"));
    } catch (error) {
      errors.push(`${file}: ${error.message}`);
    }
  }
  if (errors.length) fail("js", errors);
  else report.checks.js = { ok: true, files: job.js.length };
}

if (job.critical) {
  runNode("build-critical-css.mjs", [`--theme=${theme}`, "--write"]);
  const critical = runNode("build-critical-css.mjs", [`--theme=${theme}`]);
  const summary = critical.data?.summary ?? critical.data;
  const rawConflicts = summary?.cascade_conflicts ?? summary?.cascadeConflicts ?? 0;
  const conflicts = Array.isArray(rawConflicts) ? rawConflicts.length : Number(rawConflicts) || 0;
  const drift = summary?.drift ?? false;
  if (critical.status !== 0 || conflicts || drift) fail("critical", { conflicts: rawConflicts, drift, text: critical.data ? undefined : critical.text });
  else report.checks.critical = { ok: true };
}

if (report.ok && Array.isArray(job.steps) && job.steps.length) {
  const units = Array.isArray(job.units) && job.units.length ? job.units : [job.unit].filter(Boolean);
  if (!units.length) fail("progress", "steps cần unit hoặc units");
  else {
    const manifest = await readManifest();
    let progress = await readProgress(slug);
    for (const unit of units) {
      for (const { step, evidence } of job.steps) {
        progress = applyAction(progress, manifest, { type: "done", phase: job.phase || "05-build", unit, step, evidence: evidence.replaceAll("{unit}", unit), at: new Date().toISOString() });
      }
    }
    const violations = validateProgress(progress, manifest);
    if (violations.length) fail("progress", violations);
    else {
      await writeProgress(slug, progress);
      report.checks.progress = { ok: true, steps: job.steps.map(({ step }) => step) };
      report.next = nextAction(progress, manifest);
    }
  }
}

if (report.ok && job.commit) {
  spawnSync("git", ["add", "-A"], { encoding: "utf8" });
  const commit = spawnSync("git", ["commit", "-m", job.commit], { encoding: "utf8" });
  const output = `${commit.stdout || ""}${commit.stderr || ""}`.trim();
  if (commit.status !== 0 && !/nothing to commit/.test(output)) fail("commit", output);
  else report.checks.commit = { ok: true, summary: output.split("\n")[0] };
}

console.log(JSON.stringify(report, null, 1));
process.exit(report.ok ? 0 : 1);
