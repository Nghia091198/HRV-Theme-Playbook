import { test } from "node:test";
import assert from "node:assert/strict";
import { SETTING_TYPES } from "../scripts/lib/settings-v2.mjs";
import { SKIP_REASONS, annotateTextSettings, findUnannotatedTextOutputs } from "../scripts/lib/text-setting-annotations.mjs";

const typeOf = new Map([
  ["hmb_title", SETTING_TYPES.text],
  ["hmb_desc", SETTING_TYPES.textarea],
  ["hmb_btn_url", SETTING_TYPES.text],
  ["hmb_show", SETTING_TYPES.checkbox],
  ["topbar_1_text", SETTING_TYPES.text],
  ["topbar_2_text", SETTING_TYPES.text],
]);

test("gắn setting-id/setting-type cho thẻ in trực tiếp settings.x kiểu text", () => {
  const { liquid, annotated } = annotateTextSettings('<h2 class="fox-hmb__title">{{ settings.hmb_title | escape }}</h2>', typeOf);
  assert.equal(liquid, '<h2 class="fox-hmb__title" setting-id="hmb_title" setting-type="text">{{ settings.hmb_title | escape }}</h2>');
  assert.equal(annotated.length, 1);
});

test("giữ textarea đúng type và khoảng trắng whitespace-control", () => {
  const { liquid } = annotateTextSettings("<p>\n  {{- settings.hmb_desc -}}\n</p>", typeOf);
  assert.equal(liquid, '<p setting-id="hmb_desc" setting-type="textarea">\n  {{- settings.hmb_desc -}}\n</p>');
});

test("biến capture động dùng setting-id dạng {{ biến }}", () => {
  const source = "{%- capture text -%}topbar_{{ i }}_text{%- endcapture -%}<a href=\"/\">{{ settings[text] }}</a>";
  const { liquid } = annotateTextSettings(source, typeOf);
  assert.match(liquid, /<a href="\/" setting-id="\{\{ text \}\}" setting-type="text">/);
});

test("không gắn khi type không phải text, thẻ đã có setting-id, hoặc thuộc tính chứa {% %}", () => {
  const source = [
    "<span>{{ settings.hmb_show }}</span>",
    '<span setting-id="x">{{ settings.hmb_title }}</span>',
    '<span class="{% if a %}b{% endif %}">{{ settings.hmb_title }}</span>',
  ].join("");
  const { liquid, skipped } = annotateTextSettings(source, typeOf);
  assert.equal(liquid, source);
  assert.deepEqual(skipped.map((item) => item.reason), [SKIP_REASONS.notTextType, SKIP_REASONS.alreadyAnnotated]);
});

test("alias assign từ settings.x hoặc settings[key] được gắn setting-id", () => {
  const source = [
    "{%- assign hero = settings.hmb_title | default: page.title -%}",
    '<h1 class="hero">{{ hero | escape }}</h1>',
    "{%- capture text_key -%}topbar_{{ i }}_text{%- endcapture -%}",
    "{%- assign label = settings[text_key] -%}",
    "<span>{{ label }}</span>",
  ].join("\n");
  const { liquid } = annotateTextSettings(source, typeOf);
  assert.match(liquid, /<h1 class="hero" setting-id="hmb_title" setting-type="text">/);
  assert.match(liquid, /<span setting-id="\{\{ text_key \}\}" setting-type="text">/);
});

test("alias bị biến đổi bằng split/remove (handle sản phẩm) thì không gắn", () => {
  const source = "{%- assign handle = settings.hmb_title | strip | split: '/products/' | last | remove: '/' -%}<a href=\"/products/{{ handle }}\">{{ handle | escape }}</a>";
  assert.equal(annotateTextSettings(source, typeOf).liquid, source);
});

test("capture key lồng trong capture nội dung vẫn được gắn setting-id", () => {
  const source = [
    "{%- capture content -%}",
    "{%- for i in (1..2) -%}",
    "{%- capture text_key -%}topbar_{{ i }}_text{%- endcapture -%}",
    '<span class="item">{{ settings[text_key] | escape }}</span>',
    "{%- endfor -%}",
    "{%- endcapture -%}",
  ].join("\n");
  assert.match(annotateTextSettings(source, typeOf).liquid, /<span class="item" setting-id="\{\{ text_key \}\}" setting-type="text">/);
});

test("alias bị gán từ hai setting khác nhau thì không gắn", () => {
  const source = "{% assign t = settings.hmb_title %}{% assign t = settings.hmb_desc %}<p>{{ t }}</p>";
  assert.equal(annotateTextSettings(source, typeOf).liquid, source);
});

test("liệt kê chỗ in text còn thiếu setting-id, bỏ qua chỗ nằm trong thuộc tính", () => {
  const source = '<a href="{{ settings.hmb_btn_url }}">Xem</a>\n<p>Mở đầu {{ settings.hmb_title }}</p>';
  assert.deepEqual(findUnannotatedTextOutputs(source, new Set(["hmb_title", "hmb_btn_url"])), [{ line: 2, key: "hmb_title" }]);
});
