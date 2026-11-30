import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: export every rich-text body (products, collections, pages, articles) of the store to
// ../tmp/content-corpus.txt, so build-critical-css.mjs keeps the utility classes merchants use in content.
const client = new HaravanClient();
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "tmp", "content-corpus.txt");
const chunks = [];
const counts = {};

async function collect(label, endpoint, key, query = {}) {
  let page = 1;
  counts[label] = 0;
  for (;;) {
    let data;
    try {
      data = (await client.get(endpoint, { limit: 50, page, ...query })).data;
    } catch (error) {
      counts[label] = `lỗi: ${String(error?.message ?? error).slice(0, 80)}`;
      return [];
    }
    const items = data?.[key] ?? [];
    items.forEach((item) => chunks.push(item.body_html || ""));
    counts[label] += items.length;
    if (items.length < 50) return items;
    page += 1;
  }
}

await collect("products", "/com/products.json", "products", { fields: "id,body_html" });
await collect("custom_collections", "/com/custom_collections.json", "custom_collections");
await collect("smart_collections", "/com/smart_collections.json", "smart_collections");
await collect("pages", "/web/pages.json", "pages");
const blogs = (await client.get("/web/blogs.json").catch(() => ({ data: {} }))).data?.blogs ?? [];
for (const blog of blogs) await collect(`articles:${blog.handle}`, `/web/blogs/${blog.id}/articles.json`, "articles");

await mkdir(path.dirname(out), { recursive: true });
const text = chunks.join("\n");
await writeFile(out, text, "utf8");
const classes = new Set([...text.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
console.log(JSON.stringify({ out, counts, kb: Math.round(text.length / 1024), classes_in_content: [...classes].slice(0, 80) }, null, 1));
