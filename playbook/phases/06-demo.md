# 06 — Nội dung demo

**Đầu vào:** theme đã dựng, `design/images/`, brief.
**Đầu ra:** storefront có sản phẩm, bài viết, trang, menu, mã khuyến mãi, ảnh setting đã upload; critical CSS build lại.
**Gate:** user duyệt storefront có nội dung demo.

Công cụ: MCP `tools/content-manager` (skill `create-product`, `create-article`, `IMAGE-ART-DIRECTION.md`). Cài đặt một
lần: `cd tools/content-manager && npm install`.

### 06.1 Xác nhận store đích và token (user tự nhập)

User chạy `tools/content-manager/set-haravan-token.cmd` để lưu `HARAVAN_ACCESS_TOKEN` vào biến môi trường máy mình.
**Token không bao giờ dán vào chat, file hay theme.** Kiểm tra kết nối bằng `node tools/content-manager/scripts/check-connection.mjs`.
Bước duyệt: ghi nguyên văn lời user xác nhận store đích.

### 06.2 Sản phẩm demo: đối chiếu kết quả gói Codex, tạo / xác minh trên store

Nguồn: kết quả user chạy `content-prompts/01-san-pham.md` bằng Codex (manifest, ảnh `APPROVED`, dữ liệu sản phẩm). Nếu
Codex đã tạo sản phẩm nháp trên store đích: đọc lại từng sản phẩm, đối chiếu handle / SKU / biến thể / ảnh với manifest,
rồi mới chuyển hiển thị. Nếu chưa: tạo theo skill `create-product` từ dữ liệu trong manifest, không tạo lại cái đã có.
Đủ biến thể (tên option Haravan đúng như file), ảnh theo từng biến thể, mô tả tiếng Việt, giá demo hợp lý. Bằng chứng:
danh sách handle đã tạo / xác minh + đường dẫn manifest.

### 06.3 Danh mục, bài viết và trang nội dung từ gói Codex

Nguồn: `content-prompts/02-danh-muc.md`, `03-bai-viet.md`, `04-trang-noi-dung.md`. Danh mục (gán sản phẩm), bài viết
cho blog, các trang nội dung, **trang dùng template riêng** (tạo trang và gán template `page.<view>`). Bằng chứng:
danh sách handle.

### 06.4 Menu

Menu chính (mega menu nếu theme dùng), menu footer, menu "Tìm nhiều" là các link `/search?q=…` (không phải trang chính
sách). Gán đúng ô `link_list` trong settings. Bằng chứng: danh sách menu + ô đã gán.

### 06.5 Mã khuyến mãi cho trang giỏ

Tạo mã khuyến mãi thật trên store, nhập vào settings khuyến mãi của trang giỏ. Bằng chứng: mã + ô settings.

### 06.6 Upload ảnh setting và gán template trang

Chạy `node scripts/setting-images-pack.mjs --name=<slug> --write`, đưa user thư mục `themes/<slug>/upload-settings/`
(mỗi thư mục con = một group trong editor, tên file = id ô) kèm `DANH-SACH-UP.md`. User up từng ảnh vào đúng ô
`image_picker`, bấm Lưu (watch không đẩy ảnh setting). Kéo settings về rồi chạy lại script: cột trạng thái phải hết
`chưa up`, `missingSource` chỉ còn ô cố ý để trống.
Kiểm tra trang template riêng đã gán đúng template (`tools/content-manager/scripts/check-live-theme-templates.mjs`).
Bằng chứng: danh sách ô đã upload + kết quả kiểm tra template.

### 06.7 Xuất content corpus, build lại critical CSS

```bash
node tools/content-manager/scripts/export-content-corpus.mjs --theme=themes/<slug>/theme
node scripts/build-critical-css.mjs --theme=themes/<slug>/theme
node scripts/build-critical-css.mjs --theme=themes/<slug>/theme --write
node scripts/show-purge-report.mjs --theme=themes/<slug>/theme
```

Rà danh sách selector bị gỡ (purge) trước khi đồng bộ. Bằng chứng: kết quả build + đã rà purge report.

### 06.8 Ngân sách PageSpeed mobile theo template

Làm ngay sau 06.7 (đã có ảnh demo, critical CSS mới) — không đợi tới QA (07.3 chỉ đo lại). Đo PageSpeed Insights
**mobile** cho trang chủ, 1 danh mục,
1 sản phẩm, 1 trang nội dung / landing nặng nhất. Mục tiêu: điểm hiệu năng ≥ 85, LCP ≤ 3 s, CLS = 0, TBT ≤ 200 ms.
Trước khi đo, rà theo `performance.md` (checklist mục 8):

- `head_preload.liquid`: chỉ preload ảnh LCP **của bố cục đang bật** (không còn preload slider / khối của base đã bỏ),
  bằng `imagesrcset` + `imagesizes` khớp thẻ ảnh; logo không `fetchpriority=high`.
- Ảnh setting lớn qua `render-img` có `sizes` (sinh `srcset`); ảnh JS gắn đã mang hậu tố cỡ (trừ PNG); ảnh sản phẩm ô
  nhỏ `medium`. Kiểm tra trên DOM: chỉ ảnh LCP có `fetchpriority="high"`, ảnh dưới màn hình đầu là `lazy` (tham số
  `include` hay bị dính).
- `critical.css` không chứa CSS chỉ một trang dùng; CSS không chặn ở trang chủ nạp khi rảnh / tương tác.
- CSS màn hình đầu nhúng cho trang chủ, danh mục, sản phẩm: dò `above-fold-<template>.json` (desktop + mobile, DOM gốc
  + sau JS), build, rồi tắt mọi stylesheet để so ảnh chụp màn hình đầu (`performance.md` mục 4).
- Script của khối / component nạp sau `load` ở 3 template trên; ảnh thứ hai thẻ sản phẩm ẩn trên cảm ứng; slide gallery
  sau slide đầu tải bằng lazysizes; slider có CSS trạng thái chưa khởi tạo.
- Mục "LCP breakdown": *element render delay* lớn → CSS chặn / preload sai; *resource load delay* lớn → ảnh LCP chưa
  được preload hoặc `loading="lazy"`.

Chưa đạt mục tiêu thì sửa rồi đo lại (điểm dao động ±5, đo 2 lần). Bằng chứng: bảng điểm / LCP / CLS từng trang + link
báo cáo PageSpeed, và lý do nếu trang nào chưa đạt.
