import assert from "node:assert/strict";
import test from "node:test";

import { HaravanApiError, HaravanAuthError, RequestTimeoutError } from "../mcp/errors.mjs";
import { HaravanContentService } from "../mcp/service.mjs";
import { createImageFiles, StubClient } from "./helpers.mjs";

function articleInput(imagePath) {
  return {
    batch_id: "article-batch-a",
    blog_id: "11",
    article: {
      title: "Huong dan activewear",
      handle: "huong-dan-activewear-batch-a",
      body_html: "<h2>Gioi thieu</h2><p>Noi dung bai viet demo an toan.</p>",
      summary_html: "<p>Tom tat ngan.</p>",
      tags: ["demo", "activewear"],
      image_alt: "Activewear demo",
    },
    image_path: imagePath,
  };
}

function productInput(imagePaths) {
  return {
    batch_id: "product-batch-a",
    product: {
      title: "Ao tap demo",
      handle: "ao-tap-demo-batch-a",
      body_html: "<h2>Chi tiet</h2><p>Mo ta san pham demo an toan.</p>",
      vendor: "FOX Demo",
      product_type: "Activewear",
      tags: ["demo", "activewear"],
      options: [{ name: "Color" }],
      variants: [{
        sku: "BATCH-A-001",
        price: 299000,
        compare_at_price: 349000,
        inventory_quantity: 3,
        inventory_management: "haravan",
        inventory_policy: "deny",
        option1: "Cream",
      }],
    },
    image_paths: imagePaths,
  };
}

test("connection refresh clears the previous batch token only when requested", async () => {
  let clearCount = 0;
  const client = {
    clearToken: () => { clearCount += 1; },
    get: async () => ({
      data: { shop: { id: 1, name: "Demo", domain: "demo.example", currency: "VND" } },
    }),
  };
  const service = new HaravanContentService({ client, logger: () => {} });

  await service.checkConnection({ refreshToken: true });
  await service.checkConnection();
  assert.equal(clearCount, 1);
});

test("article flow creates a draft, verifies its image, and then publishes", async () => {
  const [imagePath] = await createImageFiles([{ width: 1920, height: 1080 }]);
  let published = false;
  const client = new StubClient(async ({ method, endpoint, payload }) => {
    if (method === "GET" && endpoint.endsWith("/articles.json")) return { data: { articles: [] } };
    if (method === "POST" && endpoint.endsWith("/articles.json")) {
      return { data: { article: { id: 91, handle: payload.article.handle, published: false } } };
    }
    if (method === "PUT" && endpoint.endsWith("/articles/91.json")) {
      if (payload.article.published) published = true;
      return { data: { article: { id: 91 } } };
    }
    if (method === "GET" && endpoint.endsWith("/articles/91.json")) {
      return { data: { article: { id: 91, image: { id: 8 }, published, published_at: published ? "2026-08-01T00:00:00Z" : null } } };
    }
    if (method === "GET" && endpoint === "/com/shop.json") {
      return { data: { shop: { id: 1, name: "Demo", domain: "demo.example", currency: "VND" } } };
    }
    if (method === "GET" && endpoint === "/web/blogs.json") {
      return { data: { blogs: [{ id: 11, title: "News", handle: "news" }] } };
    }
    throw new Error(`Unexpected ${method} ${endpoint}`);
  });
  const logs = [];
  const service = new HaravanContentService({ client, logger: (record) => logs.push(record), now: () => new Date("2026-08-01T00:00:00Z") });

  const result = await service.createArticle(articleInput(imagePath));
  assert.equal(result.status, "published");
  assert.equal(result.id, "91");
  assert.equal(result.storefront_url, "https://demo.example/blogs/news/huong-dan-activewear-batch-a");
  assert.deepEqual(logs.map((entry) => entry.event), ["article_draft_created", "article_published"]);
  assert.doesNotMatch(JSON.stringify(logs), /attachment|body_html/i);
});

test("timeout after article POST recovers by handle before retrying", async () => {
  let postCount = 0;
  const client = new StubClient(async ({ method }) => {
    if (method === "POST") {
      postCount += 1;
      throw new RequestTimeoutError("POST timed out");
    }
    return { data: { articles: [{ id: 55, handle: "recovered-handle", published: false }] } };
  });
  const service = new HaravanContentService({ client, logger: () => {} });
  const result = await service.createArticleDraft("1", { handle: "recovered-handle" });
  assert.equal(result.id, 55);
  assert.equal(postCount, 1);
});

test("product upload failure retains the unpublished draft and reports uploaded count", async () => {
  const imagePaths = await createImageFiles([
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
  ]);
  let imagePostCount = 0;
  const client = new StubClient(async ({ method, endpoint, payload }) => {
    if (method === "GET" && endpoint === "/com/products.json") return { data: { products: [] } };
    if (method === "GET" && endpoint === "/com/variants.json") return { data: { variants: [] } };
    if (method === "POST" && endpoint === "/com/products.json") {
      return { data: { product: { id: 77, handle: payload.product.handle, published: false, variants: [{ id: 701, option1: "Cream" }] } } };
    }
    if (method === "POST" && endpoint.endsWith("/images.json")) {
      imagePostCount += 1;
      if (imagePostCount === 2) throw new HaravanApiError("Image rejected", { status: 422, code: "HARAVAN_VALIDATION_ERROR" });
      return { data: { image: { id: 801 } } };
    }
    throw new Error(`Unexpected ${method} ${endpoint}`);
  });
  const service = new HaravanContentService({ client, logger: () => {} });

  const result = await service.createProduct(productInput(imagePaths));
  assert.equal(result.status, "draft-retained");
  assert.equal(result.id, "77");
  assert.equal(result.image_count, 1);
  assert.equal(result.error.status, 422);
  assert.equal(client.calls.some((call) => call.method === "PUT"), false);
});

test("product flow verifies options, variants, images, and published state", async () => {
  const imagePaths = await createImageFiles(Array.from({ length: 7 }, () => ({ width: 1600, height: 1600 })));
  let published = false;
  let uploadedImageCount = 0;
  const client = new StubClient(async ({ method, endpoint, payload }) => {
    if (method === "GET" && endpoint === "/com/products.json") return { data: { products: [] } };
    if (method === "GET" && endpoint === "/com/variants.json") return { data: { variants: [] } };
    if (method === "POST" && endpoint === "/com/products.json") {
      return { data: { product: { id: 88, handle: payload.product.handle, published: false, variants: [{ id: 881, option1: "Cream" }] } } };
    }
    if (method === "POST" && endpoint.endsWith("/images.json")) {
      uploadedImageCount += 1;
      return { data: { image: { id: 900 + uploadedImageCount } } };
    }
    if (method === "GET" && endpoint === "/com/products/88.json") {
      return { data: { product: {
        id: 88,
        published,
        published_at: published ? "2026-08-01T00:00:00Z" : null,
        options: [{ name: "Color" }],
        variants: [{ id: 881, option1: "Cream" }],
        images: Array.from({ length: uploadedImageCount }, (_, index) => ({ id: index + 1 })),
      } } };
    }
    if (method === "PUT" && endpoint === "/com/products/88.json") {
      published = Boolean(payload.product.published);
      return { data: { product: { id: 88 } } };
    }
    if (method === "GET" && endpoint === "/com/shop.json") {
      return { data: { shop: { id: 1, name: "Demo", domain: "demo.example", currency: "VND" } } };
    }
    throw new Error(`Unexpected ${method} ${endpoint}`);
  });
  const service = new HaravanContentService({ client, logger: () => {}, now: () => new Date("2026-08-01T00:00:00Z") });

  const result = await service.createProduct(productInput(imagePaths));
  assert.equal(result.status, "published");
  assert.equal(result.image_count, 7);
  assert.equal(uploadedImageCount, 7);
  assert.equal(result.variant_count, 1);
  assert.equal(result.storefront_url, "https://demo.example/products/ao-tap-demo-batch-a");
});

test("authentication failure during upload stops the item and preserves the draft ID", async () => {
  const imagePaths = await createImageFiles([
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
  ]);
  const client = new StubClient(async ({ method, endpoint, payload }) => {
    if (method === "GET" && endpoint === "/com/products.json") return { data: { products: [] } };
    if (method === "GET" && endpoint === "/com/variants.json") return { data: { variants: [] } };
    if (method === "POST" && endpoint === "/com/products.json") {
      return { data: { product: { id: 99, handle: payload.product.handle, published: false, variants: [{ id: 991, option1: "Cream" }] } } };
    }
    if (method === "POST" && endpoint.endsWith("/images.json")) throw new HaravanAuthError("Forbidden", { status: 403 });
    throw new Error(`Unexpected ${method} ${endpoint}`);
  });
  const service = new HaravanContentService({ client, logger: () => {} });

  await assert.rejects(
    () => service.createProduct(productInput(imagePaths)),
    (error) => error.status === 403 && error.resourceId === "99",
  );
});

test("invalid images stop product creation before any Haravan request", async () => {
  const [wrongImage] = await createImageFiles([{ width: 1200, height: 1200 }]);
  const client = new StubClient(async () => {
    throw new Error("Network should not be called");
  });
  const service = new HaravanContentService({ client, logger: () => {} });
  await assert.rejects(() => service.createProduct(productInput([wrongImage, wrongImage, wrongImage])), /exactly 1600x1600/);
  assert.equal(client.calls.length, 0);
});
