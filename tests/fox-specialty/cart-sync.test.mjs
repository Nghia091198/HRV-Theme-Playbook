import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const CART_SOURCE = readFileSync(new URL("../../themes/fox-specialty/theme/assets/cart.js", import.meta.url), "utf8");

function makeRow(variantId, quantity, price) {
  const input = { value: String(quantity) };
  return {
    dataset: { variantId: String(variantId), quantity: String(quantity), lineQuantity: String(quantity), unitPrice: String(price), compareAtPrice: "0", state: "idle" },
    querySelector: (selector) => (selector === '[data-role="quantity"]' ? input : null),
    input,
  };
}

function setup(rows, serverItems, { giftBar = false, giftBaskets = false, renders = { count: 0 } } = {}) {
  const view = {
    dataset: { itemCount: "0", totalPrice: "0" },
    querySelectorAll: (selector) => (selector === '[data-role="item"]' ? rows : []),
    querySelector: (selector) => {
      const parts = selector.split(",").map((part) => part.trim());
      if (giftBar && parts.includes("[data-gift-ms]")) return {};
      if (giftBaskets && parts.includes("[data-gift-baskets]")) return {};
      return null;
    },
  };
  const document = {
    body: null,
    querySelectorAll: (selector) => (selector.includes("cart-view") ? [view] : []),
    querySelector: () => view,
    addEventListener: () => {},
    dispatchEvent: () => {},
  };
  const http = {
    json: async (url, { body }) => {
      if (url !== "/cart/change.js") throw new Error(url);
      const item = serverItems[Number(body.line) - 1];
      item.quantity = Number(body.quantity);
      return {
        items: serverItems.map((entry) => ({ ...entry })),
        item_count: serverItems.reduce((sum, entry) => sum + entry.quantity, 0),
        total_price: serverItems.reduce((sum, entry) => sum + entry.quantity * entry.price, 0),
      };
    },
    html: async () => {
      renders.count += 1;
      return { querySelector: () => null };
    },
  };
  const window = { FOX: { http }, ShopMoney: (cents) => String(cents) };
  vm.runInNewContext(CART_SOURCE, { window, document, fetch: async () => ({ ok: true, json: async () => ({ items: [], attributes: {} }) }), console, CustomEvent: class {}, setTimeout, clearTimeout });
  return window.FOX.cart;
}

test("lưu nhanh số lượng cập nhật cả số lượng dòng (lỗi nhảy về giá trị cũ ở lần bấm thứ 2)", async () => {
  const rows = [makeRow(278, 1, 15900000), makeRow(311, 1, 18000000)];
  const server = [{ variant_id: 278, quantity: 1, price: 15900000 }, { variant_id: 311, quantity: 1, price: 18000000 }];
  const cart = setup(rows, server);

  await cart.setQuantity(1, 2);
  assert.equal(rows[0].dataset.quantity, "2");
  assert.equal(rows[0].dataset.lineQuantity, "2");

  const shown = Number(rows[0].dataset.quantity);
  const lineQuantity = Number(rows[0].dataset.lineQuantity);
  const next = lineQuantity - shown + 3;
  await cart.setQuantity(1, next);
  assert.equal(server[0].quantity, 3);
  assert.equal(String(rows[0].input.value), "3");
});

test("đang lưu mà khách bấm tiếp: phản hồi lượt trước không ghi đè số khách vừa bấm", async () => {
  const rows = [makeRow(278, 1, 15900000)];
  const server = [{ variant_id: 278, quantity: 1, price: 15900000 }];
  const cart = setup(rows, server);
  rows[0].input.value = "4";
  rows[0].dataset.deferredQuantity = "4";
  await cart.setQuantity(1, 2);
  assert.equal(rows[0].dataset.quantity, "2");
  assert.equal(String(rows[0].input.value), "4");
});

test("có thanh mốc quà: đổi số lượng phải vẽ lại giỏ từ máy chủ để thanh mốc cập nhật", async () => {
  const rows = [makeRow(278, 1, 15900000)];
  const server = [{ variant_id: 278, quantity: 1, price: 15900000 }];
  const renders = { count: 0 };
  const cart = setup(rows, server, { giftBar: true, renders });
  await cart.setQuantity(1, 2).catch(() => {});
  assert.equal(server[0].quantity, 2);
  assert.equal(renders.count, 1);
});

test("không có thanh mốc quà: cập nhật nhanh tại chỗ, không tải lại giỏ", async () => {
  const rows = [makeRow(278, 1, 15900000)];
  const server = [{ variant_id: 278, quantity: 1, price: 15900000 }];
  const renders = { count: 0 };
  const cart = setup(rows, server, { renders });
  await cart.setQuantity(1, 2);
  assert.equal(renders.count, 0);
});

test("có giỏ quà (nhóm do trình duyệt dựng): đổi số lượng phải vẽ lại giỏ để nhóm đúng số món", async () => {
  const rows = [makeRow(278, 1, 15900000)];
  const server = [{ variant_id: 278, quantity: 1, price: 15900000 }];
  const renders = { count: 0 };
  const cart = setup(rows, server, { giftBaskets: true, renders });
  await cart.setQuantity(1, 2).catch(() => {});
  assert.equal(renders.count, 1);
});
