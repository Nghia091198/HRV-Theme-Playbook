# Unit site-header — Header (mẫu A2) + topbar

## U.1 Reference map

Mẫu: `design/FOX-trang-chu-mau-A2-chot-v4.jpg` (header `h2x`, topbar `topbar--red` trong `design/src/trang-chu-a2-chot-v4.html`).

| Chiều | Mẫu A2 | Base (`snippets/header.liquid`) | Quyết định |
|---|---|---|---|
| Structure | topbar đỏ một dòng; header 3 cột: menu trái · logo giữa · menu phải + icon tìm / yêu thích / tài khoản + nút "Giỏ" dạng viên đỏ | logo trái · menu giữa · icon phải; trang chủ header nổi bo tròn đè lên hero | giữ `header-component`; setting **Kiểu menu** chọn 1 trong 2: `center` (logo trái, 1 menu giữa, như base) hoặc `split` (logo giữa, **2 menu riêng** trái / phải — yêu cầu user, không tách một menu); bỏ header nổi ở trang chủ (A2 header nằm trong luồng, dưới topbar) |
| Visual | nền ivory, viền dưới vàng mảnh, cao 92px, chữ menu 500 | nền trắng, bóng đổ, menu đậm | token theme: nền `--color-bg-theme`, viền `rgba(180,138,75,.35)`, không bóng (bóng nhẹ khi dính), menu 500 / 15px, chỉ báo hover vàng nhạt |
| Behavior | — | `cpn-header.js`: sticky, mega (fetch `/?view=header-mega`), chỉ báo hover, chia trang menu khi tràn (1 nav), drawer mobile | dùng lại; chia trang menu tổng quát hoá cho **từng nav**: kiểu `split` mỗi menu đo trong ô của nó (`nav.clientWidth`), menu dài tự chia trang có nút trước / sau, không đè logo |
| Motion | không thể hiện | sticky enter, dropdown fade / scale | giữ nguyên |
| Responsive | — | ≤ 991px: nút menu + logo giữa + icon | giữ; 2 nav ẩn, `.fox-header__end` `display: contents`, nhãn "Giỏ" ẩn; drawer mobile dùng **Menu chính** ở mọi kiểu |

Topbar: base `topbar.liquid` (slider thông báo) — giữ cấu trúc, sửa vi phạm `lessons-learned.md` (so checkbox với `false`, chữ demo viết cứng trong Liquid).

## U.2 File sửa

| File | Thay đổi |
|---|---|
| `snippets/header.liquid` | kiểu menu theo `header_menu_layout`; `split` in 2 linklist riêng (`header_menu_left`, `header_menu_right`), không menu nào có mục thì về kiểu `center`; checkbox đọc trực tiếp; bỏ header nổi trang chủ; ảnh logo 444×184; thứ tự icon theo mẫu; nhãn "Giỏ" |
| `snippets/topbar.liquid` | đọc checkbox trực tiếp; bỏ chữ / link demo trong Liquid; bỏ mục rỗng; không có thông báo thì không render; mục không link in `<span>` |
| `assets/cpn-header.js` | chia trang menu theo từng nav (`createMenuPaging`, `menuAvailableWidth`, `menuOverflow(paging)`, `layoutMenuPages(paging)`, `showMenuPage(paging, page)`); kiểu `center` giữ công thức cũ |
| `src/critical-css/header.css` | khối skin A2 cuối file: nền, viền, cao 92px, lưới `minmax(0,1fr) auto minmax(0,1fr)`, 2 nav flex `min-width: 0`, `.fox-header__end`, nút giỏ dạng viên, mobile |
| `snippets/head_styles.liquid` | thêm `--fox-color-pine` |
| `assets/critical.css`, `snippets/critical-index-style.liquid` | build lại |

`snippets/menu.liquid`, `component-header-menu-level.liquid`: thử thêm `offset` / `limit` (phương án tách 1 menu) rồi **gỡ lại** khi user đổi yêu cầu sang 2 menu riêng — hiện giống base.

## U.3 Settings

- Group `3. Đầu trang` → khối `2. Menu chính`: `header_menu_layout` (select `center` / `split`, mặc định `split`), `header_main_menu` (nhãn "Menu chính", info: dùng cho kiểu Logo bên trái và menu điện thoại), `header_menu_left`, `header_menu_right` (link_list).
- Đã gỡ `header_nav_split`, `header_nav_left_count` (schema + data, `--prune`).
- Topbar: mặc định mới `topbar_bg` #8C343B, `topbar_text` #F7F4EC, `topbar_text_hover` #E0BF86, 3 thông báo quà tặng.
- `settings-validate --prune --write`: thêm 3 key, xoá 2 key cũ, không lỗi.

## U.4 setting-id

`settings-annotate-text --write`: 1 chỗ tự động (ngoài unit). Header / topbar: `logo` (có sẵn), `textContent_topbar_N` (gắn tay trên `<a>` và `<span>`).

## U.5 Kiểm tra tự động

- `settings-validate`: sạch. `check-liquid-blocks`: 146 file cân thẻ.
- `cpn-header.js`: kiểm cú pháp (`new Function`) hợp lệ.
- `audit-custom-element-display`: không có element mới (`wishlist-count`, `mini-account` chưa khai báo `display` — có từ base).
- Header không có ô nhập.
- `build-critical-css --write`: 0 xung đột, `critical.css` 127 KB.

## U.6 Kiểm tra trên trình duyệt

Đo bằng `tools/content-manager/scripts/debug-header.mjs --host=fox-specialty.myharavan.com --themeid=-1` (bản trước khi đổi sang 2 menu riêng):

| Điểm | Kết quả |
|---|---|
| Code mới đã lên store | ✅ header 93px, nhãn "Giỏ" desktop, hết nút size guide, không lỗi JS, không tràn ngang (1440 / 1100 / 390) |
| Sticky khi cuộn | ✅ `data-fixed`, top 0 ở cả 3 khổ |
| Mobile | ✅ nút menu hiện, logo lệch tâm 8px, nhãn "Giỏ" ẩn |
| Chia 2 menu, logo giữa, menu dài chia trang | **chưa kiểm tra** — store chưa có menu và cài đặt (user thiết lập sau) |
| Màu / font / topbar theo FOX Specialty | **chưa kiểm tra** — store giữ cài đặt cũ (Quicksand / Inter, topbar #1B2631); `settings_data.json` của repo chưa áp lên store |
| Bàn phím, editor | **chưa kiểm tra** |

Đo lại khi user thiết lập menu và cài đặt (gom vào giai đoạn 07).

## U.7 Bài học

Ghi vào `guides/lessons-learned.md` mục 8: thư mục liên kết CLI; watch không đẩy file đổi trước khi bật; đồng bộ code không ghi đè cài đặt đã lưu trên store.
