# 03 — Khởi tạo theme từ base

**Đầu vào:** `themes/<slug>/theme/` (bản sao `base-theme/` do `playbook-init` tạo), `brief.md`, bộ logo, `design/choices.md`,
`design/sections.md`, ảnh mẫu chốt `design-confirmed/`.
**Đầu ra:** theme nền mang thương hiệu mới, chưa dựng giao diện từng trang.
**Gate:** user duyệt theme nền sau khi áp thương hiệu.

Mọi lệnh công cụ dùng `--theme=themes/<slug>/theme`.

### 03.1 Kiểm tra theme vừa sao chép từ base đều sạch

```bash
node scripts/settings-validate.mjs --theme=themes/<slug>/theme
node scripts/check-liquid-blocks.mjs --theme=themes/<slug>/theme
node scripts/build-critical-css.mjs --theme=themes/<slug>/theme
```

Kỳ vọng: validate sạch, Liquid cân thẻ, critical CSS chỉ lệch dòng `utilities.min.css` (do chưa có content corpus —
`performance.md` mục 4). Ghi kết quả vào bằng chứng; lệch khác thì dừng báo Orchestrator.

### 03.2 Gỡ trang / section của base không dùng

Theo `design/choices.md` và `design/sections.md`. Với mỗi phần gỡ:

1. Tìm mọi nơi gọi (snippet, template, CSS / JS nạp ở `head_styles`, `footer-scripts`, `shop-config`).
2. Gỡ markup, asset, group settings (`settings-replace-group` hoặc sửa schema).
3. `node scripts/settings-validate.mjs --theme=… --prune --write` để dọn key data.
4. `node scripts/qc-theme-audit.mjs --theme=…`: mục `unreferenced` không còn file mồ côi do lần gỡ này.

Không gỡ tính năng chuẩn (`guides/core-features.md`). Bằng chứng: danh sách file / group đã gỡ + kết quả validate.

### 03.3 Áp token thương hiệu (font, màu, bo góc, nền)

- `default` trong schema + giá trị trong data: 2 font, màu nền / chữ, 2 bộ màu nút (`core-features.md` mục 0), trùng
  token `ink` / `accent` của brief.
- Biến CSS hình dạng (bo góc, nền kính, bóng) trong nguồn `themes/<slug>/src/critical-css/` và CSS tính năng; **không sửa
  trực tiếp** `assets/critical.css`.

Bằng chứng: danh sách key đã đổi + file CSS đã sửa.

### 03.4 Logo, favicon, ảnh chia sẻ

- Logo / favicon là `image_picker`: ghi vào `design/images/README.md` file nào upload vào ô nào (`logo` ←
  `brand/02-lockup-ngang/*-header@2x.png`, `favicon` ← `brand/05-favicon/favicon-32.png`). Upload thật làm ở 06.6.
- Ảnh tĩnh theme (ảnh chia sẻ mặc định, `no_image.jpg`…) thay trong `theme/assets/` theo `image-guide.md`.

Bằng chứng: file đã thay + `design/images/README.md`.

### 03.5 Build critical CSS (hoặc ghi lý do hoãn)

`node scripts/build-critical-css.mjs --theme=… --write` khi kiểm tra không còn xung đột cascade. Theme mới chưa có nội dung
store nên bước purge chỉ dựa trên code theme; ghi rõ sẽ build lại ở 06.7 khi có corpus. Bằng chứng: kết quả build.

### 03.6 Báo cáo khác biệt so với base

`reports/03-init.md`: phần đã gỡ, token đã đổi, file đã sửa, tính năng chuẩn giữ nguyên, việc hoãn sang giai đoạn sau.
Bằng chứng: đường dẫn báo cáo.
