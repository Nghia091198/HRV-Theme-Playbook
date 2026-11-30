import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ISSUE_CODES,
  SETTING_TYPES,
  imageIdFromFileName,
  migrateData,
  parseRow,
  parseSettingsHtml,
  toSchema,
} from "../scripts/lib/settings-v2.mjs";

const groupHtml = (rows, legend = "3. Đầu trang") => `
<h3>Thiết lập tổng quát</h3>
	<fieldset>
		<legend>${legend}</legend>
		<div class="col-sm-12">
			<p>- Hướng dẫn tạo trang</p>
			<fieldset>
				<legend>1. Thanh trên cùng</legend>
				<div>
					<table>
${rows.join("\n")}
					</table>
				</div>
			</fieldset>
		</div>
	</fieldset>`;

test("bỏ đuôi file ảnh khỏi id", () => {
  assert.equal(imageIdFromFileName("slide_1_d_image.png"), "slide_1_d_image");
  assert.equal(imageIdFromFileName("about_hero_image.jpg"), "about_hero_image");
  assert.equal(imageIdFromFileName("plain_key"), "plain_key");
});

test("dòng checkbox lấy label từ strong và info từ p", () => {
  const { items, issues } = parseRow('<tr><td><strong>Hiển thị?</strong><p style="font-size: 12px;">(bỏ tích để ẩn)</p></td><td><input type="checkbox" name="topbar_show" value="1" checked="checked"/></td></tr>');
  assert.deepEqual(issues, []);
  assert.deepEqual(items[0].schema, { type: SETTING_TYPES.checkbox, id: "topbar_show", label: "Hiển thị?", info: "(bỏ tích để ẩn)", default: true });
});

test("input file thành image_picker, giữ tên gốc để map data", () => {
  const { items } = parseRow('<tr><td><strong>Hình ảnh</strong></td><td><input type="file" name="hmb_d_image.png"/></td></tr>');
  assert.equal(items[0].schema.type, SETTING_TYPES.imagePicker);
  assert.equal(items[0].schema.id, "hmb_d_image");
  assert.equal(items[0].sourceName, "hmb_d_image.png");
  assert.equal("default" in items[0].schema, false);
});

test("màu nhận class color ở bất kỳ vị trí thuộc tính nào", () => {
  const { items } = parseRow('<tr><td><strong>Màu nền</strong></td><td><input class="color" type="text" name="topbar_bg" value="#1b2631"/></td></tr>');
  assert.deepEqual(items[0].schema, { type: SETTING_TYPES.color, id: "topbar_bg", label: "Màu nền", default: "#1b2631" });
});

test("select thường giữ đủ option và lấy option selected làm default", () => {
  const { items } = parseRow('<tr><td><strong>Kiểu</strong></td><td><select name="countdown_type"><option value="deadline">Có thời hạn</option><option value="daily" selected="selected">Lặp lại hàng ngày</option></select></td></tr>');
  assert.deepEqual(items[0].schema.options, [
    { value: "deadline", label: "Có thời hạn" },
    { value: "daily", label: "Lặp lại hàng ngày" },
  ]);
  assert.equal(items[0].schema.default, "daily");
});

test("select theo class thành picker của Haravan", () => {
  const types = ["linklist", "collection", "blog", "page"].map((className) => parseRow(`<tr><td><strong>Chọn</strong></td><td><select class="${className}" name="k_${className}"></select></td></tr>`).items[0].schema.type);
  assert.deepEqual(types, [SETTING_TYPES.linkList, SETTING_TYPES.collection, SETTING_TYPES.blog, SETTING_TYPES.page]);
});

test("input number được đánh dấu để báo cáo", () => {
  const { items } = parseRow('<tr><td><strong>Số lượng</strong></td><td><input type="number" name="limit" value="6" min="1" max="12"/></td></tr>');
  assert.equal(items[0].isNumber, true);
  assert.equal(items[0].schema.default, "6");
});

test("textarea giải mã entity trong giá trị mặc định", () => {
  const { items } = parseRow('<tr><td><strong>Nội dung</strong></td><td><textarea name="note">A &amp; B</textarea></td></tr>');
  assert.equal(items[0].schema.default, "A & B");
});

test("dòng h3 thành header, dòng chỉ có chữ thành paragraph", () => {
  assert.deepEqual(parseRow('<tr><td colspan="2"><h3>Tab 1</h3></td></tr>').items[0].schema, { type: SETTING_TYPES.header, content: "Tab 1" });
  assert.deepEqual(parseRow('<tr><td colspan="2">Cài 1 trong 2 app.</td></tr>').items[0].schema, { type: SETTING_TYPES.paragraph, content: "Cài 1 trong 2 app." });
});

test("dòng thiếu label và nhiều control đều bị báo", () => {
  const { issues } = parseRow('<tr><td><input type="text" name="a"/></td><td><input type="text" name="b"/></td></tr>');
  assert.deepEqual(issues.map((issue) => issue.code), [ISSUE_CODES.missingLabel, ISSUE_CODES.multipleControls]);
});

test("cây fieldset: legend cấp 1 là group, legend con là header, p hướng dẫn là paragraph", () => {
  const { groups, issues } = parseSettingsHtml(groupHtml(['<tr><td><strong>Hiển thị?</strong></td><td><input type="checkbox" name="topbar_show"/></td></tr>']));
  assert.deepEqual(issues, []);
  assert.deepEqual(toSchema(groups), [{
    name: "1. Đầu trang",
    settings: [
      { type: SETTING_TYPES.paragraph, content: "- Hướng dẫn tạo trang" },
      { type: SETTING_TYPES.header, content: "1. Thanh trên cùng" },
      { type: SETTING_TYPES.checkbox, id: "topbar_show", label: "Hiển thị?", default: false },
    ],
  }]);
});

test("bỏ qua control nằm trong comment HTML và báo id trùng", () => {
  const { groups, issues } = parseSettingsHtml(groupHtml([
    '<!-- <tr><td><strong>Cũ</strong></td><td><input type="text" name="legacy"/></td></tr> -->',
    '<tr><td><strong>Tiêu đề</strong></td><td><input type="text" name="title"/></td></tr>',
    '<tr><td><strong>Tiêu đề</strong></td><td><input type="text" name="title"/></td></tr>',
  ]));
  assert.deepEqual(toSchema(groups)[0].settings.filter((setting) => setting.id).map((setting) => setting.id), ["title"]);
  assert.equal(issues[0].code, ISSUE_CODES.duplicateId);
});

test("group bọc dấu sao giữ nguyên tên, group khác đánh số liên tục", () => {
  const html = [
    groupHtml(['<tr><td><strong>Sử dụng?</strong></td><td><input type="checkbox" name="shop_buying"/></td></tr>'], "**** Tính năng ****"),
    groupHtml(['<tr><td><strong>A</strong></td><td><input type="text" name="a"/></td></tr>'], "1. Thiết lập chung"),
    groupHtml(['<tr><td><strong>B</strong></td><td><input type="text" name="b"/></td></tr>'], "1. Trang chủ"),
  ].join("");
  assert.deepEqual(toSchema(parseSettingsHtml(html).groups).map((group) => group.name), ["**** Tính năng ****", "1. Thiết lập chung", "2. Trang chủ"]);
});

test("migrate data: đổi key ảnh, giữ URL CDN, bỏ tên file, giữ key mồ côi", () => {
  const { groups } = parseSettingsHtml(groupHtml([
    '<tr><td><strong>Hình 1</strong></td><td><input type="file" name="a_image.png"/></td></tr>',
    '<tr><td><strong>Hình 2</strong></td><td><input type="file" name="b_image.jpg"/></td></tr>',
    '<tr><td><strong>Hiển thị?</strong></td><td><input type="checkbox" name="show" checked="checked"/></td></tr>',
    '<tr><td><strong>Tiêu đề</strong></td><td><input type="text" name="title" value="Mặc định"/></td></tr>',
  ]));
  const result = migrateData(groups, {
    "a_image.png": "a_image.png",
    "b_image.jpg": "//file.hstatic.net/1/file/b.jpg",
    title: "Đã sửa",
    legacy_key: "x",
  });
  assert.deepEqual(result.data.current, {
    a_image: "",
    b_image: "//file.hstatic.net/1/file/b.jpg",
    show: true,
    title: "Đã sửa",
    legacy_key: "x",
  });
  assert.deepEqual(result.imagesToSeed, [{ id: "a_image", fileName: "a_image.png" }]);
  assert.deepEqual(result.orphanKeys, ["legacy_key"]);
});
