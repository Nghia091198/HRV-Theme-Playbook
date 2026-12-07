import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(new URL("../../fox-activewear/fox-activewear---thoi-trang-the-thao_v1.0001/theme-final/assets/gift-milestones.js", import.meta.url), "utf8");

const PRODUCT_A = 11;
const PRODUCT_B = 12;
const GIFT_M1 = 901;
const GIFT_M1_ALT = 902;
const GIFT_M2 = 911;
const GIFT_M3 = 921;
const GIFT_M3_SOLD_OUT = 922;

const PRICES = new Map([
  [PRODUCT_A, 30000000],
  [PRODUCT_B, 80000000],
  [GIFT_M1, 0],
  [GIFT_M1_ALT, 0],
  [GIFT_M2, 0],
  [GIFT_M3, 0],
  [GIFT_M3_SOLD_OUT, 0],
]);

const CONFIG = {
  milestones: [
    { index: 2, price: 100000000, label: "1.000.000₫", ids: [GIFT_M2, PRODUCT_A] },
    { index: 1, price: 50000000, label: "500.000₫", ids: [GIFT_M1, GIFT_M1_ALT] },
    { index: 3, price: 150000000, label: "1.500.000₫", ids: [GIFT_M3, GIFT_M3_SOLD_OUT] },
  ],
};

function createHaravanCart() {
  const state = { items: [], requests: 0 };
  const line = (id) => state.items.find((item) => item.variant_id === id);

  function add(body) {
    const id = Number(body.get("id"));
    if (id === GIFT_M3_SOLD_OUT) return { ok: false, status: 422, body: { description: "Quà đã hết" } };
    const properties = {};
    for (const [key, value] of body) {
      const match = /^properties\[(.*)\]$/.exec(key);
      if (match) properties[match[1]] = value;
    }
    const existing = line(id);
    if (existing) {
      existing.quantity += Number(body.get("quantity"));
      existing.properties = properties;
    } else {
      state.items.push({ variant_id: id, quantity: Number(body.get("quantity")), properties });
    }
    return { ok: true, status: 200, body: {} };
  }

  function change(body) {
    const id = Number(body.get("id"));
    const index = state.items.findIndex((item) => item.variant_id === id);
    if (index < 0) return { ok: false, status: 422, body: { description: "Không có dòng" } };
    const quantity = Number(body.get("quantity"));
    if (quantity <= 0) state.items.splice(index, 1);
    else state.items[index].quantity = quantity;
    return { ok: true, status: 200, body: {} };
  }

  const snapshot = () => ({
    items: state.items.map((item) => ({ ...item, price: PRICES.get(item.variant_id), line_price: PRICES.get(item.variant_id) * item.quantity })),
  });

  const respond = ({ ok, status, body }) => ({ ok, status, json: async () => JSON.parse(JSON.stringify(body)) });

  return {
    state,
    line,
    put: (id, quantity, properties = {}) => state.items.push({ variant_id: id, quantity, properties }),
    fetch: async (url, options = {}) => {
      state.requests += 1;
      if (url === "/cart.js") return respond({ ok: true, status: 200, body: snapshot() });
      const body = new URLSearchParams(options.body);
      if (url === "/cart/add.js") return respond(add(body));
      if (url === "/cart/change.js") return respond(change(body));
      throw new Error(`fetch không mong đợi: ${url}`);
    },
  };
}

function setup() {
  const cart = createHaravanCart();
  const toasts = [];
  let refreshes = 0;
  const window = {
    FOX: {
      cart: { refresh: async () => { refreshes += 1; }, formatMoney: (cents) => `${cents / 100}₫` },
      toast: { info: (m) => toasts.push(m), success: (m) => toasts.push(m), error: (m) => toasts.push(m) },
    },
  };
  vm.runInNewContext(SOURCE, { window, fetch: cart.fetch, console, URLSearchParams });
  const api = window.FOX.giftMilestones;
  api.configure(CONFIG);
  return { api, cart, toasts, refreshes: () => refreshes };
}

test("tính tổng không gồm quà và xác định mốc cao nhất (mốc nhập lộn xộn vẫn đúng)", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  cart.put(PRODUCT_B, 1);
  cart.put(GIFT_M2, 1);
  const state = api.evaluate({ items: cart.state.items.map((item) => ({ ...item, price: PRICES.get(item.variant_id), line_price: PRICES.get(item.variant_id) * item.quantity })) });
  assert.equal(state.total, 140000000);
  assert.equal(state.highest.index, 2);
  assert.equal(state.next.index, 3);
});

test("chưa đạt mốc nào: không cho chọn quà", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 1);
  await assert.rejects(api.select(GIFT_M1), /không thuộc mốc/);
  assert.equal(cart.line(GIFT_M1), undefined);
});

test("đạt mốc 1: chọn quà mốc 1, ghi nhãn mốc trên dòng", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  assert.equal(cart.line(GIFT_M1).quantity, 1);
  assert.equal(cart.line(GIFT_M1).properties["Quà tặng"], "Mốc 500.000₫");
});

test("chỉ được chọn quà ở mốc cao nhất đã đạt", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_B, 2);
  await assert.rejects(api.select(GIFT_M1), /không thuộc mốc/);
  await api.select(GIFT_M3);
  assert.equal(cart.line(GIFT_M3).quantity, 1);
});

test("đổi quà: quà cũ bị thay, luôn chỉ 1 quà", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  await api.select(GIFT_M1_ALT);
  assert.equal(cart.line(GIFT_M1), undefined);
  assert.equal(cart.line(GIFT_M1_ALT).quantity, 1);
});

test("chọn lại đúng quà đang có không thêm số lượng", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  await api.select(GIFT_M1);
  assert.equal(cart.line(GIFT_M1).quantity, 1);
});

test("tụt mốc sau khi bớt hàng: bỏ quà và báo khách", async () => {
  const { api, cart, toasts } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  cart.line(PRODUCT_A).quantity = 1;
  assert.equal(await api.validate(), 1);
  assert.equal(cart.line(GIFT_M1), undefined);
  assert.match(toasts.at(-1), /chưa đạt mốc/);
});

test("lên mốc cao hơn: quà mốc thấp bị bỏ, nhắc chọn lại", async () => {
  const { api, cart, toasts } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  cart.put(PRODUCT_B, 1);
  await api.validate();
  assert.equal(cart.line(GIFT_M1), undefined);
  assert.match(toasts.at(-1), /chọn lại/);
});

test("số lượng quà bị sửa lên 5: đưa về 1", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  cart.put(GIFT_M1, 5);
  await api.validate();
  assert.equal(cart.line(GIFT_M1).quantity, 1);
});

test("có 2 quà hợp lệ (thêm lén qua API): giữ 1, bỏ phần dư", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  cart.put(GIFT_M1, 1);
  cart.put(GIFT_M1_ALT, 1);
  await api.validate();
  assert.equal(cart.line(GIFT_M1).quantity, 1);
  assert.equal(cart.line(GIFT_M1_ALT), undefined);
});

test("thêm quà lén khi chưa đạt mốc: bị bỏ khi kiểm tra", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 1);
  cart.put(GIFT_M3, 1);
  await api.validate();
  assert.equal(cart.line(GIFT_M3), undefined);
  assert.equal(cart.line(PRODUCT_A).quantity, 1);
});

test("hàng thường không bao giờ bị đụng tới", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 3);
  cart.put(PRODUCT_B, 1);
  cart.put(GIFT_M1, 2);
  await api.validate();
  assert.equal(cart.line(PRODUCT_A).quantity, 3);
  assert.equal(cart.line(PRODUCT_B).quantity, 1);
});

test("giỏ hợp lệ: không gửi thay đổi nào, không làm mới", async () => {
  const { api, cart, refreshes } = setup();
  cart.put(PRODUCT_A, 2);
  cart.put(GIFT_M1, 1);
  cart.state.requests = 0;
  assert.equal(await api.validate(), 0);
  assert.equal(cart.state.requests, 1);
  assert.equal(refreshes(), 0);
});

test("quà hết hàng: báo lỗi từ Haravan, quà cũ không bị mất", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_B, 2);
  await api.select(GIFT_M3);
  await assert.rejects(api.select(GIFT_M3_SOLD_OUT), /hết/);
  assert.equal(cart.line(GIFT_M3).quantity, 1);
  assert.equal(cart.line(GIFT_M3_SOLD_OUT), undefined);
});

test("bỏ chọn quà: xoá quà, giữ hàng", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  await api.select(GIFT_M1);
  await api.remove();
  assert.equal(cart.line(GIFT_M1), undefined);
  assert.equal(cart.line(PRODUCT_A).quantity, 2);
});

test("nhiều thao tác cùng lúc chạy lần lượt, kết quả nhất quán", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 2);
  await Promise.all([api.select(GIFT_M1), api.validate(), api.select(GIFT_M1_ALT), api.validate()]);
  const gifts = cart.state.items.filter((item) => [GIFT_M1, GIFT_M1_ALT].includes(item.variant_id));
  assert.equal(gifts.length, 1);
  assert.equal(gifts[0].variant_id, GIFT_M1_ALT);
  assert.equal(gifts[0].quantity, 1);
});

test("cấu hình rỗng hoặc mốc không có quà: tắt hẳn, không gọi Haravan", async () => {
  const { api, cart } = setup();
  assert.equal(api.configure({ milestones: [{ index: 1, price: 100, ids: [] }] }), 0);
  cart.state.requests = 0;
  assert.equal(await api.validate(), 0);
  assert.equal(cart.state.requests, 0);
});

test("sản phẩm có giá lỡ nằm trong nhóm quà: vẫn tính tiền, không bao giờ bị xoá hay khoá", async () => {
  const { api, cart } = setup();
  cart.put(PRODUCT_A, 1);
  assert.equal(await api.validate(), 0);
  assert.equal(cart.line(PRODUCT_A).quantity, 1);
  cart.line(PRODUCT_A).quantity = 4;
  cart.put(GIFT_M2, 1);
  await api.validate();
  assert.equal(cart.line(PRODUCT_A).quantity, 4);
  assert.equal(cart.line(GIFT_M2).quantity, 1);
});

test("mốc cao chưa có quà 0đ: vẫn giữ quà ở mốc thấp hơn có quà", async () => {
  const { api, cart } = setup();
  api.configure({ milestones: [
    { index: 1, price: 50000000, label: "500.000₫", ids: [GIFT_M1] },
    { index: 2, price: 100000000, label: "1.000.000₫", ids: [] },
  ] });
  cart.put(PRODUCT_B, 2);
  await api.select(GIFT_M1);
  assert.equal(await api.validate(), 0);
  assert.equal(cart.line(GIFT_M1).quantity, 1);
});
