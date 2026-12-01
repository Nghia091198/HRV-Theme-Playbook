Bạn là Codex Orchestrator cho theme FOX Specialty (quà tặng đặc sản). Đây là lượt chạy ĐỢT P1 sản phẩm, do agent Claude giao trực tiếp qua `codex exec` (không có người theo dõi từng bước).

1. Đọc ĐẦY ĐỦ, theo thứ tự:
   - D:\Haravan-Theme-Playbook\themes\fox-specialty\content-prompts\00-chung-9router.md
   - D:\Haravan-Theme-Playbook\themes\fox-specialty\content-prompts\01-san-pham.md
   - Các skill và CLI ở mục 1 "Cấu hình máy" của file 00 (đọc `--help` của CLI trước, không đoán cờ).

2. Nhiệm vụ: thực hiện file 01-san-pham.md, CHỈ ĐỢT P1 (12 sản phẩm có cột Đợt = P1), đủ biến thể và ảnh theo mục 3–6.

3. Dùng lại lượt test: 3 sản phẩm TRA-SEN, BANH-PIA, HQ-ANKHANG đã có ảnh đạt ở D:\Theme by claude\fox-images\fox-specialty\test-3sp\. Đọc manifest test, xuất lại các ảnh đạt từ ẢNH NGUỒN về 1120×1400 (không phóng to) vào thư mục P1, chỉ tạo mới các cảnh còn thiếu hoặc bị loại. Ảnh `open` / `spread` hộp 9 món: tạo lại theo hướng dẫn mới nếu lề chưa đạt.

4. Bắt buộc (nhắc lại từ file 00 / 01):
   - Preflight theo file 00 mục 4.
   - Mỗi lần gọi tạo ảnh = 1 cảnh = 1 ảnh. Hero bằng cx/gpt-image-2.6-flare trước; đạt QC mới tạo cảnh khác (sunburst / flare theo bảng) kèm --reference ảnh chuẩn cùng sản phẩm / biến thể.
   - KHÔNG người, tay, mặt; bao bì không chữ, không logo.
   - Mở và xem từng ảnh để QC; không xem được thì NEEDS_VISUAL_QC. Tối đa 3 lần / cảnh.
   - Không phóng to ảnh nguồn; sản phẩm xuất 1120×1400, JPEG ≤ 500 KB.
   - Lưu ảnh, visual-spec, manifest vào D:\Theme by claude\fox-images\fox-specialty\p1\.
   - Viết đủ mô tả, tag, SEO, SKU, biến thể theo mục 4 và 7 của file 01 (lưu JSON trong thư mục p1).
   - Store đích CHƯA được xác nhận: không ghi gì lên Haravan; mọi bước Haravan ghi "BLOCKED: chờ store đích".
   - Không sửa config.toml, không in token, không tạo trùng; chạy lại thì đọc manifest và làm tiếp.

5. Xong: viết báo cáo theo mục 9 của file 00 vào D:\Theme by claude\fox-images\fox-specialty\p1\REPORT.md (từng sản phẩm: ảnh thử / đạt / loại + lý do, model, đường dẫn ảnh đạt; prompt nào trong file 01 nên sửa), in tóm tắt ra màn hình rồi DỪNG.
