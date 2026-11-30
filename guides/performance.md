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

Skeleton (gradient) **không phải ứng viên LCP** — không cứu được LCP, chỉ giữ khung. Cần ảnh thật.

---

## 3. Ảnh

> **Ảnh setting v2** (merchant upload qua `image_picker`, URL dạng `file.hstatic.net`) hiện render **không `srcset`** —
> chưa xác minh CDN file hỗ trợ hậu tố cỡ (`settings-v2-guide.md` mục 11). Các quy tắc dưới đây áp cho **ảnh sản phẩm /
> bài viết** (Haravan sinh cỡ qua `img_url`) và cho ảnh setting khi đã xác minh.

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
- [ ] Popup / thông báo nổi: chỉ mở sau tương tác đầu tiên.
- [ ] Mọi `<img>` qua `render-img` có `srcset` + `sizes` đúng; `src` dự phòng cỡ vừa; JS dùng `FOX.sizedImageUrl`.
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
