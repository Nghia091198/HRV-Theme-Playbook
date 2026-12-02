import { readFile } from "node:fs/promises";

for (const file of process.argv.slice(2).filter((item) => !item.startsWith("--"))) {
  new Function(await readFile(file, "utf8"));
  console.log(`${file}: cú pháp hợp lệ`);
}
