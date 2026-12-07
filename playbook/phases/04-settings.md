# 04 — Khung settings v2

**Đầu vào:** theme nền sau giai đoạn 03, `design/sections.md`.
**Đầu ra:** `config/settings_schema.json` + `config/settings_data.json` đúng khung, chưa cần đủ setting của từng section mới
(thêm ở unit giai đoạn 05).
**Gate:** user duyệt khung settings trên editor Haravan.

Toàn bộ quy ước: `guides/settings-v2-guide.md`. Không chỉnh `config/settings.html` (nếu có, giữ như bản base).

### 04.1 Dựng thứ tự group cố định và group trang nhiều section

- Thứ tự group theo `settings-v2-guide.md` mục 2.1.
- Trang chủ (và landing nếu có): mỗi dòng trong `design/sections.md` là một group `6.<n>. Trang chủ - <Section>`, đúng
  thứ tự trên trang. Section base giữ group sẵn có (đổi tên / số nếu cần), section mới tạo group khung (header
  `Cài đặt chung` + công tắc `Hiển thị?`).
- Group trang template riêng theo danh sách trang trong brief.

Bằng chứng: danh sách tên group sau khi sửa.

### 04.2 Cụm Thiết lập chung và công tắc bán hàng đúng core-features

Đối chiếu `guides/core-features.md` mục 0 và 0.1: 6 khối của "1. Thiết lập chung", group `**** Tính năng mua hàng &
Giá sản phẩm ****` với `shop_buying`, `shop_price_show` `"default": true` và `true` trong data. Bằng chứng: các key đã
kiểm tra.

### 04.3 settings-validate sạch

```bash
node scripts/settings-validate.mjs --theme=themes/<slug>/theme --write
node scripts/settings-validate.mjs --theme=themes/<slug>/theme
```

Lần chạy thứ hai phải sạch hoàn toàn (header đánh số đúng cấp, không key thiếu / mồ côi). Bằng chứng: kết quả lần hai.

### 04.4 Danh sách ảnh demo đặt tên theo id setting

`design/images/README.md`: mỗi `image_picker` cần ảnh demo → tên file (`<id>.jpg`), kích thước, định dạng theo
`image-guide.md`. Ảnh tạo / chọn ở giai đoạn 05 (theo unit) hoặc 06; upload ở 06.6. Bằng chứng: đường dẫn README.

### 04.5 Gói prompt ảnh setting / banner cho Codex (content-prompts/05-banner-anh-setting.md)

Lúc này mẫu mọi trang đã chốt (02) và id ảnh đã có (04.4), nên viết **một file** cho Codex tạo toàn bộ ảnh setting, từ
template `playbook/templates/content-prompts/05-banner-anh-setting.md`. Mỗi ảnh một mục: id setting = tên file, vai trò
trong mẫu (dẫn tên file mẫu), kích thước Desktop / Mobile, vùng an toàn cho chữ và CTA (lấy từ mẫu), model, prompt,
tham chiếu (ảnh sản phẩm đã duyệt từ `01-san-pham.md` nếu cảnh cần đúng sản phẩm), giới hạn dung lượng. Ảnh nhiều lớp
(PNG trong suốt, ví dụ giỏ quà tách vành trước) ghi rõ cách tách. Codex trả ảnh vào `design/images/` đúng tên id;
agent kiểm tra kích thước, dung lượng, định dạng (`image-guide.md` mục 7) trước khi dùng. Bằng chứng: đường dẫn file +
commit.

Ảnh Codex trả về và ảnh có sẵn (`brand/`, cột trạng thái trong `design/images/README.md` ghi upload kèm đường dẫn trong backtick) được gom cho user up
bằng `node scripts/setting-images-pack.mjs --name=<slug> --write` → `themes/<slug>/upload-settings/<NN-group>/<id>.<đuôi>`
+ `DANH-SACH-UP.md` (ô, file, kích thước, KB, đã up / chưa up / thiếu file). Chạy lại mỗi khi thêm ảnh; ảnh sản phẩm /
bài viết không thuộc thư mục này.
