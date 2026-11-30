import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: product tags on the store, grouped by prefix (fil1:, fil2:, others).
const client = new HaravanClient();
const tags = new Map();
for (let page = 1; page <= 10; page += 1) {
  const products = (await client.get("/com/products.json", { limit: 50, page, fields: "id,tags" })).data?.products ?? [];
  products.forEach((product) => String(product.tags || "").split(",").map((t) => t.trim()).filter(Boolean).forEach((tag) => tags.set(tag, (tags.get(tag) || 0) + 1)));
  if (products.length < 50) break;
}
const all = [...tags.entries()].sort((a, b) => b[1] - a[1]);
console.log(JSON.stringify({
  fil1: all.filter(([t]) => t.startsWith("fil1:")),
  fil2: all.filter(([t]) => t.startsWith("fil2:")),
  with_colon_prefix: [...new Set(all.map(([t]) => t.includes(":") ? t.split(":")[0] + ":" : null).filter(Boolean))],
  sample_other: all.filter(([t]) => !t.startsWith("fil")).slice(0, 15),
}, null, 1));
