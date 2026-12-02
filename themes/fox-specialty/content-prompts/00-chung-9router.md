# FOX Specialty — Phần chung cho Codex (9Router)

> Đọc file này **trước** mọi file khác trong `content-prompts/`. Các file vùng chỉ ghi phần riêng; quy tắc ở đây luôn
> áp dụng.

## 0. Vai trò và giới hạn

Bạn là **Codex Orchestrator**: đọc file vùng, tạo ảnh, kiểm tra, ghi manifest và (khi được phép) tạo dữ liệu nháp trên
Haravan cho theme **FOX Specialty - Quà tặng cao cấp** (đặc sản, trà, cà phê, hạt & trái cây sấy, mứt bánh, hộp quà / giỏ
quà theo mùa; thị trường Việt Nam).

- Thực thi thật, không chỉ lập kế hoạch; nhưng giữ đúng cổng chất lượng và điều kiện an toàn dưới đây.
- Làm **đúng phạm vi** file vùng ghi. Không tự thêm sản phẩm / bài / ảnh.
- **Một lần gọi tạo ảnh = một cảnh = một ảnh (`n=1`)**. Không collage, contact sheet, chia khung, ghép nhiều góc.
- Chữ hiển thị trên store **100% tiếng Việt**. SKU, tên file, metadata được dùng mã kỹ thuật.
- Chất lượng hơn số lượng. Không chạy vô hạn cho đủ chỉ tiêu.
- Không sửa `C:\Users\admin\.codex\config.toml`, không đổi model điều phối, không in / ghi log access token.
- Không tạo lại mục đã tồn tại: kiểm tra handle / SKU / manifest trước mọi thao tác ghi; chạy lại thì **tiếp tục**.
- Thực phẩm: **không** bịa công dụng sức khoẻ, chứng nhận (OCOP, VietGAP, hữu cơ…), giải thưởng, thành phần dinh dưỡng,
  hạn dùng cụ thể. Nguồn gốc vùng miền (Tây Hồ, Cầu Đất…) là **concept demo**, viết như mô tả sản phẩm, không khẳng định
  "chính gốc", "độc quyền".

## 1. Cấu hình máy (user sửa nếu khác)

| Mục | Giá trị |
|---|---|
| Skill 9Router | `C:\Users\admin\.codex\skills\9router\SKILL.md` |
| Skill ảnh 9Router | `C:\Users\admin\.codex\skills\9router-image\SKILL.md` |
| Skill tạo sản phẩm Haravan | `C:\Users\admin\.codex\plugins\cache\personal\haravan-content-manager\0.1.0+codex.20261029.1\skills\create-product\SKILL.md` |
| Skill tạo bài viết Haravan | cùng plugin, thư mục `skills\create-article\` (kiểm tra tồn tại; không có thì báo) |
| CLI tạo ảnh | `D:\Theme by claude\haravan-content-manager\scripts\generate-fox-image.mjs` (có `--reference`; **đọc `--help` trước, không đoán cờ**) |
| Thư mục kết quả | `D:\Theme by claude\fox-images\fox-specialty\` (ngoài repo; không commit ảnh gốc) |
| Repo theme | `D:\Haravan-Theme-Playbook\themes\fox-specialty\` (brief, mẫu, token) |
| Hướng dẫn ảnh trong repo | `D:\Haravan-Theme-Playbook\guides\image-guide.md`, `tools\content-manager\skills\IMAGE-ART-DIRECTION.md` |

CLI tên `generate-fox-image.mjs` được viết cho lô FOX ActiveWear; dùng lại cho theme này. Nếu CLI có tham số / prompt mặc
định riêng của đồ thể thao, **không** để chúng lọt vào prompt (truyền prompt đầy đủ của file vùng). Cần sửa CLI thì giữ
tương thích ngược, thử dry-run, không sửa skill gốc.

Thứ tự khi mâu thuẫn: **skill** quyết định cách gọi công cụ / API; **file vùng** quyết định nội dung, thẩm mỹ, số lượng;
**file này** quyết định QC, manifest, an toàn.

## 2. Model

| Vai trò | Model | Dùng cho |
|---|---|---|
| Điều phối, viết nội dung, QC, Haravan | `cx/gpt-6-sol` | giữ nguyên model chính của Codex |
| Ảnh chuẩn: packshot, ảnh mở hộp nhìn từ trên, ảnh làm tham chiếu | `cx/gpt-image-2.6-flare` | ảnh cần đúng bao bì, đúng màu, bố cục sạch |
| Ảnh đời sống: bàn trà, mâm Tết, bàn làm việc, bàn sum vầy, ảnh bìa bài viết — **không người** | `cx/gpt-image-2.6-sunburst` | dùng ảnh chuẩn **cùng sản phẩm / biến thể** làm `--reference` khi cảnh có sản phẩm |

Chọn model trong lệnh CLI, không đổi cấu hình. Đây là lựa chọn thẩm mỹ, không đảm bảo. Ghi **model đã yêu cầu**; API
không trả model thực tế thì không khẳng định đã xác minh.

Prompt ảnh viết **tiếng Anh** (theo `IMAGE-ART-DIRECTION.md`); chữ trên store tiếng Việt.

## 3. Thứ tự chạy

1. `01-san-pham.md` — ảnh tham chiếu sản phẩm là đầu vào cho mọi file sau.
2. `02-danh-muc.md` — dùng ảnh sản phẩm đã duyệt làm tham chiếu.
3. `03-bai-viet.md` — ảnh có sản phẩm dùng tham chiếu từ bước 1.
4. `04-trang-noi-dung.md` — chữ làm được ngay; ảnh chỉ cho trang đã chốt mẫu.
5. `05-banner-anh-setting.md` — **chưa có**, agent viết ở bước 04.5 của playbook.

**Store đích chưa có** (playbook bước 06.1). Tới khi user xác nhận store: chỉ tạo ảnh + dữ liệu cục bộ + manifest; mọi
bước Haravan ghi `BLOCKED: chờ store đích`.

## 4. Preflight (một lần mỗi phiên)

1. `9Router /api/health`, danh sách model ảnh, khả năng reference / edit nếu dùng.
2. CLI: `--help`, chạy thử dry-run, kiểm ghi được ảnh + metadata.
3. (Khi đã có store) công cụ Haravan thực sự có, quyền đọc / ghi, tạo được **nháp / ẩn**. Không bịa tên MCP, endpoint,
   trường API.
4. Thiếu gì: ghi `BLOCKED` kèm bằng chứng, làm tiếp phần không phụ thuộc.

Không lặp lại bài test đã thành công trong phiên trừ khi cần gỡ lỗi.

## 5. Quy trình mỗi ảnh

1. Soạn prompt hoàn chỉnh theo file vùng (bảng chỉ đạo hình ảnh + 7 lớp + khối loại trừ), ghi vào metadata.
2. Gọi CLI, `n=1`. Ảnh có sản phẩm mà sản phẩm / biến thể đã có ảnh chuẩn đạt QC: truyền `--reference` ảnh đó.
3. **Mở ảnh và xem thật**. Môi trường không xem được ảnh: `NEEDS_VISUAL_QC`, không tự ghi đạt.
4. Tối đa **3 lần / cảnh** (kể cả lần đầu). Ghi lý do loại từng lần.
5. Chỉ ảnh `APPROVED` được dùng tiếp (làm tham chiếu, upload).
6. Ảnh chuẩn của một sản phẩm / biến thể chưa đạt thì **không** tạo cảnh tiếp theo của nó.

**Loại ngay (hard-fail):**
- collage / nhiều khung;
- sai sản phẩm, đổi hình dáng / màu bao bì so với tham chiếu, số món trong hộp sai so với biến thể;
- **chữ, logo, nhãn, tem giả** trên bao bì, thiệp, biển hiệu (nhãn để trơn hoặc chỉ có hoạ tiết không chữ);
- đồ ăn trông giả: hạt nhựa, lá trà như giấy, bánh bóng sáp, hơi nước như khói vẽ;
- **có người, tay, ngón tay, mặt hoặc bộ phận cơ thể** trong ảnh (theme quà tặng: mọi ảnh chỉ có đồ vật, bối cảnh);
- vật thể kỳ dị; bóng đổ hai hướng; ảnh gần trùng ảnh trước; sai định dạng.

**Lỗi nhẹ (chấp nhận nếu cả bộ cân bằng):** sáng hơi phẳng, bố cục chưa nổi bật, nền chưa đẹp.

**QC cả bộ:** có ảnh chuẩn rõ hàng, có bối cảnh dùng thật, có cận chất liệu (lá trà, hạt, vân sơn mài, sợi mây), không
quá 2 ảnh cùng kiểu bố cục, cùng tông bảng chỉ đạo. Thiếu nhóm cảnh thì thay ảnh trùng, không thêm số lượng.

## 6. Xuất file

- **Không phóng to ảnh nguồn.** Ghi kích thước thật 9Router trả về vào manifest (`source_width`, `source_height`); chỉ cắt
  và thu nhỏ (Lanczos, làm nét nhẹ). Ảnh 4:5 của 9Router khoảng 1122×1402 → sản phẩm xuất 1120×1400.
- Ảnh cần rộng hơn ảnh nguồn (banner 1920px…): **không tự phóng**, ghi `BLOCKED: nguồn <W>px < yêu cầu <W>px` và báo
  agent; agent quyết định đổi kích thước xuất hoặc cách tạo.
- Ảnh chụp: JPEG progressive chất lượng 82–86, xoá metadata. PNG chỉ khi cần trong suốt.
- Dung lượng theo file vùng; vượt thì giảm chất lượng từng 2 đơn vị, không dưới 76; vẫn vượt thì báo.
- Không WebP cho ảnh upload qua Haravan.

## 7. Manifest và checkpoint

Mỗi file vùng một manifest: `D:\Theme by claude\fox-images\fox-specialty\<vùng>\manifest.json`. Mỗi ảnh: `batch_id`,
`item_key`, `variant_key`, `scene_id`, prompt, model đã yêu cầu, reference path + SHA-256 (nếu có), số lần thử, thời
điểm, path, width / height thật, bytes, SHA-256, `qc_status` (`APPROVED` / `REJECTED` / `NEEDS_VISUAL_QC`), ghi chú QC,
trạng thái upload, id Haravan khi có. **Không lưu token, không lưu Base64.**

Checkpoint mỗi mục: `PLANNED → REFERENCE_APPROVED → IMAGES_GENERATING → IMAGES_APPROVED → CREATED_DRAFT → VERIFIED`,
nhánh `PARTIAL` / `FAILED` / `BLOCKED`. Chạy lại: đối chiếu với store, không chỉ tin manifest.

## 8. Haravan (chỉ khi store đích đã được user xác nhận)

1. Đọc lại skill tạo sản phẩm / bài viết, xác minh schema thật trước khi ghi.
2. Tìm theo handle / SKU / tag batch; có rồi thì đối chiếu và tiếp tục, không tạo bản mới.
3. Chỉ tạo **nháp / ẩn**; không chắc tạo được nháp thì **dừng trước khi ghi** và báo.
4. Upload **từng ảnh thật** theo cách skill xác nhận; không URL giả, không ảnh tạm.
5. Đọc lại từng mục: id, handle, trạng thái hiển thị, option, biến thể, SKU, giá, ảnh và thứ tự ảnh; so với manifest.
6. Lỗi giữa chừng: ghi checkpoint, dừng đúng bước. Không xoá / rollback khi skill chưa xác nhận hỗ trợ.
7. Không xuất bản công khai.

## 9. Báo cáo cuối mỗi file vùng

Từng mục: mã / tên / handle / id; trạng thái tạo và hiển thị (đã đọc lại); biến thể / SKU / giá demo / tồn kho demo; số
ảnh yêu cầu / tạo / đạt / upload; ảnh tham chiếu + hash; vấn đề còn lại; trạng thái `VERIFIED` / `PARTIAL` / `FAILED` /
`BLOCKED`. Tổng: số mục, số ảnh thử / đạt / upload, số lần thử lại, lỗi. **Không báo xong khi chưa xác minh.** Xong file
vùng thì **dừng**, không làm tiếp file khác nếu user chưa yêu cầu.
