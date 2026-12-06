# PageSpeed — lỗi hay gặp và cách làm đúng từ đầu (Haravan)

Rút ra từ đợt tối ưu FOX Fashion (trang chủ mobile 37–46 điểm, LCP 16–21 s, tải 113–131 MB).
Mục tiêu: theme mới làm đúng ngay từ đầu, không phải sửa ngược.

---

## 1. Đo cho đúng

- Đo bằng `tools/content-manager/scripts/lighthouse-perf.mjs --page=/…` (mobile, ghi JSON vào `output/`),
  đối chiếu PageSpeed Insights. Hai bên lệch nhau là bình thường; xem xu hướng, không xem một con số.
- **Trang có video hero: điểm dao động ±10 giữa các lần đo** (video tải nhanh / chậm). Gỡ yếu tố video
  (poster) trước rồi mới đánh giá tác dụng của từng thay đổi khác.
- Tổng dung lượng PageSpeed báo (vd 113 MB) cộng cả video phát lặp trong suốt thời gian đo.
- Mục "Render-blocking", "Forced reflow" là **Unscored**: chỉ ảnh hưởng điểm gián tiếp qua FCP / LCP / TBT.
- Mỗi thay đổi lớn: đo lại **CLS** (phải giữ 0) và **lỗi JS trên các trang chính** (chủ, danh mục, sản phẩm,
  giỏ, đăng nhập, đăng ký, liên hệ) — `debug-plugins-cleanup.mjs`.
- File JS trên CDN Haravan có thể **giữ bản cũ** sau khi đồng bộ: kiểm tra nội dung file thật trên store
  (fetch `cache: "no-store"`) trước khi kết luận code mới không chạy; thử bản local bằng `page.route()`.

---

## 2. LCP

| Lỗi | Hậu quả | Làm đúng |
|---|---|---|
| Slide đầu là **video không có poster** | LCP = khung hình đầu video (16–21 s trên 4G) | Slide video **bắt buộc có ảnh** (dùng làm poster, `eager` + `fetchpriority=high`); video gắn nguồn **sau khi trang tải xong + trình duyệt rảnh** (`data-defer-src`) |
| Video 1080p 7 Mbps, host ở **CDN theme khác** | 8,9 MB / video, có thể bị gỡ bất cứ lúc nào | Video của shop, **720p ~1,5–2,5 Mbps**, host trên Haravan |
| Thẻ story chưa có poster nên gắn `src` + `preload="metadata"` để lấy khung hình | 6 video (~10 MB) tải ngay khi vào trang | `preload="none"`, không `src`; khung `data-video-frame` hiện **skeleton**; chỉ tải khi mở / xem trước |
| **Popup tự mở sau N giây** | Lighthouse không tương tác → popup thành LCP (ảnh banner lớn) + cộng TBT | Đếm thời gian **sau tương tác đầu tiên** (scroll / pointerdown / keydown / touchstart). Chrome ngừng ghi LCP khi có tương tác |
| Ảnh upload qua settings là **PNG 1200–2000 px** | ảnh không resize được qua CDN (asset theme) | Hướng dẫn merchant: JPG / WebP, đúng cỡ hiển thị; ghi kích thước khuyến nghị cạnh ô upload |

| **Preload ảnh của khối không render** (FOX Specialty: `head_preload` preload `slide_1_d/m_image` — PNG slider của base — với `fetchpriority=high`, trong khi trang chủ dùng hero) | 2 ảnh lớn không hiển thị giành băng thông của `critical.css` và ảnh hero; ảnh hero thật không được preload → *element render delay* 2,1 s, LCP mobile 7,4 s | Preload **đúng ảnh LCP của bố cục đang bật** (rẽ nhánh theo setting bố cục, vd `hero_style`). Đổi / thêm kiểu hero thì sửa `head_preload` cùng lúc |
| Preload ảnh bằng `href` trong khi `<img>` dùng `srcset` | Tải 2 lần (bản preload + bản srcset chọn) | Preload bằng `imagesrcset` + `imagesizes` **y hệt** `srcset` / `sizes` của thẻ ảnh (dùng chung snippet `img-srcset`) |
| Logo preload `fetchpriority=high`, file gốc 1200 px cho ô cao 48 px | Giành ưu tiên với ảnh LCP | Logo preload thường (không `high`), dùng cỡ `grande` ở cả preload lẫn `<img>` |

Skeleton (gradient) **không phải ứng viên LCP** — không cứu được LCP, chỉ giữ khung. Cần ảnh thật.

---

## 3. Ảnh

> **Ảnh setting v2** (`image_picker`, URL `cdn.hstatic.net/files/…`) **có hỗ trợ hậu tố cỡ** (đã xác minh 12/2026:
> `_large` 480, `_grande` 600, `_1024x1024`, `_2048x2048` trả đúng cỡ). Liquid: `url | product_img_url: 'grande'` dùng
> được cho cả URL file. `render-img` sinh `srcset` (snippet `img-srcset`) **khi truyền `sizes`** — không truyền `sizes`
> thì không có `srcset` (ảnh nhỏ như avatar 36 px sẽ chọn nhầm bản 1024 nếu mặc định `100vw`). `render-img` tự xoá
> `sizes` cuối snippet vì biến `include` của Haravan dính sang lần include sau.

- Mọi ảnh setting lớn (hero, banner, poster story, ảnh nền khối) **phải truyền `sizes`** đúng tỉ lệ hiển thị.
- **Ảnh thứ hai của thẻ sản phẩm (hiện khi rê chuột)**: trên thiết bị cảm ứng không bao giờ hiện nhưng vẫn tải (ẩn
  bằng `opacity`). `@media (hover: none) { .proloop--image-back { display: none } }` — ảnh `lazy` bị `display: none`
  thì không tải. Danh mục mobile: 70 → 96 (bớt ~300 KB).
- **Slider ảnh sản phẩm**: các slide nằm ngang ngoài màn hình vẫn lọt vùng lazy của trình duyệt → tải cả 9 ảnh (~1 MB).
  Slide sau slide đầu dùng `class="lazyload" data-src data-srcset` (lazysizes chỉ tải slide sắp hiện).
- **Slider chưa khởi tạo**: mỗi slide rộng 100 % cho tới khi Swiper chạy → dải thumbnail nhảy (CLS 0,09). Viết CSS
  `.swiper:not(.swiper-initialized) .swiper-slide` theo đúng số slide / khoảng cách sẽ khởi tạo.
- **Video có `poster`** tải ảnh poster ngay cả khi `preload="none"` và ảnh `<img>` bên cạnh để `lazy` (6 poster story
  tải ngay khi vào trang). Đã có `<img>` làm ảnh bìa thì bỏ `poster`.
- **Ảnh LCP của trang danh mục / sản phẩm**: 2 thẻ sản phẩm đầu `eager` + `fetchpriority=high` (cả hai là ứng viên LCP
  trên mobile); ảnh chính sản phẩm `fetchpriority=high` + preload `imagesrcset` khớp.
- **Không gắn hậu tố cỡ cho ảnh PNG**: CDN resize PNG không nén lại — ảnh giỏ mây PNG 173 KB thành **1,4 MB** ở
  `_1024x1024`. PNG giữ URL gốc; hướng dẫn merchant up JPG / WebP cho ảnh lớn.
- **Tham số `include` của Haravan dính sang lần include sau.** Hero truyền `loading: 'eager'`, `fetchpriority: 'high'`,
  `decoding: 'sync'` → mọi ảnh `render-img` phía sau (danh mục, banner…) cũng eager + high, tranh băng thông với LCP.
  Snippet nhận tham số phải **tự xoá tham số ở cuối** (`render-img` đã làm; key setting động gán `nil`, không gán `''`
  vì `settings-validate` hiểu là key rỗng).
- Ảnh LCP trên mobile có thể **không phải hero** (FOX Specialty: ảnh khu danh mục đầu tiên) — xem mục "LCP breakdown"
  của bản mobile; 1–2 ảnh đầu của khối nằm trong màn hình đầu mobile để `loading: 'eager'`.
- Ảnh setting do JS gắn (vd ảnh vỏ giỏ mix) → gắn sẵn cỡ trong Liquid (`product_img_url: '1024x1024'`), thumbnail `compact`.
- Ảnh sản phẩm trong ô nhỏ (≤ 140 px) dùng `medium` (240), không `large`.

- `srcset` đúng nhưng **`src` dự phòng là ảnh gốc** → mọi JS đọc `img.src` / `getAttribute('src')`
  (thumbnail story, đánh giá, lookbook…) tải **ảnh gốc** cho ô 44 px. Làm đúng: `src` dự phòng dùng cỡ vừa
  (`grande`), JS lấy cỡ qua hàm dùng chung `FOX.sizedImageUrl(url, size)`.
- Ô nhỏ (≤ 60 px) dùng `small`; ảnh chính lớn dùng `1024x1024`.
- `srcset` nên có mức trung gian (`medium` 240, `large` 480) cho thẻ sản phẩm nhỏ trên mobile.

---

## 4. CSS chặn hiển thị

1. **Không để mặc định `blocking: true` cho mọi file.** Phân loại khi tạo file:
   - màn hình đầu (khung trang, header, hero, thẻ sản phẩm, CSS chính của template) → chặn;
   - chỉ hiện khi tương tác (modal, popover, drawer, quick view, mini cart, search panel…) → không chặn;
   - dưới màn hình đầu (footer, tabs, các khối trang chủ dưới hero, carousel liên quan) → không chặn;
   - CSS chính của trang khác (vd `product.css`) → chặn **chỉ ở template đó**.
2. **Luôn ghi rõ `blocking: true/false`** ở mọi `include 'link-css-preload'` — biến của lần include
   trước có thể "dính" sang lần sau.
3. **Gói CSS chặn dùng chung thành 1 file** (`critical.css`) bằng `scripts/build-critical-css.mjs`, nguồn ngoài thư mục
   theme (`src/critical-css/` cho base, `themes/<tên>/src/critical-css/` cho theme mới). Chạy không `--write` trước:
   báo `drift` nếu nguồn và `critical.css` lệch. Build phải kiểm tra trước khi ghi:
   - không có cú pháp SCSS / Liquid (chỉ nhận CSS thuần);
   - **xung đột cascade**: cùng media + selector + thuộc tính với file không chặn nạp xen giữa (gộp làm đổi thứ tự);
   - tách selector theo dấu phẩy **cấp ngoài cùng** (không tách trong `:is(…)`), nếu không sẽ báo nhầm.
4. CSS sinh từ settings (mã màu swatch…) → **`<style>` nội tuyến** qua snippet, không để file `.css.liquid` chặn riêng.
5. CSS nhỏ chỉ dùng 1 template (vd trang chủ ~6 KB) → nội tuyến qua snippet do build sinh.
6. Chỉ gộp hai file khi **luôn nạp cùng nhau, liền kề, cùng chế độ** — ghép đúng thứ tự, kiểm tra đủ mọi dòng.
7. `preconnect` tới `https://cdn.hstatic.net` ngay sau `head_meta` (CSS / JS / ảnh đều ở đó).
8. Một file CSS ngoài **luôn** còn trong mục "Render-blocking"; nội tuyến toàn bộ (~30 KB) vào mọi trang làm
   mất cache — không khuyến nghị.
9. **`critical.css` chỉ chứa thứ dùng ở mọi trang.** CSS của **một trang** (vd trang Yêu thích ~11 KB) tách ra file riêng
   (`page-wishlist.css`), nạp `blocking: true` **ngay sau** `critical.css` chỉ ở template đó để giữ thứ tự cascade.
   Rà mỗi file nguồn trong `BUNDLE`: phần nào chỉ một template dùng thì tách.
10. Quy tắc phòng hờ trong `critical.css` phải có **độ ưu tiên thấp** (`:where(...)`) — FOX: `.core-offcanvas:not(
    [data-open])…` thắng CSS trang danh mục, làm **ẩn sidebar bộ lọc desktop** (cột trống bên trái lưới).
    CSS nạp trễ thì khung ẩn của nó (offcanvas, drawer) phải có quy tắc ẩn tối thiểu trong `critical.css`
    (`.core-offcanvas:not([data-open]):not([data-closing])`), nếu không markup thô gây CLS khi CSS tới.
11. Trang chủ: CSS không chặn nạp **sau `load` + 1,5 s khi trình duyệt rảnh, hoặc ngay khi khách tương tác**
    (scroll / pointerdown / touchstart / keydown). Nạp đúng lúc `load` vẫn tranh băng thông với ảnh LCP trên 4G chậm —
    Lighthouse tính cả các request đó vào đồ thị LCP (bản 7,4 s của FOX Specialty có ~31 file CSS nạp lúc 1,6 s).

### CSS màn hình đầu nhúng vào HTML theo template (FOX Specialty: trang chủ 67 → 92–96, danh mục 70 → 96, sản phẩm 80 → 86)

`critical.css` (~25 KB nén) ở CDN khác tên miền với HTML → trên 4G chậm tốn 0,9–1,2 s mới vẽ được. Cách làm:

1. **Dò class màn hình đầu bằng trình duyệt**, ghi `src/critical-css/above-fold-<template>.json`:
   `classes`, `ids`, `tags`, `attrs` của header + phần `main` tới hết màn hình đầu, lấy từ **cả HTML gốc lẫn DOM sau
   JS**, ở **cả desktop lẫn mobile**; cộng tay lớp ẩn (`d-none`, `visually-hidden`, `sr-only`), bộ icon
   (`svg-icon`, `symbol`…) và thuộc tính JS gắn sau (`data-paged`, `data-fixed`, `disabled`…). `files` = các CSS
   chặn riêng của template (vd `collection.css`, `style-product.css`), theo đúng thứ tự nạp.
2. `build-critical-css.mjs --write` sinh `snippets/critical-<template>-atf.liquid` (chỉ quy tắc mà mọi class / id /
   thẻ / thuộc tính của selector đều có trong danh sách). Có `drift` nếu snippet lệch nguồn.
3. `head_styles`: template có danh sách → nhúng snippet, `critical.css` và CSS chặn của template chuyển sang
   `preload` + `onload` **đúng vị trí cũ** (giữ thứ tự cascade).
4. **Kiểm tra**: tắt mọi `<link rel=stylesheet>` (`link.disabled = true`) rồi chụp màn hình đầu desktop + mobile —
   phải giống bản đủ CSS. Đo vị trí các khối chính khi tắt / bật để chắc không nhảy bố cục.
5. CSS tải trễ mà làm đổi chiều cao khối trong màn hình đầu (FOX: `share-links.css` +84 px khối thông tin sản phẩm)
   phải vào `files` của template. Dò bằng cách tắt từng file và đo chiều cao khối.
6. **Snippet ATF đặt SAU thẻ `critical.css`** (bản tải không chặn). Đặt trước thì `critical.css` tải xong đè quy tắc
   của `files` cùng độ ưu tiên (FOX: `.ratio-image { padding-top: 100% }` đè `.fox-product__thumbnail` 125%, thumbnail
   nhảy 79 → 98 px, CLS 0,05).
7. **Trang chỉ ATF không được tràn ngang.** Ảnh / khối dưới màn hình đầu chưa có CSS rộng hơn màn hình làm viewport
   mobile phình ra → nút nổi `position: fixed` nhảy khi CSS tới (CLS 0,02–0,06). `critical.css` có
   `:where(html) { overflow-x: clip; }`; kiểm tra `document.documentElement.scrollWidth` khi tắt mọi stylesheet.
8. **Phần tử nổi luôn có mặt** (sticky-buy, nút liên hệ, back-to-top, dịch ngôn ngữ) cần quy tắc gốc trong ATF
   (thêm file CSS của chúng vào `files`), nếu không chúng nằm `static` cuối trang rồi nhảy sang `fixed`.
9. **Drawer / mini cart đóng không được có ảnh hiện ra trước CSS.** Khối "mua kèm" của mini cart giỏ trống bị
   PSI tính là LCP (trang chủ rơi 87 → 78): ẩn khối khi drawer chưa mở bằng quy tắc `:where(:not([data-open]))`.
10. Template dùng ATF thì CSS còn lại nạp sau `load` + rảnh 1,5 s hoặc lần tương tác đầu (`data-defer-href`,
    `link-css-preload`). Để 30 file `preload as=style` thì chúng tranh băng thông với ảnh LCP (sản phẩm LCP 4,8 s).

Đổi markup màn hình đầu (header, hero, khối đầu trang) → dò lại danh sách và build.

**Preload ảnh LCP phải trùng `sizes` với thẻ ảnh** (`imagesizes` 88vw, ảnh 64vw → mobile tải 2 bản hero). Sau khi
watcher upload, mở HTML thật trên shop xem preload: watcher có lúc bỏ sót file (`touch` lại để đẩy).

### Lọc CSS không dùng (purge) — bẫy đã gặp
- Class "đang dùng" = có trong Liquid / JS / settings **và nội dung thật trên store**
  (`export-content-corpus.mjs`). Không tính trong chính file CSS.
- **Xét từng selector trong danh sách**: chỉ gỡ selector chết; **selector phần tử** (`button,hr,input`) luôn giữ.
  Lỗi đã gặp: gỡ cả quy tắc `.swiper-cube,…,button,hr,input` vì các class trong đó không dùng.
- Class trong `:not(…)` không tính (`button:not(.x)` vẫn áp cho mọi button).
- **Class do thư viện thêm lúc chạy** (Swiper, lazysizes, toast) và **do Haravan sinh** (form, phân trang)
  phải nằm trong safelist. Lỗi đã gặp: loại file thư viện khỏi phạm vi dò → gỡ nhầm class Swiper.
- Class ghép động (`fox-x--{{ … }}`, `` `x-${…}` ``) → giữ cả họ.
- Purge **lúc build**, giữ nguyên nguồn; xuất danh sách selector đã gỡ và **rà mỗi lần build**.

---

## 5. JavaScript

| Lỗi | Làm đúng |
|---|---|
| **jQuery nạp đồng bộ, `fetchpriority=high` trong `<head>`** (chặn ~1 s) | `defer`. Trước đó rà: không script nội tuyến nào gọi `$` / `jQuery` lúc đang dựng trang (gọi trong `DOMContentLoaded` thì an toàn) |
| **~485 KB thư viện nhúng thẳng vào HTML mọi trang** (`plugins-js.liquid`: Popper, Bootstrap, Swiper, lazysizes, jQuery UI) | Chỉ nạp thư viện **thật sự dùng**; dùng file asset (`defer`, cache được) thay vì nhúng vào HTML |
| Bootstrap JS buộc jQuery chạy trước | Theme dùng component riêng (`cpn-*`) → không cần Bootstrap JS |
| **Bọc comment một thư viện kéo theo thư viện khác chung thẻ `<script>`** (Swiper + lazysizes mất → mọi slider hỏng) | Trước khi bọc / gỡ: **liệt kê mọi banner thư viện trong vùng** và **so dung lượng với dung lượng dự kiến** (vùng 226 KB ≠ Popper + Bootstrap ~80 KB). Đếm thẻ `<script>` là không đủ |
| **Forced reflow**: `connectedCallback` ghi DOM rồi đọc `offsetHeight` / `offsetLeft` (mỗi thẻ sản phẩm một lần) | Không đo đồng bộ lúc khởi tạo; để `ResizeObserver` (tự gọi một lần sau layout) hoặc `requestAnimationFrame` đo |
| Video / giải mã video chiếm luồng chính (12 s) | Hoãn video (mục 2); không autoplay nhiều video cùng lúc |

---

## 6. reCAPTCHA của Haravan

- Haravan tự chèn vào `{% form 'customer' / 'contact' / 'create_customer' %}`: ô `g-recaptcha-response`,
  `<script src="…recaptcha/api.js?render=KEY">` (**352 KB + ~0,9 s, mọi trang có form**), và script chặn submit
  `let recaptchaElm=…` lấy token khi gửi.
- Làm đúng (snippet `recaptcha-defer.liquid` + loader trong `shop-optimize.liquid`):
  1. `{% capture %}` form, đổi thẻ `<script src=…recaptcha…>` thành `<noscript src=…>`;
  2. tải `api.js` **khi khách chạm vào form** (focusin / pointerdown);
  3. **chốt submit**: `grecaptcha` chưa sẵn sàng → chặn, tải xong `requestSubmit(submitter)`; tải lỗi vẫn gửi;
  4. **không lấy token trước** (token hết hạn sau 2 phút) — để script của Haravan lấy lúc gửi;
  5. trang có **≥ 2 form**: `let recaptchaElm` trùng → lỗi cú pháp, form thứ hai không có token →
     bọc thân script trong khối `{ … }`.
- Form gửi bằng `fetch` (popup): bỏ qua lượt submit đã bị chặn (`if (event.defaultPrevented) return;`),
  nếu không sẽ gửi 2 lần, lần đầu thiếu token.
- Kiểm thử không tạo khách thật: chặn POST bằng `page.route()` và đọc nội dung form
  (`test-recaptcha-defer.mjs`, `test-recaptcha-contact.mjs`).

---

## 7. Liquid trên Haravan

- `replace`, `replace_first`, `remove_first` xử lý theo **biểu thức chính quy** (DotLiquid): dùng với nội dung
  tuỳ ý (HTML form…) sẽ khớp sai, **lặp / hỏng markup**. Dùng `split` + ghép lại.
- Trên trang sản phẩm, `product` là biến toàn cục: `assign product = item` **không thay được** — vòng lặp
  phải là `for product in items`.
- `content_for_header` có thể chứa script của app (`script_tag_production.js`); chuỗi khác nhau khi cài 1 hay
  2 app (có / không dấu phẩy). Kiểm tra HTML thật trước khi lọc.

---

## 8. Checklist cho theme mới (làm từ đầu)

- [ ] Hero: ảnh làm LCP; video (nếu có) luôn kèm poster, gắn nguồn sau khi tải xong, có skeleton.
- [ ] `head_preload` chỉ preload ảnh của **bố cục đang bật** (rẽ nhánh theo setting), bằng `imagesrcset`/`imagesizes`
      khớp thẻ ảnh; không preload ảnh của khối / bố cục của base không dùng.
- [ ] `critical.css` không chứa CSS chỉ một trang dùng; CSS trang riêng nạp ngay sau nó ở template đó.
- [ ] Popup / thông báo nổi: chỉ mở sau tương tác đầu tiên.
- [ ] Mọi ảnh setting lớn qua `render-img` **có truyền `sizes`** (sinh `srcset`); ảnh sản phẩm ô nhỏ dùng `medium`;
      `src` dự phòng cỡ vừa; JS dùng `FOX.sizedImageUrl`.
- [ ] Ô upload ảnh trong settings ghi rõ kích thước + định dạng khuyến nghị (JPG / WebP).
- [ ] Phân loại blocking cho từng CSS ngay khi tạo; build `critical.css` (kiểm tra cascade + purge an toàn).
- [ ] Không nhúng thư viện JS vào HTML; chỉ nạp thư viện dùng tới, `defer`.
- [ ] Không jQuery trong component mới; nếu buộc phải có, `defer`.
- [ ] Không đo layout đồng bộ trong `connectedCallback`.
- [ ] Form Haravan đi qua `recaptcha-defer`.
- [ ] `preconnect` tới `cdn.hstatic.net`.
- [ ] Trước bàn giao: Lighthouse mobile các trang chính, CLS = 0, 0 lỗi JS.

---

## 9. Script hỗ trợ

| Script | Việc |
|---|---|
| `tools/content-manager/scripts/lighthouse-perf.mjs` | Lighthouse mobile một trang, tóm tắt tài nguyên nặng, chặn hiển thị, ảnh, JS |
| `…/lighthouse-oversized-images.mjs` | Thẻ `<img>` nào tải ảnh quá cỡ (selector + HTML) |
| `…/debug-plugins-cleanup.mjs` | Lỗi JS + header trên 7 trang chính |
| `…/debug-swiper-state.mjs`, `debug-swiper-init.mjs` | Slider đã khởi tạo chưa, `Swiper` có tồn tại không |
| `…/debug-deferred-video.mjs` | Video có tải trước khi trang xong không, skeleton |
| `…/test-recaptcha-defer.mjs`, `test-recaptcha-contact.mjs` | reCAPTCHA tải trễ, token khi gửi (không gửi thật) |
| `…/export-content-corpus.mjs` | Xuất nội dung store cho bước purge (`--theme=` để ghi vào thư mục tạm của theme) |
| `scripts/build-critical-css.mjs` | Gói + kiểm tra cascade + purge `critical.css`, phát hiện `drift`, sinh CSS nội tuyến trang chủ |
| `scripts/strip-liquid-comments.mjs` | Liệt kê / gỡ comment Liquid (vùng thư viện JS đã bọc comment) trước khi release |
| `scripts/inspect-commented-libs.mjs` | Liệt kê thư viện (banner + phiên bản) trong vùng JS đã bọc comment của `plugins-js.liquid` |

Script trong `tools/content-manager/scripts/` cần `npm install` trong thư mục đó và (với script đo store) Chrome máy user.
