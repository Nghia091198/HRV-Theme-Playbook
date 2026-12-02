# Unit collection — Trang danh mục (mẫu C + thanh lọc ngang A)

## U.1 Reference map
Mẫu `design/FOX-danh-muc-chot-C-loc-A.jpg`. Base `templates/collection.liquid` + `collection-header`, `collection-navigate`, `collection-filter`, `collection-sortby`, `collection-results` và JS lọc / phân trang (`data-collection-root`, `data-filter*`) — giữ nguyên toàn bộ markup lọc và hành vi (query Haravan filter, đẩy tham số lọc lên URL, phân trang).
Đổi: banner nền sơn mài xanh thông (chấm vàng), tiêu đề serif; desktop ≥ 1100px bộ lọc từ cột trái thành **thanh ngang dạng viên**, mỗi nhóm là `<details>` mở thành bảng thả xuống (nhóm đóng sẵn); điện thoại giữ offcanvas của base; lưới dùng thẻ sản phẩm unit `product-card`.

## U.2 File sửa
`templates/collection.liquid` (nạp `collection-specialty.css` chặn hiển thị — file nhỏ, chứa banner trên màn hình đầu; `filter_groups_collapsed = true`), `assets/collection-specialty.css` (mới).

## U.3 Settings
Không thêm setting. Data: bật lọc; Còn hàng; Loại quà (Product type); Ngân sách (< 500k, 500k–1tr, 1–2tr, > 2tr); Dịp tặng `fil1:` (Tết · Doanh nghiệp · Sum vầy · Quanh năm); Người nhận `fil2:` (Bố mẹ · Sếp & đối tác · Bạn bè · Đồng nghiệp); tắt lọc hãng, màu, size. `content-prompts/01-san-pham.md` mục 7.3 thêm tag `fil1:` / `fil2:` và Product type để dữ liệu khớp bộ lọc. `settings-validate` sạch.

## U.4
setting-id có sẵn ở tiêu đề nhóm lọc.

## U.5
`settings-validate` sạch; `check-liquid-blocks` 147 file; không element / JS mới.

## U.6
**Chưa kiểm tra trên store** — chưa có sản phẩm / danh mục. Đo ở 07: thanh lọc ngang (mở / đóng nhóm, nhiều nhóm mở cùng lúc — `<details>` không tự đóng khi mở nhóm khác), lọc thật theo tag, mobile offcanvas, banner có / không ảnh danh mục.

## U.7
Không có bài học mới.
