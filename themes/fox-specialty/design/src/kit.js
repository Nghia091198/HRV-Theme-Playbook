const TONES = {
  red: ["#a84a51", "#5a1f25"], pine: ["#3d6b58", "#14291f"], tea: ["#b7bd93", "#5d6b4a"], coffee: ["#a7805f", "#4a3020"],
  wood: ["#d8b892", "#8a6142"], gold: ["#e2c48d", "#a27a3e"], cream: ["#f1e8d6", "#cdbb98"],
};
const PRODUCTS = [
  ["Trà sen Tây Hồ", "420.000₫", "", "tea"], ["Cà phê Arabica Cầu Đất", "285.000₫", "", "coffee"],
  ["Hạt điều rang muối Bình Phước", "189.000₫", "229.000₫", "wood"], ["Hộp quà An Khang", "1.290.000₫", "", "red"],
  ["Trà Shan tuyết cổ thụ", "560.000₫", "", "tea"], ["Giỏ quà Noel Pine", "1.590.000₫", "1.790.000₫", "pine"],
  ["Mắc ca sấy nứt vỏ", "245.000₫", "", "gold"], ["Mứt gừng dẻo Huế", "120.000₫", "", "cream"],
];
const ph = (label, tone, style = "", cls = "") => {
  const [a, b] = TONES[tone] || TONES.cream;
  return `<div class="ph ${cls}" style="background:radial-gradient(120% 90% at 30% 20%,${a} 0%,${b} 100%);${style}"><span class="ph__label">Ảnh: ${label}</span></div>`;
};
const thumb = (p, size) => ph(p[0], p[3], `height:${size}px;width:${size}px;flex:none;border-radius:12px`, "ph-s");
const card = (p) => `<article class="gc"><div class="gc__media">${ph(p[0], p[3], "aspect-ratio:4/5;border-radius:18px")}<span class="tag-gift">Có gói quà</span><button class="gc__quick">+ Thêm nhanh</button></div><div class="gc__row"><h3>${p[0]}</h3><button class="gc__wish">♡</button></div><p class="gc__price"><b>${p[1]}</b>${p[2] ? `<s>${p[2]}</s>` : ""}</p></article>`;
const cards = (from, count) => PRODUCTS.slice(from, from + count).map(card).join("");
const headerStrip = () => `<div class="hdr-strip"><div class="wrap"><span>Header theo mẫu A2 đã chốt</span><b>FOX SPECIALTY</b><span>⌕ ♡ ◯ Giỏ</span></div></div>`;
const ARTICLES = [
  ["Chọn quà Tết cho sếp không lo “nhạt”", "Cẩm nang", "pine"], ["5 cách pha trà sen giữ trọn hương", "Văn hoá trà", "tea"],
  ["Cà phê Cầu Đất: từ nông trại đến tách", "Nguồn gốc", "coffee"], ["Gói quà kiểu Nhật với giấy kraft", "Gói quà", "wood"],
  ["Mứt Tết Huế và chuyện nhà vườn", "Nguồn gốc", "cream"], ["Giỏ quà Noel: 3 công thức phối", "Cẩm nang", "red"],
];

document.querySelectorAll("[data-kit]").forEach((node) => {
  const [kind, ...args] = node.dataset.kit.split(":");
  const builders = {
    header: headerStrip,
    cards: () => cards(Number(args[0] || 0), Number(args[1] || 4)),
    thumb: () => thumb(PRODUCTS[Number(args[0])], Number(args[1] || 64)),
    ph: () => ph(args[0], args[1], args.slice(2).join(":")),
    article: () => {
      const a = ARTICLES[Number(args[0])];
      return `<article class="ar">${ph(a[0], a[2], `height:${args[1] || 220}px;border-radius:18px`)}<p class="eyebrow">${a[1]} · 4 phút đọc</p><h3>${a[0]}</h3></article>`;
    },
  };
  node.outerHTML = builders[kind]();
});
