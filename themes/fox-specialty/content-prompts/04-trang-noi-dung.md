# FOX Specialty — Trang nội dung (Codex)

> Đọc `00-chung-9router.md` trước. Phần **chữ** làm được ngay. Phần **ảnh** chỉ làm cho trang đã chốt mẫu; mẫu các
> trang riêng (đợt 5 của `design/choices.md`) **chưa chốt**, nên mọi ảnh ở đây đang **chờ mẫu** — agent sẽ cập nhật file
> này khi user chọn mẫu.

## 1. Phạm vi

- **13 trang**. `batch_id`: `FOXSP-TR-V1`. Store đích chưa có → chữ (HTML) + manifest cục bộ.
- Dữ liệu liên hệ, địa chỉ, giờ mở cửa là **demo** (ghi chú `demo` trong manifest), merchant thay khi dùng thật.
- Trang dùng template riêng: tên template (`page.<view>`) chốt ở giai đoạn dựng; tạm ghi theo base, agent sửa nếu đổi.

| # | Handle | Tên | Template (tạm) | Ảnh |
|---|---|---|---|---|
| 1 | `gioi-thieu` | Về chúng tôi | `page.about-us` | chờ mẫu |
| 2 | `lien-he` | Liên hệ | `page.contact` | chờ mẫu |
| 3 | `cau-hoi-thuong-gap` | Câu hỏi thường gặp | `page.faq` | không cần |
| 4 | `he-thong-cua-hang` | Hệ thống cửa hàng | `page.stores` | chờ mẫu |
| 5 | `qua-theo-mua` | Quà tặng theo mùa | biến thể `page.fabric-lab` | chờ mẫu |
| 6 | `yeu-thich` | Yêu thích | `page.wishlist` | không cần |
| 7 | `qua-doanh-nghiep` | Quà doanh nghiệp | `page` | chờ mẫu |
| 8 | `chinh-sach-giao-hang` | Chính sách giao hàng | `page` | không cần |
| 9 | `chinh-sach-doi-tra` | Chính sách đổi trả | `page` | không cần |
| 10 | `huong-dan-mua-hang` | Hướng dẫn mua hàng | `page` | không cần |
| 11 | `chinh-sach-bao-mat` | Chính sách bảo mật | `page` | không cần |
| 12 | `dieu-khoan-dich-vu` | Điều khoản dịch vụ | `page` | không cần |
| 13 | `soan-gio-qua` | Soạn giỏ quà | `page.soan-gio-qua` (mới) | chờ mẫu; ảnh giỏ 2 lớp ở file 05 |

## 2. Dữ liệu demo dùng chung

- Thương hiệu: FOX Specialty — quà đặc sản, trà, cà phê, hộp quà theo mùa.
- Hotline: `0344 107 190` (lấy từ dữ liệu mẫu của base). Email: `hotro@foxspecialty.demo` (demo).
- Giờ làm việc: 8:00–21:00, thứ Hai đến Chủ nhật.
- Cam kết (đồng bộ với trang chủ / danh mục): giao nội thành 4 giờ với đơn trước 16:00; gói quà và thiệp viết tay miễn
  phí; xuất hoá đơn VAT; đổi trả trong 7 ngày với sản phẩm lỗi, hư hỏng khi nhận.
- Cửa hàng demo (trang 4, trang 2):

| Cửa hàng | Địa chỉ (demo) | Giờ |
|---|---|---|
| FOX Specialty Hoàn Kiếm | 18 phố Hàng Bè, Hoàn Kiếm, Hà Nội | 8:00–21:00 |
| FOX Specialty Quận 1 | 42 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh | 8:00–21:00 |
| FOX Specialty Hải Châu | 25 Bạch Đằng, Hải Châu, Đà Nẵng | 8:00–21:00 |

Ghi rõ trong manifest: địa chỉ là ví dụ, chưa xác minh tồn tại; không ghi số nhà kèm "chính hãng", không nhúng bản đồ
toạ độ thật khi chưa có địa chỉ thật.

## 3. Nội dung từng trang

Viết HTML sạch (`h2`, `h3`, `p`, `ul`, `ol`), không inline style; giọng văn như `03-bai-viet.md` mục 5.

1. **Về chúng tôi** — mở đầu (2 đoạn: FOX Specialty là ai, vì sao chọn quà đặc sản); "Chúng tôi chọn món như thế nào"
   (nếm thử từng lô, ưu tiên vùng trồng quen thuộc, đóng gói tay — **không** ghi số liệu nhà vườn / năm thành lập);
   "Gói quà là một phần của món quà" (sơn mài, mây, kraft, thiệp viết tay); 3 giá trị (Chân thật · Chỉn chu · Ấm áp),
   mỗi giá trị 2 câu; lời mời ghé cửa hàng / đặt quà doanh nghiệp.
2. **Liên hệ** — đoạn mở 1 câu; khối thông tin (hotline, email, giờ, 3 cửa hàng); ghi chú "đặt quà số lượng lớn, vui
   lòng để lại số lượng và ngày cần giao trong lời nhắn". Form liên hệ do theme dựng, không viết vào nội dung.
3. **Câu hỏi thường gặp** — 4 nhóm × 4 câu, mỗi câu trả lời 2–4 câu, theo cấu trúc `h3` nhóm → `h4` câu hỏi → `p`
   (agent đổi sang cấu trúc theme cần khi dựng):
   - *Đặt hàng & thanh toán:* đặt qua web thế nào; các hình thức thanh toán (chung chung, không liệt kê cổng cụ thể);
     sửa đơn sau khi đặt; xuất hoá đơn VAT.
   - *Giao hàng:* giao nội thành 4 giờ áp dụng khi nào; giao tỉnh mất bao lâu (viết "thường 2–4 ngày làm việc, tuỳ khu
     vực"); giao tận tay người nhận kèm thiệp; giao theo ngày hẹn.
   - *Gói quà & thiệp:* có những kiểu gói nào; viết lời nhắn thế nào; Mix quà là gì và đặt tên giỏ quà để làm gì; nhiều
     giỏ quà trong một đơn.
   - *Bảo quản & đổi trả:* bảo quản trà, cà phê, hạt sau khi mở; đổi trả khi nào; quy trình đổi trả; quà doanh nghiệp có
     đổi trả không.
4. **Hệ thống cửa hàng** — đoạn mở; mỗi cửa hàng: tên, địa chỉ, giờ, hotline, 1 câu mô tả không gian (demo).
5. **Quà tặng theo mùa** — trang dựng từ biến thể `page.fabric-lab`. Chữ cho các khối dự kiến (agent khớp lại khi mẫu
   đợt 5 chốt): hero (tiêu đề + 1 câu); 3 giá trị của quà theo mùa; **bảng so sánh set quà** (Hộp An Khang 4 / 6 / 9 món:
   số món, giá demo, hợp tặng ai); **2 Set quà gợi ý**: *Set Tết sum vầy* (An Khang 6 món + Trà sen + Mứt gừng) và *Set
   Noel ấm áp* (Noel Pine + Arabica + Mắc ca), mỗi set 2 câu mô tả + danh sách handle; hướng dẫn bảo quản quà mùa Tết;
   câu chuyện mùa (2 đoạn).
6. **Yêu thích** — không cần nội dung (theme dựng); chỉ tạo trang và gán template.
7. **Quà doanh nghiệp** — vì sao chọn FOX Specialty cho quà doanh nghiệp (3 ý); quy trình 4 bước (tư vấn → chọn mẫu →
   in thiệp / thẻ tên → giao theo danh sách); bảng gợi ý theo ngân sách (dưới 500.000₫ / 500.000–1.000.000₫ / trên
   1.000.000₫ → handle gợi ý); lời mời liên hệ hotline.
8–12. **Chính sách / hướng dẫn** — khung chuẩn, nội dung đúng các cam kết mục 2, mỗi trang 300–600 từ; cuối trang ghi
   "Nội dung mẫu, cửa hàng cần điều chỉnh theo chính sách thực tế." **Không** viết như văn bản pháp lý đã duyệt.

## 4. Ảnh (chờ mẫu đợt 5)

Khi mẫu các trang 1, 2, 4, 5, 7 được chốt, agent bổ sung mục này: mỗi ảnh tên file, vị trí trong mẫu, tỷ lệ, kích thước,
model, prompt (theo bảng chỉ đạo của `01-san-pham.md`). Trước đó **Codex không tạo ảnh cho trang**.

## 5. Tiêu chí xong

- 12 trang đủ chữ theo mục 3, đúng handle, dữ liệu demo được đánh dấu trong manifest.
- (Khi có store) trang ở trạng thái ẩn, trang có template riêng đã gán đúng (agent kiểm bằng
  `tools/content-manager/scripts/check-live-theme-templates.mjs` ở 06.6).
