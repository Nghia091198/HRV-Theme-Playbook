# FOX Specialty — Sản phẩm demo (Codex)

> Đọc `00-chung-9router.md` trước. File này chỉ ghi phần riêng của sản phẩm.
> Nguồn chốt: `brief.md`, `design/choices.md`, mẫu `design/FOX-trang-chu-mau-A2-chot-v4.jpg`,
> `design/FOX-san-pham-chot-B-set-A.jpg`, `design/FOX-mix-qua-mau-A-chot-v3.jpg`.
>
> Quyết định của user về ảnh: **không có người** ("chủ đề hiện tại là gift mà, là các sản phẩm quà mà ko có liên quan
> người"); tinh thần **hiện đại Việt, ấm, tinh tế**; số ảnh đánh giá lại theo đó: 5 ảnh / sản phẩm, hộp quà và giỏ quà 6.
>
> **Không có Noel / Giáng sinh** (user, 02/12/2026: "không kịp để show noel nên các nội dung sẽ xoay quanh quà tặng cao
> cấp, quà tặng doanh nghiệp, tết yêu thương, sum vầy… nội dung khi tạo sẽ không đề cập đến noel nửa"). Không cây thông,
> cành thông, cam sấy + quế kiểu Noel, nến Noel, ông già Noel, tuyết, chữ Christmas / Noel. Tông màu giữ nguyên.

## 1. Phạm vi

- **24 sản phẩm**, chia 8 nhóm (mục 4). Không tạo thêm, không tạo trùng.
- `batch_id`: `FOXSP-SP-V1`. Tag batch trên store: `batch-foxsp-v1`.
- Chạy theo 2 đợt: **Đợt P1** (12 sản phẩm xuất hiện trong mẫu trang chủ / danh mục / sản phẩm) trước, QC xong cả đợt
  rồi mới sang **Đợt P2**.
- Store đích: **chưa có** → tạo ảnh + dữ liệu + manifest cục bộ; phần Haravan `BLOCKED: chờ store đích`.

## 2. Bảng chỉ đạo hình ảnh (dùng lại **nguyên văn** trong mọi prompt của file này và file 02–05)

```text
BRAND WORLD — FOX Specialty
- Mood:      warm, refined, generous, quietly festive; modern Vietnamese specialty gifting, not rustic, not luxury-bling
- Palette:   ivory paper (#F7F4EC), warm sand (#EDE6D6), deep lacquer red (#8C343B) as the single strong accent,
             pine green (#244B3C) as the deep tone, warm gold (#B48A4B) only as thin trims and ribbons
- Locations: (S) studio: ivory-to-sand seamless paper, a slab of honed travertine or an aged teak board as the surface;
             (H) Hanoi home: dark teak tea table by a tall window with sheer linen curtain, handmade ceramic tea set;
             (T) Tết: low lacquer tray, a branch of pink peach blossom or yellow apricot blossom, red string, soft daylight;
             (O) office: walnut desk, linen notebook, afternoon window light, corporate gifting moment;
             (C) Sum vầy: low lacquer tray on a family table, warm lamp light, red ribbon, a vase of dried flowers, evening glow
- Light:     soft window light from camera-left, warm 4300K, gentle falloff and one soft shadow; studio: large softbox
             from camera-left with a white bounce on the right
- People:    NONE — no people, no hands, no fingers, no faces, no body parts in any image; use is implied by objects
             (tea just poured and steaming, a lid set aside, a ribbon half-tied, a blank card leaning on the box)
- Props:     max 2–3 per frame: handmade ceramic cups, bamboo tea scoop, sand linen napkin, red cotton string,
             kraft paper, dried lotus pod (Tết / tea scenes), dried flower sprig (sum vầy scenes)
- Camera:    full-frame; 50mm for scenes, 85mm for packshots, 100mm macro for texture; 45° or straight top-down for food
- Grade:     natural colour, soft contrast, slightly lifted shadows, no orange or teal filter
```

**Hệ bao bì FOX Specialty (bất biến, không chữ):** mọi bao bì **trơn, không chữ, không logo**; nhận diện bằng màu + chất
liệu:

| Mã bao bì | Mô tả (dùng trong prompt) |
|---|---|
| `PK-TIN` | matte ivory paper tea tin, cylindrical, with one thin deep-red band near the top and a fitted lid; no print |
| `PK-TIN-S` | the same tin at half height (small size) |
| `PK-POUCH-PINE` | matte pine-green stand-up pouch with a thin warm-gold horizontal stripe and a fold-over top; no print |
| `PK-POUCH-KRAFT` | kraft paper stand-up pouch with a small clear window and a blank sand-coloured paper tag on red string |
| `PK-JAR` | clear glass jar with a natural cork lid and a blank kraft tag tied with red string |
| `PK-ROUND` | round ivory paper box, lid tied with red cotton string in a simple bow |
| `PK-LACQ-RED` | rectangular Vietnamese lacquer box, deep red (#8C343B) with a thin gold border line, satin lacquer sheen; inside: sand linen lining with compartments |
| `PK-LACQ-PINE` | same lacquer box in pine green (#244B3C) with thin gold border |
| `PK-KRAFT-BOX` | rigid kraft box with a pine-green grosgrain ribbon |
| `PK-RATTAN` | hand-woven rattan basket with a curved handle, sand linen lining, red ribbon on the handle (must match the reference photo `gio-qua-may-tre-trong.png`) |

## 3. Ảnh: kích thước, vai trò, số lượng

- **Tỷ lệ 4:5**, xuất **1120×1400 px**, JPEG ≤ **500 KB**. 9Router trả ảnh 4:5 khoảng **1122×1402 px** → chỉ cắt / thu về
  1120×1400, **không phóng to** (image-guide mục 2: không upscale ảnh nguồn). Đủ cho thẻ (≤ 600px) và ô lớn trang sản phẩm
  ở màn hình mật độ cao. Thẻ sản phẩm (`gc`) dùng 4:5;
  lưới trang sản phẩm cắt ô lớn ngang và ô nhỏ — **chủ thể giữa khung, chừa lề 10%** mỗi cạnh để cắt không mất hàng.
- Ảnh đầu tiên của sản phẩm = ảnh thẻ. Hero chụp kiểu studio (ánh sáng mềm bên trái, sản phẩm 60–65% khung) nhưng **nền,
  mặt đặt và góc máy theo chữ ký cảnh mục 6.2a** — lưới danh mục đồng đều nhờ ánh sáng và chất màu, không nhờ cùng nền.
- Vai trò chuẩn mỗi sản phẩm (đánh số = thứ tự upload):

| # | Vai trò | Model | Tham chiếu | Ghi chú |
|---|---|---|---|---|
| 1 | `hero` — packshot | flare | — (ảnh này **là** tham chiếu) | bối cảnh S, 3/4 nghiêng 30°, sản phẩm 60–65% khung, bóng mềm |
| 2 | `open` — mở bao bì, thấy ruột | flare | ảnh 1 | top-down hoặc 45°: lá trà / hạt / mứt bày trong chén gốm cạnh bao bì mở |
| 3 | `texture` — cận chất liệu | sunburst | ảnh 1 | macro 100mm: lá trà xoắn, hạt điều vỏ lụa, vân sơn mài, sợi mây |
| 4 | `use` — đang dùng, **không người** | sunburst | ảnh 1 | trà vừa rót còn bốc hơi, phin đang nhỏ giọt, đĩa hạt / mứt đã bày mời khách; bối cảnh H |
| 5 | `gift` — khoảnh khắc trao, **không người** | sunburst | ảnh 1 | quà đã gói ruy băng, thiệp trắng tựa vào hộp, đặt trên mâm Tết (T), bàn làm việc (O) hoặc bàn sum vầy (C) |
| 6 | `spread` — **chỉ hộp quà / giỏ quà** | flare | ảnh 1 của cỡ đó | flat-lay từ trên: hộp / giỏ mở, toàn bộ món bày ra cạnh hộp theo hàng, đếm được |

**Không có người trong bất kỳ ảnh nào** (theme quà tặng; sản phẩm là nhân vật chính). Đa dạng đến từ bối cảnh, góc máy,
ánh sáng, đạo cụ — không từ người mẫu.

- **Biến thể nhìn khác nhau** (vị, nhân, cỡ hộp, màu): mỗi giá trị có **ảnh 1 riêng** (gắn vào biến thể đó); hộp quà / giỏ
  nhiều cỡ thêm **ảnh 2 `open` và ảnh 6 `spread` riêng mỗi cỡ** (đếm đúng số món). Ảnh 3–5 dùng chung.
- **Ngoại lệ: bao bì giống hệt nhau giữa các biến thể, chỉ ruột khác** (BANH-PIA: cùng hộp tròn, khác nhân): **một hero
  dùng chung** cho mọi biến thể, mỗi biến thể có **ảnh `open` riêng** để thấy ruột (mặt cắt nhân) và ảnh `open` đó là ảnh
  gắn vào biến thể. Cách tính ở mục 6.4 (1 hero + 2 open + 3 cảnh chung).
- **Biến thể chỉ khác khối lượng**: ảnh 1 là cỡ lớn; thêm ảnh `size` (flare, bối cảnh S) đặt **hai cỡ cạnh nhau** — gắn
  ảnh này cho biến thể cỡ nhỏ.

## 4. Danh mục 24 sản phẩm

Giá là **giá demo**. "So sánh" là giá so sánh **demo để hiện giao diện giảm giá** (chỉ 4 sản phẩm, đánh dấu ★); không
viết "giá gốc", "chỉ hôm nay", % giảm trong mô tả. Tồn kho demo: 20–60 mỗi SKU, biến thể hộp quà 9 món: 8.

| Mã | Đợt | Tên | Nhóm | Option → giá trị (giá demo) | Bao bì | Ảnh riêng theo biến thể |
|---|---|---|---|---|---|---|
| `TRA-SEN` | P1 | Trà sen Tây Hồ | Trà | Quy cách: Lon 50g (230.000₫), Lon 100g (420.000₫) | PK-TIN / PK-TIN-S | `size` cho Lon 50g |
| `TRA-SHAN` | P1 | Trà Shan tuyết cổ thụ | Trà | Quy cách: Túi 100g (320.000₫), Lon 200g (560.000₫) | PK-POUCH-KRAFT / PK-TIN | ảnh 1 riêng mỗi quy cách (bao bì khác) |
| `TRA-OLONG` | P1 | Trà ô long Lâm Đồng | Trà | Quy cách: Lon 150g (310.000₫) | PK-TIN | — |
| `TRA-NHAI` | P2 | Trà nhài Thái Nguyên | Trà | Quy cách: Lon 100g (195.000₫) | PK-TIN | — |
| `CF-ARABICA` | P1 | Cà phê Arabica Cầu Đất | Cà phê | Dạng: Nguyên hạt, Xay phin × Khối lượng: 250g (285.000₫), 500g (520.000₫) | PK-POUCH-PINE | `open` riêng cho Nguyên hạt / Xay phin |
| `CF-ROBUSTA` | P1 | Cà phê Robusta Đắk Lắk sơ chế mật ong | Cà phê | Dạng: Nguyên hạt, Xay phin; 250g (195.000₫) | PK-POUCH-PINE | `open` riêng mỗi dạng |
| `CF-SETPHIN` | P2 | Bộ quà cà phê phin | Cà phê | Một loại: phin inox + 2 túi 250g (590.000₫) | PK-KRAFT-BOX | — |
| `HAT-DIEU` ★ | P1 | Hạt điều rang muối Bình Phước | Hạt | Khối lượng: Hũ 250g (189.000₫, so sánh 229.000₫), Hũ 500g (350.000₫) | PK-JAR | `size` cho Hũ 250g |
| `HAT-MACCA` | P1 | Mắc ca sấy nứt vỏ | Hạt | Quy cách: Hũ 250g (245.000₫), Túi 500g (450.000₫) | PK-JAR / PK-POUCH-KRAFT | ảnh 1 riêng mỗi quy cách |
| `SAY-XOAI` | P2 | Xoài sấy dẻo | Trái cây sấy | Túi 200g (135.000₫) | PK-POUCH-KRAFT | — |
| `SAY-HONG` | P2 | Hồng treo gió Đà Lạt | Trái cây sấy | Quy cách: Hộp 300g (260.000₫), Hộp 500g (410.000₫) | PK-ROUND | `size` cho Hộp 300g |
| `MUT-GUNG` | P1 | Mứt gừng dẻo Huế | Mứt & bánh | Hộp 250g (120.000₫) | PK-ROUND | — |
| `MUT-DUA` | P2 | Mứt dừa non Bến Tre | Mứt & bánh | Vị: Nguyên bản, Lá dứa, Cà phê; Hộp 300g (140.000₫) | PK-ROUND | ảnh 1 + `open` riêng mỗi vị (màu mứt: trắng ngà / xanh lá dứa / nâu cà phê) |
| `BANH-PIA` | P1 | Bánh pía Sóc Trăng | Mứt & bánh | Nhân: Đậu xanh sầu riêng, Khoai môn trứng muối; Hộp 4 bánh (145.000₫) | PK-ROUND | **1 hero chung** (hộp giống nhau) + `open` riêng mỗi nhân (mặt cắt bánh: vàng đậu / tím khoai + lòng đỏ), `open` gắn vào biến thể |
| `KEO-CUDO` | P2 | Kẹo cu đơ Hà Tĩnh | Mứt & bánh | Hộp 8 thanh (95.000₫) | PK-KRAFT-BOX | — |
| `HQ-ANKHANG` ★ | P1 | Hộp quà An Khang | Hộp quà Tết | Kích cỡ hộp: Hộp 4 món (1.290.000₫, so sánh 1.490.000₫), Hộp 6 món (1.690.000₫), Hộp 9 món (2.390.000₫) | PK-LACQ-RED | ảnh 1 + `open` riêng mỗi cỡ, đếm đúng số ngăn |
| `HQ-PHUCLOC` ★ | P1 | Hộp quà Phúc Lộc | Hộp quà Tết | Kích cỡ hộp: Hộp 4 món (990.000₫, so sánh 1.190.000₫), Hộp 6 món (1.390.000₫) | PK-LACQ-PINE | ảnh 1 + `open` riêng mỗi cỡ |
| `HQ-NHUY` | P2 | Hộp quà Như Ý hai tầng | Hộp quà Tết | Một loại: 9 món (3.290.000₫) | PK-LACQ-RED hai tầng xếp chồng | — |
| `HQ-TRIAN` | P2 | Hộp quà Tri Ân (doanh nghiệp) | Quà doanh nghiệp | Kích cỡ hộp: Hộp 3 món (450.000₫), Hộp 5 món (690.000₫) | PK-KRAFT-BOX | ảnh 1 + `open` riêng mỗi cỡ |
| `GIO-SUMVAY` ★ | P1 | Giỏ quà Sum Vầy | Giỏ quà cao cấp | Kích cỡ giỏ: Giỏ vừa (1.590.000₫, so sánh 1.790.000₫), Giỏ lớn (2.190.000₫) | PK-RATTAN + hoa khô | ảnh 1 riêng mỗi cỡ |
| `GIO-THINHVUONG` | P2 | Giỏ quà Thịnh Vượng | Giỏ quà cao cấp | Một loại (1.190.000₫) | PK-RATTAN nhỏ | — |
| `VO-GIOMAY` | P2 | Giỏ mây đan tay | Vỏ quà (Mix quà) | Kích cỡ: Vừa (180.000₫), Lớn (240.000₫) | PK-RATTAN rỗng | `size` cho Vừa |
| `VO-SONMAI` | P2 | Hộp sơn mài | Vỏ quà (Mix quà) | Màu sắc: Đỏ trầm, Xanh thông (350.000₫) | PK-LACQ-RED / PK-LACQ-PINE rỗng | ảnh 1 riêng mỗi màu |
| `VO-KRAFT` | P2 | Hộp kraft cứng | Vỏ quà (Mix quà) | Một loại (90.000₫) | PK-KRAFT-BOX rỗng | — |

**SKU:** `FOXSP-<MÃ>-<GIÁ TRỊ KHÔNG DẤU>` (vd `FOXSP-HQ-ANKHANG-6MON`, `FOXSP-CF-ARABICA-XAYPHIN-500G`). Tên option dùng
đúng chữ trong bảng (Quy cách, Dạng, Khối lượng, Vị, Nhân, Kích cỡ hộp, Kích cỡ giỏ, Kích cỡ, Màu sắc). Không tạo tổ hợp
không bán được.

**Kiểu gói quà, lời nhắn thiệp không phải biến thể** (theme xử lý ở trang sản phẩm). Không tạo option cho chúng.

### Thành phần hộp quà (dùng cho ảnh `open` và mục "Trong hộp có")

| Hộp | 4 món | 6 món | 9 món |
|---|---|---|---|
| An Khang | Trà sen (lon nhỏ), Mứt gừng, Hạt điều (hũ nhỏ), Mắc ca (hũ nhỏ) | + Cà phê Arabica (túi nhỏ), Bánh pía | + Hồng treo gió, Kẹo cu đơ, Trà ô long (lon nhỏ) |
| Phúc Lộc | Trà Shan tuyết (túi), Hạt điều, Xoài sấy, Mứt dừa | + Cà phê Robusta, Bánh pía | — |
| Tri Ân | 3 món: Trà nhài, Hạt điều, Kẹo cu đơ | 5 món: + Cà phê Robusta, Xoài sấy | — |
| Như Ý | 9 món như An Khang 9 món, xếp hai tầng | | |
| Sum Vầy | Cà phê Arabica, Mắc ca, Hồng treo gió, Mứt gừng + hoa khô, ruy băng đỏ, thiệp trơn (giỏ lớn thêm Trà sen, Bánh pía) | | |
| Thịnh Vượng | Cà phê Robusta, Trà Shan tuyết (túi), Hạt điều, Mứt dừa vị cà phê + ruy băng vàng, thiệp trơn | | |

Trong ảnh, món bên trong dùng đúng bao bì của món đó (thu nhỏ nếu là "lon nhỏ / hũ nhỏ"), xếp gọn trong ngăn lót linen.

## 5. Visual spec từng sản phẩm (phần bất biến)

Ghi vào `visual-spec.json` mỗi sản phẩm / biến thể. Bất biến: bao bì (mục 2), màu, số món, hình dáng ruột sản phẩm.
Được đổi: bối cảnh, đạo cụ, ánh sáng trong biên bảng chỉ đạo. **Không bao giờ có người.**

| Mã | Ruột sản phẩm (mô tả khi mở) |
|---|---|
| TRA-SEN | long, narrow, irregular twisted green-black tea leaves, no pearls or pellets, mixed with tiny pale-yellow lotus stamen flecks under 2 mm; brewed liquor pale gold. **Không dùng cụm "rolled tea leaves"** (model ra lá dạng viên) |
| TRA-SHAN | long twisted silver-white downy leaves; liquor bright amber |
| TRA-OLONG | tightly rolled jade-green pearls; liquor golden green; open leaves after brewing |
| TRA-NHAI | fine twisted dark leaves with a few dried white jasmine buds; liquor light yellow |
| CF-ARABICA | medium-roast beans, even brown, slight sheen; ground: medium-fine for phin |
| CF-ROBUSTA | darker, rounder beans; ground darker; brewed thick dark coffee in a phin |
| CF-SETPHIN | stainless-steel phin, two pine pouches, one ceramic cup, in kraft box with straw filler |
| HAT-DIEU | whole roasted cashews with thin brown papery skin, a few salt crystals |
| HAT-MACCA | round macadamia in brown shells with a natural crack, a small metal opener |
| SAY-XOAI | soft translucent orange-yellow mango slices, slightly chewy, not candied |
| SAY-HONG | whole wind-dried persimmons, deep orange-brown, wrinkled, with dark calyx, light natural bloom |
| MUT-GUNG | thin translucent ginger slices, pale gold, light sugar coating |
| MUT-DUA | soft coconut ribbons: ivory (Nguyên bản), pandan green (Lá dứa), light coffee brown (Cà phê) |
| BANH-PIA | round flaky pastry, many thin layers; filling cross-section: mung bean yellow with a small durian-cream centre / taro purple with a salted egg yolk centre |
| KEO-CUDO | peanut brittle bars between two thin rice paper sheets, golden caramel |
| HQ-* | lacquer / kraft box, sand linen compartments, each compartment holds one item packaging from mục 4. **Hình học bắt buộc khi chụp thẳng từ trên:** nắp là bản sao đường bao ngoài của thân (cùng chiều rộng, cùng chiều sâu); lưới ngăn theo cỡ: **4 món** thân vuông, lưới 2×2 · **6 món** thân chữ nhật ngang, lưới 3×2 · **9 món** thân gần vuông, 9 ô vuông lưới 3×3 |
| GIO-* | rattan basket, items arranged upright on sand linen, a few dried flowers tucked in, red ribbon on the handle; **không** cành thông, cam sấy, quế, nến hay vật trang trí Giáng sinh |
| VO-* | empty container, lining visible, ready to fill |

## 6. Storyboard và prompt

### 6.1 Công thức (Codex ghép từ 7 lớp, tiếng Anh)

```text
[1 Shot]    Vertical 4:5 ecommerce photo, <role framing>.
[2 Subject] <product spec from mục 2 + 5, exact variant>, <what is visible>.
[3 Implied]  <what just happened, shown only by objects: steam rising, lid set aside, ribbon half-tied; NO people>.
[4 Setting] <location code S/H/T/O/C from BRAND WORLD + 1–2 concrete details>.
[5 Light]   <from BRAND WORLD, plus time of day>.
[6 Camera]  <lens, aperture, angle>, product centred with 10% clear margin on every side.
[7 Real]    real food texture: <crumbs, natural irregular shapes, steam only from hot tea/coffee>, real paper fibres,
            natural lacquer reflections, no perfect symmetry.
Keep identical to the reference: packaging shape, colours, band / ribbon placement, number of items.
Avoid: people, hands, fingers, faces, arms, body parts, text, letters, numbers, logos, labels with writing, watermarks,
brand marks, fake stamps, plastic-looking food, waxy pastry, CGI render look, oversaturated colours, HDR look,
duplicated objects, floating objects, impossible reflections, harsh flash, cluttered background, orange colour cast.
```

### 6.2 Cảnh theo vai trò (áp cho mọi sản phẩm, thay chi tiết theo nhóm)

| Vai trò | Trà | Cà phê | Hạt / sấy / mứt / bánh | Hộp quà / giỏ |
|---|---|---|---|---|
| hero | tin standing on travertine, lid closed, one lotus pod (TRA-SEN) or nothing | pouch standing, slight lean, a few beans at the base | jar / box closed, 3–5 pieces in front on a small ceramic dish | box / basket closed, 3/4 view, ribbon visible |
| open | top-down: open tin, leaves on a bamboo scoop, small ceramic cup — mô tả lá **đúng nguyên văn mục 5** của từng loại trà | 45°: pouch open, beans (or ground) in a ceramic bowl | top-down: product poured into a shallow ceramic dish next to the open container | top-down: lid lying flat beside the box (lid = exact copy of the box outline, same width and depth), every compartment visible and countable; **camera pulled back so the lid + box together occupy at most 75% of the frame height**, 10% clear margin top and bottom |
| texture | macro of leaves in the scoop — dùng mô tả lá mục 5, không "rolled" (trừ ô long) | macro of beans / grounds | macro of 3–4 pieces, crumbs, skin, sugar crystals | macro of lacquer edge + gold line, or rattan weave + linen |
| use | (H) clay teapot resting beside two ceramic cups of just-poured pale tea, thin steam, open tin behind | (H) phin dripping into a glass over ice, a long spoon resting on a sand napkin, pouch open behind | (H) shallow ceramic dish of the product on a tea tray beside two cups of tea, two or three pieces set aside on a saucer | (T) box opened on a low lacquer tray beside a peach-blossom sprig and two cups of tea |
| gift | (O) the tin tied with a red string bow on a walnut desk, a blank sand card leaning on it | (O) the pouch with a blank kraft tag on a walnut desk beside a linen notebook, afternoon light | (T) the box on a Tết tray beside a blank red envelope and a blossom sprig | box / basket with a half-tied ribbon and a blank card on a teak sideboard; premium basket: (C) with warm lamp light and dried flowers |
| spread | — | — | — | (chỉ hộp / giỏ) top-down: container open at one side with its lid (same outline, same width and depth as the box), every item laid out in neat rows beside it, countable; camera pulled back, 10% clear margin on every side |

Không lặp cùng một bàn / góc cho 2 sản phẩm liền nhau: luân phiên travertine ↔ teak board ở hero, H ↔ T ↔ O ở cảnh.

> **Bảng trên chỉ là khung vai trò.** Lượt P1 đầu cho thấy dùng nguyên bảng làm các sản phẩm cùng nhóm (trà sen, Shan
> tuyết, ô long; hạt điều, mắc ca) ra **cùng bố cục, cùng bàn, cùng góc, cùng đạo cụ**. Từ nay **bắt buộc** dùng chữ ký
> cảnh riêng ở mục 6.2a; bảng trên chỉ quyết định *vai trò* của ảnh (hero / open / texture / use / gift / spread).

### 6.2a Chữ ký cảnh từng sản phẩm (bắt buộc, ưu tiên hơn mục 6.2)

Mỗi sản phẩm có một **thế giới riêng gắn với nguồn gốc** của nó. Giữ chung: bảng màu, ánh sáng mềm, chất ảnh thật, hệ bao
bì (mục 2). Khác nhau: **nền + mặt đặt, góc máy hero, đạo cụ chữ ký, nơi và giờ của cảnh `use` / `gift`**.

| Mã | Hero: nền · mặt đặt · góc | Đạo cụ chữ ký (nguồn gốc) | `open` / `texture` | `use` (nơi · giờ) | `gift` (dịp · nơi) |
|---|---|---|---|---|---|
| TRA-SEN | nền sand · phiến travertine · 3/4, máy cao 15° | đài sen khô + một lá sen non cuộn | top-down trên mặt gỗ teak sẫm, rải vài cánh sen | bàn trà cạnh cửa sổ nhìn ra mặt hồ, **bình minh**, chén men ngọc (celadon) | Tết · mâm sơn mài đỏ, cành đào |
| TRA-SHAN | nền giấy **xanh thông** · phiến đá phiến (slate) sẫm · **ngang tầm mắt, chính diện** | cành chè cổ thụ có rêu và địa y | 45° trên mặt gốc gỗ thô, búp bạc trên lá chuối khô | nhà sàn vùng núi, **sương sớm** ngoài cửa, ấm gang trên bếp than | sếp / đối tác · bàn walnut, bút máy đóng nắp, sổ da |
| TRA-OLONG | nền ivory · tấm **gỗ sơn mài đỏ** · 3/4 thấp 5° | ấm thuỷ tinh có lá trà đã nở xanh bên trong | top-down trên sứ trắng, viên trà cuộn + vài lá đã nở | bàn ngoài hiên vườn, **chiều muộn**, ấm thuỷ tinh ngược sáng | bạn bè · khay mây, hai cốc thuỷ tinh, khăn kẻ |
| TRA-NHAI | nền xanh xám nhạt · gạch men trắng · top-down | nhành nhài tươi, nụ trắng | macro nụ nhài khô lẫn lá | bàn làm việc gần cửa sổ, **trưa**, ly trà nhài pha lạnh có đá | quà tri ân nhỏ · hộp kraft, thiệp trơn |
| CF-ARABICA | nền sand · phiến **terrazzo** sáng · 3/4 | cành cà phê có quả chín đỏ | 45° hạt trong chén gỗ, vài quả cà phê tươi | căn gác gỗ thông Đà Lạt, **sáng sớm**, dụng cụ pour-over | đồng nghiệp · bàn làm việc sáng sủa, cây xanh nhỏ |
| CF-ROBUSTA | nền nâu đất · mặt **gỗ thô + bao bố** · chính diện thấp | gáo mật ong, mảnh sáp ong (sơ chế mật ong) | macro hạt sẫm cạnh giọt mật | bàn gỗ thấp kiểu quán vỉa hè, **chiều**, phin nhôm, ly cà phê sữa | bố · bàn trà gỗ cũ, ấm sứ, ánh vàng chiều |
| CF-SETPHIN | nền ivory · top-down | rơm lót hộp, một tách gốm | hộp mở, rơm lót, các món xếp | quầy bếp nhà mới, **sáng**, chậu cây | tân gia · ruy băng xanh thông, thiệp trơn |
| HAT-DIEU | nền **đỏ trầm** (giấy nhung) · đĩa gốm men trắng · 3/4 | quả điều tươi (trái đỏ vàng gắn hạt) | top-down hạt đổ trên vải linen sand | **khay mứt Tết bát giác** bày giữa bàn khách, chén trà | gia đình · phong bao đỏ trơn, cành mai vàng |
| HAT-MACCA | nền **xanh thông** (vải linen) · thớt gỗ tròn · **góc thấp 0–5°** | cành mắc ca còn vỏ xanh + dụng cụ tách bằng đồng | 45° vỏ nứt và nhân trên khay walnut | góc đọc sách, **tối**, đèn bàn vàng, cuốn sách gập, cốc ca cao | biếu sếp cuối năm · khay sơn mài xanh, thiệp trơn, ruy băng vàng |
| SAY-XOAI | nền vàng kem · **gạch nung terracotta** · top-down | nửa quả xoài tươi cắt múi | macro lát xoài trong mờ ngược sáng | ban công nắng **trưa hè**, rổ mây, ly nước | đồng nghiệp · bàn văn phòng, sticky note trơn |
| SAY-HONG | nền **xám sương** · vải linen xám · 3/4 | cành hồng còn lá khô | macro vỏ hồng phấn trắng tự nhiên | ô cửa gỗ Đà Lạt **sương sớm**, ấm trà nóng | ông bà · khay sơn mài, bánh trà |
| MUT-GUNG | nền ivory · **gạch men hoa văn trơn** · top-down | củ gừng tươi, dao gốm | macro lát gừng lấp lánh đường | khay mứt Tết + ấm trà, **tối giao thừa**, đèn vàng | gia đình · giấy đỏ gói, dây cói |
| MUT-DUA | nền sand · nửa gáo dừa · 3/4 | lá dứa (pandan) tươi, cơm dừa nạo | 3 vị xếp 3 đĩa nhỏ (màu ngà / xanh / nâu) | bàn trà miền Tây, **chiều**, lá dừa đổ bóng | trẻ nhỏ · hộp quà tròn, nơ đỏ |
| BANH-PIA | nền xanh lá chuối · **mẹt tre lót lá chuối** · 3/4 | lá chuối, chén trà nhỏ | mặt cắt bánh trên lá chuối | bàn tre ven sông, **sáng**, ấm trà đất | bạn bè · gói giấy dầu, dây đỏ |
| KEO-CUDO | nền giấy **kraft** · mặt gỗ · top-down | lạc rang, lát gừng | macro thanh kẹo bẻ đôi, bánh tráng mỏng | bàn uống trà quê, **chiều**, chén chè xanh | quà quê · túi vải mộc |
| HQ-ANKHANG | nền đỏ trầm sẫm · **bàn sơn mài đen** · 3/4 | cành mai vàng + câu đối trơn không chữ | (theo mục 5, hình học hộp) | mâm cỗ Tết **ngày mùng 1**, ánh nắng sớm | biếu bố mẹ · phòng khách, đèn lồng đỏ trơn |
| HQ-PHUCLOC | nền ivory · phiến **đá cẩm thạch trắng** · chính diện | cành lan hồ điệp trắng | (theo mục 5) | phòng khách hiện đại, **chiều**, bình gốm | đối tác · bàn họp walnut, thiệp trơn |
| HQ-NHUY | nền xanh thông sẫm · **lụa đỏ** trải · 3/4 cao | đôi đèn lồng nhỏ trơn | 2 tầng mở xếp cạnh | phòng khách sang, **tối**, đèn ấm | khách VIP · bàn tiếp khách |
| HQ-TRIAN | nền xám ấm · bàn họp · top-down | chồng 3 hộp, cây bút | các món trong khay | sảnh văn phòng, **sáng**, xe đẩy giao quà | nhân viên · bàn làm việc |
| GIO-SUMVAY | nền xanh thông sẫm · tủ teak · 3/4 | bình hoa khô, ruy băng đỏ | (theo mục 5) | bàn sum vầy gia đình **tối**, đèn vàng ấm | biếu bố mẹ · phòng khách, khay sơn mài |
| GIO-THINHVUONG | nền ivory · bàn walnut · chính diện | sổ da, bút máy, ruy băng vàng | (theo mục 5) | sảnh tiếp khách văn phòng, **sáng** | đối tác · bàn họp, thiệp trơn |
| VO-* | nền ivory / sand · studio · 3/4 | không | lót trong rõ | — | — |

**Luật chống trùng (Codex tự kiểm khi QC):**

1. Ghi **sổ cảnh** trong manifest cho mọi ảnh `APPROVED`: `backdrop`, `surface`, `angle`, `key_prop`, `location`, `time`.
2. Ảnh mới phải **khác ít nhất 3 / 6 trường** so với mọi ảnh đã duyệt của sản phẩm **khác** cùng nhóm, và khác ít nhất
   2 / 6 so với mọi ảnh còn lại của bộ.
3. Không dùng lại cùng **bàn teak + cửa sổ rèm linen** cho quá 2 sản phẩm; không dùng `travertine` cho hero của quá 2
   sản phẩm.
4. QC đặt các hero cùng nhóm cạnh nhau (contact sheet); nếu 2 ảnh nhìn lướt "cùng một buổi chụp" → loại ảnh mới, ghi lý
   do `REJECTED: trùng bố cục với <mã>/<cảnh>`.
5. Lưới danh mục vẫn hài hoà nhờ **cùng ánh sáng mềm bên trái, cùng chất màu, sản phẩm 60–65% khung** — không nhờ
   cùng nền.

### 6.3 Prompt mẫu đầy đủ (Codex viết các ảnh khác theo cùng mức chi tiết)

**TRA-SEN · Lon 100g · ảnh 1 hero (flare)**

```text
Vertical 4:5 ecommerce packshot, full product in frame. A matte ivory paper tea tin, cylindrical, with one thin
deep-red band near the top and a fitted lid, no print at all, standing on a slab of honed travertine; one dried lotus
pod lies to its right, slightly behind. Ivory-to-sand seamless paper backdrop. Large softbox from camera-left with a
white bounce on the right, one soft natural shadow falling to the right. Shot on 85mm at f/8, camera 15 degrees above
the surface, three-quarter view, product filling 62% of the frame, centred with 10% clear margin on every side.
Real paper fibres on the tin, fine pores in the travertine, a little dust on the lotus pod. Natural colour, soft
contrast, slightly lifted shadows.
Avoid: people, hands, fingers, text, letters, numbers, logos, labels with writing, watermarks, brand marks, fake stamps,
CGI render look, oversaturated colours, HDR look, duplicated objects, floating objects, harsh flash, cluttered
background, orange colour cast.
```

**HQ-ANKHANG · Hộp 6 món · ảnh 2 open (flare, tham chiếu ảnh 1 Hộp 6 món)**

```text
Vertical 4:5 top-down ecommerce photo. The same rectangular Vietnamese lacquer box as the reference, deep red with a
thin gold border line, open, with its lid lying flat beside it on the left; the lid is an exact copy of the box's outer
outline, the same width and the same depth as the box body. Inside, sand linen lining with exactly six compartments in
a 3 by 2 grid, each holding one item: a small matte ivory tea tin with a thin red band, a round ivory paper box tied
with red string, a small clear glass jar of roasted cashews with a cork lid, a small glass jar of cracked macadamia
nuts, a small matte pine-green coffee pouch, a round flaky mung-bean pastry in a paper cup. Box placed on warm sand
linen over a teak surface. Soft window light from camera-left, warm 4300K, gentle shadow inside each compartment.
Shot on 50mm at f/8, straight top-down, camera pulled back so the lid and box together fill no more than 75% of the
frame height, 10% clear margin on every side. Real lacquer sheen with soft reflections, linen weave visible, natural
irregular nuts. Keep identical to the reference: box colour, gold line, proportions.
Avoid: people, hands, fingers, text, letters, numbers, logos, labels with writing, watermarks, fake stamps,
plastic-looking food, waxy pastry, CGI render look, duplicated objects, extra compartments, missing compartments,
orange colour cast.
```

**Hộp 9 món:** thay câu bố cục bằng `the box body is nearly square with exactly nine square compartments in a 3 by 3
grid; the lid is an exact copy of the body's outer outline`. Hai khối (nắp + thân) cạnh nhau rất rộng nên đặt **nắp nằm
dưới thân** (xếp dọc) để vừa khung 4:5, giữ câu `camera pulled back … no more than 75% of the frame height`. Lần test
đầu, lề trên / dưới chỉ đạt 3–4%: nếu vẫn sát mép, cho phép **mở rộng nền khi xuất** (thêm nền linen cùng tông ở trên /
dưới bằng chức năng edit / outpaint nếu 9Router hỗ trợ), **không** thu nhỏ rồi chèn nền phẳng khác màu.

**CF-ARABICA · ảnh 4 use (sunburst, tham chiếu ảnh 1)**

```text
Vertical 4:5 still-life photo, no people. On a dark teak tea table by a tall window with a sheer linen curtain, a
stainless-steel phin drips dark coffee into a clear glass over ice, one drop mid-fall; the same matte pine-green
stand-up pouch with a thin gold stripe as the reference stands behind it, top folded open; a long spoon rests on a sand
linen napkin with a few medium-roast beans scattered beside it. Soft morning window light from camera-left, warm
4300K, gentle shadows. Shot on 50mm at f/2.8, slightly above table height, pouch and phin centred with 10% margin,
curtain softly blurred. Real condensation on the glass, real bean sheen, linen weave visible. Natural colour, soft
contrast. Keep identical to the reference: pouch shape, colour, gold stripe.
Avoid: people, hands, fingers, faces, arms, body parts, text, letters, logos, labels with writing, watermarks,
duplicated objects, CGI render look, HDR look, orange colour cast.
```

**GIO-SUMVAY · Giỏ vừa · ảnh 5 gift (sunburst, tham chiếu ảnh 1 Giỏ vừa)**

```text
Vertical 4:5 still-life photo, no people. The same hand-woven rattan basket with curved handle, sand linen lining and
red ribbon as the reference sits on a teak sideboard; the red ribbon on the handle is half-tied with one loose end, a
blank sand-coloured card leans against the basket. Inside stand a pine-green coffee pouch, a glass jar of cracked
macadamia, a round ivory paper box with red string and a few wind-dried persimmons, with a few dried flowers tucked
between them. A low lacquer tray and a small ceramic vase of dried flowers beside it, a softly blurred family living
room in warm lamp light behind. Shot on 50mm at f/2.8, basket centred with 10% margin. Real rattan fibres, linen weave,
soft warm lamp glow on the lacquer. Natural colour, soft contrast, slightly lifted shadows. Keep identical to the
reference: basket shape, handle, lining, ribbon.
Avoid: people, hands, fingers, faces, arms, body parts, text, letters, logos, labels with writing, watermarks,
Christmas trees, pine branches, Santa Claus, snowmen, candles, ornaments, glitter, duplicated objects, CGI render look,
orange colour cast.
```

**HQ-ANKHANG · Hộp 6 món · ảnh 6 spread (flare, tham chiếu ảnh 1 Hộp 6 món)**

```text
Vertical 4:5 top-down flat-lay, no people. The same deep-red lacquer box with a thin gold border as the reference, open,
placed in the upper third with its lid beside it (the lid is an exact copy of the box outline, same width and depth); below it the six items laid out in two neat rows of three on warm
sand linen: a small ivory tea tin with a red band, a round ivory paper box tied with red string, a small glass jar of
cashews, a small glass jar of cracked macadamia, a small pine-green coffee pouch, a round flaky pastry in a paper cup.
Even soft window light from camera-left, warm 4300K. Shot on 50mm at f/8, straight top-down, everything inside a 10%
margin and countable. Real lacquer sheen, linen weave, natural food texture.
Avoid: people, hands, fingers, text, letters, numbers, logos, labels with writing, extra items, missing items,
duplicated objects, CGI render look, orange colour cast.
```

**VO-GIOMAY · ảnh 1 hero (flare, tham chiếu ảnh của user)**

Dùng `D:\Haravan-Theme-Playbook\themes\fox-specialty\design\src\gio-qua-may-tre-trong.jpg` làm `--reference` (bản user
gửi là `gio-qua-may-tre-trong.png`; nếu có bản gốc PNG thì dùng bản gốc). Giỏ phải **giống ảnh tham chiếu**: dáng, quai,
kiểu đan, màu mây. Giỏ rỗng, lót linen cát, nơ đỏ trên quai, bối cảnh S.

### 6.4 Số ảnh dự kiến

| Nhóm | Ảnh |
|---|---|
| 13 sản phẩm không có biến thể nhìn khác | 5 ảnh × 13 = 65 (+ ảnh `size` ở TRA-SEN, HAT-DIEU, SAY-HONG, VO-GIOMAY = 4) |
| TRA-SHAN, HAT-MACCA (2 quy cách, bao bì khác) | (2 hero + 4) × 2 = 12 |
| CF-ARABICA, CF-ROBUSTA (2 dạng) | (1 hero + 2 open + 3) × 2 = 12 |
| MUT-DUA (3 vị), BANH-PIA (2 nhân) | (3+3+3) + (1+2+3) = 15 |
| HQ-ANKHANG (3 cỡ), HQ-PHUCLOC (2), HQ-TRIAN (2) | (3 hero + 3 open + 3 spread + 3) + (2+2+2+3) + (2+2+2+3) = 30 |
| HQ-NHUY, GIO-THINHVUONG (một loại) | thêm 1 ảnh `spread` mỗi sản phẩm = +2 |
| GIO-SUMVAY (2 cỡ), VO-SONMAI (2 màu) | (2 hero + 2 spread + 4) + (2+3) = 13 |
| **Tổng dự kiến** | **≈ 153 ảnh** (P1 ≈ 81, P2 ≈ 72), chưa tính lần thử lại; **không ảnh nào có người** |

Đây là mục tiêu có điều kiện. Ảnh không đạt sau 3 lần: bỏ cảnh đó, ghi lý do; sản phẩm vẫn tối thiểu **hero + open + 1
cảnh** mới được coi là đủ.

## 7. Nội dung chữ

### 7.1 Khung mô tả (HTML, mọi sản phẩm)

```html
<p>[Mô tả ngắn 1–2 câu: món gì, hợp tặng ai / dịp nào.]</p>
<h3>Hương vị</h3><p>[2–3 câu cảm nhận, không bịa thông số]</p>
<h3>Cách dùng</h3><ul><li>[bước / gợi ý]</li></ul>
<h3>Bảo quản</h3><p>[nơi khô ráo, tránh nắng; đậy kín sau khi mở — không ghi hạn dùng cụ thể]</p>
<h3>Gợi ý tặng</h3><p>[người nhận, dịp, gợi ý ghép với món khác (link handle nội bộ)]</p>
```

Hộp quà / giỏ quà thêm `<h3>Trong hộp có</h3><ul>` liệt kê đúng thành phần mục 4 theo cỡ (mỗi cỡ một dòng "Hộp 6 món: …").

Giọng văn: ấm, tinh tế, ngắn gọn; xưng "bạn"; không sáo rỗng ("tuyệt hảo", "đỉnh cao"); không cam kết sức khoẻ.

### 7.2 Ghi chú nội dung từng sản phẩm

| Mã | Hương vị / điểm nhấn | Cách dùng | Gợi ý tặng |
|---|---|---|---|
| TRA-SEN | hương sen thanh, hậu ngọt | tráng ấm, nước 80–85°C, 3–5 g / ấm nhỏ | ông bà, bố mẹ, người yêu trà; Tết |
| TRA-SHAN | lá búp phủ lông tơ, vị đậm, hậu ngọt sâu | nước 90°C, pha nhiều nước | sếp, đối tác thích trà |
| TRA-OLONG | thơm hoa, vị dịu, pha được nhiều nước | nước 90–95°C | bạn bè, văn phòng |
| TRA-NHAI | hương nhài nhẹ, dễ uống | nước 80°C, hoặc pha lạnh | quà nhỏ, quà tri ân |
| CF-ARABICA | chua thanh, hương trái cây, rang vừa | phin, pour-over (dạng hạt cần xay) | người trẻ, đồng nghiệp |
| CF-ROBUSTA | đậm, đắng dịu, hậu ngọt | phin, cà phê sữa | bố, anh em, quà văn phòng |
| CF-SETPHIN | trọn bộ để pha tại nhà | hướng dẫn pha phin 4 bước | người mới thích cà phê, quà tân gia |
| HAT-DIEU | giòn, bùi, mặn nhẹ | ăn vặt, bày khay Tết | gia đình, khách đến nhà |
| HAT-MACCA | béo, thơm; vỏ nứt sẵn | dùng dụng cụ tách đi kèm | bố mẹ, bạn bè |
| SAY-XOAI | dẻo, chua ngọt tự nhiên | ăn vặt, kèm trà | đồng nghiệp, trẻ lớn |
| SAY-HONG | dẻo mềm, ngọt sâu, mùa thu đông | cắt lát, dùng với trà nóng | ông bà, bố mẹ |
| MUT-GUNG | cay ấm, ngọt vừa | bày khay mứt Tết, dùng với trà | gia đình, Tết |
| MUT-DUA | mềm, ngọt béo; 3 vị | bày khay Tết | gia đình có trẻ nhỏ |
| BANH-PIA | vỏ nhiều lớp, nhân mềm | hâm nóng nhẹ, dùng với trà | bạn bè, quà miền Tây |
| KEO-CUDO | giòn, ngọt mạch nha, thơm lạc | bẻ miếng, dùng với trà | quà quê, đồng nghiệp |
| HQ-ANKHANG | hộp sơn mài đỏ, mâm quà đủ đầy | chọn cỡ theo số người nhận | bố mẹ, sếp; Tết |
| HQ-PHUCLOC | sơn mài xanh thông, trang nhã | — | đối tác, thầy cô |
| HQ-NHUY | hai tầng, 9 món, sang trọng | — | đối tác lớn, khách VIP |
| HQ-TRIAN | hộp kraft gọn, đặt số lượng | — | quà doanh nghiệp, nhân viên |
| GIO-SUMVAY | giỏ mây đan tay, món ngon cho cả nhà | — | biếu bố mẹ, họ hàng; Tết sum vầy |
| GIO-THINHVUONG | trà, cà phê, hạt chọn lọc, trang trọng | — | đối tác, sếp; quà doanh nghiệp cuối năm |
| VO-GIOMAY | vỏ giỏ để tự Mix quà | chọn ở mục Mix quà | — |
| VO-SONMAI | vỏ hộp sơn mài để tự Mix quà | chọn ở mục Mix quà | — |
| VO-KRAFT | vỏ hộp kraft gọn | chọn ở mục Mix quà | — |

### 7.3 Tag (theme dùng để lọc / dựng section)

- Nhóm: `tra`, `ca-phe`, `hat`, `trai-cay-say`, `mut-banh`, `hop-qua-tet`, `gio-qua-cao-cap`, `qua-doanh-nghiep`, `vo-qua`.
- Dòng quà: `tet`, `cao-cap`, `quanh-nam` (mỗi sản phẩm ≥ 1).
- Người nhận: `bo-me`, `sep-doi-tac`, `ban-be`, `dong-nghiep` (hộp quà, giỏ quà, sản phẩm có "Gợi ý tặng" khớp).
- Mix quà: `mix-qua` cho trà, cà phê, hạt, sấy, mứt, bánh (không gắn cho hộp quà / giỏ hoàn chỉnh); vỏ quà gắn `vo-qua`.
- Batch: `batch-foxsp-v1` cho mọi sản phẩm.
- **Tag bộ lọc danh mục** (theme lọc theo `tag contains fil1:` / `fil2:`, viết đúng chữ có dấu):
  - Dịp tặng: `fil1:Tết`, `fil1:Doanh nghiệp`, `fil1:Sum vầy`, `fil1:Quanh năm` (≥ 1 mỗi sản phẩm, khớp dòng quà ở trên).
  - Người nhận: `fil2:Bố mẹ`, `fil2:Sếp & đối tác`, `fil2:Bạn bè`, `fil2:Đồng nghiệp` (khớp "Gợi ý tặng" mục 7.2).
  - **Loại quà** dùng trường Product type: `Trà`, `Cà phê`, `Hạt`, `Trái cây sấy`, `Mứt & bánh`, `Hộp quà`, `Giỏ quà`,
    `Vỏ quà`.

### 7.4 SEO

Title ≤ 60 ký tự: `<Tên> – Quà tặng FOX Specialty`. Meta ≤ 155 ký tự, nêu món, quy cách, dịp tặng. Handle không dấu,
gạch nối, **dùng đúng bảng dưới** (file 02–04 link theo các handle này):

| Mã | Handle | Mã | Handle |
|---|---|---|---|
| TRA-SEN | `tra-sen-tay-ho` | MUT-DUA | `mut-dua-non-ben-tre` |
| TRA-SHAN | `tra-shan-tuyet-co-thu` | BANH-PIA | `banh-pia-soc-trang` |
| TRA-OLONG | `tra-o-long-lam-dong` | KEO-CUDO | `keo-cu-do-ha-tinh` |
| TRA-NHAI | `tra-nhai-thai-nguyen` | HQ-ANKHANG | `hop-qua-an-khang` |
| CF-ARABICA | `ca-phe-arabica-cau-dat` | HQ-PHUCLOC | `hop-qua-phuc-loc` |
| CF-ROBUSTA | `ca-phe-robusta-dak-lak-mat-ong` | HQ-NHUY | `hop-qua-nhu-y-hai-tang` |
| CF-SETPHIN | `bo-qua-ca-phe-phin` | HQ-TRIAN | `hop-qua-tri-an` |
| HAT-DIEU | `hat-dieu-rang-muoi-binh-phuoc` | GIO-SUMVAY | `gio-qua-sum-vay` |
| HAT-MACCA | `mac-ca-say-nut-vo` | GIO-THINHVUONG | `gio-qua-thinh-vuong` |
| SAY-XOAI | `xoai-say-deo` | VO-GIOMAY | `gio-may-dan-tay` |
| SAY-HONG | `hong-treo-gio-da-lat` | VO-SONMAI | `hop-son-mai` |
| MUT-GUNG | `mut-gung-deo-hue` | VO-KRAFT | `hop-kraft-cung` |

## 8. Dữ liệu cho tính năng theme (ghi vào manifest, agent dùng ở giai đoạn 05–06)

- **Set quà gợi ý** (trang sản phẩm): `HQ-ANKHANG` + `TRA-SEN` + `MUT-GUNG`; `CF-ARABICA` + `HAT-MACCA` + `SAY-XOAI`;
  `TRA-SHAN` + `BANH-PIA` + `HAT-DIEU`; `GIO-SUMVAY` + `CF-ARABICA` + `HAT-MACCA`. Theme đọc tag **`set:<handle>`** trên
  sản phẩm chính: gắn cho sản phẩm đầu mỗi set một tag cho mỗi món đi kèm (vd `HQ-ANKHANG`: `set:tra-sen-tay-ho`,
  `set:mut-gung-deo-hue`).
- **Mix quà**: danh sách sản phẩm tag `mix-qua` + 3 vỏ quà; mỗi vỏ cần thêm 2 ảnh lớp (thân + vành trước PNG) — làm ở
  file `05-banner-anh-setting.md`, không làm ở đây.
- **Giá so sánh demo**: 4 sản phẩm ★; nhắc agent khi lên store thật cần merchant thay.

## 9. Tiêu chí xong

- Mỗi sản phẩm: ảnh 1 đạt cho **mọi** giá trị biến thể nhìn khác; tối thiểu hero + open + 1 cảnh `APPROVED`; mô tả, tag,
  SEO đủ; manifest có mapping `variant → ảnh`.
- Đợt P1 xong (12 sản phẩm) thì báo cáo và **dừng**, chờ user cho chạy P2.
- (Khi có store) sản phẩm ở trạng thái nháp / ẩn, đọc lại khớp manifest.
