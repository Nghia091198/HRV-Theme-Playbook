# 02 — Hướng thiết kế

**Đầu vào:** `brief.md`, bộ logo, token màu.
**Đầu ra:** mẫu trong `themes/<slug>/design/`, `design/choices.md` (mẫu đã chọn), `design/sections.md` (danh sách section).
**Gate:** user duyệt bộ mẫu đã chọn và danh sách section.

### 02.1 Lập danh sách trang / khối cần mẫu

Theo thứ tự dựng ở `05-build.md` mục 05.1 (toàn site → trang chủ → danh mục → sản phẩm → …). Đối chiếu với `base-theme/`:
khối nào base đã có thì mẫu là **biến thể giao diện** của khối đó, khối mới hoàn toàn ghi rõ "mới". Ghi danh sách vào
`design/choices.md`. Bằng chứng: `design/choices.md`.

### 02.2 Dựng 3 mẫu A / B / C cho mỗi trang / khối

Ảnh JPG, tên `{THEME}-{trang}-mau-{A|B|C}-{ten}.jpg` (vd `FOX-minicart-mau-A-gon-chot-don.jpg`), lưu `design/`. Theo
phong cách brief và token màu; ảnh minh hoạ trong mẫu tuân `guides/image-guide.md`. Nguồn mẫu là HTML + CSS trong
`design/src/` (`<body data-out="design/<tên>.jpg">`), render bằng `node scripts/render-html.mjs --name=<slug> --write`
(`DELIVERY.md` mục 6). Có thể duyệt theo đợt (trình bày
một nhóm trang, user chọn, rồi nhóm tiếp) nhưng phải đủ danh sách 02.1 trước khi sang 02.4. Bằng chứng: danh sách file.

### 02.3 Dựng bộ mẫu bắt buộc: popup, sales pop

Theo `guides/core-features.md` mục 1–2, dựng theo phong cách theme mới:

- Popup đăng ký nhận tin: **3 mẫu Banner + 3 mẫu Form** (`{THEME}-popup-banner-mau-…`, `{THEME}-popup-form-mau-…`);
- Thông báo đơn hàng gần đây: **3 mẫu góc trái dưới** (`{THEME}-sales-pop-mau-…`), không nhãn "Đã xác thực".

Bằng chứng: danh sách file.

### 02.4 User chọn mẫu cho từng trang / khối

Ghi lựa chọn vào `design/choices.md` (trang / khối → mẫu → ghi chú chỉnh sửa của user). Bước duyệt: ghi nguyên văn lời
user (có thể gộp nhiều đợt, trích đủ).

### 02.5 Chốt danh sách section trang chủ / landing (design/sections.md)

Mỗi section một dòng, đúng thứ tự trên trang:

```text
| # | Section | Snippet (base hoặc mới) | Group settings dự kiến |
| 1 | Slider banner | home-slider.liquid (base) | 6.1. Trang chủ - Slider banner |
```

Danh sách này là nguồn cho group `6.x` (giai đoạn 04) và unit trang chủ (giai đoạn 05). Bằng chứng: `design/sections.md`.
