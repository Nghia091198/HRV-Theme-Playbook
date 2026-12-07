# Handoff — đưa các chỉnh sửa từ FOX Specialty sang FOX ActiveWear

Đọc file này đầu tiên khi mở session chỉnh **FOX ActiveWear**. Nguồn: session 05–07/12/2026 làm **fox-specialty**
(PageSpeed mobile 67 → 92–96, desktop 99; chỉnh UI; rà giá 0đ; bài mô tả theme). File này tóm tắt việc cần mang sang
và bài học; chi tiết kỹ thuật nằm ở các guide được dẫn link, commit tham chiếu xem bằng `git show <hash>`.

Đọc kèm: `guides/backport-fox-activewear.md` (mục A–E, việc dồn từ trước — vẫn còn hiệu lực),
`guides/performance.md` (mục 2–4, 8), `guides/lessons-learned.md` (mục 5, 6, 11).

## 0. Bối cảnh làm việc — không phải hỏi lại

- Repo playbook: Windows `D:\Haravan-Theme-Playbook`, shell thiết bị `$HOME/mnt/Haravan-Theme-Playbook`.
- **Theme ActiveWear cần chỉnh: `fox-activewear/fox-activewear---thoi-trang-the-thao_v1.0001/theme-final/`**
  (snippets lúc bàn giao giống `base-theme/`; đã có trong git từ commit 6b58266). Không đọc, không in, không commit
  `.haravan-cli_local.json` (cấu hình đẩy theme, đã nằm trong `.gitignore`).
- `base-theme/` là theme gốc ActiveWear dùng chung. fox-specialty ở `themes/fox-specialty/theme/`. Session này được phép
  sửa `base-theme/` vì mục tiêu chính là ActiveWear — vẫn hỏi trước với thay đổi lớn (đổi luồng, đổi hợp đồng ngoài).
  Xác nhận với user: store / theme id ActiveWear và watcher đang đẩy thư mục nào trước khi đo trên shop.
- Store fox-specialty: `fox-specialty.myharavan.com` (files `200001235637`). Logo / ảnh `200001233177` là của ActiveWear.
- Watcher của user tự upload file theme sau ~20–40 s. **Không** đẩy `config/settings_data.json` — user tự push.
  Watcher có lúc bỏ sót file: kiểm HTML thật trên shop, sót thì `touch` lại file.
- Commit: `run_project_script` (project `playbook`, kind `node`, `unit-check.mjs`, args `--name=<slug>`,
  `--job=unit-job.json`) với `unit-job.json` có `commit` (kèm trailer) và `critical` (true khi đổi `src/critical-css/**`).
  Commit chỉ guides: `file-tools__git_commit` (chạy `git add -A` → xem `git status` trước).
  Kiểm tra cách commit cho `base-theme/` (unit-check gắn với slug theme) trước khi dùng.
- **Không** chạy lệnh git ghi trong `device_bash` (để lại `.git/index.lock`, không xoá được). Đọc git dùng
  `git --no-optional-locks`.
- `build-critical-css.mjs`: chạy đúng thư mục theme (`--theme=themes/fox-specialty/theme`). Chạy nhầm `--name` đã từng
  ghi đè `base-theme/assets/critical.css`. Với ActiveWear trỏ `--theme=base-theme`.
- Token không bao giờ dán vào chat / file / theme. Không đọc `.env*`. Không xoá file của user khi chưa hỏi.
- Không comment giải thích trong code; không `{% comment %}` chứa thẻ Liquid; đọc file trước khi sửa.
- Trả lời user bằng tiếng Việt.

## 1. PageSpeed — mang sang ActiveWear (ưu tiên cao)

Mục tiêu user: **mobile 9x, sàn > 85**, desktop ~99. Làm theo thứ tự, đo PSI mobile sau mỗi nhóm.

| # | Việc | File chính (fox-specialty) | Commit |
|---|---|---|---|
| P1 | Preload **đúng ảnh LCP của bố cục đang bật** (bỏ preload slider / khối đã tắt), `imagesrcset` + `imagesizes` **trùng `sizes` của thẻ ảnh** (lệch 88vw/64vw → tải hero 2 lần); logo `_large`, không high | `snippets/head_preload.liquid` | 3d9d8f7, 01ac606, 53a40ab |
| P2 | Ảnh setting lớn có `srcset` qua hậu tố hstatic (`_large` 480, `_grande` 600, `_1024x1024`, `_2048x2048`); **không dùng hậu tố cho PNG** (173 KB → 1,4 MB) | `snippets/img-srcset.liquid` (mới), `render-img.liquid` | 3d9d8f7 |
| P3 | `render-img` **xoá tham số include ở cuối snippet** (`loading`, `fetchpriority`… dính sang ảnh sau → mọi ảnh eager/high); key setting reset bằng `nil` | `snippets/render-img.liquid` | 9117b5c |
| P4 | CSS màn hình đầu **inline theo template** (index / collection / product): `src/critical-css/above-fold-<t>.json` → `snippets/critical-<t>-atf.liquid`; `critical.css` thành `media="print" onload`; CSS còn lại nạp sau load + rảnh 1,5 s hoặc tương tác đầu (`data-defer-href`) | `scripts/build-critical-css.mjs`, `head_styles.liquid`, `link-css-preload.liquid` | 0a7d9fe, 835dc2b, d33d37c, 6b02c2f |
| P5 | **Snippet ATF đặt sau thẻ `critical.css`** (đặt trước → `critical.css` tới sau đè rule của `files`, CLS 0,05) | `head_styles.liquid` | 864a42e |
| P6 | `files` của ATF gồm CSS trễ có ảnh hưởng màn hình đầu (home: `home-specialty.css`, `marquee-scroll.min.css`; product: `share-links.css`, `product-sticky-buy.css`, `floating-contact.css`, `translate-switcher.css`…) | `src/critical-css/above-fold-*.json` | 6bc955f, 22ec3f5, 12d8107 |
| P7 | `:where(html) { overflow-x: clip; }` — nội dung dưới màn hình đầu chưa có CSS tràn ngang làm viewport mobile phình, nút nổi nhảy (CLS 0,06) | `src/critical-css/header.css` | 0dbdc29, 27e9214 |
| P8 | Drawer / offcanvas đóng ẩn từ đầu bằng rule `:where(:not([data-open]):not([data-closing]))`; khối "Mua kèm" mini cart không hiện khi chưa mở (bị PSI tính là LCP) | `src/critical-css/header.css` | e34912d, a0adc35, ed0b519 |
| P9 | Script khối nạp sau `load` (`type="fox/deferred"`) ở home, collection, product; script phụ thuộc nhau cùng chế độ | `footer-scripts.liquid`, các snippet section | 2df2aea, c9929cc |
| P10 | Chỉ ứng viên LCP eager/high: 2 thẻ đầu danh mục, ảnh đầu gallery; ảnh còn lại lazy; gallery slide sau dùng lazysizes; thumbnail swiper giữ kích thước trước khi init | `collection-results.liquid`, `product-loop.liquid`, `product-gallery.liquid`, `style-product.css` | 2fe95fb, b349734, d689cc5, 2a242f4, ac45333 |
| P11 | Thiết bị cảm ứng không tải ảnh hover thứ 2 của thẻ sản phẩm (`@media (hover:none)`) | `src/critical-css/product-card.css` | f263083 |
| P12 | Bỏ icon không dùng trong `svg-cache` (−25 KB HTML); story video bỏ `poster`, poster lazysizes | `svg-cache.liquid`, `product-story-item.liquid` | d8e50bf, 92993b1, 12e7de3 |

Hiện trạng `base-theme`: đã có `fox/deferred` cho index và `data-defer-href` (load) — **chưa** có P1–P8, P10–P12 theo
template; `img-srcset.liquid` chưa có.

**Cách kiểm (bắt buộc trước khi báo xong)**
- Tắt mọi `<link rel=stylesheet>` (trừ ATF inline) rồi chụp màn hình đầu desktop + mobile — phải giống bản đủ CSS.
- Đo CLS thật: `PerformanceObserver({type:'layout-shift', buffered:true})` sau reload 5 s, xem `sources`.
- Tắt từng file CSS trễ, đo chiều cao khối / vị trí nút nổi để tìm file gây nhảy.
- `document.documentElement.scrollWidth` khi tắt CSS trễ phải = `innerWidth`.
- PSI mobile chạy 2–3 lần (điểm dao động 84–96 cùng code); đọc "LCP breakdown" + "Layout shift culprits".

## 2. UI / hành vi — kiểm tra và áp dụng nếu ActiveWear có cùng khối

| # | Việc | Commit |
|---|---|---|
| U1 | **Quick view** không có `.fox-product--page` → nút "Mua ngay" chìm (chữ trắng nền trong suốt) và ô số lượng không viền. Thêm rule `.fox-product--quickview` cho buy-now (viền / hover) và `.core-quantity` (nền trắng, viền, hover primary) trong `quick-view.css` | 36eca8e, b8b21f1 |
| U2 | Nút liên hệ nổi có **pulse** (2 vòng `::before/::after`, tắt khi `prefers-reduced-motion`) | 36eca8e |
| U3 | **Giá 0đ → "Liên hệ" ở mọi chỗ in giá** (lookbook, thẻ hero, sidebar blog, khối nổi bật, meta SEO…). `product-price-contact` có tham số `price_contact_text: true` để in `<span>` khi nằm trong `<a>`/`<button>`. Rà: `grep -rn "\| money" snippets templates` | 7e46fe0 |
| U4 | Favicon: Haravan `image_picker` **không nhận .ico** → giữ `ico_favicon` dạng text, thêm `favicon.png` | 9c75cf8 (tiêu đề commit sai) |
| U5 | Recent orders pill rộng theo nội dung, nằm trên nút back-to-top ở mobile | a90af39, f9f8470, 04a9143 |
| U6 | Footer: tiêu đề cột to hơn, thông tin liên hệ có icon (hotline icon viền tròn) | 5633638 |

Riêng fox-specialty (chỉ chép khi ActiveWear cần): mix giỏ quà + "Xem nhanh" (16752b2, e664e15, 865778f), hộp quà đổi
nội dung + chip theo phân loại (7e46fe0, 5c081fb), giỏ quà gom nhóm trong giỏ (backport mục E1).

## 3. Bài học chính (đã ghi vào guides)

- PageSpeed: `performance.md` mục 4 bước 1–10 + đoạn preload; `lessons-learned.md` mục 11; playbook bước **06.8**.
- Quick view phải kiểm cùng trang sản phẩm khi chỉnh nút mua — `lessons-learned.md` mục 5.
- Phần tử `position: absolute` con của grid cần `grid-area: auto` — mục 5.
- Giá 0đ ở khối tự viết; dữ liệu theo phân loại phải đổi ở **mọi** chỗ hiển thị (danh sách, chip "+N món khác"); nút
  phụ trong thẻ là `<button>` không lồng — mục 6; quy tắc giá ở `core-features.md` (Giá & Liên hệ).
- `settings_data.json` local có thể chứa URL ảnh của store khác: push đè lên shop làm logo sai (đã xảy ra) — đối chiếu
  logo / favicon / footer logo trước khi user push.

## 4. Lưu ý dữ liệu / việc treo

- Store fox-specialty: logo footer + favicon đang là ảnh ActiveWear (user cần chọn lại); dữ liệu cửa hàng ghi
  "Thử đồ · Đổi size" (dữ liệu ActiveWear) — với ActiveWear thì đúng, đừng "sửa" ngược.
- Quà tặng theo mốc đang chạy song song khuyến mãi tặng quà Haravan (dòng "Khuyến mãi: … Gift 500k") — khuyến nghị
  một cơ chế (`backport-fox-activewear.md` mục D).
- Lần đo user: fox-specialty home desktop 99 / mobile 96 (06/12/2026); lần đo khác mobile 84 — điểm dao động.

## 5. Trình tự gợi ý cho session ActiveWear

1. Đọc file này + `backport-fox-activewear.md`; xác nhận với user store/theme ActiveWear và watcher.
2. Đo PSI mobile + desktop ActiveWear (home, 1 danh mục, 1 sản phẩm) làm mốc.
3. P1–P3 → đo → P4–P8 (build ATF cho `base-theme`) → kiểm CLS/overflow → P9–P12 → đo.
4. U1–U6, rà giá 0đ.
5. Cập nhật `backport-fox-activewear.md` (đánh dấu ✅ kèm commit) và bài học mới.
