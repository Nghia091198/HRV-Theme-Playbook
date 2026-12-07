export const SPEC_DIR = "design/spec";
export const REF_ATTRIBUTE = "data-ref";
export const PIXEL_TOLERANCE = 2;
export const BOX_TOLERANCE_RATIO = 0.03;

export const STYLE_PROPERTIES = Object.freeze([
  "font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-align",
  "color", "background-color", "border-top-width", "border-top-color", "border-radius",
  "padding-top", "padding-right", "padding-bottom", "padding-left", "gap", "column-gap", "row-gap",
  "grid-template-columns", "display", "justify-content", "align-items", "box-shadow", "object-fit", "aspect-ratio",
]);

export const FONT_LOADED_KEY = "font-loaded";

export const PIXEL_PROPERTIES = Object.freeze([
  "font-size", "line-height", "letter-spacing", "border-top-width", "border-radius",
  "padding-top", "padding-right", "padding-bottom", "padding-left", "gap", "column-gap", "row-gap",
]);

export const BOX_KEYS = Object.freeze(["width", "height"]);

export const DEFAULT_HIDE_SELECTORS = Object.freeze([
  ".fox-np", ".fox-float", ".fox-translate", "[class^=\"fox-ro\"]", "fox-cursor", "dialog[open]",
]);

const COLOR_PATTERN = /rgba?\(([^)]+)\)/;
const PIXEL_PATTERN = /^(-?[\d.]+)px$/;

export function normalizeColor(value) {
  const match = COLOR_PATTERN.exec(value || "");
  if (!match) return value;
  const [r, g, b, a = "1"] = match[1].split(/[\s,/]+/).filter(Boolean);
  const alpha = Number(a);
  if (alpha === 0) return "transparent";
  const hex = [r, g, b].map((part) => Number(part).toString(16).padStart(2, "0")).join("");
  return alpha === 1 ? `#${hex}` : `#${hex}/${alpha}`;
}

export function primaryFontFamily(value) {
  return (value || "").split(",")[0].replace(/["']/g, "").trim().toLowerCase();
}

export function normalizeStyle(property, value) {
  if (property === "font-family") return primaryFontFamily(value);
  if (property.includes("color")) return normalizeColor(value);
  if (property === "box-shadow") return value === "none" ? "none" : "shadow";
  return (value || "").trim();
}

function pixels(value) {
  const match = PIXEL_PATTERN.exec(value || "");
  return match ? Number(match[1]) : null;
}

export function compareRef(ref, expected, actual) {
  if (!actual) return [{ ref, property: "(phần tử)", expected: "có", actual: "không tìm thấy selector" }];
  const mismatches = [];
  for (const property of [...STYLE_PROPERTIES, FONT_LOADED_KEY]) {
    if (!(property in expected.styles)) continue;
    const want = normalizeStyle(property, expected.styles[property]);
    const got = normalizeStyle(property, actual.styles[property]);
    if (PIXEL_PROPERTIES.includes(property)) {
      const [a, b] = [pixels(want), pixels(got)];
      if (a !== null && b !== null && Math.abs(a - b) <= PIXEL_TOLERANCE) continue;
    }
    if (want !== got) mismatches.push({ ref, property, expected: want, actual: got });
  }
  for (const key of BOX_KEYS) {
    const [want, got] = [expected.box[key], actual.box[key]];
    if (Math.abs(want - got) > Math.max(PIXEL_TOLERANCE, want * BOX_TOLERANCE_RATIO)) mismatches.push({ ref, property: key, expected: `${Math.round(want)}px`, actual: `${Math.round(got)}px` });
  }
  return mismatches;
}

export function compareSpec(spec, actualRefs, map) {
  const mismatches = [];
  const unmapped = [];
  for (const [ref, expected] of Object.entries(spec.refs)) {
    if (!map[ref]) { unmapped.push(ref); continue; }
    mismatches.push(...compareRef(ref, expected, actualRefs[ref]));
  }
  return { mismatches, unmapped, checked: Object.keys(spec.refs).length - unmapped.length };
}

export function collectRefsInPage({ selectors, properties, fontLoadedKey }) {
  const pick = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    const styles = Object.fromEntries(properties.map((property) => [property, style.getPropertyValue(property)]));
    const family = style.fontFamily.split(",")[0].replace(/["']/g, "").trim().toLowerCase();
    styles[fontLoadedKey] = String([...document.fonts].some((face) => face.status === "loaded" && face.family.replace(/["']/g, "").trim().toLowerCase() === family));
    return { box: { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height }, styles };
  };
  const refs = {};
  for (const [ref, selector] of Object.entries(selectors)) {
    const element = document.querySelector(selector);
    if (element) refs[ref] = pick(element);
  }
  return refs;
}
