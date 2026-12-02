Bạn là Codex Orchestrator cho theme FOX Specialty (quà tặng đặc sản). Lượt này: **13 trang nội dung**, do agent Claude giao qua `codex exec` (không có người theo dõi từng bước).

1. Đọc ĐẦY ĐỦ, theo thứ tự:
   - D:\Haravan-Theme-Playbook\themes\fox-specialty\content-prompts\00-chung-9router.md
   - D:\Haravan-Theme-Playbook\themes\fox-specialty\content-prompts\04-trang-noi-dung.md
   - CLI quản lý nội dung Haravan ở mục 1 "Cấu hình máy" của file 00 (đọc `--help` trước, không đoán lệnh).

2. Thay đổi đã chốt sau khi viết file 04:
   - **Không nhắc Noel / Giáng sinh** ở bất kỳ trang nào (user, 02/12/2026). Nội dung xoay quanh quà tặng cao cấp, quà doanh nghiệp, Tết yêu thương, sum vầy.
   - Chữ của các khối trên trang template riêng (Quà theo mùa, Giới thiệu, Liên hệ, FAQ, Cửa hàng, Yêu thích, Soạn giỏ quà) **đã nằm trong settings của theme** — không cần viết lại. Với các trang này chỉ tạo trang (tiêu đề, handle, nội dung ngắn 1–2 đoạn nếu file 04 yêu cầu) và gán template.
   - Template theme thực tế: `gioi-thieu` → `page.about-us`; `lien-he` → `page.contact`; `cau-hoi-thuong-gap` → `page.faq` (câu hỏi FAQ lấy từ settings theme, không cần viết vào nội dung); `he-thong-cua-hang` → `page.stores`; `qua-theo-mua` → `page.fabric-lab`; `yeu-thich` → `page.wishlist`; `soan-gio-qua` → `page.soan-gio-qua`; còn lại → template mặc định `page`.

3. Store đích ĐÃ xác nhận: `fox-specialty.myharavan.com` (shop id 200001235637). Token nằm trong biến môi trường `HARAVAN_ACCESS_TOKEN` — không in, không ghi ra file.
   - Tạo 13 trang ở trạng thái **ẨN** (không published), đúng handle và template ở mục 2; trang chính sách / hướng dẫn / quà doanh nghiệp viết đủ nội dung theo file 04 mục 3 (300–600 từ, ghi chú "Nội dung mẫu…" cuối trang).
   - Trước khi tạo: đọc danh sách trang hiện có; trang trùng handle thì CẬP NHẬT, không tạo trùng.
   - Sau khi tạo: đọc lại từng trang, đối chiếu handle / template / trạng thái ẩn.

4. Lưu HTML từng trang + manifest vào D:\Theme by claude\fox-images\fox-specialty\pages\ (manifest: handle, id trên store, template, trạng thái, ghi chú demo).

5. Xong: viết REPORT.md trong thư mục trên (bảng handle → id → template → ẩn / hiện → ghi chú), in tóm tắt rồi DỪNG.
