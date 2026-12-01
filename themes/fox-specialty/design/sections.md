# Danh sách section trang chủ — FOX Specialty (02.5)

Nguồn: mẫu chốt `design/FOX-trang-chu-mau-A2-chot-v4.jpg` (+ Mix quà `design/FOX-mix-qua-mau-A-chot-v3.jpg`). Thứ tự đúng như
trên trang. Header / footer thuộc toàn site (group 2, 3), không nằm trong danh sách này.

| # | Section | Snippet (base hoặc mới) | Group settings dự kiến |
|---|---|---|---|
| 1 | Hero editorial (ảnh lớn, tiêu đề serif, 2 CTA, nhãn "Giao nội thành 4 giờ") | `home-slider.liquid` (base, đổi giao diện) | 6.1. Trang chủ - Slider banner |
| 2 | Dải chạy cam kết | `home-marquee.liquid` (base) | 6.2. Trang chủ - Dải chạy |
| 3 | Kệ quà "Chọn theo hương vị" — 6 ô bằng nhau | `home-category.liquid` (base, đổi giao diện) | 6.3. Trang chủ - Kệ quà theo hương vị |
| 4 | Quà theo người nhận (tab) | `home-product-tabs.liquid` (base) | 6.4. Trang chủ - Quà theo người nhận |
| 5 | **Mix quà** — giỏ ảnh thật, sản phẩm bay vào giỏ, đặt tên giỏ | `home-mix-gift.liquid` (**mới**, dùng chung lõi với trang Soạn giỏ quà) | 6.5. Trang chủ - Mix quà |
| 6 | Banner mùa lễ hội (Giáng sinh) | `home-media-banner.liquid` (base) | 6.6. Trang chủ - Banner mùa lễ hội |
| 7 | Mua theo mâm quà (điểm chạm sản phẩm) | `home-lookbook.liquid` (base) | 6.7. Trang chủ - Mâm quà |
| 8 | Câu chuyện nguồn gốc | `home-product-story.liquid` (base) | 6.8. Trang chủ - Câu chuyện nguồn gốc |
| 9 | Thiệp cảm ơn (khách hàng nói) | `home-testimonial-product.liquid` (base, đổi giao diện) | 6.9. Trang chủ - Thiệp cảm ơn |
| 10 | Đếm ngược đặt trước quà Tết | `home-countdown.liquid` (base) | 6.10. Trang chủ - Đếm ngược |
| 11 | Bộ sưu tập "Quà cho từng dịp" | `home-images-overlay.liquid` (base) | 6.11. Trang chủ - Bộ sưu tập |
| 12 | Bên trong hộp quà (sản phẩm nổi bật: Hộp An Khang) | `home-featured-product.liquid` (base) | 6.12. Trang chủ - Hộp quà nổi bật |
| 13 | Cách chúng tôi làm (quy trình, cuộn ảnh / chữ) | `home-scroll-media-text.liquid` (base) | 6.13. Trang chủ - Quy trình |
| 14 | Cẩm nang (bài viết mới) | `home-latest-stories.liquid` (base) | 6.14. Trang chủ - Cẩm nang |

Bỏ so với base: `home-image-compare.liquid` (user chốt bỏ).

Ghi chú cho giai đoạn 04 / 05:
- Mix quà (6.5) là tính năng mới: đăng ký vào `guides/core-features.md`; lõi JS dùng chung với trang `page.soan-gio-qua`.
- Ảnh setting của từng section đặt tên theo id và vào `content-prompts/05-banner-anh-setting.md` (bước 04.5).
