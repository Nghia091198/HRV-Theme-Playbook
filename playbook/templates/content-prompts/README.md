# Gói prompt nội dung cho Codex

Agent (Claude) **không tự tạo ảnh / sản phẩm / bài viết**. Agent viết các file prompt; user giao cho **Codex** chạy trên
máy user bằng model 9Router. Kết quả (ảnh, dữ liệu, manifest) quay lại theme ở giai đoạn 06.

## Khi nào viết file nào

| File | Viết ở bước | Vì sao lúc đó |
|---|---|---|
| `00-chung-9router.md` | 02.6 | Model, CLI, QC, manifest, an toàn store: dùng chung cho mọi file |
| `01-san-pham.md` | 02.6 | Chủ đề, màu, phong cách ảnh đã chốt từ 01; thẻ sản phẩm / trang sản phẩm đã chọn mẫu |
| `02-danh-muc.md` | 02.6 | Danh mục đi theo danh sách sản phẩm |
| `03-bai-viet.md` | 02.6 | Mẫu blog / bài viết đã chọn (tỷ lệ ảnh bìa, vùng chữ đè) |
| `04-trang-noi-dung.md` | 02.6 (chữ) | Ảnh của trang nào chỉ viết khi mẫu trang đó đã chốt; chưa chốt thì ghi "chờ mẫu" |
| `05-banner-anh-setting.md` | 04.5 | Cần id setting (04.4) và mẫu mọi trang đã chốt |

Codex chạy được ngay khi file có, **không chờ** giai đoạn code. Riêng việc tạo dữ liệu trên store cần store đích (06.1):
trước đó Codex chỉ tạo ảnh + dữ liệu cục bộ + manifest.

## Cách viết

- Mỗi file mở đầu: "Đọc `00-chung-9router.md` trước". Không lặp lại phần chung.
- Viết đủ chi tiết để Codex **không phải đoán**: danh sách mục, số lượng, kích thước, tỷ lệ, prompt từng ảnh, tiêu chí đạt.
- Prompt ảnh theo `tools/content-manager/skills/IMAGE-ART-DIRECTION.md` (bảng chỉ đạo hình ảnh cho cả lô, công thức 7 lớp,
  khối loại trừ). Chữ hiển thị trên store 100% tiếng Việt.
- Tỷ lệ / kích thước ảnh lấy từ mẫu đã chọn trong `design/choices.md`, dẫn tên file mẫu.
- **Hỏi user trước khi viết** 3 điều quyết định cả bộ ảnh: có người trong ảnh không (thời trang thường có người mẫu; quà
  tặng, đồ ăn thường chỉ có sản phẩm), số ảnh mỗi sản phẩm, tinh thần ảnh. Ghi câu trả lời vào đầu file `01`.
- Không bịa: thành phần, chứng nhận, công dụng sức khoẻ, giải thưởng, xuất xứ "độc quyền". Giá, tồn kho, đánh giá: ghi rõ
  là **demo**.
- Mọi thứ tạo trên store: **nháp / ẩn** cho tới khi agent đối chiếu ở 06.

## Template

Các file `00`–`05` trong thư mục này là khung; sao chép vào `themes/<slug>/content-prompts/` rồi điền. Ví dụ đầy đủ:
`themes/fox-specialty/content-prompts/`.
