import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIco, fontFaceCss, listDeclaredOutputs, outputFormat, parseOutSpec } from "../scripts/lib/render-html.mjs";

test("outputFormat theo đuôi file, từ chối đuôi lạ", () => {
  assert.equal(outputFormat("design/a.JPG"), "jpeg");
  assert.equal(outputFormat("brand/x.png"), "png");
  assert.equal(outputFormat("brand/favicon.ico"), "ico");
  assert.throws(() => outputFormat("design/a.webp"), /chỉ hỗ trợ/);
});

test("parseOutSpec: nhiều đầu ra, kích thước N / WxH, ico cần danh sách cỡ", () => {
  assert.deepEqual(parseOutSpec("a/x-1024.png@1024 a/x-512.png@512"), [
    { file: "a/x-1024.png", format: "png", width: 1024, height: 1024 },
    { file: "a/x-512.png", format: "png", width: 512, height: 512 },
  ]);
  assert.deepEqual(parseOutSpec("design/home.jpg"), [{ file: "design/home.jpg", format: "jpeg" }]);
  assert.deepEqual(parseOutSpec("og.png@1200x630")[0], { file: "og.png", format: "png", width: 1200, height: 630 });
  assert.deepEqual(parseOutSpec("f.ico@16,32,48")[0], { file: "f.ico", format: "ico", sizes: [16, 32, 48] });
  assert.throws(() => parseOutSpec("f.ico"), /\.ico cần danh sách cỡ/);
  assert.throws(() => parseOutSpec("x.png@abc"), /phải dạng N hoặc WxH/);
});

test("listDeclaredOutputs gom mọi data-out trong HTML", () => {
  const html = '<body data-out="design/a.jpg"><div data-out="b.png@64 c.png@32"></div></body>';
  assert.deepEqual(listDeclaredOutputs(html).map((output) => output.file), ["design/a.jpg", "b.png", "c.png"]);
});

test("fontFaceCss đổi đường dẫn tương đối sang thư mục files tuyệt đối", () => {
  const css = "src: url(./files/a-400.woff2) format('woff2'), url(./files/a-400.woff) format('woff');";
  assert.equal(fontFaceCss(css, "file:///D:/x/files/"), "src: url(file:///D:/x/files/a-400.woff2) format('woff2'), url(file:///D:/x/files/a-400.woff) format('woff');");
});

test("buildIco: header, mục theo cỡ tăng dần, offset trỏ đúng dữ liệu PNG", () => {
  const ico = buildIco([{ size: 32, png: Buffer.from("BBBB") }, { size: 16, png: Buffer.from("AA") }, { size: 256, png: Buffer.from("C") }]);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  assert.equal(ico.readUInt8(6), 16);
  assert.equal(ico.readUInt8(6 + 32), 0);
  const firstOffset = ico.readUInt32LE(6 + 12);
  assert.equal(firstOffset, 6 + 16 * 3);
  assert.equal(ico.subarray(firstOffset, firstOffset + 2).toString(), "AA");
  assert.equal(ico.readUInt32LE(6 + 16 + 12), firstOffset + 2);
});
