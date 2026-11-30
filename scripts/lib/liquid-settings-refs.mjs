import { isImageFileName } from "./settings-v2.mjs";

const VARIABLE_NAME = "[A-Za-z_]\\w*(?:-\\w+)*";
const STATIC_DOT_REF_PATTERN = /(?<![\w.$])settings\.([A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*)/g;
const STATIC_BRACKET_REF_PATTERN = /(?<![\w.$])settings\[\s*['"]([^'"]+)['"]\s*\]/g;
const DYNAMIC_REF_PATTERN = new RegExp(`(?<![\\w.$])settings\\[\\s*(${VARIABLE_NAME})\\s*\\]`, "g");
const CAPTURE_PATTERN = new RegExp(`\\{%-?\\s*capture\\s+(${VARIABLE_NAME})\\s*-?%\\}((?:(?!\\{%-?\\s*capture\\b)[\\s\\S])*?)\\{%-?\\s*endcapture\\s*-?%\\}`, "g");
const ASSIGN_PATTERN = new RegExp(`\\{%-?\\s*assign\\s+(${VARIABLE_NAME})\\s*=\\s*([\\s\\S]*?)-?%\\}`, "g");
const QUOTED_IMAGE_FILE_PATTERN = /['"]([A-Za-z0-9_-]+\.(?:png|jpe?g|gif|svg|webp))['"]/gi;
const QUOTED_KEY_PATTERN = /['"]([A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*)['"]/g;
const LIQUID_PLACEHOLDER_PATTERN = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g;

export const REFERENCE_KINDS = Object.freeze({
  staticKey: "static_key",
  dynamicPattern: "dynamic_pattern",
  imageFileLiteral: "image_file_literal",
  keyLiteral: "key_literal",
  keyPattern: "key_pattern",
});

export const LEGACY_IMAGE_EXTENSIONS = Object.freeze(["png", "jpg", "jpeg", "gif", "svg", "webp"]);

export function legacyImageFileNames(imageIds) {
  return new Map([...imageIds].flatMap((id) => LEGACY_IMAGE_EXTENSIONS.map((extension) => [`${id}.${extension}`, id])));
}

function lineStarts(text) {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) starts.push(index + 1);
  return starts;
}

function lineOf(starts, index) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (starts[middle] <= index) low = middle;
    else high = middle - 1;
  }
  return low + 1;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function captureToPattern(body) {
  const parts = body.trim().split(LIQUID_PLACEHOLDER_PATTERN);
  if (parts.length === 1) return null;
  return new RegExp(`^${parts.map(escapeRegExp).join(".+?")}$`);
}

export function assignToSource(expression, knownSources = new Map()) {
  const [first, ...filters] = expression.split("|").map((segment) => segment.trim());
  const operandPart = (operand) => {
    const quoted = operand.match(/^(['"])([\s\S]*)\1$/);
    if (quoted) return { literal: quoted[2] };
    const known = knownSources.get(operand);
    return known?.literal !== undefined ? { literal: known.literal } : { wildcard: true };
  };
  const parts = [operandPart(first)];
  for (const filter of filters) {
    const match = filter.match(/^(append|prepend)\s*:\s*(.+)$/);
    if (!match) return null;
    const part = operandPart(match[2].trim());
    if (match[1] === "append") parts.push(part);
    else parts.unshift(part);
  }
  if (parts.every((part) => part.literal !== undefined)) return { literal: parts.map((part) => part.literal).join("") };
  if (parts.every((part) => part.wildcard)) return null;
  return { pattern: new RegExp(`^${parts.map((part) => (part.wildcard ? ".+?" : escapeRegExp(part.literal))).join("")}$`), body: parts.map((part) => part.literal ?? "*").join("") };
}

export function collectVariableSources(liquid) {
  const sources = new Map();
  const tags = [...liquid.matchAll(CAPTURE_PATTERN)].map((match) => ({ index: match.index, capture: match }))
    .concat([...liquid.matchAll(ASSIGN_PATTERN)].map((match) => ({ index: match.index, assign: match })))
    .sort((left, right) => left.index - right.index);
  for (const tag of tags) {
    if (tag.capture) {
      const body = tag.capture[2].trim();
      const pattern = captureToPattern(body);
      sources.set(tag.capture[1], pattern ? { pattern, body, index: tag.index } : { literal: body, index: tag.index });
      continue;
    }
    if (sources.has(tag.assign[1])) continue;
    const source = assignToSource(tag.assign[2].trim(), sources);
    if (source) sources.set(tag.assign[1], { ...source, index: tag.index });
  }
  return sources;
}

export function findReferences(liquid, sharedSources = new Map()) {
  const starts = lineStarts(liquid);
  const localSources = collectVariableSources(liquid);
  const variableSources = new Map([...sharedSources, ...localSources]);
  const references = [];
  for (const pattern of [STATIC_DOT_REF_PATTERN, STATIC_BRACKET_REF_PATTERN]) {
    for (const match of liquid.matchAll(pattern)) references.push({ kind: REFERENCE_KINDS.staticKey, key: match[1], line: lineOf(starts, match.index) });
  }
  for (const match of liquid.matchAll(DYNAMIC_REF_PATTERN)) {
    const source = variableSources.get(match[1]);
    const line = lineOf(starts, match.index);
    if (source?.literal !== undefined) references.push({ kind: REFERENCE_KINDS.staticKey, key: source.literal, line });
    else references.push({ kind: REFERENCE_KINDS.dynamicPattern, variable: match[1], pattern: source?.pattern ?? null, line });
  }
  for (const match of liquid.matchAll(QUOTED_IMAGE_FILE_PATTERN)) {
    references.push({ kind: REFERENCE_KINDS.imageFileLiteral, fileName: match[1], line: lineOf(starts, match.index) });
  }
  for (const match of liquid.matchAll(QUOTED_KEY_PATTERN)) {
    references.push({ kind: REFERENCE_KINDS.keyLiteral, key: match[1], line: lineOf(starts, match.index) });
  }
  for (const [variable, source] of localSources) {
    if (source.pattern) references.push({ kind: REFERENCE_KINDS.keyPattern, variable, pattern: source.pattern, line: lineOf(starts, source.index) });
    else if (source.literal !== undefined) references.push({ kind: REFERENCE_KINDS.keyLiteral, key: source.literal, line: lineOf(starts, source.index) });
    if (source.pattern && isImageFileName(source.body)) {
      references.push({ kind: REFERENCE_KINDS.imageFileLiteral, capture: variable, pattern: source.pattern, line: lineOf(starts, source.index) });
    }
  }
  return references;
}

export function auditReferences(filesReferences, { schemaIds, imageFileNames, dataKeys }) {
  const usedKeys = new Set();
  const unknownStaticKeys = [];
  const unresolvedDynamic = [];
  const imageCallSites = [];
  const allKnownKeys = [...new Set([...schemaIds, ...dataKeys])];
  const imageCandidates = [...new Set([...imageFileNames.keys(), ...[...dataKeys].filter(isImageFileName)])];
  const markImageUsed = (fileName) => {
    usedKeys.add(fileName);
    if (imageFileNames.has(fileName)) usedKeys.add(imageFileNames.get(fileName));
  };

  for (const { file, references } of filesReferences) {
    for (const reference of references) {
      if (reference.kind === REFERENCE_KINDS.staticKey) {
        usedKeys.add(reference.key);
        if (!schemaIds.has(reference.key) && !dataKeys.has(reference.key)) unknownStaticKeys.push({ file, line: reference.line, key: reference.key });
        continue;
      }
      if (reference.kind === REFERENCE_KINDS.keyLiteral) {
        if (schemaIds.has(reference.key) || dataKeys.has(reference.key)) usedKeys.add(reference.key);
        continue;
      }
      if (reference.kind === REFERENCE_KINDS.keyPattern) {
        [...schemaIds].filter((key) => reference.pattern.test(key)).forEach((key) => usedKeys.add(key));
        continue;
      }
      if (reference.kind === REFERENCE_KINDS.dynamicPattern) {
        const candidates = reference.pattern && !reference.pattern.source.startsWith("^.+?") ? allKnownKeys : [...schemaIds];
        const matches = reference.pattern ? candidates.filter((key) => reference.pattern.test(key)) : [];
        matches.forEach((key) => usedKeys.add(key));
        if (matches.length === 0) unresolvedDynamic.push({ file, line: reference.line, variable: reference.variable });
        continue;
      }
      if (reference.fileName) {
        if (!imageCandidates.includes(reference.fileName)) continue;
        markImageUsed(reference.fileName);
        imageCallSites.push({ file, line: reference.line, fileName: reference.fileName, imageId: imageFileNames.get(reference.fileName) ?? null });
        continue;
      }
      const matches = imageCandidates.filter((fileName) => reference.pattern.test(fileName));
      matches.forEach(markImageUsed);
      imageCallSites.push({ file, line: reference.line, capture: reference.capture, matchedFiles: matches.length });
    }
  }

  const orphanDataKeys = [...dataKeys].filter((key) => !schemaIds.has(key));
  return {
    unknownStaticKeys,
    unresolvedDynamic,
    imageCallSites,
    schemaKeysUnused: [...schemaIds].filter((id) => !usedKeys.has(id)),
    orphanDataKeysUsed: orphanDataKeys.filter((key) => usedKeys.has(key)),
    orphanDataKeysUnused: orphanDataKeys.filter((key) => !usedKeys.has(key)),
  };
}
