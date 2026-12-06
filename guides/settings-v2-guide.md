# Settings v2 Guide — Haravan theme (schema-based)

Tài liệu nội bộ, không deploy. Áp dụng cho mọi theme build theo playbook sau khi bỏ `settings.html`.
Ví dụ trong tài liệu lấy từ theme FOX (`settings_v2/`).

---

## 1. Nguyên tắc nền tảng

| # | Nguyên tắc | Hệ quả |
|---|---|---|
| 1 | `config/settings_schema.json` là **nguồn duy nhất** của giao diện cài đặt | Thêm/sửa setting = sửa schema trực tiếp. `settings.html` (nếu có, như trong `base-theme`) giữ nguyên bản phát hành, không chỉnh, không làm nguồn |
| 2 | `config/settings_data.json` chứa giá trị hiện tại (`current`) | Mỗi `id` trong schema phải có key trong `current`; không giữ key chết |
| 3 | Liquid chỉ đọc setting qua `settings.<id>` / `settings[key]` | Ảnh setting **không** dùng `asset_url`; tên file có đuôi (`.png`, `.jpg`) không còn ý nghĩa |
| 4 | Mọi chữ, ảnh merchant chỉnh được phải bấm được trên preview | Gắn `setting-id` + `setting-type` cho phần tử hiển thị (mục 6) |
| 5 | Trước khi commit: `node scripts/settings-validate.mjs` phải sạch và `npm test` phải pass | Script tự giữ quy tắc header, đồng bộ data, phát hiện key lệch |

---

## 2. Cấu trúc group (menu cấp 1 của editor)

### 2.1. Đặt tên và thứ tự

- Tên group: `N. Tên` — đánh số liên tục 1 → N theo thứ tự hiển thị.
- Group công tắc toàn site / ứng dụng ngoài: bọc `****`, **không đánh số**, ví dụ `**** Tính năng mua hàng & Giá sản phẩm ****`.
- Thứ tự cố định cho mọi theme:

```text
**** Tính năng mua hàng & Giá sản phẩm ****
1. Thiết lập chung          (logo, kiểu chữ, màu sắc, mạng xã hội, popup, thông báo đơn hàng)
2. Các neo icon
3. Đầu trang
4. Chân trang
5. Haravan App
6.x. Trang chủ - <section>  (mỗi section trang chủ là một group, xem 2.2)
7. Trang Nhóm sản phẩm
8. Trang sản phẩm
9. Trang tài khoản
10. Trang danh sách bài viết
11. Trang chi tiết bài viết
12. Trang giỏ hàng & Minicart
13. Trang Tìm kiếm & Dropdown Search
14. Trang nội dung                       (templates/page.liquid)
15+. Trang <tên> [page.<view>]           (trang dùng template riêng, thêm cuối dãy)
```

### 2.2. Trang nhiều section (trang chủ, landing page)

Trang có nhiều section **không** dồn vào một group. Mỗi section là một group riêng, đánh số con theo thứ tự xuất hiện trên trang:

```text
6.1. Trang chủ - Slider banner
6.2. Trang chủ - Danh mục nhóm sản phẩm
6.3. Trang chủ - Banner đa phương tiện
...
6.14. Trang chủ - Câu chuyện mới nhất
```

- Mẫu tên: `<số trang>.<số section>. <Tên trang> - <Tên section>`.
- Tên section mô tả **đúng giao diện hiện tại**, không mô tả hiệu ứng cũ. Khi đổi thiết kế section thì đổi tên và nhãn theo (ví dụ "Nội dung cuộn theo hình ảnh" → "Giới thiệu kèm hình ảnh").
- Một group quá dài (khoảng > 60 setting) nên tách tiếp theo mục lặp (từng slide, từng câu chuyện).

### 2.3. Header bên trong group

Header (`"type": "header"`) chia group thành các khối. Mỗi header là **một khối riêng** trong editor.

**Đánh số theo cấp cha/con** (tối đa 3 cấp). Số chính là nơi lưu cấp:

```text
Cấu hình chung                            ← header chung: không số
1. Mega menu kiểu 1                       ← cấp 1: một phần/section trong group
1.1. CTA                                  ← cấp 2: thuộc Mega menu kiểu 1
1.2. Danh mục 1
1.2.1. Ảnh                                ← cấp 3: thuộc Danh mục 1
2. Mega menu kiểu 2
2.1. Danh mục 1
```

- **Cấp = số đoạn trong số thứ tự:** `2.` là cấp 1, `2.1.` là cấp 2, `2.1.1.` là cấp 3.
- **Khi thêm header mới, chỉ cần viết đúng số đoạn**, giá trị số tuỳ ý (ví dụ `1.1. CTA` để đánh dấu cấp 2). `settings-validate --write` sẽ đánh lại số liền mạch theo vị trí.
- **Đổi cấp một header** bằng cách đổi số đoạn: `2.4. CTA` → `1.1.1. CTA` để đưa CTA thành con của thẻ ngay phía trên.
- **Header không có số** được coi là cấp 1. Cấp con không có cha phía trên sẽ tự hạ về cấp hợp lệ gần nhất.
- **Mục con lặp lại** (CTA của từng thẻ, Danh mục 1…n, Thông báo 1…n, Màu 1…21) phải là **con** của khối chứa chúng, không đặt ngang hàng.

**Header chung không đánh số.** `Cài đặt chung`, `Thiết lập chung`, `Cấu hình chung` luôn hiển thị không số và không chiếm số; mục sau vẫn bắt đầu từ `1.`:

```text
Cài đặt chung                              ← không số
1. Trang trình chiếu 1
1.1. Thiết lập nội dung
2. Trang trình chiếu 2
```

- Khối đầu group (setting chung của cả group) đặt dưới header `Cài đặt chung`. Nếu group có header nhưng khối đầu chưa có, validate tự chèn `Cài đặt chung`. Group không có header nào (ví dụ chỉ vài setting) thì không chèn.
- Header chung bị gộp với header cha thì chỉ phần cha được đánh số: `3. Nhóm icons – Cấu hình chung`.
- Danh sách tên header chung nằm ở `GENERAL_HEADER_TITLES` trong `scripts/lib/settings-v2.mjs`. Dùng đúng một trong ba tên này; tên khác (ví dụ "Thiết lập") sẽ được đánh số như header thường.

**Không để header cha rỗng.** Header cha đứng ngay trước header con mà giữa hai cái không có setting sẽ tạo một khối rỗng làm panel dài. Validate tự gộp thành một header mang số của **phần sâu nhất**:

```text
Nội dung thông báo (cấp 2) + Thông báo 1 (cấp 3)
→ 2.2.1. Nội dung thông báo – Thông báo 1
  2.2.2. Thông báo 2
  2.2.3. Thông báo 3
```

- Header rỗng ở cuối group bị xoá.
- Dấu nối giữa các phần gộp là ` – ` (gạch dài có dấu cách hai bên). Không dùng ký tự này trong tên header thường; muốn có dấu gạch trong tên thì dùng ` - `.

Thứ tự khối trong một section (giữ nhất quán giữa các section):

```text
Hiển thị / chế độ  →  Giao diện (màu, khoảng cách)  →  Media  →  Nội dung  →  Nút / Link  →  Hành vi (tự chạy, thời gian)
```

Mục lặp (slide 1…5, thẻ 1…6) mỗi mục là một header: `3. Trang trình chiếu 1`, `4. Trang trình chiếu 2`…

### 2.4. Paragraph

`"type": "paragraph"` dùng cho hướng dẫn thuộc khối, ví dụ cách tạo trang `page.xxx`, giới hạn số lượng, "bỏ trống để ẩn thẻ". Không dùng paragraph thay cho label.

---

## 3. Setting: type, id, label

### 3.1. Type dùng được

| Nhu cầu | `type` | Ghi chú |
|---|---|---|
| Bật/tắt | `checkbox` | `default: true/false` |
| Chữ một dòng, URL, số | `text` | Số (khoảng cách, giới hạn, thời gian) tạm dùng `text`, ghi khoảng giá trị vào `info` — chờ xác minh editor v2 có type số |
| Chữ nhiều dòng | `textarea` | Mô tả, đoạn văn, mã nhúng |
| Màu | `color` | `default` dạng `#RRGGBB` |
| Danh sách cố định | `select` | `options: [{ value, label }]`, `default` = value |
| Ảnh, file upload (logo, favicon `.png` / `.ico`) | `image_picker` | Không có `default`; giá trị là URL CDN merchant upload. Mọi thứ merchant **chọn file** đều là `image_picker`, không dùng `text` để dán đường dẫn |
| Menu | `link_list` | |
| Nhóm sản phẩm | `collection` | |
| Blog | `blog` | |
| Trang nội dung | `page` | |
| Tiêu đề khối | `header` | `content`, không có `id` |
| Hướng dẫn | `paragraph` | `content`, không có `id` |

Thứ tự khoá trong object: `type`, `id`, `label`, `info`, `options`, `default`.

### 3.2. Đặt id

- `snake_case`, theo domain của section: `hmb_title`, `countdown_btn_url`, `slide_1_title`.
- Mục lặp đánh số ở giữa: `slide_{n}_title`, `faq_{n}_question` — để Liquid ghép key bằng `capture`.
- **Không có đuôi file** cho ảnh: `slide_1_d_image`, không phải `slide_1_d_image.png`.
- Ảnh desktop/mobile: `<prefix>_d_image` / `<prefix>_m_image`.
- Không prefix `fox_` cho key mới.
- `id` là hợp đồng với Liquid và data: đổi `id` phải đổi toàn bộ Liquid + key trong `settings_data.json` cùng lúc.

### 3.3. Label và info

Label tiếng Việt, ngắn, dùng bộ từ thống nhất:

```text
Hiển thị?   Tiêu đề   Tiêu đề phụ   Mô tả   Nội dung   Nhãn nút   Đường dẫn
Hình ảnh    Alt       Màu nền       Màu chữ  Độ mờ lớp phủ (%)   Loại media
```

- `info` cho kích thước ảnh, khoảng giá trị, ví dụ nhập liệu, hành vi khi bỏ trống: `(1600 x 1200px)`, `(0–100)`, `(bỏ trống để ẩn)`.
- Không nhét kích thước/tỉ lệ vào label.
- Label ảnh luôn là `Hình ảnh`, label alt là `Alt`.
- Tiêu đề chính của section chỉ ghi `Tiêu đề`; dùng label cụ thể hơn khi trong cùng khối có nhiều loại tiêu đề.
- Nội dung hiển thị ngoài storefront (default text) viết tiếng Việt, trừ tên riêng/brand.

### 3.4. Contract dùng chung

| Tính năng | Contract |
|---|---|
| Media có video | `select` `<prefix>_media_type`: `type_image` / `type_youtube` / `type_mp4` + 3 setting riêng: ảnh, URL YouTube, URL MP4 |
| Countdown | `countdown_type` (`deadline` / `daily`), `countdown_day`, `countdown_month`, `countdown_year`, `countdown_time` (`HH:MM:SS`) |
| Ảnh thay icon | Chỉ `image_picker` "Hình ảnh" + info kích thước. Không cho nhập id sprite/icon |
| Nội dung dùng chung nhiều trang | Nội dung ở một group gốc; trang khác chỉ có công tắc "Hiển thị?" + info chỉ chỗ chỉnh |

---

## 4. settings_data.json

- Dạng `{ "current": { ... }, "presets": {} }`, JSON 2 dấu cách.
- Mỗi `id` trong schema có đúng một key trong `current`. Thiếu key → `settings-validate --write` tự thêm theo `default`.
- Key không có trong schema và Liquid không dùng → xoá bằng `settings-validate --prune --write`.
- `image_picker` chứa URL CDN merchant upload (dạng `https://file.hstatic.net/<shop>/file/...`). Theme build mới để rỗng; merchant tự upload.

---

## 5. Liquid đọc setting

### 5.1. Ảnh

Mọi ảnh từ setting đi qua `snippets/render-img.liquid`, truyền **id setting** (không đuôi):

```liquid
{%- include 'render-img' with src: 'hmb_d_image', src_mobile: 'hmb_m_image', class: 'fox-hmb__poster-image', alt: settings.hmb_alt, w: '960', h: '540', w_mobile: '576', h_mobile: '864' -%}
```

- `render-img` đọc `settings[src]`; **rỗng thì không render gì**. Tự gắn `setting-id` / `setting-type="image"`.
- **Ngoại lệ — JS điền ảnh vào thẻ có sẵn:** nếu JS của section lấy ảnh từ nguồn khác (ví dụ ảnh sản phẩm) và ghi vào `<img>` có sẵn, thì **luôn render thẻ `<img>`**. Khi setting rỗng, để thẻ không có `src` và đánh dấu (ví dụ `data-lookbook-auto`); JS chỉ ghi vào thẻ có dấu đó, không ghi đè ảnh merchant đã upload:

```liquid
<img {% if look_image != blank %}src="{{ look_image }}"{% else %}data-lookbook-auto{% endif %} alt="…" data-lookbook-image setting-id="{{ look_image_key }}" setting-type="image">
```
- `type: 'tiny'` cho thumbnail/icon (không bọc `<picture>`).
- Ảnh không đi qua `render-img` (CSS background, preload, `<img>` đặc thù) thì dùng trực tiếp `settings.<id>` và kiểm tra `!= blank`:

```liquid
{%- if settings.logo != blank -%}<img src="{{ settings.logo }}" alt="{{ shop.name | escape }}" setting-id="logo" setting-type="image">{%- endif -%}
```

- `asset_url` chỉ dùng cho file tĩnh của theme (JS, CSS, `no_image.jpg`), **không** dùng cho ảnh merchant upload.
- Chưa dùng `srcset` hậu tố `_medium/_large` cho ảnh setting (chưa xác minh CDN file hỗ trợ).

### 5.2. Key động

```liquid
{%- for i in (1..5) -%}
  {%- capture title_key -%}slide_{{ i }}_title{%- endcapture -%}
  {%- if settings[title_key] != blank -%}...{%- endif -%}
{%- endfor -%}
```

- Ghép key bằng `capture` (hoặc `assign 'prefix_' | append: i | append: '_suffix'`).
- Capture ghép key có thể nằm bên trong một `capture` nội dung khác; công cụ đọc đúng capture trong cùng. Vẫn nên ghép key ngay trước chỗ dùng để dễ đọc.

### 5.3. Màu, số, CSS

- Màu và kích thước đi qua CSS variable, luôn có `| default:` để không sinh CSS rỗng:

```liquid
style="--fox-lookbook-bg: {{ settings.fox_lookbook_bg | default: '#ffffff' }};"
```

- Số lưu dạng chuỗi; khi so sánh/tính toán dùng `| plus: 0`.
- Mỗi biến CSS khai báo từ setting phải có CSS dùng tới; biến không dùng = setting không có tác dụng.

---

## 6. setting-id / setting-type (bấm để sửa trên preview)

| Loại | Gắn vào | Ví dụ |
|---|---|---|
| `text` / `textarea` | Phần tử **trực tiếp chứa chữ** của setting | `<h2 class="fox-hmb__title" setting-id="hmb_title" setting-type="text">{{ settings.hmb_title \| escape }}</h2>` |
| `image` | Thẻ `<img>` (render-img tự làm) | `setting-id="logo" setting-type="image"` |
| Key động | `setting-id="{{ biến_key }}"` | `<span setting-id="{{ title_key }}" setting-type="text">{{ settings[title_key] }}</span>` |

Quy tắc:

- `setting-type` trùng `type` trong schema (`text` hoặc `textarea`, ảnh là `image`).
- Chữ in qua biến trung gian vẫn gắn id của setting gốc:

```liquid
{%- assign hero_title = settings.about_hero_title | default: page.title -%}
<h1 setting-id="about_hero_title" setting-type="text">{{ hero_title | escape }}</h1>
```

- **Không gắn** khi giá trị đã bị biến đổi thành thứ khác (handle, URL, số): ví dụ handle sản phẩm qua `split`/`remove` rồi JS thay bằng tên sản phẩm — merchant sẽ tưởng sửa được tên sản phẩm.
- **Không gắn** cho setting chỉ nằm trong thuộc tính (`href`, `style`, `alt`, `data-*`) hoặc trong JS/CSS.
- Chữ nằm trần giữa nhiều phần tử (text + ảnh trong cùng một khối) → bọc `<span>` inline để gắn.
- Chữ đổi theo chế độ (đăng nhập/đăng ký) → chọn key bằng `assign` rồi gắn `setting-id="{{ key }}"` có điều kiện.
- Nút: gắn vào phần tử chứa nhãn (`span.btn__label`), không gắn lên icon.
- Phần tử thay thế khi ảnh rỗng (ví dụ tên shop thay logo) gắn `setting-id` của ảnh đó, để bấm vào vẫn mở ô upload: `<span class="fox-header__logo-text" setting-id="logo" setting-type="image">{{ shop.name }}</span>`.
- Mục lặp trong marquee / slider / tab: mỗi phần tử lặp gắn `setting-id="{{ biến_key }}"`, kể cả khi JS nhân bản nội dung để chạy vòng.

Sau khi viết hoặc sửa một section, **luôn** chạy `settings-annotate-text` và bấm thử từng chữ/ảnh trên preview. Công cụ không phát hiện được 100%: chữ lẫn với icon/phần tử khác trong cùng thẻ và chữ in qua nhánh `if/else` phải gắn tay.

---

## 7. Quy trình làm việc

### 7.1. Thêm setting vào section có sẵn

1. Thêm object vào đúng khối (sau header phù hợp) trong `settings_schema.json`.
2. Dùng trong Liquid (mục 5) và gắn `setting-id` nếu là chữ/ảnh hiển thị (mục 6).
3. `node scripts/settings-validate.mjs --write` → tự thêm key vào data, chuẩn hoá header.
4. `node scripts/settings-validate.mjs` sạch, `npm test` pass, commit.

### 7.2. Thêm section mới cho trang nhiều section

1. Tạo group `6.<n>. Trang chủ - <Tên section>` đúng vị trí trên trang; đánh lại số các group phía sau nếu chèn giữa.
2. Header theo thứ tự khối (mục 2.3); ghi số đúng **cấp** (số đoạn), không cần đúng giá trị — validate tự đánh lại.
3. Liquid + `setting-id` → validate → test → commit.

### 7.3. Viết lại / đổi tên một group

1. Tạo `themes/<tên>/groups/<slug>.json` (theme mới) hoặc `reports/base-theme/groups/<slug>.json` (base) chứa `{ "name": "...", "settings": [...] }`.
2. `node scripts/settings-replace-group.mjs --group=<slug>` (xem trước: id thêm/bớt, lỗi schema).
3. Thêm `--write`, sau đó `settings-validate --prune --write` để dọn data.

Slug = tên group bỏ số, bỏ dấu, nối `-`: `6.12. Trang chủ - Nội dung cuộn theo hình ảnh` → `trang-chu-noi-dung-cuon-theo-hinh-anh`.

### 7.4. Tách group lớn thành nhiều group theo section

Theme mới dựng thẳng theo mục 2.2: mỗi section một group `N.x` ngay từ đầu. Muốn tách một group đã lớn thì tạo các group
con bằng `settings-replace-group` (mỗi group một file định nghĩa) rồi chạy `settings-validate --write`.

### 7.5. Gắn setting-id hàng loạt sau khi viết section mới

`node scripts/settings-annotate-text.mjs` (xem trước) → thêm `--write` → xem `git diff` → sửa tay danh sách `remaining` (chữ lẫn trong khối, chữ đổi theo điều kiện).

`remaining` chỉ dò trên cùng một dòng nên có thể liệt kê cả chỗ đã gắn ở thẻ cha, biến CSS (`--x: {{ settings.y }}`) hoặc giá trị trong JS — các chỗ này bỏ qua. Mục tiêu cuối là bấm thử trên preview, không phải làm rỗng danh sách.

---

## 8. Công cụ

| Lệnh | Việc |
|---|---|
| `npm test` | Test toàn bộ parser, audit, validate, annotate, split |
| `node scripts/settings-validate.mjs` | Kiểm tra schema (id trùng, type lạ, thiếu label, select thiếu option), header, data, Liquid. Exit ≠ 0 nếu có lỗi |
| `… settings-validate.mjs --write` | Chuẩn hoá header, bổ sung key thiếu trong data, format JSON |
| `… settings-validate.mjs --prune --write` | Như trên + xoá key data không còn dùng |
| `node scripts/settings-audit-liquid.mjs` | Báo cáo chi tiết → `<reports>/audit-liquid.json`: key Liquid gọi mà schema thiếu, ảnh còn gọi kiểu cũ, key mồ côi |
| `node scripts/settings-annotate-text.mjs [--write]` | Gắn `setting-id` cho chữ text/textarea (trực tiếp + qua biến alias) |
| `node scripts/settings-replace-group.mjs --group=<slug> [--write]` | Viết lại một group từ `<groups>/<slug>.json` |

Mọi lệnh nhận `--theme=<thư mục theme>`, mặc định `base-theme`. Theme mới: `--theme=themes/<tên>/theme`; khi đó
`<reports>` = `themes/<tên>/reports/`, `<groups>` = `themes/<tên>/groups/`. Với base: `reports/base-theme/` (không commit).

Lib dùng chung (hàm thuần, có test): `scripts/lib/settings-v2.mjs`, `liquid-settings-refs.mjs`, `text-setting-annotations.mjs`, `theme-io.mjs`.

Chuyển một theme cũ dùng `settings.html` sang v2 không nằm trong playbook này; công cụ chuyển đổi (migrate, khôi phục cấp
header) ở repo `D:\Theme_v2` nếu cần làm lại.

---

## 9. Checklist trước khi bàn giao theme

- [ ] `settings-validate` sạch, `npm test` pass.
- [ ] Group đúng thứ tự mục 2.1; trang nhiều section đã tách `N.x`.
- [ ] Header đánh số theo cấp cha/con; mục con lặp lại (CTA, Danh mục n, Thông báo n…) nằm dưới khối chứa nó; không có header cha rỗng.
- [ ] Tên section và nhãn khớp giao diện hiện tại.
- [ ] Label tiếng Việt theo bộ từ chuẩn; ảnh có `info` kích thước.
- [ ] Không còn `asset_url` cho ảnh setting; ảnh rỗng không vỡ layout.
- [ ] Chữ/ảnh hiển thị có `setting-id`; không gắn nhầm lên giá trị đã biến đổi.
- [ ] Đã chạy `settings-annotate-text --write` sau lần sửa Liquid cuối và bấm thử từng section trên preview.
- [ ] Logo chữ (khi chưa có logo) không làm vỡ header với tên shop dài.
- [ ] Mỗi màu/số trong schema có tác dụng thật trên storefront.
- [ ] Data không còn key chết.

---

## 10. Bài học từ lần chuyển FOX

| Vấn đề | Cách tránh |
|---|---|
| Control nằm trong `<div>` thay vì `<tr>` bị bỏ sót khi chuyển đổi | Parser báo `control_outside_row`; theme mới viết thẳng schema |
| Header cha rỗng làm panel dài | Gộp header liền nhau (mục 2.3) |
| Header đánh số phẳng `7. Mega menu kiểu 1`, `8. CTA` → không nhận ra CTA thuộc Mega menu | Đánh số theo cấp (`7.`, `7.1.`); khi chuyển từ `settings.html` phải giữ cấp fieldset/`<h3>`, không làm phẳng |
| `settings.html` đặt CTA ngang hàng với thẻ chứa nó | Rà lại cấp theo ý nghĩa giao diện, không chỉ theo cấu trúc HTML cũ |
| Biến hover của slider dùng nhầm màu thường; biến CSS khai báo nhưng không có CSS dùng | Mỗi setting màu phải thấy tác dụng trên storefront khi test |
| Thẻ Địa chỉ dùng nhầm nút của thẻ khác; nút viết cứng dù schema có setting | Rà schema ↔ Liquid bằng `settings-audit-liquid`; key schema không dùng là dấu hiệu lỗi |
| Form điền sẵn giá trị từ setting không tồn tại | `unknownStaticKeys` trong audit phải rỗng |
| `setting-id` gắn lên handle sản phẩm | Chỉ gắn khi biến qua filter hiển thị (`default`, `strip`, `escape`…) |
| Script chỉ đọc capture ngoài cùng → sót `setting-id` ở marquee, thẻ điểm nổi bật | Đã sửa script (khớp capture trong cùng, có test). Vẫn bấm thử trên preview sau mỗi section |
| Tiêu đề in qua biến trung gian (`assign hero_title = settings.x`) bị sót | Script nhận diện alias; chữ lẫn với icon trong cùng thẻ vẫn phải gắn tay |
| Tên section/nhãn còn mô tả thiết kế cũ ("Nội dung cuộn theo hình ảnh", "Màu chữ chạy") | Đổi thiết kế section thì đổi tên group, nhãn và xoá setting không còn tác dụng cùng lúc |
| Tên shop dài (khi chưa có logo) đẩy lệch header | Logo chữ có `max-width` + 1 dòng + `…`, thu nhỏ trên mobile |
| Favicon `.ico` để dạng `text` (merchant phải tự dán URL), hai ô cùng nhãn "Chọn favicon" | Cả hai là `image_picker`, nhãn ghi rõ định dạng: "Chọn favicon (.png)" / "Chọn favicon (.ico)". Đã sửa ở base theme |
| Bộ phối đồ mất ảnh bên trái sau khi áp "ảnh rỗng không render": JS cần thẻ `<img>` có sẵn để điền ảnh sản phẩm | Trước khi bỏ render ảnh rỗng, tìm trong `assets/*.js` xem có JS nào ghi `.src` vào thẻ đó không (mục 5.1, ngoại lệ) |

---

## 11. Cần xác minh trên Haravan (cập nhật khi có kết quả)

- Editor v2 có type số (`number`/`range`) không → nếu có, đổi các setting số khỏi `text`.
- URL ảnh upload có hỗ trợ hậu tố `_medium/_large/_grande/_1024x1024` không → nếu có, bật lại `srcset` trong `render-img`.
- Giới hạn số group / số setting mỗi group của editor.
