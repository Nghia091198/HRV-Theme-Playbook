# FOX Specialty — Danh mục (Codex)

> Đọc `00-chung-9router.md` trước. Chạy **sau** `01-san-pham.md` (cần handle + tag sản phẩm, ảnh sản phẩm đã duyệt).

## 1. Phạm vi

- **20 collection** (mục 2). `batch_id`: `FOXSP-DM-V1`.
- Collection "theo điều kiện" chỉ tạo bằng điều kiện nếu skill / API Haravan xác nhận hỗ trợ; không thì tạo **thủ công**
  và gán đúng danh sách sản phẩm suy ra từ tag trong `01-san-pham.md` mục 7.3 — ghi rõ cách đã dùng trong manifest.
- Store đích chưa có → chỉ chuẩn bị dữ liệu + ảnh; phần Haravan `BLOCKED: chờ store đích`.

## 2. Danh sách collection

| # | Handle | Tên hiển thị | Cách gom | Mô tả ngắn (hiện dưới tiêu đề trang danh mục) |
|---|---|---|---|---|
| 1 | `tra` | Trà | tag `tra` | Trà sen, Shan tuyết, ô long, trà nhài — tuyển từ những vùng trà quen thuộc. |
| 2 | `ca-phe` | Cà phê | tag `ca-phe` | Arabica, Robusta và bộ phin để pha tại nhà. |
| 3 | `hat-dinh-duong` | Hạt | tag `hat` | Điều rang muối, mắc ca nứt vỏ — giòn bùi, hợp khay quà. |
| 4 | `trai-cay-say` | Trái cây sấy | tag `trai-cay-say` | Xoài sấy dẻo, hồng treo gió — ngọt tự nhiên. |
| 5 | `mut-banh` | Mứt & bánh | tag `mut-banh` | Mứt gừng, mứt dừa, bánh pía, kẹo cu đơ cho khay Tết. |
| 6 | `hop-qua-tet` | Hộp quà Tết | tag `hop-qua-tet` | Hộp sơn mài đỏ, xanh thông — chọn cỡ 4, 6 hoặc 9 món. |
| 7 | `gio-qua-cao-cap` | Giỏ quà cao cấp | tag `gio-qua-cao-cap` | Giỏ mây đan tay xếp sẵn món ngon cho những dịp sum vầy và biếu tặng trang trọng. |
| 8 | `qua-doanh-nghiep` | Quà doanh nghiệp | tag `qua-doanh-nghiep` + `HQ-PHUCLOC`, `HQ-NHUY` | Hộp quà đặt số lượng, xuất hoá đơn VAT. |
| 9 | `qua-tet-2027` | Quà Tết 2027 | tag `tet` | Bộ sưu tập quà Tết, gói tay sẵn để trao. |
| 10 | `qua-tang-cao-cap` | Quà tặng cao cấp | tag `cao-cap` | Hộp sơn mài, giỏ mây và những món tinh tuyển cho người quan trọng. |
| 11 | `qua-quanh-nam` | Quà quanh năm | tag `quanh-nam` | Món ngon để tặng bất cứ dịp nào. |
| 12 | `qua-tang-bo-me` | Quà tặng bố mẹ | tag `bo-me` | Món quen vị, dễ dùng, gói chỉn chu. |
| 13 | `qua-tang-sep-doi-tac` | Quà tặng sếp & đối tác | tag `sep-doi-tac` | Trang trọng, có câu chuyện, không phô trương. |
| 14 | `qua-tang-ban-be` | Quà tặng bạn bè | tag `ban-be` | Nhỏ xinh, vui vẻ, hợp mọi dịp. |
| 15 | `qua-tang-dong-nghiep` | Quà tặng đồng nghiệp | tag `dong-nghiep` | Gọn gàng, dễ chia, giá dễ chịu. |
| 16 | `duoi-500k` | Quà dưới 500.000₫ | giá < 500.000₫ | Quà nhỏ mà chỉn chu. |
| 17 | `duoi-1-trieu` | Quà dưới 1 triệu | giá < 1.000.000₫ | Lựa chọn vừa túi cho nhiều người nhận. |
| 18 | `mix-qua` | Món để Mix quà | tag `mix-qua` | Nguồn sản phẩm cho mục Mix quà (có thể ẩn khỏi menu). |
| 19 | `vo-qua` | Vỏ quà | tag `vo-qua` | Giỏ mây, hộp sơn mài, hộp kraft để tự gói (có thể ẩn khỏi menu). |
| 20 | `ban-chay` | Bán chạy | thủ công: `HQ-ANKHANG`, `TRA-SEN`, `HAT-DIEU`, `CF-ARABICA`, `GIO-SUMVAY`, `MUT-GUNG`, `HAT-MACCA`, `TRA-SHAN` | Những món được chọn nhiều nhất mùa này. |

**Mô tả dài** (hiện ở cuối trang danh mục nếu theme dùng): 2 đoạn ngắn, mỗi đoạn 2–3 câu — đoạn 1 nói nhóm quà hợp ai /
dịp nào, đoạn 2 gợi ý cách chọn (theo số người, ngân sách, kiểu gói). Không bịa số liệu.

**SEO:** title `<Tên> – FOX Specialty` (≤ 60 ký tự), meta ≤ 155 ký tự.

## 3. Ảnh danh mục

Mẫu đã chốt: `design/FOX-danh-muc-chot-C-loc-A.jpg` (banner sơn mài, **danh mục con dạng tròn**) và kệ "Chọn theo hương
vị" của `design/FOX-trang-chu-mau-A2-chot-v4.jpg` (6 ô bằng nhau). Theo `guides/image-guide.md`, ảnh chip danh mục được
**upload qua setting theme** (id setting viết ở `05-banner-anh-setting.md`), không lấy `collection.image`.

Vì vậy file này tạo **bộ ảnh nguồn** cho 10 collection trong bảng dưới; file 05 sẽ gán chúng vào id setting:

- Tỷ lệ **1:1**, xuất **1200×1200**, JPEG ≤ 400 KB. Chủ thể ở **vòng tròn giữa** (đường kính 80% khung): ảnh sẽ bị cắt tròn.
- Nền đơn sắc / bề mặt gọn để chip tròn nhỏ (96 px) vẫn đọc được: **một nhóm vật thể**, không bày nhiều.
- Model: sunburst, `--reference` ảnh hero đã duyệt của sản phẩm đại diện.
- Upload vào `collection.image` trên Haravan **là tuỳ chọn** (dùng cho chia sẻ); ảnh hiển thị chính đi qua setting.

| Ảnh | Collection | Sản phẩm tham chiếu | Cảnh |
|---|---|---|---|
| `dm-tra.jpg` | tra | TRA-SEN ảnh 1 | top-down: open ivory tin, loose lotus tea on a bamboo scoop, one ceramic cup of pale-gold tea, on sand linen |
| `dm-ca-phe.jpg` | ca-phe | CF-ARABICA ảnh 1 | 45°: pine pouch, a small heap of beans, a phin on a cup, on teak |
| `dm-hat.jpg` | hat-dinh-duong | HAT-DIEU ảnh 1 | top-down: shallow ceramic bowl of cashews and cracked macadamia on travertine |
| `dm-trai-cay-say.jpg` | trai-cay-say | SAY-HONG ảnh 1 | top-down: wind-dried persimmons and mango slices on a woven bamboo tray |
| `dm-mut-banh.jpg` | mut-banh | MUT-GUNG ảnh 1 | 45°: round ivory box open, ginger slices and one cut bánh pía on a small plate |
| `dm-hop-qua-tet.jpg` | hop-qua-tet | HQ-ANKHANG ảnh 1 | 45°: red lacquer box closed, gold line, a peach-blossom sprig across the corner |
| `dm-gio-qua-cao-cap.jpg` | gio-qua-cao-cap | GIO-SUMVAY ảnh 1 | 45°: rattan basket with dried flowers and a red ribbon on a family table, warm lamp light |
| `dm-doanh-nghiep.jpg` | qua-doanh-nghiep | HQ-TRIAN ảnh 1 | 45°: three kraft boxes with pine ribbons stacked on a walnut desk |
| `dm-duoi-1-trieu.jpg` | duoi-1-trieu | HQ-PHUCLOC ảnh 1 | 45°: pine lacquer box half open, sand linen, one tea pouch beside |
| `dm-vo-qua.jpg` | vo-qua | VO-GIOMAY ảnh 1 | 45°: empty rattan basket, empty red lacquer box and kraft box side by side |

Prompt: công thức 7 lớp của `01-san-pham.md` mục 6.1, **thay lớp 1** bằng:
`Square 1:1 photo, subject grouped inside a centred circle covering 80% of the frame, plain surface around it.`

## 4. Tiêu chí xong

- Đủ 20 collection (dữ liệu + cách gom), mô tả ngắn / dài, SEO.
- 10 ảnh `APPROVED`, chủ thể vẫn rõ khi cắt tròn 96 px (Codex tự cắt thử và xem).
- (Khi có store) collection nháp / ẩn nếu hỗ trợ, đọc lại đúng số sản phẩm.
