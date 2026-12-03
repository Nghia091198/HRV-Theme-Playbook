import { writeFileSync } from "node:fs";

const token = process.env.HARAVAN_ACCESS_TOKEN?.trim();
if (!token) {
  console.error("Thiếu HARAVAN_ACCESS_TOKEN");
  process.exit(1);
}
const out = process.argv.find((item) => item.startsWith("--out="))?.slice(6) || "themes/.preview/promotions.json";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function get(path) {
  await sleep(400);
  const response = await fetch(`https://apis.haravan.com${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
  const text = await response.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text.slice(0, 300);
  }
  return { path, status: response.status, body };
}

const results = [];
for (const path of ["/com/promotions.json?limit=50", "/com/discounts.json?limit=50"]) {
  results.push(await get(path));
}
writeFileSync(out, JSON.stringify(results, null, 2));
for (const { path, status, body } of results) {
  const list = body?.promotions || body?.discounts || [];
  console.log(`${path} → HTTP ${status}, ${Array.isArray(list) ? list.length : 0} mục`);
  if (!Array.isArray(list)) console.log(JSON.stringify(body).slice(0, 300));
}
