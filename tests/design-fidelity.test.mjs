import assert from "node:assert/strict";
import test from "node:test";
import { compareRef, compareSpec, normalizeColor, primaryFontFamily } from "../scripts/lib/design-fidelity.mjs";

const box = { x: 0, y: 0, width: 300, height: 40 };

test("normalizeColor turns rgb into hex and keeps alpha", () => {
  assert.equal(normalizeColor("rgb(38, 77, 59)"), "#264d3b");
  assert.equal(normalizeColor("rgba(0, 0, 0, 0.5)"), "#000000/0.5");
  assert.equal(normalizeColor("rgba(0, 0, 0, 0)"), "transparent");
});

test("primaryFontFamily keeps the first family", () => {
  assert.equal(primaryFontFamily("\"Playfair Display\", serif"), "playfair display");
});

test("compareRef tolerates 2px and reports real drift", () => {
  const expected = { box, styles: { "font-size": "20px", "font-weight": "600", color: "rgb(0, 0, 0)" } };
  const close = { box: { ...box, width: 302 }, styles: { "font-size": "21px", "font-weight": "600", color: "rgb(0, 0, 0)" } };
  assert.deepEqual(compareRef("title", expected, close), []);
  const far = { box: { ...box, width: 360 }, styles: { "font-size": "16px", "font-weight": "400", color: "rgb(0, 0, 0)" } };
  assert.deepEqual(compareRef("title", expected, far).map((item) => item.property), ["font-size", "font-weight", "width"]);
});

test("compareSpec separates unmapped refs and missing elements", () => {
  const spec = { refs: { title: { box, styles: {} }, price: { box, styles: {} } } };
  const result = compareSpec(spec, {}, { title: ".x" });
  assert.deepEqual(result.unmapped, ["price"]);
  assert.equal(result.mismatches[0].actual, "không tìm thấy selector");
});
