import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: collections (handle, title, description length).
const client = new HaravanClient();
const out = [];
for (const [endpoint, key] of [["/com/custom_collections.json", "custom_collections"], ["/com/smart_collections.json", "smart_collections"]]) {
  const data = (await client.get(endpoint, { limit: 50 }).catch(() => ({ data: {} }))).data?.[key] ?? [];
  data.forEach((c) => out.push({ handle: c.handle, title: c.title, description_chars: (c.body_html || "").replace(/<[^>]+>/g, "").length }));
}
console.log(JSON.stringify(out, null, 1));
