# Unit newsletter-popup — Popup đăng ký nhận tin (banner B, form C)

## U.1 Reference map
Mẫu `design/FOX-popup-banner-mau-B-anh-doc.jpg` (ảnh dọc tràn khung, bấm mở link) và `design/FOX-popup-form-mau-C-son-mai.jpg` (nửa ảnh, nửa sơn mài xanh thông, nút vàng). Base theo hợp đồng core-features mục 1 — giữ nguyên: chỉ trang chủ, mốc `localStorage` khi hiện, hoãn khi có `dialog[open]`, form `customer` + `recaptcha-defer`, gửi `fetch` rồi màn cảm ơn, `modal-component`, nút `btn btn-secondary btn-effect--out` + `button-effect` (màu từ bộ nút 2 = vàng; CSS popup không đặt màu nút).
Đổi: nền nửa nội dung sơn mài xanh thông có chấm vàng (`--np-glass`), dòng nhỏ vàng, tiêu đề serif, ô email nền ivory bo tròn 16px; banner hẹp 460px, ảnh tỷ lệ 2:3.

## U.2 File sửa
`assets/newsletter-popup.css` (khối cuối), `snippets/newsletter-popup.liquid` (kích thước ảnh banner dọc 800×1200 / 720×1080).

## U.3
`newsletter_popup_banner` info "(800 x 1200px, ảnh dọc)", `newsletter_popup_banner_mobile` "(720 x 1080px, ảnh dọc)". `design/images/README.md` và `content-prompts/05-banner-anh-setting.md` cập nhật 2 ảnh banner (chuyển từ "chờ 05" sang "tạo").

## U.4
Không chữ mới (setting-id có sẵn).

## U.5
CSS ngoài `critical.css`; ô email 16px.

## U.6
**Chưa kiểm tra** — đo bằng `tools/content-manager/scripts/debug-newsletter-popup.mjs` ở 07 (không gửi form), cả 2 chế độ.

## U.7
Không có bài học mới.
