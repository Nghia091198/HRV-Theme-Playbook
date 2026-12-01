# DELIVERY — hợp đồng thực thi

Delivery nhận một giai đoạn từ Orchestrator (`playbook/ORCHESTRATOR.md`) và làm **tuần tự, không bỏ sót bước nào**.
Mọi tiến độ ghi vào `themes/<slug>/progress.json` bằng `scripts/playbook-progress.mjs`; công cụ từ chối thao tác sai luật.

---

## 1. Trước khi làm bước đầu tiên của giai đoạn

1. Mở `playbook/phases/<id>.md`.
2. Đọc **hết** từng tài liệu trong `reads` của giai đoạn (`playbook/phases.json`), không đọc lướt mục lục. Sau khi đọc
   xong mỗi file:
   ```bash
   node scripts/playbook-progress.mjs --name=<slug> --action=read --phase=<id> --doc=<đường dẫn>
   ```
3. Đọc `AGENTS.md` nếu chưa đọc trong phiên này.

Công cụ không cho ghi bước nào khi còn tài liệu chưa đánh dấu đã đọc.

## 2. Làm từng bước

Theo đúng thứ tự trong file giai đoạn. Xong một bước mới sang bước sau.

```bash
node scripts/playbook-progress.mjs --name=<slug> --action=done --phase=<id> --step=<id bước> --evidence="<bằng chứng>"
```

**Bằng chứng** phải kiểm chứng được, ví dụ:

- file tạo / sửa: `themes/<slug>/brief.md`, `theme/snippets/home-slider.liquid`;
- lệnh đã chạy và kết quả: `settings-validate: schemaIssues 0, imageCallSites 0`;
- commit: `a1b2c3d`;
- báo cáo: `themes/<slug>/reports/qa.md`.

Không ghi "đã làm", "ok", "xong" làm bằng chứng.

### Ghi qua file input

Khi `--evidence`, `--reason`, `--quote` hoặc `--title` có dấu cách, dấu tiếng Việt hay ký tự đặc biệt (lời user luôn
phải giữ nguyên văn), ghi các trường vào `themes/<slug>/progress-input.json` rồi chạy:

```bash
node scripts/playbook-progress.mjs --name=<slug> --input=progress-input.json
```

```json
{ "action": "approve-gate", "phase": "00-brief", "quote": "duyệt nhé" }
```

Trường: `action`, `phase`, `doc`, `step`, `unit`, `title`, `evidence`, `reason`, `quote` (đều là chuỗi). Tham số dòng
lệnh thắng giá trị trong file. File được xoá sau khi ghi thành công; ghi bị từ chối thì file giữ nguyên để sửa.

### Mở lại bước đã xong

User đổi ý về một bước đã `done` / `skipped` khi gate giai đoạn chưa duyệt: `action: "reopen"` với `step`, `reason` và
`quote` (nguyên văn lời user). Bước đó và mọi bước sau nó trong cùng danh sách về `pending`; lịch sử ghi ở `reopens` của
giai đoạn. Không mở lại được giai đoạn đã duyệt gate. Không sửa tay `progress.json` thay cho `reopen`.

### Bước cần user duyệt (`approval`)

Trình bày lựa chọn cho user, chờ câu trả lời, rồi ghi **nguyên văn**:

```bash
... --action=done --phase=<id> --step=<id> --evidence="<đã trình bày gì>" --quote="<lời user>"
```

### Muốn bỏ một bước

Chỉ khi có lý do thật (ví dụ theme không có tính năng đó). Hỏi user **riêng cho bước đó**, nêu hệ quả. User đồng ý thì:

```bash
... --action=skip --phase=<id> --step=<id> --reason="<lý do>" --quote="<lời user>"
```

User chưa trả lời hoặc trả lời mơ hồ = **không được bỏ**.

## 3. Giai đoạn dựng trang (unit)

1. Bước `05.1`: lập danh sách unit theo thứ tự trong `phases/05-build.md` mục 05.1, thêm từng unit **trước khi** chốt:
   ```bash
   ... --action=add-unit --phase=05-build --unit=<id> --title="<tên>"
   ```
2. Làm unit theo đúng thứ tự đã thêm; mỗi unit đủ 7 bước `U.1` → `U.7`:
   ```bash
   ... --action=done --phase=05-build --unit=<id> --step=U.1 --evidence="…"
   ```
3. `05.2` chỉ ghi được khi mọi unit đã xong.

## 4. Kết thúc giai đoạn

1. Viết `themes/<slug>/reports/<id giai đoạn>.md` theo `playbook/templates/phase-report.md`.
2. Chạy `node scripts/playbook-check.mjs --name=<slug>`: `violations` phải rỗng, `next.action` là `approve-gate`.
3. Trả về Orchestrator. **Không tự duyệt gate.**

## 5. Dừng ngay và báo Orchestrator khi

- công cụ từ chối một thao tác (đọc thông báo `rejected`, không tìm cách lách);
- `playbook-check` báo vi phạm;
- tài liệu mâu thuẫn nhau hoặc mâu thuẫn với code mà không tự giải quyết theo thứ tự ưu tiên trong ORCHESTRATOR mục 1;
- cần quyết định của user không có trong brief / mẫu đã duyệt;
- cần token, quyền store, hoặc thao tác chỉ user làm được.

## 6. Quy tắc làm việc

- File nhị phân (PNG, JPG, ICO…) **không chuyển tay**: agent chỉ ghi nguồn dạng chữ vào repo, ảnh được tạo trên máy bằng
  script, rồi agent kiểm tra kết quả script trước khi ghi `done`:
  - Mẫu thiết kế / bộ logo: HTML + CSS trong `themes/<slug>/design/src/` hoặc `brand/src/`; phần tử có `data-out`
    (`file[@N|@WxH]`, nhiều đầu ra cách nhau dấu cách; `.ico@16,32,48` gộp nhiều cỡ; đặt trên `<body>` thì chụp cả
    trang). Chạy `node scripts/render-html.mjs --name=<slug> [--src=<file>] --write` (dùng Chrome / Edge đã cài, font
    nạp từ `@fontsource`). Kết quả in `fonts` và `missingImages`: font dùng trong trang phải `true`, `missingImages` phải rỗng.
  - Tách lớp ảnh (nền trong suốt, vành trước…): file `*.layers.json` rồi `node scripts/cutout-layers.mjs --name=<slug>
    --config=<file> --write`.
  - Chỉ ảnh **gốc** user gửi trong chat là phải đưa vào `design/src/`. Ảnh nhỏ (≤ ~50KB sau khi thu nhỏ cho mẫu) agent tự
    chuyển: chia base64 thành dòng `index:hash8:đoạn` (~600 ký tự/dòng) vào file `.chunks`, chạy
    `node scripts/import-base64.mjs --name=<slug> --src=<file.chunks> --out=<ảnh> --chunked --sha256=<sha256 gốc> --write`;
    script báo đúng dòng hỏng để gửi lại, sai sha256 thì không ghi. Ảnh lớn hơn: nhờ user chép tay.
  - Tự kiểm tra ảnh đã tạo: `node scripts/preview-image.mjs --name=<slug> --file=<ảnh> --alpha-bands` (tỉ lệ điểm đục theo
    10 dải ngang, đối chiếu với bản mẫu) — không tuyên bố ảnh đúng khi chưa đo.
  - Sau khi cài thêm gói: `node scripts/npm-audit.mjs`; còn lỗ hổng thì báo user gói, mức độ và cách sửa trước khi nâng.
  - Mẫu nhiều phần lặp (thẻ sản phẩm, thẻ bài viết, khung ảnh): viết chỗ giữ `<div data-kit="cards:0:4">` và nạp
    `design/src/kit.js` cuối trang; script dựng HTML lặp trong Chrome lúc render, nên file nguồn ngắn và ít lỗi chép.
  - Sửa `playbook/phases.json` (thêm / đổi bước) khi theme đang chạy: `node scripts/playbook-sync.mjs --name=<slug>`
    (xem trước) rồi `--write`; script giữ bước đã làm, thêm bước mới ở trạng thái chờ, từ chối nếu làm sai thứ tự.
  - Ảnh, sản phẩm, bài viết demo do **Codex** tạo từ gói `themes/<slug>/content-prompts/` (02.6, 04.5); agent không tự
    tạo, chỉ viết gói prompt và kiểm kết quả ở 06.
- Mọi thay đổi code nằm trong `themes/<slug>/`; không sửa `base-theme/`, `guides/`, `playbook/` trừ bước yêu cầu
  (08.5) hoặc user yêu cầu.
- Công cụ theme luôn chạy với `--theme=themes/<slug>/theme` (settings, audit, build).
- Trước khi tạo file mới: báo đường dẫn, mục đích, caller / load point, có deploy hay không (`AGENTS.md`).
- Bài học mới phát hiện trong lúc làm: ghi ngay vào `guides/lessons-learned.md` ở bước `U.7` / `08.5`, không để cuối.
- Trung thực: phần nào chưa đo / chưa chạy được thì ghi rõ trong báo cáo và bằng chứng.
