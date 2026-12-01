import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readManifest, readProgress, themeSlug, writeProgress } from "./lib/playbook-io.mjs";
import { applyAction, nextAction, validateProgress } from "./lib/playbook.mjs";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const slug = themeSlug();
const phase = arg("phase") || "05-build";
const unit = arg("unit");
const input = arg("input");
if (!unit || !input) {
  console.error("Dùng: node scripts/playbook-unit-steps.mjs --name=<slug> --unit=<id> --input=<file.json> [--phase=05-build]; file là mảng [{ \"step\": \"U.1\", \"evidence\": \"…\" }].");
  process.exit(1);
}

try {
  const steps = JSON.parse(await readFile(join("themes", slug, input), "utf8"));
  if (!Array.isArray(steps) || !steps.length) throw new Error("File input phải là mảng bước khác rỗng.");
  const manifest = await readManifest();
  let progress = await readProgress(slug);
  for (const { step, evidence } of steps) {
    progress = applyAction(progress, manifest, { type: "done", phase, unit, step, evidence, at: new Date().toISOString() });
  }
  const violations = validateProgress(progress, manifest);
  if (violations.length) throw new Error(violations.join(" "));
  await writeProgress(slug, progress);
  console.log(JSON.stringify({ applied: steps.map(({ step }) => `${unit} ${step}`), next: nextAction(progress, manifest) }, null, 1));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
