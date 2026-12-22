# Phòng tập (training)

Mục đích: chất lượng khâu thiết kế (và sau này khâu code) không còn "lúc ổn lúc không". Mỗi thay đổi playbook / prompt
được thử trên **bài tập cố định**, chấm **tự động**, chỉ giữ khi điểm tăng và không bài nào tụt.

## Thành phần

| Phần | Ở đâu | Vai trò |
|---|---|---|
| Bộ chấm | `scripts/design-lint.mjs` | Chấm một file HTML mẫu: số section, khối bắt buộc, tiêu đề đồng bộ, item bằng nhau, màu / font theo brief, render sạch, trạng thái, nút, giá 0đ |
| Hiệu chỉnh | `training/design/calibration.json` | Các mẫu user từng **chê / chốt** thật; bộ chấm phải cho mẫu chốt điểm cao hơn mẫu bị chê (`--calibrate`) |
| Bài tập | `training/design/katas/<id>/` | `TASK.md` (đề) + `kata.json` (kỳ vọng, mẫu chốt để so) |
| Quy tắc cho thợ | `training/design/rules-for-worker.md` | Quy tắc rút từ phản hồi user, ghép vào đề giao Kiro |
| Phiếu người | `training/design/human-review.md` | Phần máy không chấm được: độ mới, tầm brand, ảnh, phân cấp |
| Lịch sử | `training/design/history.md` | Mỗi lần chạy một dòng: agent, model, điểm từng bài |
| Lần chạy | `training/runs/<run>/` (không commit) | Đề đã giao, đầu ra, `scores.json` |

## Vòng tập

```
node scripts/design-lint.mjs --calibrate=training/design/calibration.json   # bộ chấm còn khớp user? (agreement n/n)
node scripts/training-run.mjs --prepare [--kata=gioi-thieu --kata=lien-he] [--model=claude-haiku-5.5]
node scripts/training-run.mjs --start --run=<run>                          # giao Kiro qua agent-job (worktree riêng)
node scripts/training-run.mjs --score --run=<run>                          # chấm, ghi scores.json + history.md
node scripts/training-run.mjs --history
```

1. Chạy **baseline** với playbook hiện tại.
2. Sửa một thứ (quy tắc trong `rules-for-worker.md`, bước trong `phases/02-design.md`, model / effort).
3. Chạy lại cùng bộ bài. Giữ thay đổi nếu điểm TB tăng và không bài nào tụt > 3 điểm; không thì bỏ.
4. Mẫu tốt nhất của mỗi lần (lint ≥ 90, phiếu người ≥ 18/25) được user duyệt thì đưa vào thư viện mẫu tham khảo.

## Thêm bài tập / hiệu chỉnh

- Mỗi lần user **chê hoặc chốt** một mẫu ở dự án thật: thêm cặp vào `calibration.json` rồi chạy `--calibrate`. Lệch
  (mẫu chê điểm cao hơn mẫu chốt) nghĩa là bộ chấm thiếu luật — sửa `scripts/lib/design-lint.mjs` hoặc ghi `auto:false`
  kèm lý do nếu là chê thẩm mỹ.
- Bài tập mới: một thư mục trong `katas/` với `TASK.md` + `kata.json` (`expect`, `golden`, `history` = lời chê gốc).
- Mẫu chốt làm trước khi có quy ước `data-section` / `data-state` có thể mất điểm ở luật trạng thái (vd bài
  `san-pham-nhieu-thuoc-tinh`, mẫu chốt 69): so điểm thợ với lần chạy trước, không với mẫu chốt.

## Chi phí

Mỗi bài một job Kiro, mặc định `claude-sonnet-5.5` effort medium (hệ số 1.3). Thử nhanh quy tắc bằng
`--model=claude-haiku-5.5` (0.06) trên 1–2 bài; chỉ chạy đủ bộ với sonnet khi đã có thay đổi đáng thử.
