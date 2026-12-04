# FOX Specialty — Architecture

## Hợp đồng với Embedify — không đổi tên khi chưa báo

Embedify chèn block sản phẩm vào bài viết, trang và mô tả sản phẩm. Ở chế độ "Theo theme", block dùng chính thẻ `product-loop` của theme và app ghi lại lượt xem chi tiết / thêm giỏ / mua ngay từ block. Mọi tên dưới đây là hợp đồng với app: đổi tên, xoá hoặc đổi định dạng phải báo bên Embedify trước.

- **Template thẻ:** `templates/search.embedify-loop.liquid` (`{% layout none %}`), gọi qua
  `/search?q=filter=(((id:product in <id1>,<id2>)))&view=embedify-loop`. Tối đa 50 sản phẩm mỗi lần. Mỗi thẻ được bọc
  `<div data-emb-product-id="<product.id>">`, cả danh sách nằm trong `<div data-emb-cards>`.
- **Khai báo theme:** `<script type="application/json" id="embedify-theme">` trong `<head>` (file `snippets/embedify-theme.liquid`, include ngay sau `head_styles` trong `layout/theme.liquid`). JSON phải hợp lệ trên một dòng. **Tăng `"version"` mỗi khi đổi giao diện `product-loop`.**
- **Thẻ sản phẩm:** `<product-card>` có thuộc tính `data-variant-ids` (id các phiên bản, ngăn cách dấu phẩy). Link xem chi tiết là thẻ `<a href="{{ product.url }}">` thật, không thêm `?` hay `#`. Nút thêm giỏ là `<add-to-cart>` / `<button>`.
- **Tự khởi tạo khi được chèn:** custom element `<product-card>`, `<add-to-cart>`, `<wishlist-button>` khởi tạo trong `connectedCallback`, nên thẻ app chèn vào sau khi trang tải vẫn chạy. Nút xem nhanh dùng ủy quyền sự kiện trên `document` với `[data-action="quickview"]`.
- **API giỏ:** `FOX.cartAction.addToCart({ variantId, quantity })` và `FOX.cartAction.buyNow({ variantId, quantity })` (file `assets/cart.js`).
- **Sự kiện:** `cart:added` phát trên `document` khi thêm giỏ **thành công**, kể cả mua ngay. `detail` có dạng `{ variantId, quantity }`, `{ variantId, quantity, buyNow: true }` hoặc `{ items, added }` (thêm nhiều). Thêm lỗi thì không phát. Khi `buyNow: true`, giỏ nhanh không mở vì trang chuyển sang thanh toán ngay.
- **Script phải có trên article, page, product:** `product-card.js`, `quick-view.js` (+ `snippets/quick-view-modal.liquid`), `wishlist.js` (khi bật wishlist) trong `snippets/footer-scripts.liquid`; `http.js`, `toast.js`, `cart.js`, `cart-add.js`, `cart-root.js` trong `snippets/shop-config.liquid`. Hiện tất cả đều nạp trên mọi template; nếu sau này tách theo template, phải giữ đủ ba loại trang này.
- **Kiểm thử:** `tests/fox-specialty/embedify-contract.test.mjs` (chạy `npm test`) kiểm hợp đồng tĩnh và hành vi khi app lỗi.
