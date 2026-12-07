import assert from "node:assert/strict";
import test from "node:test";
import { KICKOFF, agentCommand, checkScope, globToRegExp, overlappingJobs, parseResult, validateJob } from "../scripts/lib/agent-job.mjs";

const job = { id: "home-hero", agent: "kiro", prompt: "JOB.md", allowed: ["themes/demo/theme/snippets/home-hero.liquid", "themes/demo/theme/assets/home-hero.*", "themes/demo/groups/6-1-*.json"] };

test("globToRegExp handles *, ** and literal dots", () => {
  assert.ok(globToRegExp("themes/*/theme/assets/a.css").test("themes/x/theme/assets/a.css"));
  assert.ok(!globToRegExp("themes/*/theme/assets/a.css").test("themes/x/theme/assets/aXcss"));
  assert.ok(globToRegExp("guides/**").test("guides/a/b.md"));
  assert.ok(globToRegExp("**/.env*").test(".env.local"));
});

test("validateJob rejects shared files and bad ids", () => {
  assert.deepEqual(validateJob(job), []);
  assert.ok(validateJob({ ...job, id: "Bad Id" }).length);
  assert.match(validateJob({ ...job, allowed: ["themes/demo/theme/config/settings_schema.json"] }).join(), /dùng chung/);
  assert.deepEqual(validateJob({ ...job, allowed: ["themes/demo/theme/config/settings_schema.json"], allowShared: true }), []);
});

test("checkScope flags files outside the allowed list and shared files", () => {
  const scope = checkScope([
    "themes/demo/theme/snippets/home-hero.liquid",
    "themes/demo/theme/assets/home-hero.css",
    "themes/demo/theme/config/settings_data.json",
    "themes/demo/theme/snippets/header.liquid",
    ".job/result.json",
  ], job);
  assert.equal(scope.ok, false);
  assert.deepEqual(scope.shared, ["themes/demo/theme/config/settings_data.json"]);
  assert.deepEqual(scope.outside, ["themes/demo/theme/config/settings_data.json", "themes/demo/theme/snippets/header.liquid"]);
  assert.equal(checkScope(["themes/demo/theme/snippets/home-hero.liquid"], job).ok, true);
});

test("overlappingJobs reports globs claimed by two jobs", () => {
  const other = { id: "home-slider", allowed: ["themes/demo/theme/assets/home-hero.*"] };
  assert.deepEqual(overlappingJobs([job, other]), [{ jobs: ["home-hero", "home-slider"], globs: ["themes/demo/theme/assets/home-hero.*"] }]);
});

test("agentCommand builds headless kiro and codex invocations", () => {
  const kiro = agentCommand({ ...job, model: "claude-haiku-5.5", effort: "low" });
  assert.equal(kiro.program, "kiro-cli");
  assert.ok(kiro.args.includes("--no-interactive"));
  assert.deepEqual(kiro.args.slice(-5), ["--model", "claude-haiku-5.5", "--effort", "low", KICKOFF]);
  const codex = agentCommand({ ...job, agent: "codex" }, { windows: true });
  assert.equal(codex.program, "codex.cmd");
  assert.equal(codex.stdin, KICKOFF);
  assert.ok(codex.args.includes("workspace-write"));
});

test("parseResult accepts only known statuses", () => {
  assert.equal(parseResult('{"status":"done","files":[]}').ok, true);
  assert.equal(parseResult('{"status":"ok"}').ok, false);
  assert.equal(parseResult("not json").ok, false);
});
