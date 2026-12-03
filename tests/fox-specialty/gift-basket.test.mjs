import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(new URL("../../themes/fox-specialty/theme/assets/gift-basket.js", import.meta.url), "utf8");

const SLOTS = [9001, 9002, 9003];
const VIRTUAL_PRODUCT = 7000;
const TEA = 101;
const TEA_BIG = 102;
const CASHEW = 201;
const MACADAMIA = 301;
const BASKET_SHELL = 401;
const SOLD_OUT = 501;

const CATALOG = new Map([
  [TEA, { title: "Trà sen Tây Hồ", variant_title: "Lon 50g", price: 23000000 }],
  [TEA_BIG, { title: "Trà sen Tây Hồ", variant_title: "Lon 100g", price: 42000000 }],
  [CASHEW, { title: "Hạt điều rang muối Bình Phước", variant_title: "Hũ 250g", price: 18900000 }],
  [MACADAMIA, { title: "Hạt mắc ca sấy nứt vỏ", variant_title: "Hũ 250g", price: 24500000 }],
  [BASKET_SHELL, { title: "Giỏ mây đan tay", variant_title: "Vừa", price: 15000000 }],
  [SOLD_OUT, { title: "Mứt gừng dẻo Huế", variant_title: "Hộp 250g", price: 12000000, available: false }],
  ...SLOTS.map((id, index) => [id, { title: "Sản phẩm ảo (không xóa)", variant_title: `Giỏ ${index + 1}`, price: 0 }]),
]);

class HaravanError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function createHaravanCart({ failAddFor = new Set(), slots = SLOTS, unavailableSlots = new Set() } = {}) {
  const state = { items: [], requests: 0 };

  function readProperties(body) {
    const properties = {};
    Object.entries(body).forEach(([key, value]) => {
      const match = /^properties\[(.*)\]$/.exec(key);
      if (match) properties[match[1]] = String(value);
    });
    return properties;
  }

  function add(body) {
    const id = Number(body.id);
    const quantity = Number(body.quantity);
    const product = CATALOG.get(id);
    if (!product || product.available === false || failAddFor.has(id)) throw new HaravanError(422, "Sản phẩm không còn hàng");
    let properties = readProperties(body);
    const entries = Object.entries(properties);
    if (entries.some(([key, value]) => key.length > 200 || value.length > 500)) throw new HaravanError(500, "Internal Server Error");
    if (entries.length > 9) properties = {};
    const line = state.items.find((item) => item.variant_id === id);
    if (line) {
      line.quantity += quantity;
      line.properties = properties;
      return line;
    }
    if (quantity <= 0) return null;
    const created = { variant_id: id, quantity, properties, ...product };
    state.items.push(created);
    return created;
  }

  function change(body) {
    const index = Number(body.line) - 1;
    const line = state.items[index];
    if (!line) throw new HaravanError(422, "Dòng không tồn tại");
    const quantity = Number(body.quantity);
    if (quantity <= 0) state.items.splice(index, 1);
    else line.quantity = quantity;
  }

  const snapshot = () => JSON.parse(JSON.stringify({
    items: state.items.map(({ available, ...item }) => item),
    item_count: state.items.reduce((sum, item) => sum + item.quantity, 0),
  }));

  return {
    state,
    snapshot,
    fetch: async (url) => {
      state.requests += 1;
      if (url === "/cart.js") return { ok: true, json: async () => snapshot() };
      if (url.startsWith("/search.js?")) {
        const query = decodeURIComponent(new URL(url, "https://shop.test").searchParams.get("q"));
        const id = Number(/id:product in (\d+)/.exec(query)?.[1]);
        const products = id === VIRTUAL_PRODUCT
          ? [{ id, variants: slots.map((slot) => ({ id: slot, available: !unavailableSlots.has(slot) })) }]
          : [];
        return { ok: true, json: async () => ({ products, total: products.length }) };
      }
      throw new Error(`fetch không mong đợi: ${url}`);
    },
    http: {
      json: async (url, { body }) => {
        state.requests += 1;
        if (url === "/cart/add.js") return add(body);
        if (url === "/cart/change.js") {
          change(body);
          return snapshot();
        }
        throw new Error(`route không mong đợi: ${url}`);
      },
    },
  };
}

function setup(options) {
  const cart = createHaravanCart(options);
  let refreshes = 0;
  const window = {
    FOX: { http: cart.http, cart: { refresh: async () => { refreshes += 1; } } },
  };
  vm.runInNewContext(SOURCE, { window, fetch: cart.fetch, console, encodeURIComponent });
  return { basket: window.FOX.giftBasket, cart, refreshes: () => refreshes };
}

const lineOf = (cart, id) => cart.snapshot().items.find((item) => item.variant_id === id);
const quantityOf = (cart, id) => lineOf(cart, id)?.quantity ?? 0;
const anchorOf = (cart, slot) => lineOf(cart, slot)?.properties ?? null;

async function twoBaskets() {
  const ctx = setup();
  await ctx.basket.create({ name: "Quà bố mẹ", card: "Chúc bố mẹ an khang", productId: VIRTUAL_PRODUCT, items: [
    { variantId: TEA, quantity: 2 }, { variantId: CASHEW, quantity: 1 }, { variantId: MACADAMIA, quantity: 1 },
  ] });
  await ctx.basket.create({ name: "Quà sếp", productId: VIRTUAL_PRODUCT, items: [
    { variantId: TEA, quantity: 1 }, { variantId: CASHEW, quantity: 1 },
  ] });
  return ctx;
}

test("hai giỏ trùng món: dòng hàng cộng dồn, mỗi giỏ một phiếu riêng không bị đè", async () => {
  const { cart } = await twoBaskets();
  assert.equal(quantityOf(cart, TEA), 3);
  assert.equal(quantityOf(cart, CASHEW), 2);
  assert.equal(quantityOf(cart, MACADAMIA), 1);
  assert.deepEqual(anchorOf(cart, 9001), {
    "Tên giỏ": "Quà bố mẹ",
    "Gồm": "Trà sen Tây Hồ - Lon 50g ×2, Hạt điều rang muối Bình Phước - Hũ 250g ×1, Hạt mắc ca sấy nứt vỏ - Hũ 250g ×1",
    "_items": "101:2,201:1,301:1",
    "Thiệp": "Chúc bố mẹ an khang",
  });
  assert.equal(anchorOf(cart, 9002)["Tên giỏ"], "Quà sếp");
  assert.equal(anchorOf(cart, 9002)["_items"], "101:1,201:1");
  assert.equal(lineOf(cart, 9001).quantity, 1);
  assert.equal(lineOf(cart, 9002).quantity, 1);
});

test("sửa số lượng một món chỉ đổi giỏ đó, giỏ kia giữ nguyên", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem(9002, TEA, 3);
  assert.equal(quantityOf(cart, TEA), 5);
  assert.equal(anchorOf(cart, 9002)["_items"], "101:3,201:1");
  assert.equal(anchorOf(cart, 9001)["_items"], "101:2,201:1,301:1");
  await basket.setItem(9001, TEA, 1);
  assert.equal(quantityOf(cart, TEA), 4);
  assert.equal(anchorOf(cart, 9001)["_items"], "101:1,201:1,301:1");
  assert.equal(anchorOf(cart, 9002)["_items"], "101:3,201:1");
});

test("đưa một món về 0: bỏ khỏi giỏ, dòng hàng chỉ trừ phần của giỏ đó", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem(9001, CASHEW, 0);
  assert.equal(quantityOf(cart, CASHEW), 1);
  assert.equal(anchorOf(cart, 9001)["_items"], "101:2,301:1");
  await basket.setItem(9001, MACADAMIA, 0);
  assert.equal(lineOf(cart, MACADAMIA), undefined);
});

test("bỏ hết món trong giỏ thì phiếu giỏ cũng mất", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setItem(9002, TEA, 0);
  await basket.setItem(9002, CASHEW, 0);
  assert.equal(lineOf(cart, 9002), undefined);
  assert.equal(anchorOf(cart, 9001)["_items"], "101:2,201:1,301:1");
});

test("xoá giỏ chỉ trừ đúng phần của giỏ, món lẻ trùng vẫn còn", async () => {
  const { basket, cart } = await twoBaskets();
  cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 1 } });
  assert.equal(quantityOf(cart, TEA), 4);
  await basket.remove(9001);
  assert.equal(lineOf(cart, 9001), undefined);
  assert.equal(quantityOf(cart, TEA), 2);
  assert.equal(quantityOf(cart, CASHEW), 1);
  assert.equal(lineOf(cart, MACADAMIA), undefined);
  assert.equal(anchorOf(cart, 9002)["_items"], "101:1,201:1");
});

test("thêm lẻ món trùng (theme hoặc app khác) không ảnh hưởng phiếu giỏ", async () => {
  const { cart } = await twoBaskets();
  await cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 2 } });
  assert.equal(quantityOf(cart, TEA), 5);
  assert.equal(anchorOf(cart, 9001)["_items"], "101:2,201:1,301:1");
  assert.equal(anchorOf(cart, 9002)["_items"], "101:1,201:1");
});

test("đổi phân loại trong giỏ giữ vị trí món, dòng cũ chỉ trừ phần của giỏ", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.swapItem(9001, TEA, TEA_BIG);
  assert.equal(anchorOf(cart, 9001)["_items"], "102:2,201:1,301:1");
  assert.equal(quantityOf(cart, TEA), 1);
  assert.equal(quantityOf(cart, TEA_BIG), 2);
  assert.match(anchorOf(cart, 9001)["Gồm"], /^Trà sen Tây Hồ - Lon 100g ×2/);
  assert.equal(anchorOf(cart, 9002)["_items"], "101:1,201:1");
});

test("đổi phân loại sang món đã có trong cùng giỏ thì gộp số lượng", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.swapItem(9001, CASHEW, MACADAMIA);
  assert.equal(anchorOf(cart, 9001)["_items"], "101:2,301:2");
  assert.equal(quantityOf(cart, MACADAMIA), 2);
  assert.equal(quantityOf(cart, CASHEW), 1);
});

test("sửa lời nhắn chỉ đổi Thiệp, không đổi món và không nhân đôi phiếu", async () => {
  const { basket, cart } = await twoBaskets();
  await basket.setCard(9002, "  Cảm ơn sếp  ");
  assert.equal(anchorOf(cart, 9002)["Thiệp"], "Cảm ơn sếp");
  assert.equal(anchorOf(cart, 9002)["_items"], "101:1,201:1");
  assert.equal(lineOf(cart, 9002).quantity, 1);
  await basket.setCard(9002, "");
  assert.equal(anchorOf(cart, 9002)["Thiệp"], undefined);
});

test("hết ô giỏ: báo lỗi và không thêm món nào", async () => {
  const ctx = setup({ slots: [9001] });
  const items = [{ variantId: TEA, quantity: 1 }];
  await ctx.basket.create({ name: "A", productId: VIRTUAL_PRODUCT, items });
  const before = ctx.cart.snapshot();
  await assert.rejects(ctx.basket.create({ name: "B", productId: VIRTUAL_PRODUCT, items }), /tối đa/);
  assert.deepEqual(ctx.cart.snapshot(), before);
});

test("ô giỏ hết hàng / bị tắt thì bỏ qua, dùng ô kế tiếp", async () => {
  const ctx = setup({ unavailableSlots: new Set([9001]) });
  const slot = await ctx.basket.create({ name: "A", productId: VIRTUAL_PRODUCT, items: [{ variantId: TEA, quantity: 1 }] });
  assert.equal(slot, 9002);
  assert.equal(lineOf(ctx.cart, 9001), undefined);
});

test("ID sản phẩm ảo sai hoặc trống: báo lỗi, giỏ hàng không đổi", async () => {
  const ctx = setup();
  await assert.rejects(ctx.basket.create({ name: "A", productId: 123, items: [{ variantId: TEA, quantity: 1 }] }), /Chưa cấu hình/);
  await assert.rejects(ctx.basket.create({ name: "A", productId: "", items: [{ variantId: TEA, quantity: 1 }] }), /Chưa cấu hình/);
  assert.equal(ctx.cart.snapshot().items.length, 0);
});

test("một món hết hàng khi tạo giỏ: hoàn lại các món đã thêm, không để rác", async () => {
  const ctx = setup();
  await ctx.cart.http.json("/cart/add.js", { body: { id: TEA, quantity: 1 } });
  await assert.rejects(ctx.basket.create({ name: "Lỗi", productId: VIRTUAL_PRODUCT, items: [
    { variantId: TEA, quantity: 2 }, { variantId: CASHEW, quantity: 1 }, { variantId: SOLD_OUT, quantity: 1 },
  ] }), /không còn hàng/);
  assert.equal(quantityOf(ctx.cart, TEA), 1);
  assert.equal(lineOf(ctx.cart, CASHEW), undefined);
  assert.equal(lineOf(ctx.cart, 9001), undefined);
});

test("ghi phiếu thất bại: giữ phiếu cũ nguyên vẹn", async () => {
  const ctx = await twoBaskets();
  const before = anchorOf(ctx.cart, 9001);
  const realJson = ctx.cart.http.json;
  ctx.cart.http.json = async (url, options) => {
    if (url === "/cart/add.js" && Number(options.body.id) === 9001) throw new Error("mất mạng");
    return realJson(url, options);
  };
  await assert.rejects(ctx.basket.setCard(9001, "mới"));
  assert.deepEqual(anchorOf(ctx.cart, 9001), before);
  assert.equal(lineOf(ctx.cart, 9001).quantity, 1);
});

test("Haravan âm thầm bỏ properties: báo lỗi thay vì báo thành công", async () => {
  const ctx = await twoBaskets();
  const realJson = ctx.cart.http.json;
  ctx.cart.http.json = async (url, options) => {
    if (url === "/cart/add.js" && Number(options.body.id) === 9001) {
      const body = { ...options.body };
      for (let i = 0; i < 10; i += 1) body[`properties[x${i}]`] = "y";
      return realJson(url, { ...options, body });
    }
    return realJson(url, options);
  };
  await assert.rejects(ctx.basket.setCard(9001, "mới"), /Không lưu được/);
});

test("giới hạn Haravan: Gồm ≤ 500 ký tự, tên ≤ 30, thiệp ≤ 200, tối đa 4 properties", async () => {
  CATALOG.set(777, { title: "Hộp quà sơn mài cao cấp phiên bản giới hạn dành cho doanh nghiệp".repeat(2), variant_title: "Loại đặc biệt", price: 1 });
  CATALOG.set(778, { title: "Bộ trà thượng hạng tuyển chọn từ các vùng chè nổi tiếng".repeat(2), variant_title: "Hộp gỗ", price: 1 });
  CATALOG.set(779, { title: "Set hạt dinh dưỡng nhập khẩu kèm mứt thủ công".repeat(2), variant_title: "Túi 1kg", price: 1 });
  const ctx = setup();
  await ctx.basket.create({ name: "N".repeat(50), card: "C".repeat(300), productId: VIRTUAL_PRODUCT, items: [
    { variantId: 777, quantity: 1 }, { variantId: 778, quantity: 1 }, { variantId: 779, quantity: 1 },
    { variantId: TEA, quantity: 1 }, { variantId: CASHEW, quantity: 1 }, { variantId: MACADAMIA, quantity: 1 },
  ] });
  const anchor = anchorOf(ctx.cart, 9001);
  assert.ok(anchor["Gồm"].length <= 500);
  assert.ok(anchor["Tên giỏ"].length <= 30);
  assert.ok(anchor["Thiệp"].length <= 200);
  assert.ok(Object.keys(anchor).length <= 9);
  assert.equal(anchor["_items"], "777:1,778:1,779:1,101:1,201:1,301:1");
});

test("names() trả đúng tên các giỏ để chặn trùng tên", async () => {
  const { basket } = await twoBaskets();
  assert.deepEqual(await basket.names(), ["Quà bố mẹ", "Quà sếp"]);
});

test("mỗi thao tác đều làm mới giỏ hàng, kể cả khi lỗi", async () => {
  const ctx = await twoBaskets();
  const before = ctx.refreshes();
  await ctx.basket.setItem(9001, TEA, 3);
  await assert.rejects(ctx.basket.setItem(9999, TEA, 1), /Không tìm thấy/);
  assert.equal(ctx.refreshes(), before + 2);
});

test("giỏ có vỏ quà: vỏ được tính như một món của giỏ", async () => {
  const ctx = setup();
  await ctx.basket.create({ name: "Có vỏ", productId: VIRTUAL_PRODUCT, items: [
    { variantId: BASKET_SHELL, quantity: 1 }, { variantId: TEA, quantity: 1 },
  ] });
  await ctx.basket.create({ name: "Có vỏ 2", productId: VIRTUAL_PRODUCT, items: [
    { variantId: BASKET_SHELL, quantity: 1 }, { variantId: TEA, quantity: 1 },
  ] });
  assert.equal(quantityOf(ctx.cart, BASKET_SHELL), 2);
  await ctx.basket.remove(9002);
  assert.equal(quantityOf(ctx.cart, BASKET_SHELL), 1);
  assert.equal(anchorOf(ctx.cart, 9001)["_items"], "401:1,101:1");
});
