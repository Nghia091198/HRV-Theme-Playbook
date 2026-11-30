import { argumentValue, readLiquidFiles, resolveThemeContext } from "./lib/theme-io.mjs";

const BLOCK_TAGS = Object.freeze(["if", "unless", "for", "case", "capture", "comment", "paginate", "form", "raw"]);

function blockProblems(text) {
  const stack = [];
  const problems = [];
  for (const match of text.matchAll(/\{%-?\s*(\w+)/g)) {
    const tag = match[1];
    const line = text.slice(0, match.index).split("\n").length;
    if (BLOCK_TAGS.includes(tag)) stack.push({ tag, line });
    else if (tag.startsWith("end") && BLOCK_TAGS.includes(tag.slice(3))) {
      const open = stack.pop();
      if (!open || open.tag !== tag.slice(3)) problems.push(`dòng ${line}: ${tag} không khớp ${open ? `${open.tag} (dòng ${open.line})` : "(không có thẻ mở)"}`);
    }
  }
  stack.forEach((open) => problems.push(`dòng ${open.line}: ${open.tag} chưa đóng`));
  return problems;
}

const context = resolveThemeContext();
const onlyFile = argumentValue("file");
const files = (await readLiquidFiles(context)).filter(({ file }) => !onlyFile || file === onlyFile);
const unbalanced = files.map(({ file, liquid }) => ({ file, problems: blockProblems(liquid) })).filter(({ problems }) => problems.length > 0);

console.log(JSON.stringify({ theme: context.themeLabel, filesChecked: files.length, balanced: unbalanced.length === 0, unbalanced }, null, 1));
process.exitCode = unbalanced.length === 0 && files.length > 0 ? 0 : 1;
