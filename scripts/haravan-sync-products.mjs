import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const configPath = arg("config");
if (!configPath) {
  console.error("Dùng: node scripts/haravan-sync-products.mjs --config=<sync.json> [--only=HANDLE] [--dry]");
  process.exit(1);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));
const root = config.root;
const logPath = resolve(dirname(configPath), config.log || "haravan-sync.events.log");
const reportPath = join(root, "haravan-sync-report.json");
const apiBase = config.api || "https://apis.haravan.com";
const dry = process.argv.includes("--dry");
const onlyHandles = new Set(process.argv.filter((item) => item.startsWith("--only=")).map((item) => item.slice(7)));
const ROLE_ORDER = ["hero", "open", "spread", "size", "texture", "use", "gift"];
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
  if (!token) throw Object.assign(new Error("Thiếu HARAVAN_ACCESS_TOKEN"), { fatal: true });
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const wait = lastRequestAt + REQUEST_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
    const response = await fetch(apiBase + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(120_000),
    });
    if (response.status === 429) {
      await sleep(1000 * (Number(response.headers.get("retry-after")) || 2));
      continue;
    }
    const text = await response.text();
    if (response.status === 401 || response.status === 403) throw Object.assign(new Error(`Haravan từ chối quyền (${response.status})`), { fatal: true });
    if (!response.ok) throw new Error(`Haravan ${method} ${path.split("?")[0]} HTTP ${response.status}: ${text.slice(0, 240).replaceAll(token, "[ẩn]")}`);
    return text ? JSON.parse(text) : null;
  }
  throw new Error("Haravan giới hạn tốc độ, đã thử lại 6 lần");
}

let productIndex = null;
async function listProducts() {
  if (productIndex) return productIndex;
  productIndex = [];
  for (let page = 1; page <= 20; page += 1) {
    const batch = (await api("GET", `/com/products.json?limit=250&page=${page}&fields=id,handle`))?.products || [];
    productIndex.push(...batch);
    if (batch.length < 250) break;
  }
  return productIndex;
}

function plannedImages(manifest, product) {
  const scenes = Object.values(manifest.scenes)
    .filter((scene) => scene.item_key === product.item_key && scene.qc_status === "APPROVED" && scene.path && existsSync(scene.path));
  const variantPaths = product.variants.map((variant) => manifest.scenes[`${product.item_key}/${variant.planned_scene_id}`]?.path).filter(Boolean);
  const ordered = [
    ...variantPaths,
    ...scenes.sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role)).map((scene) => scene.path),
  ];
  return [...new Set(ordered)].filter((path) => existsSync(path)).slice(0, config.maxImagesPerProduct || 10);
}

function variantPayload(variant) {
  const payload = {
    option1: variant.option1,
    sku: variant.sku,
    price: Number(variant.price),
    inventory_quantity: Number(variant.inventory_quantity ?? 0),
    inventory_management: "haravan",
    inventory_policy: "deny",
    requires_shipping: true,
  };
  if (variant.option2) payload.option2 = variant.option2;
  if (variant.option3) payload.option3 = variant.option3;
  if (variant.compare_at_price) payload.compare_at_price = Number(variant.compare_at_price);
  return payload;
}

function productFields(product) {
  return {
    title: product.title,
    body_html: product.body_html,
    vendor: product.vendor,
    product_type: product.product_type,
    tags: product.tags.join(", "),
  };
}

async function uploadImages(productId, product, liveVariants, images, manifest) {
  const uploaded = [];
  for (const [index, path] of images.entries()) {
    const variantIds = product.variants
      .filter((variant) => manifest.scenes[`${product.item_key}/${variant.planned_scene_id}`]?.path === path)
      .map((variant) => liveVariants.find((live) => String(live.sku || "").toLowerCase() === variant.sku.toLowerCase())?.id)
      .filter(Boolean);
    const image = {
      attachment: readFileSync(path).toString("base64"),
      filename: `${product.handle}-${index + 1}.jpg`,
      alt: `${product.title} - ảnh ${index + 1}`,
      position: index + 1,
    };
    if (variantIds.length) image.variant_ids = variantIds;
    const result = await api("POST", `/com/products/${productId}/images.json`, { image });
    uploaded.push(result?.image?.id);
  }
  return uploaded.filter(Boolean);
}

async function syncProduct(product, manifest) {
  const images = plannedImages(manifest, product);
  if (images.length < 3) return { handle: product.handle, status: "skipped", reason: `chỉ có ${images.length} ảnh đạt` };
  if (dry) return { handle: product.handle, status: "dry", images: images.map((path) => basename(path)) };

  const existing = (await listProducts()).find((item) => item.handle === product.handle);

  if (existing) {
    const id = existing.id;
    const live = (await api("GET", `/com/products/${id}.json`)).product;
    const oldImageIds = (live.images || []).map((image) => image.id);
    await api("PUT", `/com/products/${id}.json`, { product: { id, ...productFields(product) } });
    const liveSkus = new Set((live.variants || []).map((variant) => String(variant.sku || "").toLowerCase()));
    const missing = product.variants.filter((variant) => !liveSkus.has(variant.sku.toLowerCase()));
    for (const variant of missing) {
      await api("POST", `/com/products/${id}/variants.json`, { variant: variantPayload(variant) });
    }
    const variants = missing.length ? (await api("GET", `/com/products/${id}.json`)).product.variants : live.variants;
    const newIds = await uploadImages(id, product, variants, images, manifest);
    if (newIds.length !== images.length) throw new Error(`Chỉ tải được ${newIds.length}/${images.length} ảnh mới; giữ nguyên ảnh cũ`);
    for (const imageId of oldImageIds) await api("DELETE", `/com/products/${id}/images/${imageId}.json`);
    return verify(id, product, images.length, "updated", { removedOldImages: oldImageIds.length, addedVariants: missing.length });
  }

  const draft = (await api("POST", "/com/products.json", {
    product: {
      ...productFields(product),
      handle: product.handle,
      published: false,
      options: product.options.map((option) => ({ name: option.name })),
      variants: product.variants.map(variantPayload),
    },
  })).product;
  await uploadImages(draft.id, product, draft.variants, images, manifest);
  const check = await verify(draft.id, product, images.length, "created");
  if (check.status !== "created") return check;
  await api("PUT", `/com/products/${draft.id}.json`, { product: { id: draft.id, published: true, published_at: new Date().toISOString() } });
  const published = (await api("GET", `/com/products/${draft.id}.json`)).product;
  return { ...check, published: published.published === true || Boolean(published.published_at) };
}

async function verify(id, product, imageCount, status, extra = {}) {
  const live = (await api("GET", `/com/products/${id}.json`)).product;
  const problems = [];
  if ((live.images || []).length !== imageCount) problems.push(`ảnh ${(live.images || []).length}/${imageCount}`);
  if ((live.variants || []).length !== product.variants.length) problems.push(`biến thể ${(live.variants || []).length}/${product.variants.length}`);
  const liveSkus = new Set((live.variants || []).map((variant) => String(variant.sku || "").toLowerCase()));
  const missingSkus = product.variants.filter((variant) => !liveSkus.has(variant.sku.toLowerCase())).map((variant) => variant.sku);
  if (missingSkus.length) problems.push(`thiếu SKU ${missingSkus.join(" ")}`);
  const unmapped = (live.variants || []).filter((variant) => !variant.image_id).length;
  return {
    handle: product.handle, id, status: problems.length ? "needs-check" : status, problems,
    images: (live.images || []).length, variants: (live.variants || []).length, variantsWithoutImage: unmapped,
    published: live.published === true || Boolean(live.published_at), ...extra,
  };
}

async function main() {
  const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
  const products = JSON.parse(readFileSync(join(root, "products.json"), "utf8"))
    .filter((product) => !onlyHandles.size || onlyHandles.has(product.handle));
  const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, "utf8")) : {};
  log({ event: "start", products: products.length, dry });
  for (const product of products) {
    try {
      const result = await syncProduct(product, manifest);
      if (!dry) report[product.handle] = { ...result, time: new Date().toISOString() };
      log({ event: "product", ...result });
    } catch (error) {
      log({ event: "error", handle: product.handle, error: String(error.message).slice(0, 300) });
      if (!dry) report[product.handle] = { handle: product.handle, status: "error", error: String(error.message).slice(0, 300), time: new Date().toISOString() };
      if (error.fatal) break;
    }
    if (!dry) writeFileSync(reportPath, JSON.stringify(report, null, 2));
  }
  log({ event: "done" });
}

main().catch((error) => {
  log({ event: "fatal", error: String(error.message).slice(0, 300) });
  process.exit(1);
});
