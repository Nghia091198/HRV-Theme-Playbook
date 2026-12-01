import path from "node:path";
import { createHash } from "node:crypto";

export const CHUNK_HASH_LENGTH = 8;
const CHUNK_LINE = /^(\d+):([0-9a-f]+):(\S+)$/;

export function chunkHash(chunk) {
  return createHash("sha256").update(chunk).digest("hex").slice(0, CHUNK_HASH_LENGTH);
}

export function parseChunkedPayload(text) {
  const lines = String(text).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const chunks = [];
  const problems = [];
  lines.forEach((line, position) => {
    const match = CHUNK_LINE.exec(line);
    if (!match) {
      problems.push({ line: position + 1, reason: "sai định dạng index:hash:base64" });
      return;
    }
    const [, index, hash, chunk] = match;
    if (chunkHash(chunk) !== hash) problems.push({ index: Number(index), reason: "sai hash" });
    chunks[Number(index)] = chunk;
  });
  const missing = [...chunks.keys()].filter((index) => chunks[index] === undefined);
  missing.forEach((index) => problems.push({ index, reason: "thiếu dòng" }));
  return { body: chunks.join(""), problems };
}

export const IMAGE_SIGNATURES = Object.freeze({
  png: Object.freeze({ bytes: [0x89, 0x50, 0x4e, 0x47], extensions: Object.freeze([".png"]) }),
  jpeg: Object.freeze({ bytes: [0xff, 0xd8, 0xff], extensions: Object.freeze([".jpg", ".jpeg"]) }),
  gif: Object.freeze({ bytes: [0x47, 0x49, 0x46, 0x38], extensions: Object.freeze([".gif"]) }),
});

const DATA_URI_PREFIX = /^data:[^;,]+;base64,/;
const BASE64_BODY = /^[A-Za-z0-9+/]+={0,2}$/;

export function decodeBase64Payload(text) {
  const body = String(text).trim().replace(DATA_URI_PREFIX, "").replace(/\s+/g, "");
  if (!body) throw new Error("Nội dung không phải base64 hợp lệ: rỗng.");
  const invalidAt = body.search(/[^A-Za-z0-9+/=]/);
  if (invalidAt >= 0) throw new Error(`Nội dung không phải base64 hợp lệ: ký tự lạ "${body[invalidAt]}" ở vị trí ${invalidAt}.`);
  if (body.length % 4 !== 0 || !BASE64_BODY.test(body)) {
    throw new Error(`Nội dung không phải base64 hợp lệ: độ dài ${body.length} (phải chia hết cho 4, "=" chỉ ở cuối).`);
  }
  return Buffer.from(body, "base64");
}

export function detectImageType(buffer) {
  const match = Object.entries(IMAGE_SIGNATURES).find(([, { bytes }]) => bytes.every((byte, index) => buffer[index] === byte));
  return match ? match[0] : null;
}

export function assertExtensionMatches(file, type) {
  if (!type) throw new Error("Dữ liệu không phải ảnh PNG / JPEG / GIF.");
  const extension = path.extname(file).toLowerCase();
  if (!IMAGE_SIGNATURES[type].extensions.includes(extension)) {
    throw new Error(`Dữ liệu là ${type} nhưng file đích "${file}" có đuôi ${extension || "(trống)"}.`);
  }
}
