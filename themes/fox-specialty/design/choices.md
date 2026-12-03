# Thiết kế — FOX Specialty

> Ảnh mẫu đã chốt: `../design-confirmed/` (xem `README.md` trong đó). Mẫu không chọn: `archive/`. Tên file nhắc trong
> tài liệu này là tên gốc; bảng trong `design-confirmed/README.md` ghi tên mới tương ứng.

> 02.1: danh sách trang / khối cần mẫu, theo thứ tự dựng ở `05-build.md` 05.1. Cột "Base" đối chiếu `base-theme/`
> (FOX ActiveWear v2.000): **biến thể** = base đã có, mẫu chỉ đổi giao diện; **mới** = base chưa có; **bỏ** = không dựng.
> Cột "Mẫu đã chọn" điền ở 02.4.

Token: primary Đỏ trầm `#8C343B`, secondary Xanh thông `#244B3C`, highlight Vàng ấm `#B48A4B`, nền Ivory `#F7F4EC`,
chữ Charcoal `#34352F` (giả định, xác nhận ở 02.4).

## Quyết định của user (02.1)

| Mục | Quyết định | Lời user |
|---|---|---|
| Font | Thêm **Playfair Display** (tiêu đề) và **Be Vietnam Pro** (nội dung) vào danh sách `base_font` / `base_font_title`, đặt làm `default`; sửa schema + nạp font ở giai đoạn khung settings | "Thêm font mới vào danh sách (vd Playfair + Be Vietnam Pro)" |
| Section so sánh ảnh | **Bỏ** `home-image-compare` | "Bỏ section so sánh ảnh trước/sau" |
| Thứ tự dựng mẫu | Trang chủ trước, sau đó toàn site | "Trang chủ trước" |

## Mẫu đã dựng (02.2)

| Đợt | File | Ghi chú |
|---|---|---|
| Toàn site (đợt 1) | `FOX-{minicart,quickview,lien-he-noi,popup-banner,popup-form,sales-pop}-mau-{A,B,C}-*.jpg` (18 file), nguồn `design/src/dot1-toan-site.html` + `site.css` | Header / footer theo trang chủ A2 đã chốt; popup 3 Banner + 3 Form và sales pop 3 mẫu theo 02.3; sales pop không nhãn "Đã xác thực" |
| Danh mục + sản phẩm (đợt 3) | `FOX-danh-muc-mau-{A,B,C}-*.jpg`, `FOX-san-pham-mau-{A,B,C}-*.jpg`, nguồn `design/src/dot3-danh-muc-san-pham.html` + `cat.css` | Thẻ sản phẩm theo trang chủ A2; trang sản phẩm có kiểu gói quà, lời nhắn thiệp, "Set quà gợi ý" (thay bộ đồ gợi ý), không có hướng dẫn size |
| Trang phụ (đợt 4) | `FOX-{gio-hang,tim-kiem,tai-khoan,blog,bai-viet}-mau-{A,B,C}-*.jpg` (15 file), nguồn `design/src/dot4-trang-phu.html` + `pages.css` + `kit.js` | Giỏ hàng nhóm theo giỏ quà + lời nhắn thiệp mỗi giỏ + hoá đơn VAT; đăng nhập / đăng ký / sổ địa chỉ theo phong cách mẫu tài khoản được chọn |
| Trang riêng (đợt 5) | `FOX-{lien-he,gioi-thieu,faq,cua-hang,qua-theo-mua,yeu-thich,404}-mau-{A,B,C}-*.jpg` (21 file), nguồn `design/src/dot5-trang-rieng.html` + `pages2.css` | Dữ liệu cửa hàng / liên hệ là demo (khớp `content-prompts/04-trang-noi-dung.md`); Quà theo mùa có bảng so sánh + 2 Set quà gợi ý |
| Trang chủ | `FOX-trang-chu-mau-A-editorial-am.jpg`, `FOX-trang-chu-mau-B-kinh-sang-trong.jpg`, `FOX-trang-chu-mau-C-luoi-thuong-mai.jpg` | Trang đầy đủ 13 section mỗi mẫu; vùng ảnh là khung giữ chỗ có ghi nội dung ảnh (ảnh thật ở giai đoạn 06) |
| Trang chủ — vòng 2 | `FOX-trang-chu-mau-A2-son-mai-kinh.jpg`, `FOX-trang-chu-mau-A3-ban-qua-editorial.jpg` | Phát triển từ A theo phản hồi: "chọn mẫu A, nhưng từ đó thêm 2 mẫu gợi ý, các vấn đề đang thấy, các section đang thấy chưa đặc sắc, chưa mới mẻ lắm, footer hơi tệ" |
| Trang chủ — vòng 3 | `FOX-trang-chu-mau-A2-chot-v2.jpg` | A2 + kệ quà đều nhau + Mix quà (mẫu A) + tường đánh giá A3 |
| Mix quà (mới) | `FOX-mix-qua-mau-A-hop-qua-kinh.jpg`, `FOX-mix-qua-mau-B-stepper-thanh-gio.jpg`, `FOX-mix-qua-mau-C-vong-qua.jpg` | Mỗi file gồm các trạng thái: chọn món (bay vào giỏ), popup đặt tên, (A) giỏ hàng nhóm theo giỏ quà |

### Chốt đợt 1 — toàn site

> "minicart mẫu B / quickview mẫu A / dot mẫu A / popup mẫu B / popup form mẫu C / salepop mẫu c"

| Khối | Mẫu chốt | File |
|---|---|---|
| Header, footer | A2 (theo trang chủ) | `FOX-trang-chu-mau-A2-chot-v4.jpg` |
| Mini cart | **B** — ngăn kính nổi bo góc | `FOX-minicart-mau-B-kinh-noi.jpg` |
| Quick view | **A** — khung vàng, kiểu gói + lời nhắn | `FOX-quickview-mau-A-khung-vang.jpg` |
| Nút liên hệ nổi | **A** — bảng kênh nền sơn mài | `FOX-lien-he-noi-mau-A-bang-kenh.jpg` |
| Popup banner | **B** — ảnh dọc tràn khung | `FOX-popup-banner-mau-B-anh-doc.jpg` |
| Popup form | **C** — nửa ảnh, nửa sơn mài xanh thông | `FOX-popup-form-mau-C-son-mai.jpg` |
| Thông báo đơn hàng | **C** — viên xanh thông | `FOX-sales-pop-mau-C-vien-xanh-thong.jpg` |

Lưu ý khi dựng: popup form C phải giữ hợp đồng core (`form 'customer'`, nút `btn btn-secondary` + `button-effect`, CSS popup không đặt màu nút) — màu vàng của nút trong mẫu lấy từ bộ màu nút 2 của theme, không viết cứng trong `newsletter-popup.css`.

### Chốt đợt 3 — danh mục, sản phẩm

> "danh mục: chọn mẫu C, nhưng thanh lọc của mẫu A, chọn mẫu B nhưng set gợi ý của mẫu A và 1 lưu ý, khi ảnh > 5 thì item cuối sẽ có lớp overlay đè ghi +{count} ảnh, click vào show full gallery ảnh (gallery này xem xét tự dựng hay dùng plugin, tự dựng thì tham khảo các tính năng cơ bản của fancy box)"
>
> Duyệt đề xuất tự dựng gallery: "triển khau nhé"

| Trang | Chốt | Mẫu tham chiếu |
|---|---|---|
| Danh mục | **C** (banner sơn mài đỏ, danh mục con tròn, ô cẩm nang chen lưới) + **thanh lọc ngang của A** (chip bộ lọc, đếm sản phẩm, sắp xếp); bỏ nút "Lọc & sắp xếp" mở ngăn kéo của C | `FOX-danh-muc-mau-C-banner-do-o-bien-tap.jpg`, `FOX-danh-muc-mau-A-banner-son-mai.jpg` |
| Sản phẩm | **B** (lưới ảnh 2 cột, thẻ kính dính theo, sơ đồ "Bên trong hộp") + **Set quà gợi ý dạng phép cộng của A** thay dải ngang | `FOX-san-pham-mau-B-luoi-anh-the-kinh.jpg`, `FOX-san-pham-mau-A-khung-vang.jpg` |

#### Lưới ảnh sản phẩm + gallery toàn màn hình (đặc tả)

Mẫu chốt đã render: `FOX-danh-muc-chot-C-loc-A.jpg`, `FOX-san-pham-chot-B-set-A.jpg`, `FOX-san-pham-gallery-toan-man-hinh.jpg`
(nguồn `design/src/dot3-chot.html`).

- Lưới hiện tối đa **5 ô** (1 ô lớn + 4 ô nhỏ như mẫu B). Ảnh > 5: ô thứ 5 phủ lớp tối, chữ `+{count} ảnh`,
  `count = tổng ảnh − 4`; chữ "ảnh" lấy từ locale. ≤ 5 ảnh: không phủ, lưới co theo số ảnh.
- Bấm bất kỳ ô nào → mở gallery toàn màn hình ở đúng ảnh đó (ô phủ mở ở ảnh thứ 5).
- **Tự dựng** (`product-gallery.js` + CSS riêng, chỉ tải khi bấm lần đầu), không dùng plugin. Tính năng lấy theo fancybox
  bản cơ bản: ảnh giữa + nút trước / sau + bộ đếm `3 / 12`; dải thumbnail đáy; phím ← → / Esc; vuốt ngang chuyển ảnh,
  vuốt xuống đóng (mobile); phóng to bằng chạm đôi / con lăn và kéo để xem; khoá cuộn trang, giữ focus trong gallery,
  trả focus về ô đã bấm khi đóng; tải ảnh lớn lười theo `img_url` cỡ phù hợp; `prefers-reduced-motion` bỏ hiệu ứng trượt.
- Không làm: trình chiếu tự động, chia sẻ mạng xã hội, video, tải ảnh về.
- Cần kiểm ở 05 / 07: biến thể có ảnh riêng thì lưới + gallery đổi theo biến thể; ảnh trùng biến thể không lặp.
- Base chưa có fancybox (đã tìm trong `theme/`); kiểm tra lại trình xem ảnh sẵn có của base (`lightbox`, `zoom`) trước khi dựng
  ở 05.3 — nếu có thì nâng cấp thay vì viết mới.

### Chốt đợt 4 — trang phụ

> "giỏ hàng: mẫu C / tai khoan: giữ như theme mẫu (fox activewear) chỉ sửa lại style theo giao diện hiện tại / blog: mẫu C / bài viết mẫu C, nhưng có thêm sidebar bên phải"

| Trang | Chốt | Ghi chú |
|---|---|---|
| Giỏ hàng | **C** — bảng dòng gọn + khối tổng sơn mài xanh + "Thường mua kèm" | Nhóm dòng theo giỏ quà (line item properties), "Sửa lời nhắn" mỗi giỏ; mã giảm giá, ghi chú, hoá đơn VAT trong khối tổng |
| Tài khoản (đăng nhập, đăng ký, tổng quan, đơn hàng, sổ địa chỉ) | **Giữ bố cục base FOX ActiveWear**, chỉ đổi style theo token + font + bo góc / kính của theme | Không dựng mẫu mới; khi dựng (05.4) chỉ sửa CSS / class, không đổi cấu trúc Liquid của `customers[*]` |
| Blog | **C** — banner sơn mài đỏ + chip chủ đề, lưới 3 cột đều | |
| Bài viết | **C** (ảnh tràn có tiêu đề đè, trích dẫn lớn, thẻ quà chen trong bài) **+ sidebar phải** | Mẫu chốt `FOX-bai-viet-chot-C-sidebar.jpg`; sidebar: mục lục (dính), quà nhắc đến trong bài, bài mới, chủ đề |
| Tìm kiếm | **Chưa chọn** | Chờ user |

### Chốt đợt 5 — trang riêng (vòng 1)

> "trang liên hệ design chưa đạt / trang giới thiệu: đang bị đơn giản, quá ít section / trang cửa hàng mẫu C. / trang quà theo mùa, kết hợp 3 mẫu lại thành 1 trang / trang yêu thích mẫu A, nhưng phải giữ lại tính năng nổi bật như share wishlist của FOX nhe / 404: mẫu C / thêm 1 trang Soạn giỏ quà: -> lên ý tưởng design, và tính năng như section mix quà ở trang chu"

| Trang | Kết quả | File |
|---|---|---|
| Liên hệ | **Chưa đạt** → dựng lại 3 mẫu v2, giữ đủ tính năng base `page.contact` (thẻ địa chỉ / hotline / email / cửa hàng, giờ làm việc, form có chủ đề, bản đồ) + khối quà doanh nghiệp, hỏi nhanh | `FOX-lien-he-v2-mau-{A,B,C}-*.jpg` — **chờ chọn** |
| Về chúng tôi | **Quá ít section** → 2 mẫu v2 (11 section, tương ứng các khối ảnh của base `page.about-us`) | `FOX-gioi-thieu-v2-mau-{A,B}-*.jpg` — **chờ chọn** |
| Hệ thống cửa hàng | **C** — bản đồ tràn, thẻ kính nổi | `FOX-cua-hang-mau-C-ban-do-tran.jpg` |
| Quà theo mùa | **Kết hợp A + B + C** thành 1 trang (thứ tự ghi trên ảnh) | `FOX-qua-theo-mua-chot-ket-hop.jpg` |
| Yêu thích | **A** + giữ tính năng base `page.wishlist`: khung tóm tắt (còn / hết / giảm giá, số sản phẩm, tổng giá trị, tiết kiệm), thêm tất cả vào giỏ, **chia sẻ danh sách** (link + mạng xã hội), xoá tất cả; chế độ **danh sách được chia sẻ** (lưu vào yêu thích của tôi, xem danh sách của tôi); ô hết hàng mờ | `FOX-yeu-thich-chot-A-chia-se.jpg`, `FOX-yeu-thich-chot-A-che-do-duoc-chia-se.jpg` |
| 404 | **C** — nền sơn mài xanh, số vàng, gợi ý sản phẩm | `FOX-404-mau-C-son-mai.jpg` |
| Soạn giỏ quà (**mới**) | 2 mẫu ý tưởng — **chờ chọn** | `FOX-soan-gio-qua-mau-{A,B}-*.jpg` |
| Tìm kiếm (đợt 4) | **Chưa chọn** | |

Lưu ý dữ liệu: Set Noel ấm áp chốt theo mẫu = Noel Pine + Arabica + Mắc ca (2.120.000₫); đã sửa
`content-prompts/01-san-pham.md` mục 8 và `04-trang-noi-dung.md` cho khớp.

### Chốt đợt 5 — vòng 2

> "liên hệ mẫu A, giới thiệu mẫu A, qua theo mua ok, yêu thích -> chôt, soan gio qua -> chốt"

| Trang | Chốt | File |
|---|---|---|
| Liên hệ | **v2 mẫu A** — hero sơn mài, thẻ kênh + giờ làm việc nổi, form có chủ đề, quà doanh nghiệp, bản đồ chip cửa hàng | `FOX-lien-he-v2-mau-A-the-noi-son-mai.jpg` |
| Về chúng tôi | **v2 mẫu A** — 11 section | `FOX-gioi-thieu-v2-mau-A-day-du.jpg` |
| Quà theo mùa | **Trang kết hợp** — duyệt | `FOX-qua-theo-mua-chot-ket-hop.jpg` |
| Yêu thích | **Chốt** mẫu A + chia sẻ | `FOX-yeu-thich-chot-A-chia-se.jpg`, `FOX-yeu-thich-chot-A-che-do-duoc-chia-se.jpg` |
| Soạn giỏ quà | **Mẫu A** — 3 bước ngang, lưới món, giỏ dính phải, giỏ gợi ý sẵn (user chọn lại: "mẫu A") | `FOX-soan-gio-qua-mau-A-ba-buoc.jpg` |
| Tìm kiếm (đợt 4) | **Mẫu A** — ô tìm lớn giữa, tab Sản phẩm / Bài viết / Trang (user: "mẫu A nhé") | `FOX-tim-kiem-mau-A-o-lon.jpg` |

### Tổng hợp mẫu đã chọn (02.4)

| Trang / khối | Mẫu chốt |
|---|---|
| Header, footer | A2 theo trang chủ — `FOX-trang-chu-mau-A2-chot-v4.jpg` |
| Trang chủ | `FOX-trang-chu-mau-A2-chot-v4.jpg` (+ Mix quà `FOX-mix-qua-mau-A-chot-v3.jpg`); section: `design/sections.md` |
| Mini cart | B — `FOX-minicart-mau-B-kinh-noi.jpg` |
| Quick view | A — `FOX-quickview-mau-A-khung-vang.jpg` |
| Nút liên hệ nổi | A — `FOX-lien-he-noi-mau-A-bang-kenh.jpg` |
| Popup banner / form | B / C — `FOX-popup-banner-mau-B-anh-doc.jpg`, `FOX-popup-form-mau-C-son-mai.jpg` |
| Thông báo đơn hàng | C — `FOX-sales-pop-mau-C-vien-xanh-thong.jpg` |
| Danh mục | C + lọc A — `FOX-danh-muc-chot-C-loc-A.jpg` |
| Sản phẩm | B + Set A + gallery — `FOX-san-pham-chot-B-set-A.jpg`, `FOX-san-pham-gallery-toan-man-hinh.jpg` |
| Giỏ hàng | C — `FOX-gio-hang-mau-C-tong-son-mai.jpg` |
| Tìm kiếm | A — `FOX-tim-kiem-mau-A-o-lon.jpg` |
| Tài khoản | giữ bố cục base, đổi style |
| Blog / Bài viết | C / C + sidebar — `FOX-blog-mau-C-chip-luoi.jpg`, `FOX-bai-viet-chot-C-sidebar.jpg` |
| Liên hệ | v2 A — `FOX-lien-he-v2-mau-A-the-noi-son-mai.jpg` |
| Về chúng tôi | v2 A — `FOX-gioi-thieu-v2-mau-A-day-du.jpg` |
| FAQ | C — lưới 4 nhóm thẻ kính (user: "FAQ mẫu C") — `FOX-faq-mau-C-luoi-nhom.jpg` |
| Hệ thống cửa hàng | C — `FOX-cua-hang-mau-C-ban-do-tran.jpg` |
| Quà theo mùa | trang kết hợp — `FOX-qua-theo-mua-chot-ket-hop.jpg` |
| Yêu thích | A + chia sẻ — `FOX-yeu-thich-chot-A-chia-se.jpg` |
| 404 | C — `FOX-404-mau-C-son-mai.jpg` |
| Soạn giỏ quà (mới) | A — `FOX-soan-gio-qua-mau-A-ba-buoc.jpg` |

#### Trang Soạn giỏ quà — đặc tả tính năng (đề xuất, chốt ở U.1)

Dùng chung lõi với section **Mix quà** trang chủ (cùng JS, cùng cách đánh dấu giỏ bằng line item properties, cùng ảnh giỏ 2 lớp).
Section trang chủ là bản rút gọn (1 vỏ mặc định, ít món); trang này là bản đầy đủ:

1. **Bước 1 — Chọn vỏ quà**: sản phẩm tag `vo-qua` (Giỏ mây Vừa 4 món / Lớn 6 món, Hộp sơn mài Đỏ / Xanh 6 món, Hộp kraft
   4 món). Số món tối đa theo vỏ (setting hoặc dữ liệu biến thể); tối thiểu 3 món. Đổi vỏ giữ món đã chọn, cắt bớt nếu vượt.
2. **Bước 2 — Chọn món**: sản phẩm tag `mix-qua`, lọc theo nhóm (Trà, Cà phê, Hạt, Trái cây sấy, Mứt & bánh) và khoảng giá,
   sắp xếp. Bấm + → hiệu ứng 4 nhịp như Mix quà (nhấc, bay đường cong, rơi giữa thân và vành trước, giỏ nảy);
   `prefers-reduced-motion` bỏ bay / nảy. Bấm lại hoặc × để bỏ. Đầy chỗ thì nút + khoá, báo "Giỏ đã đủ N món".
   Món có biến thể (50g / 100g) chọn biến thể ngay trên thẻ.
3. **Bước 3 — Tên giỏ & thiệp**: tên bắt buộc, ≤ 30 ký tự, **không trùng** tên giỏ đã có trong giỏ hàng (đọc từ cart);
   lời nhắn thiệp tuỳ chọn ≤ 200 ký tự (cart attribute `Thiệp - <tên giỏ>`).
4. **Thêm vào giỏ hàng**: `FOX.cart.addMany` một lần cho vỏ + mọi món, mỗi dòng property `Giỏ quà: <tên>`; xong mở mini cart
   (mẫu B) với nhóm giỏ vừa thêm. Nút "Soạn thêm giỏ khác" reset về bước 1.
5. **Khung tóm tắt dính**: ảnh giỏ thật theo vỏ đã chọn (mỗi vỏ 2 lớp ảnh — làm ở `05-banner-anh-setting.md`), đếm món,
   thanh chỗ trống, danh sách món, tổng tiền gồm vỏ (giá thật từ sản phẩm, không tự tính giá khác).
6. **Giỏ gợi ý sẵn**: 3 preset (danh sách handle trong settings) → bấm "Dùng giỏ này" điền sẵn vỏ + món, người dùng sửa tiếp.
7. **Lưu tạm**: trạng thái đang soạn giữ trong `sessionStorage` để quay lại không mất; không lưu lên server.
8. **Mobile**: khung tóm tắt thành thanh đáy (ảnh giỏ nhỏ + số món + tổng + nút tiếp), bấm mở ngăn kéo.
9. Công tắc `shop_buying` tắt → ẩn nút thêm giỏ, hiện liên hệ; giá ẩn theo `shop_price_show`.
10. Template `page.soan-gio-qua`, group settings riêng (tiêu đề, mô tả, preset, số món tối đa theo vỏ, chữ các bước).

## Phản hồi vòng 3 (user)

> "mẫu a2, nhưng sectio chọn theo hương vi để các item bằng nhau, thêm phần testimoal của a3 / tôi muốn có 1 section mix
> quà, ý tưởng khi người dụng chọn sp1, sp2 , sp3, thì fly vào giỏ quà, khi add giỏ quà sẽ có popup đặt tên giỏ quà để
> đánh dấu mà ghi vào attribute hoặc properties (chỗ này đánh giá lại để chọn) dùng để phân biệt nếu giỏ hàng có > 1 giỏ
> quà thì biết sp nào thuộc giỏ nào"

### Đánh giá: line item `properties` hay cart `attributes`

Đề xuất: **line item properties** (`Giỏ quà: <tên>` trên mọi dòng của giỏ).

| Tiêu chí | properties | attributes |
|---|---|---|
| Core đã hỗ trợ | Có: `FOX.cart.add(variantId, qty, properties)`, `addMany` nhận `item.properties`; `cart-item.liquid` đã in properties; `promotion-combo.js` đã nhóm dòng theo `properties.Combo` (cùng mẫu) | Không có helper; phải tự đồng bộ |
| Cùng 1 sản phẩm ở 2 giỏ | Tách thành 2 dòng (properties khác nhau), mỗi dòng biết thuộc giỏ nào | Gộp chung 1 dòng, số lượng cộng dồn → mất thông tin giỏ nào |
| Đổi số lượng / xoá trong giỏ hàng | Dòng tự mang tên giỏ, không cần đồng bộ | Phải sửa lại bảng map trong attribute mỗi lần |
| Hiện trên đơn hàng | Theo từng dòng sản phẩm | Một khối ghi chú chung của đơn |

Chi tiết đề xuất, chốt ở U.1 khi dựng:

- Tên giỏ: bắt buộc, ≤ 30 ký tự, **không trùng** tên giỏ đã có trong giỏ hàng (popup báo lỗi).
- Lời nhắn thiệp: một cart attribute mỗi giỏ (`Thiệp - <tên giỏ>`) để không lặp trên từng dòng; xoá giỏ thì xoá attribute.
- Hộp quà: nếu là sản phẩm có giá thì thêm như một dòng cùng property; **không** để giá 0đ (core hiện "Liên hệ" khi giá 0đ).
- Giỏ hàng / mini cart: nhóm dòng theo tên giỏ, nút "Xoá giỏ" xoá mọi dòng cùng tên; "Sửa giỏ" (mở lại Mix quà) là phần tuỳ chọn, cân nhắc ở bản sau.
- Cần kiểm tra ở giai đoạn 05/06: thuộc tính hiện đúng trên checkout và đơn hàng Haravan; tương tác với khuyến mãi Combo / Mua X tặng Y; công tắc `shop_buying` tắt thì section không cho thêm.
- Thêm vào giỏ đi qua `FOX.cart.addMany` (một lần cho cả giỏ), không gọi `/cart/add.js` trực tiếp.

## Phản hồi vòng 4 (user)

| Mục | Quyết định | Lời user |
|---|---|---|
| Mix quà | Mẫu A, giỏ quà là **ảnh thật**, có hiệu ứng đặt sản phẩm vào giỏ | "Mẫu A, nhưng mà ảnh giỏ quà thật, khi chọn sản phẩm sẽ có hiệu ứng đặt quà(sp) và giỏ quà" |
| Khách hàng nói | Giữ **"Thiệp cảm ơn" (A2)**, bỏ tường đánh giá A3 | "nghĩ lại vẫn giữ của mẫu A2" |
| Đánh dấu giỏ quà | **Line item properties** | "Đồng ý dùng line item properties" |

Mẫu: `FOX-trang-chu-mau-A2-chot-v3.jpg`, `FOX-mix-qua-mau-A-chot-v2.jpg`.

### Mix quà — đặc tả hiệu ứng (đề xuất, chốt ở U.1)

- Ảnh giỏ: mỗi kiểu giỏ (giỏ mây / hộp sơn mài / hộp kraft) có **2 ảnh setting**: thân giỏ (JPG/PNG) và **vành trước PNG
  trong suốt**; sản phẩm đặt giữa 2 lớp nên trông như nằm trong giỏ. Thiếu ảnh vành trước thì sản phẩm nằm trên giỏ, có bóng.
- Ảnh sản phẩm trong giỏ: ảnh đại diện sản phẩm (`img_url` cỡ nhỏ), bo góc + viền trắng như nhãn ảnh; tối đa 6 vị trí
  đặt sẵn, mỗi món nghiêng ngẫu nhiên −8°…8°.
- 4 nhịp: (1) bấm "+" → ảnh nhấc lên; (2) bản sao bay theo đường cong ~600ms, nhỏ còn 60%; (3) rơi xuống sau vành trước;
  (4) giỏ lắc 2 nhịp ~300ms, số đếm +1, chip món mới. `prefers-reduced-motion`: bỏ bay / lắc, chỉ hiện món trong giỏ.
- Bỏ món: bấm × trên chip hoặc bấm lại ✓ trên thẻ.

### Phản hồi vòng 5 (user)

> "90% rồi, hình giỏ tôi sẽ up, hình giỏ quà bạn đang tạo nhìn AI chibi quá"

Chờ ảnh giỏ thật của user để dựng lại `FOX-mix-qua-mau-A-chot-v2.jpg` và trang chủ v3; ảnh vẽ giỏ hiện tại không dùng.

User gửi ảnh `gio-qua-may-tre-trong.png` (1254×1254, giỏ mây có quai, nền kem). Agent tách 2 lớp cho mẫu:
`gio-may-lop-than.png` (bỏ nền) và `gio-may-lop-vanh-truoc.png` (chỉ vành + thân trước, trong suốt). Mẫu mới:
`FOX-mix-qua-mau-A-chot-v3.jpg`, `FOX-trang-chu-mau-A2-chot-v4.jpg`. Lớp tách ở bản 800px chỉ dùng cho mẫu; ảnh demo thật
xử lý lại ở giai đoạn 06 theo `image-guide.md`.

### Chốt đợt trang chủ

> "chốt design, nhưng playbook có vấn đề về việc tôi phải tự tải và giải nén tay, cái này khi tôi nói chốt bạn tự thực hiện được mà nhỉ"

Trang chủ: **`FOX-trang-chu-mau-A2-chot-v4.jpg`**. Mix quà: **`FOX-mix-qua-mau-A-chot-v3.jpg`**. Chưa ghi bước 02.4
(còn các đợt toàn site, danh mục, sản phẩm… và bộ mẫu popup / sales pop của 02.3).

## Đợt 1 — Toàn site (5.0)

| # | Trang / khối | Base | Ghi chú | Mẫu đã chọn |
|---|---|---|---|---|
| 1.1 | Header (menu, mega menu, tìm kiếm, tài khoản, yêu thích, giỏ) | biến thể `header.liquid` | header kính nhẹ trên nền Ivory | |
| 1.2 | Footer | biến thể `footer` | | |
| 1.3 | Mini cart + thanh tiến trình thêm giỏ | biến thể `mini-cart.*`, `cart-add.js` | | |
| 1.4 | Quick view | biến thể `quick-view.*` | bỏ khối size guide | |
| 1.5 | Popup đăng ký nhận tin (3 Banner + 3 Form) | biến thể `newsletter-popup.*` | bước 02.3 | |
| 1.6 | Thông báo đơn hàng gần đây (3 mẫu) | biến thể `recent-orders.*` | bước 02.3, không nhãn "Đã xác thực" | |
| 1.7 | Nút liên hệ nổi | biến thể `floating-contact.*` | | |

## Đợt 2 — Trang chủ (5.1)

Danh sách section chốt ở 02.5 (`design/sections.md`). Đề xuất ban đầu, ánh xạ từ 14 section của base:

| # | Section base | Đề xuất cho FOX Specialty | Base |
|---|---|---|---|
| 2.1 | `home-slider` | Hero editorial ảnh lớn, tiêu đề serif, CTA | biến thể |
| 2.2 | `home-category` | Danh mục: Trà, Cà phê, Hạt & sấy, Hộp quà | biến thể |
| 2.3 | `home-media-banner` | Banner chiến dịch (Tết / Noel / quanh năm) | biến thể |
| 2.4 | `home-marquee` | Dải chạy cam kết (giao nhanh, gói quà, xuất hoá đơn) | biến thể |
| 2.5 | `home-lookbook` | Bàn quà có điểm chạm sản phẩm | biến thể |
| 2.6 | `home-product-story` | Câu chuyện nguồn gốc sản phẩm | biến thể |
| 2.7 | `home-testimonial-product` | Khách hàng / doanh nghiệp nói về quà | biến thể |
| 2.8 | `home-product-tabs` | Tab sản phẩm theo nhóm | biến thể |
| 2.9 | `home-countdown` | Đếm ngược mùa quà | biến thể |
| 2.10 | `home-images-overlay` | Lưới ảnh bộ sưu tập quà | biến thể |
| 2.11 | `home-featured-product` | Hộp quà nổi bật | biến thể |
| 2.12 | `home-scroll-media-text` | Quy trình tuyển chọn / đóng gói | biến thể |
| 2.13 | `home-image-compare` | **Bỏ** (user chốt) | bỏ |
| 2.14 | `home-latest-stories` | Bài viết: cách chọn quà, văn hoá trà | biến thể |
| 2.15 | — | **Mix quà** (mẫu A chốt v2): chọn món bay và rơi vào giỏ quà ảnh thật, đặt tên giỏ (line item properties) | **mới** |

## Đợt 3 — Danh mục, sản phẩm (5.2–5.3)

| # | Trang / khối | Base | Ghi chú |
|---|---|---|---|
| 3.1 | Trang danh mục (lọc, sắp xếp, phân trang, banner, cam kết) | biến thể `collection.liquid` | |
| 3.2 | Thẻ sản phẩm `product-loop` | biến thể | dùng chung mọi lưới |
| 3.3 | Trang sản phẩm (gallery, form, sticky bar, còn hàng, liên quan, đã xem) | biến thể `product.liquid` | bỏ size guide |

## Đợt 4 — Tài khoản, blog, giỏ, tìm kiếm, trang nội dung (5.4–5.8)

| # | Trang / khối | Base |
|---|---|---|
| 4.1 | Tài khoản (đăng nhập, đăng ký, tài khoản, địa chỉ, đơn hàng) | biến thể `customers[*]` |
| 4.2 | Blog + bài viết (thanh bên, mục lục, liên quan) | biến thể `blog`, `article` |
| 4.3 | Trang giỏ hàng | biến thể `cart.liquid` |
| 4.4 | Tìm kiếm (trang kết quả + bảng dưới header) | biến thể `search.liquid`, `search-panel.*` |
| 4.5 | Trang nội dung `page` | biến thể `page.liquid` |

## Đợt 5 — Trang template riêng (5.9)

| # | Trang | Base | Ghi chú |
|---|---|---|---|
| 5.1 | Liên hệ | biến thể `page.contact` | |
| 5.2 | Về chúng tôi | biến thể `page.about-us` | |
| 5.3 | FAQ | biến thể `page.faq` | base đã có, brief ghi "mới" — sửa: biến thể |
| 5.4 | Hệ thống cửa hàng | biến thể `page.stores` | |
| 5.5 | Quà tặng theo mùa (Tết / Noel) + **Set quà gợi ý** | biến thể `page.fabric-lab` | hero, giá trị, bảng so sánh set quà, 2 set gợi ý (Tết / Noel, từ `fabric-lab-look`), hướng dẫn bảo quản, câu chuyện |
| 5.6 | Yêu thích | biến thể `page.wishlist` | |
| 5.7 | 404 | biến thể `404.liquid` | |
| — | Hướng dẫn size `page.size-guide` | **bỏ** | user xác nhận |
