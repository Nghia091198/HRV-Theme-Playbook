# Unit quick-view — Xem nhanh (mẫu A, khung vàng)

## U.1 Reference map
Mẫu `design/FOX-quickview-mau-A-khung-vang.jpg`. Base: `quick-view-component` + `modal-component` + fragment `/products/<handle>?view=quick-view` (component-library mục 20) — giữ nguyên toàn bộ hành vi (cache theo handle, lỗi + thử lại, đóng Esc / nền). Đổi giao diện: nền ivory, viền vàng + khung vàng trong cách mép 10px (box-shadow inset), tiêu đề serif, giá đỏ trầm serif, trạng thái còn / hết hàng xanh thông / đỏ trầm, nút đóng trắng.
Phần "kiểu gói + lời nhắn" của mẫu thuộc `product-form` dùng chung với trang sản phẩm → làm ở unit `product` (quick view tự có theo).

## U.2 File sửa
`assets/quick-view.css` (khối cuối file).

## U.3–U.4
Không setting / chữ mới.

## U.5
CSS ngoài `critical.css`; không custom element mới.

## U.6
**Chưa kiểm tra** — chưa có sản phẩm demo. Đo ở 07: màu chữ form sản phẩm trên nền sáng (base thiết kế cho nền tối), thumbnail, mobile.

## U.7
Không có bài học mới.
