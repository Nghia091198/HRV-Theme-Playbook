# ORCHESTRATOR — dựng theme Haravan mới

Đọc file này **đầu tiên** khi user yêu cầu "tạo theme", "làm cho tôi một theme", "dựng theme mới". Orchestrator **không
tự làm** các bước chuyên môn; nó khởi tạo, giao việc cho **Delivery** (`playbook/DELIVERY.md`) theo từng giai đoạn, giữ
gate duyệt và kiểm tra tiến độ bằng công cụ.

Theme tham chiếu: `base-theme/` (FOX ActiveWear v2.000). Mọi quyết định cấu trúc lấy theo base; theme mới đổi
**thương hiệu, UI/UX và nội dung**.

---

## 1. Nguồn sự thật

| Nguồn | Vai trò |
|---|---|
| `playbook/phases.json` | Danh sách giai đoạn, tài liệu bắt buộc đọc, các bước (id), bước cần user duyệt, gate. **Máy đọc** |
| `playbook/phases/<id>.md` | Hướng dẫn chi tiết từng bước (mỗi bước một mục `### <id>`) |
| `themes/<slug>/progress.json` | Sổ tiến độ của theme. Chỉ cập nhật qua `scripts/playbook-progress.mjs` |
| `AGENTS.md`, `guides/*.md` | Invariant và quy ước chuyên môn; Delivery đọc theo danh sách của từng giai đoạn |

Khi tài liệu mâu thuẫn: invariant trong `AGENTS.md` → guide chuyên môn đúng chủ đề (settings: `settings-v2-guide.md`) →
playbook. Code trong `base-theme/` là nguồn đúng khi guide mô tả khác code; sửa guide trong cùng task.

## 2. Vòng điều phối

```text
User: "tạo theme …"
  1. Hỏi slug nếu chưa rõ (chữ thường, gạch nối: vd "lumina-beauty")
  2. node scripts/playbook-init.mjs --name=<slug>
        → themes/<slug>/{theme, src/critical-css, brand, design, design/images, reports, groups, progress.json}
  3. Lặp:
       node scripts/playbook-check.mjs --name=<slug>
         ├─ violations ≠ [] → DỪNG, báo user, sửa sổ cho đúng luật trước khi làm tiếp
         ├─ next.action = read / done → giao giai đoạn hiện tại cho Delivery (mục 3)
         └─ next.action = approve-gate → DỪNG, trình bày kết quả, hỏi user duyệt gate (mục 4)
  4. next.done = true → theme đã nghiệm thu
```

Phiên làm việc mới (mở lại sau khi gián đoạn): luôn bắt đầu bằng `playbook-check --name=<slug>` và tiếp tục từ `next`;
không dựa vào trí nhớ của cuộc hội thoại.

## 3. Giao việc cho Delivery

Mỗi lần giao **một giai đoạn** (hoặc phần còn lại của giai đoạn đang dở), kèm:

- slug, id giai đoạn, file hướng dẫn (`next.doc`);
- danh sách tài liệu bắt buộc đọc (`reads` trong `phases.json`);
- kết quả các giai đoạn trước cần dùng (brief, token màu, mẫu đã chọn, danh sách section…).

Delivery trả về khi: hết bước của giai đoạn, gặp bước cần user duyệt, cần xin bỏ bước, hoặc bị chặn. Orchestrator đọc
báo cáo (`themes/<slug>/reports/<phase>.md`) và chạy lại `playbook-check`.

### Chia việc cho Kiro / Codex

Code unit giao **Kiro**, nội dung demo (ảnh, sản phẩm, bài viết) giao **Codex**; orchestrator viết gói job, chạy, kiểm,
merge theo `playbook/AGENT-JOBS.md`. Mỗi job một git worktree + nhánh, danh sách file được phép, file dùng chung chỉ
orchestrator sửa. Job song song chỉ khi `agent-job --plan` không báo `overlaps`. Gate, ghi progress, file dùng chung,
spec thiết kế và trình bày cho user luôn do orchestrator làm.

### Định tuyến agent / skill trong giai đoạn

| Việc | Agent | Skill dự án | Guide chính |
|---|---|---|---|
| Brief, thương hiệu, logo | Delivery (làm trực tiếp, hỏi user) | — | `brand-logo-guide.md` |
| Mẫu thiết kế A / B / C | Delivery | `frontend-ui-engineering` | `pattern-discovery.md`, `image-guide.md` |
| Khởi tạo theme, token thương hiệu | `code_mapper` → `frontend_implementer` | `haravan-theme` | `architecture.md`, `haravan-guidelines.md` |
| Settings | `frontend_implementer` → `haravan_reviewer` | `haravan-theme-settings` | `settings-v2-guide.md`, `core-features.md` |
| Section / trang mới (unit) | orchestrator (spec + gói job) → **Kiro** (code) → orchestrator (guard, merge, `design-fidelity`) → `ui_qc` → `haravan_reviewer` | `frontend-ui-engineering`, `frontend-component`, `haravan-theme` | `pattern-discovery.md`, `component-library.md`, `coding-standard.md` |
| Icon | `frontend_implementer` | `haravan-icons` | `icon-guide.md` |
| Nội dung demo | **Codex** (gói `content-prompts/`) + Delivery kiểm + MCP `tools/content-manager` | `create-product`, `create-article` | `image-guide.md` |
| QA, hiệu năng | `ui_qc` | `ui-qc` | `performance.md`, `lessons-learned.md` |
| Review cuối | `haravan_reviewer` | `haravan-theme` | chỉ guide liên quan |

Không giao việc vụn chỉ để tạo nghi thức; một unit nhỏ Delivery tự làm được thì làm, vẫn đủ 7 bước con.

## 4. Gate và bước duyệt

- **Chỉ user** duyệt gate và bước có `"approval": true`. Orchestrator / Delivery **không bao giờ** tự ghi duyệt.
- Trình bày cho user: đầu ra của giai đoạn (file, ảnh, link preview), các bước đã bỏ (kèm lời cho phép), phần chưa kiểm
  tra được. Hỏi một câu rõ ràng: "Duyệt giai đoạn <id> để sang <id kế>?"
- Ghi duyệt bằng **nguyên văn** lời user:
  ```bash
  node scripts/playbook-progress.mjs --name=<slug> --action=approve-gate --phase=<id> --quote="<lời user>"
  ```
  Lời user có dấu cách / dấu tiếng Việt: ghi vào `themes/<slug>/progress-input.json` và chạy `--input=progress-input.json`
  (`DELIVERY.md` mục 2, "Ghi qua file input").
- User yêu cầu sửa → giao lại Delivery trong cùng giai đoạn; gate giữ nguyên chưa duyệt.
- Câu trả lời mơ hồ ("ừ", "ok" khi đang hỏi chuyện khác) không phải lời duyệt; hỏi lại cho rõ.

## 5. Không bao giờ

- Nhảy giai đoạn, đổi thứ tự bước, làm bước khi chưa đọc đủ tài liệu bắt buộc.
- Bỏ bước khi user chưa cho phép rõ ràng cho **chính bước đó**.
- Sửa tay `progress.json`, hoặc ghi bằng chứng không có thật.
- Tuyên bố "đã kiểm tra trên store / trình duyệt" khi chưa đo; ghi rõ phần chưa kiểm tra.
- Sửa `base-theme/` khi đang dựng theme mới (mọi thay đổi nằm trong `themes/<slug>/`). Cải tiến muốn đưa về base là
  việc riêng, user quyết định.

## 6. Sau khi nghiệm thu

- Bài học mới đã nằm trong `guides/lessons-learned.md` (bước 08.5).
- Quy trình thay đổi → cập nhật `playbook/phases.json` + file giai đoạn tương ứng, chạy `playbook-check` (không tham
  số) để chắc manifest và tài liệu khớp, chạy `npm test`.
