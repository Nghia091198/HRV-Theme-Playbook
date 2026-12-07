import assert from "node:assert/strict";
import test from "node:test";
import {
  UPLOAD_STATUS, checklistMarkdown, groupFolderName, imageSettings, indexImageFiles, parseUploadOverrides, pickSource,
  sizeLimitKb, uploadStatus,
} from "../scripts/lib/setting-images.mjs";

const schema = [
  { name: "theme_info", settings: [] },
  { name: "1. Thiết lập chung", settings: [{ type: "image_picker", id: "logo", label: "Logo" }, { type: "text", id: "x" }] },
  { name: "6.1. Trang chủ - Hero", settings: [{ type: "image_picker", id: "hero_d_image", label: "Ảnh" }] },
];

test("imageSettings keeps only image pickers with their group", () => {
  assert.deepEqual(imageSettings(schema).map((row) => [row.id, row.groupIndex]), [["logo", 1], ["hero_d_image", 2]]);
});

test("groupFolderName numbers by schema order and slugifies Vietnamese", () => {
  assert.equal(groupFolderName(1, "1. Thiết lập chung"), "02-1-thiet-lap-chung");
  assert.equal(groupFolderName(2, "6.1. Trang chủ - Hero"), "03-6-1-trang-chu-hero");
});

test("sizeLimitKb follows image-guide tiers", () => {
  assert.equal(sizeLimitKb(1920), 1024);
  assert.equal(sizeLimitKb(900), 500);
  assert.equal(sizeLimitKb(120), 200);
});

test("parseUploadOverrides reads upload paths from README table rows", () => {
  const readme = "| `logo` | 1 | PNG | logo | upload `brand/02/logo@2x.png` |\n| `hero` | 6 | JPEG | hero | tạo |";
  assert.deepEqual(parseUploadOverrides(readme), { logo: "brand/02/logo@2x.png" });
});

test("pickSource prefers overrides and reports duplicates", () => {
  const index = indexImageFiles(["design/images/hero.jpg", "upload/home/hero.jpg", "upload/home/notes.md"]);
  assert.deepEqual(pickSource("hero", index, {}), { file: "design/images/hero.jpg", duplicates: ["upload/home/hero.jpg"] });
  assert.deepEqual(pickSource("logo", index, { logo: "brand/logo.png" }), { file: "brand/logo.png", duplicates: [] });
  assert.deepEqual(pickSource("none", index, {}), { file: "", duplicates: [] });
});

test("uploadStatus distinguishes uploaded, pending and missing", () => {
  assert.equal(uploadStatus("https://cdn.hstatic.net/files/1/file/a.jpg", true), UPLOAD_STATUS.uploaded);
  assert.equal(uploadStatus("", true), UPLOAD_STATUS.pending);
  assert.equal(uploadStatus("", false), UPLOAD_STATUS.missingSource);
});

test("checklistMarkdown counts statuses and flags limits", () => {
  const markdown = checklistMarkdown("demo", [
    { folder: "02-a", id: "logo", label: "Logo", fileName: "logo.png", width: 400, height: 100, kb: 300, limitKb: 200, overLimit: true, status: UPLOAD_STATUS.pending, duplicates: [] },
  ]);
  assert.match(markdown, /chưa up: 1/);
  assert.match(markdown, /vượt 200 KB/);
});
