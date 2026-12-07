# 05 — Dựng trang và section

**Đầu vào:** theme nền, khung settings, `design/choices.md`, `design/sections.md`, ảnh mẫu chốt `design-confirmed/`.
**Đầu ra:** mọi trang / section theo mẫu đã duyệt, settings đầy đủ, `setting-id` đầy đủ, đã kiểm tra.
**Gate:** user duyệt toàn bộ trang đã dựng.

Mọi lệnh công cụ dùng `--theme=themes/<slug>/theme`.

### 05.1 Lập danh sách unit theo thứ tự dựng

Mỗi unit là một trang hoặc một section (trang chủ / landing: mỗi section một unit). Thêm unit bằng `--action=add-unit`
**đúng thứ tự** dưới đây, rồi mới ghi xong 05.1:

| Thứ tự | Phạm vi | Group settings |
|---|---|---|
| 5.0 | Toàn site: header (menu, mega menu, tìm kiếm, tài khoản, yêu thích, giỏ), footer, nút liên hệ nổi, mini cart, quick view, thanh tiến trình thêm giỏ, **popup đăng ký nhận tin**, **thông báo đơn hàng gần đây** | `****`, 1–5 |
| 5.1 | Trang chủ: từng section theo `design/sections.md` | 6.x |
| 5.2 | Danh mục: lọc, sắp xếp, phân trang, banner, cam kết | Trang Nhóm sản phẩm |
| 5.3 | Sản phẩm: gallery, form, size guide, sticky bar, còn hàng, chia sẻ, liên quan, đã xem | Trang sản phẩm |
| 5.4 | Tài khoản: đăng nhập, đăng ký, tài khoản, địa chỉ, đơn hàng | Trang tài khoản |
| 5.5 | Blog, bài viết: thanh bên dùng chung, mục lục, liên quan | 2 group blog / bài viết |
| 5.6 | Giỏ hàng + mini cart: thời gian giao, khuyến mãi, ghi chú, hoá đơn, gợi ý, cam kết | Trang giỏ hàng & Minicart |
| 5.7 | Tìm kiếm: trang kết quả + bảng dưới header | Trang Tìm kiếm & Dropdown Search |
| 5.8 | Trang nội dung mặc định `page` | Trang nội dung |
| 5.9 | Trang template riêng theo brief (liên hệ, về chúng tôi, FAQ, cửa hàng, yêu thích, size, 404…) | 15+ |

Theme onepage (`guides/onepage-guide.md` mục 5): mỗi tính năng đặc trưng trang chủ là một unit `feature-<tên>` trong 5.1;
trang liên hệ dạng landing là các unit `contact-<khối>` trong 5.9; không có unit landing page riêng.

Id unit dạng slug (`site-header`, `home-slider`, `page-contact`). Khối dùng chung nhiều trang (thanh bên, cam kết): một
snippet tên trung tính, nội dung một nơi, công tắc riêng mỗi trang. Bằng chứng: danh sách unit.

### 05.2 Hoàn tất mọi unit

Ghi được khi mọi unit đã xong 7 bước. Bằng chứng: số unit + đường dẫn các báo cáo unit.

---

Mỗi unit đi qua **đủ 7 bước**, theo thứ tự.

### U.1 Pattern discovery + reference map

Theo `guides/pattern-discovery.md`: tìm pattern có sẵn trong theme (base đã có khối tương tự?), lập reference map
structure / visual / behavior / motion từ mẫu đã duyệt. **Visual lấy số từ `design/spec/<mẫu>.json`** (các ref của unit:
font, cỡ, line-height, màu, padding / gap, radius, kích thước box), không ước lượng từ ảnh. Mẫu chưa có `data-ref` thì gắn
vào `design/src/` rồi chạy `design-fidelity --spec --write` trước. Còn nhiều lựa chọn hợp lý thì hỏi user với phương án cụ
thể; không hỏi điều contract đã quyết. Unit giao cho Kiro: viết gói job theo `playbook/AGENT-JOBS.md` ở bước này.
Bằng chứng: reference map (ghi trong `reports/units/<unit>.md`) + đường dẫn spec.

### U.2 Code theo mẫu đã duyệt

- Liquid render markup, JS chỉ tăng cường (`AGENTS.md`, `coding-standard.md`, `component-library.md`).
- Báo file mới trước khi tạo (đường dẫn, mục đích, caller, deploy).
- Ảnh setting qua `render-img` với id setting; JS điền ảnh vào thẻ có sẵn thì luôn render thẻ (`settings-v2-guide.md` 5.1).
- Section cuộn theo `scroll-viewport.md`; icon theo `icon-guide.md`; CSS chặn hiển thị phân loại ngay
  (`performance.md` mục 4), sửa nguồn critical CSS chứ không sửa `critical.css`.
- Đối chiếu `lessons-learned.md` trước khi viết.
- **PageSpeed ngay lúc code** (`performance.md`): ảnh setting lớn truyền `sizes` vào `render-img`; khối ở màn hình đầu thì
  rà `head_preload` (preload đúng ảnh LCP, gỡ preload của khối bị thay); CSS chỉ một trang dùng không đưa vào nguồn
  critical; popup / thông báo nổi chỉ mở sau tương tác.

- Ghi `design/spec/<unit>.map.json`: mỗi ref của unit → selector duy nhất trên trang store.

Bằng chứng: danh sách file tạo / sửa.

### U.3 Settings của unit + giá trị mặc định

Setting vào đúng group / khối (`settings-v2-guide.md` mục 2–3); header viết đúng **cấp** (số đoạn); label theo bộ từ
chuẩn; `info` cho kích thước ảnh. Chạy `settings-validate --write` để bổ sung data theo `default` và đánh số header.
Ảnh demo của unit thêm vào `design/images/README.md`. Bằng chứng: id setting đã thêm + kết quả validate.

### U.4 Gắn setting-id (annotate + gắn tay)

```bash
node scripts/settings-annotate-text.mjs --theme=… --write
```

Xem `git diff`, rồi gắn tay phần `remaining` thật sự là chữ hiển thị (chữ lẫn icon, chữ theo nhánh if/else). Không gắn
lên giá trị đã biến đổi (handle, URL). Bằng chứng: số chỗ gắn tự động + danh sách gắn tay.

### U.5 Kiểm tra tự động

```bash
node scripts/settings-validate.mjs --theme=…
node scripts/check-liquid-blocks.mjs --theme=…
node scripts/audit-custom-element-display.mjs --theme=…
node scripts/audit-form-controls.mjs --theme=…
node scripts/build-critical-css.mjs --theme=…
```

Không có lỗi mới do unit này (custom element mới phải có `display`, ô nhập ≥ 16px, không xung đột cascade). Bằng chứng:
kết quả từng lệnh.

### U.6 Kiểm tra trên trình duyệt

**So khớp design trước tiên** (khi theme đã đồng bộ lên store):

```bash
node scripts/design-fidelity.mjs --name=<slug> --compare --spec=design/spec/<mẫu>.json --map=design/spec/<unit>.map.json \
  --url=<trang store> --root=<ref khung unit> --shot=reports/units/<unit>-fidelity.jpg
```

`mismatchCount` = 0 và `unmapped` rỗng mới được đưa user xem; lệch có chủ đích (user đã đồng ý, giới hạn Haravan) ghi vào
báo cáo unit kèm lý do. `font-loaded: false` nghĩa là font của mẫu chưa nạp trên store. Ảnh ghép mẫu | store dùng khi
trình user. Mẫu mobile có spec riêng thì chạy thêm với spec đó.

Unit tính năng onepage: chạy đúng kịch bản trong `design/features.md`, so chuyển động với prototype, thử
`prefers-reduced-motion`, đo INP / TBT trang chủ.

Sau đó: desktop + mobile; trạng thái rỗng / một item / nhiều item; ảnh tải đúng cỡ (`currentSrc` không phải bản gốc cho ô nhỏ); bàn phím và ARIA với UI tương tác; bấm thử từng chữ / ảnh trên
preview editor (`setting-id`). Đo trên store bằng `tools/content-manager/scripts/shot-page.mjs` / `debug-*` khi đã đồng
bộ theme. Phần chưa đo được ghi rõ "chưa kiểm tra" kèm lý do. Bằng chứng: ảnh chụp / kết quả script / ghi chú phần chưa đo.

### U.7 Ghi bài học mới

Lỗi mới gặp trong unit → ghi vào `guides/lessons-learned.md` (đúng mục) ngay. Không có thì ghi "không có bài học mới".
Bằng chứng: dòng đã thêm hoặc "không có".
