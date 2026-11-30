import { readFile } from "node:fs/promises";
import path from "node:path";
import { resolveThemeContext } from "./lib/theme-io.mjs";

const CONFIG_FILES = Object.freeze(["settings_schema.json", "settings_data.json"]);

const config = path.join(resolveThemeContext().themeDir, "config");
for (const name of CONFIG_FILES) {
  const buffer = await readFile(path.join(config, name));
  const text = buffer.toString("utf8");
  const lines = text.split(/\r?\n/);
  console.log(JSON.stringify({
    file: name,
    bom: buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf,
    crlf: (text.match(/\r\n/g) ?? []).length,
    lf: (text.match(/(?<!\r)\n/g) ?? []).length,
    tab_indented: lines.filter((line) => /^\t/.test(line)).length,
    space_indented: lines.filter((line) => /^ {2,}/.test(line)).length,
    trailing_whitespace: lines.filter((line) => /[ \t]+$/.test(line)).length,
    final_newline: /\n$/.test(text),
  }));
}
