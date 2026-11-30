import { test } from "node:test";
import assert from "node:assert/strict";
import { SETTING_TYPES, sectionTitles, slugifyGroupLabel, splitGroupBySections } from "../scripts/lib/settings-v2.mjs";

const header = (content) => ({ type: SETTING_TYPES.header, content });
const setting = (id) => ({ type: SETTING_TYPES.checkbox, id, label: "Hiển thị?" });

test("slugifyGroupLabel bỏ dấu tiếng Việt", () => {
  assert.equal(slugifyGroupLabel("Trang chủ"), "trang-chu");
  assert.equal(slugifyGroupLabel("Trang giỏ hàng & Minicart"), "trang-gio-hang-minicart");
  assert.equal(slugifyGroupLabel("Đầu trang"), "dau-trang");
});

test("sectionTitles chỉ lấy legend cấp 2 của đúng group", () => {
  const html = `<fieldset><legend>1. Trang chủ</legend>
    <fieldset><legend>1. Slider banner</legend><fieldset><legend>Trang trình chiếu 1</legend></fieldset></fieldset>
    <fieldset><legend>2. Chữ chạy</legend></fieldset>
  </fieldset>
  <fieldset><legend>2. Trang sản phẩm</legend><fieldset><legend>1. Đánh giá</legend></fieldset></fieldset>`;
  assert.deepEqual(sectionTitles(html, "Trang chủ"), ["Slider banner", "Chữ chạy"]);
});

test("splitGroupBySections tách thành group con, giữ phần header gộp phía sau", () => {
  const schema = [
    { name: "5. Haravan App", settings: [setting("app")] },
    { name: "6. Trang chủ", settings: [
      header("Slider banner – Thiết lập chung"), setting("slide_show"),
      header("Trang trình chiếu 1"), setting("slide_1_show"),
      header("Chữ chạy"), setting("marquee_show"),
    ] },
    { name: "7. Trang Nhóm sản phẩm", settings: [setting("collection")] },
  ];
  const result = splitGroupBySections(schema, "Trang chủ", ["Slider banner", "Chữ chạy"]);
  assert.deepEqual(result.schema.map((group) => group.name), [
    "5. Haravan App",
    "6.1. Trang chủ - Slider banner",
    "6.2. Trang chủ - Chữ chạy",
    "7. Trang Nhóm sản phẩm",
  ]);
  assert.deepEqual(result.schema[1].settings, [header("Thiết lập chung"), setting("slide_show"), header("Trang trình chiếu 1"), setting("slide_1_show")]);
  assert.deepEqual(result.schema[2].settings, [setting("marquee_show")]);
  assert.deepEqual(result.unmatchedTitles, []);
});

test("splitGroupBySections báo title không tìm thấy", () => {
  const schema = [{ name: "6. Trang chủ", settings: [header("Slider banner"), setting("a")] }];
  assert.deepEqual(splitGroupBySections(schema, "Trang chủ", ["Slider banner", "Không có"]).unmatchedTitles, ["Không có"]);
});
