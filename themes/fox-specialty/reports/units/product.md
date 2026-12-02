# Unit product — Trang sản phẩm (mẫu B + Set quà gợi ý A + gallery toàn màn hình)

## U.1 Reference map
Mẫu `design/FOX-san-pham-chot-B-set-A.jpg`, `design/FOX-san-pham-gallery-toan-man-hinh.jpg`. Base: `product-main` → `product-gallery` (slider + thumbnail + `image-zoom`) + `product-form` (`product-component`, `add-to-cart`, `product-swatch`, sticky buy, khuyến mãi, tồn kho cửa hàng). Kiểm trình xem ảnh sẵn có theo yêu cầu user: base chỉ có `image-zoom` (phóng ra khung bên cạnh khi rê chuột, desktop) — không có trình xem toàn màn hình → tự dựng như user chốt.

| Phần | Quyết định |
|---|---|
| Lưới ảnh | desktop ≥ 992px: lưới tối đa 5 ô (1 lớn + 4 nhỏ); > 5 ảnh → ô thứ 5 phủ tối "+{tổng − 4} ảnh"; slider + thumbnail base ẩn trên desktop, giữ nguyên trên điện thoại (`data-role="media"` không đổi nên `product.js` chọn ảnh theo biến thể vẫn chạy) |
| Gallery toàn màn hình | `<product-gallery-viewer>` (mới): `<dialog>` modal (khoá focus, Esc), khoá cuộn, ảnh giữa + trước / sau, bộ đếm "3 / 12", thumbnail đáy, phím ← →, vuốt, phóng to chạm đôi / con lăn + kéo, trả focus, ảnh lớn tải khi mở; giảm chuyển động bỏ hiệu ứng; điện thoại: chạm ảnh slider mở viewer. Không làm trình chiếu / chia sẻ / video / tải về (theo chốt) |
| Ảnh theo biến thể | nghe `product:variant-change`: đổi ô lớn sang ảnh của biến thể |
| Gói quà + lời nhắn | `product-gift-options` trong `product-form` (trang + xem nhanh + sản phẩm nổi bật): chọn kiểu gói (radio) + lời nhắn (≤ 200 ký tự) → line item properties; `add-to-cart` đọc mọi `[data-line-property]` trong `product-component` (thêm getter `properties`, truyền vào `FOX.cart.add` / `buyNow` sẵn hỗ trợ) |
| Set quà gợi ý | `product-gift-set` (mới, chỉ trang sản phẩm): sản phẩm này + món theo tag `set:<handle>`, chọn / bỏ món, tổng tiền, "Thêm cả set" qua `FOX.cart.addMany`; **không** hiện "tiết kiệm" vì không có cơ chế giảm giá thật |

## U.2 File
Mới: `snippets/product-gallery-grid.liquid`, `assets/product-gallery-viewer.js`, `assets/product-gallery-viewer.css`, `snippets/product-gift-options.liquid`, `snippets/product-gift-set.liquid`, `assets/gift-set.js`. Sửa: `snippets/product-gallery.liquid` (include lưới), `snippets/product-form.liquid` (include gói quà, set), `assets/cart-add.js` (properties). Công cụ: `scripts/check-js-syntax.mjs`.

## U.3 Settings
Group `8. Trang sản phẩm`: khối **Gói quà và lời nhắn** (`product_gift_options_show`, `product_gift_wrap_label`, `product_gift_wrap_values`, `product_gift_message_label`) và **Set quà gợi ý** (`product_gift_set_title`, `product_gift_set_button` + hướng dẫn tag). `settings-validate --write`: thêm 6 key, đánh lại số header. `content-prompts/01-san-pham.md` mục 8: gắn tag `set:<handle>`.

## U.4
setting-id gắn tay cho mọi chữ setting mới.

## U.5
`settings-validate` sạch; `check-liquid-blocks` 150 file; `check-js-syntax` hợp lệ (viewer, cart-add, gift-set); ô lời nhắn 16px.

## U.6
**Chưa kiểm tra trên store** — chưa có sản phẩm. Đo ở 07: lưới 2 / 5 / 12 ảnh, viewer (phím, vuốt, phóng to, focus, khoá cuộn), đổi biến thể, thuộc tính gói / lời nhắn trong giỏ, set quà, xem nhanh có khối gói quà, sticky buy.

## U.7
Không bài học mới.
