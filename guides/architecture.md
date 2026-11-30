# Architecture — Haravan Theme Core

Kiến trúc chung cho mọi theme dựng từ `base-theme/`. Quy ước code chi tiết ở `coding-standard.md`, đặc thù Haravan ở
`haravan-guidelines.md`, settings ở `settings-v2-guide.md`.

## 1. Mục tiêu kiến trúc

```text
Haravan settings và objects
        ↓
Liquid templates/snippets render HTML
        ↓
Core markup contracts
        ↓
Reusable Web Components
        ↓
Commerce services / Haravan APIs
        ↓
Theme-specific CSS skin
```

Bốn lớp, ranh giới rõ ràng:

```text
Foundation → UI Components → Commerce Components → Theme Implementation
```

## 2. Cấu trúc deploy Haravan

Mỗi theme là một thư mục phẳng (`base-theme/` hoặc `themes/<tên>/theme/`):

```text
<theme>/
├── assets/       JS, CSS, asset Liquid (.js.liquid, .scss.liquid), vendor, ảnh tĩnh của theme
├── config/       settings_schema.json, settings_data.json (+ settings.html đi kèm bản phát hành, xem dưới)
├── layout/       theme.liquid
├── locales/      translation JSON (nếu dùng)
├── snippets/     mảnh giao diện, component markup, helper render
└── templates/    template theo page type + template thay thế (page.<view>, product.<view>…)
```

- Không tạo `sections/`; không giả định cơ chế Online Store 2.0 của Shopify.
- Settings v2: **`settings_schema.json` + `settings_data.json` là nguồn duy nhất** để chỉnh settings. `base-theme` giữ
  `config/settings.html` y như bản phát hành FOX ActiveWear v2.000 (quyết định của chủ repo); không chỉnh sửa file này,
  không dùng làm nguồn, không thêm key mới vào đó.
- Mọi thứ ngoài thư mục theme (nguồn critical CSS, báo cáo, group definition, công cụ) không đồng bộ lên Haravan.

## 3. Đặt tên và namespace

| Loại | Quy ước | Ví dụ |
|---|---|---|
| Asset dùng chung, không gắn thương hiệu | `cpn-*` | `cpn-slider.js`, `cpn-modal.css` |
| Asset riêng tính năng | tên tính năng, không prefix | `product.js`, `cart-page.css`, `media-progress.css` |
| Snippet component dùng chung | `component-*` | `component-slider-controls.liquid` |
| Snippet riêng tính năng | tên tính năng | `home-slider.liquid`, `product-form.liquid` |
| Class, ID, `data-*`, custom element riêng theme | `fox-*` | `.fox-header`, `data-fox-component`, `<fox-lookbook>` |
| Function public / namespace JS | `FOX*`, `window.FOX` | `FOXInitTheme()`, `FOX.cart` |
| **Key settings** | **theo `settings-v2-guide.md` mục 3.2** — `snake_case` theo domain, **không** prefix `fox_` | `countdown_show`, `slide_1_title` |

`fox` là namespace lõi giữ nguyên cho mọi theme dựng từ base; thương hiệu từng theme thể hiện qua token màu / font /
hình dạng, không qua đổi tên class. Không tạo identifier mới bắt đầu bằng `tyt`, `core-component-*`, `core-foundation-*`,
`core-commerce-*`.

Trước khi thêm file mới: báo đường dẫn, trách nhiệm, caller / load point và có deploy hay không; bàn giao đối chiếu file
dự kiến với file thực tế.

## 4. Layout và typography dùng chung

### 4.1. Container

Chỉ 2 class container: **`.container`** (boxed, max-width 1400px, padding responsive) và **`.container-fluid`**
(full-width). Không tạo container riêng cho từng section (`__inner`, `__wrapper`).

Ngoại lệ — section điều khiển bằng cuộn, `__inner` là sân khấu animation, không phải container: `fox-home-countdown`,
`fox-media-banner`, `fox-scroll-media-text` (xem `scroll-viewport.md`).

### 4.2. Typography section

Class dùng chung trong `section.css` cho phần đầu section: `.fox-section__title`, `.fox-section__subtitle`,
`.fox-section__desc`. Mỗi class đọc token (`--fox-section-title-size`, `-weight`, `-spacing`, `-leading`, `-color`,
`-font`); section override token, không viết lại class.

```css
.fox-product-tabs { --fox-section-title-size: 2rem; --fox-section-desc-size: 0.9375rem; }
@media (min-width: 768px) { .fox-product-tabs { --fox-section-title-size: 2.5rem; } }
```

Tiêu đề / mô tả cấp thẻ (policy card, product card, footer newsletter) không dùng class này.

## 5. Bốn lớp

### 5.1. Foundation

Không biết trang hay giao diện nghiệp vụ: DOM / event helper, focus, scroll lock, breakpoint, định dạng tiền, fetch
wrapper (`http.js`), helper accessibility. Không phụ thuộc slider, cart, product form.

### 5.2. UI Components

Behavior dùng chung: slider, tabs, accordion, drawer / offcanvas, modal, popover, disclosure, quantity input, media,
countdown, sticky. Không biết đang ở trang nào, màu thương hiệu, product object cụ thể. Hero, product carousel và
logo carousel cùng dùng slider core.

### 5.3. Commerce Components

Hiểu domain bán hàng: product card / form, variant selector, mini cart, cart items, search panel, collection filter,
quick view, recently viewed, wishlist. Được compose UI component (mini cart → offcanvas, gallery → slider, product
info → tabs / accordion). Mọi request API qua service chung (`FOX.cart`, `http.js`).

### 5.4. Theme Implementation

Snippet composition, markup theo trang, CSS skin, settings mapping, animation thương hiệu. Không sao chép engine
core để đổi giao diện — dùng CSS custom properties, modifier class, extension, wrapper.

## 6. Nạp asset

```text
Vendor → Foundation → Core components → Commerce components → Theme / page scripts
```

- Đăng ký custom element trong asset JS, không trong snippet.
- Script có thứ tự phụ thuộc dùng `defer`, không `async`.
- Asset riêng trang chỉ nạp ở trang cần.
- CSS chặn hiển thị dùng chung gói vào `assets/critical.css` từ nguồn `src/critical-css/` (`performance.md` mục 4).
  **Không sửa trực tiếp `critical.css`**: sửa nguồn rồi `node scripts/build-critical-css.mjs --theme=… --write`.

## 7. Slider — kiến trúc tham chiếu

```text
Liquid slider markup → slider core (custom element) → Swiper adapter → extension tuỳ chọn
```

- **Core**: khởi tạo Swiper (nơi duy nhất gọi `new Swiper`), breakpoint, navigation, pagination, autoplay, state,
  public API, event, cleanup.
- **Extension**: progress ring, vòng đời YouTube / MP4, content reveal, đồng bộ thumbnail, bộ đếm slide.
- **Lớp theme (hero)**: tiêu đề / mô tả / nút, nguồn media, căn nội dung, style, settings mapping.

## 8. Luồng dữ liệu và state

```text
Haravan object / settings → Liquid chuẩn hoá → HTML ngữ nghĩa → data-* hoặc <script type="application/json"> → JS component
```

- `data-*` cho giá trị nhỏ; JSON script cho object / array. File `.js` thuần không chứa Liquid.
- Không dùng framework state toàn cục. State nằm trong component; chia sẻ qua thuộc tính DOM, custom event, commerce
  service, hoặc một namespace config nhỏ.
- Ví dụ giỏ hàng: service nhận request → `cart:updating` → chuẩn hoá response → `cart:updated` → icon, mini cart, trang
  giỏ cùng đồng bộ.

## 9. Đặt logic ở đâu

| Đặt trong | Khi |
|---|---|
| Liquid | render nội dung, lặp sản phẩm / slide / menu, đọc settings, tạo URL / alt, chọn class ban đầu |
| Core component | interaction, lifecycle, focus, state UI, bọc thư viện ngoài |
| Commerce service | gọi cart / search API, chuẩn hoá response, quản lý request đồng thời |
| CSS / JS của theme | behavior hoặc visual chỉ thuộc một thiết kế, không có use case tái sử dụng |
