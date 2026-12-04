# Backport sang FOX ActiveWear — việc cần làm ở đợt chỉnh sau

Các lỗi / cải tiến phát hiện khi dựng **fox-specialty** nhưng nằm ở phần dùng chung với theme gốc (`base-theme/` — FOX
ActiveWear). Đợt chỉnh FOX ActiveWear: đi lần lượt từng mục, đối chiếu file tương ứng trong theme đó, sửa, chạy test,
đánh dấu ✅ kèm commit. Commit tham chiếu là của repo playbook (`git show <hash>`).

Mục mới phát sinh khi làm theme khác cũng ghi tiếp vào đây.

## A. Lỗi gốc dùng chung — bắt buộc sửa

| # | Vấn đề | Cách sửa | File | Commit |
|---|---|---|---|---|
| A1 | Nút tăng/giảm **nhảy về giá trị cũ** ở lần bấm thứ 2 (giỏ không có nhóm): `syncQuantity` cập nhật `data-quantity` mà quên `data-line-quantity` | `syncQuantity` ghi cả `row.dataset.lineQuantity` | `assets/cart.js` | f9914ef |
| A2 | Bấm +/- trong lúc đang lưu **bị bỏ qua**, số trả về cũ | Gom số lượng cuối (`#deferredQuantity`), lưu ngay sau lượt trước; khoá theo từng dòng (`#rowKey`), không khoá dòng đang lưu; phản hồi không ghi đè số khách vừa bấm (`data-deferred-quantity`) | `assets/cart-root.js`, `assets/cart.js` | 7b0adcf, c0a4a7b |
| A3 | `/cart/update.js` của Haravan **thay toàn bộ attributes** → giờ giao và xuất hoá đơn VAT xoá lẫn nhau | `FOX.cart.setAttributes` đọc attributes hiện có, gộp, ghi tuần tự (hàng đợi) | `assets/cart.js` | 7622292 |
| A4 | Lớp phủ loading che **cả giỏ**, trông như lỗi | Bỏ phủ toàn giỏ; phủ mờ + vòng xoay trên **dòng đang lưu**, lớp phủ `pointer-events: none` để vẫn bấm được | `assets/cart-content.css`, `assets/mini-cart.css` | 183a4e0, fa8ffe3, cb151ae |
| A5 | Thanh / khối tính từ máy chủ (vd mốc quà) **không cập nhật** khi đổi số lượng | `syncQuantity` trả `null` (vẽ lại giỏ) khi view có khối render phía máy chủ (`SERVER_RENDERED`); `afterRender` khôi phục số khách đang bấm | `assets/cart.js`, `assets/cart-root.js` | 6b84b8a |
| A6 | Kiểm tra trước thanh toán không có chỗ gắn | `FOX.cart.runBeforeCheckout()` + `FOX.cartCheckoutHooks`; gọi ở `#navigateAfterSave` (chờ lưu xong hết bằng `#settle`) và `buyNow` | `assets/cart.js`, `assets/cart-root.js` | b70b1b8 |
| A7 | Giỏ trống dùng `cart.items.size == 0` → sai trên Haravan | Dùng `cart.item_count == 0` | `snippets/cart-content.liquid` | 2a84d56 |

Test hồi quy đi kèm: `tests/fox-specialty/cart-sync.test.mjs` (A1, A2, A5) và phần `setAttributes` trong
`tests/fox-specialty/gift-basket.test.mjs` (A3) — chép sang `tests/<theme>/` và trỏ lại đường dẫn asset.

## B. Minicart / trang giỏ — nên áp dụng

| # | Việc | File | Commit |
|---|---|---|---|
| B1 | Minicart **trống**: "Mua kèm" + "Khám phá bộ sưu tập" neo đáy, không phải cuộn; **có sản phẩm** thì không render 2 khối này | `snippets/cart-content.liquid`, `assets/mini-cart.css` | 8f2034f, 2a84d56 |
| B2 | Nút danh mục trong "Khám phá bộ sưu tập" dùng hệ nút theme (`btn btn-primary` + `button-effect`) để hover có hiệu ứng primary | `snippets/cart-content.liquid`, `assets/mini-cart.css` | 8f2034f |
| B3 | Minicart cuộn cả danh sách + "Mua kèm", chân giỏ dính đáy (danh sách không bị ép trên điện thoại) | `assets/mini-cart.css` | 5c5a31c |
| B4 | Ô số lượng: cột chia đều, icon −/+ SVG, ẩn spinner; ô số lượng bị khoá (quà 0đ / khuyến mãi) căn giữa | `snippets/cart-item.liquid`, `assets/cart-page.css`, `assets/mini-cart.css` | 183a4e0, 38294c7 |
| B5 | Dòng sản phẩm trang giỏ dạng gọn dưới 1200px (tránh tên xuống từng chữ) | `assets/cart-page.css` | ff028d9 |
| B6 | Checkbox xuất hoá đơn nhỏ lại; popup hoá đơn: nút đóng tròn mới, bố cục Tên công ty / MST + Email / Địa chỉ | `snippets/cart-page-note.liquid`, `assets/cart-page.css` | 565bb71, 05485ad |
| B7 | Thẻ mã khuyến mãi dạng vé, nút "Sao chép" không xuống dòng | `snippets/cart-page-promotions.liquid`, `assets/cart-page.css` | 38294c7, 81d2f2e |
| B8 | Bỏ ô nhập mã giảm giá ở giỏ (Haravan không nhận mã từ giỏ sang checkout) | `snippets/cart-page-summary.liquid` | 565bb71 |
| B9 | Đổi phân loại giữ `properties` của dòng | `assets/cart.js`, `assets/cart-root.js`, `snippets/cart-item.liquid` | 183a4e0, 16a2fd7 |

## C. Chuẩn chung giao diện

| # | Việc | File | Commit |
|---|---|---|---|
| C1 | Tiêu đề section sản phẩm / bài viết liên quan ngoài trang chủ dùng `fox-section__title--related` + token `--fox-related-title-*` (chuẩn: "Sản phẩm đã xem" ở collection); rule `h2` chung của trang phải `:not(.fox-section__title--related)` | `src/critical-css/section.css`, các snippet carousel liên quan, `specialty-pages.css` (nếu có rule tương tự) | aa895f9, a09a86d |

## D. Tính năng riêng fox-specialty — chỉ chép khi ActiveWear cần

| # | Tính năng | Ghi chú | Commit |
|---|---|---|---|
| D1 | Quà tặng theo mốc (5 mốc từ setting, thanh tiến trình, popup chọn quà, kiểm tra sau mọi thay đổi + trước checkout) | `gift-milestones.*`, setting "Quà tặng theo mốc"; chỉ coi phân loại 0đ là quà; test `gift-milestones.test.mjs` | b70b1b8 … 6b84b8a |
| D2 | Giỏ quà tự mix (lưu ở cart attributes `_gb` / `Giỏ quà - …`) | Phụ thuộc A3; test `gift-basket.test.mjs` | 930d379 … b9ca00f |
