# Unit customer-account — Tài khoản (giữ bố cục base, đổi style)

## U.1 Reference map
Quyết định user: "tai khoan: giữ như theme mẫu (fox activewear) chỉ sửa lại style theo giao diện hiện tại". Base: `customer.css` (đăng nhập / đăng ký / quên mật khẩu / kích hoạt) và `account.css` (tài khoản, địa chỉ, đơn hàng) — kính tối, chữ trắng. Giữ nguyên toàn bộ cấu trúc Liquid `customers[*]`, form, OTP, đăng nhập mạng xã hội, modal địa chỉ.
Đổi style: nền và kính chuyển từ xám xanh sang **sơn mài xanh thông** (biến `--fox-color-pine`), viền vàng mờ, lớp phủ ảnh nền tông xanh, tiêu đề serif, mục menu tài khoản đang chọn nền ivory chữ xanh thông. Nút dùng hệ nút theme (đỏ trầm / vàng) như base.

## U.2 File
`assets/customer.css` (biến màu, thẻ form, tiêu đề), `assets/account.css` (biến màu, nền trang, lớp phủ, mục đang chọn, tiêu đề).

## U.3–U.5
Không setting mới (ảnh nền đã có `customer_auth_banner_*`). Kiểm tra gộp bằng `scripts/unit-check.mjs`.

## U.6
**Chưa kiểm tra trên store** — đo ở 07 khi có tài khoản thử: đăng nhập, đăng ký, quên mật khẩu, tài khoản, địa chỉ, chi tiết đơn.

## U.7
Không bài học mới.
