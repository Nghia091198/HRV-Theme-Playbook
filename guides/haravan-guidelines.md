# Haravan Guidelines

Đặc thù nền tảng Haravan áp cho mọi theme dựng từ `base-theme/`. Kiến trúc chung ở `architecture.md`, settings ở
`settings-v2-guide.md`.

## 1. Cấu trúc bắt buộc

```text
<theme>/
├── assets/
├── config/
├── layout/
├── locales/
├── snippets/
└── templates/
```

- Không dùng `sections/`. Module trang chủ được compose trong `templates/index.liquid` bằng `include` các snippet
  `home-*.liquid` (thứ tự = thứ tự group `6.x` trong settings).
- Header / footer / topbar là snippet (`header.liquid`, `footer.liquid`, `topbar.liquid`) gắn trong `layout/theme.liquid`.

## 2. File có Liquid trong assets

`.js.liquid` / `.scss.liquid` chỉ dùng khi asset thật sự cần dữ liệu Liquid (base hiện có `toast-theme.js.liquid`).
Ưu tiên truyền config qua HTML / JSON payload để JS lõi là `.js` thuần, tái sử dụng được. CSS sinh từ settings in nội
tuyến bằng snippet (`swatch-colors-style.liquid`, `head_styles.liquid` → biến CSS), không tạo `.css.liquid` chặn hiển thị.

### 2.1. Dialect Liquid được hỗ trợ

Dùng cú pháp Liquid Haravan, không dùng dialect Shopify Online Store 2.0.

```text
Được dùng: assign · capture / endcapture · if / elsif / else / endif · case / when / endcase · for / endfor
           unless / endunless · include · comment / endcomment · paginate / endpaginate · form / endform · cycle · layout
Không dùng: {% liquid %} · {% echo %} · {% render %} · {% schema %}
```

Key setting động ghép bằng `capture`:

```liquid
{%- capture title_key -%}slide_{{ index }}_title{%- endcapture -%}
{%- if settings[title_key] != blank -%}…{%- endif -%}
```

Các bẫy Liquid riêng của Haravan (comment vẫn bị phân tích, `replace` chạy regex, `search.terms` đã mã hoá,
`product` toàn cục…): `lessons-learned.md` mục 3.

## 3. Settings

- Nguồn: `config/settings_schema.json` + `config/settings_data.json`. Toàn bộ quy ước (cấu trúc group, header, type, id,
  label, `setting-id`, công cụ kiểm tra) ở **`settings-v2-guide.md`**.
- Không đổi id setting đang có trên store khi chưa có kế hoạch chuyển dữ liệu (mất giá trị merchant đã nhập).
- Key settings **không** prefix `fox_` (`settings-v2-guide.md` mục 3.2).

## 4. Templates

Alternate template theo dạng `<loại>.<view>.liquid`; tên sau dấu chấm là giá trị `view` trong URL
(`product.quick-view.liquid` phục vụ `?view=quick-view`). View riêng của theme dùng tên tính năng không prefix.

Base hiện có:

| Loại | Dùng cho |
|---|---|
| `*.data.liquid` (`cart`, `collection`, `search`), `search.datacombo` | trả mảnh HTML / dữ liệu cho JS |
| `collection.product-tab`, `collection.search-rail` | tab sản phẩm trang chủ, rail sản phẩm trong bảng tìm kiếm |
| `product.quick-view`, `product.product-loop-data`, `product.featured-product` | quick view, mảnh thẻ sản phẩm (lookbook, story, menu…), sản phẩm nổi bật |
| `index.header-mega`, `index.menu-mobile` | mega menu / menu mobile tải trễ |
| `search.smart-product`, `search.smart-article` | trang kết quả tìm kiếm |
| `page.<view>` (`about-us`, `contact`, `faq`, `stores`, `size-guide`, `wishlist`, `fabric-lab`…) | trang template riêng; merchant gán template cho trang trên admin |

Không đổi naming template theo giả định Shopify khi chưa kiểm tra routing Haravan. Trang gán template không tồn tại sẽ
rơi về `page.liquid`.

## 5. Snippets

Snippet là đơn vị composition chính: mục đích rõ, input nhỏ, không mutate global, không đăng ký JS component, không gọi
API, không lặp markup lớn. Prefix theo `architecture.md` mục 3 (`component-*` dùng chung, tên tính năng cho riêng theme).

## 6. Nạp script

Điểm nạp hiện tại:

```text
layout/theme.liquid
snippets/footer-scripts.liquid
snippets/plugins-js.liquid          (thư viện; vùng đã bọc comment phải rà trước khi gỡ — performance.md mục 5)
snippets/shop-optimize.liquid
snippets/shop-config.liquid         (scriptcallafter: script nạp sau khi trang tải xong, vd 3 file giỏ hàng)
snippets/head_styles.liquid / link-css-preload.liquid  (CSS, luôn ghi rõ blocking: true/false)
```

Trước khi thêm script: xác định dependency, có cần mọi trang không, `defer`, thứ tự, có nạp trùng không. Không dùng
`async` cho script phụ thuộc thứ tự.

## 7. Global object

`Haravan`, `window.main` có thể tồn tại. Không mở rộng global tuỳ ý; config mới gom vào `window.FOX`. Không ghi đè
property sẵn có ngoài phạm vi task.

## 8. Commerce API

Mọi request giỏ / sản phẩm / tìm kiếm bám endpoint và response thật đang dùng; không đoán endpoint Haravan.

| Việc | Nơi |
|---|---|
| Giỏ hàng | `cart.js` (`FOX.cart`, lõi duy nhất gọi API giỏ), `cart-add.js`, `cart-root.js` — `lessons-learned.md` mục 4 |
| Fetch dùng chung | `http.js` |
| Mảnh thẻ sản phẩm theo handle | `FOX.loadProductFragment(handle, view)` → `product.product-loop-data` |
| Tìm kiếm | `search-panel.js`, `search-page.js` → `search.data`, `search.smart-*` |

Trước khi refactor API: tìm implementation và caller, xác định response shape và cách báo lỗi, giữ tương thích.

## 9. Ảnh

| Nguồn ảnh | Cách render |
|---|---|
| Setting (`image_picker`) | `{% include 'render-img' with src: '<id setting>' … %}` — hợp đồng trong `image-guide.md` mục 6 |
| Object Haravan (sản phẩm, bài viết, collection) | `img_url` với cỡ phù hợp, `srcset` theo `performance.md` mục 3 |
| Ảnh tĩnh của theme | `'tên-file' \| asset_url` |

Width / height đúng tỷ lệ, alt có nghĩa, hero đầu `eager` + `fetchpriority="high"`, ảnh sau `lazy`, source mobile khi
crop khác. Không dùng ảnh nền CSS cho ảnh nội dung nếu làm mất ngữ nghĩa / SEO.

## 10. Locales

Text UI lặp lại giữa nhiều component / theme (Đóng, Tạm dừng, Phát, Thêm vào giỏ…) nên đưa vào locale. Thêm key: cập
nhật locale mặc định, namespace rõ ràng, không xoá key cũ còn caller.

## 11. Haravan CLI

`<theme>/.haravan-cli_local.json` chứa cấu hình môi trường local: không commit (đã có trong `.gitignore`), không chỉnh
nếu task không yêu cầu.
