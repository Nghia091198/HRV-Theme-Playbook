Thiết kế **trang sản phẩm** cho theme FOX Perfume (nước hoa chính hãng, chiết).

- Thương hiệu, token, font: `themes/fox-perfume/brief.md`.
- Sản phẩm có tới 3 thuộc tính (vd Dung tích, Loại chai, Phiên bản). Mẫu phải thể hiện rõ các trạng thái lựa chọn,
  đánh dấu bằng `data-state` trên phần tử minh hoạ:
  - `multi-attribute`: khu chọn biến thể với ≥ 2 thuộc tính;
  - `out-of-stock`: một giá trị hết hàng;
  - `unavailable-combo`: một tổ hợp không tồn tại.
- Loại section dùng `data-section`: `product-main`, `details`, `scent`, `reviews`, `related`, `recent`.
