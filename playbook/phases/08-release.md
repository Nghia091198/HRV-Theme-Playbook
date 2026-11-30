# 08 — Đóng gói và bàn giao

**Đầu vào:** theme đã QA, báo cáo QA đã duyệt.
**Đầu ra:** zip theme, `themes/<slug>/handover.md`, bài học đã cập nhật.
**Gate:** user nghiệm thu.

### 08.1 Dọn file thừa và comment

```bash
node scripts/cleanup-theme-final.mjs --theme=themes/<slug>/theme
node scripts/strip-liquid-comments.mjs --theme=themes/<slug>/theme
node scripts/strip-css-comments.mjs --theme=themes/<slug>/theme
node scripts/inspect-commented-libs.mjs --theme=themes/<slug>/theme
```

Chạy không `--write` trước, rà danh sách; vùng thư viện đã bọc comment trong `plugins-js.liquid` phải rà banner
(`inspect-commented-libs`) trước khi gỡ (`performance.md` mục 5). Sau đó `--write` (có backup trong thư mục tạm).
Bằng chứng: kết quả dry-run và write.

### 08.2 Critical CSS không lệch nguồn

`node scripts/build-critical-css.mjs --theme=themes/<slug>/theme`: `drift: false`, không xung đột cascade. Bằng chứng:
kết quả lệnh.

### 08.3 Đóng gói zip theme

Zip **nội dung** thư mục `themes/<slug>/theme/` (gốc zip là `assets/`, `config/`, `layout/`, `snippets/`,
`templates/`…), không kèm `.haravan-cli_local.json`. Tên `{slug}-v{phiên bản}.zip` (vd `lumina-beauty-v1.000.zip`). Zip
không commit (`.gitignore`); ghi đường dẫn lưu. Bằng chứng: tên file, dung lượng, nơi lưu.

### 08.4 Viết handover.md

Theo `playbook/templates/handover.md`:

- danh sách file đồng bộ lên Haravan + file cần **xoá trên store** (đã đổi tên / gỡ);
- trang cần gán template, menu / settings cần chọn, ảnh cần upload;
- cấu hình bắt buộc (bấm Lưu settings một lần sau khi đồng bộ, `shop_buying` / `shop_price_show`);
- lỗi còn tồn từ báo cáo QA, phần chưa kiểm tra.

Bằng chứng: đường dẫn `handover.md`.

### 08.5 Cập nhật lessons-learned và playbook

- Rà `reports/` của theme: bài học chưa ghi → thêm vào `guides/lessons-learned.md`.
- Quy trình thay đổi trong lần dựng này → sửa `playbook/phases.json` + file giai đoạn, chạy `node scripts/playbook-check.mjs`
  (không tham số) và `npm test`.
- Cải tiến nên đưa về `base-theme/` → liệt kê trong handover, **không tự sửa base** (user quyết định).

Bằng chứng: dòng đã thêm / file đã sửa, hoặc "không có thay đổi".
