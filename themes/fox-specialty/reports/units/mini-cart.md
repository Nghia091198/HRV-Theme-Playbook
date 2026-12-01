# Unit mini-cart — Mini cart (mẫu B, ngăn kính nổi)

## U.1 Reference map

Mẫu: `design/FOX-minicart-mau-B-kinh-noi.jpg` (`design/src/dot1-toan-site.html`, `.mc--B`).

| Chiều | Mẫu B | Base (`mini-cart.liquid`, `cart-content.liquid`, `mini-cart.css`, `cart-content.css`) | Quyết định |
|---|---|---|---|
| Structure | ngăn nổi cách mép 20px, bo 28px; đầu: "Giỏ hàng (n)" serif + nút ×; dải miễn phí giao hàng nền xanh thông; món **nhóm theo giỏ quà** (thẻ trắng viền vàng: nhãn "Giỏ quà", tên giỏ, số món) + nhóm "Sản phẩm lẻ"; chân: tạm tính, tổng serif đỏ, nút "Xem giỏ hàng" + "Đặt quà ngay" | `mini-cart` + `cart-root` (core-features 3, lessons-learned 4), danh sách phẳng, nền kính tối | giữ `mini-cart`, `cart-root`, `cart.js` (không JS mới); nhóm theo line item property **`Giỏ quà`** bằng Liquid (cùng chạy khi `cart?view=data` render lại); số dòng `data-line` vẫn là chỉ số thật trong `cart.items` |
| Visual | kính ivory sáng, chữ tối | kính tối chữ trắng | đổi bộ biến `--fox-cart-*` + ghi đè các màu trắng cứng của base (khối cuối `mini-cart.css`) |
| Behavior | — | số lượng, xoá, đổi phân loại, ghi chú, gợi ý mua kèm, thanh toán | giữ nguyên; nút thanh toán chuyển `btn-primary` (đỏ) theo mẫu; nhãn "Đặt quà ngay" |
| Lời nhắn thiệp | (mẫu Mix quà) | — | hiện lời nhắn của giỏ nếu cart attribute `Thiệp - <tên giỏ>` có giá trị (chỉ đọc; sửa ở trang giỏ hàng — unit `cart`) |

Chưa làm (để unit `cart`): nút "Xoá giỏ" (xoá nhiều dòng một lần cần thêm hàm trong `cart.js`), sửa lời nhắn thiệp.

## U.2 File sửa

`snippets/cart-content.liquid` (nhóm giỏ quà, nhãn nút, nút thanh toán `btn-primary` — file dùng chung với trang giỏ và `cart.data`), `assets/mini-cart.css` (khối mẫu B cuối file).

## U.3 Settings

Không thêm setting (khoá property `Giỏ quà` và attribute `Thiệp - <tên>` là hợp đồng với Mix quà / Soạn giỏ quà, ghi ở `design/choices.md`).

## U.4 setting-id

Không chữ setting mới.

## U.5 Kiểm tra tự động

`check-liquid-blocks` 146 file; ô số lượng, select phân loại, ghi chú đưa về 16px trong mini cart (mục cỡ chữ nhỏ của `audit-form-controls`); không custom element mới.

## U.6 Kiểm tra trên trình duyệt

**Chưa kiểm tra** — chưa có sản phẩm / giỏ quà trên store. Đo ở 07: giỏ không có giỏ quà (danh sách phẳng), 1 và 2 giỏ quà + món lẻ, đổi số lượng trong nhóm (đúng dòng), xoá, đổi phân loại, mobile.

## U.7 Bài học

Không có bài học mới.
