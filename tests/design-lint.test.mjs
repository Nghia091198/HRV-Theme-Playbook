import assert from "node:assert/strict";
import test from "node:test";
import { calibrationReport, evaluate, expandPalette, hexPalette, onPalette, parseColor, score } from "../scripts/lib/design-lint.mjs";

const base = { sections: [], headings: [], grids: [], colors: [], fonts: [], clippedText: [], texts: [], states: [], buttonStyles: [], missingImages: [], overflowX: 0 };
const heading = (size, align = "center", family = "Playfair Display") => ({ family, size, align });

test("hexPalette pulls unique hex tokens from a brief", () => {
  assert.deepEqual(hexPalette("Đỏ `#8C343B`, xanh #244b3c, lại #8c343b"), ["#8c343b", "#244b3c"]);
});

test("onPalette accepts tints, shades and neutrals but not stray hues", () => {
  const shades = expandPalette(["#8c343b"]);
  assert.ok(onPalette(parseColor("rgb(140, 52, 59)"), shades));
  assert.ok(onPalette(parseColor("rgb(230, 200, 202)"), shades));
  assert.ok(onPalette(parseColor("rgb(120, 120, 122)"), shades));
  assert.ok(!onPalette(parseColor("rgb(30, 90, 220)"), shades));
  assert.ok(onPalette(parseColor("rgba(30, 90, 220, 0)"), shades));
});

test("evaluate flags thin pages, duplicate sections and missing blocks", () => {
  const mockup = { ...base, sections: [{ type: "hero" }, { type: "blog" }, { type: "blog" }] };
  const { checks } = evaluate(mockup, { pageType: "about", requiredSections: ["hero", "faq"] });
  assert.equal(checks.minSections.pass, false);
  assert.equal(checks.uniqueSections.pass, false);
  assert.match(checks.requiredSections.detail, /faq/);
});

test("evaluate checks heading consistency and equal grid items", () => {
  const headings = [heading(90), heading(40), heading(42), heading(28, "left", "Inter")];
  const { checks } = evaluate({ ...base, headings, grids: [{ label: "cards", rows: [{ widthSpread: 0, heightSpread: 30, maxWidth: 300, maxHeight: 400 }] }, { label: "bento", rows: [{ widthSpread: 300, heightSpread: 0, maxWidth: 600, maxHeight: 400 }] }] });
  assert.equal(checks.headingConsistent.pass, false);
  assert.match(checks.headingConsistent.detail, /font/);
  assert.equal(checks.equalGridItems.pass, false);
  assert.equal(checks.equalGridItems.detail, "cards");
});

test("minSections counts section headings when bands are nested", () => {
  const { checks } = evaluate({ ...base, sections: [{}, {}], headings: Array.from({ length: 8 }, () => heading(40)) }, { pageType: "about" });
  assert.equal(checks.minSections.pass, true);
});

test("evaluate catches zero prices, missing states and stray fonts", () => {
  const { checks } = evaluate({ ...base, texts: ["Hộp quà 0đ"], fonts: ["Inter"], states: ["one-attribute"] }, { requiredStates: ["multi-attribute"], fonts: ["Be Vietnam Pro"] });
  assert.equal(checks.zeroPrice.pass, false);
  assert.equal(checks.states.pass, false);
  assert.equal(checks.fonts.pass, false);
});

test("score ignores not-applicable rules and gives partial credit by ratio", () => {
  assert.equal(score({ renderClean: { pass: true }, buttons: { pass: "n/a" }, zeroPrice: { pass: false } }), 67);
  assert.equal(score({ minSections: { pass: false, ratio: 0.5 }, zeroPrice: { pass: true } }), 63);
});

test("calibrationReport agrees only when every accepted beats every rejected", () => {
  const report = calibrationReport([{ id: "about", items: [{ verdict: "accepted", score: 80 }, { verdict: "rejected", score: 60 }, { verdict: "rejected", score: 82 }] }]);
  assert.deepEqual(report, [{ group: "about", agrees: false, worstAccepted: 80, bestRejected: 82 }]);
  assert.deepEqual(calibrationReport([{ id: "home", auto: false, items: [] }]), [{ group: "home", agrees: null, manual: true }]);
});
