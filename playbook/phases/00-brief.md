# 00 — Nhận yêu cầu (brief)

**Đầu vào:** lời yêu cầu của user.
**Đầu ra:** `themes/<slug>/brief.md`.
**Gate:** user duyệt brief.

### 00.1 Hỏi đủ thông tin brief

Hỏi bằng câu hỏi lựa chọn (tối đa 3 câu một lượt), chỉ hỏi phần user chưa nói:

| Mục | Ghi chú |
|---|---|
| **Loại theme** | `standard` (mặc định) hoặc `onepage`: trang chủ là trọng tâm với tính năng / hiệu ứng đặc trưng, không landing page riêng, trang liên hệ dạng landing, vẫn đủ trang cơ bản (`guides/onepage-guide.md`) |
| Tên thương hiệu / tên theme | Theo mẫu kho theme Haravan: `Tên - Ngành` (vd "Fox Activewear - Thời trang thể thao") |
| Ngành hàng, sản phẩm chính | |
| Khách hàng mục tiêu | |
| Phong cách giao diện | vd kính tối, tối giản, editorial |
| Màu gợi ý | nếu chưa có, chốt ở giai đoạn 01 |
| Store Haravan đích | dùng ở giai đoạn 06 (token user tự nhập) |
| Theme / trang tham khảo | link hoặc ảnh |
| Trang template riêng cần có | vd liên hệ, về chúng tôi, FAQ, cửa hàng, yêu thích, hướng dẫn size, trang chủ đề |

Bằng chứng: tóm tắt câu trả lời (hoặc đường dẫn ghi chú).

### 00.2 Ghi brief.md theo template

Sao chép `playbook/templates/brief.md` thành `themes/<slug>/brief.md`, điền đủ; mục nào là **giả định** (user chưa nói)
thì ghi rõ "Giả định". Theme onepage: điền thêm mục "Onepage" của template. Bằng chứng: `themes/<slug>/brief.md`.
