# AGENT-JOBS — chia việc cho Kiro / Codex, orchestrator kiểm soát

Phiên Claude là **orchestrator**: viết gói job, chạy job, kiểm tra, merge, ghi progress, giữ gate. Worker chạy trên máy
user bằng CLI không tương tác, mỗi job trong **git worktree + nhánh riêng** nên không đè nhau.

| Worker | Vai trò | Lệnh (do `scripts/agent-job.mjs` dựng) |
|---|---|---|
| **Kiro** (`kiro-cli` ≥ 3.8) | code unit (section / trang), mảnh settings, sửa lỗi audit | `kiro-cli chat --no-interactive --trust-workspace --trust-tools=… --model … --effort …` |
| **Codex** (`codex` ≥ 0.163) | nội dung: ảnh setting / sản phẩm / bài viết theo `content-prompts/` (model 9Router) | `codex exec --json --sandbox workspace-write -` |
| **Orchestrator** | spec thiết kế, gói job, review, merge, file dùng chung, gate | — |

Kiểm tra CLI trên máy: `node scripts/agent-cli-check.mjs` (phiên bản, danh sách model Kiro kèm hệ số credit).

## 1. Vòng một job

```bash
node scripts/agent-job.mjs --plan=themes/<slug>/jobs            # kiểm job hợp lệ + 2 job không giành cùng file
node scripts/agent-job.mjs --job=themes/<slug>/jobs/<id>/job.json --start
node scripts/agent-job.mjs --job=… --status [--tail=15]         # pid, result.json, file đã đổi, cuối log
node scripts/agent-job.mjs --job=… --guard                      # file ngoài phạm vi / file dùng chung / file không khai
node scripts/agent-job.mjs --job=… --merge                      # chỉ khi guard đạt và result.status = done
node scripts/agent-job.mjs --job=… --cleanup [--force]          # gỡ worktree + nhánh
```

Theo dõi cả ba bên:

```bash
node scripts/jobs-dashboard.mjs --serve        # user mở http://127.0.0.1:4321 — tự làm mới 5 giây / lần
node scripts/jobs-dashboard.mjs                # orchestrator: JSON gọn (hàng việc của Claude + trạng thái mọi job)
node scripts/jobs-dashboard.mjs --write        # bản chụp tĩnh reports/jobs-dashboard.html
```

Dashboard đọc `themes/*/jobs/*/job.json`, worktree, `result.json`, guard, lịch sử merge và `progress.json`: cột **Claude**
(review & merge, giao lại, gate / bước chờ user duyệt), cột **Kiro**, cột **Codex**, tiến độ từng giai đoạn theme.
Orchestrator dùng lệnh JSON thay cho `--status` từng job khi cần nhìn toàn cục (rẻ token hơn).

Sau `--merge`, orchestrator chạy kiểm tra của unit (`unit-check.mjs`, `design-fidelity --compare`) trên nhánh chính;
lỗi thì giao lại job sửa (cùng id, `--start` dùng lại worktree) chứ không tự sửa vụn.

## 2. Gói job (`themes/<slug>/jobs/<id>/`)

| File | Nội dung |
|---|---|
| `job.json` | `id`, `agent` (`kiro` / `codex`), `model`, `effort`, `prompt` (`JOB.md`), `allowed` (glob file được sửa), `commit` (thông điệp + trailer), tuỳ chọn `base`, `trustTools`, `allowShared` |
| `JOB.md` | theo `playbook/templates/job/JOB.md`, **≤ ~150 dòng** |

`JOB.md` là thứ duy nhất worker đọc từ orchestrator. Viết sẵn mọi thứ cần, đừng bảo worker "đọc guide":

1. Mục tiêu một câu + ảnh mẫu chốt (`design-confirmed/NN-….jpg`).
2. **Spec số đo**: trích các ref của unit từ `design/spec/<mẫu>.json` (font, cỡ, màu, khoảng cách, radius, kích thước).
3. File được sửa / tạo (đúng `allowed`) và file tham khảo chỉ đọc (pattern có sẵn trong theme).
4. Ràng buộc trích từ guide **chỉ phần liên quan** (vd 5–10 dòng invariant Haravan, `render-img`, `setting-id`).
5. Map `data-ref → selector` worker phải ghi vào `design/spec/<unit>.map.json`.
6. Lệnh tự kiểm worker phải chạy (`check-liquid-blocks`, `check-js-syntax`, `node --check`).
7. Mẫu `result.json`.

## 3. Chống đè / xung đột

- **File dùng chung chỉ orchestrator sửa** (`SHARED_FILES` trong `scripts/lib/agent-job.mjs`): `progress.json`,
  `settings_schema.json`, `settings_data.json`, `critical.css` + `src/critical-css/**`, `guides/`, `playbook/`, `scripts/`,
  `base-theme/`. Job khai `allowed` chạm các file này bị từ chối khi `--start`; worker lỡ sửa thì `--guard` chặn merge.
- Worker cần settings → ghi **mảnh group** `themes/<slug>/groups/<group>.json`; orchestrator áp bằng
  `settings-replace-group.mjs --group=<group> --write` rồi `settings-validate --write`.
- Worker cần CSS chặn hiển thị → ghi `themes/<slug>/jobs/<id>/out/critical.css`; orchestrator chuyển vào nguồn và build.
- Hai job chạy song song không được khai cùng glob (`--plan` báo `overlaps`). Snippet / asset dùng chung nhiều unit
  (card sản phẩm, header) thuộc một job duy nhất trong cùng đợt.
- Merge tuần tự từng job; xung đột git thì dừng, không ép.

## 4. Tiết kiệm token / credit

| Việc | Ai | Model gợi ý (hệ số credit Kiro) |
|---|---|---|
| Unit giao diện thường | Kiro | `claude-sonnet-5.5` (1.3), effort `medium` |
| Unit nhiều JS / commerce (giỏ, mix quà, bộ lọc) | Kiro | `claude-sonnet-5.5` effort `high`; lên `claude-opus-5.5` (2.0) chỉ khi sửa lại lần 2 vẫn sai |
| Mảnh settings, gắn `setting-id`, sửa lỗi audit, viết content-prompt | Kiro | `claude-haiku-5.5` (0.06) hoặc `deepseek-3.2` (0.25) |
| Ảnh / sản phẩm / bài viết demo | Codex | theo `content-prompts/00-chung-9router.md` |

Orchestrator:

- Đọc `result.json` + `--status` + `--guard` + `git diff --stat`, mở diff chỉ những file bị công cụ báo; không đọc lại log
  dài, không đọc lại toàn bộ file worker đã viết.
- Kiểm giao diện bằng **số** (`design-fidelity --compare`), chỉ mở ảnh ghép khi còn lệch hoặc trước khi trình user.
- Gom nhiều unit nhỏ cùng trang vào một job (một lần nạp ngữ cảnh), nhưng một job không quá ~6 file tạo / sửa.
- Spec / map / mảnh settings đã có thì job sửa lại chỉ gửi **phần lệch** (danh sách mismatch), không gửi lại cả gói.
- Job thất bại 2 lần cùng lỗi: orchestrator tự sửa, ghi bài học vào `lessons-learned.md`.
