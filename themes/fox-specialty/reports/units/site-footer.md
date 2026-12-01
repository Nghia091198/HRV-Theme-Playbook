# Unit site-footer — Footer (mẫu A2)

## U.1 Reference map

Mẫu: footer `f2` trong `design/FOX-trang-chu-mau-A2-chot-v4.jpg` (`design/src/trang-chu-a2-chot-v4.html`).

| Chiều | Mẫu A2 | Base (`snippets/footer.liquid`, `assets/footer.css`) | Quyết định |
|---|---|---|---|
| Structure | hàng trên: lời chào 2 dòng (serif, dòng 2 vàng nghiêng) + thẻ nhận tin dạng **nhãn quà** (lỗ xỏ dây, xoay −2°); lưới 4 cột: thương hiệu (logo, mô tả, hotline lớn, mạng xã hội) · Mua sắm · Hỗ trợ · Ghé cửa hàng (địa chỉ, giờ, link); hàng dưới: bản quyền + phương thức thanh toán | brand + nhận tin + social · liên lạc · 2 menu · bản quyền + ảnh thanh toán | giữ hợp đồng `fox-footer-menu` + `<details>` (component-library mục 21), form `customer` + `recaptcha-defer`; dựng lại bố cục theo A2 |
| Visual | nền sơn mài xanh thông có chấm vàng, chữ ivory, vàng `#E0BF86` cho điểm nhấn, đường kẻ vàng mờ | nền `theme_color`, trắng | nền `theme_color` + gradient đậm nhạt + lớp chấm (`.fox-footer__pattern`); nút nhận tin dùng hệ nút theme `btn btn-secondary` (bộ màu nút 2 = vàng) thay nút tự đặt màu của base |
| Behavior | — | `footer.js`: menu accordion mobile, mở sẵn desktop | giữ nguyên |
| Motion | không | mở menu mobile | giữ; thẻ nhận tin xoay tĩnh (không animation) |
| Responsive | — | 1 cột mobile | mobile 1 cột, menu accordion, ô email + nút xếp dọc; ≥ 768px 2 cột; ≥ 1100px 4 cột + hàng trên 2 cột |

## U.2 File sửa

| File | Thay đổi |
|---|---|
| `snippets/footer.liquid` | dựng lại theo A2; menu chỉ render khi bật và có mục; cột "Ghé cửa hàng" chỉ render khi có nội dung; hàng dưới theo `footer_bottom_show` (base không dùng key này); hotline tách khỏi cột liên lạc sang cột thương hiệu; logo chỉ in ảnh khi có ảnh |
| `assets/footer.css` | viết lại cho A2 (không chặn hiển thị, nạp qua `head_styles` như base) |

## U.3 Settings

Group `4. Chân trang` sắp lại theo khối của mẫu: Cài đặt chung · 1. Lời chào thương hiệu (`footer_statement`, `footer_statement_em` — mới) · 2. Đăng ký nhận tin (`footer_newsletter_eyebrow` mới; `footer_newsletter_description` đổi nhãn "Ghi chú dưới ô email") · 3. Cột thương hiệu (`footer_brand_desc`, `footer_hotline_label` mới; `footer_contact_phone` đổi nhãn "Số hotline") · 4. Cột menu 1 · 5. Cột menu 2 · 6. Ghé cửa hàng (`footer_contact_link_title`, `footer_contact_link_url` mới; `footer_contact_extra` nhãn "Giờ mở cửa / thông tin thêm") · 7. Bản quyền và thanh toán. Key cũ giữ nguyên. Mặc định và data đổi sang nội dung quà tặng (địa chỉ, email demo theo `content-prompts/04-trang-noi-dung.md`). `settings-validate --write`: thêm 7 key, không lỗi.

Ảnh: `footer_logo` (bản logo sáng màu, 320×80) đã có trong `design/images/README.md`.

## U.4 setting-id

Gắn tay: `footer_statement`, `footer_statement_em`, `footer_newsletter_eyebrow`, `footer_newsletter_title`, `footer_newsletter_button_label`, `footer_newsletter_description`, `footer_brand_desc`, `footer_hotline_label`, `footer_contact_phone`, `footer_about_title`, `footer_help_title`, `footer_contact_title`, `footer_contact_address`, `footer_contact_extra`, `footer_contact_email`, `footer_contact_link_title`, `footer_copyright`; ảnh qua `render-img` tự gắn.

## U.5 Kiểm tra tự động

- `settings-validate`: sạch. `check-liquid-blocks`: 146 file cân thẻ.
- `audit-form-controls`: ô email footer 16px (không còn trong danh sách cỡ chữ nhỏ); các mục còn lại thuộc unit khác.
- Không custom element mới (`fox-footer-menu` có `display: block` trong `footer.css`).
- `footer.css` không nằm trong `critical.css` → không cần build lại.

## U.6 Kiểm tra trên trình duyệt

**Chưa kiểm tra** — theo chỉ đạo user dựng đủ toàn site trước, thiết lập nội dung sau; footer cần menu `footer_*` và cài đặt trên store. Đo ở giai đoạn 07: 3 khổ màn hình, thẻ nhận tin xoay không tràn, menu accordion mobile, gửi form (chặn POST), editor.

## U.7 Bài học

Không có bài học mới.
