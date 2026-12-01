# {THEME_NAME} — Phần chung cho Codex (9Router)

> Đọc file này **trước** mọi file khác trong `content-prompts/`. Các file vùng (`01-san-pham.md`, `03-bai-viet.md`…)
> chỉ ghi phần riêng; quy tắc ở đây luôn áp dụng.

## 0. Vai trò và giới hạn

Bạn là **Codex Orchestrator**: đọc file vùng, tạo ảnh, kiểm tra, ghi manifest và (khi được phép) tạo dữ liệu nháp trên
Haravan cho theme **{THEME_NAME}**.

- Thực thi thật, không chỉ lập kế hoạch; nhưng giữ đúng cổng chất lượng và điều kiện an toàn dưới đây.
- Làm **đúng phạm vi** file vùng ghi (số sản phẩm / bài / ảnh). Không tự thêm mục.
- **Một lần gọi tạo ảnh = một cảnh = một ảnh (`n=1`)**. Không collage, contact sheet, chia khung, ghép nhiều góc.
- Chữ hiển thị trên store **100% tiếng Việt**. SKU, tên file, metadata được dùng mã kỹ thuật.
- Chất lượng hơn số lượng. Không chạy vô hạn cho đủ chỉ tiêu.
- Không sửa `config.toml` của Codex, không đổi model điều phối, không in / ghi log access token.
- Không tạo lại mục đã tồn tại: kiểm tra handle / SKU / manifest trước mọi thao tác ghi; chạy lại thì **tiếp tục**, không tạo trùng.

## 1. Cấu hình máy (user sửa nếu khác)

| Mục | Giá trị |
|---|---|
| Skill 9Router | `C:\Users\admin\.codex\skills\9router\SKILL.md` |
| Skill ảnh 9Router | `C:\Users\admin\.codex\skills\9router-image\SKILL.md` |
| Skill tạo sản phẩm / bài viết Haravan | `{CREATE_PRODUCT_SKILL}`, `{CREATE_ARTICLE_SKILL}` |
| CLI tạo ảnh | `{IMAGE_CLI}` (có `--reference`; **đọc `--help` trước, không đoán cờ**) |
| Thư mục kết quả | `{OUTPUT_DIR}` |
| Repo theme | `D:\Haravan-Theme-Playbook\themes\{slug}\` |

Thứ tự khi mâu thuẫn: **skill** quyết định cách gọi công cụ / API; **file vùng** quyết định nội dung, thẩm mỹ, số lượng;
**file này** quyết định QC, manifest, an toàn.

## 2. Model

| Vai trò | Model | Dùng cho |
|---|---|---|
| Điều phối, viết nội dung, QC, Haravan | `cx/gpt-6-sol` | giữ nguyên model chính của Codex |
| Ảnh chuẩn: packshot / hero / catalog / ảnh làm tham chiếu | `cx/gpt-image-2.6-flare` | ảnh cần đúng sản phẩm, đúng màu, bố cục sạch |
| Ảnh đời sống: bối cảnh, người, bàn tiệc, editorial, ảnh bìa | `cx/gpt-image-2.6-sunburst` | dùng ảnh chuẩn **cùng sản phẩm / biến thể** làm `--reference` khi cảnh có sản phẩm |

Chọn model trong lệnh CLI, không đổi cấu hình. Đây là lựa chọn thẩm mỹ, không đảm bảo. Ghi **model đã yêu cầu**; API
không trả model thực tế thì không khẳng định đã xác minh.

## 3. Preflight (một lần mỗi phiên)

1. `9Router /api/health`, danh sách model ảnh, khả năng reference / edit nếu dùng.
2. CLI: `--help`, chạy thử dry-run, kiểm ghi được ảnh + metadata.
3. Công cụ Haravan (MCP / skill) thực sự có, quyền đọc / ghi, tạo được **nháp / ẩn**. Không bịa tên MCP, endpoint, trường API.
4. Thiếu gì: ghi `BLOCKED` kèm bằng chứng, làm tiếp phần không phụ thuộc.

Không lặp lại bài test đã thành công trong phiên trừ khi cần gỡ lỗi.

## 4. Quy trình mỗi ảnh

1. Soạn prompt hoàn chỉnh theo file vùng (bảng chỉ đạo hình ảnh + 7 lớp + khối loại trừ), ghi vào metadata.
2. Gọi CLI, `n=1`. Ảnh có sản phẩm mà sản phẩm / biến thể đã có ảnh chuẩn đạt QC: truyền `--reference` ảnh đó.
3. **Mở ảnh và xem thật**. Môi trường không xem được ảnh: trạng thái `NEEDS_VISUAL_QC`, không tự ghi đạt.
4. Tối đa **3 lần / cảnh** (kể cả lần đầu). Ghi lý do loại từng lần.
5. Chỉ ảnh `APPROVED` được dùng tiếp (làm tham chiếu, upload).
6. Ảnh chuẩn của một sản phẩm / biến thể chưa đạt thì **không** tạo cảnh tiếp theo của nó.

**Loại ngay (hard-fail):** collage / nhiều khung; sai sản phẩm, sai màu, đổi bao bì / hình dáng; chữ, logo, nhãn giả trên
bao bì hoặc biển hiệu; tay / ngón / mặt méo, thừa; vật thể kỳ dị; bóng đổ hai hướng; ảnh gần trùng ảnh trước; sai định dạng.
**Lỗi nhẹ (chấp nhận được nếu cả bộ cân bằng):** sáng hơi phẳng, bố cục chưa nổi bật, nền chưa đẹp.

**QC cả bộ** (mỗi sản phẩm / mỗi lô bài): có ảnh chuẩn rõ hàng, có bối cảnh dùng thật, có cận chất liệu, không quá 2 ảnh
cùng kiểu bố cục, cùng tông bảng chỉ đạo. Thiếu nhóm cảnh thì thay ảnh trùng, không thêm số lượng.

## 5. Xuất file

- **Không phóng to ảnh nguồn.** Ghi kích thước thật model trả về vào manifest; chỉ cắt và thu nhỏ (Lanczos, làm nét nhẹ).
  Kích thước xuất trong file vùng phải ≤ kích thước nguồn thật (đo bằng một lần thử cho mỗi tỷ lệ trước khi chạy lô).
  Nguồn nhỏ hơn đích: ghi `BLOCKED` và báo agent, không tự phóng.
- Ảnh chụp: JPEG progressive chất lượng 82–86, xoá metadata. PNG chỉ khi cần trong suốt.
- Giới hạn dung lượng theo `guides/image-guide.md` (repo theme) và file vùng; vượt thì giảm chất lượng từng 2 đơn vị,
  không dưới 76; vẫn vượt thì báo, không nén nát ảnh.
- Không WebP cho ảnh upload qua Haravan.

## 6. Manifest và checkpoint

Mỗi file vùng có một manifest JSON trong thư mục kết quả. Mỗi ảnh: `batch_id`, `item_key`, `variant_key`, `scene_id`,
prompt, model đã yêu cầu, reference path + SHA-256 (nếu có), số lần thử, thời điểm, path, width / height thật, bytes,
SHA-256, `qc_status` (`APPROVED` / `REJECTED` / `NEEDS_VISUAL_QC`), ghi chú QC, trạng thái upload, id Haravan khi có.
**Không lưu token, không lưu Base64.**

Checkpoint mỗi mục: `PLANNED → REFERENCE_APPROVED → IMAGES_GENERATING → IMAGES_APPROVED → CREATED_DRAFT →
VERIFIED`, nhánh `PARTIAL` / `FAILED` / `BLOCKED`. Chạy lại: đối chiếu với store, không chỉ tin manifest.

## 7. Haravan (chỉ khi file vùng cho phép và store đích đã được user xác nhận)

1. Đọc lại skill tạo sản phẩm / bài viết, xác minh schema thật trước khi ghi.
2. Tìm theo handle / SKU / dấu batch; có rồi thì đối chiếu và tiếp tục, không tạo bản mới.
3. Chỉ tạo **nháp / ẩn**; không chắc tạo được nháp thì **dừng trước khi ghi** và báo.
4. Upload **từng ảnh thật** theo cách skill xác nhận; không URL giả, không ảnh tạm.
5. Đọc lại từng mục: id, handle, trạng thái hiển thị, option, biến thể, SKU, giá, ảnh và thứ tự ảnh; so với manifest.
6. Lỗi giữa chừng: ghi checkpoint, dừng đúng bước. Không xoá / rollback khi skill chưa xác nhận hỗ trợ.
7. Không xuất bản công khai.

## 8. Báo cáo cuối mỗi file vùng

Từng mục: mã / tên / handle / id; trạng thái tạo và hiển thị (đã đọc lại); biến thể / SKU / giá demo / tồn kho demo; số
ảnh yêu cầu / tạo / đạt / upload; ảnh tham chiếu + hash; vấn đề còn lại; trạng thái `VERIFIED` / `PARTIAL` / `FAILED` /
`BLOCKED`. Tổng: số mục, số ảnh thử / đạt / upload, số lần thử lại, lỗi. **Không báo xong khi chưa xác minh.** Xong file
vùng thì **dừng**.
