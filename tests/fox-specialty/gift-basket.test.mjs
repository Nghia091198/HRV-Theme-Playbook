import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ASSETS = new URL("../../themes/fox-specialty/theme/assets/", import.meta.url);
const CART_SOURCE = readFileSync(new URL("cart.js", ASSETS), "utf8");
const SOURCE = readFileSync(new URL("gift-basket.js", ASSETS), "utf8");

const TEA = 101;
const TEA_BIG = 102;
const CASHEW = 201;
const MACADAMIA = 301;
const BASKET_SHELL = 401;
const SOLD_OUT = 501;

const CATALOG = new Map([
  [TEA, { title: "Trà sen Tây Hồ", variant_title: "Lon 50g" }],
  [TEA_BIG, { title: "Trà sen Tây Hồ", variant_title: "Lon 100g" }],
  [CASHEW, { title: "Hạt điều rang muối Bình Phước", variant_title: "Hũ 250g" }],
  [MACADAMIA, { title: "Hạt mắc ca sấy nứt vỏ", variant_title: "Hũ 250g" }],
  [BASKET_SHELL, { title: "Giỏ mây đan tay", variant_title: "Vừa" }],
  [SOLD_OUT, { title: "Mứt gừng dẻo Huế", variant_title: "Hộp 250g", available: false }],
]);

class HaravanError extends Error {}

function createHaravanCart() {
  const state = { items: [], attributes: {}, requests: 0 };

  function add(body) {
    const id = Number(body.id);
    const quantity = Number(body.quantity);
    const product = CATALOG.get(id);
    if (!product || product.available === false) throw new HaravanError("Sản phẩm không còn hàng");
    const line = state.items.find((item) => item.variant_id === id);
    if (line) line.quantity += quantity;
    else if (quantity > 0) state.items.push({ variant_id: id, quantity, properties: {}, title: product.title, variant_title: product.variant_title });
  }

  function change(body) {
    const index = body.id !== undefined
      ? state.items.findIndex((item) => item.variant_id === Number(body.id))
      : Number(body.line) - 1;
    if (!state.items[index]) throw new HaravanError("Dòng không tồn tại");
    if (Number(body.quantity) <= 0) state.items.splice(index, 1);
    else state.items[index].quantity = Number(body.quantity);
  }

  function update(body) {
    if (Object.keys(body).some((key) => key.startsWith("attributes["))) state.attributes = {};
    Object.entries(body).forEach(([key, value]) => {
      const match = /^attributes\[(.*)\]$/.exec(key);
      if (match) state.attributes[match[1]] = String(value).slice(0, 500);
    });
  }

  const snapshot = () => JSON.parse(JSON.stringify({ items: state.items, attributes: state.attributes }));

  const http = {
    json: async (url, { body }) => {
      state.requests += 1;
      if (url === "/cart/add.js") return add(body);
      if (url === "/cart/change.js") return change(body);
      if (url === "/cart/update.js") {
        update(body);
        return snapshot();
      }
      throw new Error(`route không mong đợi: ${url}`);
    },
  };

  return {
    state,
    snapshot,
    http,
    fetch: async (url) => {
      state.requests += 1;
      if (url !== "/cart.js") throw new Error(`fetch không mong đợi: ${url}`);
      return { ok: true, json: async () => snapshot() };
    },
  };
}

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    clear: () => data.clear(),
  };
}

function setup() {
  const cart = createHaravanCart();
  const localStorage = createStorage();
  cart.storage = localStorage;
  let refreshes = 0;
  const http = {
    json: (url, options) => cart.http.json(url, options),
    html: async () => {
      refreshes += 1;
      return { querySelector: () => null };
    },
  };
  const window = { FOX: { http }, addEventListener: () => {}, localStorage };
  const document = {
    readyState: "loading",
    body: null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    dispatchEvent: () => {},
  };
  const context = vm.createContext({ window, document, fetch: cart.fetch, console, setTimeout, CustomEvent: class {} });
  vm.runInContext(CART_SOURCE, context);
  vm.runInContext(SOURCE, context);
  return { basket: window.FOX.giftBasket, foxCart: window.FOX.cart, cart, refreshes: () => refreshes };
}

const quantityOf = (cart, id) => cart.snapshot().items.find((item) => item.variant_id === id)?.quantity ?? 0;
const attr = (cart, key) => cart.snapshot().attributes[key] ?? "";
const savedOf = (cart, name) => JSON.parse(cart.storage.getItem("fox-gift-baskets") || "{}")[name];
const dataOf = (cart, name) => savedOf(cart, name)?.items ?? "";
const cardOf = (cart, name) => savedOf(cart, name)?.card ?? "";
const shellOf = (cart, name) => savedOf(cart, name)?.shell ?? "";
const internalKeys = (cart) => Object.keys(cart.snapshot().attributes).filter((key) => /^_gb[cs]? /.test(key));
const lineCount = (cart) => cart.snapshot().items.length;

async function twoBaskets() {
  const ctx = setup();
  await ctx.basket.create({ name: "Quà bố mẹ", card: "Chúc bố mẹ an khang", items: [
    { variantId: TEA, quantity: 2 }, { variantId: CASHEW, quantity: 1 }, { variantId: MACADAMIA, quantity: 1 },
  ] });
  await ctx.basket.create({ name: "Quà sếp", items: [
    { variantId: TEA, quantity: 1 }, { variantId: CASHEW, quantity: 1 },
  ] });
  return ctx;
}

test("không thêm dòng hàng nào ngoài sản phẩm thật (an toàn cho hoá đơn)", async () => {
  const { cart } = await twoBaskets();
  assert.deepEqual(cart.snapshot().items.map((item) => item.variant_id).sort(), [TEA, CASHEW, MACADAMIA].sort());
  assert.ok(cart.snapshot().items.every((item) => Object.keys(item.properties).length === 0));
});

test("hai giỏ trùng món: dòng hàng cộng dồn, mỗi giỏ có thông tin riêng", async () => {
  const { cart } = await twoBaskets();
  assert.equal(quantityOf(cart, TEA), 3);
  assert.equal(quantityOf(cart, CASHEW), 2);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "101:2,201:1,301:1");
  assert.equal(dataOf(cart, "Quà sếp"), "101:1,201:1");
  assert.equal(attr(cart, "Giỏ quà - Quà bố mẹ"),
    "Trà sen Tây Hồ - Lon 50g ×2, Hạt điều rang muối Bình Phước - Hũ 250g ×1, Hạt mắc ca sấy nứt vỏ - Hũ 250g ×1 · Thiệp: “Chúc bố mẹ an khang”");
  assert.equal(cardOf(cart, "Quà bố mẹ"), "Chúc bố mẹ an khang");
  assert.equal(attr(cart, "Giỏ quà - Quà sếp"), "Trà sen Tây Hồ - Lon 50g ×1, Hạt điều rang muối Bình Phước - Hũ 250g ×1");
});

test("trùng tên giỏ: từ chối, không thêm hàng", async () => {
  const ctx = await twoBaskets();
  const before = ctx.cart.snapshot();
  await assert.rejects(ctx.basket.create({ name: "  Quà  sếp ", items: [{ variantId: TEA, quantity: 1 }] }), /đã có/);
  assert.deepEqual(ctx.cart.snapshot(), before);
});

test("sửa số lượng một món chỉ đổi giỏ đó", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem("Quà sếp", TEA, 3);
  assert.equal(quantityOf(cart, TEA), 5);
  assert.equal(dataOf(cart, "Quà sếp"), "101:3,201:1");
  assert.equal(dataOf(cart, "Quà bố mẹ"), "101:2,201:1,301:1");
  await basket.setItem("Quà bố mẹ", TEA, 1);
  assert.equal(quantityOf(cart, TEA), 4);
  assert.equal(dataOf(cart, "Quà sếp"), "101:3,201:1");
});

test("đưa một món về 0: bỏ khỏi giỏ, chỉ trừ phần của giỏ đó", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem("Quà bố mẹ", CASHEW, 0);
  assert.equal(quantityOf(cart, CASHEW), 1);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "101:2,301:1");
  await basket.setItem("Quà bố mẹ", MACADAMIA, 0);
  assert.equal(quantityOf(cart, MACADAMIA), 0);
});

test("bỏ hết món: thông tin giỏ bị xoá trắng", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem("Quà sếp", TEA, 0);
  await basket.setItem("Quà sếp", CASHEW, 0);
  assert.equal(dataOf(cart, "Quà sếp"), "");
  assert.equal(attr(cart, "Giỏ quà - Quà sếp"), "");
  assert.deepEqual([...await basket.names()], ["Quà bố mẹ"]);
});

test("xoá giỏ chỉ trừ đúng phần của giỏ, món lẻ trùng vẫn còn", async () => {
  const { basket, cart } = await twoBaskets();
  await cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 1 } });
  await basket.remove("Quà bố mẹ");
  assert.equal(quantityOf(cart, TEA), 2);
  assert.equal(quantityOf(cart, CASHEW), 1);
  assert.equal(quantityOf(cart, MACADAMIA), 0);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "");
  assert.equal(dataOf(cart, "Quà sếp"), "101:1,201:1");
});

test("đổi phân loại giữ vị trí món và chỉ trừ phần của giỏ", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.swapItem("Quà bố mẹ", TEA, TEA_BIG);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "102:2,201:1,301:1");
  assert.equal(quantityOf(cart, TEA), 1);
  assert.equal(quantityOf(cart, TEA_BIG), 2);
  assert.match(attr(cart, "Giỏ quà - Quà bố mẹ"), /^Trà sen Tây Hồ - Lon 100g ×2/);
  assert.equal(dataOf(cart, "Quà sếp"), "101:1,201:1");
});

test("đổi phân loại sang món đã có trong cùng giỏ thì gộp", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.swapItem("Quà bố mẹ", CASHEW, MACADAMIA);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "101:2,301:2");
  assert.equal(quantityOf(cart, CASHEW), 1);
});

test("sửa lời nhắn: đổi thiệp, giữ món", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setCard("Quà sếp", "  Cảm ơn sếp  ");
  assert.equal(cardOf(cart, "Quà sếp"), "Cảm ơn sếp");
  assert.match(attr(cart, "Giỏ quà - Quà sếp"), /Thiệp: “Cảm ơn sếp”$/);
  assert.equal(dataOf(cart, "Quà sếp"), "101:1,201:1");
  await basket.setCard("Quà sếp", "");
  assert.doesNotMatch(attr(cart, "Giỏ quà - Quà sếp"), /Thiệp/);
});

test("vỏ miễn phí: ghi tên vỏ vào giỏ quà, không thêm dòng hàng cho vỏ, giữ khi sửa món, xoá khi bỏ giỏ", async () => {
  const ctx = setup();
  await ctx.basket.create({ name: "Quà bạn", items: [{ variantId: TEA, quantity: 1 }, { variantId: CASHEW, quantity: 2 }], shell: "Giỏ mây (miễn phí)" });
  assert.equal(shellOf(ctx.cart, "Quà bạn"), "Giỏ mây (miễn phí)");
  assert.match(attr(ctx.cart, "Giỏ quà - Quà bạn"), /^Vỏ: Giỏ mây \(miễn phí\) · /);
  assert.equal(ctx.cart.state.items.length, 2);
  await ctx.basket.setItem("Quà bạn", TEA, 3);
  assert.equal(shellOf(ctx.cart, "Quà bạn"), "Giỏ mây (miễn phí)");
  await ctx.basket.remove("Quà bạn");
  assert.equal(shellOf(ctx.cart, "Quà bạn"), "");
});

test("giỏ không chọn vỏ: không ghi thông tin vỏ", async () => {
  const { cart } = await twoBaskets();
  assert.equal(shellOf(cart, "Quà sếp"), "");
  assert.doesNotMatch(attr(cart, "Giỏ quà - Quà sếp"), /Vỏ:/);
});

test("món hết hàng khi tạo giỏ: hoàn lại các món đã thêm, không lưu giỏ", async () => {
  const ctx = setup();
  await ctx.cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 1 } });
  await assert.rejects(ctx.basket.create({ name: "Lỗi", items: [
    { variantId: TEA, quantity: 2 }, { variantId: CASHEW, quantity: 1 }, { variantId: SOLD_OUT, quantity: 1 },
  ] }), /không còn hàng/);
  assert.equal(quantityOf(ctx.cart, TEA), 1);
  assert.equal(quantityOf(ctx.cart, CASHEW), 0);
  assert.equal(dataOf(ctx.cart, "Lỗi"), "");
});

test("tăng món hết hàng trong giỏ: báo lỗi, giỏ giữ nguyên", async () => {
  const ctx = await twoBaskets();
  CATALOG.get(CASHEW).available = false;
  try {
    await assert.rejects(ctx.basket.setItem("Quà sếp", CASHEW, 2), /không còn hàng/);
    assert.equal(dataOf(ctx.cart, "Quà sếp"), "101:1,201:1");
    assert.equal(quantityOf(ctx.cart, CASHEW), 2);
  } finally {
    CATALOG.get(CASHEW).available = true;
  }
});

test("lưu thông tin thất bại: báo lỗi thay vì báo thành công", async () => {
  const ctx = await twoBaskets();
  const real = ctx.cart.http.json;
  ctx.cart.http.json = async (url, options) => (url === "/cart/update.js" ? undefined : real(url, options));
  await assert.rejects(ctx.basket.setCard("Quà sếp", "mới"), /Không lưu được/);
});

test("khớp lại khi hàng bị bớt ngoài theme: giỏ trước được ưu tiên giữ đủ", async () => {
  const { basket, cart } = await twoBaskets();
  cart.state.items.find((item) => item.variant_id === TEA).quantity = 2;
  cart.state.items.splice(cart.state.items.findIndex((item) => item.variant_id === MACADAMIA), 1);
  assert.equal(await basket.reconcile(), 2);
  assert.equal(dataOf(cart, "Quà bố mẹ"), "101:2,201:1");
  assert.equal(dataOf(cart, "Quà sếp"), "201:1");
  assert.equal(await basket.reconcile(), 0);
});

test("giới hạn: tên ≤ 30, thiệp ≤ 200, dòng mô tả ≤ 500 ký tự, tên có [ ] được làm sạch", async () => {
  for (let i = 0; i < 6; i += 1) {
    CATALOG.set(800 + i, { title: `Hộp quà sơn mài cao cấp phiên bản giới hạn số ${i} dành cho doanh nghiệp`, variant_title: "Loại đặc biệt nhất" });
  }
  const ctx = setup();
  const name = await ctx.basket.create({ name: `[VIP] ${"N".repeat(60)}`, card: "C".repeat(300), items: Array.from({ length: 6 }, (_, i) => ({ variantId: 800 + i, quantity: 1 })) });
  assert.ok(name.length <= 30);
  assert.doesNotMatch(name, /[[\]]/);
  assert.ok(cardOf(ctx.cart, name).length <= 200);
  assert.ok(attr(ctx.cart, `Giỏ quà - ${name}`).length <= 500);
  assert.equal(dataOf(ctx.cart, name), "800:1,801:1,802:1,803:1,804:1,805:1");
});

test("vỏ quà là một món của giỏ", async () => {
  const ctx = setup();
  await ctx.basket.create({ name: "A", items: [{ variantId: BASKET_SHELL, quantity: 1 }, { variantId: TEA, quantity: 1 }] });
  await ctx.basket.create({ name: "B", items: [{ variantId: BASKET_SHELL, quantity: 1 }, { variantId: TEA, quantity: 1 }] });
  assert.equal(quantityOf(ctx.cart, BASKET_SHELL), 2);
  await ctx.basket.remove("B");
  assert.equal(quantityOf(ctx.cart, BASKET_SHELL), 1);
  assert.equal(lineCount(ctx.cart), 2);
});

test("mọi thao tác đều làm mới giỏ hàng, kể cả khi lỗi", async () => {
  const ctx = await twoBaskets();
  const before = ctx.refreshes();
  await ctx.basket.setItem("Quà bố mẹ", TEA, 3);
  await assert.rejects(ctx.basket.setItem("Không có", TEA, 1), /Không tìm thấy/);
  assert.equal(ctx.refreshes(), before + 2);
});

test("Haravan thay toàn bộ attributes: giỏ quà không xoá giờ giao, hoá đơn và ngược lại", async () => {
  const ctx = setup();
  await ctx.foxCart.setAttributes({ "Delivery Time": "05/12 08:00-10:00", invoice: "yes", bill_order_company: "Fox" });
  await ctx.basket.create({ name: "A", items: [{ variantId: TEA, quantity: 1 }] });
  await ctx.basket.create({ name: "B", items: [{ variantId: TEA, quantity: 1 }] });
  await ctx.foxCart.setAttributes({ "Delivery Time": "06/12 14:00-16:00" });
  await ctx.basket.setCard("A", "Thiệp A");
  const attributes = ctx.cart.snapshot().attributes;
  assert.equal(attributes["Delivery Time"], "06/12 14:00-16:00");
  assert.equal(attributes.invoice, "yes");
  assert.equal(attributes.bill_order_company, "Fox");
  assert.equal(dataOf(ctx.cart, "A"), "101:1");
  assert.equal(dataOf(ctx.cart, "B"), "101:1");
  assert.equal(cardOf(ctx.cart, "A"), "Thiệp A");
  assert.match(attributes["Giỏ quà - A"], /Thiệp: “Thiệp A”$/);
  assert.ok(attributes["Giỏ quà - B"]);
});

test("ghi attributes cùng lúc (giờ giao + thiệp) không mất cái nào", async () => {
  const ctx = await twoBaskets();
  await Promise.all([
    ctx.foxCart.setAttributes({ "Delivery Time": "asap" }),
    ctx.basket.setCard("Quà sếp", "Cảm ơn sếp"),
    ctx.foxCart.setAttributes({ invoice: "no" }),
  ]);
  const attributes = ctx.cart.snapshot().attributes;
  assert.equal(attributes["Delivery Time"], "asap");
  assert.equal(attributes.invoice, "no");
  assert.match(attributes["Giỏ quà - Quà sếp"], /Thiệp: “Cảm ơn sếp”$/);
  assert.equal(dataOf(ctx.cart, "Quà bố mẹ"), "101:2,201:1,301:1");
});

test("xoá giỏ không để lại mục trống trong thông tin đơn hàng", async () => {
  const ctx = await twoBaskets();
  await ctx.basket.remove("Quà sếp");
  assert.deepEqual(Object.keys(ctx.cart.snapshot().attributes).filter((key) => key.includes("Quà sếp")), []);
});

test("sửa một món chỉ tốn tối đa 5 request tới Haravan (không tính làm mới giao diện)", async () => {
  const ctx = await twoBaskets();
  ctx.cart.state.requests = 0;
  await ctx.basket.setItem("Quà sếp", TEA, 2);
  assert.ok(ctx.cart.state.requests <= 5, `thực tế ${ctx.cart.state.requests}`);
});

test("thông tin đơn hàng (checkout) chỉ có dòng Giỏ quà, không có _gb / _gbc / _gbs", async () => {
  const ctx = setup();
  await ctx.basket.create({ name: "Quà bạn", card: "Vui nhé", shell: "Giỏ mây", items: [{ variantId: TEA, quantity: 1 }] });
  await ctx.basket.setItem("Quà bạn", CASHEW, 1);
  assert.deepEqual(internalKeys(ctx.cart), []);
  assert.deepEqual(Object.keys(ctx.cart.snapshot().attributes), ["Giỏ quà - Quà bạn"]);
});

test("trình duyệt mất dữ liệu giỏ: dòng Giỏ quà trong đơn được giữ, không bị khớp lại hay xoá", async () => {
  const ctx = await twoBaskets();
  ctx.cart.storage.clear();
  const before = ctx.cart.snapshot();
  assert.equal(await ctx.basket.reconcile(), 0);
  assert.deepEqual(ctx.cart.snapshot().attributes, before.attributes);
  await assert.rejects(ctx.basket.create({ name: "Quà sếp", items: [{ variantId: TEA, quantity: 1 }] }), /đã có/);
});

test("giỏ tạo từ bản cũ (còn _gb trong đơn): chuyển mã món sang trình duyệt, xoá _gb khỏi đơn, giữ dòng Giỏ quà", async () => {
  const ctx = setup();
  await ctx.cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 2 } });
  await ctx.foxCart.setAttributes({ "Giỏ quà - Cũ": "Trà sen Tây Hồ - Lon 50g ×2 · Thiệp: “Xin chào”", "_gb Cũ": "101:2", "_gbc Cũ": "Xin chào", "_gbs Cũ": "Giỏ mây" });
  assert.equal(await ctx.basket.reconcile(), 1);
  assert.deepEqual(internalKeys(ctx.cart), []);
  assert.equal(dataOf(ctx.cart, "Cũ"), "101:2");
  assert.equal(cardOf(ctx.cart, "Cũ"), "Xin chào");
  assert.match(attr(ctx.cart, "Giỏ quà - Cũ"), /^Vỏ: Giỏ mây · Trà sen Tây Hồ - Lon 50g ×2 · Thiệp: “Xin chào”$/);
  assert.equal(await ctx.basket.reconcile(), 0);
});
