import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { argumentValue, ROOT } from "./lib/theme-io.mjs";

const USAGE = "Dùng: --paths=<file,…> | --paths-file=<file, mỗi dòng một đường dẫn> --message-file=<file> [--push] | --push-only";

function git(args) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  return { ok: result.status === 0, out: `${result.stdout || ""}${result.stderr || ""}`.trim() };
}

const REMOTE = "origin";

if (process.argv.includes("--push-only")) {
  const push = git(["push", "-u", REMOTE, "HEAD"]);
  console.log(JSON.stringify({ pushed: push.ok, pushOutput: push.out.split(/\r?\n/).slice(-5) }, null, 1));
  process.exit(push.ok ? 0 : 1);
}

const pathsFile = argumentValue("paths-file");
const paths = (pathsFile ? readFileSync(pathsFile, "utf8").split(/\r?\n/) : argumentValue("paths").split(","))
  .map((item) => item.trim()).filter(Boolean);
const messageFile = argumentValue("message-file");
if (!paths.length || !messageFile) {
  console.error(USAGE);
  process.exit(1);
}

const added = git(["add", "--", ...paths]);
if (!added.ok) {
  console.error(added.out);
  process.exit(1);
}
const commit = git(["commit", "-F", messageFile, "--", ...paths]);
const result = { committed: commit.ok, output: commit.out.split(/\r?\n/).slice(0, 5) };
if (commit.ok && process.argv.includes("--push")) {
  const push = git(["push", "-u", REMOTE, "HEAD"]);
  Object.assign(result, { pushed: push.ok, pushOutput: push.out.split(/\r?\n/).slice(-5) });
}
console.log(JSON.stringify(result, null, 1));
process.exitCode = result.committed && result.pushed !== false ? 0 : 1;
