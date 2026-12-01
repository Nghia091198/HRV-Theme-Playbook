import { test } from "node:test";
import assert from "node:assert/strict";
import { lowerEllipseMaskSvg, minAlpha, polygonMaskSvg, saturationAlpha } from "../scripts/lib/image-layers.mjs";

test("saturationAlpha giữ điểm ảnh có màu, bỏ nền xám / kem", () => {
  const pixels = Uint8Array.from([240, 232, 226, 232, 161, 78, 0, 0, 0]);
  assert.deepEqual([...saturationAlpha(pixels, 3)], [0, 255, 0]);
  assert.deepEqual([...saturationAlpha(Uint8Array.from([232, 161, 78, 255]), 4, 0.9)], [0]);
});

test("minAlpha lấy giá trị nhỏ nhất từng điểm", () => {
  assert.deepEqual([...minAlpha(Uint8Array.from([255, 100, 0]), Uint8Array.from([50, 200, 255]))], [50, 100, 0]);
});

test("polygonMaskSvg cần ≥ 3 điểm và in đúng toạ độ", () => {
  assert.throws(() => polygonMaskSvg([[0, 0], [1, 1]], 10, 10), /ít nhất 3 điểm/);
  assert.match(polygonMaskSvg([[0, 0], [10, 0], [5, 8]], 10, 10), /points="0,0 10,0 5,8"/);
});

test("lowerEllipseMaskSvg giữ phần trên y và elip phía dưới", () => {
  const svg = lowerEllipseMaskSvg({ y: 60, cx: 50, cy: 60, rx: 40, ry: 20 }, 100, 100);
  assert.match(svg, /<rect width="100" height="60" fill="#fff"\/>/);
  assert.match(svg, /<rect y="60" width="100" height="40" fill="#000"\/>/);
  assert.match(svg, /<ellipse cx="50" cy="60" rx="40" ry="20" fill="#fff"\/>/);
});
