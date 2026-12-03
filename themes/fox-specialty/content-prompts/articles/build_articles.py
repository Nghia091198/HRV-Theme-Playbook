import json
from pathlib import Path

OUT = Path(__file__).resolve().parent / "articles.json"


def link(handle, text):
    return f'<a href="/products/{handle}">{text}</a>'


def faq(items):
    rows = "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in items)
    return f"<h2>Câu hỏi thường gặp</h2>{rows}"


ARTICLES = [
    {
        "handle": "chon-qua-tet-cho-bo-me",
        "title": "Chọn quà Tết cho bố mẹ: tinh tế, thiết thực và đúng ý",
        "tags": "quà Tết, bố mẹ, gợi ý quà",
        "summary": "Bố mẹ thường nói “không cần quà đâu”, nhưng một hộp quà chọn đúng sở thích vẫn làm cả nhà vui suốt mấy ngày Tết. Đây là cách chọn theo thói quen, sức khoẻ và ngân sách.",
        "cover": "A family Tết table by a window in soft morning light: a deep-red satin lacquer gift box with a gold ribbon, a celadon teapot with two cups of lotus tea, a small dish of candied ginger and a branch of yellow apricot blossom in a ceramic vase.",
        "body": f"""
<p>Mỗi dịp Tết, câu hỏi khó nhất của nhiều người không phải là mua gì cho mình mà là <strong>tặng gì cho bố mẹ</strong>. Bố mẹ thường nói “không cần quà đâu”, nhưng một hộp quà chọn đúng sở thích vẫn làm cả nhà vui suốt mấy ngày Tết. Bài viết này gợi ý cách chọn theo thói quen, sức khoẻ và ngân sách, để món quà vừa đẹp mắt vừa được dùng hết chứ không nằm trong tủ.</p>
<h2>Bắt đầu từ thói quen hằng ngày của bố mẹ</h2>
<p>Món quà dễ được trân trọng nhất là món gắn với một thói quen có sẵn. Hãy nghĩ xem buổi sáng bố mẹ thường làm gì: pha ấm trà, uống ly cà phê, hay ngồi nhâm nhi vài miếng mứt khi có khách.</p>
<ul>
<li><strong>Bố mẹ thích trà:</strong> chọn trà sen Tây Hồ hoặc trà Shan tuyết cổ thụ, hương thanh, ít chát, hợp uống buổi sáng và đãi khách ngày Tết. Xem {link("tra-sen-tay-ho", "Trà sen Tây Hồ")}.</li>
<li><strong>Bố thích cà phê:</strong> một bộ cà phê phin kèm hạt Robusta rang mộc sẽ thay được thói quen ra quán mỗi sáng. Xem {link("bo-qua-ca-phe-phin", "Bộ quà cà phê phin")}.</li>
<li><strong>Mẹ hay tiếp khách:</strong> khay mứt và hạt rang là thứ được mở ra nhiều nhất trong những ngày đầu năm. Xem {link("khay-mut-banh-tet-sum-vay", "Khay mứt bánh Tết Sum Vầy")}.</li>
</ul>
<h2>Ưu tiên món tốt cho sức khoẻ</h2>
<p>Ở tuổi trung niên, nhiều người phải hạn chế đồ ngọt và đồ nhiều dầu mỡ. Thay vì bánh kẹo công nghiệp, hãy chọn hạt dinh dưỡng rang mộc, trái cây sấy dẻo ít đường và trà thảo mộc. Hạt điều rang muối Bình Phước, mắc ca sấy nứt vỏ hay hồng treo gió Đà Lạt đều là những món ít phụ gia mà bố mẹ có thể ăn dần trong cả tháng.</p>
<p>Nếu bố mẹ đang theo chế độ ăn riêng, hãy hỏi khéo trước vài ngày, chẳng hạn “dạo này bố còn uống cà phê không?”, để tránh tặng món phải cất đi.</p>
<h2>Chọn hộp quà theo ngân sách</h2>
<table>
<thead><tr><th>Ngân sách</th><th>Gợi ý</th><th>Phù hợp khi</th></tr></thead>
<tbody>
<tr><td>Dưới 700.000₫</td><td>{link("set-qua-tang-bo-me-an-vui", "Set quà tặng bố mẹ An Vui")}</td><td>Quà về quê, quà thăm hỏi gọn nhẹ</td></tr>
<tr><td>700.000₫ – 1.300.000₫</td><td>{link("hop-qua-an-khang", "Hộp quà An Khang")} 4 món</td><td>Quà chính ngày Tết, đủ trà, mứt và hạt</td></tr>
<tr><td>Trên 1.300.000₫</td><td>{link("gio-qua-sum-vay", "Giỏ quà Sum Vầy")} hoặc {link("set-qua-tang-bo-me-truong-tho", "Set Trường Thọ")}</td><td>Cả nhà cùng góp, quà mừng thọ</td></tr>
</tbody>
</table>
<h2>Đừng quên tấm thiệp viết tay</h2>
<p>Với bố mẹ, vài dòng chữ viết tay đôi khi quý hơn cả món quà. Bạn không cần viết dài. Một câu cảm ơn cụ thể, chẳng hạn “Cảm ơn mẹ đã nấu nồi canh măng năm nào cũng giống hệt ngày con còn nhỏ”, sẽ được giữ lại rất lâu. Tại FOX Specialty, mỗi hộp quà đều có thể kèm thiệp viết tay miễn phí theo lời nhắn bạn ghi khi đặt hàng.</p>
{faq([
    ("Nên tặng quà cho bố mẹ vào lúc nào?", "Phổ biến nhất là khi về nhà ngày 27–29 Tết, để bố mẹ có thời gian bày biện và mời khách. Nếu ở xa, hãy đặt giao trước 5–7 ngày."),
    ("Có nên tặng cả hộp lớn cho cả hai người?", "Nên. Một hộp quà chung nhiều món thường được dùng hết hơn hai món lẻ, và bố mẹ có thể cùng thưởng thức."),
    ("Hộp quà có để được lâu không?", "Trà, hạt và mứt trong hộp đều có hạn dùng từ 6 tháng trở lên nếu bảo quản nơi khô ráo, đậy kín sau khi mở."),
])}
<p><strong>Gợi ý:</strong> xem toàn bộ <a href="/collections/qua-tang-bo-me">quà tặng bố mẹ</a> hoặc nhắn FOX Specialty để được tư vấn theo ngân sách của bạn.</p>
""",
    },
    {
        "handle": "qua-bieu-sep-va-doi-tac",
        "title": "Quà biếu sếp và đối tác cuối năm: trang trọng mà không phô trương",
        "tags": "quà doanh nghiệp, đối tác, sếp",
        "summary": "Quà biếu cấp trên và đối tác cần đủ trang trọng để thể hiện sự trân trọng, nhưng không quá đắt để người nhận ngại. Năm nguyên tắc giúp bạn chọn đúng.",
        "cover": "An executive walnut desk in warm afternoon window light: a pine-green satin lacquer gift box with a thin gold border and gold ribbon, a capped fountain pen, a closed leather notebook and a white phalaenopsis orchid stem in a slim vase.",
        "body": f"""
<p>Quà biếu cấp trên và đối tác là loại quà khó nhất trong năm. Quà cần đủ trang trọng để thể hiện sự trân trọng, nhưng không được quá đắt khiến người nhận ngại, và càng không nên giống một món “đi cửa sau”. Dưới đây là năm nguyên tắc giúp bạn chọn quà biếu đúng mực.</p>
<h2>1. Chọn đặc sản có câu chuyện</h2>
<p>Một hộp trà Shan tuyết từ những cây chè cổ thụ trên núi cao, hay cà phê Arabica Cầu Đất rang mộc, luôn để lại ấn tượng hơn một chai rượu ngoại. Đặc sản Việt có nguồn gốc rõ ràng cho thấy bạn đã dành thời gian chọn lựa, và là chủ đề mở đầu tự nhiên khi gặp lại người nhận.</p>
<h2>2. Bao bì quyết định ấn tượng đầu tiên</h2>
<p>Với quà biếu, hộp sơn mài thủ công hoặc giỏ mây đan tay là lựa chọn an toàn: sang trọng nhưng không phô trương, lại có thể dùng lại để đựng trà hoặc giấy tờ. Tránh hộp nhựa in nhũ vàng loè loẹt, vì dễ bị xem là quà đại trà.</p>
<ul>
<li>{link("hop-qua-phuc-loc", "Hộp quà Phúc Lộc")}: sơn mài xanh thông, hợp tặng sếp nam hoặc đối tác lâu năm.</li>
<li>{link("hop-qua-tang-sep-doi-tac-thinh-dat", "Hộp quà Thịnh Đạt")}: trà, cà phê và hạt, cân bằng giữa trang trọng và thực dụng.</li>
<li>{link("hop-qua-tang-doi-tac-tri-an", "Hộp quà Tri Ân")}: dành cho khách hàng thân thiết cuối năm.</li>
</ul>
<h2>3. Giữ mức giá hợp lý</h2>
<p>Nhiều doanh nghiệp có quy định nội bộ về giá trị quà nhận được. Mức 800.000₫ – 1.500.000₫ thường đủ trang trọng mà không gây áp lực. Với đối tác nước ngoài, hãy ưu tiên món nhẹ, đóng gói kín để mang lên máy bay.</p>
<h2>4. Cá nhân hoá vừa đủ</h2>
<p>Một tấm thiệp viết tay ngắn gọn, ký tên người tặng và tên công ty, sẽ khiến món quà khác hẳn những hộp quà gửi hàng loạt. Tránh in logo quá to lên hộp; một chiếc thiệp nhỏ là đủ.</p>
<h2>5. Đặt sớm và cần hoá đơn VAT</h2>
<p>Quà doanh nghiệp thường cần xuất hoá đơn VAT và giao nhiều địa chỉ. Hãy chốt danh sách trước Tết ít nhất hai tuần để kịp in thiệp và giao đúng ngày.</p>
<table>
<thead><tr><th>Đối tượng</th><th>Gợi ý</th></tr></thead>
<tbody>
<tr><td>Sếp trực tiếp</td><td>Trà Shan tuyết cổ thụ + hạt mắc ca</td></tr>
<tr><td>Ban giám đốc đối tác</td><td>Hộp sơn mài 6 món</td></tr>
<tr><td>Khách hàng thân thiết</td><td>Giỏ mây Sum Vầy</td></tr>
</tbody>
</table>
{faq([
    ("Có nên tặng tiền mặt hay thẻ quà tặng?", "Với cấp trên và đối tác, quà hiện vật có câu chuyện thường phù hợp hơn và tránh được những hiểu lầm không đáng có."),
    ("Đặt số lượng lớn có được giảm giá?", "Có. FOX Specialty có chính sách riêng cho đơn doanh nghiệp từ 10 hộp, kèm thiệp in tên công ty và xuất hoá đơn VAT."),
    ("Có giao đến nhiều địa chỉ khác nhau không?", "Có. Bạn chỉ cần gửi danh sách người nhận, chúng tôi sẽ giao và báo lại từng đơn."),
])}
<p>Xem thêm <a href="/collections/qua-tang-sep-doi-tac">quà tặng sếp và đối tác</a> hoặc liên hệ để nhận báo giá quà doanh nghiệp.</p>
""",
    },
    {
        "handle": "cach-pha-tra-sen-tay-ho",
        "title": "Cách pha trà sen Tây Hồ tại nhà để giữ trọn hương sen",
        "tags": "trà sen, cách pha trà, cẩm nang trà",
        "summary": "Trà sen Tây Hồ quý ở hương sen thanh và hậu ngọt. Chỉ cần đúng nhiệt độ nước và lượng trà, bạn có thể pha một ấm thơm như ở các nhà trà Hà Nội.",
        "cover": "Overhead view of a dark teak tea table: an ivory paper tea tin with a thin red band, open, a small clay teapot, three celadon cups of pale gold tea, a dried lotus pod, a few pink lotus petals and a bamboo tea scoop on sand linen.",
        "body": f"""
<p>Trà sen Tây Hồ là một trong những thức quà đặc trưng nhất của Hà Nội. Lá trà được ướp với gạo sen lấy từ bông sen Bách Diệp ven hồ Tây, nên khi pha đúng cách, nước trà có màu vàng nhạt, hương sen thoang thoảng và hậu ngọt kéo dài. Pha sai một chút, hương sen sẽ bay mất và nước trà trở nên chát gắt. Dưới đây là cách pha đơn giản tại nhà.</p>
<h2>Chuẩn bị</h2>
<ul>
<li>Ấm sứ hoặc ấm đất nhỏ, dung tích khoảng 150–200 ml.</li>
<li>3–5 g trà, tương đương một thìa tre đầy.</li>
<li>Nước lọc hoặc nước khoáng ít khoáng chất.</li>
<li>Chén nhỏ, nên dùng chén men trắng hoặc men ngọc để thấy rõ màu nước.</li>
</ul>
<h2>Các bước pha</h2>
<ol>
<li><strong>Tráng ấm chén:</strong> rót nước sôi tráng qua ấm và chén để làm nóng, giúp hương trà bung đều.</li>
<li><strong>Đánh thức trà:</strong> cho trà vào ấm, rót một ít nước nóng ngập trà rồi chắt bỏ ngay sau 5 giây.</li>
<li><strong>Hãm trà:</strong> rót nước khoảng 85–90°C (nước sôi để nguội 2–3 phút) đầy ấm, đậy nắp và chờ 40–60 giây.</li>
<li><strong>Rót trà:</strong> rót lần lượt vào các chén để nước đều đậm nhạt, chắt kiệt nước trong ấm.</li>
</ol>
<p>Một ấm trà sen ngon có thể pha 3–4 nước. Mỗi nước sau, tăng thời gian hãm thêm khoảng 15–20 giây.</p>
<h2>Những lỗi thường gặp</h2>
<table>
<thead><tr><th>Lỗi</th><th>Hậu quả</th><th>Cách khắc phục</th></tr></thead>
<tbody>
<tr><td>Dùng nước sôi 100°C</td><td>Hương sen bay nhanh, trà chát</td><td>Để nước nguội bớt 2–3 phút</td></tr>
<tr><td>Hãm quá lâu</td><td>Nước đậm, đắng</td><td>Rót trà ra sau khoảng 1 phút</td></tr>
<tr><td>Bảo quản trà mở nắp</td><td>Trà hút ẩm, mất mùi sen</td><td>Đậy kín hộp, để nơi khô mát</td></tr>
</tbody>
</table>
<h2>Thưởng trà đúng điệu</h2>
<p>Người Hà Nội xưa thường uống trà sen vào sáng sớm, khi không khí còn mát. Đi kèm có thể là vài lát {link("mut-gung-deo-hue", "mứt gừng dẻo Huế")} hoặc bánh đậu xanh, vừa đủ ngọt để làm nổi hậu vị của trà. Nếu muốn tặng, một hộp {link("tra-sen-tay-ho", "trà sen Tây Hồ")} đặt trong {link("hop-son-mai", "hộp sơn mài")} là món quà Tết rất được lòng người lớn tuổi.</p>
{faq([
    ("Trà sen có uống được buổi tối không?", "Trà sen vẫn có caffeine, nên người nhạy cảm chỉ nên uống trước 16 giờ."),
    ("Mở hộp rồi bảo quản thế nào?", "Đậy kín nắp, để nơi khô ráo, tránh ánh nắng và tránh để gần đồ có mùi mạnh như cà phê hay gia vị."),
    ("Trà sen để được bao lâu?", "Hương sen ngon nhất trong 6 tháng đầu kể từ ngày ướp. Sau đó trà vẫn dùng được nhưng mùi sen nhạt dần."),
])}
""",
    },
    {
        "handle": "pha-ca-phe-phin-cau-dat",
        "title": "Pha cà phê phin Cầu Đất cho người mới: 5 bước, 1 ly ngon",
        "tags": "cà phê, cách pha, Cầu Đất",
        "summary": "Arabica Cầu Đất có vị chua nhẹ và hương trái cây, rất khác Robusta quen thuộc. Chỉ cần chỉnh lượng cà phê và nhiệt độ nước, bạn sẽ có một ly phin cân bằng.",
        "cover": "A Vietnamese aluminium phin filter dripping dark coffee into a clear glass on a pine wood counter by a window with misty pine hills of Đà Lạt, a matte pine-green coffee pouch with a thin gold stripe and a small wooden bowl of roasted beans beside it.",
        "body": f"""
<p>Nhiều người quen uống cà phê phin đậm đặc từ hạt Robusta. Khi chuyển sang Arabica Cầu Đất, họ thường bất ngờ vì vị chua nhẹ và hương trái cây. Đó không phải lỗi rang, mà là đặc trưng của hạt Arabica trồng ở độ cao trên 1.500 m. Để pha phin Arabica ngon, bạn cần điều chỉnh một chút so với cách pha Robusta.</p>
<h2>Chuẩn bị</h2>
<ul>
<li>Phin nhôm hoặc phin inox cỡ vừa.</li>
<li>18–20 g cà phê xay vừa (độ mịn như đường cát).</li>
<li>Nước nóng khoảng 92–94°C.</li>
<li>Ly thuỷ tinh để quan sát giọt cà phê.</li>
</ul>
<h2>5 bước pha</h2>
<ol>
<li><strong>Làm nóng phin và ly</strong> bằng nước sôi, đổ bỏ nước.</li>
<li><strong>Cho cà phê vào phin</strong>, lắc nhẹ cho mặt bột phẳng, đặt nắp gài lên và ấn rất nhẹ.</li>
<li><strong>Ủ cà phê:</strong> rót khoảng 20 ml nước, chờ 30–40 giây để bột nở.</li>
<li><strong>Rót nước lần hai</strong> đến gần đầy phin, đậy nắp.</li>
<li><strong>Chờ cà phê nhỏ giọt</strong> trong 4–5 phút. Giọt đều, cách nhau khoảng 1 giây là chuẩn.</li>
</ol>
<h2>Điều chỉnh theo khẩu vị</h2>
<table>
<thead><tr><th>Bạn thấy</th><th>Hãy thử</th></tr></thead>
<tbody>
<tr><td>Quá chua</td><td>Tăng nhiệt độ nước lên 95°C, xay mịn hơn một chút</td></tr>
<tr><td>Quá đắng</td><td>Giảm nhiệt độ nước, nới nắp gài</td></tr>
<tr><td>Nhạt</td><td>Tăng lên 22 g cà phê</td></tr>
<tr><td>Giọt chảy quá nhanh</td><td>Ấn nắp gài chặt hơn</td></tr>
</tbody>
</table>
<h2>Arabica hay Robusta?</h2>
<p>Nếu bạn thích ly cà phê sữa đá đậm, béo, hãy chọn {link("ca-phe-robusta-dak-lak-mat-ong", "Robusta Đắk Lắk sơ chế mật ong")}. Nếu bạn thích uống đen, cảm nhận rõ hương vị, {link("ca-phe-arabica-cau-dat", "Arabica Cầu Đất")} sẽ là lựa chọn thú vị. Không chắc người nhận thích loại nào? {link("bo-qua-ca-phe-phin", "Bộ quà cà phê phin")} có cả hai, kèm phin để pha ngay.</p>
{faq([
    ("Cà phê xay sẵn để được bao lâu?", "Ngon nhất trong 2–3 tuần sau khi mở túi. Hãy gấp kín miệng túi và để nơi khô mát."),
    ("Có nên bảo quản cà phê trong tủ lạnh?", "Không nên, vì cà phê hút ẩm và hút mùi. Nhiệt độ phòng, tránh nắng là tốt nhất."),
    ("Pha phin bằng hạt nguyên được không?", "Bạn cần xay ngay trước khi pha. Nếu không có máy xay, hãy chọn loại xay sẵn độ vừa."),
])}
""",
    },
    {
        "handle": "goi-qua-dep-voi-giay-kraft",
        "title": "Gói quà đẹp với giấy kraft và dây đỏ trong 5 bước",
        "tags": "gói quà, mẹo hay, DIY",
        "summary": "Không cần hộp đắt tiền, chỉ với giấy kraft, dây cotton đỏ và một tấm thiệp trơn, bạn đã có một gói quà mộc mạc mà tinh tế.",
        "cover": "Overhead craft table: a rectangular gift wrapped in plain kraft paper tied with red cotton string in a simple bow, a blank ivory card tucked under the string, a roll of kraft paper, a spool of red string, small brass scissors and a sprig of dried flowers on sand linen.",
        "body": f"""
<p>Một gói quà đẹp không nhất thiết phải dùng giấy bóng hay hộp đắt tiền. Phong cách mộc mạc với giấy kraft, dây cotton đỏ và tấm thiệp trơn đang được nhiều người yêu thích vì vừa tinh tế, vừa thân thiện với môi trường. Dưới đây là cách gói chỉ với 5 bước.</p>
<h2>Bạn cần chuẩn bị</h2>
<ul>
<li>Giấy kraft nâu, định lượng khoảng 80–120 gsm.</li>
<li>Dây cotton đỏ hoặc dây cói tự nhiên.</li>
<li>Băng dính hai mặt.</li>
<li>Thiệp trơn màu ngà và bút mực đen.</li>
<li>Một nhánh hoa khô hoặc lá thông nhỏ (tuỳ chọn).</li>
</ul>
<h2>5 bước gói quà</h2>
<ol>
<li><strong>Đo giấy:</strong> đặt hộp giữa tờ giấy. Chiều dài giấy bằng chu vi hộp cộng thêm 3 cm; hai đầu dư khoảng 2/3 chiều cao hộp.</li>
<li><strong>Gấp thân:</strong> gấp mép giấy vào 1 cm cho thẳng, quấn quanh hộp và cố định bằng băng dính hai mặt ở mặt đáy.</li>
<li><strong>Gấp hai đầu:</strong> ấn hai cạnh bên vào trong tạo hình tam giác, gấp cạnh dưới lên rồi cạnh trên xuống, dán cố định.</li>
<li><strong>Buộc dây:</strong> quấn dây đỏ theo hình chữ thập, thắt nút ở mặt trên, chừa hai đầu dài khoảng 15 cm để thắt nơ.</li>
<li><strong>Hoàn thiện:</strong> luồn thiệp dưới dây, cài thêm nhánh hoa khô cho có điểm nhấn.</li>
</ol>
<h2>Mẹo nhỏ để gói quà trông chuyên nghiệp</h2>
<table>
<thead><tr><th>Mẹo</th><th>Tác dụng</th></tr></thead>
<tbody>
<tr><td>Miết nếp gấp bằng thước</td><td>Cạnh hộp sắc nét, gọn gàng</td></tr>
<tr><td>Dùng băng dính hai mặt</td><td>Không lộ băng dính bên ngoài</td></tr>
<tr><td>Cắt đầu dây xéo</td><td>Dây không bị tưa sợi</td></tr>
<tr><td>Viết thiệp trước khi gói</td><td>Tránh lem mực lên giấy</td></tr>
</tbody>
</table>
<h2>Khi không có thời gian</h2>
<p>Nếu bạn cần gói nhiều phần quà, hãy chọn sẵn {link("hop-kraft-cung", "hộp kraft cứng")} đã buộc dây, chỉ cần cho quà vào và viết thiệp. Mọi đơn hàng tại FOX Specialty cũng có thể chọn kiểu gói “Giấy kraft &amp; ruy băng” ngay ở trang sản phẩm, kèm thiệp viết tay miễn phí.</p>
{faq([
    ("Giấy kraft có bị rách khi gói hộp nặng không?", "Hãy chọn giấy từ 100 gsm trở lên cho hộp nặng trên 1 kg và gia cố đáy bằng một lớp băng dính."),
    ("Nên viết gì trên thiệp?", "Một câu chúc ngắn và một chi tiết riêng về người nhận là đủ, chẳng hạn kỷ niệm chung hay lời cảm ơn cụ thể."),
    ("Có thể dùng dây ruy băng thay dây cotton?", "Được. Ruy băng satin vàng hợp với hộp đỏ, còn dây cotton đỏ hợp với giấy kraft hơn."),
])}
""",
    },
    {
        "handle": "bao-quan-hat-va-trai-cay-say",
        "title": "Bảo quản hạt dinh dưỡng và trái cây sấy sau Tết để luôn giòn ngon",
        "tags": "bảo quản, hạt dinh dưỡng, trái cây sấy",
        "summary": "Sau Tết, hạt và trái cây sấy thường bị ỉu hoặc mốc chỉ sau vài tuần. Vài nguyên tắc đơn giản sẽ giúp bạn giữ chúng ngon đến tận mùa hè.",
        "cover": "Bright morning kitchen counter with soft daylight: three clear glass jars with cork lids and red string tags holding cashews, cracked macadamias and dried mango slices, a small ceramic bowl of dried persimmon, a sand linen napkin.",
        "body": f"""
<p>Sau Tết, nhà nào cũng còn lại vài hộp hạt và trái cây sấy. Chỉ vài tuần sau, hạt điều bắt đầu ỉu, mắc ca có mùi dầu, còn xoài sấy thì cứng lại hoặc lấm tấm mốc. Thực ra chỉ cần vài nguyên tắc bảo quản đơn giản, bạn có thể giữ chúng ngon đến tận mùa hè.</p>
<h2>Kẻ thù của hạt và trái cây sấy</h2>
<ul>
<li><strong>Độ ẩm:</strong> làm hạt mất độ giòn và tạo điều kiện cho nấm mốc phát triển.</li>
<li><strong>Không khí:</strong> làm chất béo trong hạt bị oxy hoá, sinh mùi dầu khó chịu.</li>
<li><strong>Nhiệt và ánh sáng:</strong> đẩy nhanh quá trình oxy hoá và làm trái cây sấy sậm màu.</li>
</ul>
<h2>Cách bảo quản từng loại</h2>
<table>
<thead><tr><th>Loại</th><th>Cách bảo quản</th><th>Thời gian ngon nhất</th></tr></thead>
<tbody>
<tr><td>Hạt điều, mắc ca</td><td>Hũ thuỷ tinh kín, nơi khô mát; ngăn mát tủ lạnh nếu trời nồm</td><td>3–6 tháng</td></tr>
<tr><td>Xoài sấy, hồng treo gió</td><td>Túi zip hút bớt không khí, ngăn mát tủ lạnh</td><td>2–3 tháng</td></tr>
<tr><td>Mứt gừng, mứt dừa</td><td>Hộp kín, tránh nắng, không để gần bếp</td><td>2–4 tháng</td></tr>
<tr><td>Trà các loại</td><td>Hộp kín, tránh xa đồ có mùi</td><td>6–12 tháng</td></tr>
</tbody>
</table>
<h2>Ba mẹo nhỏ hữu ích</h2>
<ol>
<li><strong>Chia nhỏ:</strong> chỉ lấy ra lượng đủ ăn trong vài ngày, phần còn lại giữ kín trong hũ lớn.</li>
<li><strong>Dùng gói hút ẩm:</strong> giữ lại gói hút ẩm đi kèm sản phẩm và cho vào hũ.</li>
<li><strong>Làm giòn lại hạt bị ỉu:</strong> rang khô trên chảo lửa nhỏ 3–4 phút hoặc nướng 150°C trong 5 phút, để nguội rồi cho vào hũ.</li>
</ol>
<h2>Dấu hiệu nên bỏ đi</h2>
<p>Hãy bỏ ngay nếu hạt có mùi dầu ôi, vị đắng lạ, hoặc trái cây sấy xuất hiện đốm trắng xanh. Đừng cố cắt bỏ phần mốc, vì nấm mốc có thể đã lan vào bên trong.</p>
<p>Nếu bạn muốn quà Tết vừa ngon vừa dễ bảo quản, hãy chọn sản phẩm đóng hũ thuỷ tinh nắp kín như {link("hat-dieu-rang-muoi-binh-phuoc", "hạt điều rang muối Bình Phước")} hay {link("mac-ca-say-nut-vo", "mắc ca sấy nứt vỏ")}, hoặc {link("mix-trai-cay-say-da-lat", "mix trái cây sấy Đà Lạt")} đóng túi zip.</p>
{faq([
    ("Có nên để hạt trong ngăn đá?", "Có thể, nếu bạn muốn giữ trên 6 tháng. Khi lấy ra, để hũ về nhiệt độ phòng rồi mới mở nắp để tránh đọng hơi nước."),
    ("Trái cây sấy bị cứng có ăn được không?", "Vẫn ăn được nếu không có mùi lạ. Bạn có thể hấp cách thuỷ 1–2 phút để mềm lại."),
    ("Vì sao hạt điều rang muối bị ỉu nhanh hơn hạt mộc?", "Muối hút ẩm, nên hạt rang muối cần được đậy kín ngay sau mỗi lần dùng."),
])}
""",
    },
    {
        "handle": "lap-ngan-sach-qua-tet-doanh-nghiep",
        "title": "Lập kế hoạch quà Tết doanh nghiệp: danh sách, ngân sách và thời hạn",
        "tags": "quà doanh nghiệp, kế hoạch, quà Tết",
        "summary": "Quà Tết doanh nghiệp dễ thành việc gấp gáp nếu để sát Tết mới bắt đầu. Một kế hoạch 4 tuần giúp bạn kiểm soát ngân sách, chọn đúng quà và giao đúng hạn.",
        "cover": "A bright office meeting table with a walnut surface: a neat row of identical gift boxes — deep-red and pine-green satin lacquer boxes with gold ribbons — beside a stack of blank ivory cards, a linen notebook and a capped pen, soft daylight from tall windows.",
        "body": f"""
<p>Với bộ phận hành chính hay nhân sự, quà Tết doanh nghiệp là việc “năm nào cũng làm nhưng năm nào cũng gấp”. Danh sách người nhận thay đổi, ngân sách chưa duyệt, nhà cung cấp hết hàng vào phút chót. Một kế hoạch 4 tuần sẽ giúp mọi thứ nhẹ nhàng hơn nhiều.</p>
<h2>Tuần 1: Chốt danh sách người nhận</h2>
<p>Hãy chia người nhận thành nhóm để dễ chọn quà và phân bổ ngân sách:</p>
<ul>
<li><strong>Nhóm A:</strong> ban lãnh đạo đối tác, khách hàng chiến lược.</li>
<li><strong>Nhóm B:</strong> khách hàng thường xuyên, nhà cung cấp chính.</li>
<li><strong>Nhóm C:</strong> nhân viên nội bộ, cộng tác viên.</li>
</ul>
<h2>Tuần 2: Phân bổ ngân sách và chọn quà</h2>
<table>
<thead><tr><th>Nhóm</th><th>Mức gợi ý</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td>A</td><td>1.200.000₫ – 2.000.000₫</td><td>{link("hop-qua-phuc-loc", "Hộp quà Phúc Lộc")} 6 món, {link("gio-qua-thinh-vuong", "Giỏ quà Thịnh Vượng")}</td></tr>
<tr><td>B</td><td>700.000₫ – 1.200.000₫</td><td>{link("hop-qua-tang-doi-tac-hanh-thong", "Hộp quà Hanh Thông")}</td></tr>
<tr><td>C</td><td>300.000₫ – 600.000₫</td><td>{link("set-qua-tang-dong-nghiep-gon-gang", "Set Gọn Gàng")}, {link("set-qua-tang-dong-nghiep-ca-phe-sang", "Set Cà Phê Sáng")}</td></tr>
</tbody>
</table>
<p>Nên giữ lại khoảng 10% ngân sách dự phòng cho người nhận phát sinh vào phút chót.</p>
<h2>Tuần 3: Cá nhân hoá và xác nhận đơn</h2>
<ul>
<li>Chuẩn bị nội dung thiệp: một mẫu chung và vài mẫu riêng cho nhóm A.</li>
<li>Xác nhận thông tin xuất hoá đơn VAT: tên công ty, mã số thuế, địa chỉ.</li>
<li>Gửi danh sách địa chỉ giao kèm số điện thoại người nhận.</li>
</ul>
<h2>Tuần 4: Giao quà và theo dõi</h2>
<p>Lên lịch giao trong khoảng 10–20 tháng Chạp để tránh cao điểm sát Tết. Đề nghị nhà cung cấp báo trạng thái từng đơn để bạn chủ động gọi điện chúc Tết sau khi quà đến nơi.</p>
<h2>Vì sao nên chọn đặc sản Việt?</h2>
<p>Trà, cà phê, hạt và mứt truyền thống vừa hợp khẩu vị đa số người nhận, vừa thể hiện sự chỉn chu khi có nguồn gốc rõ ràng. Hộp sơn mài và giỏ mây đan tay còn là đồ dùng lâu dài, giúp thương hiệu của bạn hiện diện trong nhà người nhận cả năm.</p>
{faq([
    ("FOX Specialty có xuất hoá đơn VAT không?", "Có. Bạn chỉ cần gửi thông tin công ty khi đặt hàng."),
    ("Có thể in tên công ty lên thiệp không?", "Có. Với đơn từ 10 hộp, chúng tôi in thiệp theo mẫu của bạn hoặc viết tay theo danh sách."),
    ("Thời gian chuẩn bị đơn số lượng lớn là bao lâu?", "Thường 3–5 ngày làm việc cho đơn dưới 100 hộp. Đơn lớn hơn vui lòng liên hệ sớm để giữ hàng."),
])}
<p>Xem <a href="/collections/qua-tang-sep-doi-tac">bộ sưu tập quà doanh nghiệp</a> hoặc gửi danh sách để nhận báo giá trong ngày.</p>
""",
    },
    {
        "handle": "y-nghia-khay-mut-tet",
        "title": "Ý nghĩa khay mứt Tết và cách bày khay mứt đẹp mắt",
        "tags": "mứt Tết, phong tục, bày biện",
        "summary": "Khay mứt là gương mặt của phòng khách ngày Tết. Mỗi loại mứt mang một lời chúc riêng, và cách bày khay cũng có những nguyên tắc nhỏ.",
        "cover": "A low red lacquer octagonal Tết candy tray on a family teak table, its compartments filled with candied ginger, coconut ribbons, roasted cashews and dried persimmon, a celadon tea cup beside it and a branch of pink peach blossom behind, warm morning light.",
        "body": f"""
<p>Ngày Tết, khách vào nhà việc đầu tiên là được mời chén trà và vài miếng mứt. Vì vậy khay mứt được xem là “gương mặt” của phòng khách, thể hiện sự chu đáo của gia chủ. Mỗi loại mứt trong khay cũng mang một lời chúc riêng cho năm mới.</p>
<h2>Ý nghĩa các loại mứt quen thuộc</h2>
<table>
<thead><tr><th>Món</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td>Mứt gừng</td><td>Vị cay ấm, chúc gia đình đầm ấm, gắn bó</td></tr>
<tr><td>Mứt dừa</td><td>Màu trắng tinh khôi, chúc năm mới vừa đủ, sung túc</td></tr>
<tr><td>Hạt dưa, hạt điều</td><td>Nhiều hạt tượng trưng cho con cháu đông đúc</td></tr>
<tr><td>Kẹo lạc, kẹo cu đơ</td><td>Ngọt ngào, gắn kết như những thanh kẹo dính chặt</td></tr>
<tr><td>Hồng treo gió</td><td>Màu cam đỏ may mắn, chúc mọi việc hanh thông</td></tr>
</tbody>
</table>
<h2>Nguyên tắc bày khay mứt</h2>
<ol>
<li><strong>Số ngăn:</strong> khay truyền thống thường có 6 hoặc 8 ngăn, tượng trưng cho lộc và phát.</li>
<li><strong>Phối màu:</strong> xen kẽ màu sáng và màu đậm, ví dụ mứt dừa trắng cạnh hồng sấy cam, mứt gừng vàng cạnh hạt điều nâu.</li>
<li><strong>Ngăn giữa:</strong> dành cho món đẹp nhất hoặc hạt dưa đỏ, tạo điểm nhấn.</li>
<li><strong>Vừa đủ:</strong> mỗi ngăn đầy khoảng 3/4 để khay trông đầy đặn mà không bị tràn.</li>
</ol>
<h2>Khay mứt hiện đại: ít ngọt hơn, nhiều hạt hơn</h2>
<p>Những năm gần đây, nhiều gia đình giảm bớt mứt nhiều đường, thay bằng hạt rang mộc và trái cây sấy dẻo. Khay mứt vì thế vừa đẹp mắt vừa hợp với người lớn tuổi và người đang ăn kiêng. Gợi ý: {link("mut-gung-deo-hue", "mứt gừng dẻo Huế")}, {link("mut-dua-non-ben-tre", "mứt dừa non Bến Tre")}, {link("hong-treo-gio-da-lat", "hồng treo gió Đà Lạt")}, {link("keo-cu-do-ha-tinh", "kẹo cu đơ Hà Tĩnh")} và {link("hat-dieu-rang-muoi-binh-phuoc", "hạt điều rang muối")}.</p>
<h2>Giữ khay mứt luôn tươi ngon</h2>
<p>Chỉ bày lượng vừa đủ dùng trong ngày, phần còn lại giữ trong hộp kín. Cuối ngày, đổ phần mứt thừa vào hũ riêng thay vì để qua đêm trên khay. Đậy nắp khay khi không có khách để mứt không hút ẩm.</p>
{faq([
    ("Khay mứt nên bày từ ngày nào?", "Thường từ chiều 30 Tết, sau khi dọn dẹp xong nhà cửa và bày mâm ngũ quả."),
    ("Nên chọn khay gỗ hay khay sơn mài?", "Khay sơn mài đỏ là lựa chọn truyền thống, sang trọng; khay gỗ tự nhiên hợp với không gian hiện đại."),
    ("Không có thời gian chọn từng món thì sao?", f"Bạn có thể chọn sẵn {link('khay-mut-banh-tet-sum-vay', 'Khay mứt bánh Tết Sum Vầy')} đã phối đủ món."),
])}
""",
    },
]


def main():
    data = []
    for article in ARTICLES:
        body = "\n".join(line.strip() for line in article["body"].strip().splitlines() if line.strip())
        data.append({**article, "body": body, "author": "FOX Specialty"})
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(len(data), [len(item["body"]) for item in data])


if __name__ == "__main__":
    main()
