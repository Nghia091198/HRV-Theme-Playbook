import assert from "node:assert/strict";
import test from "node:test";

import {
  buildVariantMatrix,
  prepareArticlePayload,
  prepareProductPayload,
  sanitizeContentHtml,
  validateBatchProductRules,
} from "../mcp/content.mjs";

function productFromVariants(variants, options = [{ name: "Color" }, { name: "Size" }, { name: "Style" }]) {
  return {
    title: "Demo product",
    handle: "demo-product-batch-a",
    body_html: "<h2>Overview</h2><p>Readable demo description.</p>",
    vendor: "Demo Vendor",
    product_type: "Activewear",
    tags: ["demo", "batch-a"],
    options,
    variants,
  };
}

test("sanitizer keeps semantic content and removes executable markup", () => {
  const dirty = [
    '<h2 style="text-align:center;color:#112233" onclick="steal()">Title</h2>',
    '<script>alert(1)</script><p><img src=x onerror=steal()>Safe copy</p>',
    '<a href="javascript:alert(1)" target="_blank">Unsafe link</a>',
    '<a href="https://example.com" target="_blank">Safe link</a>',
    '<style>body{display:none}</style>',
  ].join("");

  const clean = sanitizeContentHtml(dirty);
  assert.match(clean, /<h2 style="text-align:center;color:#112233">Title<\/h2>/);
  assert.match(clean, /<p>Safe copy<\/p>/);
  assert.match(clean, /rel="noopener noreferrer"/);
  assert.doesNotMatch(clean, /script|onclick|onerror|javascript:|<style|<img/i);
});

test("article sanitizer keeps only HTTPS Haravan product images", () => {
  const article = prepareArticlePayload({
    title: "Bài viết đồ tập",
    handle: "bai-viet-do-tap-batch-a",
    body_html: [
      '<p>Góc nhìn biên tập.</p>',
      '<figure><img src="https://cdn.hstatic.net/products/200001116561/photo.jpg" alt="Quần tập màu nâu" width="1600" height="1600" loading="lazy" onerror="steal()"><figcaption>Ảnh trong bộ sưu tập.</figcaption></figure>',
      '<img src="http://cdn.hstatic.net/products/200001116561/insecure.jpg" alt="Không an toàn">',
      '<img src="https://example.com/track.jpg" alt="Ảnh bên ngoài">',
    ].join(""),
  });

  assert.match(article.body_html, /<img src="https:\/\/cdn\.hstatic\.net\/products\/200001116561\/photo\.jpg"/);
  assert.match(article.body_html, /alt="Quần tập màu nâu"/);
  assert.doesNotMatch(article.body_html, /onerror|insecure\.jpg|track\.jpg/);
  assert.doesNotMatch(sanitizeContentHtml('<p>Mô tả sản phẩm<img src="https:\/\/cdn.hstatic.net\/products\/200001116561\/photo.jpg"></p>'), /<img/);
});

test("product validation rejects duplicate SKUs and invalid compare-at prices", () => {
  const variants = [
    { sku: "BATCH-001", price: 200000, compare_at_price: 190000, inventory_quantity: 2, option1: "Cream", option2: "S", option3: "Core" },
  ];
  assert.throws(() => prepareProductPayload(productFromVariants(variants)), /compare_at_price/);

  variants[0].compare_at_price = 220000;
  variants.push({ ...variants[0] });
  assert.throws(() => prepareProductPayload(productFromVariants(variants)), /SKUs must be unique/);
});

test("sold-out variants require Haravan-managed deny inventory", () => {
  const variants = [
    {
      sku: "BATCH-001",
      price: 200000,
      inventory_quantity: 0,
      inventory_management: "",
      inventory_policy: "continue",
      option1: "Cream",
      option2: "S",
      option3: "Core",
    },
  ];
  assert.throws(() => prepareProductPayload(productFromVariants(variants)), /Sold-out variant/);
});

test("variant generator creates a 12-variant sold-out matrix with varied prices", () => {
  const variants = buildVariantMatrix([
    { name: "Color", values: ["Cream", "Plum", "Black"] },
    { name: "Size", values: ["S", "M"] },
    { name: "Style", values: ["Core", "Long"] },
  ], { batchKey: "batch-a", basePrice: 300000, soldOut: true });

  assert.equal(variants.length, 12);
  assert.ok(variants.every((variant) => variant.inventory_quantity === 0));
  assert.ok(new Set(variants.map((variant) => variant.price)).size > 1);
  assert.equal(new Set(variants.map((variant) => variant.sku)).size, 12);
});

test("single-product batch rules require one sold-out complex product", () => {
  const variants = buildVariantMatrix([
    { name: "Color", values: ["Cream", "Plum", "Black"] },
    { name: "Size", values: ["S", "M"] },
    { name: "Style", values: ["Core", "Long"] },
  ], { batchKey: "batch-single", basePrice: 300000, soldOut: true });

  const result = validateBatchProductRules([productFromVariants(variants)]);
  assert.equal(result[0].variants.length, 12);

  const inStock = variants.map((variant, index) => ({ ...variant, inventory_quantity: index === 0 ? 1 : 0 }));
  assert.throws(() => validateBatchProductRules([productFromVariants(inStock)]), /fully sold out/);
});
