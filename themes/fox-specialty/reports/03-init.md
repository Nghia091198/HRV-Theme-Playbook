# Báo cáo 03 — Khởi tạo theme từ base (FOX Specialty)

Theme: `themes/fox-specialty/theme/` (bản sao `base-theme/` — FOX ActiveWear v2). Commit: `7628d25` (03.1–03.2),
`fa4d647` (03.3), `e543f07` + commit báo cáo này (03.4–03.6).

## 1. Kiểm tra bản sao (03.1)

- `settings-validate`: sạch. `check-liquid-blocks`: 151 file cân thẻ.
- `build-critical-css` (kiểm tra): 0 xung đột cascade; lệch đúng 1 dòng `utilities.min.css` như dự kiến.

## 2. Phần đã gỡ (03.2)

| Tính năng | Lý do | Đã gỡ |
|---|---|---|
| Hướng dẫn chọn size (trang, popup, nút ở trang sản phẩm) | Theme quà tặng không bán theo size (user: bỏ `page.size-guide`) | `templates/page.size-guide.liquid`, `page.size-guide-data.liquid`; `snippets/size-guide-modal.liquid`, `size-guide-panel.liquid`; `assets/size-guide.css`, `size-guide.js`, `page-size-guide.css`; include ở `layout/theme.liquid`; script ở `footer-scripts.liquid`; CSS ở `head_styles.liquid`; nút size ở `product-swatch.liquid`; nhánh mở popup ở `product-info-tabs.liquid` (ô hỗ trợ giờ chỉ là link); rule `.fox-product__size-guide-trigger` (`product.css`); 2 icon size (`svg-cache.liquid`) |
| Section so sánh ảnh trước / sau (trang chủ) | User chốt bỏ | `snippets/home-image-compare.liquid`; `assets/image-compare.css`, `image-compare.js`; include ở `index.liquid`; script, CSS; selector trong `src/critical-css/style-index.css` (nguồn) |

Settings: xoá group `6.13. Trang chủ - So sánh hình ảnh`, `20. Trang hướng dẫn chọn size [page.size-guide]`, khối
`1. Hướng dẫn chọn size` của group `8. Trang sản phẩm`; đánh lại `6.14 → 6.13`, `21 → 20`. `settings-validate --prune
--write` xoá 41 key data (`image_compare_*`, `size_guide_*`, `sgp_*`). `qc-theme-audit`: file không được gọi
(`list-category.css`, `scroll-media-text.css`, `hex-to-rgb.liquid`) trùng y hệt base → không có file mồ côi mới.

## 3. Token đã đổi (03.3)

| Key (schema default + data) | Base | FOX Specialty |
|---|---|---|
| `base_font` | Mulish | **Be Vietnam Pro** (thêm vào danh sách) |
| `base_font_title` | Mulish | **Playfair Display** (thêm vào danh sách) |
| `theme_color` | #1B2631 | #244B3C (xanh thông) |
| `theme_bg_color` | #F5F5F5 | #F7F4EC (ivory) |
| `theme_text_color` | #1B2631 | #34352F (charcoal) |
| Nút 1 `theme_btn_bgcolor` / `textcolor` / hover | #1B2631 / #FFF / #FFF / #1B2631 | #8C343B / #FFF / #244B3C / #FFF |
| Nút 2 `theme_btn_bgcolor_2` / `textcolor_2` / hover | #1B2631 / #FFF / #FFF / #1B2631 | #B48A4B / #FFF / #244B3C / #FFF |

`snippets/head_styles.liquid`: fallback font mới; tên font trong ngoặc kép; font tiêu đề có chân (Playfair, Tinos,
Noticia Text, Spectral, Roboto Slab) fallback `Georgia, "Times New Roman", serif`; sửa fallback màu nút của base (hex
không ngoặc kép); `--color-border` #DED8CA; thêm `--fox-color-sand` #EDE6D6, `--fox-color-gold` #B48A4B; bo góc
`--radius-sm` 6px, `--radius-md` 18px, `--radius-lg` 28px.

## 4. Logo, favicon, ảnh chia sẻ (03.4)

- `design/images/README.md`: `logo` ← `fox-specialty-ngang-mau-header@2x.png`, `favicon` ← `favicon-32.png`,
  `share_fb_home` ← `fox-og-share-1200x630.png` (upload ở 06.6).
- Ảnh chia sẻ chuyển từ file tĩnh `assets/share_fb_home.png` (base đọc bằng `asset_url`, sai quy ước settings v2) sang
  setting `image_picker` **`share_fb_home`** (1. Thiết lập chung → 1.3. Ảnh chia sẻ mạng xã hội). `snippets/fb-open-graph-tags.liquid`
  đọc `settings.share_fb_home`, bỏ trống thì không in `og:image`. Đã xoá `assets/share_fb_home.png`. Base-theme còn lỗi
  này (chưa sửa ở base).

## 5. Critical CSS (03.5)

Build `--write`: `critical.css` 125 KB, `critical-index-style.liquid` 6 KB, 0 xung đột, kiểm tra lại không lệch. Purge
chỉ theo code theme → **build lại ở 06.7** khi có nội dung store.

## 6. Tính năng chuẩn giữ nguyên

Theo `guides/core-features.md`: popup đăng ký nhận tin, thông báo đơn hàng gần đây, nút liên hệ nổi, mini cart, quick
view, wishlist (cả chia sẻ danh sách), tìm kiếm thông minh, công tắc `shop_buying` / `shop_price_show`, 6 khối
"1. Thiết lập chung". `page.fabric-lab` giữ để làm trang Quà theo mùa.

## 7. Việc hoãn sang giai đoạn sau

| Việc | Giai đoạn |
|---|---|
| Giao diện từng trang / section theo mẫu chốt (header, footer, card, trang chủ…) — hiện vẫn là giao diện base với màu / font mới | 05 |
| Group settings mới: Mix quà (6.x), trang Soạn giỏ quà, trang Quà theo mùa đổi tên từ "công nghệ chất liệu"; sắp lại group 6.x theo `design/sections.md` | 04 |
| Đăng ký Mix quà / Soạn giỏ quà vào `guides/core-features.md` | 04–05 |
| Gói prompt ảnh setting cho Codex (`content-prompts/05-banner-anh-setting.md`) | 04.5 |
| Upload logo / favicon / ảnh setting; build lại critical CSS với content corpus | 06 |
| Chưa kiểm trên store / trình duyệt: hiển thị font Google mới, màu nút, bo góc | 03 gate (user xem) / 07 |
