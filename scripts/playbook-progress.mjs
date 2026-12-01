import { readFile, rm } from "node:fs/promises";
import { argumentValue } from "./lib/theme-io.mjs";
import { ACTIONS, ACTION_TEXT_FIELDS, ACTION_TYPE_FIELD, applyAction, buildAction, nextAction, validateProgress } from "./lib/playbook.mjs";
import { readManifest, readProgress, themeSlug, workspaceFile, writeProgress } from "./lib/playbook-io.mjs";

const slug = themeSlug();
const inputArgument = argumentValue("input");
const inputFile = inputArgument ? workspaceFile(slug, inputArgument) : null;
const input = inputFile ? JSON.parse(await readFile(inputFile, "utf8")) : {};

const cliValues = Object.fromEntries([ACTION_TYPE_FIELD, ...ACTION_TEXT_FIELDS].map((field) => [field, argumentValue(field)]));
let action;
try {
  action = buildAction({ cliValues, input, at: new Date().toISOString() });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (!Object.values(ACTIONS).includes(action.type)) {
  console.error(`--action phải là một trong: ${Object.values(ACTIONS).join(", ")}.`);
  process.exit(1);
}

const manifest = await readManifest();
const progress = await readProgress(slug);
const existingViolations = validateProgress(progress, manifest);
if (existingViolations.length) {
  console.error(JSON.stringify({ error: "progress.json đang sai luật; sửa trước khi ghi tiếp.", violations: existingViolations }, null, 1));
  process.exit(1);
}

try {
  const updated = applyAction(progress, manifest, action);
  await writeProgress(slug, updated);
  // Xoá sau khi ghi để lời user của lần này không bị dùng lại cho bước khác.
  if (inputFile) await rm(inputFile);
  console.log(JSON.stringify({ applied: { type: action.type, phase: action.phase, step: action.step || undefined, unit: action.unit || undefined, doc: action.doc || undefined, quote: action.quote || undefined }, next: nextAction(updated, manifest) }, null, 1));
} catch (error) {
  console.error(JSON.stringify({ rejected: error.message, next: nextAction(progress, manifest) }, null, 1));
  process.exitCode = 1;
}
