export const SECTION_ATTRIBUTE = "data-section";
export const GRID_ATTRIBUTE = "data-grid";
export const STATE_ATTRIBUTE = "data-state";

export const MIN_SECTIONS = Object.freeze({ home: 10, about: 7, contact: 4, product: 6, collection: 3, blog: 3, article: 3, cart: 3 });

export const TOLERANCE = Object.freeze({
  gridWidthPx: 2,
  gridHeightPx: 6,
  headingSizeRatio: 0.25,
  headingAlignShare: 0.6,
  displayHeadingRatio: 1.5,
  intentionalSizeRatio: 0.35,
  paletteDistance: 14,
  offPaletteShare: 0.04,
  maxButtonStyles: 4,
  buttonHeightPx: 4,
});

export const RULES = Object.freeze({
  minSections: Object.freeze({ weight: 3, title: "Đủ số section theo loại trang", source: "\"trang giới thiệu quá ít section\" (FOX Specialty, FOX Perfume)" }),
  requiredSections: Object.freeze({ weight: 3, title: "Có đủ khối bắt buộc của trang", source: "\"trang liên hệ design chưa đạt\" (FOX Specialty)" }),
  uniqueSections: Object.freeze({ weight: 2, title: "Không lặp loại section", source: "\"đang thấy có 2 section blog\" (FOX Perfume)" }),
  headingConsistent: Object.freeze({ weight: 2, title: "Tiêu đề section cùng một kiểu", source: "\"đưa heading lên giống được yêu thích nhất\" (FOX Perfume), lessons mục 5 tiêu đề section" }),
  equalGridItems: Object.freeze({ weight: 2, title: "Item cùng hàng bằng nhau", source: "\"các item bằng nhau\" (FOX Specialty)" }),
  palette: Object.freeze({ weight: 2, title: "Màu nằm trong bộ token", source: "brief 01.7" }),
  fonts: Object.freeze({ weight: 2, title: "Font đúng brief", source: "brief 01.7" }),
  renderClean: Object.freeze({ weight: 2, title: "Không tràn ngang, không ảnh hỏng, không chữ bị cắt", source: "lessons mục 5, render-html" }),
  states: Object.freeze({ weight: 2, title: "Đủ trạng thái yêu cầu", source: "\"phải tính đến trường hợp nhiều hơn 1 thuộc tính\" (FOX Perfume), \"+{count} ảnh\" (FOX Specialty)" }),
  buttons: Object.freeze({ weight: 1, title: "Nút dùng một hệ thống", source: "lessons mục 5 nút CTA" }),
  zeroPrice: Object.freeze({ weight: 1, title: "Không hiện giá 0đ", source: "lessons mục 6 giá 0đ" }),
});

const NA = "n/a";
const HEX_PATTERN = /#([0-9a-f]{6})\b/gi;
const RGB_PATTERN = /rgba?\(([^)]+)\)/;
const ZERO_PRICE_PATTERN = /(^|[^\d.,])0\s?(đ|₫|VND)/i;
const NEUTRAL_CHANNEL_SPREAD = 10;
const MIX_STEPS = 20;

export function hexPalette(text) {
  return [...new Set([...text.matchAll(HEX_PATTERN)].map((match) => `#${match[1].toLowerCase()}`))];
}

export function parseColor(value) {
  const match = RGB_PATTERN.exec(value || "");
  if (!match) return null;
  const [r, g, b, a = "1"] = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return { r, g, b, a };
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function distance(first, second) {
  return Math.hypot(first.r - second.r, first.g - second.g, first.b - second.b);
}

export function expandPalette(hexes) {
  const shades = [];
  for (const color of hexes.map(hexToRgb)) {
    for (let step = 0; step <= MIX_STEPS; step += 1) {
      const t = step / MIX_STEPS;
      shades.push({ r: color.r + (255 - color.r) * t, g: color.g + (255 - color.g) * t, b: color.b + (255 - color.b) * t });
      shades.push({ r: color.r * (1 - t), g: color.g * (1 - t), b: color.b * (1 - t) });
    }
  }
  return shades;
}

export function isNeutral(color) {
  return Math.max(color.r, color.g, color.b) - Math.min(color.r, color.g, color.b) <= NEUTRAL_CHANNEL_SPREAD;
}

export function onPalette(color, shades, tolerance = TOLERANCE.paletteDistance) {
  if (!color || color.a === 0 || isNeutral(color)) return true;
  return shades.some((shade) => distance(color, shade) <= tolerance);
}

const result = (pass, detail, ratio) => ({ pass, detail, ...(ratio === undefined ? {} : { ratio }) });
const notApplicable = (detail) => ({ pass: NA, detail });

export function evaluate(mockup, expectations = {}) {
  const checks = {};
  const typed = mockup.sections.filter((section) => section.type);
  const minimum = expectations.minSections ?? MIN_SECTIONS[expectations.pageType];

  const sectionCount = Math.max(mockup.sections.length, mockup.headings.length);
  checks.minSections = minimum
    ? result(sectionCount >= minimum, `${sectionCount} section (${mockup.sections.length} dải, ${mockup.headings.length} tiêu đề h2; cần ≥ ${minimum})`, Math.min(1, sectionCount / minimum))
    : notApplicable("không có loại trang");

  const required = expectations.requiredSections || [];
  const missing = required.filter((type) => !typed.some((section) => section.type === type));
  checks.requiredSections = required.length
    ? (typed.length ? result(!missing.length, missing.length ? `thiếu: ${missing.join(", ")}` : "đủ") : notApplicable("chưa gắn data-section"))
    : notApplicable("kata không yêu cầu");

  const types = typed.map((section) => section.type);
  const duplicates = [...new Set(types.filter((type, index) => types.indexOf(type) !== index))];
  checks.uniqueSections = typed.length ? result(!duplicates.length, duplicates.length ? `lặp: ${duplicates.join(", ")}` : "không lặp") : notApplicable("chưa gắn data-section");

  const sortedSizes = mockup.headings.map((heading) => heading.size).sort((a, b) => a - b);
  const median = sortedSizes[Math.floor(sortedSizes.length / 2)] || 0;
  const headings = mockup.headings.filter((heading) => heading.size <= median * TOLERANCE.displayHeadingRatio);
  if (headings.length >= 3) {
    const families = new Set(headings.map((heading) => heading.family));
    const sizes = headings.map((heading) => heading.size);
    const sizeSpread = (Math.max(...sizes) - Math.min(...sizes)) / Math.max(...sizes);
    const aligns = headings.map((heading) => heading.align);
    const majority = Math.max(...[...new Set(aligns)].map((align) => aligns.filter((item) => item === align).length)) / aligns.length;
    const problems = [
      families.size > 1 ? `${families.size} font tiêu đề` : "",
      sizeSpread > TOLERANCE.headingSizeRatio ? `cỡ ${Math.min(...sizes)}–${Math.max(...sizes)}px` : "",
      majority < TOLERANCE.headingAlignShare ? `căn lề lẫn lộn (${[...new Set(aligns)].join("/")})` : "",
    ].filter(Boolean);
    checks.headingConsistent = result(!problems.length, problems.join("; ") || `${headings.length} tiêu đề đồng nhất`);
  } else checks.headingConsistent = notApplicable("ít hơn 3 tiêu đề section");

  const accidental = (spread, size, tolerance) => spread > tolerance && spread < size * TOLERANCE.intentionalSizeRatio;
  const unequal = mockup.grids.filter((grid) => grid.rows.some((row) => accidental(row.widthSpread, row.maxWidth, TOLERANCE.gridWidthPx) || accidental(row.heightSpread, row.maxHeight, TOLERANCE.gridHeightPx)));
  checks.equalGridItems = mockup.grids.length
    ? result(!unequal.length, unequal.length ? unequal.map((grid) => grid.label).slice(0, 4).join(", ") : `${mockup.grids.length} lưới đều`)
    : notApplicable("không có lưới lặp");

  if (expectations.palette?.length) {
    const shades = expandPalette(expectations.palette);
    const off = mockup.colors.filter((entry) => !onPalette(parseColor(entry.value), shades));
    const offCount = off.reduce((sum, entry) => sum + entry.count, 0);
    const total = mockup.colors.reduce((sum, entry) => sum + entry.count, 0) || 1;
    checks.palette = result(offCount / total <= TOLERANCE.offPaletteShare, `${Math.round((offCount / total) * 100)}% phần tử lệch màu${off.length ? `: ${off.slice(0, 4).map((entry) => entry.value).join(", ")}` : ""}`);
  } else checks.palette = notApplicable("không có bảng màu");

  if (expectations.fonts?.length) {
    const allowed = expectations.fonts.map((font) => font.toLowerCase());
    const stray = mockup.fonts.filter((font) => !allowed.includes(font.toLowerCase()));
    checks.fonts = result(!stray.length, stray.length ? `ngoài brief: ${stray.join(", ")}` : mockup.fonts.join(", "));
  } else checks.fonts = notApplicable("không có font brief");

  const dirty = [
    mockup.overflowX > 1 ? `tràn ngang ${mockup.overflowX}px` : "",
    mockup.missingImages.length ? `${mockup.missingImages.length} ảnh hỏng` : "",
    mockup.clippedText.length ? `${mockup.clippedText.length} chữ bị cắt` : "",
  ].filter(Boolean);
  checks.renderClean = result(!dirty.length, dirty.join("; ") || "sạch");

  const wantedStates = expectations.requiredStates || [];
  const missingStates = wantedStates.filter((state) => !mockup.states.includes(state));
  checks.states = wantedStates.length ? result(!missingStates.length, missingStates.length ? `thiếu: ${missingStates.join(", ")}` : "đủ") : notApplicable("kata không yêu cầu");

  checks.buttons = mockup.buttonStyles.length
    ? result(mockup.buttonStyles.length <= TOLERANCE.maxButtonStyles, `${mockup.buttonStyles.length} kiểu nút có nền`)
    : notApplicable("không có nút nền");

  checks.zeroPrice = result(!mockup.texts.some((text) => ZERO_PRICE_PATTERN.test(text)), "giá 0đ");
  if (checks.zeroPrice.pass) checks.zeroPrice.detail = "không có";

  return { checks, score: score(checks) };
}

export function score(checks) {
  let earned = 0;
  let possible = 0;
  for (const [id, check] of Object.entries(checks)) {
    if (check.pass === NA) continue;
    possible += RULES[id].weight;
    earned += RULES[id].weight * (check.pass ? 1 : check.ratio ?? 0);
  }
  return possible ? Math.round((earned / possible) * 100) : 0;
}

export function calibrationReport(groups) {
  return groups.map((group) => {
    const accepted = group.items.filter((item) => item.verdict === "accepted");
    const rejected = group.items.filter((item) => item.verdict === "rejected");
    if (group.auto === false) return { group: group.id, agrees: null, manual: true };
    const worstAccepted = Math.min(...accepted.map((item) => item.score));
    const bestRejected = rejected.length ? Math.max(...rejected.map((item) => item.score)) : -Infinity;
    return { group: group.id, agrees: worstAccepted > bestRejected, worstAccepted, bestRejected: rejected.length ? bestRejected : null };
  });
}

export function collectMockup({ rootSelector, sectionAttribute, gridAttribute, stateAttribute }) {
  const root = document.querySelector(rootSelector);
  const rootRect = root.getBoundingClientRect();
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
  };
  const chrome = /header|footer|topbar|announce|navbar|mega/i;
  const isChrome = (element) => ["HEADER", "FOOTER", "NAV"].includes(element.tagName) || chrome.test(`${element.className} ${element.getAttribute("data-ref") || ""}`);

  const insideChrome = (element) => { for (let node = element; node && node !== root; node = node.parentElement) if (isChrome(node)) return true; return false; };
  let sectionElements = [...root.querySelectorAll(`[${sectionAttribute}]`)];
  if (!sectionElements.length) {
    let container = root;
    for (let depth = 0; depth < 6; depth += 1) {
      const containerWidth = container.getBoundingClientRect().width;
      const kids = [...container.children].filter(visible).filter((kid) => kid.getBoundingClientRect().height >= 60);
      const wide = kids.filter((kid) => kid.getBoundingClientRect().width >= containerWidth * 0.8);
      if (wide.length === 1 && kids.length <= 2 && !isChrome(wide[0])) container = wide[0];
      else break;
    }
    const containerWidth = container.getBoundingClientRect().width;
    const bands = [...container.children].filter(visible).filter((kid) => {
      const rect = kid.getBoundingClientRect();
      return rect.height >= 120 && rect.width >= containerWidth * 0.6 && !isChrome(kid);
    });
    const stacked = (band) => {
      const kids = [...band.children].filter(visible).filter((kid) => kid.getBoundingClientRect().height >= 120);
      const vertical = kids.every((kid, index) => !index || kid.getBoundingClientRect().top >= kids[index - 1].getBoundingClientRect().bottom - 4);
      return kids.length >= 2 && vertical ? kids : [band];
    };
    sectionElements = bands.flatMap(stacked);
  }
  const headingStyle = (heading) => {
    const style = getComputedStyle(heading);
    return { text: heading.textContent.trim().slice(0, 60), family: style.fontFamily.split(",")[0].replace(/["']/g, "").trim(), size: Math.round(parseFloat(style.fontSize)), align: style.textAlign === "start" ? "left" : style.textAlign };
  };
  const headings = [...root.querySelectorAll("h2")].filter(visible).filter((heading) => !insideChrome(heading)).map(headingStyle);

  const sections = sectionElements.map((element) => {
    const heading = element.querySelector("h1, h2, h3");
    return { type: element.getAttribute(sectionAttribute) || "", height: Math.round(element.getBoundingClientRect().height), heading: heading && visible(heading) ? headingStyle(heading) : null };
  });

  const signature = (element) => `${element.tagName}.${[...element.classList].sort().join(".")}`;
  const gridContainers = new Set([...root.querySelectorAll(`[${gridAttribute}]`)]);
  if (!gridContainers.size) {
    for (const element of root.querySelectorAll("*")) {
      const kids = [...element.children].filter(visible);
      if (kids.length < 3) continue;
      const display = getComputedStyle(element).display;
      if (!/grid|flex/.test(display)) continue;
      const first = signature(kids[0]);
      if (kids.every((kid) => signature(kid) === first) && kids.every((kid) => kid.querySelector("img, h3, h4, [class*=price]"))) gridContainers.add(element);
    }
  }
  const grids = [...gridContainers].map((element) => {
    const rows = new Map();
    for (const kid of [...element.children].filter(visible)) {
      const rect = kid.getBoundingClientRect();
      const key = Math.round(rect.top / 4);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(rect);
    }
    const spread = (values) => Math.round(Math.max(...values) - Math.min(...values));
    return {
      label: (element.getAttribute(gridAttribute) || element.className || element.tagName).toString().split(" ")[0],
      rows: [...rows.values()].filter((row) => row.length > 1).map((row) => ({ widthSpread: spread(row.map((rect) => rect.width)), heightSpread: spread(row.map((rect) => rect.height)), maxWidth: Math.max(...row.map((rect) => rect.width)), maxHeight: Math.max(...row.map((rect) => rect.height)) })),
    };
  });

  const colorCounts = new Map();
  const fonts = new Set();
  const clippedText = [];
  const texts = [];
  for (const element of root.querySelectorAll("*")) {
    if (!visible(element)) continue;
    const style = getComputedStyle(element);
    const ownText = [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent.trim()).join(" ").trim();
    const values = [style.backgroundColor];
    if (ownText) {
      values.push(style.color);
      fonts.add(style.fontFamily.split(",")[0].replace(/["']/g, "").trim());
      texts.push(ownText);
      if (element.scrollWidth > element.clientWidth + 2 && style.overflow !== "visible" && style.textOverflow !== "ellipsis" && element.clientWidth > 0) clippedText.push(ownText.slice(0, 40));
    }
    if (parseFloat(style.borderTopWidth) > 0) values.push(style.borderTopColor);
    for (const value of values) {
      if (!value || value === "rgba(0, 0, 0, 0)" || value === "transparent") continue;
      colorCounts.set(value, (colorCounts.get(value) || 0) + 1);
    }
  }

  const buttonStyles = new Set();
  for (const button of root.querySelectorAll("button, .btn, a[class*=btn], [role=button]")) {
    if (!visible(button)) continue;
    const style = getComputedStyle(button);
    if (style.backgroundColor === "rgba(0, 0, 0, 0)" || style.backgroundImage !== "none") continue;
    const height = Math.round(button.getBoundingClientRect().height / 4) * 4;
    if (height < 28) continue;
    buttonStyles.add(`${style.backgroundColor}|${style.borderRadius}|${height}`);
  }

  return {
    width: Math.round(rootRect.width),
    height: Math.round(rootRect.height),
    overflowX: Math.max(0, root.scrollWidth - root.clientWidth),
    sections,
    headings,
    grids,
    colors: [...colorCounts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
    fonts: [...fonts].filter(Boolean),
    clippedText,
    texts,
    states: [...new Set([...root.querySelectorAll(`[${stateAttribute}]`)].map((element) => element.getAttribute(stateAttribute)))],
    buttonStyles: [...buttonStyles],
    missingImages: [...root.querySelectorAll("img")].filter((image) => !image.naturalWidth).map((image) => image.getAttribute("src")),
  };
}
