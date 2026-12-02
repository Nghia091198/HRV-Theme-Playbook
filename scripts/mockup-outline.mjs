import { readFile } from "node:fs/promises";

const file = process.argv.find((item) => item.startsWith("--file="))?.slice(7);
const section = process.argv.find((item) => item.startsWith("--section="))?.slice(10);
if (!file) {
  console.error("Dùng: --file=<html> [--section=<chuỗi class của section cần in đầy đủ>]");
  process.exit(1);
}
const html = await readFile(file, "utf8");
const blocks = [...html.matchAll(/<(section|header|footer)\b[^>]*class="([^"]*)"[^>]*>/g)];

if (section) {
  const match = /^\d+$/.test(section) ? blocks[Number(section)] : blocks.find((block) => block[2].includes(section));
  if (!match) {
    console.error("Không thấy section.");
    process.exit(1);
  }
  const start = match.index;
  const tag = match[1];
  let depth = 0;
  const pattern = new RegExp(`<(/?)${tag}\\b`, "g");
  pattern.lastIndex = start;
  let end = html.length;
  for (let found = pattern.exec(html); found; found = pattern.exec(html)) {
    depth += found[1] ? -1 : 1;
    if (depth === 0) {
      end = html.indexOf(">", found.index) + 1;
      break;
    }
  }
  console.log(html.slice(start, end).replace(/\s+/g, " "));
  process.exit(0);
}

for (const block of blocks) {
  const after = html.slice(block.index, block.index + 4000);
  const headings = [...after.matchAll(/<(h1|h2|h3|p class="[^"]*eyebrow[^"]*")[^>]*>([^<]{1,80})/g)].slice(0, 3).map((item) => item[2].trim());
  console.log(`${block[1]}.${block[2]} :: ${headings.join(" | ")}`);
}
