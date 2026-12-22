## Quy tắc thiết kế (rút từ phản hồi thật của user ở các theme trước)

1. **Đủ dày**: trang giới thiệu ≥ 7 section, liên hệ dạng landing ≥ 4 khối, trang chủ ≥ 10. Trang mỏng từng bị chê
   "đơn giản, quá ít section" (2 theme liên tiếp).
2. **Đủ khối bắt buộc** của trang (đề bài liệt kê); mỗi section một `data-section="<loại>"`, **không lặp loại**
   (từng có 2 section blog trên một trang chủ).
3. **Tiêu đề section cùng một kiểu**: cùng font, cỡ chênh ≤ 25% (trừ tiêu đề hero), cùng cách căn; "Xem tất cả" đặt
   cùng một vị trí ở mọi khối cùng họ.
4. **Item cùng hàng bằng nhau** (rộng ±2px, cao ±6px): tên sản phẩm cố định số dòng, giá / nút ghim đáy thẻ.
5. **Chỉ dùng màu trong bộ token** của brief (sắc nhạt / đậm của token và màu trung tính được phép) và **đúng font brief**.
6. **Render sạch**: không tràn ngang, không ảnh hỏng, không chữ bị cắt.
7. **Đủ trạng thái** đề bài yêu cầu, đánh dấu `data-state="<tên>"` trên phần tử minh hoạ.
8. **Nút một hệ thống**: tối đa 4 kiểu nút có nền trong một trang (chính / phụ / viền / nhỏ).
9. **Không có giá 0đ** (giá 0 hiển thị "Liên hệ").
10. Ảnh: không có ảnh thật thì dùng khối màu / gradient theo token, không ảnh minh hoạ hoạt hình kiểu AI "chibi".
