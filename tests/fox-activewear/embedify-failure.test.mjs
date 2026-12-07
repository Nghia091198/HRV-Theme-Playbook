import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const THEME = new URL("../../fox-activewear/fox-activewear---thoi-trang-the-thao_v1.0001/theme-final/", import.meta.url);
const read = (path) => readFileSync(new URL(path, THEME), "utf8").replace(/\r\n/g, "\n");

const CART_SOURCE = read("assets/cart.js");
const CART_ADD_SOURCE = read("assets/cart-add.js");

const IN_STOCK = 1001;
const SOLD_OUT = 2002;
const LONG_TIMER_MS = 1000;
const FAST_FORWARD_MS = 20;

const realSetTimeout = setTimeout;
const fastTimers = (callback, ms = 0) => realSetTimeout(callback, ms >= LONG_TIMER_MS ? FAST_FORWARD_MS : ms);
const never = () => new Promise(() => {});

function createBrowser({ before = null } = {}) {
  const listeners = new Map();
  const reportedErrors = [];
  const dispatched = [];
  const timeline = [];
  const miniCartOpens = { count: 0 };
  const busyStates = [];
  const badge = {
    textContent: "0",
    hidden: true,
    toggleAttribute(name, on) {
      if (name === "hidden") this.hidden = on;
    },
  };
  const cartRoot = { toggleAttribute: (name, on) => busyStates.push(on) };
  const view = { dataset: { itemCount: "1", totalPrice: "49900000" }, querySelector: () => null, querySelectorAll: () => [] };

  const document = {
    body: { classList: { contains: () => false } },
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(listener);
    },
    dispatchEvent(event) {
      dispatched.push(event);
      timeline.push(`event:${event.type}`);
      for (const listener of listeners.get(event.type) || []) {
        try {
          listener(event);
        } catch (error) {
          reportedErrors.push(error);
        }
      }
      return true;
    },
    querySelector(selector) {
      if (selector === "mini-cart") return { open: () => { miniCartOpens.count += 1; } };
      if (selector === '[data-role="cart-view"]') return view;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "cart-root") return [cartRoot];
      if (selector.includes("fox-header-action__badge")) return [badge];
      return [];
    },
    getElementById: () => null,
  };

  const requests = [];
  const http = {
    json: async (url, { body }) => {
      requests.push({ url, body });
      timeline.push(`request:${url}`);
      if (url !== "/cart/add.js") throw new Error(`route không mong đợi: ${url}`);
      if (body.id === undefined || body.id === null || Number.isNaN(Number(body.id))) throw new Error("Thiếu phân loại sản phẩm");
      if (Number(body.id) === SOLD_OUT) throw new Error("Sản phẩm đã hết hàng");
      return { id: Number(body.id), quantity: Number(body.quantity) };
    },
    html: async () => ({ querySelector: () => view }),
  };

  const location = { assigned: [], assign(url) { this.assigned.push(url); timeline.push(`navigate:${url}`); } };
  const window = {
    FOX: { http, toast: { error: () => {} } },
    ShopMoney: (cents) => String(cents),
    location,
  };
  if (before) before(window);

  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const context = vm.createContext({
    window,
    document,
    console: { warn: () => {}, log: () => {}, error: () => {} },
    CustomEvent,
    HTMLElement: class {},
    customElements: { get: () => undefined, define: () => {} },
    performance: { now: () => 0 },
    fetch: async () => ({ ok: true, json: async () => ({ items: [], attributes: {} }) }),
    setTimeout: fastTimers,
    clearTimeout,
  });
  vm.runInContext(CART_SOURCE, context);
  vm.runInContext(CART_ADD_SOURCE, context);

  const added = () => dispatched.filter((event) => event.type === "cart:added").map((event) => ({ ...event.detail }));
  const changed = () => dispatched.filter((event) => event.type === "cart:changed").map((event) => ({ ...event.detail }));

  return { window, document, FOX: window.FOX, requests, location, timeline, reportedErrors, miniCartOpens, busyStates, badge, added, changed };
}

const breakApp = (browser) => {
  ["cart:added", "cart:changed"].forEach((type) =>
    browser.document.addEventListener(type, () => {
      throw new Error(`Embedify lỗi khi nghe ${type}`);
    }),
  );
};

test("app lỗi khi nghe cart:added và cart:changed: thêm giỏ vẫn xong, giỏ nhanh mở, số trên header cập nhật", async () => {
  const browser = createBrowser();
  breakApp(browser);
  const result = await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(result.itemCount, 1);
  assert.equal(browser.miniCartOpens.count, 1);
  assert.equal(browser.badge.textContent, 1);
  assert.equal(browser.badge.hidden, false);
  assert.equal(browser.busyStates.at(-1), false);
  assert.equal(browser.reportedErrors.length, 2);
});

test("app lỗi khi nghe sự kiện: mua ngay vẫn sang thanh toán, không mở giỏ nhanh", async () => {
  const browser = createBrowser();
  breakApp(browser);
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
  assert.equal(browser.miniCartOpens.count, 0);
  assert.equal(browser.busyStates.at(-1), false);
});

test("bước kiểm tra trước thanh toán của app treo mãi: mua ngay vẫn sang thanh toán sau thời gian chờ", async () => {
  const browser = createBrowser();
  browser.FOX.cartCheckoutHooks.push(never);
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
  assert.equal(browser.busyStates.at(-1), false);
});

test("bước kiểm tra của app treo mãi: nút Thanh toán ở giỏ (runBeforeCheckout) vẫn chạy tiếp, bước sau vẫn được gọi", async () => {
  const browser = createBrowser();
  const calls = [];
  browser.FOX.cartCheckoutHooks.push(never, async () => calls.push("gift-milestones"));
  await browser.FOX.cart.runBeforeCheckout();
  assert.deepEqual(calls, ["gift-milestones"]);
});

test("app lỗi đứng trước: bước kiểm tra quà tặng của theme vẫn chạy trước khi sang thanh toán", async () => {
  const browser = createBrowser();
  browser.FOX.cartCheckoutHooks.push(
    () => {
      throw new Error("lỗi đồng bộ của app");
    },
    async () => {
      throw new Error("lỗi bất đồng bộ của app");
    },
    async () => browser.timeline.push("gift-milestones"),
  );
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.timeline.slice(-2), ["gift-milestones", "navigate:/checkout"]);
});

test("app đẩy giá trị không phải hàm vào cartCheckoutHooks: bỏ qua, vẫn sang thanh toán", async () => {
  const browser = createBrowser();
  browser.FOX.cartCheckoutHooks.push(null, "embedify", { run: () => {} });
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
});

test("app tạo FOX.cartCheckoutHooks sai kiểu trước khi theme nạp: theme thay bằng mảng, mua ngay vẫn chạy", async () => {
  const browser = createBrowser({ before: (window) => { window.FOX.cartCheckoutHooks = { broken: true }; } });
  assert.ok(Array.isArray(browser.FOX.cartCheckoutHooks));
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
});

test("app tạo FOX.cartAction cũ trước khi theme nạp: theme ghi đè bằng bản chạy được, hook có sẵn được giữ", async () => {
  const calls = [];
  const browser = createBrowser({
    before: (window) => {
      window.FOX.cartAction = { addToCart: () => { throw new Error("bản cũ"); } };
      window.FOX.cartCheckoutHooks = [async () => calls.push("hook có sẵn")];
    },
  });
  await browser.FOX.cartAction.addToCart({ variantId: IN_STOCK });
  assert.deepEqual(browser.added(), [{ variantId: IN_STOCK, quantity: 1 }]);
  await browser.FOX.cartAction.buyNow({ variantId: IN_STOCK });
  assert.deepEqual(calls, ["hook có sẵn"]);
});

test("app ghi đè hỏng FOX.cartAction sau khi theme nạp: nút mua của theme (FOX.cart) vẫn chạy", async () => {
  const browser = createBrowser();
  browser.FOX.cartAction = null;
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 1);
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
});

test("app gửi variantId dạng chuỗi: vẫn thêm đúng phân loại", async () => {
  const browser = createBrowser();
  await browser.FOX.cartAction.addToCart({ variantId: String(IN_STOCK), quantity: 2 });
  assert.equal(Number(browser.requests[0].body.id), IN_STOCK);
  assert.equal(Number(browser.requests[0].body.quantity), 2);
  assert.equal(browser.miniCartOpens.count, 1);
});

test("app gọi mua ngay với hàng hết: lỗi trả về app, không chạy kiểm tra thanh toán, không chuyển trang, không kẹt bận", async () => {
  const browser = createBrowser();
  const calls = [];
  browser.FOX.cartCheckoutHooks.push(async () => calls.push("hook"));
  await assert.rejects(browser.FOX.cartAction.buyNow({ variantId: SOLD_OUT }), /hết hàng/);
  assert.deepEqual(calls, []);
  assert.deepEqual(browser.location.assigned, []);
  assert.equal(browser.busyStates.at(-1), false);
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 1);
});

test("app tự phát cart:added sai định dạng: theme không lỗi", async () => {
  const browser = createBrowser();
  browser.document.dispatchEvent({ type: "cart:added", detail: null });
  browser.document.dispatchEvent({ type: "cart:added" });
  assert.deepEqual(browser.reportedErrors, []);
});

test("theme không phụ thuộc mã chạy của Embedify: không file JS nào gọi tới app, layout không nạp script của app", () => {
  const assets = readdirSync(new URL("assets/", THEME)).filter((name) => name.endsWith(".js"));
  assets.forEach((name) => assert.doesNotMatch(read(`assets/${name}`), /embedify/i, `${name} không được gọi tới Embedify`));
  const layout = read("layout/theme.liquid");
  assert.doesNotMatch(layout, /<script[^>]+embedify/i);
  assert.match(read("snippets/embedify-theme.liquid"), /type="application\/json"/);
});
