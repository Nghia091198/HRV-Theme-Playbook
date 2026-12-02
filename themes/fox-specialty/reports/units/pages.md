# Các trang còn lại — báo cáo (blog → 404)

## Cách làm chung (U.1–U.4)
Giữ nguyên markup, component, JS và setting của base cho từng trang (blog, bài viết, giỏ hàng, tìm kiếm, trang nội dung, liên hệ, giới thiệu, FAQ, cửa hàng, quà theo mùa = `page.fabric-lab`, yêu thích, 404). Đổi giao diện bằng **một** stylesheet mới `assets/specialty-pages.css` (chặn hiển thị, chỉ nạp ở các template này qua `head_styles.liquid`): tiêu đề serif, banner / hero nền sơn mài xanh thông chấm vàng (blog, liên hệ, FAQ, cửa hàng, quà theo mùa), thẻ trắng viền sand bo 22px thay kính tối, chip dạng thẻ treo đỏ trầm, icon tròn xanh thông, trích dẫn bài viết khung vàng, giỏ hàng chuyển bảng màu sáng. Trang mới **Soạn giỏ quà**: `templates/page.soan-gio-qua.liquid` dùng lại nguyên section Mix quà (`home-mix-gift` + `<mix-gift>`, biến `mix_gift_page`), tiêu đề `gift_builder_title`, nội dung trang làm lời dẫn; tắt bán hàng thì báo tạm đóng.

## Quyết định user (02/12/2026)

"Quà theo mùa → Giỏ hàng → Giới thiệu → Liên hệ → Soạn giỏ quà. => chỉ đổi content, giao diện không đổi nên không cần dưng" — giữ bố cục base cho các trang dưới, chỉ thay nội dung: data `fabric_*` (Quà theo mùa: lý do chọn, so sánh Hộp An Khang 4/6/9 món, set Tết sum vầy / tri ân đối tác, bảo quản quà Tết), `about_*` (Bắt đầu từ một bàn trà, quy trình 4 bước, 3 chất liệu gói, giá trị), `contact_*` (địa chỉ / giờ / chủ đề quà tặng), `cart_page_*` (mã ưu đãi demo, gợi ý mix-qua); nhãn bảng so sánh trong `page.fabric-lab.liquid` đổi chữ (Hộp quà · Giá & thành phần · Đủ đầy · Sang trọng · Hợp tặng). Bảng dưới giữ làm ghi chú, **không** còn là việc phải làm.

## Khác mẫu chốt (user chấp nhận giữ bố cục base)

| Trang | Mẫu chốt | Khác còn lại |
|---|---|---|
| Blog | C (chip lọc + lưới) | chưa có hàng chip chủ đề trên lưới |
| Bài viết | C + sidebar phải | sidebar (mục lục dính, quà trong bài, bài mới, chủ đề) dùng sidebar base; chưa có khối "quà trong bài" |
| Giỏ hàng | C (tổng sơn mài) | đã nhóm theo giỏ quà (dùng chung `cart-content`); **chưa** có nút "Xoá giỏ", sửa lời nhắn thiệp từng giỏ, khối tổng nền sơn mài |
| Tìm kiếm | A (ô lớn) | giữ bố cục base |
| Liên hệ | v2 A (thẻ nổi sơn mài) | giữ bố cục base 4 thẻ + form; chưa có khối quà doanh nghiệp, 3 câu hỏi nhanh |
| Giới thiệu | v2 A (11 khối) | giữ khối của base `page.about-us`; chưa có 6 vùng nguyên liệu, 3 chất liệu gói |
| FAQ | C (lưới 4 nhóm) | base đã có lưới chủ đề + nhóm — gần mẫu |
| Cửa hàng | C (bản đồ tràn) | giữ bố cục base (danh sách + bản đồ) |
| Quà theo mùa | trang ghép A+B+C | vẫn là cấu trúc `page.fabric-lab` (thẻ công nghệ, bảng so sánh, chăm sóc) — **cần dựng lại** thành 8 khối của mẫu |
| Yêu thích | A + chia sẻ | base đã có chia sẻ / danh sách được chia sẻ — gần mẫu |
| 404 | C (sơn mài) | giữ `page-404` của base, chỉ đổi font / màu chung |
| Soạn giỏ quà | A (ba bước) | dùng lại Mix quà; chưa có thanh 3 bước, 3 giỏ gợi ý sẵn |

## U.5
`scripts/unit-check.mjs`: settings, liquid (kết quả lần chạy commit).

## U.6
**Chưa kiểm tra trên store** — chưa có nội dung; đo ở 07.

## U.7
Không bài học mới.
