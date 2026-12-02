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

0. THAY ĐỔI MỚI (user, 02/12/2026): **bỏ hoàn toàn Noel / Giáng sinh**. Nội dung xoay quanh quà tặng cao cấp, quà doanh nghiệp, Tết yêu thương, sum vầy; tông màu giữ nguyên. NOEL-PINE đã đổi thành **GIO-SUMVAY "Giỏ quà Sum Vầy"** (handle `gio-qua-sum-vay`), NOEL-SPICE thành **GIO-THINHVUONG "Giỏ quà Thịnh Vượng"** (P2). Ảnh đã duyệt nào có cây thông, cành thông, cam sấy + quế kiểu Noel, nến Noel, tuyết, đồ trang trí Giáng sinh → `SUPERSEDED` và tạo lại theo file 01 mới; dữ liệu sản phẩm cũ mã NOEL-* → đổi theo mã mới trong `products.json` và manifest.

6. LÀM LẠI DO TRÙNG BỐ CỤC (user phản hồi sau lượt trước: "hộp trà, hộp shan tuyết, macca, hạt điều" cùng bố cục, bối cảnh, cách trình bày):
   - Đọc mục 3, 6.2 và **6.2a (chữ ký cảnh từng sản phẩm + luật chống trùng)** mới trong file 01.
   - Với MỌI sản phẩm P1 đã có ảnh APPROVED (kể cả ảnh dùng lại từ test): so từng ảnh với chữ ký cảnh 6.2a của sản phẩm đó. Ảnh nào không đúng nền / mặt đặt / góc / đạo cụ / nơi-giờ của chữ ký → đổi trạng thái `SUPERSEDED` (giữ file, ghi lý do) và tạo lại theo 6.2a.
   - Ưu tiên làm lại theo thứ tự: TRA-SEN, TRA-SHAN, TRA-OLONG, HAT-DIEU, HAT-MACCA (cả hero lẫn cảnh), rồi các sản phẩm P1 còn lại.
   - Hero mới vẫn dùng hero cũ đã duyệt làm `--reference` **chỉ để giữ đúng bao bì** (dáng, màu, dải / nơ); ghi rõ trong prompt "keep only the packaging from the reference; new background, surface, angle and props". Các cảnh khác tham chiếu hero MỚI.
   - Ghi sổ cảnh (6 trường) cho mọi ảnh APPROVED; làm contact sheet hero theo nhóm (trà, cà phê, hạt) lưu `p1\contact-sheets\<nhom>.jpg` và tự kiểm luật chống trùng trước khi duyệt.
   - Báo cáo thêm mục "Đã thay do trùng bố cục": danh sách ảnh SUPERSEDED → ảnh mới.
