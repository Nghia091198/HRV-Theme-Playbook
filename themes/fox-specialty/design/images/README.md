# Ảnh demo theo id setting — FOX Specialty

Mỗi dòng là một ô `image_picker` trong `config/settings_schema.json` → **tên file = id setting** (đuôi `.jpg`, riêng ảnh
cần nền trong suốt dùng `.png`). Ảnh để trong thư mục này; upload vào đúng ô ở bước 06.6. Kích thước / dung lượng theo
`guides/image-guide.md` mục 2 (banner lớn ≤ 1 MB, card ≤ 500 KB, thumbnail ≤ 200 KB; không WebP).

Ảnh do **Codex** tạo theo `content-prompts/05-banner-anh-setting.md` (viết ở bước 04.5).

Cột **Trạng thái**:
- **tạo** — id ổn định, vai trò đã rõ theo mẫu chốt → Codex tạo ngay.
- **chờ 05** — section sẽ dựng lại ở giai đoạn 05 (bố cục mẫu chốt khác base) nên id / kích thước có thể đổi; chỉ tạo
  khi agent cập nhật file này sau unit tương ứng.
- **upload** — file có sẵn trong `brand/`, không cần tạo.
- **bỏ trống** — tính năng không dùng trong demo (ô để trống thì theme không render).

## 1. Thương hiệu, toàn site

| Id (= tên file) | Group | Xuất | Vai trò | Trạng thái |
|---|---|---|---|---|
| `logo` | 1. Thiết lập chung | PNG ≈444×184 | logo header | upload `brand/02-lockup-ngang/fox-specialty-ngang-mau-header@2x.png` |
| `favicon` | 1. Thiết lập chung | PNG 32×32 | favicon | upload `brand/05-favicon/favicon-32.png` |
| `share_fb_home` | 1. Thiết lập chung → 1.3 | PNG 1200×630 | ảnh chia sẻ mạng xã hội | upload `brand/06-mang-xa-hoi/fox-og-share-1200x630.png` |
| `newsletter_popup_banner` | 1 → 5.1 | JPEG 800×1200 (dọc) | popup banner mẫu B (ảnh dọc tràn khung, bấm mở link) | tạo (bổ sung vào `content-prompts/05-banner-anh-setting.md` mục 3.1) |
| `newsletter_popup_banner_mobile` | 1 → 5.1 | JPEG 720×1080 (dọc) | popup banner mobile | tạo |
| `newsletter_popup_form_image` | 1 → 5.2 | JPEG 800×1000 | nửa ảnh của popup form mẫu C | tạo |
| `footer_logo` | 4. Chân trang | PNG 320×80 (@2x của 160×40) | logo trên footer nền xanh thông | upload bản đảo màu `fox-specialty-ngang-dao-mau-header@2x.png` (thu về 320×80) |
| `footer_payment_image` | 4. Chân trang | PNG ≈360×48 | logo cổng thanh toán | bỏ trống (merchant tự thêm logo cổng thật) |
| `promotion_gift` | 5. Haravan App | PNG 35×35 nền trong suốt | icon quà của app khuyến mãi | tạo |

## 2. Đầu trang — mega menu

| Id | Xuất | Vai trò | Trạng thái |
|---|---|---|---|
| `header_mega_1_category_1_image` … `_4_image` | PNG/JPEG 800×800 | 4 ô danh mục mega 1: Hộp quà Tết · Trà · Cà phê · Hạt & sấy | tạo (dùng lại ảnh nguồn `dm-*.jpg` của `content-prompts/02-danh-muc.md` nếu đã có) |
| `header_mega_2_category_1_image` … `_8_image` | JPEG 800×1000 | 8 thẻ mega 2 theo dịp / người nhận: Tết · Noel · Doanh nghiệp · Bố mẹ · Sếp & đối tác · Bạn bè · Đồng nghiệp · Dưới 500k | tạo |

## 3. Trang chủ (thứ tự `design/sections.md`)

| Id | Group | Xuất | Vai trò trong mẫu A2 v4 | Trạng thái |
|---|---|---|---|---|
| `slide_1_d_image` | 6.1 Hero | JPEG 1920×800 | hero editorial: bàn quà Tết sơn mài đỏ, vùng trái tối vừa cho tiêu đề | tạo |
| `slide_1_m_image` | 6.1 Hero | JPEG 767×600 | bản mobile, chủ thể giữa | tạo |
| `slide_2_d_image` / `_m_image` | 6.1 Hero | 1920×800 / 767×600 | slide 2: giỏ Noel | tạo |
| `slide_3_d_image` / `_m_image` | 6.1 Hero | 1920×800 / 767×600 | slide 3: quà doanh nghiệp | tạo |
| `slide_4_*`, `slide_5_*` | 6.1 Hero | — | không dùng trong demo | bỏ trống |
| `home_marquee_image_1`, `_2` | 6.2 Dải chạy | PNG 180×180 tròn | ảnh viên tròn chen trong dải chạy (lá trà, hộp sơn mài) | tạo |
| `hcs_1_image` … `hcs_6_image` | 6.3 Kệ hương vị | JPEG 800×800 | 6 ô bằng nhau: Trà · Cà phê · Hạt · Trái cây sấy · Mứt & bánh · Hộp quà | tạo (= ảnh `dm-tra`, `dm-ca-phe`, `dm-hat`, `dm-trai-cay-say`, `dm-mut-banh`, `dm-hop-qua-tet` của file 02, xuất lại 800×800) |
| `product_tabs_1_image` … `_4_image` | 6.4 Người nhận | PNG 160×160 | icon tab: Bố mẹ · Sếp & đối tác · Bạn bè · Đồng nghiệp | tạo |
| `product_tabs_5_image` | 6.4 | — | không dùng | bỏ trống |
| (Mix quà) `mix_gift_*` | 6.5 Mix quà | PNG 1040×1040 hai lớp | thân giỏ + vành trước trong suốt cho 3 vỏ quà | chờ 05 (id tạo khi dựng section; nguồn: `design/src/gio-may-lop-*.png`) |
| `hmb_d_image` | 6.6 Banner mùa lễ hội | JPEG 1920×1080 (16:9) | banner Giáng sinh: giỏ mây, thông, nến | tạo |
| `hmb_m_image` | 6.6 | JPEG 1080×1620 (2:3) | bản mobile | tạo |
| `fox_lookbook_1_image`, `_2_image` | 6.7 Mâm quà | JPEG 1200×1500 | 2 mâm quà Tết bày nhiều món (điểm chạm sản phẩm) | tạo |
| `fox_product_story_avatar` | 6.8 Câu chuyện nguồn gốc | PNG 144×144 trong suốt | avatar story | upload `brand/07-dang-tron/` bản `tron-kinh` 256 thu về 144 |
| `fox_product_story_1_poster` … `_6_poster` | 6.8 | JPEG 1080×1920 (9:16) | ảnh bìa video câu chuyện nguồn gốc: vườn trà, hồ sen, đồi cà phê, xưởng gói, bếp mứt, vườn điều | tạo |
| `countdown_d_image` | 6.10 Đếm ngược | JPEG 1920×1080 | nền đặt trước quà Tết, vùng giữa tối cho đồng hồ | tạo |
| `countdown_m_image` | 6.10 | JPEG 1080×1440 (3:4) | bản mobile | tạo |
| `iwto_1_image` … `iwto_5_image` | 6.11 Bộ sưu tập | JPEG 864×812 | 5 dịp: Tết · Noel · Tri ân doanh nghiệp · Tân gia · Sinh nhật | tạo |
| `process_1_image` … `process_4_image` | 6.13 Quy trình | JPEG 400×400 (hiển thị tròn) | 4 bước: Tuyển chọn (vườn trà) · Thử nếm (chén trà, hạt) · Đóng gói (bàn gói quà) · Trao gửi (hộp quà thắt nơ trên bàn) | tạo (thay `scroll_media_text_image` đã bỏ khi làm lại section theo A2) |

## 4. Trang danh mục, tài khoản, bài viết

| Id | Group | Xuất | Vai trò | Trạng thái |
|---|---|---|---|---|
| `collection_banner`, `collection_banner_mb` | 7 | 1920×500 / 768×300 | mẫu C dùng banner sơn mài (không ảnh) | bỏ trống |
| `col_nav_1_image` … `_5_image` | 7 | JPEG 320×320 (@2x của 160) tròn | chip danh mục con: Hộp sơn mài · Giỏ mây · Trà & bánh · Dưới 1 triệu · Doanh nghiệp | tạo |
| `customer_auth_banner_desktop` | 9 | JPEG 1920×1080 | nền đăng nhập / đăng ký (giữ bố cục base) | tạo |
| `customer_auth_banner_mobile` | 9 | JPEG 750×1000 | bản mobile | tạo |
| `article_banner_desktop`, `_mobile` | 11 | — | mẫu C dùng ảnh bìa của chính bài viết | bỏ trống |

## 5. Trang template riêng

Bố cục mẫu chốt khác base đáng kể → **chờ 05**, agent cập nhật bảng sau khi dựng unit:

| Group | Id hiện có (base) | Mẫu chốt | Ghi chú |
|---|---|---|---|
| 15 Liên hệ | (không có ảnh) | `FOX-lien-he-v2-mau-A-the-noi-son-mai.jpg` | cần thêm ảnh khối quà doanh nghiệp |
| 16 Về chúng tôi | 31 ảnh `about_*` | `FOX-gioi-thieu-v2-mau-A-day-du.jpg` | 11 section v2; ảnh vùng nguyên liệu, quy trình, 3 chất liệu, thư viện |
| 17 Quà theo mùa | 19 ảnh `fabric_*` | `FOX-qua-theo-mua-chot-ket-hop.jpg` | trang ghép 8 khối; phần lớn id `fabric_*` sẽ đổi |
| 20 Hệ thống cửa hàng | (không có ảnh) | `FOX-cua-hang-mau-C-ban-do-tran.jpg` | ảnh mặt tiền từng cửa hàng |
| 21 Soạn giỏ quà | (chưa có) | `FOX-soan-gio-qua-mau-A-ba-buoc.jpg` | ảnh giỏ 2 lớp (dùng chung Mix quà), 3 ảnh giỏ gợi ý sẵn |

## 6. Tổng

- **Tạo ngay (bước 04.5):** 57 ảnh: 1 popup form + 1 icon quà + 12 mega menu + 6 hero + 2 dải chạy + 6 kệ + 4 icon
  người nhận + 2 banner Noel + 2 mâm quà + 6 poster story + 2 đếm ngược + 5 bộ sưu tập + 1 quy trình + 5 chip danh mục +
  2 tài khoản.
- **Upload từ `brand/`:** `logo`, `favicon`, `share_fb_home`, `footer_logo`, `fox_product_story_avatar`.
- **Chờ 05:** popup banner, Mix quà, 5 trang template riêng.
