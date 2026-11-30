import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REFERENCE_KINDS,
  assignToSource,
  auditReferences,
  captureToPattern,
  findReferences,
  legacyImageFileNames,
} from "../scripts/lib/liquid-settings-refs.mjs";

test("capture có placeholder thành regex, không có thì là literal", () => {
  assert.equal(captureToPattern("topbar_{{ i }}_title").test("topbar_2_title"), true);
  assert.equal(captureToPattern("topbar_title"), null);
});

test("assign ghép append/prepend thành regex", () => {
  assert.equal(assignToSource("'faq_' | append: i | append: '_show'").pattern.test("faq_3_show"), true);
  assert.deepEqual(assignToSource("'faq_' | append: '1'"), { literal: "faq_1" });
  assert.equal(assignToSource("count | plus: 1"), null);
});

test("bỏ qua settings của JS (e.settings.x) và hậu tố whitespace control", () => {
  const references = findReferences("<script>e.settings.disabled</script>{{ settings.footer_logo_show-}}");
  assert.deepEqual(references.map((reference) => reference.key), ["footer_logo_show"]);
});

test("capture viết liền {%-capture show-%} vẫn nhận đúng tên biến", () => {
  const references = findReferences("{%-capture show-%}useContent_topbar_{{i}}{%-endcapture-%}{% if settings[show] %}{% endif %}");
  const dynamic = references.find((reference) => reference.kind === REFERENCE_KINDS.dynamicPattern);
  assert.equal(dynamic.variable, "show");
  assert.equal(dynamic.pattern.test("useContent_topbar_1"), true);
});

test("phát hiện tên file ảnh literal và capture ảnh có đuôi", () => {
  const references = findReferences("{% include 'render-img' with src: 'hmb_d_image.png' %}\n{% capture k %}hcs_{{ i }}_image.png{% endcapture %}");
  const images = references.filter((reference) => reference.kind === REFERENCE_KINDS.imageFileLiteral);
  assert.equal(images[0].fileName, "hmb_d_image.png");
  assert.equal(images[1].capture, "k");
  assert.equal(images[1].line, 2);
});

test("audit: map ảnh cũ sang id mới, phân loại key mồ côi và key schema không dùng", () => {
  const references = findReferences("{{ settings.title }}{{ settings.legacy_used }}{{ settings.missing }}{% include 'render-img' with src: 'hero_image.jpg' %}");
  const result = auditReferences([{ file: "snippets/a.liquid", references }], {
    schemaIds: new Set(["title", "hero_image", "unused_key"]),
    imageFileNames: legacyImageFileNames(new Set(["hero_image"])),
    dataKeys: new Set(["title", "hero_image", "unused_key", "legacy_used", "legacy_dead"]),
  });
  assert.deepEqual(result.imageCallSites, [{ file: "snippets/a.liquid", line: 1, fileName: "hero_image.jpg", imageId: "hero_image" }]);
  assert.deepEqual(result.unknownStaticKeys.map((item) => item.key), ["missing"]);
  assert.deepEqual(result.schemaKeysUnused, ["unused_key"]);
  assert.deepEqual(result.orphanDataKeysUsed, ["legacy_used"]);
  assert.deepEqual(result.orphanDataKeysUnused, ["legacy_dead"]);
});
