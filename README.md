# Haravan Theme Playbook

Quy trình và công cụ để dựng theme Haravan mới từ theme nền **FOX ActiveWear v2.000** (`base-theme/`), do agent thực
hiện tuần tự theo giai đoạn, có gate duyệt của người và sổ tiến độ kiểm chứng được.

## Dựng một theme mới

Với agent: yêu cầu "tạo theme …" → agent đọc `playbook/ORCHESTRATOR.md`.

Chạy tay:

```bash
node scripts/playbook-init.mjs --name=<slug>          # tạo themes/<slug>/ từ base + progress.json
node scripts/playbook-check.mjs --name=<slug>         # vi phạm + việc tiếp theo
node scripts/playbook-progress.mjs --name=<slug> --action=<read|done|skip|add-unit|approve-gate> --phase=<id> …
```

| Giai đoạn | |
|---|---|
| 00 Brief · 01 Thương hiệu & logo · 02 Hướng thiết kế | định hướng, user duyệt từng gate |
| 03 Khởi tạo từ base · 04 Khung settings v2 | theme nền mang thương hiệu mới |
| 05 Dựng trang (mỗi trang / section là một unit 7 bước) | code, settings, `setting-id`, kiểm tra |
| 06 Nội dung demo · 07 QA · 08 Đóng gói & bàn giao | storefront hoàn chỉnh, zip, handover |

Chi tiết từng bước: `playbook/phases/*.md`; danh sách máy đọc: `playbook/phases.json`.

## Công cụ theme

Mọi lệnh nhận `--theme=<thư mục theme>` (mặc định `base-theme`; theme mới `themes/<slug>/theme`).

| Lệnh | Việc |
|---|---|
| `settings-validate.mjs [--write] [--prune]` | Kiểm tra / chuẩn hoá settings v2 (schema, header, data, Liquid) |
| `settings-audit-liquid.mjs` | Báo cáo key settings Liquid dùng / thiếu / mồ côi |
| `settings-annotate-text.mjs [--write]` | Gắn `setting-id` cho chữ hiển thị từ settings |
| `settings-replace-group.mjs --group=<slug> [--write]` | Viết lại một group settings |
| `build-critical-css.mjs [--write]` | Gói critical CSS từ nguồn, kiểm tra cascade, purge, phát hiện lệch |
| `check-liquid-blocks.mjs`, `qc-theme-audit.mjs`, `audit-*.mjs` | Kiểm tra tĩnh |
| `design-fidelity.mjs --spec / --compare` | Số đo `data-ref` từ mẫu HTML; so computed style trang store với mẫu, ảnh ghép mẫu \| store |
| `setting-images-pack.mjs --name=<slug> [--write]` | Gom ảnh setting theo group vào `upload-settings/` + `DANH-SACH-UP.md` |
| `jobs-dashboard.mjs [--serve \| --write]` | Bảng theo dõi job Claude / Kiro / Codex + tiến độ theme (`http://127.0.0.1:4321`) |
| `agent-job.mjs`, `agent-cli-check.mjs` | Chạy job Kiro / Codex trong git worktree, guard phạm vi file, merge (`playbook/AGENT-JOBS.md`) |
| `cleanup-theme-final.mjs`, `strip-*-comments.mjs`, `inspect-commented-libs.mjs` | Dọn trước khi phát hành |

QA trên store và đăng nội dung: `tools/content-manager/` (`npm install` trong thư mục đó; token Haravan chỉ lưu ở biến
môi trường máy, qua `set-haravan-token.cmd`).

## Phát triển repo

```bash
npm test                                  # test công cụ settings + playbook
node scripts/playbook-check.mjs           # manifest khớp tài liệu giai đoạn
```

Quy ước: `AGENTS.md`, `CLAUDE.md`, `guides/`.
