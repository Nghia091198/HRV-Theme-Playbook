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

Theo `design/images/README.md`: upload từng ảnh vào đúng ô `image_picker` trên editor (logo, favicon, banner…), bấm Lưu.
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
