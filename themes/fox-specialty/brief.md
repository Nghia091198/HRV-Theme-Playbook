# Brief — FOX Specialty

> Mục nào là giả định (user chưa nói) ghi rõ **Giả định**.
> Nguồn: tài liệu "FOX SPECIALTY – CREATIVE & DESIGN DIRECTION" user gửi + câu trả lời 00.1.

## Thương hiệu

| Mục | Nội dung |
|---|---|
| Tên theme | FOX Specialty - Quà tặng cao cấp |
| Slug | fox-specialty |
| Thương hiệu phát hành | FOX Theme Studio |
| Ngành hàng / sản phẩm chính | Đặc sản, thực phẩm cao cấp, trà, cà phê, hộp quà, lifestyle; hạt, trái cây sấy, đồ đóng gói cao cấp |
| Khách hàng mục tiêu | Thị trường Việt Nam; thương hiệu đặc sản và quà tặng cao cấp, người mua quà biếu theo mùa và quanh năm |
| Định vị | Modern Vietnamese Specialty · Premium Gifting · Seasonal Lifestyle — cao cấp nhưng gần gũi, không phải template tạp hoá |
| Phong cách giao diện | Glassify (DNA của FOX Activewear) × Natural Premium × Editorial Commerce × Seasonal Elegance: kính mờ tinh tế có chủ đích (không biến mọi thẻ thành kính), nền ấm, nhiều khoảng trắng, ảnh editorial lớn, bo góc mềm, animation nhẹ, ít gradient / bóng |
| Theme / trang tham khảo | FOX Activewear v2.000 (`base-theme/`) — giữ visual DNA, diễn giải lại cho ngành thực phẩm & quà tặng |
| Tra nhãn hiệu (01.1) | **Không tra** (user cho bỏ 01.1, dùng lại thương hiệu FOX). Rủi ro: chưa tra "FOX Specialty"; rủi ro trùng "Fox Racing" đã biết từ FOX Activewear vẫn còn |

## Token (chốt ở 01.7)

Bộ màu đã chốt ở 01.7 ("tập trung 3 mã này nhé, Đỏ trầm là primary, Xanh thông là secondary" → "chốt nhé"). Các
dòng còn lại là định hướng, chốt chi tiết ở giai đoạn 02.

| Token | Giá trị |
|---|---|
| accent (primary) | Đỏ trầm `#8C343B` (**đã chốt**) |
| ink (secondary) | Xanh thông `#244B3C` (**đã chốt**) — phần đậm của logo, nền kính tối |
| Highlight | Vàng ấm `#B48A4B` (**đã chốt**) — điểm nhấn nhỏ, vệt sáng nền kính; không dùng trong hình cáo |
| Nền | Warm Ivory `#F7F4EC`; bề mặt phụ Soft Sand `#DED8CA` |
| Chữ | Charcoal `#34352F` (**Giả định**: giữ cho dễ đọc; user chưa phản đối, xác nhận ở 02) |
| Màu phụ (nguồn cũ) | Soft Sand `#DED8CA` cho bề mặt phụ; Sage / Burgundy / Soft Gold cũ **không** dùng |
| Font nội dung / tiêu đề | Nội dung: **Be Vietnam Pro**; tiêu đề: **Playfair Display** (user chốt ở 02.1; thêm vào danh sách font của core) |
| Bo góc, nền đặc trưng | Bo góc mềm; nền Warm Ivory; bề mặt kính mờ nhẹ ở header, overlay hero, một số thẻ |
| Tỉ lệ màu | ~55% Ivory / trung tính · ~12% Đỏ trầm (primary) · ~25% Xanh thông / bề mặt phụ · ~8% Vàng ấm |

### Nguồn màu tham khảo

User xác nhận: các bảng màu trong Creative Direction là **nguồn để chọn một màu chủ đạo** rồi phối các màu liên quan
thành một bộ màu duy nhất. **Không** làm tính năng chuyển bộ màu theo mùa. Kết quả: user chọn Đỏ trầm, Xanh thông, Vàng
ấm (bảng Token ở trên).

| Nhóm | Màu |
|---|---|
| Everyday | Ivory `#F7F4EC`, Sand `#DED8CA`, Sage `#71816A`, Charcoal `#34352F`, Burgundy `#7C3038`, Gold `#C49A55` |
| Giáng sinh | Pine Green `#244B3B`, Deep Red `#8C343B`, Champagne Gold `#C6A46A` |
| Tết | Burgundy `#873C3D`, Warm Gold `#B58A4B` |

Không phủ đỏ-vàng / đỏ-xanh toàn giao diện, không trang trí kiểu hoạt hình; không khí mùa đến từ ảnh và banner.

## Phạm vi

| Mục | Nội dung |
|---|---|
| Store Haravan đích | Chưa có — xác định ở giai đoạn 06 (token user tự nhập) |
| Trang template riêng | Liên hệ, Về chúng tôi, FAQ, Hệ thống cửa hàng, Trang quà tặng theo mùa (Tết / Noel) |
| Tính năng base **không** dùng | Hướng dẫn size (user xác nhận bỏ) |
| Tính năng base đổi mục đích | "Bộ đồ gợi ý" → **"Set quà gợi ý"** (gợi ý các món đi cùng thành một set quà, giữ "Cả bộ / Thêm cả bộ") |
| Tính năng mới cần dựng | Không có khối mới hoàn toàn: FAQ dùng `page.faq` của base; trang Quà tặng theo mùa + Set quà gợi ý đổi mục đích `page.fabric-lab` (xem `design/choices.md`) |

## Ghi chú thêm

- Ảnh là yếu tố quan trọng nhất: ảnh thương mại thật, không lộ vẻ AI, không chỉ ảnh sản phẩm nền trắng; có bối cảnh
  lifestyle, ánh sáng tự nhiên ấm, góc chụp đa dạng, màu nhất quán.
- Ảnh Everyday: đặc sản Việt, trà / cà phê, hạt và trái cây sấy, gốm, mặt gỗ. Noel: giỏ quà xanh thông / đỏ đô, ruy băng
  kem, cành thông. Tết: giỏ quà Tết, hoa mai, chi tiết đỏ-vàng theo lối đương đại.
- Theme dùng được quanh năm, không chỉ dịp lễ.
- Tránh: font script trang trí, chữ quá mảnh, chữ khó đọc dấu tiếng Việt, quá nhiều gradient / bóng / trang trí.
- Bố cục: header sạch có kính nhẹ; hero ảnh lớn + tiêu đề serif + CTA rõ; thẻ sản phẩm ảnh lớn, viền tối giản; lưới
  danh mục cân đối, tỉ lệ ảnh nhất quán; section editorial bất đối xứng; khu bộ sưu tập quà tặng.
- User nhắc "một số cấu trúc" nhưng chưa gửi danh sách trang / section cụ thể; nếu có sẽ bổ sung trước giai đoạn 02.
