# Lessons Learned — lỗi đã gặp, đừng lặp lại

Rút từ FOX Fashion và FOX ActiveWear. Đọc trước khi code một trang / section mới; **ghi thêm bài học mới vào đây** ngay
trong lượt phát hiện (giai đoạn bàn giao của playbook bắt buộc rà file này).

Việc phát hiện ở theme này nhưng cần sửa lại ở theme khác (vd FOX ActiveWear) ghi vào `backport-fox-activewear.md`.

Bài học riêng về settings v2 (cấu trúc group, header, `setting-id`, ảnh) nằm ở `settings-v2-guide.md` mục 10; bài học
hiệu năng ở `performance.md`.

---

## 1. Dữ liệu

- **Không dựng dữ liệu mẫu trong Liquid.** Không viết cứng link video / ảnh mẫu (nhất là từ shop / CDN khác), handle
  sản phẩm / collection / bài viết mẫu, nội dung giả (tên, giá, đánh giá). Thiếu dữ liệu thì **ẩn phần tử** (`!= blank`).
  `default` trong schema không trỏ tới link bên ngoài; chữ mặc định (tiêu đề, nhãn nút) thì được.
- **Ô nhập sản phẩm là "Đường dẫn sản phẩm"** (dễ copy từ trình duyệt); Liquid tự cắt handle, nhập handle trần vẫn chạy:
  ```liquid
  {%- assign product_handle = settings[product_key] | split: '/products/' | last | split: '?' | first | split: '#' | first | remove: '/' | strip -%}
  ```
  Đổi nhãn ô cũ ("Handle sản phẩm") thì giữ nguyên key để không mất dữ liệu shop.
- **Dữ liệu hiển thị cho khách** (đơn gần đây, số người mua, thời gian) phải từ dữ liệu thật; không sinh ngẫu nhiên.
- **Dữ liệu tải từ asset của theme / shop khác** (`//theme.hstatic.net/<shop khác>/…`): file bị xoá là trang hỏng (từng
  làm trống ô Quận / Phường ở trang Địa chỉ). Dữ liệu tĩnh đặt trong `assets/` của theme; tải lỗi thì ẩn phần phụ thuộc,
  không chặn người dùng.
- **Danh sách chữ gọi theo chỉ số** (`'A;B;C' | split: ';'` rồi `{{ list[13] }}`): thêm / bớt một câu lệch mọi chỉ số.
  Viết thẳng chữ tại chỗ dùng (chữ merchant cần đổi thì đưa vào settings).

## 2. Settings trong Liquid

- **Checkbox đọc trực tiếp**, không so với `false` / `true`:
  ```liquid
  {%- if settings.about_hero_show -%}            ✅
  {%- if settings.about_hero_show != false -%}   ❌
  {%- unless settings.about_hero_show -%}        ✅ (phủ định)
  ```
  Muốn mặc định bật thì `"default": true` trong schema; không dùng `!= false` để giả mặc định bật.
- **Select phải so sánh giá trị** (`== 'group'`): chuỗi bất kỳ (kể cả `"full"`) là "đúng" trong `{% if %}`. Đổi checkbox
  sang select thì vẫn nhận giá trị `true` cũ để không đổi hành vi shop đang dùng.
- **Favicon `.ico` giữ type `text`** (`ico_favicon`): `image_picker` của Haravan chưa cho up file `.ico`. Chỉ favicon
  `.png` (`favicon`) là `image_picker`. Đừng "chuẩn hoá" `ico_favicon` sang `image_picker` — đã thử và phải revert.
- **Setting mới chỉ có giá trị** sau khi đồng bộ `settings_data.json` **hoặc** merchant bấm Lưu một lần. Tính năng "không
  thấy trên store" thì kiểm tra điều này trước khi nghi code.

## 3. Liquid trên Haravan

- **Thẻ Liquid trong `{% comment %}` vẫn bị phân tích**: viết `{% paginate … %}` trong comment làm cả file lỗi
  (`ThemeSyntaxError`). Comment chỉ ghi chữ thường.
- **`search.terms` đã mã hoá HTML** (`á` → `&#225;`): in thẳng, không `| escape` / `| url_encode` thêm. Cần chuỗi đã giải mã
  thì đọc từ `data-*` phía trình duyệt.
- **Phân trang hiện chữ `&hellip;`**: với phần không phải link trong `paginate.parts`, `part.title` là thực thể HTML;
  `| escape` in nguyên văn. Phân biệt trang hiện tại (`part.title == paginate.current_page`), còn lại in ký tự `…`.
- `replace`, `replace_first`, `remove_first` chạy theo **regex** (DotLiquid): với nội dung tuỳ ý dễ khớp sai, hỏng markup.
  Dùng `split` + ghép lại.
- Trên trang sản phẩm, `product` là biến toàn cục: `assign product = item` không thay được; vòng lặp phải là
  `for product in items`.
- **Dấu `{` `}` trong chuỗi Liquid làm hỏng cả file** (`ThemeSyntaxError`, cả trang giỏ trắng): `{{ '{' }}`,
  `prepend: '{'`… `unit-check` không bắt được lỗi này. Cần JSON thì ghép các cặp `"key":"value"` trong Liquid, in vào
  `data-*` (`| escape`), phía JS bọc `{…}` rồi `JSON.parse`. Sửa snippet dùng chung (cart-content, header…) thì mở lại
  trang trên store ngay sau khi watcher đẩy.
- Nhánh CSS / logic theo template so khớp **chính xác** tên template (trang gán template không tồn tại sẽ rơi về
  `page.liquid`).

## 4. Giỏ hàng

- **3 file JS, mỗi file một vai trò** (nạp sau khi trang tải xong qua `scriptcallafter` trong `shop-config.liquid`):

  | File | Vai trò |
  |---|---|
  | `cart.js` | Lõi `FOX.cart`: gọi API, thêm / sửa / xoá / ghi chú, render từ `/cart?view=data`, event `cart:changed`; lớp tương thích `FOX.cartAction`. Không thao tác DOM component |
  | `cart-add.js` | `<add-to-cart>`: nút thêm giỏ / mua ngay |
  | `cart-root.js` | `<cart-root>` (danh sách, số lượng, đổi phân loại) + `<mini-cart>` |

  Logic giỏ hàng mới đặt vào đúng 1 trong 3 file; không tạo file giỏ hàng mới.
- **Thuộc tính giỏ hàng**: muốn xoá thì gửi rỗng (`attributes[Key]=`); không ghi chuỗi "mặc định" (vd "Giao khi có hàng")
  vào đơn.

- **Checkout Haravan hiện mọi cart attribute, kể cả khoá bắt đầu bằng `_`** (khác Shopify): khách thấy nguyên văn
  `_gb Tên: 1178…:1,…`. Attribute chỉ dành cho nội dung **người đọc được** (ghi cho kho / khách). Dữ liệu máy (mã biến
  thể, số lượng theo nhóm…) lưu `localStorage` theo tên nhóm; phần nhóm trong giỏ do JS dựng lại sau mỗi lần render
  (`FOX.giftBasket.group`), trình duyệt mất dữ liệu thì chỉ mất phần gom nhóm, dòng attribute đọc được vẫn còn.
- **Giỏ trống: kiểm tra bằng `cart.item_count == 0`**, không dùng `cart.items.size == 0` (giỏ rỗng trên Haravan làm
  điều kiện này sai, khối "chỉ hiện khi giỏ trống" biến mất).

## 5. CSS và layout

- **Quick view dùng lại form sản phẩm nhưng không có `.fox-product--page`**: style nút viết theo `--page` không áp vào quick
  view, nút "Mua ngay" rơi về style gốc (chữ trắng trên nền trong suốt). Mỗi khi chỉnh nút mua ở trang sản phẩm, kiểm tra
  luôn quick view (`.fox-product--quickview`).
- **Phần tử `position: absolute` là con của grid**: nếu còn `grid-row` / `grid-column` thì khung định vị là ô grid, không phải
  cả thẻ → đặt `grid-area: auto` khi chuyển nó sang absolute.
- **Custom element mặc định `display: inline`**: thẻ tự đặt mang nền / viền / padding / bo góc chỉ được vẽ thành mảnh rời
  theo dòng chữ. Mọi custom element làm khung phải khai báo `display`. Rà: `node scripts/audit-custom-element-display.mjs`.
- **Grid chứa slider làm tràn trang (≈33 triệu px)**: cột `auto` co theo Swiper. Grid / cột chứa slider dùng
  `grid-template-columns: minmax(0, 1fr)` và `min-width: 0`.
- **`!important` trên bộ chọn toàn cục** (`*`, `html`…) đè mọi component (từng làm mất toàn bộ `box-shadow`). Chỉ dùng khi
  bắt buộc, ghi lý do tại chỗ.
- **Icon `<use>` lệch góc trái trên**: symbol trong `svg-cache.liquid` có sẵn width / height; `<svg>` ngoài **phải có đúng
  `viewBox` của symbol** (`<svg class="icon-svg" viewBox="0 0 14 14"><use xlink:href="#ic-times"></use></svg>`). Đo
  `getBoundingClientRect()` của `<use>`, không đo `<svg>`.
- **Ô nhập văn bản ≥ 16px trên thiết bị cảm ứng** (tránh iOS tự zoom); autofill giữ nền theme. Rà:
  `node scripts/audit-form-controls.mjs`.
- **Nút trong khối mới dùng hệ nút của theme** (`btn btn-primary|btn-secondary` + `button-effect`), không tự đặt màu.
- **Đổi một link sang `.btn` thì rà rule nhắm `.btn` trong cùng khung**: minicart ActiveWear có
  `.fox-mini-cart__actions .btn { order: -1 }` (mobile, để Thanh toán lên trên); "Xem giỏ hàng" thành `.btn` cũng bị đẩy
  lên. Rule kiểu này nhắm bằng `data-role` / class riêng (`[data-role="checkout"]`), không nhắm `.btn` chung.
- **Chân giỏ `position: sticky` trên nền kính trong suốt** (ActiveWear) phải có nền gần đặc + `backdrop-filter`; nền
  `rgb(0 0 0 / 12%)` để lộ danh sách đang cuộn phía dưới.
- **Tên shop dài khi chưa có logo** đẩy lệch header: logo chữ có `max-width`, một dòng, `…`, thu nhỏ trên mobile.

- **Tiêu đề section sản phẩm/bài viết ngoài trang chủ dùng một chuẩn chung**: "Sản phẩm liên quan", "Sản phẩm đã xem",
  "Thường mua kèm", "Bài viết liên quan"… (không tính sidebar) đều là
  `class="fox-section__title fox-section__title--related"`. Kích thước lấy từ token `--fox-related-title-size`
  (`clamp(2rem, 3vw, 2.5rem)`, ≤ 992px là `1.8rem`) và `--fox-related-title-weight` (500) trong
  `src/critical-css/section.css`; chuẩn tham chiếu là "Sản phẩm đã xem" ở trang collection. Không đặt `font-size` /
  `font-weight` riêng cho từng trang (từng có "Thường mua kèm" ở giỏ to 42px, "Bài viết liên quan" 28px, mỗi chỗ một cỡ).
  Section mới loại này chỉ thêm modifier, không viết lại cỡ chữ.
  Rule chung kiểu `:is(.fox-blog, .fox-cart-page …) :is(h1, h2, h3)` có độ ưu tiên cao hơn `.fox-section__title`: phải
  loại modifier ra (`:not(.fox-section__title--related)`), và đo `font-weight` thật trên store chứ không chỉ cỡ chữ.

## 6. Hành vi và tương tác

- **Giá 0đ ở khối tự viết**: loop sản phẩm đã đổi 0đ → "Liên hệ" nhưng lookbook, thẻ hero, sidebar blog, hộp quà, meta
  SEO in thẳng `| money` → hiện "0đ". Khối mới in giá phải theo quy tắc `core-features.md` (Giá & Liên hệ), rà bằng grep
  `| money` trước khi giao.
- **Nội dung đi theo phân loại**: danh sách "bên trong hộp" là setting tĩnh nên đổi Hộp 4/6/9 món không đổi món. Dữ liệu
  khác nhau theo phân loại phải có cột phân loại trong setting (vd cột 5 `Hộp 6 món, Hộp 9 món`), render sẵn và JS chỉ
  bật/tắt `hidden`; phần tử có `display` riêng cần thêm `[hidden] { display: none; }`.
  Mọi chỗ hiển thị cùng dữ liệu đó (danh sách, chip trên ảnh…) phải đổi theo; chỗ có số ô cố định thì hiện N món đầu +
  ô "+M món khác", để khách thấy số món khớp với phân loại đang chọn.
- **Nút phụ trong thẻ là `<button>`** (vd "Xem nhanh" trong ô món của mix quà): không lồng vào nút chính; đặt cạnh nút
  chính trong cùng `li` và định vị tuyệt đối, giữ chỗ bằng `padding` + tên sản phẩm cố định 2 dòng để link nằm ngay dưới giá.
- **Phần tử bám theo chuột**: di chuyển bằng `transform`, ghi một lần mỗi khung hình (`requestAnimationFrame`),
  `pointer-events: none` khi đang bám.
- **Popup / thông báo nổi**: ghi mốc `localStorage` khi **hiện** (không đợi đóng), hoãn khi có `dialog[open]`, không chồng
  lên nhau, chỉ mở sau tương tác đầu tiên.
- **Cookie do thư viện ngoài cũng ghi** (vd `googtrans`): không dùng làm nguồn lựa chọn của khách; lưu lựa chọn trong
  cookie riêng (`fox_lang`).
- **JS điền ảnh vào `<img>` có sẵn** (vd lookbook lấy ảnh sản phẩm): luôn render thẻ `<img>` dù setting rỗng; JS chỉ ghi vào
  thẻ được đánh dấu, không ghi đè ảnh merchant upload (`settings-v2-guide.md` mục 5.1).

## 7. Ảnh

- **Ảnh trang trí qua `render-img`**: dùng `decorative: true`; `alt: ''` **không** cho alt rỗng (helper đổi rỗng thành tên
  shop). Ảnh là nội dung duy nhất của link thì phải có alt thật.
- Không dùng biến trung gian dùng chung (`media_class`, `media_sizes`…) giữa nhiều ảnh: giá trị ảnh trước dính sang ảnh
  sau. Truyền trực tiếp vào `render-img` tại từng chỗ.
- Ảnh nền CSS từ setting: chỉ gán biến khi có giá trị; CSS luôn có dự phòng `var(--bien, none)` (biến thiếu làm hỏng cả
  khai báo `background`, mất cả gradient đi kèm).

## 8. Quy trình

- **Kiểm thử bằng bản dựng lại phải nạp đủ CSS nền** (`utilities.min.css`, `style-global`); thiếu thì kết quả khác store.
- **File JS trên CDN Haravan có thể giữ bản cũ** sau khi đồng bộ: kiểm tra file thật trên store (`cache: "no-store"`)
  trước khi kết luận code mới không chạy.
- **Sửa file build trực tiếp mà quên nguồn** (từng sửa `critical.css` không sửa `src/critical-css/`): lần build sau mất
  thay đổi. `build-critical-css` chế độ kiểm tra báo `drift` khi nguồn và file build lệch nhau.
- **Không tuyên bố "đã kiểm tra trên store"** khi chưa đo; ghi rõ phần chưa kiểm tra.
- **CLI liên kết theo thư mục** (`.haravan-cli_local.json`): theme dựng ở `themes/<slug>/theme/` phải có file liên kết
  riêng; sync từ `base-theme/` lên cùng theme id sẽ ghi đè code theme mới. Kiểm tra file này trước khi nhờ user đẩy.
- **Watch chỉ đẩy file thay đổi sau khi bật**: thay đổi có từ trước phải push một lần (hoặc ghi lại file); file đã xoá ở
  local trước đó vẫn còn trên store, cần xoá tay — lập danh sách bằng cách so thư mục theme với base.
- **`git diff` trong shell Linux phình cả file** vì file trên ổ Windows là CRLF còn git lưu LF (git Windows tự chuẩn hoá
  khi commit qua `unit-check`). Xem thay đổi thật bằng `git diff --ignore-cr-at-eol` hoặc stat của commit; không đổi kiểu
  xuống dòng hàng loạt để "sửa".
- **Sửa file bằng Python giữ nguyên CRLF**: `Path.read_text()` / `write_text()` đổi CRLF thành LF cả file. Đọc / ghi bằng
  `open(path, newline='')` và thay theo kiểu xuống dòng đang có.
- **Đồng bộ code không đổi cài đặt đã lưu trên store**: font, màu, topbar… vẫn là giá trị cũ cho tới khi đẩy
  `settings_data.json` hoặc chỉnh trong editor. Đo màu / font trên store chỉ có nghĩa sau bước đó.
- **Ảnh review theme khi đăng bán trên Haravan** (2 ảnh, phần đầu trang chủ): desktop **772×1500**, mobile
  **469×1200** (JPG). Cách chụp nhanh, làm một lần, không chụp từng khối:
  1. Trước khi chụp kiểm dữ liệu demo trên shop: logo header / footer đúng theme (không còn ảnh store khác),
     sản phẩm ở hero và khối đầu có giá thật (giá 0đ sẽ hiện "Liên hệ").
  2. Desktop: giả lập viewport 1280 rồi `html { transform: scale(...) }` để cả trang lọt khung chụp; mobile: viewport
     375×812. Ẩn nút nổi, popup đơn hàng, cursor; header bám đầu trang đổi sang `position: absolute` để không lặp.
  3. Cuộn hết một lượt cho ảnh lazy tải xong, rồi chụp từng màn hình chồng mép nhau và ghép (dò độ lệch bằng so
     khớp điểm ảnh, không tin `scrollY`).
  4. Cắt về đúng 772×1500 / 469×1200 tính từ đầu trang. Không cần cả nửa trang — user cắt lại 3 lần mới chốt cỡ này.

## 9. Tích hợp app bên ngoài (Embedify)

Embedify (app của user) chèn block sản phẩm vào bài viết / trang / mô tả sản phẩm. Ở chế độ "Theo theme", block dùng
chính thẻ `product-loop` của theme và app ghi lượt xem chi tiết, thêm giỏ, mua ngay. Hợp đồng đầy đủ:
`themes/fox-specialty/ARCHITECTURE.md` mục "Hợp đồng với Embedify" (commit `33f285d`). Khi user nhắc "sync app",
"Embedify", "hợp đồng tích hợp" → đọc mục đó trước.

- **Nguyên tắc: chỉ THÊM, không đổi hành vi theme** (giỏ nhanh, khuyến mãi, số lượng header, mua ngay giữ nguyên).
  Không thêm `?`/`#` vào link sản phẩm, không đổi giao diện thẻ.
- **Các điểm theme đang cung cấp cho app** (đổi tên / xoá / đổi định dạng phải báo user trước):

  | Điểm | File |
  |---|---|
  | View `search.embedify-loop` (layout none, `paginate … by 50`, mỗi thẻ bọc `data-emb-product-id`, cả cụm `data-emb-cards`) | `templates/search.embedify-loop.liquid` |
  | Khai báo `<script type="application/json" id="embedify-theme">` một dòng, include ngay sau `head_styles` | `snippets/embedify-theme.liquid`, `layout/theme.liquid` |
  | `<product-card data-variant-ids="…">` | `snippets/product-loop.liquid` |
  | `FOX.cartAction.addToCart / buyNow` | `assets/cart.js` |
  | `cart:added` phát khi thêm **thành công**, kể cả mua ngay (`detail.buyNow: true`, phát sau `rawAdd`, trước `runBeforeCheckout`) | `assets/cart.js` |
  | Giỏ nhanh bỏ qua `cart:added` có `buyNow` (không chớp lên trước khi sang thanh toán) | `assets/cart-add.js` |

- **Đổi giao diện `product-loop` → tăng `"version"`** trong `embedify-theme.liquid` để app làm mới bộ đệm thẻ.
- **Script thẻ sản phẩm phải nạp trên article, page, product** (`product-card.js`, `quick-view.js` + `quick-view-modal`,
  `wishlist.js`, `http.js`, `toast.js`, `cart.js`, `cart-add.js`). Hiện nạp trên mọi template; tách theo template thì
  phải giữ đủ 3 loại này.
- **App lỗi không được làm hỏng theme**: listener của app ném lỗi / treo, hook trước thanh toán lỗi, gọi `FOX.cartAction`
  sai dữ liệu → theme vẫn thêm giỏ, mở giỏ nhanh, sang thanh toán bình thường; không phát `cart:added` khi thêm thất bại.
  Bước kiểm tra trước thanh toán (`FOX.cartCheckoutHooks`) **treo** thì "Mua ngay" / nút Thanh toán treo theo: theme
  chờ mỗi bước tối đa `CHECKOUT_HOOK_TIMEOUT` (5 s), bỏ qua phần tử không phải hàm, thay `cartCheckoutHooks` sai kiểu
  bằng mảng. Đã có ở cả hai theme: `tests/fox-activewear/embedify-failure.test.mjs` và
  `tests/fox-specialty/embedify-failure.test.mjs` (13 ca mỗi bên).
  Khoá bằng `tests/fox-specialty/embedify-contract.test.mjs` (17 ca, `npm test`) — sửa `cart.js`, `cart-add.js`,
  `product-loop`, `footer-scripts`, `shop-config` hay `layout/theme.liquid` thì chạy lại.
- **Tự kiểm trên store**: `/search?q=filter=(((id:product in <id1>,<id2>)))&view=embedify-loop&themeid=-1` trả đủ thẻ
  bọc `data-emb-product-id`; `<head>` có `#embedify-theme` JSON hợp lệ; bấm Mua ngay → sang `/checkouts/…`, giỏ nhanh
  không mở; bấm Thêm vào giỏ → giỏ nhanh mở. Thử xong trả giỏ test về như cũ.
- **Port sang theme khác** (vd FOX ActiveWear): chép đúng 6 điểm trên + file test, đổi `"family"` nếu khác dòng theme.


## 10. Form và input

- **Trường bắt buộc phải nhìn thấy được**: mọi `input` / `select` / `textarea` có `required` phải có dấu `*` cạnh nhãn.
  Không gõ tay `*` vào từng nhãn: dùng một rule chung trong critical CSS (`src/critical-css/style-global.scss.liquid`),
  dấu tự hiện theo thuộc tính `required`:

  ```css
  .fox-floating-field:has(> :is(input, textarea, select):required) > label::after,
  .fox-account-field:has(:is(input, textarea, select):required) > label::after,
  .fox-cart-field:has(> :is(input, textarea, select):required) > .fox-cart-field__label::after {
      content: ' *';
      color: var(--fox-required-color, #8C343B);
  }
  ```

  - Nền tối (thẻ đăng nhập / đăng ký, mini account) đặt `--fox-required-color` sáng hơn; nhãn nổi nền trắng thì đổi lại
    màu đậm (`:focus` / `:not(:placeholder-shown)` + `label::after`).
  - Form chỉ có placeholder, không có nhãn hiện (vd trang liên hệ): thêm ` *` vào cuối placeholder.
  - `select` có option rỗng làm nhãn (vd Quận/Huyện, Phường/Xã): thêm ` *` vào chữ option đó.
  - Form một ô (newsletter, tìm kiếm) không cần `*`.
  - Kiểu nhãn mới (class khác 3 class trên) → thêm selector vào rule chung, không viết rule riêng.
- **Rà khi xong một form / trang có form**: `grep -rn "required" snippets templates`, mở từng form trên store, đối chiếu
  mọi ô `required` đều có `*`; nhãn nổi không bị chồng chữ gợi ý (ô dùng nhãn nổi phải có `placeholder=" "`, gợi ý định
  dạng như `mm/dd/yyyy` đưa vào nhãn).
- **`select` trên nền tối**: danh sách option mở ra do trình duyệt vẽ, lấy nền từ `select` (nền trong suốt → xám đen
  trên Windows) và chữ từ `option` → chữ tối trên nền tối, không đọc được. Rule chung trong critical CSS:
  `select option { color: #34352F; background-color: #fff; }` (+ `option:disabled` mờ). Không đặt màu option riêng lẻ
  theo từng form trừ khi muốn khác màu chung. Mũi tên mặc định của `select` thay bằng SVG theo màu theme
  (`appearance: none` + `background-image`, chừa `padding-right`).
- **Checkbox / radio**: không để checkbox gốc của trình duyệt (ô nhỏ xám, không theo màu theme).
  - Rule chung `:where(input[type="checkbox"], input[type="radio"]) { accent-color: <màu nút chính> }` cho mọi ô sót.
  - Ô nằm trên nền tối hoặc cần đúng design: bọc `<label>` quanh ô + chữ (bấm chữ cũng chọn được), `appearance: none`,
    tự vẽ ô và dấu tick (`::after`), có trạng thái `:checked`, `:hover`, `:focus-visible`.
  - Ô Haravan tự sinh (vd `{{ form.set_as_default_checkbox }}` ở sổ địa chỉ) không có label → tự bọc
    `<label class="fox-account-check">…<span>chữ</span></label>` trong template.
- **Rà khi xong một trang có form** (gộp với mục `*` ở trên): mở thử **từng `select`** (xem danh sách option đọc được
  không), bấm **từng checkbox / radio**, điền tự động một lần — trên cả nền sáng và nền tối (popup, thẻ tài khoản, giỏ).
- **Autofill của trình duyệt** tô nền riêng: luôn khai báo `:-webkit-autofill` (`-webkit-box-shadow: 0 0 0 1000px <màu nền>
  inset` + `-webkit-text-fill-color`) theo đúng màu nền form của theme. Màu chép từ theme khác (vd xám đen ActiveWear)
  sẽ lộ ra khi khách để trình duyệt điền sẵn — kiểm bằng cách điền form một lần rồi mở lại.

## 11. PageSpeed (chi tiết ở `performance.md`)

- **Preload phải khớp thứ đang hiển thị.** Theme sao từ base giữ preload ảnh slider (`slide_1_*`, PNG,
  `fetchpriority=high`) dù trang chủ dùng hero → mobile LCP 7,4 s, điểm 67. Khi đổi bố cục / gỡ khối của base, rà
  `head_preload.liquid` cùng lúc; preload ảnh LCP bằng `imagesrcset` khớp thẻ ảnh.
- **Ảnh upload trong Files resize được bằng hậu tố cỡ** (`_grande`, `_1024x1024`…). Ảnh setting lớn truyền `sizes`
  vào `render-img`; đừng để ảnh 1254–1600 px cho ô 300–500 px.
- **`critical.css` là của mọi trang** — CSS một trang (yêu thích, landing) không để trong bundle.
- **Tham số `include` dính sang lần sau**: `loading: 'eager'` / `fetchpriority: 'high'` của ảnh hero làm mọi ảnh sau đó
  cũng tải ngay với ưu tiên cao. Snippet nhận tham số phải xoá tham số ở cuối snippet.
- **Hậu tố cỡ trên PNG làm ảnh nặng hơn** (173 KB → 1,4 MB): chỉ dùng cho JPG / WebP.
- **CSS màn hình đầu nhúng theo template** (`above-fold-<template>.json` → `critical-<template>-atf.liquid`) là bước
  đưa mobile lên 9x; kiểm tra bằng cách tắt mọi stylesheet và so ảnh chụp (`performance.md` mục 4).
- **Quy tắc phòng hờ trong `critical.css` dùng `:where()`** — selector có `:not(...)` thắng CSS của trang và đã làm ẩn
  sidebar bộ lọc desktop.
- **Script khối trang chủ / danh mục / sản phẩm nạp sau `load`** (`type="fox/deferred"`); script phụ thuộc script
  khác (`recently-viewed` cần `product.js`) phải cùng chế độ để giữ thứ tự.
- Đo PageSpeed **mobile** ngay khi có nội dung demo (bước 06.8), đừng để đến QA mới đo.
- **ATF đặt sau `critical.css`**, trang chỉ có ATF không tràn ngang (`:where(html) { overflow-x: clip; }`), phần tử
  nổi và drawer đóng có quy tắc gốc trong ATF — ba lỗi CLS / LCP gặp ở FOX (`performance.md` mục 4, bước 6–9).
- **Kiểm preload trên HTML thật của shop** sau mỗi lần sửa: watcher từng bỏ sót `head_preload`, preload lệch `sizes`
  làm mobile tải ảnh hero 2 lần.

## 12. Footer

- **Thông tin liên hệ luôn có icon đi kèm**: địa chỉ (ghim bản đồ), giờ mở cửa (đồng hồ), email (phong bì), hotline
  (điện thoại). Hotline nổi bật thì đặt icon trong **vòng tròn viền** cạnh số. Chữ trơn không icon trông như chưa làm xong.
- Icon footer vẽ inline bằng `stroke="currentColor"` rồi tô màu qua CSS (vd vàng của theme) — symbol trong `svg-cache`
  thường có màu cứng, đổi nền tối là lệch.
- **Tiêu đề cột footer** dùng font tiêu đề, cỡ đủ lớn (≈ 2rem) để tách khỏi link bên dưới; kiểm trên mobile khi các cột
  xếp chồng — khoảng cách giữa các cột phải gọn, không để mỗi cột cách nhau như một section.
