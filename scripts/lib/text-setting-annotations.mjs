import { SETTING_TYPES } from "./settings-v2.mjs";
import { collectVariableSources } from "./liquid-settings-refs.mjs";

export const TEXT_SETTING_TYPES = Object.freeze([SETTING_TYPES.text, SETTING_TYPES.textarea]);

export const ANNOTATABLE_TAGS = Object.freeze([
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "a", "button", "li", "div", "strong", "em", "small",
  "label", "legend", "figcaption", "blockquote", "summary", "dt", "dd", "td", "th", "cite", "b", "i", "q",
]);

export const SKIP_REASONS = Object.freeze({
  notTextType: "not_text_type",
  unresolvedVariable: "unresolved_variable",
  mixedTypes: "mixed_types",
  alreadyAnnotated: "already_annotated",
});

const VARIABLE_NAME = "[A-Za-z_]\\w*(?:-\\w+)*";
const SETTING_ID = "[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*";
const TEXT_OUTPUT_PATTERN = new RegExp(
  `<(${ANNOTATABLE_TAGS.join("|")})\\b((?:(?!\\{%)[^<>])*?)(\\s*\\/?)>(\\s*)\\{\\{-?\\s*settings(?:\\.(${SETTING_ID})|\\[\\s*(${VARIABLE_NAME})\\s*\\])`,
  "g",
);
const ALIAS_OUTPUT_PATTERN = new RegExp(
  `<(${ANNOTATABLE_TAGS.join("|")})\\b((?:(?!\\{%)[^<>])*?)(\\s*\\/?)>(\\s*)\\{\\{-?\\s*(${VARIABLE_NAME})\\s*(?=[|}\\-])`,
  "g",
);
const ALIAS_ASSIGN_PATTERN = new RegExp(
  `\\{%-?\\s*assign\\s+(${VARIABLE_NAME})\\s*=\\s*settings(?:\\.(${SETTING_ID})|\\[\\s*(${VARIABLE_NAME})\\s*\\])([\\s\\S]*?)-?%\\}`,
  "g",
);

export const DISPLAY_SAFE_FILTERS = Object.freeze(["default", "strip", "lstrip", "rstrip", "escape", "strip_html", "strip_newlines", "newline_to_br", "upcase", "downcase", "capitalize"]);

function hasOnlyDisplaySafeFilters(expression) {
  const filterNames = [...expression.matchAll(/\|\s*([a-z_]+)/g)].map((match) => match[1]);
  return filterNames.every((name) => DISPLAY_SAFE_FILTERS.includes(name));
}

export function collectSettingAliases(liquid) {
  const aliases = new Map();
  const conflicts = new Set();
  for (const match of liquid.matchAll(ALIAS_ASSIGN_PATTERN)) {
    const [, alias, staticId, keyVariable, expression] = match;
    if (!hasOnlyDisplaySafeFilters(expression)) {
      conflicts.add(alias);
      continue;
    }
    const reference = staticId ? { staticId } : { keyVariable };
    const previous = aliases.get(alias);
    if (previous && JSON.stringify(previous) !== JSON.stringify(reference)) conflicts.add(alias);
    aliases.set(alias, reference);
  }
  conflicts.forEach((alias) => aliases.delete(alias));
  return aliases;
}

function resolveType(ids, typeOf) {
  const types = [...new Set(ids.map((id) => typeOf.get(id)))];
  if (types.length !== 1) return { reason: SKIP_REASONS.mixedTypes };
  return TEXT_SETTING_TYPES.includes(types[0]) ? { type: types[0] } : { reason: SKIP_REASONS.notTextType };
}

function targetFor(match, typeOf, variableSources) {
  const [, , , , , staticId, variable] = match;
  if (staticId) {
    if (!typeOf.has(staticId)) return { reason: SKIP_REASONS.notTextType, key: staticId };
    const resolved = resolveType([staticId], typeOf);
    return resolved.type ? { settingId: staticId, type: resolved.type } : { ...resolved, key: staticId };
  }
  const source = variableSources.get(variable);
  if (source?.literal !== undefined) {
    const resolved = typeOf.has(source.literal) ? resolveType([source.literal], typeOf) : { reason: SKIP_REASONS.notTextType };
    return resolved.type ? { settingId: `{{ ${variable} }}`, type: resolved.type } : { ...resolved, key: variable };
  }
  if (!source?.pattern) return { reason: SKIP_REASONS.unresolvedVariable, key: variable };
  const matchedIds = [...typeOf.keys()].filter((id) => source.pattern.test(id));
  if (matchedIds.length === 0) return { reason: SKIP_REASONS.unresolvedVariable, key: variable };
  const resolved = resolveType(matchedIds, typeOf);
  return resolved.type ? { settingId: `{{ ${variable} }}`, type: resolved.type } : { ...resolved, key: variable };
}

export function annotateTextSettings(liquid, typeOf, sharedSources = new Map()) {
  const variableSources = new Map([...sharedSources, ...collectVariableSources(liquid)]);
  const aliases = collectSettingAliases(liquid);
  const annotated = [];
  const skipped = [];
  const annotate = (match) => {
    const [whole, tag, attributes, selfClose] = match;
    if (/\ssetting-id\s*=/.test(attributes)) {
      skipped.push({ reason: SKIP_REASONS.alreadyAnnotated, tag });
      return whole;
    }
    const target = targetFor(match, typeOf, variableSources);
    if (!target.settingId) {
      skipped.push({ reason: target.reason, tag, key: target.key });
      return whole;
    }
    annotated.push({ tag, settingId: target.settingId, type: target.type });
    const originalOpening = `<${tag}${attributes}${selfClose}>`;
    return `<${tag}${attributes} setting-id="${target.settingId}" setting-type="${target.type}"${selfClose}>${whole.slice(originalOpening.length)}`;
  };
  const directPass = liquid.replace(TEXT_OUTPUT_PATTERN, (...args) => annotate(args.slice(0, 7)));
  const aliasPass = directPass.replace(ALIAS_OUTPUT_PATTERN, (...args) => {
    const [whole, tag, attributes, selfClose, spacing, alias] = args;
    const reference = aliases.get(alias);
    if (!reference) return whole;
    return annotate([whole, tag, attributes, selfClose, spacing, reference.staticId, reference.keyVariable]);
  });
  return { liquid: aliasPass, annotated, skipped };
}

export function findUnannotatedTextOutputs(liquid, textIds) {
  const pattern = /\{\{-?\s*settings\.([A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*)/g;
  const lines = liquid.split("\n");
  const findings = [];
  lines.forEach((line, index) => {
    for (const match of line.matchAll(pattern)) {
      if (!textIds.has(match[1])) continue;
      const before = line.slice(0, match.index);
      const insideAttribute = /=\s*"[^"]*$/.test(before);
      const openingTag = before.match(/<([a-z][\w-]*)\b([^<>]*)>\s*$/i);
      if (insideAttribute || (openingTag && /setting-id=/.test(openingTag[2]))) continue;
      findings.push({ line: index + 1, key: match[1] });
    }
  });
  return findings;
}
