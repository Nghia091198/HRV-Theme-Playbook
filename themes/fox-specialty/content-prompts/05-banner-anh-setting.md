# FOX Specialty — Ảnh setting / banner (Codex)

> Đọc `00-chung-9router.md` trước. Bảng chỉ đạo hình ảnh (`BRAND WORLD`) và **hệ bao bì** dùng lại **nguyên văn** từ
> `01-san-pham.md` mục 2. Danh sách id gốc: `design/images/README.md` (bước 04.4). File này chỉ gồm các ảnh trạng thái
> **tạo**; ảnh **chờ 05** sẽ được agent bổ sung sau khi dựng section tương ứng.

## 1. Quy tắc chung

- **Không có người, không tay** trong mọi ảnh (như `01-san-pham.md`). Không chữ, không logo, không nhãn có chữ.
- Tên file = **id setting**, lưu thẳng vào `D:\Haravan-Theme-Playbook\themes\fox-specialty\design\images\` (ảnh thô,
  các lần thử, manifest để ở `D:\Theme by claude\fox-images\fox-specialty\setting\`).
- Desktop và mobile là **hai lần tạo riêng** với bố cục riêng (không cắt từ bản desktop).
- Kích thước trong bảng là **kích thước đích**. Lượt test sản phẩm cho thấy 9Router trả ảnh nhỏ hơn yêu cầu (4:5 chỉ
  ~1122×1402). Trước khi tạo, chạy **một lần thử cho mỗi tỷ lệ** (2.4:1, 16:9, 9:16, 1:1, 4:5, 2:3, 3:4, 1.06:1) và ghi
  kích thước nguồn; tỷ lệ nào nguồn nhỏ hơn đích thì **không phóng to**, ghi `BLOCKED` theo file 00 mục 6 và báo agent.
- **Vùng an toàn**: chỗ theme đặt chữ / nút phải "yên" (mặt phẳng, bóng mềm, không vật thể quan trọng). Ghi rõ ở từng ảnh.
- Dung lượng: banner ≥ 1600px ≤ 1 MB; ảnh card ≤ 500 KB; ảnh ≤ 400px ≤ 200 KB. JPEG 82–86 (giảm từng 2, không dưới 76).
  PNG chỉ khi ghi rõ.
- **Thứ tự chạy:** ảnh **không có sản phẩm** (mục 3.5, 3.8, 3.11 phần phong cảnh) chạy được ngay; ảnh **có sản phẩm**
  cần ảnh hero `APPROVED` của sản phẩm đó từ `01-san-pham.md` làm `--reference` → chạy sau đợt P1 sản phẩm.
- Prompt ghép 7 lớp như `01-san-pham.md` mục 6.1, **thay lớp 1** bằng khung của từng ảnh dưới đây, và **lớp 6** thêm câu
  vùng an toàn. Khối loại trừ dùng nguyên văn mục 6.1 (đã có `people, hands…`).

## 2. Kiểm tra riêng cho ảnh setting

Ngoài QC chung (file 00 mục 5): đè thử một khối chữ trắng / tối (tuỳ ảnh) lên vùng an toàn; cắt thử theo tỷ lệ hiển thị
ghi ở cột "Hiển thị"; ảnh tròn thì cắt tròn ở kích thước nhỏ nhất. Không đạt → làm lại (tối đa 3 lần).

## 3. Danh sách ảnh và prompt

### 3.1 Popup đăng ký nhận tin

| Id | Xuất | Model | Tham chiếu | Cảnh | Vùng an toàn |
|---|---|---|---|---|---|
| `newsletter_popup_form_image` | JPEG 800×1000 | sunburst | HQ-ANKHANG ảnh 1 | (T) hộp sơn mài đỏ mở hé trên mâm sơn mài, cành đào, thiệp trắng tựa hộp, ánh sáng cửa sổ trái | không cần (ảnh nằm nửa trái popup) |
| `newsletter_popup_banner` | JPEG 800×1200 | sunburst | GIO-SUMVAY ảnh 1 | (C) giỏ quà Sum Vầy dọc khung trên khay sơn mài, hoa khô, đèn vàng ấm; ảnh dọc tràn khung | không chữ (merchant tự làm banner có chữ nếu cần) |
| `newsletter_popup_banner_mobile` | JPEG 720×1080 | sunburst | như trên | cùng cảnh, khung gần hơn | — |

### 3.2 Icon quà app khuyến mãi (không dùng model)

| Id | Xuất | Cách làm |
|---|---|---|
| `promotion_gift` | PNG 35×35 nền trong suốt | Theo `guides/icon-guide.md` (không tự vẽ SVG): lấy icon quà từ thư viện **lib-icons** (bộ `outline`, tìm `redeem` / `card-giftcard`), tô màu `#8C343B`, rasterize bằng `sharp` ra 35×35 và 70×70 để kiểm. Ghi set + slug vào manifest. Không gọi được lib-icons thì `BLOCKED` và báo agent. |

### 3.3 Mega menu

Khung chung lớp 1: `Square 1:1 photo` (mega 1) hoặc `Vertical 4:5 photo` (mega 2), `one group of objects centred with
12% margin, plain surface around it`.

| Id | Xuất | Model | Tham chiếu | Cảnh |
|---|---|---|---|---|
| `header_mega_1_category_1_image` | JPEG 800×800 | sunburst | HQ-ANKHANG ảnh 1 | hộp sơn mài đỏ đóng, cành đào, trên travertine |
| `header_mega_1_category_2_image` | JPEG 800×800 | sunburst | TRA-SEN ảnh 1 | lon trà mở, lá trà trên muỗng tre, chén gốm |
| `header_mega_1_category_3_image` | JPEG 800×800 | sunburst | CF-ARABICA ảnh 1 | túi cà phê xanh thông, phin trên tách, hạt rải |
| `header_mega_1_category_4_image` | JPEG 800×800 | sunburst | HAT-DIEU ảnh 1 | đĩa gốm điều và mắc ca, hồng treo gió cạnh |
| `header_mega_2_category_1_image` | JPEG 800×1000 | sunburst | HQ-ANKHANG ảnh 1 | (T) mâm quà Tết, cành mai vàng |
| `header_mega_2_category_2_image` | JPEG 800×1000 | sunburst | GIO-SUMVAY ảnh 1 | (C) giỏ quà Sum Vầy, khay sơn mài, hoa khô |
| `header_mega_2_category_3_image` | JPEG 800×1000 | sunburst | HQ-PHUCLOC ảnh 1 | (O) chồng hộp quà trên bàn walnut |
| `header_mega_2_category_4_image` | JPEG 800×1000 | sunburst | TRA-SEN ảnh 1 | (H) bàn trà gia đình, ấm đất, trà vừa rót |
| `header_mega_2_category_5_image` | JPEG 800×1000 | sunburst | TRA-SHAN ảnh 1 | (O) lon trà thắt dây đỏ, sổ da, bút máy đóng nắp |
| `header_mega_2_category_6_image` | JPEG 800×1000 | sunburst | BANH-PIA ảnh 1 | hộp bánh tròn mở, 2 tách trà, khăn linen |
| `header_mega_2_category_7_image` | JPEG 800×1000 | sunburst | CF-ROBUSTA ảnh 1 | túi cà phê thắt tag kraft trên bàn làm việc |
| `header_mega_2_category_8_image` | JPEG 800×1000 | sunburst | MUT-GUNG ảnh 1 | hộp mứt nhỏ thắt dây đỏ, thiệp trắng |

### 3.4 Hero trang chủ (6.1) — mẫu `design/FOX-trang-chu-mau-A2-chot-v4.jpg`

Desktop lớp 1: `Wide 2.4:1 editorial banner photo`; lớp 6 thêm: `main subject between 50% and 90% of the frame width,
the left 45% calm and dark-to-mid tone (shadowed lacquer or teak surface) for a white headline and two buttons`.
Mobile lớp 1: `Landscape 1.28:1 photo`; lớp 6: `subject in the centre-right, the bottom 40% calm for a headline`.

| Id | Xuất | Model | Tham chiếu | Cảnh |
|---|---|---|---|---|
| `slide_1_d_image` | JPEG 1920×800 | sunburst | HQ-ANKHANG ảnh 1 + TRA-SEN ảnh 1 | (T) bàn quà Tết sơn mài đỏ: hộp An Khang mở hé, lon trà sen, đĩa mứt gừng, cành đào hồng, ánh sáng chiều xiên |
| `slide_1_m_image` | JPEG 767×600 | sunburst | như trên | cùng cảnh, khung gần hơn |
| `slide_2_d_image` | JPEG 1920×800 | sunburst | GIO-SUMVAY ảnh 1 | (C) giỏ quà Sum Vầy trên bàn gia đình, hoa khô, đèn vàng ấm buổi tối |
| `slide_2_m_image` | JPEG 767×600 | sunburst | như trên | cùng cảnh |
| `slide_3_d_image` | JPEG 1920×800 | sunburst | HQ-TRIAN ảnh 1 + HQ-PHUCLOC ảnh 1 | (O) dãy hộp kraft ruy băng xanh và một hộp sơn mài xanh trên bàn walnut dài, sáng chiều |
| `slide_3_m_image` | JPEG 767×600 | sunburst | như trên | cùng cảnh |

### 3.5 Dải chạy (6.2) — không cần sản phẩm

| Id | Xuất | Model | Cảnh |
|---|---|---|---|
| `home_marquee_image_1` | PNG 180×180 (cắt tròn sau khi tạo, ngoài vòng trong suốt) | flare | macro lá trà sen xoắn với nhị sen vàng |
| `home_marquee_image_2` | PNG 180×180 tròn | flare | macro mép hộp sơn mài đỏ với đường viền vàng |

Tạo 1024×1024 rồi cắt tròn, thu về 180×180 (đường kính chiếm 100% khung).

### 3.6 Kệ quà theo hương vị (6.3) — 6 ô bằng nhau

Dùng lại 6 ảnh nguồn của `02-danh-muc.md` (`dm-tra`, `dm-ca-phe`, `dm-hat`, `dm-trai-cay-say`, `dm-mut-banh`,
`dm-hop-qua-tet`), **xuất lại** 800×800 JPEG ≤ 300 KB, đặt tên `hcs_1_image` … `hcs_6_image` theo đúng thứ tự đó. Chưa
có ảnh nguồn thì tạo theo bảng mục 3 của file 02.

### 3.7 Quà theo người nhận (6.4)

Ảnh nhỏ cạnh nhãn tab. Lớp 1: `Square 1:1 photo, a single small still-life centred, soft plain background`.

| Id | Xuất | Model | Tham chiếu | Cảnh |
|---|---|---|---|---|
| `product_tabs_1_image` | JPEG 320×320 | sunburst | TRA-SEN ảnh 1 | (Bố mẹ) lon trà sen + 2 chén gốm |
| `product_tabs_2_image` | JPEG 320×320 | sunburst | HQ-PHUCLOC ảnh 1 | (Sếp & đối tác) hộp sơn mài xanh đóng, dây vàng |
| `product_tabs_3_image` | JPEG 320×320 | sunburst | SAY-XOAI ảnh 1 | (Bạn bè) túi xoài sấy kraft, vài lát xoài |
| `product_tabs_4_image` | JPEG 320×320 | sunburst | CF-ROBUSTA ảnh 1 | (Đồng nghiệp) túi cà phê + cốc giấy |

Info trong schema ghi 160×160: xuất 320×320 (@2x) cho màn hình mật độ cao, ≤ 60 KB.

### 3.8 Banner mùa lễ hội (6.6)

| Id | Xuất | Model | Tham chiếu | Cảnh | Vùng an toàn |
|---|---|---|---|---|---|
| `hmb_d_image` | JPEG 1920×1080 | sunburst | GIO-SUMVAY ảnh 1 | (C) bàn sum vầy gia đình buổi tối: giỏ Sum Vầy trên tủ teak, khay sơn mài, bình hoa khô, đèn vàng nhoè nền | nửa trái |
| `hmb_m_image` | JPEG 1080×1620 | sunburst | như trên | cùng cảnh dọc, giỏ ở nửa dưới | nửa trên |

### 3.9 Mâm quà (6.7) — ảnh có điểm chạm sản phẩm

Các món phải **tách rời, nhìn rõ từng món** để theme đặt điểm chạm (pin) lên từng món.

| Id | Xuất | Model | Tham chiếu | Cảnh |
|---|---|---|---|---|
| `fox_lookbook_1_image` | JPEG 1200×1500 | sunburst | HQ-ANKHANG, TRA-SEN, MUT-GUNG, HAT-DIEU (ảnh 1) | (T) top-down 45°: mâm sơn mài đỏ tròn, hộp An Khang, lon trà sen, hộp mứt gừng, hũ điều đặt cách nhau, cành đào |
| `fox_lookbook_2_image` | JPEG 1200×1500 | sunburst | GIO-SUMVAY, CF-ARABICA, HAT-MACCA (ảnh 1) | (C) bàn sum vầy: giỏ Sum Vầy, túi Arabica, hũ mắc ca tách rời, khay sơn mài, hoa khô |

### 3.10 Câu chuyện nguồn gốc (6.8) — poster video 9:16, không cần sản phẩm

Lớp 1: `Vertical 9:16 documentary-style photo, no people`. Vùng an toàn: **dải dưới 30%** cho tên sản phẩm của story.

| Id | Xuất | Model | Cảnh |
|---|---|---|---|
| `fox_product_story_1_poster` | JPEG 1080×1920 | sunburst | đồi chè núi cao trong sương sớm, cây chè cổ thụ |
| `fox_product_story_2_poster` | JPEG 1080×1920 | sunburst | hồ sen buổi sáng, lá sen lớn, đèn mờ xa |
| `fox_product_story_3_poster` | JPEG 1080×1920 | sunburst | đồi cà phê cao nguyên, cành trĩu quả đỏ |
| `fox_product_story_4_poster` | JPEG 1080×1920 | sunburst | bàn gói quà trong xưởng: giấy kraft, cuộn ruy băng đỏ, hộp sơn mài chờ gói |
| `fox_product_story_5_poster` | JPEG 1080×1920 | sunburst | bếp làm mứt: chảo đồng gừng lát, xẻng gỗ gác ngang |
| `fox_product_story_6_poster` | JPEG 1080×1920 | sunburst | vườn điều, chùm quả điều chín trên cành |

### 3.11 Đếm ngược (6.10)

| Id | Xuất | Model | Tham chiếu | Cảnh | Vùng an toàn |
|---|---|---|---|---|---|
| `countdown_d_image` | JPEG 1920×1080 | sunburst | HQ-ANKHANG ảnh 1 | (T) cận mép bàn sơn mài đỏ với 2 hộp quà ở rìa phải, cánh đào rơi, tối dần vào giữa | giữa + trái tối vừa (đồng hồ, chữ trắng) |
| `countdown_m_image` | JPEG 1080×1440 | sunburst | như trên | hộp ở đáy khung | 2/3 trên |

### 3.12 Bộ sưu tập theo dịp (6.11)

Lớp 1: `Landscape 1.06:1 photo`; vùng an toàn: **dưới 35%** (tiêu đề trắng trên lớp phủ tối).

| Id | Xuất | Model | Tham chiếu | Dịp / cảnh |
|---|---|---|---|---|
| `iwto_1_image` | JPEG 864×812 | sunburst | HQ-ANKHANG ảnh 1 | Tết: mâm quà, cành đào |
| `iwto_2_image` | JPEG 864×812 | sunburst | GIO-SUMVAY ảnh 1 | Quà tặng cao cấp: giỏ mây Sum Vầy, khay sơn mài, hoa khô |
| `iwto_3_image` | JPEG 864×812 | sunburst | HQ-TRIAN ảnh 1 | Tri ân doanh nghiệp: chồng hộp kraft |
| `iwto_4_image` | JPEG 864×812 | sunburst | CF-SETPHIN ảnh 1 | Tân gia: bộ phin trên kệ bếp mới, cây xanh nhỏ |
| `iwto_5_image` | JPEG 864×812 | sunburst | BANH-PIA ảnh 1 | Sinh nhật: hộp bánh mở, nến nhỏ chưa thắp, ruy băng |

### 3.13 Quy trình (6.13)

| Id | Xuất | Model | Tham chiếu | Cảnh |
|---|---|---|---|---|
| `process_1_image` | JPEG 400×400 (cắt tròn khi hiển thị, chủ thể trong vòng 80% giữa) | sunburst | — | đồi chè sáng sớm, búp chè cận |
| `process_2_image` | JPEG 400×400 | sunburst | TRA-SEN ảnh 1 | chén trà vừa rót cạnh đĩa hạt, mặt gỗ |
| `process_3_image` | JPEG 400×400 | sunburst | VO-SONMAI + VO-KRAFT ảnh 1 | bàn gói quà: hộp sơn mài mở, giấy kraft, ruy băng đỏ |
| `process_4_image` | JPEG 400×400 | sunburst | HQ-ANKHANG ảnh 1 | hộp quà thắt nơ đỏ, thiệp trơn tựa bên |

### 3.14 Chip danh mục con (trang danh mục, group 7)

Ảnh hiển thị tròn 160px → xuất 320×320, chủ thể trong vòng tròn 80% giữa khung, ≤ 60 KB.

| Id | Tham chiếu | Cảnh |
|---|---|---|
| `col_nav_1_image` | VO-SONMAI ảnh 1 | hộp sơn mài đỏ đóng |
| `col_nav_2_image` | VO-GIOMAY ảnh 1 | giỏ mây (giống ảnh tham chiếu của user) |
| `col_nav_3_image` | TRA-SEN + BANH-PIA ảnh 1 | lon trà + bánh pía cắt |
| `col_nav_4_image` | HQ-PHUCLOC ảnh 1 | hộp xanh thông nhỏ |
| `col_nav_5_image` | HQ-TRIAN ảnh 1 | 3 hộp kraft xếp chồng |

Model: sunburst, lớp 1 như `02-danh-muc.md` mục 3.

### 3.15 Trang đăng nhập / đăng ký (group 9)

| Id | Xuất | Model | Tham chiếu | Cảnh | Vùng an toàn |
|---|---|---|---|---|---|
| `customer_auth_banner_desktop` | JPEG 1920×1080 | sunburst | TRA-SEN ảnh 1 | (H) bàn trà cạnh cửa sổ rèm linen, ấm đất, lon trà, ánh sáng sáng sớm, nhiều khoảng trống | nửa phải (form đăng nhập) |
| `customer_auth_banner_mobile` | JPEG 750×1000 | sunburst | như trên | cùng cảnh, chủ thể nửa trên | nửa dưới |

## 4. Manifest và báo cáo

Manifest: `D:\Theme by claude\fox-images\fox-specialty\setting\manifest.json` theo file 00 mục 7, thêm trường `setting_id`,
`safe_area` (mô tả) và `display_crop_checked` (true/false). Báo cáo cuối: bảng id → trạng thái → đường dẫn trong
`design/images/` → dung lượng thật. Ảnh `NEEDS_VISUAL_QC` hoặc `REJECTED` không chép vào `design/images/`.

## 5. Tiêu chí xong

- 57 ảnh trong `design/images/` đúng tên id, đúng kích thước, dưới giới hạn dung lượng, không người, không chữ.
- Ảnh có sản phẩm khớp bao bì tham chiếu.
- Báo cáo nêu các ảnh không đạt sau 3 lần (để agent quyết định thay cảnh).
