# Trang chủ — trạng thái các section (đợt 1)

| Unit | Trạng thái | Đã làm |
|---|---|---|
| home-slider | **xong U.1–U.5** | Skin A2 trong `src/critical-css/style-index.css` (cao min(78vh, 760px), lớp tối nghiêng trái, tiêu đề serif 3.2–6rem, nút bo tròn; mobile chữ ở đáy); data: 3 slide ảnh (Tết, Noel, doanh nghiệp), màu nút đỏ trầm / hover xanh thông, bỏ video ActiveWear |
| home-mix-gift | **code xong, chưa ghi tiến độ** (unit thứ 5, chờ 3 unit trước) | File mới `snippets/home-mix-gift.liquid`, `assets/mix-gift.js` (`<mix-gift>`), `assets/mix-gift.css`; group 6.5 đủ setting; `index.liquid` include sau Quà theo người nhận; đăng ký `guides/core-features.md` mục 4 |
| home-marquee, home-category, home-product-tabs, home-media-banner, home-lookbook, home-product-story, home-testimonial, home-countdown, home-images-overlay, home-featured-product, home-scroll-media-text, home-latest-stories | **chưa xong** | Mới đổi nội dung data sang quà tặng (149 key: tiêu đề, mô tả, nhãn, link danh mục / sản phẩm theo `content-prompts/`), màu nền marquee / lookbook / story / testimonial theo token; lookbook ẩn nút Thêm nhanh / tim / nhãn gói quà của thẻ. **Chưa** tinh chỉnh giao diện từng section theo mẫu A2 v4 (bố cục, tiêu đề serif + dòng nhỏ vàng, kệ 6 ô bằng nhau, thẻ thiệp cảm ơn…) |

## home-slider — U.1 Reference map
Mẫu hero A2 v4: ảnh lớn, chữ bên trái (dòng nhỏ, tiêu đề serif lớn, mô tả, 2 nút). Base `home-slider.liquid` + `heroslider` / `slider-component` / `slidecontent` (reveal) — giữ nguyên markup và hành vi (video có poster, eager slide đầu). Chỉ đổi CSS nguồn critical và data.

## home-slider — U.3–U.6
Không setting mới (dùng `slide_*` có sẵn). setting-id có sẵn. `build-critical-css --write`: 0 xung đột, inline trang chủ 7 KB, không lệch nguồn. **Chưa kiểm tra trên store** (chờ ảnh `slide_*` từ Codex + user thiết lập).
