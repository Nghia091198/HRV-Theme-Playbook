import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { argumentValue } from "./lib/theme-io.mjs";
import { themeSlug, workspaceFile } from "./lib/playbook-io.mjs";
import { assertExtensionMatches, decodeBase64Payload, detectImageType, parseChunkedPayload } from "./lib/base64-import.mjs";

const slug = themeSlug();
const sourceArgument = argumentValue("src");
const outArgument = argumentValue("out");
if (!sourceArgument || !outArgument) {
  console.error("Cần --src=<file base64 trong themes/<slug>/> và --out=<file ảnh đích>.");
  process.exit(1);
}

const source = workspaceFile(slug, sourceArgument);
const destination = workspaceFile(slug, outArgument);
const raw = await readFile(source, "utf8");
let base64 = raw;
if (process.argv.includes("--chunked")) {
  const { body, problems } = parseChunkedPayload(raw);
  if (problems.length) {
    console.error(JSON.stringify({ error: "Có dòng hỏng khi chuyển, sửa các dòng này rồi chạy lại.", problems }, null, 1));
    process.exit(1);
  }
  base64 = body;
}
const data = decodeBase64Payload(base64);
const type = detectImageType(data);
assertExtensionMatches(destination, type);
const expectedHash = argumentValue("sha256").toLowerCase();
const actualHash = createHash("sha256").update(data).digest("hex");
if (expectedHash && expectedHash !== actualHash) {
  console.error(JSON.stringify({ error: "Sai mã sha256: dữ liệu bị hỏng khi chuyển, không ghi file.", expected: expectedHash, actual: actualHash }, null, 1));
  process.exit(1);
}

if (!process.argv.includes("--write")) {
  console.log(JSON.stringify({ mode: "xem trước (thêm --write để ghi)", type, bytes: data.length, out: outArgument }, null, 1));
  process.exit(0);
}

await mkdir(path.dirname(destination), { recursive: true });
await writeFile(destination, data);
// Xoá file base64 trung gian để không bị commit nhầm hoặc giải mã lại lần sau.
await rm(source);
console.log(JSON.stringify({ written: outArgument, type, bytes: data.length }, null, 1));
