import { appendFileSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const configPath = arg("config");
if (!configPath) {
  console.error("Dùng: node scripts/haravan-collect.mjs --config=<collect.json> [--dry]");
  process.exit(1);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));
const logPath = resolve(dirname(configPath), config.log || "haravan-collect.events.log");
const apiBase = config.api || "https://apis.haravan.com";
const dry = process.argv.includes("--dry");
const REQUEST_GAP_MS = 400;

const log = (entry) => {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  appendFileSync(logPath, line + "\n");
  console.log(line);
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

let lastRequestAt = 0;
async function api(method, path, body) {
  const token = process.env.HARAVAN_ACCESS_TOKEN?.trim();
  if (!token) throw new Error("Thiếu HARAVAN_ACCESS_TOKEN");
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const wait = lastRequestAt + REQUEST_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
    const response = await fetch(apiBase + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60_000),
    });
    if (response.status === 429) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    const text = await response.text();
    if (!response.ok) throw new Error(`${method} ${path} → ${response.status} ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : {};
  }
  throw new Error(`${method} ${path} → 429 quá nhiều lần`);
}

async function listAll(path, key) {
  const items = [];
  for (let page = 1; page < 50; page += 1) {
    const separator = path.includes("?") ? "&" : "?";
    const data = await api("GET", `${path}${separator}limit=250&page=${page}`);
    const batch = data[key] || [];
    items.push(...batch);
    if (batch.length < 250) break;
  }
  return items;
}

const collections = await listAll("/com/custom_collections.json?fields=id,handle", "custom_collections");
const collection = collections.find((item) => item.handle === config.collection);
if (!collection) {
  log({ event: "error", message: `Không thấy nhóm thủ công ${config.collection}` });
  process.exit(1);
}
const products = await listAll("/com/products.json?fields=id,handle", "products");
const productIdByHandle = new Map(products.map((item) => [item.handle, item.id]));
const existing = await listAll(`/com/collects.json?collection_id=${collection.id}`, "collects");
const collectedIds = new Set(existing.map((item) => item.product_id));

for (const [index, handle] of config.handles.entries()) {
  const productId = productIdByHandle.get(handle);
  if (!productId) {
    log({ event: "missing", handle });
    continue;
  }
  if (collectedIds.has(productId)) {
    log({ event: "exists", handle });
    continue;
  }
  if (dry) {
    log({ event: "dry", handle });
    continue;
  }
  await api("POST", "/com/collects.json", { collect: { collection_id: collection.id, product_id: productId, position: index + 1 } });
  log({ event: "added", handle });
}
const count = await api("GET", `/com/products/count.json?collection_id=${collection.id}`);
log({ event: "done", collection: config.collection, count: count.count });
