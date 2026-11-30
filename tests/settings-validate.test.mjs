import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ISSUE_CODES,
  SETTING_TYPES,
  VALIDATION_CODES,
  assignHeaderLevels,
  cleanHeaderContent,
  compactHeaders,
  headerLevel,
  headerOutline,
  numberHeaders,
  parseSettingsHtml,
  reconcileData,
  validateSchema,
} from "../scripts/lib/settings-v2.mjs";

test("cleanHeaderContent bỏ số thứ tự và dấu chấm đầu, giữ số là nội dung", () => {
  assert.equal(cleanHeaderContent("1. Topbar trang chủ"), "Topbar trang chủ");
  assert.equal(cleanHeaderContent("2.1. Khuyến mãi"), "Khuyến mãi");
  assert.equal(cleanHeaderContent(".Thiết lập chung"), "Thiết lập chung");
  assert.equal(cleanHeaderContent("4 điều làm nên bộ đồ tập"), "4 điều làm nên bộ đồ tập");
  assert.equal(cleanHeaderContent("Thông báo 1"), "Thông báo 1");
});

test("compactHeaders gộp header liền nhau, đánh số lại theo group, giữ paragraph, xoá header rỗng cuối group", () => {
  const header = (content) => ({ type: SETTING_TYPES.header, content });
  const setting = (id) => ({ type: SETTING_TYPES.checkbox, id, label: "Hiển thị?" });
  const result = compactHeaders([{ name: "3. Đầu trang", settings: [
    header("1. Topbar trang chủ"),
    header(".Thiết lập chung"),
    setting("use_topbar"),
    header(".Nội dung thông báo"),
    { type: SETTING_TYPES.paragraph, content: "Ghi chú" },
    header("7. Thông báo 1"),
    setting("topbar_1_show"),
    header("2. Trống"),
  ] }]);
  assert.deepEqual(result.schema[0].settings, [
    header("1. Topbar trang chủ – Thiết lập chung"),
    setting("use_topbar"),
    header("2. Nội dung thông báo"),
    { type: SETTING_TYPES.paragraph, content: "Ghi chú" },
    header("3. Thông báo 1"),
    setting("topbar_1_show"),
  ]);
  assert.deepEqual({ merged: result.merged, removed: result.removed }, { merged: 1, removed: 1 });
  assert.equal(compactHeaders(result.schema).renamed, 0);
});

test("numberHeaders đánh số theo cấp cha/con, header gộp mang số của phần sâu nhất", () => {
  const header = (content) => ({ type: SETTING_TYPES.header, content });
  const setting = (id) => ({ type: SETTING_TYPES.text, id, label: "A" });
  const numbered = numberHeaders([
    header("1. Cấu hình chung"), setting("a"),
    header("1. Mega menu kiểu 1"), setting("b"),
    header("9.9. CTA"), setting("c"),
    header("9.9. Danh mục 1"), setting("d"),
    header("1.1.1. Nội dung thông báo – Thông báo 1"), setting("e"),
    header("1.1.1. Thông báo 2"), setting("f"),
    header("1. Mega menu kiểu 2"), setting("g"),
  ]).filter((item) => item.type === SETTING_TYPES.header).map((item) => item.content);
  assert.deepEqual(numbered, [
    "Cấu hình chung",
    "1. Mega menu kiểu 1",
    "1.1. CTA",
    "1.2. Danh mục 1",
    "1.3.1. Nội dung thông báo – Thông báo 1",
    "1.3.2. Thông báo 2",
    "2. Mega menu kiểu 2",
  ]);
});

test("header chung không đánh số; group có header nhưng khối đầu chưa có header được thêm 'Cài đặt chung'", () => {
  const header = (content) => ({ type: SETTING_TYPES.header, content });
  const setting = (id) => ({ type: SETTING_TYPES.text, id, label: "A" });
  const { schema, inserted } = compactHeaders([
    { name: "6.1. Trang chủ - Slider banner", settings: [setting("slide_interval"), header("1. Trang trình chiếu 1"), setting("a"), header("1.1. Thiết lập nội dung"), setting("b")] },
    { name: "5. Haravan App", settings: [setting("app")] },
  ]);
  assert.equal(inserted, 1);
  assert.deepEqual(schema[0].settings.filter((item) => item.type === SETTING_TYPES.header).map((item) => item.content), [
    "Cài đặt chung",
    "1. Trang trình chiếu 1",
    "1.1. Thiết lập nội dung",
  ]);
  assert.deepEqual(schema[1].settings, [setting("app")]);
  assert.equal(compactHeaders(schema).inserted, 0);
  assert.equal(compactHeaders(schema).renamed, 0);
});

test("numberHeaders không cho con mồ côi: cấp 2 đứng đầu group thành cấp 1", () => {
  const numbered = numberHeaders([{ type: SETTING_TYPES.header, content: "5.5. Mở đầu" }]);
  assert.equal(numbered[0].content, "1. Mở đầu");
});

test("assignHeaderLevels lấy cấp từ outline settings.html, header lạ nhận cấp con của header khớp gần nhất", () => {
  const outline = headerOutline(`<fieldset><legend>3. Đầu trang</legend>
    <fieldset><legend>4. Mega menu kiểu 1</legend><table><tr><td colspan="2"><h3>CTA</h3></td></tr></table></fieldset>
  </fieldset>`);
  const schema = [{ name: "3. Đầu trang", settings: [
    { type: SETTING_TYPES.header, content: "1. Mega menu kiểu 1" },
    { type: SETTING_TYPES.header, content: "2. CTA" },
    { type: SETTING_TYPES.header, content: "3. Thêm mới" },
  ] }];
  const result = assignHeaderLevels(schema, outline);
  assert.deepEqual(result.schema[0].settings.map((item) => headerLevel(item.content)), [1, 2, 3]);
  assert.deepEqual(result.unmatched.map((item) => item.header), ["Thêm mới"]);
});

test("control nằm ngoài <tr> bị báo thay vì bị bỏ qua im lặng", () => {
  const html = `<fieldset><legend>1. Nhóm</legend><table><tr><td><strong>A</strong></td><td><input type="text" name="a"/></td></tr></table>
<div style="display: flex"><input type="checkbox" name="use_color_filter_1"></div></fieldset>`;
  const { issues } = parseSettingsHtml(html);
  assert.deepEqual(issues.map((issue) => [issue.code, issue.detail]), [[ISSUE_CODES.controlOutsideRow, "use_color_filter_1"]]);
});

test("validateSchema báo id trùng, type lạ, thiếu label, select thiếu option", () => {
  const issues = validateSchema([{
    name: "1. Nhóm",
    settings: [
      { type: SETTING_TYPES.header, content: "Tiêu đề nhóm" },
      { type: SETTING_TYPES.text, id: "a", label: "A" },
      { type: SETTING_TYPES.text, id: "a", label: "A lặp" },
      { type: "number", id: "b", label: "B" },
      { type: SETTING_TYPES.checkbox, id: "c", label: "" },
      { type: SETTING_TYPES.select, id: "d", label: "D", options: [] },
    ],
  }]);
  assert.deepEqual(issues.map((issue) => issue.code), [
    VALIDATION_CODES.duplicateId,
    VALIDATION_CODES.unknownType,
    VALIDATION_CODES.missingLabel,
    VALIDATION_CODES.missingOptions,
  ]);
});

test("reconcileData thêm key thiếu theo default và chỉ xoá key được chỉ định", () => {
  const schema = [{ name: "1. Nhóm", settings: [
    { type: SETTING_TYPES.text, id: "title", label: "Tiêu đề", default: "Mặc định" },
    { type: SETTING_TYPES.checkbox, id: "show", label: "Hiển thị?", default: true },
    { type: SETTING_TYPES.imagePicker, id: "hero_image", label: "Hình ảnh" },
  ] }];
  const result = reconcileData(schema, { title: "Đã sửa", dead_key: 1, kept_key: 2 }, ["dead_key"]);
  assert.deepEqual(result.current, { title: "Đã sửa", show: true, hero_image: "", kept_key: 2 });
  assert.deepEqual(result.added, ["show", "hero_image"]);
  assert.deepEqual(result.removed, ["dead_key"]);
});
