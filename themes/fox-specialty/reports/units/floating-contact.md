# Unit floating-contact — Nút liên hệ nổi (mẫu A)

## U.1 Reference map

Mẫu: `design/FOX-lien-he-noi-mau-A-bang-kenh.jpg` (`design/src/dot1-toan-site.html`, khối `fc`).

| Chiều | Mẫu A | Base (`snippets/floating-contact.liquid`, `assets/floating-contact.css`) | Quyết định |
|---|---|---|---|
| Structure | nút tròn đỏ góc phải dưới (vòng sáng quanh nút); bấm mở bảng 340px: đầu bảng nền sơn mài xanh (tiêu đề serif + phụ đề), danh sách kênh theo hàng (icon tròn màu, tên, mô tả), đường kẻ giữa các hàng; nút × đúng vị trí nút mở | 3 kiểu: dock icon dọc (máy tính), gom nhóm (nút + dock), FAB viên thuốc + bảng lưới (điện thoại, hoặc máy tính khi > 6 kênh) dùng `modal-component` | thêm kiểu thứ 4 **`panel`** dùng lại nguyên FAB + `modal-component` + bảng của base (không JS mới): FAB thành nút tròn, bảng lưới thành danh sách hàng; áp cả máy tính và điện thoại |
| Visual | nền ivory, đầu bảng xanh thông, nút đỏ trầm | kính tối | token theme; màu kênh giữ nhận diện (Zalo, Messenger…), hotline đỏ trầm, email xanh thông, chỉ đường vàng |
| Behavior | mở / đóng | `modal-component`: Esc, bấm nền, khoá focus, trả focus | giữ nguyên |
| Motion | — | bảng phóng từ góc, mục xuất hiện lần lượt | giữ nguyên; giảm chuyển động như base |

## U.2 File sửa

| File | Thay đổi |
|---|---|
| `snippets/floating-contact.liquid` | kiểu `panel` (class `is-panel`, FAB tròn có `aria-label`); `float_btt_mobile` đọc trực tiếp (`unless`) thay so `== false` |
| `assets/floating-contact.css` | khối `.fox-float.is-panel` cuối file (không chặn hiển thị) |

## U.3 Settings

`float_contact_group`: thêm lựa chọn **"Bảng kênh (nút tròn mở bảng)"** (`panel`, mặc định), sửa `info`; mặc định `float_contact_title` "Cần tư vấn chọn quà?", `float_contact_subtitle` "Chọn kênh thuận tiện nhất cho bạn" (schema + data). Link các kênh dùng chung nhóm *1. Thiết lập chung → 4. Mạng xã hội* như core-features. `settings-validate` sạch.

## U.4 setting-id

`float_contact_title`, `float_contact_subtitle` có sẵn trên bảng; `float_mobile_label` chỉ dùng ở kiểu cũ.

## U.5 Kiểm tra tự động

`settings-validate` sạch; `check-liquid-blocks` 146 file; không custom element / JS mới; CSS ngoài `critical.css`.

## U.6 Kiểm tra trên trình duyệt

**Chưa kiểm tra** — store chưa thiết lập link kênh (user thiết lập sau). Đo ở 07: mở / đóng bảng (chuột, Esc, bấm nền), focus, vị trí với nút lên đầu trang và thanh mua nhanh mobile, ẩn khi có hộp thoại khác.

## U.7 Bài học

Không có bài học mới.
