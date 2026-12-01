# Trang chủ — báo cáo các section (05, nhóm 5.1)

Mẫu chốt: `design/FOX-trang-chu-mau-A2-chot-v4.jpg`, section theo `design/sections.md`.

## Chung cho cả nhóm (U.1, U.4, U.5, U.6, U.7)

- **U.1**: mọi section giữ markup, component và hành vi của base (`home-*.liquid`, slider / tabs / lookbook / story / scroll-viewport). Đổi giao diện bằng: CSS nguồn critical (`style-index.css`, hero), CSS trong snippet (`home-category.liquid`), file mới **`assets/home-specialty.css`** (không chặn hiển thị, nạp ở `templates/index.liquid`: tiêu đề serif, tab đỏ trầm, bo góc thẻ, thẻ thiệp), và nội dung data quà tặng (149 key).
- **U.4**: setting-id có sẵn ở các section base; Mix quà gắn tay đủ.
- **U.5**: `settings-validate` sạch; `check-liquid-blocks` 147 file; `build-critical-css --write` 0 xung đột; `mix-gift.js` kiểm cú pháp hợp lệ; ô nhập Mix quà 16px.
- **U.6**: **chưa kiểm tra trên store** — store chưa có sản phẩm, danh mục, ảnh setting (user thiết lập sau). Đo ở 07 bằng ảnh chụp 3 khổ + so với mẫu A2.
- **U.7**: không bài học mới.

## Từng section

| Unit | Thay đổi | Ghi chú cần đo / còn khác mẫu |
|---|---|---|
| home-slider | hero cao min(78vh, 760px), lớp tối trái, tiêu đề serif lớn, nút bo tròn; 3 slide ảnh | — |
| home-marquee | nền đỏ trầm, chữ ivory, chữ serif; 3 cam kết quà tặng | ảnh tròn `home_marquee_image_*` từ Codex |
| home-category | **6 ô bằng nhau** (6 cột / 3 / 2), ô vuông nền sand, tên serif | — |
| home-product-tabs | "Bạn đang tặng ai?", 4 tab người nhận → danh mục `qua-tang-*`; tab đang chọn đỏ trầm | ảnh icon tab từ Codex |
| home-mix-gift | section mới (xem `guides/core-features.md` mục 4) | cần danh mục `mix-qua`, 2 ảnh giỏ, vỏ quà |
| home-media-banner | nội dung Noel, tiêu đề serif | giữ hiệu ứng thu khung của base |
| home-lookbook | "Mâm quà Tết đủ đầy", điểm chạm theo handle sản phẩm mới, ẩn Thêm nhanh / tim / nhãn trên thẻ | — |
| home-product-story | "Câu chuyện nguồn gốc", nền sand | video câu chuyện merchant tự upload |
| home-testimonial | "Thiệp cảm ơn từ khách hàng", sao vàng, thẻ bo kiểu thiệp | nội dung đánh giá thật do merchant nhập |
| home-countdown | "Giảm 15% đơn đặt trước 20/12" | ngày đếm ngược merchant đặt |
| home-images-overlay | "Quà cho từng dịp": Tết · Noel · Doanh nghiệp · Tân gia · Sinh nhật | — |
| home-featured-product | Hộp quà An Khang | — |
| home-scroll-media-text | "Mỗi món quà đi qua bốn đôi tay" | — |
| home-latest-stories | blog `cam-nang`, "Cẩm nang quà tặng" | cần bài viết |

Khác mẫu còn lại (chấp nhận ở 05, rà ở 07): khoảng cách / cỡ chữ từng section theo base; các section chưa có dòng nhỏ (eyebrow) vàng như mẫu vì base không có ô này.
