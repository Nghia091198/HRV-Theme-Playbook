import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Read-only: balance of Liquid block tags (if/unless/for/case/capture/comment) in a theme file (--file=templates/x.liquid).
const rel = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "templates/page.faq.liquid";
const text = await readFile(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "FOX Fashion", rel), "utf8");
const BLOCKS = ["if", "unless", "for", "case", "capture", "comment", "paginate", "form"];
const stack = [];
const problems = [];
for (const match of text.matchAll(/\{%-?\s*(\w+)/g)) {
  const tag = match[1];
  const line = text.slice(0, match.index).split("\n").length;
  if (BLOCKS.includes(tag)) stack.push({ tag, line });
  else if (tag.startsWith("end") && BLOCKS.includes(tag.slice(3))) {
    const open = stack.pop();
    if (!open || open.tag !== tag.slice(3)) problems.push(`dòng ${line}: ${tag} không khớp ${open ? `${open.tag} (dòng ${open.line})` : "(không có thẻ mở)"}`);
  }
}
stack.forEach((open) => problems.push(`dòng ${open.line}: ${open.tag} chưa đóng`));
console.log(JSON.stringify({ file: rel, balanced: problems.length === 0, problems }, null, 1));
