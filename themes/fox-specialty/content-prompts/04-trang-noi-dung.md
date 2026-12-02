# FOX Specialty — Trang nội dung (Codex)

> Đọc `00-chung-9router.md` trước. File này chỉ lo **chữ** của các trang. Mẫu mọi trang đã chốt (`design/choices.md`,
> mục "Tổng hợp mẫu đã chọn"); ảnh của trang là ảnh setting, viết ở `05-banner-anh-setting.md` (bước 04.5).

## 1. Phạm vi

- **13 trang**. `batch_id`: `FOXSP-TR-V1`. Store đích chưa có → chữ (HTML) + manifest cục bộ.
- Dữ liệu liên hệ, địa chỉ, giờ mở cửa là **demo** (ghi chú `demo` trong manifest), merchant thay khi dùng thật.
- Nhiều chữ trên trang template riêng nằm trong **settings** của theme (tiêu đề, mô tả từng khối). Codex viết đủ chữ cho
  từng khối theo mục 3; agent đưa vào settings khi dựng (giai đoạn 05), phần còn lại vào nội dung trang.
- Tên template chốt ở giai đoạn dựng; tạm ghi theo base, agent sửa nếu đổi.

| # | Handle | Tên | Template (tạm) | Mẫu chốt |
|---|---|---|---|---|
| 1 | `gioi-thieu` | Về chúng tôi | `page.about-us` | `FOX-gioi-thieu-v2-mau-A-day-du.jpg` |
| 2 | `lien-he` | Liên hệ | `page.contact` | `FOX-lien-he-v2-mau-A-the-noi-son-mai.jpg` |
| 3 | `cau-hoi-thuong-gap` | Câu hỏi thường gặp | `page.faq` | `FOX-faq-mau-C-luoi-nhom.jpg` |
| 4 | `he-thong-cua-hang` | Hệ thống cửa hàng | `page.stores` | `FOX-cua-hang-mau-C-ban-do-tran.jpg` |
| 5 | `qua-theo-mua` | Quà tặng theo mùa | biến thể `page.fabric-lab` | `FOX-qua-theo-mua-chot-ket-hop.jpg` |
| 6 | `yeu-thich` | Yêu thích | `page.wishlist` | `FOX-yeu-thich-chot-A-chia-se.jpg` |
| 7 | `qua-doanh-nghiep` | Quà doanh nghiệp | `page` | trang nội dung chuẩn |
| 8 | `chinh-sach-giao-hang` | Chính sách giao hàng | `page` | trang nội dung chuẩn |
| 9 | `chinh-sach-doi-tra` | Chính sách đổi trả | `page` | trang nội dung chuẩn |
| 10 | `huong-dan-mua-hang` | Hướng dẫn mua hàng | `page` | trang nội dung chuẩn |
| 11 | `chinh-sach-bao-mat` | Chính sách bảo mật | `page` | trang nội dung chuẩn |
| 12 | `dieu-khoan-dich-vu` | Điều khoản dịch vụ | `page` | trang nội dung chuẩn |
| 13 | `soan-gio-qua` | Soạn giỏ quà | `page.soan-gio-qua` (mới) | `FOX-soan-gio-qua-mau-A-ba-buoc.jpg` |

## 2. Dữ liệu demo dùng chung

- Thương hiệu: FOX Specialty — quà đặc sản, trà, cà phê, hộp quà theo mùa.
- Hotline: `0344 107 190` (lấy từ dữ liệu mẫu của base). Email: `hotro@foxspecialty.demo` (demo).
- Giờ làm việc: 8:00–21:00, thứ Hai đến Chủ nhật; mùa Tết (từ 15/12) 7:30–22:00 (demo).
- Cam kết (đồng bộ với trang chủ / danh mục): giao nội thành 4 giờ với đơn trước 16:00; gói quà và thiệp viết tay miễn
  phí; xuất hoá đơn VAT; đổi trả trong 7 ngày với sản phẩm lỗi, hư hỏng khi nhận.
- Cửa hàng demo:

| Cửa hàng | Địa chỉ (demo) | Giờ |
|---|---|---|
| FOX Specialty Hoàn Kiếm | 18 phố Hàng Bè, Hoàn Kiếm, Hà Nội | 8:00–21:00 |
| FOX Specialty Quận 1 | 42 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh | 8:00–21:00 |
| FOX Specialty Hải Châu | 25 Bạch Đằng, Hải Châu, Đà Nẵng | 8:00–21:00 |

Ghi rõ trong manifest: địa chỉ là ví dụ, chưa xác minh tồn tại; không nhúng bản đồ toạ độ thật khi chưa có địa chỉ thật.

## 3. Nội dung từng trang (theo khối của mẫu chốt)

Viết HTML sạch (`h2`, `h3`, `p`, `ul`, `ol`), không inline style; giọng văn như `03-bai-viet.md` mục 5. Với mỗi khối,
ghi: eyebrow (≤ 4 chữ), tiêu đề (≤ 10 chữ, có thể đánh dấu 1–3 chữ in nghiêng), mô tả (≤ 2 câu), nút (nếu có).

1. **Về chúng tôi** (11 khối): hero (tiêu đề); tuyên ngôn 1 câu dài có 3 chỗ chèn ảnh nhỏ; 4 số liệu (chỉ số đúng với
   dữ liệu demo: 24 món, 3 cửa hàng, giao 4 giờ, thiệp viết tay — **không** bịa năm thành lập, số khách); dải chạy 5–6
   cụm từ; câu chuyện "Bắt đầu từ một bàn trà" (2 đoạn); 6 vùng nguyên liệu (tên vùng + món, 1 câu mỗi vùng — viết như
   câu chuyện chung, không khẳng định "chính gốc"); quy trình 4 bước (Tuyển chọn · Đóng gói · Viết thiệp · Giao tận tay,
   1 câu mỗi bước); trích dẫn 1 câu ký "FOX Specialty"; 3 chất liệu gói (Sơn mài · Giỏ mây · Kraft, 1 câu mỗi chất
   liệu); tiêu đề thư viện ảnh; 2 lời mời (Quà doanh nghiệp, Ghé cửa hàng).
2. **Liên hệ**: hero (eyebrow, tiêu đề, mô tả 1 câu); 4 thẻ (Địa chỉ, Hotline, Email, Cửa hàng: tiêu đề + giá trị + chữ
   nút); giờ làm việc 3 dòng; form: tiêu đề, mô tả, nhãn "Bạn cần hỗ trợ về", **5 chủ đề** (Tư vấn chọn quà · Quà doanh
   nghiệp · Đơn hàng · Đổi trả · Khác), gợi ý ô nội dung, chữ nút, câu cảm ơn khi gửi thành công; khối quà doanh nghiệp
   (eyebrow, tiêu đề, 1 câu, nút); 3 câu hỏi nhanh trỏ tới FAQ; tiêu đề khối bản đồ.
3. **Câu hỏi thường gặp** (mẫu C: 4 nhóm thẻ): 4 nhóm × 4 câu, mỗi câu trả lời 2–4 câu:
   - *Đặt hàng & thanh toán:* đặt qua web thế nào; các hình thức thanh toán (chung chung); sửa đơn sau khi đặt; xuất
     hoá đơn VAT.
   - *Giao hàng:* giao nội thành 4 giờ áp dụng khi nào; giao tỉnh mất bao lâu ("thường 2–4 ngày làm việc, tuỳ khu vực");
     giao tận tay kèm thiệp; giao theo ngày hẹn.
   - *Gói quà & thiệp:* có những kiểu gói nào; viết lời nhắn thế nào; Mix quà / Soạn giỏ quà là gì và tên giỏ để làm gì;
     nhiều giỏ quà trong một đơn.
   - *Bảo quản & đổi trả:* bảo quản trà, cà phê, hạt sau khi mở; đổi trả khi nào; quy trình đổi trả; quà doanh nghiệp có
     đổi trả không.
4. **Hệ thống cửa hàng**: tiêu đề trang; với mỗi cửa hàng: tên, địa chỉ, giờ, hotline, 1 câu mô tả không gian (demo);
   chữ nút "Chỉ đường", "Gọi".
5. **Quà tặng theo mùa** (trang kết hợp, 8 khối): hero (tiêu đề + 1 câu + 2 tab Tết 2027 / Quà doanh nghiệp); 2 nửa
   (Tết yêu thương · Quà doanh nghiệp cao cấp; mỗi nửa: eyebrow, tiêu đề 2 dòng, 1 câu, nút); không nhắc Noel; khối khoảnh khắc (tiêu đề + 3 chú thích ảnh); bảng so sánh Hộp An Khang
   4 / 6 / 9 món (giá demo, hợp tặng ai, trà / cà phê có trong hộp); **2 Set quà gợi ý**: *Set Tết sum vầy* (An Khang 6
   món + Trà sen + Mứt gừng) và *Set Sum vầy ấm áp* (Sum Vầy + Arabica + Mắc ca), mỗi set 2 câu + danh sách handle;
   tiêu đề lưới "Quà mùa này"; câu chuyện mùa (tiêu đề + 2 đoạn); bảo quản quà Tết (4 mẹo, mỗi mẹo tiêu đề + 1 câu).
6. **Yêu thích**: tiêu đề trang, tiêu đề / mô tả / nút khi trống, chữ nút chia sẻ và tiêu đề hộp chia sẻ, tiêu đề chế độ
   "Danh sách được chia sẻ" + 1 câu.
7. **Quà doanh nghiệp**: vì sao chọn FOX Specialty (3 ý); quy trình 4 bước (tư vấn → chọn mẫu → in thiệp / thẻ tên →
   giao theo danh sách); bảng gợi ý theo ngân sách (dưới 500.000₫ / 500.000–1.000.000₫ / trên 1.000.000₫ → handle);
   lời mời liên hệ hotline.
8–12. **Chính sách / hướng dẫn**: khung chuẩn, nội dung đúng cam kết mục 2, mỗi trang 300–600 từ; cuối trang ghi "Nội
   dung mẫu, cửa hàng cần điều chỉnh theo chính sách thực tế." **Không** viết như văn bản pháp lý đã duyệt.
13. **Soạn giỏ quà**: tiêu đề + mô tả 1 câu; chữ 3 bước (tên + 1 dòng gợi ý); chữ khi giỏ đầy / chưa đủ 3 món; nhãn ô tên
   giỏ, câu báo **tên trùng**, nhãn ô lời nhắn thiệp (≤ 200 ký tự); 3 giỏ gợi ý sẵn — *Quà bố mẹ* (Trà sen 50g, Mứt gừng,
   Hạt điều 250g, Hồng treo gió 300g; giỏ mây vừa), *Văn phòng* (Arabica 250g, Xoài sấy, Mắc ca 250g; hộp kraft),
   *Sum vầy ấm áp* (Robusta, Mứt dừa, Kẹo cu đơ; giỏ mây vừa) — mỗi giỏ 1 câu mô tả + danh sách handle; khối "Cách hoạt
   động" 4 bước, mỗi bước 1 câu.

## 4. Ảnh trang

Ảnh của các trang template riêng là **ảnh setting** (ví dụ base `page.about-us` đọc `about_hero_image`,
`about_quote_image`… qua `render-img`), viết theo id setting trong `05-banner-anh-setting.md` ở bước 04.5. **Không** tạo
ảnh ở file này.

## 5. Tiêu chí xong

- 13 trang đủ chữ theo mục 3 (mỗi khối có eyebrow / tiêu đề / mô tả / nút khi mẫu có), đúng handle, dữ liệu demo được
  đánh dấu trong manifest.
- (Khi có store) trang ở trạng thái ẩn, trang có template riêng đã gán đúng (agent kiểm bằng
  `tools/content-manager/scripts/check-live-theme-templates.mjs` ở 06.6).
