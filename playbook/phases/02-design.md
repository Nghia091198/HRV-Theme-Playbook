# 02 — Hướng thiết kế

**Đầu vào:** `brief.md`, bộ logo, token màu.
**Đầu ra:** mẫu trong `themes/<slug>/design/`, `design/choices.md` (mẫu đã chọn), `design/sections.md` (danh sách section),
`themes/<slug>/design-confirmed/` (chỉ ảnh mẫu đã chốt, đánh số + `README.md`).
**Gate:** user duyệt bộ mẫu đã chọn và danh sách section.

### 02.1 Lập danh sách trang / khối cần mẫu

Theo thứ tự dựng ở `05-build.md` mục 05.1 (toàn site → trang chủ → danh mục → sản phẩm → …). Đối chiếu với `base-theme/`:
khối nào base đã có thì mẫu là **biến thể giao diện** của khối đó, khối mới hoàn toàn ghi rõ "mới". Ghi danh sách vào
`design/choices.md`. Bằng chứng: `design/choices.md`.

**Theme onepage** (`guides/onepage-guide.md`): trước khi lập danh sách, nghiên cứu tính năng trang chủ → `design/features.md`
(ứng viên có nguồn, bảng chấm điểm, 3–5 tính năng chọn, spec tương tác). Danh sách trang / khối: trang chủ gồm section kể
chuyện + từng tính năng đặc trưng (mỗi tính năng một khối); trang liên hệ dạng landing (từng khối); không có landing page
riêng; các trang cơ bản vẫn đủ.

### 02.2 Dựng 3 mẫu A / B / C cho mỗi trang / khối

Ảnh JPG, tên `{THEME}-{trang}-mau-{A|B|C}-{ten}.jpg` (vd `FOX-minicart-mau-A-gon-chot-don.jpg`), lưu `design/`. Theo
phong cách brief và token màu; ảnh minh hoạ trong mẫu tuân `guides/image-guide.md`. Nguồn mẫu là HTML + CSS trong
`design/src/` (`<body data-out="design/<tên>.jpg">`), render bằng `node scripts/render-html.mjs --name=<slug> --write`
(`DELIVERY.md` mục 6). Có thể duyệt theo đợt (trình bày
một nhóm trang, user chọn, rồi nhóm tiếp) nhưng phải đủ danh sách 02.1 trước khi sang 02.4. Bằng chứng: danh sách file.

**Gắn `data-ref` ngay trong HTML mẫu** — đây là nguồn số đo cho giai đoạn 05, code không ước lượng từ ảnh JPG. Mỗi phần tử
có ý nghĩa thiết kế một `data-ref` duy nhất trong file, tên `<khối>-<phần>` (`hero`, `hero-title`, `hero-cta`,
`card-title`, `card-price`, `grid`): khung section, lưới / hàng, tiêu đề, mô tả, giá, nút, nhãn, ảnh, thẻ đầu tiên của
mỗi loại thẻ. Mẫu trình bày nhiều khối trên một trang thì tiền tố theo khối để không trùng.

**Tự chấm trước khi trình user** — mỗi section gắn `data-section="<loại>"` (không lặp loại), lưới thẻ `data-grid`, phần
tử minh hoạ trạng thái `data-state="<tên>"`, rồi chạy:

```
node scripts/design-lint.mjs --html=themes/<slug>/design/src/<file>.html --expect=<expect.json>
```

`expect.json`: `{"pageType":"about","paletteFrom":"../../brief.md","fonts":[...],"requiredSections":[...],"requiredStates":[...]}`.
Mẫu dưới 90 điểm sửa xong mới trình; các luật và lời chê gốc ở `training/design/rules-for-worker.md`. Máy không chấm
được độ mới / thẩm mỹ: tự soát theo `training/design/human-review.md` (nhất là "khác theme trước", "tầm brand global").

Theme onepage: mỗi tính năng đặc trưng thêm storyboard 3 khung trong mẫu trang chủ và prototype chạy được
`design/src/proto-<tính-năng>.html` để user bấm thử (`onepage-guide.md` mục 3).

### 02.3 Dựng bộ mẫu bắt buộc: popup, sales pop

Theo `guides/core-features.md` mục 1–2, dựng theo phong cách theme mới:

- Popup đăng ký nhận tin: **3 mẫu Banner + 3 mẫu Form** (`{THEME}-popup-banner-mau-…`, `{THEME}-popup-form-mau-…`);
- Thông báo đơn hàng gần đây: **3 mẫu góc trái dưới** (`{THEME}-sales-pop-mau-…`), không nhãn "Đã xác thực".

Bằng chứng: danh sách file.

### 02.4 User chọn mẫu cho từng trang / khối

Ghi lựa chọn vào `design/choices.md` (trang / khối → mẫu → ghi chú chỉnh sửa của user). Bước duyệt: ghi nguyên văn lời
user (có thể gộp nhiều đợt, trích đủ).

**Gom mẫu đã chốt** — làm ngay sau mỗi lần user chốt (kể cả chốt từng đợt), không đợi hết 02:

1. Cập nhật `design/confirmed.json`: mỗi trang / khối một mục, đúng thứ tự dựng ở 05.1
   (`{ "slug", "page", "choice", "files": ["<ảnh trong design/>"], "note" }`; khối giữ base không có ảnh thì `files: []`).
2. Chạy `node scripts/design-confirm.mjs --name=<slug> --archive` (thử trước bằng `--dry`):
   - chuyển ảnh đã chốt sang `themes/<slug>/design-confirmed/`, đổi tên `NN-<slug>.jpg` (nhiều ảnh: `NN-<slug>-1.jpg`…);
   - ghi `design-confirmed/README.md` (bảng trang → mẫu → file → tên gốc → ghi chú);
   - `--archive` chuyển mẫu không chọn sang `design/archive/`, để `design/` chỉ còn `choices.md`, `sections.md`,
     `confirmed.json`, `src/`, `images/`.
3. Chạy lại được nhiều lần: ảnh đã chuyển thì bỏ qua; mẫu chốt lại (v2, v3…) thì sửa `files` rồi chạy lại.

4. Xuất spec số đo của mẫu đã chốt: `node scripts/design-fidelity.mjs --name=<slug> --spec --src=design/src/<mẫu>.html
   --write` → `design/spec/<mẫu>.json` (box + computed style của từng `data-ref`). `duplicates` phải rỗng.

Từ đây mọi giai đoạn sau (03 init, 05 build, 07 QA) mở mẫu ở `design-confirmed/` và số đo ở `design/spec/`, không tìm
trong `design/`.
Bằng chứng: `design-confirmed/README.md`.

### 02.5 Chốt danh sách section trang chủ / landing (design/sections.md)

Mỗi section một dòng, đúng thứ tự trên trang:

```text
| # | Section | Snippet (base hoặc mới) | Group settings dự kiến |
| 1 | Slider banner | home-slider.liquid (base) | 6.1. Trang chủ - Slider banner |
```

Danh sách này là nguồn cho group `6.x` (giai đoạn 04) và unit trang chủ (giai đoạn 05). Theme onepage: thêm bảng khối
trang liên hệ dạng landing (group riêng), và mỗi tính năng đặc trưng ghi rõ dòng "tính năng" + link prototype.
Bằng chứng: `design/sections.md`.

### 02.6 Gói prompt nội dung cho Codex: sản phẩm, danh mục, bài viết, trang (content-prompts/)

Chủ đề, màu, phong cách ảnh và các trang chính đã chốt nên nội dung demo **làm sớm, song song với các giai đoạn sau**:
agent không tự tạo ảnh / sản phẩm, mà viết gói prompt để **user giao cho Codex** (model 9Router) chạy trên máy user.
Đọc `playbook/templates/content-prompts/README.md` và `tools/content-manager/skills/IMAGE-ART-DIRECTION.md` trước khi viết.

Tạo `themes/<slug>/content-prompts/` từ bộ template, **mỗi vùng một file**:

| File | Nội dung | Làm ở |
|---|---|---|
| `00-chung-9router.md` | model, CLI, preflight, QC ảnh, manifest, an toàn store; mọi file khác trỏ về file này | 02.6 |
| `01-san-pham.md` | danh mục sản phẩm, biến thể, giá / tồn kho demo, visual spec, storyboard và prompt từng ảnh | 02.6 |
| `02-danh-muc.md` | collection, mô tả, SEO, ảnh danh mục (chip tròn, thẻ) | 02.6 |
| `03-bai-viet.md` | danh sách bài, dàn ý, độ dài, link nội bộ, ảnh bìa + ảnh trong bài theo mẫu bài viết đã chọn | 02.6 |
| `04-trang-noi-dung.md` | chữ các trang (Giới thiệu, Liên hệ, FAQ, Hệ thống cửa hàng, trang riêng…); ảnh trang chỉ viết khi mẫu trang đã chốt | 02.6 |
| `05-banner-anh-setting.md` | ảnh setting theo id (banner, slide, ảnh section, popup) | **04.5** |

Quy tắc: số liệu kích thước / tỷ lệ ảnh lấy từ mẫu đã chọn (`design/choices.md`); không bịa thành phần, chứng nhận, công
dụng; giá và tồn kho ghi rõ là demo; mọi thứ tạo trên store ở trạng thái **nháp / ẩn** cho tới giai đoạn 06. Bằng chứng:
danh sách file trong `content-prompts/` + commit.
