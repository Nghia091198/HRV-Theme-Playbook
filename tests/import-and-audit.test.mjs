import { test } from "node:test";
import assert from "node:assert/strict";
import { assertExtensionMatches, chunkHash, decodeBase64Payload, detectImageType, parseChunkedPayload } from "../scripts/lib/base64-import.mjs";
import { summarizeAudit } from "../scripts/lib/npm-audit.mjs";

const PNG_HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test("decodeBase64Payload bỏ tiền tố data URI và khoảng trắng, từ chối chuỗi sai", () => {
  const encoded = PNG_HEAD.toString("base64");
  assert.deepEqual(decodeBase64Payload(`data:image/png;base64,${encoded.slice(0, 4)}\n${encoded.slice(4)}`), PNG_HEAD);
  assert.throws(() => decodeBase64Payload("không phải base64!"), /ký tự lạ/);
  assert.throws(() => decodeBase64Payload(""), /rỗng/);
  assert.throws(() => decodeBase64Payload("QUJD="), /độ dài 5/);
});

test("parseChunkedPayload ghép theo index, báo dòng sai hash, sai định dạng, thiếu dòng", () => {
  const line = (index, chunk, hash = chunkHash(chunk)) => `${index}:${hash}:${chunk}`;
  const ok = parseChunkedPayload([line(1, "CDEF"), line(0, "AB")].join("\n"));
  assert.deepEqual(ok, { body: "ABCDEF", problems: [] });
  const broken = parseChunkedPayload([line(0, "AB"), line(2, "GH", "00000000"), "rác"].join("\n"));
  assert.deepEqual(broken.problems, [
    { index: 2, reason: "sai hash" },
    { line: 3, reason: "sai định dạng index:hash:base64" },
    { index: 1, reason: "thiếu dòng" },
  ]);
});

test("detectImageType theo chữ ký file; đuôi file phải khớp loại", () => {
  assert.equal(detectImageType(PNG_HEAD), "png");
  assert.equal(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0])), "jpeg");
  assert.equal(detectImageType(Buffer.from("hello")), null);
  assert.doesNotThrow(() => assertExtensionMatches("design/src/a.JPG", "jpeg"));
  assert.throws(() => assertExtensionMatches("design/src/a.png", "jpeg"), /đuôi \.png/);
  assert.throws(() => assertExtensionMatches("a.png", null), /không phải ảnh/);
});

test("summarizeAudit sắp theo mức độ và mô tả cách sửa", () => {
  const summary = summarizeAudit({
    metadata: { vulnerabilities: { high: 1, low: 1, total: 2 } },
    vulnerabilities: {
      tiny: { name: "tiny", severity: "low", isDirect: false, range: "<1", via: ["x"], fixAvailable: true },
      sharp: { name: "sharp", severity: "high", isDirect: true, range: "<=0.35.5", via: [{ title: "libvips CVE", url: "https://gh/a" }], fixAvailable: { name: "sharp", version: "0.35.6", isSemVerMajor: true } },
    },
  });
  assert.deepEqual(summary.items.map((item) => item.name), ["sharp", "tiny"]);
  assert.equal(summary.items[0].fix, "nâng sharp@0.35.6 (đổi phiên bản lớn)");
  assert.deepEqual(summary.items[0].via, ["libvips CVE (https://gh/a)"]);
  assert.equal(summary.items[1].fix, "có, không đổi phiên bản lớn");
  assert.deepEqual(summarizeAudit({}).items, []);
});
