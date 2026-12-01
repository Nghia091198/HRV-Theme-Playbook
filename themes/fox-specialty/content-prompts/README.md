# FOX Specialty — Gói prompt cho Codex

Giao cho Codex theo thứ tự. Mỗi lần một file vùng; Codex đọc `00-chung-9router.md` trước.

| File | Trạng thái | Phạm vi |
|---|---|---|
| `00-chung-9router.md` | sẵn sàng | model 9Router, CLI, QC, manifest, an toàn store |
| `01-san-pham.md` | sẵn sàng | 24 sản phẩm (P1: 12, P2: 12), ≈ 153 ảnh, **không người trong ảnh** |
| `02-danh-muc.md` | sẵn sàng (sau 01) | 20 collection, 10 ảnh nguồn cho chip danh mục |
| `03-bai-viet.md` | sẵn sàng (sau 01) | 9 bài, 27 ảnh |
| `04-trang-noi-dung.md` | sẵn sàng (chữ); ảnh trang là ảnh setting → file 05 | 13 trang |
| `05-banner-anh-setting.md` | sẵn sàng (57 ảnh "tạo"); ảnh có sản phẩm chạy sau P1 sản phẩm; ảnh "chờ 05" agent bổ sung sau | ảnh setting theo id |

Câu giao việc gợi ý cho Codex:

> Đọc `D:\Haravan-Theme-Playbook\themes\fox-specialty\content-prompts\00-chung-9router.md`, sau đó thực hiện
> `01-san-pham.md`, chỉ **Đợt P1**. Báo cáo theo mục 9 của file chung rồi dừng.

Store đích chưa có: Codex chỉ tạo ảnh + dữ liệu + manifest cục bộ ở `D:\Theme by claude\fox-images\fox-specialty\`.
