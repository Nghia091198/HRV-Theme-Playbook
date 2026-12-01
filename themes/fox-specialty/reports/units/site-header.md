# Unit site-header — Header (mẫu A2) + topbar

## U.1 Reference map

Mẫu: `design/FOX-trang-chu-mau-A2-chot-v4.jpg` (header `h2x`, topbar `topbar--red` trong `design/src/trang-chu-a2-chot-v4.html`).

| Chiều | Mẫu A2 | Base (`snippets/header.liquid`) | Quyết định |
|---|---|---|---|
| Structure | topbar đỏ một dòng; header 3 cột: 4 mục menu trái · logo giữa · 2 mục menu phải + icon tìm / yêu thích / tài khoản + nút "Giỏ" dạng viên đỏ | logo trái · menu giữa · icon phải; trang chủ header nổi bo tròn đè lên hero | giữ `header-component`, một linklist; chia menu bằng `offset` / `limit` thành 2 `nav.fox-header__nav` (trái, phải); bỏ header nổi ở trang chủ (A2 header nằm trong luồng, dưới topbar) |
| Visual | nền ivory, viền dưới vàng mảnh, cao 92px, chữ menu 500 | nền trắng, bóng đổ, menu đậm | token theme: nền `--color-bg-theme`, viền `rgba(180,138,75,.35)`, không bóng (bóng nhẹ khi dính), menu 500 / 15px, chỉ báo hover vàng nhạt |
| Behavior | — | `cpn-header.js`: sticky, mega (fetch `/?view=header-mega`), chỉ báo hover, chia trang menu khi tràn, drawer mobile | dùng lại nguyên; chỉ thêm: tắt chia trang menu khi `data-nav-split="true"` (mỗi bên ít mục, không cần) |
| Motion | không thể hiện | sticky enter, dropdown fade / scale | giữ nguyên |
| Responsive | — | ≤ 991px: nút menu + logo giữa + icon | giữ; 2 nav ẩn, `.fox-header__end` `display: contents`, nhãn "Giỏ" ẩn |

Topbar: base `topbar.liquid` (slider thông báo) — giữ cấu trúc, sửa vi phạm `lessons-learned.md` (so checkbox với `false`, chữ demo viết cứng trong Liquid).

## U.2 File sửa

| File | Thay đổi |
|---|---|
| `snippets/header.liquid` | menu chia 2 bên logo (theo setting), checkbox đọc trực tiếp, bỏ chế độ header nổi trang chủ, ảnh logo 444×184, thứ tự icon theo mẫu (tìm · yêu thích · tài khoản · giỏ), nhãn "Giỏ" |
| `snippets/component-header-menu-level.liquid` | nhận `menu_offset` / `menu_limit` (mặc định 0 / 50) |
| `snippets/menu.liquid` | truyền `menu_offset` / `menu_limit` |
| `snippets/topbar.liquid` | đọc checkbox trực tiếp; bỏ chữ / link demo trong Liquid; bỏ mục rỗng; không có thông báo nào thì không render; mục không có link in `<span>` |
| `assets/cpn-header.js` | `setupMenuPaging()` bỏ qua khi `data-nav-split="true"` |
| `src/critical-css/header.css` | khối skin A2 cuối file (nền, viền, cao 92px, lưới 3 cột khi chia menu, `.fox-header__end`, nút giỏ dạng viên, mobile) |
| `snippets/head_styles.liquid` | thêm `--fox-color-pine` (từ `theme_color`) |
| `assets/critical.css`, `snippets/critical-index-style.liquid` | build lại |

## U.3 Settings

- Group `3. Đầu trang` → khối `2. Menu chính`: `header_nav_split` (checkbox, mặc định bật), `header_nav_left_count` (text, mặc định "4").
- Topbar: mặc định mới `topbar_bg` #8C343B, `topbar_text` #F7F4EC, `topbar_text_hover` #E0BF86, 3 thông báo quà tặng (schema + data).
- `settings-validate --write`: thêm `header_nav_split`, `header_nav_left_count`; không lỗi.
- Ảnh: unit không thêm ảnh mới (logo đã có trong `design/images/README.md`).

## U.4 setting-id

`settings-annotate-text --write`: gắn tự động 1 chỗ (ở `fabric-lab-look.liquid`, ngoài unit). Header / topbar: `logo` (có sẵn), `textContent_topbar_N` (gắn tay trên cả `<a>` và `<span>`). 15 chỗ còn lại thuộc unit khác.

## U.5 Kiểm tra tự động

- `settings-validate`: sạch.
- `check-liquid-blocks`: 146 file cân thẻ.
- `audit-custom-element-display`: không có custom element mới. `wishlist-count`, `mini-account` (trong header) chưa khai báo `display` — có từ base; `wishlist-count` là badge định vị tuyệt đối nên không ảnh hưởng; `mini-account` xử lý ở unit này khi kiểm trình duyệt nếu thấy lỗi khung.
- `audit-form-controls`: header không có ô nhập (ô tìm kiếm thuộc unit `search`).
- `build-critical-css --write`: 0 xung đột cascade, `critical.css` 127 KB.

## U.6 Kiểm tra trên trình duyệt

**Chưa kiểm tra** — chờ user đẩy theme lên store thử. Cần đo:
1. Desktop ≥ 1200px: 4 mục trái / logo giữa / 2 mục phải + icon; logo đúng giữa; mega menu mở đúng vị trí ở cả 2 bên.
2. 992–1199px: menu không tràn đè logo (không còn chia trang menu khi chia 2 bên).
3. Mobile: nút menu, logo giữa, icon; nhãn "Giỏ" ẩn; drawer mở được.
4. Sticky khi cuộn; trang chủ header nằm dưới topbar, hero không bị che.
5. Topbar: 3 thông báo chạy, nút trước / sau; tắt hết thông báo thì không còn dải trống.
6. Bàn phím: Tab qua menu, dropdown mở khi focus, Esc đóng.
7. Editor: bấm logo, chữ topbar mở đúng ô setting.

## U.7 Bài học

(ghi sau U.6)
