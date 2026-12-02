import { readFile, writeFile } from "node:fs/promises";

const schemaFile = "themes/fox-specialty/theme/config/settings_schema.json";
const dataFile = "themes/fox-specialty/theme/config/settings_data.json";
const schema = JSON.parse(await readFile(schemaFile, "utf8"));
const data = JSON.parse(await readFile(dataFile, "utf8"));

const insertAfter = (groupPrefix, anchorId, settings) => {
  const group = schema.find((item) => item.name.startsWith(groupPrefix));
  if (!group) throw new Error(`Không thấy group ${groupPrefix}`);
  const list = group.settings;
  for (const setting of settings) if (list.some((item) => item.id === setting.id)) return;
  const index = list.findIndex((item) => item.id === anchorId);
  if (index < 0) throw new Error(`Không thấy ${anchorId}`);
  list.splice(index, 0, ...settings);
};
const titleInfo = "(đặt chữ giữa hai dấu * để in nghiêng nhấn màu, vd: Bạn đang tặng *ai*?)";

insertAfter("6.4.", "product_tabs_title", [{ type: "text", id: "product_tabs_eyebrow", label: "Dòng nhỏ phía trên", default: "Quà theo người nhận" }]);
insertAfter("6.6.", "hmb_title", [{ type: "text", id: "hmb_eyebrow", label: "Dòng nhỏ phía trên", default: "Tết yêu thương" }]);
const hmbGroup = schema.find((item) => item.name.startsWith("6.6.")).settings;
if (!hmbGroup.some((item) => item.id === "hmb_ticks")) {
  const descIndex = hmbGroup.findIndex((item) => item.id === "hmb_desc");
  hmbGroup.splice(descIndex + 1, 0, { type: "textarea", id: "hmb_ticks", label: "Danh sách điểm nổi bật", info: "(mỗi dòng một ý, hiện dạng dấu tích)", default: "Thiệp viết tay theo lời nhắn\nGiao đúng ngày hẹn\nHộp quà dùng lại được" });
}
for (const group of schema) for (const setting of group.settings ?? []) {
  if (["product_tabs_title", "hmb_title"].includes(setting.id)) setting.info = titleInfo;
}

Object.assign(data.current, {
  product_tabs_eyebrow: "Quà theo người nhận",
  product_tabs_title: "Bạn đang tặng *ai*?",
  product_tabs_limit: "4",
  product_tabs_cta_label: "Xem tất cả quà theo người nhận",
  hmb_eyebrow: "Tết yêu thương",
  hmb_title: "Quà trao sum vầy, *trọn ân tình*",
  hmb_desc: "Giỏ mây Sum Vầy với trà, cà phê, mắc ca và hồng treo gió — gói sẵn cho cả nhà.",
  hmb_ticks: "Thiệp viết tay theo lời nhắn\nGiao đúng ngày hẹn\nHộp quà dùng lại được",
  hmb_btn_title: "Xem quà sum vầy",
});

await writeFile(schemaFile, `${JSON.stringify(schema, null, 2)}\n`);
await writeFile(dataFile, `${JSON.stringify(data, null, 2)}\n`);
console.log("ok");
