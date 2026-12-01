# Unit product-card — Thẻ sản phẩm dùng chung

## U.1 Reference map

Mẫu: thẻ `gc` trong `design/src/kit.js` (dùng ở trang chủ A2 v4, danh mục C, yêu thích, Quà theo mùa, sản phẩm liên quan).

| Chiều | Mẫu | Base (`snippets/product-loop.liquid`, `src/critical-css/product-card.css`) | Quyết định |
|---|---|---|---|
| Structure | ảnh 4:5 bo 18px; nhãn "Có gói quà" góc trái (dạng thẻ treo có chấm); nút kính "+ Thêm nhanh" ngang đáy ảnh; dưới ảnh: tên (serif) + tim yêu thích cùng hàng; giá đỏ + giá gạch | ảnh vuông; 3 nút tròn (yêu thích, thêm giỏ, xem nhanh) hiện khi rê; nhãn tag + hết hàng góc phải; -x% góc trái; chấm biến thể trên ảnh | giữ `product-card`, `add-to-cart`, quick view (`data-action="quickview"`), `wishlist-button`, `product-price-contact`, `product-review-badge`; ngữ cảnh `product-story` **giữ nguyên** 3 nút tròn (bố cục story phụ thuộc); các ngữ cảnh khác dùng mẫu mới. **Điều chỉnh theo user** ("icon trái tim để đó dễ lỗi nhé đổi lại khi hover card sẽ hiển thị góc trái ảnh nhé"): tim yêu thích chuyển lên **góc trái ảnh**, hiện khi rê / focus (luôn hiện trên cảm ứng và khi đã thích), nhãn gói quà trượt sang phải nhường chỗ |
| Visual | nền ảnh sand, tiêu đề serif 19px, giá màu đỏ trầm | — | token theme; -x% chuyển góc phải nền đỏ trầm; nhãn tag (label1/2, hết hàng) xếp dưới nhãn gói quà |
| Behavior | "+ Thêm nhanh" | thêm giỏ / xem nhanh riêng | 1 nút: sản phẩm 1 biến thể → `add-to-cart` thêm thẳng; nhiều biến thể → mở quick view để chọn; hết hàng / giá liên hệ / tắt bán hàng → "Xem nhanh" (không thêm giỏ — đúng core-features 0.1) |
| Motion | — | nút hiện khi rê | nút "Thêm nhanh" trượt lên khi rê / focus; thiết bị cảm ứng luôn hiện; giảm chuyển động thì không hiệu ứng |
| Responsive | — | — | mobile: nút 36px, tên 15px |

## U.2 File sửa

| File | Thay đổi |
|---|---|
| `snippets/product-loop.liquid` | nhãn gói quà; khối `.proloop--quick` (thay 3 nút tròn, trừ story); tim yêu thích cạnh tên (`wishlist_style: 'inline'`); chấm biến thể theo setting; đọc `settings.wishlist_show` trực tiếp (base so `!= false`) |
| `src/critical-css/product-card.css` | khối A2 cuối file (ảnh 4:5, nhãn, nút kính, hàng tên + tim, giá); sửa luật mobile của tên trong lưới (serif 15px) |
| `assets/promotion.js` | bộ chọn nút thêm giỏ trên thẻ nhận cả `.proloop--quick` |
| `assets/critical.css`, `snippets/critical-index-style.liquid` | build lại |

Ngữ cảnh cần xử lý ở unit sau: `home-lookbook` (CSS lookbook đang ẩn `.proloop--actions`; xem lại nút mới), `header-mega` (đã tắt nhãn gói quà).

## U.3 Settings

Group `7. Trang Nhóm sản phẩm` → khối mới **Thẻ sản phẩm**: `product_gift_badge_show` (mặc định bật), `product_gift_badge_label` ("Có gói quà"), `product_card_swatch_show` (mặc định tắt). `settings-validate --write`: thêm 3 key, đánh lại số 2 header, không lỗi.

## U.4 setting-id

`product_gift_badge_label` gắn tay trên nhãn; `product_soldout` có sẵn.

## U.5 Kiểm tra tự động

`settings-validate` sạch; `check-liquid-blocks` 146 file; không custom element mới (`add-to-cart`, `wishlist-button` đã khai báo `display`); `build-critical-css --write` 0 xung đột, `critical.css` 131 KB.

## U.6 Kiểm tra trên trình duyệt

**Chưa kiểm tra** — store chưa có sản phẩm demo (user thiết lập sau). Đo ở 07: thêm nhanh 1 biến thể / nhiều biến thể / hết hàng / giá 0đ / tắt bán hàng, tim yêu thích, nhãn trên ảnh 4:5, mobile.

## U.7 Bài học

Không có bài học mới.
