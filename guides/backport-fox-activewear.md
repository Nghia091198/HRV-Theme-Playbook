# Backport sang FOX ActiveWear — việc cần làm ở đợt chỉnh sau

Các lỗi / cải tiến phát hiện khi dựng **fox-specialty** nhưng nằm ở phần dùng chung với theme gốc (`base-theme/` — FOX
ActiveWear). Đợt chỉnh FOX ActiveWear: đi lần lượt từng mục, đối chiếu file tương ứng trong theme đó, sửa, chạy test,
đánh dấu ✅ kèm commit. Commit tham chiếu là của repo playbook (`git show <hash>`).

Mục mới phát sinh khi làm theme khác cũng ghi tiếp vào đây.

Đợt PageSpeed / UI 05–07/12/2026 (fox-specialty): xem `guides/handoff-fox-activewear.md` — đọc trước khi bắt đầu.

## A. Lỗi gốc dùng chung — bắt buộc sửa

| # | Vấn đề | Cách sửa | File | Commit |
|---|---|---|---|---|
| A1 | Nút tăng/giảm **nhảy về giá trị cũ** ở lần bấm thứ 2 (giỏ không có nhóm): `syncQuantity` cập nhật `data-quantity` mà quên `data-line-quantity` | `syncQuantity` ghi cả `row.dataset.lineQuantity` | `assets/cart.js` | f9914ef |
| A2 | Bấm +/- trong lúc đang lưu **bị bỏ qua**, số trả về cũ | Gom số lượng cuối (`#deferredQuantity`), lưu ngay sau lượt trước; khoá theo từng dòng (`#rowKey`), không khoá dòng đang lưu; phản hồi không ghi đè số khách vừa bấm (`data-deferred-quantity`) | `assets/cart-root.js`, `assets/cart.js` | 7b0adcf, c0a4a7b |
| A3 | `/cart/update.js` của Haravan **thay toàn bộ attributes** → giờ giao và xuất hoá đơn VAT xoá lẫn nhau | `FOX.cart.setAttributes` đọc attributes hiện có, gộp, ghi tuần tự (hàng đợi) | `assets/cart.js` | 7622292 · ✅ AW a3886fd |
| A4 | Lớp phủ loading che **cả giỏ**, trông như lỗi | Bỏ phủ toàn giỏ; phủ mờ + vòng xoay trên **dòng đang lưu**, lớp phủ `pointer-events: none` để vẫn bấm được | `assets/cart-content.css`, `assets/mini-cart.css` | 183a4e0, fa8ffe3, cb151ae |
| A5 | Thanh / khối tính từ máy chủ (vd mốc quà) **không cập nhật** khi đổi số lượng | `syncQuantity` trả `null` (vẽ lại giỏ) khi view có khối render phía máy chủ (`SERVER_RENDERED`); `afterRender` khôi phục số khách đang bấm | `assets/cart.js`, `assets/cart-root.js` | 6b84b8a · ✅ AW a3886fd (phần `SERVER_RENDERED = '[data-gift-ms]'`; khôi phục số đang bấm trong `afterRender` đi cùng A2, chưa làm) |
| A6 | Kiểm tra trước thanh toán không có chỗ gắn | `FOX.cart.runBeforeCheckout()` + `FOX.cartCheckoutHooks`; gọi ở `#navigateAfterSave` (chờ lưu xong hết bằng `#settle`) và `buyNow` | `assets/cart.js`, `assets/cart-root.js` | b70b1b8 · ✅ AW a3886fd (ActiveWear chưa có `#settle` của A2: gọi sau `#flushQuantity`) |
| A7 | Giỏ trống dùng `cart.items.size == 0` → sai trên Haravan | Dùng `cart.item_count == 0` | `snippets/cart-content.liquid` | 2a84d56 · ✅ AW c1489b0 |

Test hồi quy đi kèm: `tests/fox-specialty/cart-sync.test.mjs` (A1, A2, A5) và phần `setAttributes` trong
`tests/fox-specialty/gift-basket.test.mjs` (A3) — chép sang `tests/<theme>/` và trỏ lại đường dẫn asset.

## B. Minicart / trang giỏ — nên áp dụng

| # | Việc | File | Commit |
|---|---|---|---|
| B1 | Minicart **trống**: "Mua kèm" + "Khám phá bộ sưu tập" neo đáy, không phải cuộn; **có sản phẩm** thì không render 2 khối này | `snippets/cart-content.liquid`, `assets/mini-cart.css` | 8f2034f, 2a84d56 · ✅ AW c1489b0 |
| B2 | Nút danh mục trong "Khám phá bộ sưu tập" dùng hệ nút theme (`btn btn-primary` + `button-effect`) để hover có hiệu ứng primary | `snippets/cart-content.liquid`, `assets/mini-cart.css` | 8f2034f · ✅ AW 322ba1c (kèm nút "Xem giỏ hàng"; ActiveWear nền kính tối: viền trắng, hover phủ trắng chữ tối) |
| B3 | Minicart cuộn cả danh sách + "Mua kèm", chân giỏ dính đáy (danh sách không bị ép trên điện thoại) | `assets/mini-cart.css` | 5c5a31c · ✅ AW c1489b0 (chân giỏ nền đặc + blur trên kính tối) |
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
| C2 | Dấu `*` tự hiện cho mọi trường `required` (rule `:has(:required) > label::after` trong critical CSS); trang liên hệ thêm `*` vào placeholder; autofill theo màu nền form | `src/critical-css/style-global.scss.liquid`, `assets/customer.css`, `templates/page.contact.liquid`, `templates/customers[addresses].liquid` — chi tiết `lessons-learned.md` mục 10 | 623276b |
| C3 | `select option` nền trắng chữ tối (rule chung), mũi tên `select` SVG theo màu theme; checkbox tự vẽ + `accent-color` chung; bọc label cho `form.set_as_default_checkbox` | `src/critical-css/style-global.scss.liquid`, `assets/account.css`, `templates/customers[addresses].liquid` | (commit kèm) |

## D. Quà tặng theo mốc (gift milestones) — đưa sang FOX ActiveWear

✅ ActiveWear `theme-final`: a3886fd (code + test `tests/fox-activewear/gift-milestones.test.mjs`, `cart-sync.test.mjs`).
Màu theo kính tối của ActiveWear (cam `#ff7a45`, popup cùng kiểu popup hoá đơn). **Còn treo:** kiểm tra trên store —
user chưa bật nhóm "12.1. Quà tặng theo mốc" (18 key `gift_*` chưa có trong `settings_data.json`); khi bật, chạy đủ mục
"Kiểm thử khi port" bên dưới.

Làm **sau** A3, A5, A6 (phụ thuộc `setAttributes` gộp, vẽ lại giỏ khi có khối render phía máy chủ, hook trước thanh toán).
Commit tham chiếu: b70b1b8, b614fe0, c4ec4b9, 0b1f3da, 6cb94ce, 44be293, 38294c7, 6b84b8a.

**File cần chép / sửa**

| File | Việc |
|---|---|
| `config/settings_schema.json` | Group "Quà tặng theo mốc": `gift_milestone_enable`, `gift_milestone_title`, `gift_milestone_note`; 5 mốc `gift_ms_N_enable` / `gift_ms_N_price` (VND, text) / `gift_ms_N_collection` |
| `snippets/gift-milestones-data.liquid` | Đọc 5 mốc → chuỗi `index:price(xu):số quà 0đ:handle;` + danh sách id phân loại quà `|id|…|` |
| `snippets/gift-milestones-bar.liquid` | Thanh tiến trình trong `cart-content` (minicart + trang giỏ): tổng chỉ tính hàng thật, điểm mốc đặt đúng tỉ lệ tiền, nhãn rút gọn (500K, 1,5tr), thông báo + nút Chọn / Đổi quà |
| `snippets/gift-milestones-popup.liquid` | Include 1 lần trong `layout/theme.liquid`; JSON cấu hình `#FoxGiftMilestonesConfig` + `modal-component` chọn quà (chỉ phân loại 0đ, khoá phân loại hết hàng, dòng "Mốc này chưa có quà" khi nhóm trống) |
| `assets/gift-milestones.js` | `FOX.giftMilestones`: `evaluate` / `plan` / `validate` / `select` / `remove`; chạy sau mọi `cart:changed`, khi tải trang, và trong `FOX.cartCheckoutHooks`; chặn link `/checkout` ngoài `cart-root` |
| `assets/gift-milestones.css` | Thanh mốc, popup; mobile: nút Đổi quà thành link dưới thông báo |
| `snippets/cart-item.liquid` | Dòng quà (`gift_ms_ids` chứa id **và** `item.price == 0`): khoá số lượng, nhãn "Quà tặng · Mốc …", ẩn property `Quà tặng` |
| `snippets/cart-content.liquid` | `{% include 'gift-milestones-bar' %}` trước danh sách khi giỏ có hàng |
| `snippets/footer-scripts.liquid` | Nạp `gift-milestones.js` khi bật setting |
| `assets/cart.js` | `SERVER_RENDERED = '[data-gift-ms]'` trong `syncQuantity` (A5) |
| `tests/<theme>/gift-milestones.test.mjs` | Chép từ `tests/fox-specialty/` (19 test giả lập giỏ Haravan) |

**Quy tắc đã chốt — giữ nguyên khi port**

- Chỉ phân loại **giá 0đ** trong nhóm quà mới là quà. Sản phẩm có giá lỡ nằm trong nhóm vẫn tính tiền, không bao giờ bị
  xoá / khoá (từng xoá nhầm hàng khách đã trả tiền).
- Mỗi đơn 1 quà, ở **mốc cao nhất đã đạt mà có quà**. Mốc đã bật nhưng nhóm chưa có quà 0đ vẫn hiện trên thanh.
- Bấm điểm mốc nào cũng mở popup. Mốc chưa đạt / không phải mốc cao nhất: hiện lý do, khoá nút Chọn.
- Kiểm tra tự động: tụt mốc → bỏ quà + báo; lên mốc cao hơn → bỏ quà cũ, nhắc chọn lại; số lượng > 1 → 1; 2 quà → giữ
  1; quà thêm lén khi chưa đạt → bỏ.
- Đổi quà: **thêm quà mới trước, bỏ quà cũ sau** (quà mới hết hàng thì giữ quà cũ). Các thao tác chạy tuần tự.
- Thanh mốc là khối render phía máy chủ → đổi số lượng phải vẽ lại giỏ (A5), không cập nhật tại chỗ.
- Giới hạn còn lại: quà 0đ vẫn có thể bị thêm bằng API rồi vào thẳng `/checkout` (Haravan không kiểm tra phía máy
  chủ) → khuyến nghị merchant soát đơn có dòng "Quà tặng". Nếu store dùng chương trình khuyến mãi tặng quà của Haravan
  cùng lúc, hai bên có thể cùng thêm / bỏ quà — thống nhất với merchant chọn một cơ chế.

**Kiểm thử khi port**: `npm test`; trên store bật ≥ 2 mốc có quà 0đ, thử đạt / tụt / nhảy mốc bằng nút +/- (cả minicart
và trang giỏ), chọn / đổi / bỏ quà, mobile 375px, và bấm Thanh toán khi quà sai mốc.

## E. Tính năng riêng fox-specialty — chỉ chép khi ActiveWear cần

| # | Tính năng | Ghi chú | Commit |
|---|---|---|---|
| E1 | Giỏ quà tự mix (lưu ở cart attributes `_gb` / `Giỏ quà - …`) | Phụ thuộc A3; test `gift-basket.test.mjs` | 930d379 … b9ca00f |
| E2 | Hợp đồng tích hợp app Embedify (view `search.embedify-loop`, `#embedify-theme`, `data-variant-ids`, `cart:added` khi mua ngay) | Chi tiết + cách kiểm: `lessons-learned.md` mục 9; test `embedify-contract.test.mjs` | 33f285d · ✅ AW c7e65c5 (`"version":"1.0.0"`) |
