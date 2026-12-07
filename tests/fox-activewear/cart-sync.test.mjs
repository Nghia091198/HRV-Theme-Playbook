import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const CART_SOURCE = readFileSync(
  new URL("../../fox-activewear/fox-activewear---thoi-trang-the-thao_v1.0001/theme-final/assets/cart.js", import.meta.url),
  "utf8",
);

function makeRow(variantId, quantity, price) {
  const input = { value: String(quantity) };
  return {
    dataset: { variantId: String(variantId), quantity: String(quantity), unitPrice: String(price), compareAtPrice: "0", state: "idle" },
    querySelector: (selector) => (selector === '[data-role="quantity"]' ? input : null),
    input,
  };
}

function setup(rows, serverItems, { giftBar = false, renders = { count: 0 } } = {}) {
  const view = {
    dataset: { itemCount: "0", totalPrice: "0" },
    querySelectorAll: (selector) => (selector === '[data-role="item"]' ? rows : []),
    querySelector: (selector) => {
      const parts = selector.split(",").map((part) => part.trim());
      if (giftBar && parts.includes("[data-gift-ms]")) return {};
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
  vm.runInNewContext(CART_SOURCE, {
    window,
    document,
    fetch: async () => ({ ok: true, json: async () => ({ items: [], attributes: {} }) }),
    console,
    CustomEvent: class {},
    setTimeout,
    clearTimeout,
  });
  return window.FOX.cart;
}

function setupAttributes(initial = {}) {
  const server = { attributes: { ...initial } };
  const pause = () => new Promise((resolve) => setTimeout(resolve, 1));
  const http = {
    json: async (url, { body }) => {
      if (url !== "/cart/update.js") throw new Error(url);
      await pause();
      const next = {};
      Object.entries(body).forEach(([key, value]) => {
        const match = /^attributes\[(.*)\]$/.exec(key);
        if (match && value !== "") next[match[1]] = value;
      });
      server.attributes = next;
      return { attributes: server.attributes };
    },
    html: async () => ({ querySelector: () => null }),
  };
  const fetch = async (url) => {
    if (url !== "/cart.js") throw new Error(url);
    await pause();
    return { ok: true, json: async () => ({ items: [], attributes: { ...server.attributes } }) };
  };
  const document = {
    body: null,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    dispatchEvent: () => {},
  };
  const window = { FOX: { http }, ShopMoney: (cents) => String(cents) };
  vm.runInNewContext(CART_SOURCE, { window, document, fetch, console, CustomEvent: class {}, setTimeout, clearTimeout });
  return { cart: window.FOX.cart, server };
}

function setupCheckout() {
  const steps = [];
  const http = {
    json: async (url) => {
      steps.push(url);
      return {};
    },
    html: async () => ({ querySelector: () => null }),
  };
  const document = {
    body: { classList: { contains: () => false } },
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    dispatchEvent: () => {},
  };
  const window = {
    FOX: { http },
    ShopMoney: (cents) => String(cents),
    location: { assign: (url) => steps.push(`go:${url}`) },
  };
  vm.runInNewContext(CART_SOURCE, { window, document, fetch: async () => ({ ok: true, json: async () => ({}) }), console: { warn: () => {} }, CustomEvent: class {}, setTimeout, clearTimeout });
  return { FOX: window.FOX, steps };
}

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
  assert.equal(rows[0].input.value, 2);
});

test("Haravan thay toàn bộ attributes: ghi giờ giao không xoá thông tin hoá đơn và ngược lại", async () => {
  const { cart, server } = setupAttributes({ invoice: "yes", bill_order_company: "Fox" });
  await cart.setAttributes({ "Delivery Time": "06/12 14:00-16:00" });
  await cart.setAttributes({ invoice: "no" });
  assert.deepEqual(server.attributes, { invoice: "no", bill_order_company: "Fox", "Delivery Time": "06/12 14:00-16:00" });
});

test("ghi attributes cùng lúc không mất cái nào", async () => {
  const { cart, server } = setupAttributes();
  await Promise.all([
    cart.setAttributes({ "Delivery Time": "asap" }),
    cart.setAttributes({ invoice: "yes" }),
    cart.setAttributes({ bill_order_company: "Fox" }),
  ]);
  assert.deepEqual(server.attributes, { "Delivery Time": "asap", invoice: "yes", bill_order_company: "Fox" });
});

test("xoá attribute bằng giá trị rỗng", async () => {
  const { cart, server } = setupAttributes({ invoice: "yes", "Delivery Time": "asap" });
  await cart.setAttributes({ invoice: "" });
  assert.deepEqual(server.attributes, { "Delivery Time": "asap" });
});

test("mua ngay: chạy kiểm tra trước thanh toán sau khi thêm hàng, trước khi sang /checkout", async () => {
  const { FOX, steps } = setupCheckout();
  FOX.cartCheckoutHooks.push(async () => steps.push("hook"));
  await FOX.cart.buyNow(278, 1);
  assert.deepEqual(steps, ["/cart/add.js", "hook", "go:/checkout"]);
});

test("kiểm tra trước thanh toán lỗi không chặn việc sang thanh toán", async () => {
  const { FOX, steps } = setupCheckout();
  FOX.cartCheckoutHooks.push(async () => {
    throw new Error("app lỗi");
  });
  FOX.cartCheckoutHooks.push(async () => steps.push("hook"));
  await FOX.cart.runBeforeCheckout();
  assert.deepEqual(steps, ["hook"]);
});
