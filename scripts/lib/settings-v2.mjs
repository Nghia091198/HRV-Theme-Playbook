export const SETTING_TYPES = Object.freeze({
  header: "header",
  paragraph: "paragraph",
  checkbox: "checkbox",
  text: "text",
  textarea: "textarea",
  color: "color",
  select: "select",
  imagePicker: "image_picker",
  linkList: "link_list",
  collection: "collection",
  blog: "blog",
  page: "page",
});

export const NUMBER_INPUT_SETTING_TYPE = SETTING_TYPES.text;

export const SELECT_CLASS_TYPES = Object.freeze({
  linklist: SETTING_TYPES.linkList,
  collection: SETTING_TYPES.collection,
  blog: SETTING_TYPES.blog,
  page: SETTING_TYPES.page,
  pages: SETTING_TYPES.page,
});

export const TEXT_INPUT_TYPES = Object.freeze(["text", "email", "url", "tel", "search", "hidden"]);

export const ISSUE_CODES = Object.freeze({
  rowOutsideGroup: "row_outside_group",
  missingName: "missing_name",
  missingLabel: "missing_label",
  unknownInputType: "unknown_input_type",
  duplicateId: "duplicate_id",
  multipleControls: "multiple_controls",
  emptyGroup: "empty_group",
  controlOutsideRow: "control_outside_row",
});

export const DEFAULT_COLOR = "#000000";

const STAR_GROUP_PATTERN = /^\*+.*\*+$/;
const LEADING_NUMBER_PATTERN = /^\d+(?:\.\d+)*\.?\s*/;
const IMAGE_EXTENSION_PATTERN = /\.(?:png|jpe?g|gif|svg|webp)$/i;
const REMOTE_URL_PATTERN = /^(?:https?:)?\/\//i;
const TOKEN_PATTERN = /<!--[\s\S]*?-->|<fieldset\b[^>]*>|<\/fieldset\s*>|<legend\b[^>]*>([\s\S]*?)<\/legend\s*>|<tr\b[\s\S]*?<\/tr\s*>|<h3\b[^>]*>([\s\S]*?)<\/h3\s*>|<p\b[^>]*>([\s\S]*?)<\/p\s*>/gi;
const CONTROL_PATTERN = /<input\b[^>]*>|<select\b[^>]*>[\s\S]*?<\/select\s*>|<textarea\b[^>]*>[\s\S]*?<\/textarea\s*>/gi;
const CELL_PATTERN = /<(td|th)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
const OPTION_PATTERN = /<option\b([^>]*)>([\s\S]*?)<\/option\s*>/gi;
const ATTRIBUTE_PATTERN = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const NAMED_ENTITIES = Object.freeze({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " });

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
    if (code.startsWith("#x") || code.startsWith("#X")) return String.fromCodePoint(parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(parseInt(code.slice(1), 10));
    return NAMED_ENTITIES[code.toLowerCase()] ?? entity;
  });
}

export function htmlToText(html) {
  return decodeEntities(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

export function parseAttributes(tagSource) {
  const openingTag = tagSource.match(/^<[a-z0-9]+([^>]*)>/i);
  const attributes = {};
  if (!openingTag) return attributes;
  for (const match of openingTag[1].matchAll(ATTRIBUTE_PATTERN)) {
    attributes[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
}

export function isImageFileName(name) {
  return IMAGE_EXTENSION_PATTERN.test(name);
}

export function imageIdFromFileName(name) {
  return name.replace(IMAGE_EXTENSION_PATTERN, "");
}

export function isRemoteUrl(value) {
  return typeof value === "string" && REMOTE_URL_PATTERN.test(value.trim());
}

export function isStarGroupName(name) {
  return STAR_GROUP_PATTERN.test(name);
}

export function numberGroupNames(groups) {
  let position = 0;
  return groups.map((group) => {
    if (isStarGroupName(group.name)) return group;
    position += 1;
    return { ...group, name: `${position}. ${group.name.replace(LEADING_NUMBER_PATTERN, "")}` };
  });
}

function classList(attributes) {
  return (attributes.class ?? "").toLowerCase().split(/\s+/).filter(Boolean);
}

function tagName(tagSource) {
  return tagSource.match(/^<([a-z0-9]+)/i)[1].toLowerCase();
}

function innerContent(tagSource) {
  return tagSource.replace(/^<[^>]*>/, "").replace(/<\/[a-z0-9]+\s*>$/i, "");
}

function buildSetting({ type, id, label, info, options, defaultValue }) {
  const setting = { type, id, label };
  if (info) setting.info = info;
  if (options) setting.options = options;
  if (defaultValue !== undefined) setting.default = defaultValue;
  return setting;
}

function selectOptions(selectSource) {
  return [...innerContent(selectSource).matchAll(OPTION_PATTERN)].map((match) => {
    const attributes = parseAttributes(`<option${match[1]}>`);
    const label = htmlToText(match[2]);
    return { value: attributes.value ?? label, label, selected: "selected" in attributes };
  });
}

function selectSetting(source, attributes, base) {
  const pickerType = classList(attributes).map((name) => SELECT_CLASS_TYPES[name]).find(Boolean);
  if (pickerType) return { setting: buildSetting({ ...base, type: pickerType }) };
  const options = selectOptions(source);
  const chosen = options.find((option) => option.selected) ?? options[0];
  return {
    setting: buildSetting({
      ...base,
      type: SETTING_TYPES.select,
      options: options.map(({ value, label }) => ({ value, label })),
      defaultValue: chosen ? chosen.value : "",
    }),
  };
}

function inputSetting(attributes, base) {
  const inputType = (attributes.type ?? "text").toLowerCase();
  if (classList(attributes).includes("color")) {
    return { setting: buildSetting({ ...base, type: SETTING_TYPES.color, defaultValue: attributes.value || DEFAULT_COLOR }) };
  }
  if (inputType === "checkbox") {
    return { setting: buildSetting({ ...base, type: SETTING_TYPES.checkbox, defaultValue: "checked" in attributes }) };
  }
  if (inputType === "file") {
    return { setting: buildSetting({ ...base, id: imageIdFromFileName(base.id), type: SETTING_TYPES.imagePicker }) };
  }
  if (inputType === "number") {
    return { setting: buildSetting({ ...base, type: NUMBER_INPUT_SETTING_TYPE, defaultValue: attributes.value ?? "" }), isNumber: true };
  }
  if (TEXT_INPUT_TYPES.includes(inputType)) {
    return { setting: buildSetting({ ...base, type: SETTING_TYPES.text, defaultValue: attributes.value ?? "" }) };
  }
  return { issue: ISSUE_CODES.unknownInputType, detail: inputType };
}

export function controlToSetting(source, label, info) {
  const attributes = parseAttributes(source);
  const name = attributes.name?.trim();
  if (!name) return { issue: ISSUE_CODES.missingName, detail: source.slice(0, 80) };
  const base = { id: name, label, info };
  const tag = tagName(source);
  const result =
    tag === "select"
      ? selectSetting(source, attributes, base)
      : tag === "textarea"
        ? { setting: buildSetting({ ...base, type: SETTING_TYPES.textarea, defaultValue: decodeEntities(innerContent(source)) }) }
        : inputSetting(attributes, base);
  return result.setting ? { ...result, sourceName: name } : result;
}

function rowLabelAndInfo(rowHtml) {
  const cells = [...rowHtml.matchAll(CELL_PATTERN)].map((match) => match[2]);
  const labelCell = cells.find((cell) => !cell.match(CONTROL_PATTERN)) ?? "";
  const strong = labelCell.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i) ?? rowHtml.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
  const note = labelCell.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  const label = strong ? htmlToText(strong[1]) : htmlToText(labelCell.replace(/<p\b[\s\S]*?<\/p>/gi, ""));
  return { label, info: note ? htmlToText(note[1]) : "" };
}

export function parseRow(rowHtml) {
  const controls = rowHtml.match(CONTROL_PATTERN) ?? [];
  if (controls.length === 0) {
    const heading = rowHtml.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i);
    if (heading) return { items: [{ schema: { type: SETTING_TYPES.header, content: htmlToText(heading[1]) } }], issues: [] };
    const notes = [...rowHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((match) => htmlToText(match[1])).filter(Boolean);
    const contents = notes.length > 0 ? notes : [htmlToText(rowHtml)].filter(Boolean);
    return { items: contents.map((content) => ({ schema: { type: SETTING_TYPES.paragraph, content } })), issues: [] };
  }
  const { label, info } = rowLabelAndInfo(rowHtml);
  const issues = [];
  if (!label) issues.push({ code: ISSUE_CODES.missingLabel, detail: rowHtml.slice(0, 80) });
  if (controls.length > 1) issues.push({ code: ISSUE_CODES.multipleControls, detail: label });
  const items = [];
  for (const control of controls) {
    const result = controlToSetting(control, label, info);
    if (result.issue) issues.push({ code: result.issue, detail: result.detail });
    else items.push({ schema: result.setting, sourceName: result.sourceName, isNumber: Boolean(result.isNumber) });
  }
  return { items, issues };
}

export function parseSettingsHtml(html) {
  const groups = [];
  const issues = [];
  const seenIds = new Set();
  let depth = 0;
  let line = 1;
  let scannedUntil = 0;
  let currentGroup = null;

  const lineOf = (index) => {
    for (let position = scannedUntil; position < index; position += 1) if (html.charCodeAt(position) === 10) line += 1;
    scannedUntil = Math.max(scannedUntil, index);
    return line;
  };
  const addIssue = (issue, at) => issues.push({ ...issue, line: at });
  const addItem = (item, at) => {
    if (!currentGroup) return addIssue({ code: ISSUE_CODES.rowOutsideGroup, detail: item.schema.id ?? item.schema.content }, at);
    if (item.schema.id) {
      if (seenIds.has(item.schema.id)) return addIssue({ code: ISSUE_CODES.duplicateId, detail: item.schema.id }, at);
      seenIds.add(item.schema.id);
    }
    currentGroup.items.push(item);
  };

  for (const match of html.matchAll(TOKEN_PATTERN)) {
    const token = match[0];
    const at = lineOf(match.index);
    if (token.startsWith("<!--")) continue;
    if (/^<fieldset/i.test(token)) {
      depth += 1;
      continue;
    }
    if (/^<\/fieldset/i.test(token)) {
      depth -= 1;
      continue;
    }
    if (match[1] !== undefined) {
      const text = htmlToText(match[1]);
      if (depth === 1) {
        currentGroup = { name: text, line: at, items: [] };
        groups.push(currentGroup);
      } else {
        addItem({ schema: { type: SETTING_TYPES.header, content: text }, level: depth, nesting: depth }, at);
      }
      continue;
    }
    if (/^<tr/i.test(token)) {
      const row = parseRow(token);
      row.issues.forEach((issue) => addIssue(issue, at));
      row.items.forEach((item) => addItem(item.schema.type === SETTING_TYPES.header ? { ...item, nesting: depth + 1 } : item, at));
      continue;
    }
    if (match[3] !== undefined && depth >= 1) {
      const content = htmlToText(match[3]);
      if (content) addItem({ schema: { type: SETTING_TYPES.paragraph, content } }, at);
    }
  }

  groups.filter((group) => !group.items.some((item) => item.schema.id)).forEach((group) => addIssue({ code: ISSUE_CODES.emptyGroup, detail: group.name }, group.line));
  const outsideRows = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<tr\b[\s\S]*?<\/tr\s*>/gi, "");
  for (const control of outsideRows.match(CONTROL_PATTERN) ?? []) {
    issues.push({ code: ISSUE_CODES.controlOutsideRow, detail: parseAttributes(control).name ?? control.slice(0, 80) });
  }
  return { groups, issues };
}

export function toSchema(groups) {
  return numberGroupNames(groups.filter((group) => group.items.some((item) => item.schema.id))).map((group) => ({
    name: group.name,
    settings: group.items.map((item) => item.schema),
  }));
}

function settingItems(groups) {
  return groups.flatMap((group) => group.items).filter((item) => item.schema.id);
}

function defaultValueFor(setting) {
  if (setting.type === SETTING_TYPES.imagePicker) return "";
  if (setting.type === SETTING_TYPES.checkbox) return setting.default === true;
  return setting.default ?? "";
}

function migratedValue(setting, oldValue) {
  if (setting.type === SETTING_TYPES.checkbox) return oldValue === true || oldValue === "true" || oldValue === "1" || oldValue === 1;
  if (setting.type === SETTING_TYPES.imagePicker) return isRemoteUrl(oldValue) ? oldValue.trim() : "";
  return oldValue;
}

export function migrateData(groups, oldCurrent) {
  const current = {};
  const consumedKeys = new Set();
  const imagesToSeed = [];
  const renamedKeys = [];
  for (const { schema, sourceName } of settingItems(groups)) {
    const hasOldValue = Object.prototype.hasOwnProperty.call(oldCurrent, sourceName);
    if (hasOldValue) consumedKeys.add(sourceName);
    current[schema.id] = hasOldValue ? migratedValue(schema, oldCurrent[sourceName]) : defaultValueFor(schema);
    if (sourceName !== schema.id) renamedKeys.push({ from: sourceName, to: schema.id });
    if (schema.type === SETTING_TYPES.imagePicker && !current[schema.id]) imagesToSeed.push({ id: schema.id, fileName: sourceName });
  }
  const orphanKeys = Object.keys(oldCurrent).filter((key) => !consumedKeys.has(key) && !(key in current));
  for (const key of orphanKeys) current[key] = oldCurrent[key];
  return { data: { current, presets: {} }, orphanKeys, imagesToSeed, renamedKeys };
}

export const VALIDATION_CODES = Object.freeze({
  duplicateId: "duplicate_id",
  unknownType: "unknown_type",
  missingLabel: "missing_label",
  missingOptions: "missing_options",
  missingGroupName: "missing_group_name",
});

const KNOWN_TYPES = new Set(Object.values(SETTING_TYPES));
const TYPES_WITHOUT_ID = new Set([SETTING_TYPES.header, SETTING_TYPES.paragraph]);

export function validateSchema(schema) {
  const issues = [];
  const seenIds = new Set();
  for (const group of schema) {
    if (!group.name) issues.push({ code: VALIDATION_CODES.missingGroupName });
    for (const setting of group.settings ?? []) {
      if (!KNOWN_TYPES.has(setting.type)) issues.push({ code: VALIDATION_CODES.unknownType, detail: `${group.name}: ${setting.type}` });
      if (TYPES_WITHOUT_ID.has(setting.type)) continue;
      if (seenIds.has(setting.id)) issues.push({ code: VALIDATION_CODES.duplicateId, detail: setting.id });
      seenIds.add(setting.id);
      if (!setting.label) issues.push({ code: VALIDATION_CODES.missingLabel, detail: setting.id });
      if (setting.type === SETTING_TYPES.select && !(setting.options?.length > 0)) issues.push({ code: VALIDATION_CODES.missingOptions, detail: setting.id });
    }
  }
  return issues;
}

export function schemaSettings(schema) {
  return schema.flatMap((group) => group.settings ?? []).filter((setting) => setting.id);
}

export function reconcileData(schema, current, removableKeys = []) {
  const next = { ...current };
  const added = [];
  for (const setting of schemaSettings(schema)) {
    if (Object.prototype.hasOwnProperty.call(next, setting.id)) continue;
    next[setting.id] = defaultValueFor(setting);
    added.push(setting.id);
  }
  const removed = removableKeys.filter((key) => Object.prototype.hasOwnProperty.call(next, key));
  removed.forEach((key) => delete next[key]);
  return { current: next, added, removed };
}

export const HEADER_JOINER = " – ";

const HEADER_NUMBERING_PATTERN = /^(?:\.+\s*|\d+(?:\.\d+)*\.\s*)+/;

export function cleanHeaderContent(content) {
  return content.replace(HEADER_NUMBERING_PATTERN, "").trim();
}

export const MAX_HEADER_LEVEL = 3;

const HEADER_LEVEL_PREFIX = /^(\d+(?:\.\d+)*)\.\s+/;

export function headerLevel(content) {
  const match = (content ?? "").match(HEADER_LEVEL_PREFIX);
  return match ? Math.min(match[1].split(".").length, MAX_HEADER_LEVEL) : 1;
}

export function headerWithLevel(content, level) {
  return `${Array.from({ length: level }, () => "1").join(".")}. ${cleanHeaderContent(content)}`;
}

export const GENERAL_HEADER_TITLES = Object.freeze(["Cài đặt chung", "Thiết lập chung", "Cấu hình chung"]);
export const DEFAULT_GENERAL_HEADER = GENERAL_HEADER_TITLES[0];

export function isGeneralHeaderTitle(title) {
  const normalized = title.trim().toLowerCase();
  return GENERAL_HEADER_TITLES.some((generalTitle) => generalTitle.toLowerCase() === normalized);
}

export function headerParts(content) {
  return cleanHeaderContent(content ?? "").split(HEADER_JOINER).length;
}

export function numberHeaders(settings) {
  const counters = [];
  const advance = (level) => {
    const effectiveLevel = Math.min(level, counters.length + 1);
    counters.length = effectiveLevel;
    counters[effectiveLevel - 1] = (counters[effectiveLevel - 1] ?? 0) + 1;
  };
  return settings.map((setting) => {
    if (setting.type !== SETTING_TYPES.header) return setting;
    const content = cleanHeaderContent(setting.content);
    const parts = content.split(HEADER_JOINER);
    const startLevel = Math.max(1, headerLevel(setting.content) - parts.length + 1);
    const numberedLevels = parts.map((part, index) => ({ part, level: startLevel + index })).filter(({ part }) => !isGeneralHeaderTitle(part));
    if (numberedLevels.length === 0) return { ...setting, content };
    numberedLevels.forEach(({ level }) => advance(level));
    return { ...setting, content: `${counters.join(".")}. ${content}` };
  });
}

export function ensureGeneralHeader(settings) {
  if (!settings.some((setting) => setting.type === SETTING_TYPES.header)) return { settings, inserted: false };
  const firstContentIndex = settings.findIndex((setting) => setting.type !== SETTING_TYPES.paragraph);
  if (firstContentIndex < 0 || settings[firstContentIndex].type === SETTING_TYPES.header) return { settings, inserted: false };
  const header = { type: SETTING_TYPES.header, content: DEFAULT_GENERAL_HEADER };
  return { settings: [...settings.slice(0, firstContentIndex), header, ...settings.slice(firstContentIndex)], inserted: true };
}

export function compactHeaders(schema) {
  let merged = 0;
  let renamed = 0;
  let removed = 0;
  let inserted = 0;
  const groups = schema.map((group) => {
    const settings = [];
    let pendingHeaders = [];
    const flushHeaders = () => {
      if (pendingHeaders.length === 0) return;
      merged += pendingHeaders.length - 1;
      const content = pendingHeaders.map((header) => header.content).join(HEADER_JOINER);
      const startLevel = Math.max(1, pendingHeaders[0].level - headerParts(pendingHeaders[0].content) + 1);
      const deepestLevel = Math.min(startLevel + headerParts(content) - 1, MAX_HEADER_LEVEL);
      settings.push({ type: SETTING_TYPES.header, content: headerWithLevel(content, deepestLevel) });
      pendingHeaders = [];
    };
    for (const setting of group.settings ?? []) {
      if (setting.type !== SETTING_TYPES.header) {
        flushHeaders();
        settings.push(setting);
        continue;
      }
      const content = cleanHeaderContent(setting.content ?? "");
      if (content) pendingHeaders.push({ content, level: headerLevel(setting.content) });
      else removed += 1;
    }
    removed += pendingHeaders.length;
    const withGeneral = ensureGeneralHeader(settings);
    if (withGeneral.inserted) inserted += 1;
    const numbered = numberHeaders(withGeneral.settings);
    const originalHeaders = (group.settings ?? []).filter((setting) => setting.type === SETTING_TYPES.header).map((setting) => setting.content);
    const nextHeaders = numbered.filter((setting) => setting.type === SETTING_TYPES.header).map((setting) => setting.content);
    renamed += nextHeaders.filter((content) => !originalHeaders.includes(content)).length;
    return { ...group, settings: numbered };
  });
  return { schema: groups, merged, renamed, removed, inserted };
}

export const SECTION_LEVEL = 2;
export const SPLIT_GROUP_JOINER = " - ";

export function slugifyGroupLabel(label) {
  return label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function stripGroupNumber(name) {
  return name.replace(LEADING_NUMBER_PATTERN, "").trim();
}

export function sectionTitles(html, groupLabel) {
  const { groups } = parseSettingsHtml(html);
  const group = groups.find((candidate) => stripGroupNumber(candidate.name) === groupLabel);
  if (!group) return [];
  return group.items.filter((item) => item.level === SECTION_LEVEL).map((item) => cleanHeaderContent(item.schema.content));
}

function sectionRemainder(header, title) {
  if (header.type !== SETTING_TYPES.header) return null;
  const content = cleanHeaderContent(header.content);
  if (content === title) return "";
  return content.startsWith(`${title}${HEADER_JOINER}`) ? content.slice(title.length + HEADER_JOINER.length) : null;
}

export function splitGroupBySections(schema, groupLabel, titles) {
  const groupIndex = schema.findIndex((group) => stripGroupNumber(group.name) === groupLabel);
  if (groupIndex < 0) return { schema, sections: [], preamble: [], unmatchedTitles: titles };
  const group = schema[groupIndex];
  const groupNumber = group.name.match(/^(\d+)\./)?.[1] ?? String(groupIndex);
  const preamble = [];
  const sections = [];
  let nextTitle = 0;
  for (const setting of group.settings) {
    const remainder = nextTitle < titles.length ? sectionRemainder(setting, titles[nextTitle]) : null;
    if (remainder !== null) {
      sections.push({ title: titles[nextTitle], settings: remainder ? [{ type: SETTING_TYPES.header, content: remainder }] : [] });
      nextTitle += 1;
      continue;
    }
    (sections.at(-1)?.settings ?? preamble).push(setting);
  }
  const filledSections = sections.filter((section) => section.settings.some((setting) => setting.id));
  const splitGroups = filledSections.map((section, index) => ({
    name: `${groupNumber}.${index + 1}. ${groupLabel}${SPLIT_GROUP_JOINER}${section.title}`,
    settings: section.settings,
  }));
  const keptPreamble = preamble.some((setting) => setting.id) ? [{ name: group.name, settings: preamble }] : [];
  return {
    schema: [...schema.slice(0, groupIndex), ...keptPreamble, ...splitGroups, ...schema.slice(groupIndex + 1)],
    sections: splitGroups.map((splitGroup) => ({ name: splitGroup.name, settings: splitGroup.settings.filter((setting) => setting.id).length })),
    preamble,
    unmatchedTitles: titles.slice(nextTitle),
    emptySections: sections.filter((section) => !filledSections.includes(section)).map((section) => section.title),
  };
}

export function headerOutline(html) {
  const { groups } = parseSettingsHtml(html);
  return groups.map((group) => {
    let section = null;
    const headers = [];
    for (const item of group.items) {
      if (item.schema.type !== SETTING_TYPES.header || item.nesting === undefined) continue;
      const content = cleanHeaderContent(item.schema.content);
      if (item.level === SECTION_LEVEL) section = content;
      headers.push({ content, nesting: item.nesting, section });
    }
    return { label: stripGroupNumber(group.name), headers };
  });
}

function outlineCandidates(groupName, outline) {
  const label = stripGroupNumber(groupName);
  const exact = outline.find((entry) => entry.label === label);
  if (exact) return { headers: exact.headers, base: 1 };
  const joinerIndex = label.indexOf(SPLIT_GROUP_JOINER);
  if (joinerIndex < 0) return { headers: [], base: 1 };
  const parent = outline.find((entry) => entry.label === label.slice(0, joinerIndex));
  const section = label.slice(joinerIndex + SPLIT_GROUP_JOINER.length);
  const headers = parent ? parent.headers.filter((header) => header.section === section && header.nesting > SECTION_LEVEL) : [];
  return { headers, base: SECTION_LEVEL };
}

export function assignHeaderLevels(schema, outline) {
  const unmatched = [];
  const groups = schema.map((group) => {
    const { headers, base } = outlineCandidates(group.name, outline);
    let pointer = 0;
    let lastMatchedLevel = 0;
    const settings = (group.settings ?? []).map((setting) => {
      if (setting.type !== SETTING_TYPES.header) return setting;
      const content = cleanHeaderContent(setting.content);
      const key = content.split(HEADER_JOINER)[0];
      const index = headers.findIndex((header, position) => position >= pointer && header.content === key);
      let level;
      if (index >= 0) {
        pointer = index + 1;
        const firstPartLevel = Math.max(1, headers[index].nesting - base);
        level = Math.min(firstPartLevel + headerParts(content) - 1, MAX_HEADER_LEVEL);
        lastMatchedLevel = firstPartLevel;
      } else {
        level = Math.min(lastMatchedLevel + 1, MAX_HEADER_LEVEL);
        unmatched.push({ group: group.name, header: content, level });
      }
      return { ...setting, content: headerWithLevel(content, level) };
    });
    return { ...group, settings };
  });
  return { schema: groups, unmatched };
}

export function summarizeTypes(groups) {
  return settingItems(groups).reduce((counts, { schema, isNumber }) => {
    const key = isNumber ? `${schema.type} (number)` : schema.type;
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
}
