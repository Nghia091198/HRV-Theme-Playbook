import { argumentValue } from "./lib/theme-io.mjs";
import { manifestDocIssues, nextAction, validateProgress } from "./lib/playbook.mjs";
import { readManifest, readProgress, readRepoDoc, themeSlug } from "./lib/playbook-io.mjs";

const manifest = await readManifest();
const docIssues = manifestDocIssues(manifest, readRepoDoc);
const missingReads = [...new Set(manifest.phases.flatMap((phase) => phase.reads))].filter((doc) => readRepoDoc(doc) === null).map((doc) => `Tài liệu bắt buộc đọc không tồn tại: ${doc}.`);
const report = { manifest: { issues: [...docIssues, ...missingReads] } };

if (argumentValue("name")) {
  const slug = themeSlug();
  const progress = await readProgress(slug);
  report.theme = slug;
  report.violations = validateProgress(progress, manifest);
  report.next = nextAction(progress, manifest);
}

console.log(JSON.stringify(report, null, 1));
process.exitCode = report.manifest.issues.length || report.violations?.length ? 1 : 0;
