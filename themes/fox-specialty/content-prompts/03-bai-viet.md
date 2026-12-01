# FOX Specialty — Bài viết demo (Codex)

> Đọc `00-chung-9router.md` trước. Chạy **sau** `01-san-pham.md` (ảnh có sản phẩm cần tham chiếu đã duyệt; link nội bộ
> cần handle sản phẩm).

## 1. Phạm vi

- Blog handle `cam-nang`, tên hiển thị **Cẩm nang quà tặng**. **9 bài** (mục 3). `batch_id`: `FOXSP-BV-V1`.
- Chủ đề (tag bài viết, cũng là chip lọc của trang blog): `Cẩm nang`, `Văn hoá trà`, `Nguồn gốc`, `Gói quà`.
- Tác giả hiển thị: `FOX Specialty`. Ngày đăng demo: rải từ 01/11/2026 đến 20/12/2026.
- Store đích chưa có → viết bài (HTML) + ảnh + manifest cục bộ; phần Haravan `BLOCKED: chờ store đích`.

## 2. Ảnh theo mẫu đã chốt

Mẫu: blog **C** (`design/FOX-blog-mau-C-chip-luoi.jpg`: lưới 3 cột, ảnh thẻ ngang) và bài viết **C + sidebar phải**
(`design/FOX-bai-viet-chot-C-sidebar.jpg`: ảnh bìa tràn màn hình, tiêu đề trắng đè **góc dưới trái** trên dải tối
dần, cột nội dung + sidebar).

**Không có người trong ảnh bài viết** (giống ảnh sản phẩm): chỉ đồ vật, món ăn, bối cảnh, phong cảnh. Hành động được gợi ý
bằng đồ vật (trà vừa rót còn bốc hơi, giấy gấp dở, ruy băng thắt dở, bút đặt cạnh thiệp trắng).

| Ảnh | Kích thước | Dung lượng | Bố cục bắt buộc |
|---|---|---|---|
| Bìa (`cover`) | **1920×800** (2.4:1), JPEG | ≤ 500 KB | chủ thể ở **giữa hơi lệch phải** (trong khoảng 35–75% chiều ngang); **nửa dưới bên trái yên tĩnh, tối vừa** để tiêu đề trắng đè lên; không chữ |
| Thẻ blog | cắt tự động từ bìa ở giữa, ~5:3 | — | vì vậy chủ thể **không được** nằm sát mép trái / phải |
| Ảnh trong bài (`inline-1`, `inline-2`) | **1600×1067** (3:2), JPEG | ≤ 400 KB | minh hoạ đúng đoạn đặt ảnh; khác góc và bối cảnh với bìa |

Model: bìa và ảnh trong bài dùng **sunburst**; cảnh có sản phẩm truyền `--reference` ảnh 1 của sản phẩm đó. Cảnh không có
sản phẩm (phong cảnh vườn trà, nhà bếp làm mứt) không cần tham chiếu.

Bố cục bìa thêm vào lớp 6 (Camera) của prompt:
`wide 2.4:1 landscape, main subject between 35% and 75% of the frame width, the lower-left third calm and darker
(soft shadow or plain surface) for a white headline overlay, nothing important near the left and right edges.`

## 3. Danh sách bài

| # | Handle | Tiêu đề | Chủ đề | Ý chính | Độ dài | Sản phẩm nhắc đến (handle) |
|---|---|---|---|---|---|---|
| 1 | `chon-qua-tet-cho-sep` | Chọn quà Tết cho sếp không lo “nhạt” | Cẩm nang | 4 nguyên tắc: hiểu người nhận, chọn theo ngân sách, gói và thiệp, thời điểm trao | 1.100–1.300 từ | hop-qua-an-khang, tra-shan-tuyet-co-thu, hop-qua-phuc-loc |
| 2 | `5-cach-pha-tra-sen` | 5 cách pha trà sen giữ trọn hương | Văn hoá trà | tráng ấm, nhiệt độ nước, lượng trà, thời gian, giữ hương khi bảo quản | 900–1.100 từ | tra-sen-tay-ho |
| 3 | `ca-phe-cau-dat-tu-nong-trai-den-tach` | Cà phê Cầu Đất: từ nông trại đến tách | Nguồn gốc | khí hậu cao nguyên, thu hái, sơ chế, rang, pha phin tại nhà | 1.000–1.200 từ | ca-phe-arabica-cau-dat, bo-qua-ca-phe-phin |
| 4 | `goi-qua-kieu-nhat-voi-giay-kraft` | Gói quà kiểu Nhật với giấy kraft | Gói quà | chọn giấy, gấp góc, buộc dây, cài cành khô, đặt thiệp | 800–1.000 từ | hop-kraft-cung, keo-cu-do-ha-tinh |
| 5 | `mut-tet-hue-va-chuyen-nha-vuon` | Mứt Tết Huế và chuyện nhà vườn | Nguồn gốc | không khí làm mứt ngày giáp Tết, gừng non, cách bày khay | 1.000–1.200 từ | mut-gung-deo-hue, mut-dua-non-ben-tre |
| 6 | `gio-qua-noel-3-cong-thuc-phoi` | Giỏ quà Noel: 3 công thức phối | Cẩm nang | 3 công thức theo người nhận và ngân sách, mẹo xếp giỏ | 900–1.100 từ | gio-qua-noel-pine, gio-qua-winter-spice, gio-may-dan-tay |
| 7 | `tra-shan-tuyet-bup-long-trang` | Trà Shan tuyết: vì sao búp trà phủ lông trắng | Văn hoá trà | cây trà cổ thụ vùng núi cao, búp có lông tơ, cách pha cho vị đậm | 900–1.100 từ | tra-shan-tuyet-co-thu |
| 8 | `bay-khay-mut-tet-5-phut` | Bày khay mứt Tết đẹp mắt trong 5 phút | Cẩm nang | chọn khay, cân màu, xếp theo chiều cao, điểm nhấn cành hoa | 800–1.000 từ | mut-gung-deo-hue, hat-dieu-rang-muoi-binh-phuoc, hong-treo-gio-da-lat |
| 9 | `viet-thiep-tang-qua` | Viết thiệp tặng quà: 12 lời chúc ngắn mà ấm | Gói quà | cấu trúc 3 câu, 12 lời chúc mẫu theo người nhận, lỗi nên tránh | 800–1.000 từ | hop-qua-an-khang, hop-qua-tri-an |

## 4. Dàn ý + ảnh từng bài

Mỗi bài có: `excerpt` 1–2 câu (≤ 160 ký tự, hiện ở thẻ blog), 3–5 mục H2 (đúng như mục lục của sidebar), **một trích dẫn
lớn** (`<blockquote>`, 1 câu, lời của "FOX Specialty" hoặc tục ngữ quen thuộc — **không** gán lời cho người có tên thật),
**một thẻ sản phẩm chen trong bài** (đoạn `<p>` chứa link `/products/<handle>` để theme thay bằng thẻ), đoạn kết có
link 1–2 sản phẩm. Cảnh ảnh dưới đây là ý; Codex viết prompt đầy đủ 7 lớp theo `01-san-pham.md` mục 6.1 + bố cục bìa mục 2.

| # | H2 (mục lục) | Trích dẫn | Bìa (`cover`) | `inline-1` | `inline-2` |
|---|---|---|---|---|---|
| 1 | Hiểu người nhận · Chọn theo ngân sách · Gói quà và thiệp · Thời điểm trao | “Món quà nhớ lâu là món quà kể được một câu chuyện.” | (O) walnut desk in late-afternoon light, the red lacquer An Khang box closed with a peach-blossom sprig, a linen notebook; ref HQ-ANKHANG | a blank sand card and a capped fountain pen resting beside the box | three boxes (kraft, pine lacquer, red lacquer) in a row on travertine, budget comparison feel |
| 2 | Tráng ấm · Nhiệt độ nước · Lượng trà · Thời gian hãm · Giữ hương | “Trà ngon cần nước vừa tới, người pha không vội.” | (H) clay teapot resting beside a ceramic cup of just-poured pale-gold tea, thin steam, ivory tin open behind; ref TRA-SEN | top-down: lotus tea leaves on a bamboo scoop beside a kettle | kettle resting off the heat, cups warmed with a little water, faint steam |
| 3 | Khí hậu cao nguyên · Mùa thu hái · Sơ chế và rang · Pha phin tại nhà | “Một tách cà phê đi qua rất nhiều mùa nắng.” | misty highland coffee rows at dawn, a branch heavy with ripe red cherries in the middle-right; no product | medium-roast beans cooling on a woven tray, close-up | phin dripping into a glass, pine pouch behind; ref CF-ARABICA |
| 4 | Chọn giấy · Gấp góc · Buộc dây · Cài cành khô · Đặt thiệp | “Gói chậm một chút, người nhận sẽ thấy.” | (S) a box half-wrapped in kraft paper on a teak table, one corner folded, red string and scissors beside, dried lotus pod; ref VO-KRAFT | top-down: folded corner detail, paper fibres | finished parcel with a blank card tucked under the string |
| 5 | Mùa làm mứt · Gừng non · Sên mứt · Bày khay | “Mứt ngon nhờ lửa nhỏ và sự kiên nhẫn.” | warm kitchen, copper pan of translucent ginger slices with a wooden spatula resting across it, middle-right | close-up translucent ginger slices drying on a bamboo tray | Tết tray with ginger and coconut ribbons; ref MUT-GUNG |
| 6 | Cho đồng nghiệp · Cho gia đình · Cho đối tác · Mẹo xếp giỏ | “Giỏ đầy vừa đủ, không cần cao chất ngất.” | (N) rattan basket half-filled on a teak sideboard, remaining items lined up beside it, pine sprigs, candle, evening light; ref NOEL-PINE | three small baskets side by side (empty rattan, half-filled, full) | a red ribbon half-tied on the basket handle, loose end resting on linen |
| 7 | Cây trà cổ thụ · Búp trà lông trắng · Chế biến · Cách pha | “Lá trà nhớ gió núi.” | old tea tree trunk with moss on a misty mountain slope, a young silver-downy bud on a branch at middle-right; no product | macro of silver-downy tea buds | amber tea in a glass cup beside the kraft pouch; ref TRA-SHAN |
| 8 | Chọn khay · Cân màu · Xếp theo chiều cao · Điểm nhấn | “Khay mứt gọn là nhà đã sẵn Tết.” | (T) 45°: lacquer candy tray (khay mứt) filled neatly, peach-blossom sprig, two cups of tea | the tray with one compartment half-filled and a small scoop of cashews resting in it | yellow apricot sprig and persimmons as colour accent; ref SAY-HONG |
| 9 | Cấu trúc 3 câu · Lời chúc cho bố mẹ · cho sếp · cho bạn bè · Lỗi nên tránh | “Một dòng viết tay ấm hơn mười dòng in sẵn.” | close-up: a blank sand-coloured card with an uncapped fountain pen resting on it, the red lacquer box blurred behind; ref HQ-ANKHANG | a stack of blank cards with red string, no writing visible | the card tucked under the ribbon of a kraft box |

**Quan trọng:** không người, không tay. Thiệp / giấy **không có chữ đọc được**. Không có biển hiệu, bao bì có chữ.

### Prompt mẫu đầy đủ — bài 2, ảnh bìa (sunburst, tham chiếu TRA-SEN ảnh 1)

```text
Editorial blog cover photo, wide 2.4:1 landscape, no people. A small unglazed clay teapot rests beside a handmade
ceramic cup of just-poured pale-gold lotus tea, a thin ribbon of steam rising; the same matte ivory tea tin with a thin
deep-red band as the reference stands behind the cup with its lid set aside, a dried lotus pod beside it. Dark teak
tea table by a tall window with a sheer linen curtain, a Hanoi home in the morning. Soft window light from
camera-left, warm 4300K, gentle falloff. Shot on 50mm at f/2.8, slightly above table height; main subject between
35% and 75% of the frame width, the lower-left third calm and darker (shadowed table surface) for a white headline
overlay, nothing important near the left and right edges. Real tea colour, real steam, clay pores visible. Natural
colour, soft contrast, slightly lifted shadows. Keep identical to the reference: tin shape, colour and red band.
Avoid: people, hands, fingers, faces, arms, body parts, text, letters, numbers, logos, labels with writing,
watermarks, duplicated objects, CGI render look, HDR look, harsh flash, cluttered background, orange colour cast.
```

## 5. Quy tắc viết

- Giọng văn ấm, rõ, như người bán quà có nghề tư vấn; xưng "bạn"; câu ngắn; mỗi đoạn ≤ 4 câu.
- Không bịa số liệu, năm, giải thưởng, tên người, trích dẫn của người có thật, nghiên cứu khoa học, công dụng sức khoẻ.
  Nhiệt độ / lượng trà là gợi ý phổ biến, viết "khoảng", "tuỳ khẩu vị".
- Nguồn gốc vùng miền viết như câu chuyện chung (khí hậu, mùa vụ, tay nghề), không khẳng định "chính gốc", "duy nhất".
- Link nội bộ đúng handle trong `01-san-pham.md`; không link ra ngoài.
- HTML: `<h2>`, `<p>`, `<ul>`, `<blockquote>`, `<img>` (2 ảnh trong bài, có `alt` tiếng Việt mô tả ảnh). Không inline style.
- Bài 9: 12 lời chúc mẫu là nội dung tự viết, mỗi lời ≤ 25 chữ, chia 3 nhóm (bố mẹ, sếp / đối tác, bạn bè).

## 6. Tiêu chí xong

- 9 bài đủ excerpt, H2 khớp mục lục, trích dẫn, link sản phẩm, tag chủ đề, SEO (title ≤ 60, meta ≤ 155).
- 27 ảnh (`cover` + 2 inline × 9) `APPROVED`, **không ảnh nào có người**; ảnh bìa Codex tự kiểm thử: đè một khối chữ trắng
  mẫu ở góc dưới trái và cắt thử thẻ 5:3 ở giữa — tiêu đề đọc rõ, chủ thể không bị cắt.
- (Khi có store) bài ở trạng thái ẩn / chưa đăng, đọc lại đúng blog, tag, ảnh.
