export const JOB_DIR_NAME = ".job";
export const WORKTREES_DIR = ".worktrees";
export const BRANCH_PREFIX = "job/";
export const JOB_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const AGENTS = Object.freeze({
  kiro: Object.freeze({ program: "kiro-cli", windowsProgram: "kiro-cli.exe", defaultModel: "claude-sonnet-5.5", defaultEffort: "medium" }),
  codex: Object.freeze({ program: "codex", windowsProgram: "codex.cmd", defaultModel: "", defaultEffort: "" }),
});

export const DEFAULT_KIRO_TRUST_TOOLS = Object.freeze(["fs_read", "fs_write", "execute_bash", "grep", "glob"]);

export const SHARED_FILES = Object.freeze([
  "themes/*/progress.json",
  "themes/*/theme/config/settings_schema.json",
  "themes/*/theme/config/settings_data.json",
  "themes/*/theme/assets/critical.css",
  "themes/*/src/critical-css/**",
  "guides/**",
  "playbook/**",
  "scripts/**",
  "base-theme/**",
  "AGENTS.md",
  "CLAUDE.md",
  "**/.haravan-cli_local.json",
  "**/.env*",
]);

export const RESULT_STATUS = Object.freeze({ done: "done", blocked: "blocked" });

// ASCII only: Windows PowerShell 5 mangles non-ASCII command-line arguments.
export const KICKOFF = `Read ${JOB_DIR_NAME}/JOB.md in this working directory and follow it exactly. Edit only the files it allows. Finish by writing ${JOB_DIR_NAME}/result.json in the format JOB.md gives.`;

export function globToRegExp(glob) {
  let source = "";
  for (let index = 0; index < glob.length; index += 1) {
    const char = glob[index];
    if (char === "*" && glob[index + 1] === "*") {
      source += glob[index + 2] === "/" ? "(?:.*/)?" : ".*";
      index += glob[index + 2] === "/" ? 2 : 1;
    } else if (char === "*") source += "[^/]*";
    else if (char === "?") source += "[^/]";
    else source += char.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${source}$`);
}

export function matchesAny(file, globs) {
  return globs.some((glob) => globToRegExp(glob).test(file));
}

export function validateJob(job) {
  const problems = [];
  if (!JOB_ID_PATTERN.test(job.id || "")) problems.push("id phải là slug (chữ thường, số, gạch nối)");
  if (!AGENTS[job.agent]) problems.push(`agent phải là một trong: ${Object.keys(AGENTS).join(", ")}`);
  if (!job.prompt) problems.push("thiếu prompt (đường dẫn JOB.md nguồn)");
  if (!Array.isArray(job.allowed) || !job.allowed.length) problems.push("allowed phải là danh sách glob file được sửa");
  const sharedAllowed = (job.allowed || []).filter((glob) => SHARED_FILES.some((shared) => globToRegExp(shared).test(glob.replace(/\*+/g, "x"))));
  if (sharedAllowed.length && !job.allowShared) problems.push(`allowed chạm file dùng chung (chỉ orchestrator sửa): ${sharedAllowed.join(", ")}`);
  return problems;
}

export function checkScope(changedFiles, job) {
  const files = changedFiles.filter((file) => file && !file.startsWith(`${JOB_DIR_NAME}/`));
  const shared = job.allowShared ? [] : files.filter((file) => matchesAny(file, SHARED_FILES));
  const outside = files.filter((file) => !matchesAny(file, job.allowed));
  return { files, shared, outside, ok: !shared.length && !outside.length };
}

export function overlappingJobs(jobs) {
  const clashes = [];
  for (let first = 0; first < jobs.length; first += 1) {
    for (let second = first + 1; second < jobs.length; second += 1) {
      const shared = jobs[first].allowed.filter((glob) => jobs[second].allowed.includes(glob));
      if (shared.length) clashes.push({ jobs: [jobs[first].id, jobs[second].id], globs: shared });
    }
  }
  return clashes;
}

export function agentCommand(job, { windows = false } = {}) {
  const agent = AGENTS[job.agent];
  const program = windows ? agent.windowsProgram : agent.program;
  const model = job.model || agent.defaultModel;
  const effort = job.effort || agent.defaultEffort;
  if (job.agent === "kiro") {
    const trust = (job.trustTools || DEFAULT_KIRO_TRUST_TOOLS).join(",");
    const args = ["chat", "--no-interactive", "--trust-workspace", `--trust-tools=${trust}`];
    if (model) args.push("--model", model);
    if (effort) args.push("--effort", effort);
    args.push(KICKOFF);
    return { program, args, stdin: "" };
  }
  const args = ["exec", "--json", "--sandbox", "workspace-write", "--skip-git-repo-check"];
  if (model) args.push("--model", model);
  args.push("-o", `${JOB_DIR_NAME}/last-message.md`, "-");
  return { program, args, stdin: KICKOFF };
}

export function parseResult(text) {
  try {
    const result = JSON.parse(text);
    const status = Object.values(RESULT_STATUS).includes(result.status) ? result.status : "";
    return { ok: Boolean(status), result };
  } catch {
    return { ok: false, result: null };
  }
}
