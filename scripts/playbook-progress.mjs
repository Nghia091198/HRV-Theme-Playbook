import { argumentValue } from "./lib/theme-io.mjs";
import { ACTIONS, applyAction, nextAction, validateProgress } from "./lib/playbook.mjs";
import { readManifest, readProgress, themeSlug, writeProgress } from "./lib/playbook-io.mjs";

const slug = themeSlug();
const type = argumentValue("action");
if (!Object.values(ACTIONS).includes(type)) {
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

const action = {
  type,
  phase: argumentValue("phase"),
  doc: argumentValue("doc"),
  step: argumentValue("step"),
  unit: argumentValue("unit"),
  title: argumentValue("title"),
  evidence: argumentValue("evidence"),
  reason: argumentValue("reason"),
  quote: argumentValue("quote"),
  at: new Date().toISOString(),
};

try {
  const updated = applyAction(progress, manifest, action);
  await writeProgress(slug, updated);
  console.log(JSON.stringify({ applied: { type, phase: action.phase, step: action.step || undefined, unit: action.unit || undefined, doc: action.doc || undefined }, next: nextAction(updated, manifest) }, null, 1));
} catch (error) {
  console.error(JSON.stringify({ rejected: error.message, next: nextAction(progress, manifest) }, null, 1));
  process.exitCode = 1;
}
