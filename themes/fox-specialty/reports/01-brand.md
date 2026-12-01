# Báo cáo giai đoạn 01-brand — Thương hiệu & logo

Theme: fox-specialty · Ngày: 2026-12-01

## 1. Tài liệu đã đọc

- `guides/brand-logo-guide.md`

## 2. Các bước

| Bước | Trạng thái | Bằng chứng |
|---|---|---|
| 01.1 | skipped | Dùng lại thương hiệu FOX, không tra nhãn hiệu |
| 01.2 | skipped | Dùng lại biểu tượng FOX Activewear 5A |
| 01.3 | done | Hướng: biểu tượng cáo 5A từ FOX-Activewear-logo.zip user gửi |
| 01.4 | skipped | Không dựng biến thể |
| 01.5 | done (mở lại 1 lần) | Bộ logo ink Xanh thông `#244B3C`, accent Đỏ trầm `#8C343B`, nền kính vệt Vàng ấm `#B48A4B` |
| 01.6 | done | `brand/` đủ 8 thư mục + 2 ảnh tổng quan + zip; SVG đúng màu mới |
| 01.7 | done | `brief.md` mục Token |

Bước bỏ qua:
- 01.1, 01.2 — "đâu cần kết nối nhỉ, logo  từ file này bạn sửa lại đúng chủ đề theme đang build là được"
- 01.4 — "Bỏ 01.4, giữ bộ Charcoal + Sage"

Mở lại: 01.5–01.7 — "tập trung 3 mã này nhé, Đỏ trầm là primary, Xanh thông là secondary" (bỏ bộ Charcoal + Sage).
Chốt lại 01.5 — "chốt nhé".

## 3. File tạo / sửa / xoá

| File | Thay đổi | Deploy? |
|---|---|---|
| `brand/00-svg … 07-dang-tron`, ảnh tổng quan, zip | tạo / thay bản màu mới (user giải nén tay, agent dời lên đúng `brand/`) | Không (đưa vào theme ở giai đoạn sau) |
| `brief.md` | sửa: tên theme, tra nhãn hiệu, token 3 màu, Set quà gợi ý, bỏ chuyển mùa | Không |

## 4. Kiểm tra đã chạy

- Xem ảnh tổng quan và favicon phóng to: chấm đỏ đọc được trên nền xanh thông; hình cáo nhận ra ở 16px.
- Đọc `brand/00-svg/fox-mark.svg`, `fox-mark-white.svg`: đúng `#244B3C` / `#8C343B`.
- `playbook-progress` 01.1–01.7 (gồm reopen): OK; `playbook-check`: không vi phạm.

## 5. Chưa kiểm tra / rủi ro

- Chưa tra nhãn hiệu "FOX Specialty"; rủi ro trùng "Fox Racing" vẫn còn.
- Tai phải chuyển đỏ → trắng hơi ngả hồng trên nền sáng.
- Chữ nội dung giữ Charcoal `#34352F` là giả định, xác nhận ở 02.
- Chưa xác minh nội dung zip trong `brand/` là bản mới (chỉ xác nhận file tồn tại).

## 6. Bài học mới

Không có.

## 7. Cần user quyết định

Duyệt bộ logo và token màu (Đỏ trầm `#8C343B` primary, Xanh thông `#244B3C` secondary, Vàng ấm `#B48A4B`) để sang 02?
