import assert from "node:assert/strict";
import test from "node:test";

import { validateArticleImage, validateProductImages } from "../mcp/images.mjs";
import { createImageFiles } from "./helpers.mjs";

test("article image accepts exact JPEG dimensions and size contract", async () => {
  const [filePath] = await createImageFiles([{ name: "cover.jpg", width: 1920, height: 1080 }]);
  const image = await validateArticleImage(filePath);
  assert.equal(image.width, 1920);
  assert.equal(image.height, 1080);
  assert.ok(image.attachment.length > 0);
});

test("product images accept three 1600px JPEGs for existing callers", async () => {
  const paths = await createImageFiles([
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
    { width: 1600, height: 1600 },
  ]);
  const images = await validateProductImages(paths);
  assert.equal(images.length, 3);
  assert.ok(images.every((image) => image.width === 1600 && image.height === 1600));
});

test("product images accept seven distinct 1600px JPEG paths", async () => {
  const paths = await createImageFiles(Array.from({ length: 7 }, () => ({ width: 1600, height: 1600 })));
  const images = await validateProductImages(paths);
  assert.equal(images.length, 7);
  assert.ok(images.every((image) => image.bytes < 512_000));
});

test("image validation rejects wrong dimensions and oversized files", async () => {
  const [wrongDimensions] = await createImageFiles([{ width: 1200, height: 1200 }]);
  await assert.rejects(() => validateArticleImage(wrongDimensions), /exactly 1920x1080/);

  const [oversized] = await createImageFiles([{ width: 1600, height: 1600, extraBytes: 512_100 }]);
  await assert.rejects(() => validateProductImages([oversized, oversized, oversized]), /512000-byte limit/);
});
