# CLAUDE.md

Đọc và tuân theo **`AGENTS.md`** (điểm vào, invariant, guide theo chủ đề, quy trình). Khi user yêu cầu tạo theme mới,
đọc `playbook/ORCHESTRATOR.md` trước tiên; phiên này là orchestrator, giao từng giai đoạn cho subagent `delivery`.

Quy ước riêng khi code:

- Không viết comment giải thích code làm gì; đặt tên rõ ràng thay cho comment. Chỉ comment khi có ràng buộc bên ngoài
  hoặc lý do không hiển nhiên.
- Hằng số nghiệp vụ đặt tên (`Object.freeze`), không viết cứng chuỗi / số có ý nghĩa rải rác.
- Script trong `scripts/`: hàm thuần trong `scripts/lib/` có test trong `tests/`; CLI mặc định chỉ kiểm tra / xem trước,
  ghi file khi có `--write`.
- Trước khi báo xong thay đổi ở `scripts/`, `playbook/`: `npm test` và `node scripts/playbook-check.mjs`.
