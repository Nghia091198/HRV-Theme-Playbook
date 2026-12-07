# Theme onepage

Loại theme chọn ở brief (`00.1`): **standard** (mặc định, như FOX Specialty) hoặc **onepage**. Guide này áp dụng khi brief
ghi `Loại theme: onepage`; mọi invariant (`AGENTS.md`), settings v2, tính năng chuẩn (`core-features.md`) và hiệu năng
(`performance.md`) giữ nguyên.

## 1. Onepage là gì

| | standard | onepage |
|---|---|---|
| Trang chủ | nhiều section bán hàng thông thường | **sân khấu chính**: section kể chuyện + 3–5 tính năng đặc trưng có tương tác / hiệu ứng |
| Landing page riêng (trang chủ đề, chiến dịch) | có theo brief | **không có**; nội dung chiến dịch nằm trên trang chủ |
| Trang liên hệ | trang nội dung thường | **dạng landing**: nhiều section có settings riêng (hero, kênh liên hệ, form, bản đồ / cửa hàng, FAQ, CTA) |
| Trang cơ bản (danh mục, sản phẩm, giỏ, tài khoản, blog, bài viết, tìm kiếm, trang nội dung, 404) | đủ | **đủ**, giao diện đồng bộ trang chủ, không thêm tính năng lớn |
| Settings | đầy đủ | đầy đủ như theme standard vừa dựng (group 1–5, trang cơ bản), cộng group riêng cho từng tính năng trang chủ và trang liên hệ |

Thời gian thiết kế / code dồn vào trang chủ: tính năng đặc trưng là lý do merchant mua theme, nên phải **hiệu quả bán
hàng, đúng chủ đề, chạy thật trên Haravan**, không chỉ đẹp trong mẫu.

## 2. Nghiên cứu tính năng trang chủ (giai đoạn 02)

Đầu ra: `themes/<slug>/design/features.md`, làm trước khi dựng mẫu trang chủ.

1. **Thu thập** 8–12 ứng viên theo ngành hàng của brief: catalog mục 4, theme / site tham khảo user gửi, và tìm kiếm web
   (nếu phiên có công cụ tìm kiếm: site thương hiệu cùng ngành, Awwwards / Godly / Land-book, demo theme thương mại
   điện tử mới) — ghi nguồn từng ứng viên. Không có công cụ tìm kiếm thì ghi rõ "chưa tra web", dùng catalog + nguồn user.
2. **Chấm điểm** mỗi ứng viên (1–3), bảng trong `features.md`:

   | Tiêu chí | Câu hỏi |
   |---|---|
   | Bán hàng | Dẫn tới thêm giỏ / xem sản phẩm / tăng giá trị đơn? |
   | Đúng chủ đề | Khách ngành này thực sự cần (thử, phối, chọn, so sánh)? |
   | Khả thi Haravan | Dữ liệu có sẵn (sản phẩm, biến thể, ảnh, tag, collection, settings) — không cần app / API ngoài |
   | Nội dung | Merchant chuẩn bị được ảnh / dữ liệu (ảnh tách nền, ảnh cùng góc chụp)? Codex tạo demo được? |
   | Hiệu năng | Chạy bằng CSS transform / opacity, Web Animations, View Transitions; không thư viện nặng ở màn hình đầu |
   | Mobile | Thao tác chạm / vuốt tự nhiên, không phụ thuộc hover |
   | Mới / nổi bật | Khác theme đang bán trên kho Haravan, nhìn là nhớ |

3. **Chọn 3–5 tính năng đặc trưng** (tổng điểm cao, không có tiêu chí Khả thi = 1). User duyệt danh sách ở `02.4`.
4. **Spec tương tác** từng tính năng chọn:
   - kịch bản người dùng (bắt đầu → thao tác → kết quả → thêm giỏ);
   - dữ liệu lấy từ đâu (collection / tag / biến thể / settings) và settings merchant chỉnh được;
   - chuyển động: phần tử, thuộc tính, thời lượng, easing, quãng đường; trạng thái loading / rỗng / lỗi;
   - phương án `prefers-reduced-motion` (thay bằng fade / chuyển ngay) và khi JS chưa chạy (Liquid vẫn hiện nội dung);
   - ngân sách hiệu năng: không thêm request chặn hiển thị, JS tính năng nạp khi section vào gần viewport, INP < 200ms.

## 3. Mẫu và prototype chuyển động

- Ảnh JPG mẫu không thể hiện được chuyển động: mỗi tính năng đặc trưng có **storyboard 3 khung** (trước / giữa / sau thao
  tác) trong mẫu trang chủ, và **prototype HTML chạy được** `design/src/proto-<tính-năng>.html` (CSS + JS thuần, dữ liệu
  giả trong file) để user bấm thử trước khi duyệt.
- Prototype là nguồn spec chuyển động cho giai đoạn 05: thời lượng / easing / keyframe lấy từ prototype, ghi vào gói job.
- Gắn `data-ref` như mẫu thường để `design-fidelity` đo phần tĩnh.

## 4. Catalog gợi ý theo ngành

Điểm khởi đầu, không phải danh sách bắt buộc; luôn chấm điểm lại theo brief.

### Thời trang

| Tính năng | Mô tả | Dữ liệu / nội dung | Hiệu ứng |
|---|---|---|---|
| Phòng thử (thay áo / quần) | Người mẫu nền + lớp PNG trong suốt cho áo / quần / phụ kiện; chọn món thì thay lớp | Ảnh tách nền cùng tư thế / tỷ lệ (Codex + `cutout-layers.mjs`), map sản phẩm → lớp qua settings | crossfade + trượt nhẹ lớp mới, ảnh cũ mờ dần; View Transitions khi có |
| Phối đồ (outfit builder) | Hàng áo / quần / giày / phụ kiện vuốt độc lập, nút "ngẫu nhiên", tổng giá, thêm cả set | Collection theo nhóm, biến thể còn hàng đầu tiên | snap scroll + spring nhẹ, số tiền đếm lên, "thêm cả set" bay từng món |
| Bay vào giỏ (fly-to-cart) | Ảnh sản phẩm bay theo đường cong tới icon giỏ, badge nảy | Không cần thêm | Web Animations, `offset-path` / keyframe 2 chặng, 500–700ms |
| Shop the look | Ảnh lookbook có điểm nóng, chạm mở thẻ sản phẩm nhỏ | Settings điểm nóng (x, y, handle) | popover scale từ điểm chạm |
| Đổi màu ngay trên ảnh | Chọn swatch thì ảnh chính đổi theo, giữ vị trí | Ảnh biến thể theo màu | View Transitions / crossfade |
| Runway cuộn | Dải ảnh / video chạy theo cuộn trang | Settings ảnh | CSS scroll-driven animation, fallback tĩnh |
| Gợi ý size nhanh | 2–3 câu hỏi chiều cao / cân nặng → size | Bảng size trong settings | bước chuyển trượt ngang |

### Mỹ phẩm

Tìm tông màu (chọn tông da → gợi ý sản phẩm), quiz loại da → routine 3 bước thêm giỏ cả bộ, kéo so sánh trước / sau,
swatch son / phấn đổi màu môi / da trên ảnh mẫu (lớp màu trộn `mix-blend-mode`).

### Thực phẩm / quà tặng

Soạn giỏ quà (đã có ở FOX Specialty), hộp quà theo phân loại, mâm quà lookbook, quà theo mốc đơn hàng, chọn hương vị
bằng thẻ lật.

### Điện tử / gia dụng

So sánh nhanh 2–3 sản phẩm, xoay 360 từ chuỗi ảnh, cấu hình (màu / dung lượng) đổi ảnh + giá trực tiếp, chọn theo nhu cầu.

### Nội thất / trang trí

Đổi màu / chất liệu trên ảnh phòng (lớp PNG), dựng góc phòng (kéo món vào khung), kích thước so với người thật.

### Trang sức / phụ kiện

Kính lúp zoom, xem trước khắc chữ, đo size nhẫn / vòng, ánh sáng lấp lánh theo con trỏ / con quay (tôn trọng reduced motion).

## 5. Quy tắc dựng (giai đoạn 05)

- Mỗi tính năng đặc trưng là **một unit riêng** (`feature-<tên>`), group settings riêng `6.x. Trang chủ - <tính năng>`;
  trang liên hệ dạng landing là các unit `contact-<khối>` thay cho một unit `page-contact`.
- JS tính năng: một asset riêng, custom element có guard, nạp khi section gần viewport (IntersectionObserver), cleanup khi
  disconnect; thêm giỏ qua `FOX.cart`; không dựng markup lớn bằng chuỗi HTML.
- Chuyển động chỉ dùng `transform` / `opacity` / `clip-path` / `filter` nhẹ; không animate `width`, `top`, `box-shadow` lớn.
- `prefers-reduced-motion: reduce` → bỏ chuyển động dài / lặp, vẫn đủ chức năng.
- Kiểm tra U.6 thêm: chạy đúng kịch bản trong `features.md` trên desktop + mobile chạm, so với prototype, đo INP / TBT
  trang chủ (`tools/content-manager/scripts/measure-mobile-tbt.mjs`), thử reduced motion.
