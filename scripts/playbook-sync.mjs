import { readManifest, readProgress, themeSlug, writeProgress } from "./lib/playbook-io.mjs";
import { syncSteps } from "./lib/playbook.mjs";

const slug = themeSlug();
const manifest = await readManifest();
const progress = await readProgress(slug);

try {
  const { progress: synced, changes } = syncSteps(progress, manifest);
  if (!process.argv.includes("--write")) {
    console.log(JSON.stringify({ mode: "xem trước (thêm --write để ghi)", changes }, null, 1));
    process.exit(0);
  }
  await writeProgress(slug, synced);
  console.log(JSON.stringify({ written: `themes/${slug}/progress.json`, changes }, null, 1));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
