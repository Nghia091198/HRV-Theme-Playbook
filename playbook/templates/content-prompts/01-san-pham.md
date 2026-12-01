# {THEME_NAME} — Sản phẩm demo (Codex)

> Đọc `00-chung-9router.md` trước. File này chỉ ghi phần riêng của sản phẩm.

## 1. Phạm vi

- Số sản phẩm: **{N}**, chia theo danh mục ở mục 3. Không tạo thêm.
- `batch_id`: `{SLUG}-SP-V1`. Tạo trên store: {có / chưa — chờ 06.1}.

## 2. Bảng chỉ đạo hình ảnh (dùng lại nguyên văn trong mọi prompt)

```text
BRAND WORLD
- Mood:
- Palette:      (token màu của theme, 1 màu nhấn)
- Locations:
- Light:
- People:       (nếu có người: tuổi, vùng, trang phục, chỉ tay / bán thân…)
- Props:
- Camera:
- Grade:
```

## 3. Danh mục sản phẩm

| Mã | Tên (tiếng Việt) | Danh mục | Mặt hàng bán chính xác | Option → giá trị | Giá demo | Ghi chú phân biệt |
|---|---|---|---|---|---|---|

Quy tắc biến thể: tên option đúng tên Haravan sẽ dùng; chỉ tổ hợp bán được; SKU `{MÃ}-{GIÁ-TRỊ}`; tồn kho demo theo SKU.

## 4. Ảnh: kích thước, vai trò, số lượng

- Tỷ lệ theo thẻ / trang sản phẩm đã chọn: {tỷ lệ}, xuất {WxH}, ≤ {KB}.
- Bộ vai trò mỗi sản phẩm: hero (flare, làm tham chiếu) · bối cảnh · cận chất liệu · … (sunburst + `--reference`).
- Biến thể cần ảnh riêng: {danh sách option → ảnh riêng}. Bao bì giống hệt nhau, chỉ ruột khác → 1 hero chung + ảnh
  "mở / cắt" riêng mỗi biến thể (gắn ảnh đó vào biến thể).
- Bài học từ lượt test FOX Specialty: mô tả hình dạng ruột sản phẩm thật cụ thể (tránh từ khiến model ra hình khác, vd
  "rolled tea leaves" → lá viên); hộp có nắp chụp từ trên: ghi "nắp là bản sao đường bao thân, cùng rộng / sâu", ghi lưới
  ngăn theo số món, và "camera pulled back … ≤ 75% chiều cao khung" để giữ lề.
- Bài học thứ hai: bảng cảnh theo **nhóm** làm các sản phẩm cùng nhóm ra cùng bố cục. Luôn có bảng **chữ ký cảnh từng
  sản phẩm** (nền · mặt đặt · góc hero · đạo cụ gắn nguồn gốc · nơi-giờ cảnh use / gift) + luật chống trùng (sổ cảnh 6
  trường, khác ≥ 3 / 6 với sản phẩm khác cùng nhóm, contact sheet hero theo nhóm khi QC).

## 5. Visual spec từng sản phẩm

Cho mỗi mã: hình dáng bao bì / sản phẩm, màu, chất liệu, chi tiết bất biến; cái được đổi (bối cảnh, ánh sáng, đạo cụ).

## 6. Storyboard + prompt

Mỗi ảnh: `scene_id`, model, tham chiếu, prompt đầy đủ (7 lớp + khối loại trừ).

## 7. Nội dung chữ

Mỗi sản phẩm: mô tả ngắn, mô tả dài (khung mục), tag, SEO title / meta. Không bịa thành phần / công dụng / chứng nhận.

## 8. Tiêu chí xong

Mỗi sản phẩm đủ ảnh `APPROVED` theo mục 4, biến thể đúng, đọc lại trên store (nếu đã tạo) ở trạng thái nháp / ẩn.
