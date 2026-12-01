# 01 — Thương hiệu & logo

**Đầu vào:** `brief.md`.
**Đầu ra:** bộ logo chuẩn trong `themes/<slug>/brand/`, token màu `ink` / `accent` trong `brief.md`.
**Gate:** user duyệt bộ logo và token màu.

Quy trình chi tiết, cấu trúc bộ file, tiêu chí thiết kế: `guides/brand-logo-guide.md`.

### 01.1 Tra nhãn hiệu, ghi rủi ro vào brief

Tra Cục SHTT và WIPO Global Brand Database theo tên thương hiệu. Ghi kết quả và rủi ro vào mục "Thương hiệu" của
`brief.md`. Bằng chứng: đoạn đã ghi trong brief.

### 01.2 Dựng 5 hướng biểu tượng

5 hướng (hình học, ô / tile, vòng tròn, chi tiết đặc trưng, rút gọn tối đa), mỗi hướng một PNG cùng khung, tên
`{THEME}-logo_{n}_{ten-huong}.png` trong `brand/`. Kèm đánh giá rủi ro giống logo nổi tiếng cho từng hướng.
Bằng chứng: danh sách file.

### 01.3 User chọn hướng

Trình bày 5 hướng kèm đánh giá; user chọn 1–2 hướng. Bước duyệt: ghi nguyên văn lời user.

### 01.4 Dựng 3–5 biến thể

Biến thể của hướng đã chọn, khác nhau ở tỉ lệ, nét, cách tách khối: `{THEME}-logo-{n}{A..E}_{ten}.png`.
Kiểm tra đọc được ở 16px. Bằng chứng: danh sách file.

### 01.5 User chốt biến thể

Bước duyệt: ghi nguyên văn lời user.

### 01.6 Dựng bộ logo chuẩn 8 thư mục

Đủ 8 thư mục theo `brand-logo-guide.md` mục 3; phần favicon / `.ico` / dạng tròn sinh bằng:

```bash
python scripts/brand/derive-logo-assets.py <thư-mục-kit> --ink "<ink>" --accent "<accent>"
```

Xuất ảnh tổng quan, ảnh dạng tròn, zip. Zip bị `.gitignore` loại: giữ thêm bản giải nén các thư mục cần dùng
(`02-lockup-ngang`, `05-favicon`, `06-mang-xa-hoi`). Bằng chứng: cây thư mục `brand/` (liệt kê 8 thư mục).

Bộ logo là file nhị phân: agent không ghi thẳng vào repo được thì giao zip để user tải và giải nén vào
`themes/<slug>/brand/` (`DELIVERY.md` mục 6); agent liệt kê `brand/` để xác nhận trước khi ghi bước.

### 01.7 Chốt token màu ink / accent vào brief

Ghi `ink`, `accent` (mã hex) và màu nền / chữ đề xuất vào `brief.md` mục "Token". Các màu này là giá trị `default` của
settings màu ở giai đoạn 03–04, không tạo bảng màu thứ hai. Bằng chứng: đoạn đã ghi.
