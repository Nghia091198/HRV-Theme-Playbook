import { writeFileSync } from "node:fs";

const token = process.env.HARAVAN_ACCESS_TOKEN?.trim();
if (!token) {
  console.error("Thiếu HARAVAN_ACCESS_TOKEN");
  process.exit(1);
}
const out = process.argv.find((item) => item.startsWith("--out="))?.slice(6) || "themes/.preview/collections.json";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(path) {
  await sleep(400);
  const response = await fetch(`https://apis.haravan.com${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  if (!response.ok) throw new Error(`${path.split("?")[0]} HTTP ${response.status}`);
  return response.json();
}

const smart = (await get("/com/smart_collections.json?limit=250")).smart_collections || [];
const custom = (await get("/com/custom_collections.json?limit=250")).custom_collections || [];
const rows = [
  ...smart.map((item) => ({ type: "smart", handle: item.handle, title: item.title, published: Boolean(item.published_at) || item.published === true, disjunctive: item.disjunctive, rules: (item.rules || []).map((rule) => `${rule.column} ${rule.relation} ${rule.condition}`) })),
  ...custom.map((item) => ({ type: "custom", handle: item.handle, title: item.title, published: Boolean(item.published_at) || item.published === true })),
];
for (const row of rows) {
  const id = [...smart, ...custom].find((item) => item.handle === row.handle)?.id;
  const count = await get(`/com/products/count.json?collection_id=${id}`).catch(() => null);
  row.products = count?.count ?? null;
}
writeFileSync(out, JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows.map((row) => `${row.type} ${row.handle} (${row.products}) ${row.rules ? row.rules.join(" | ") : ""}`), null, 1));
