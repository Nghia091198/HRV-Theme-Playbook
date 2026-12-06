import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const THEME = new URL("../../themes/fox-specialty/theme/", import.meta.url);
const read = (path) => readFileSync(new URL(path, THEME), "utf8").replace(/\r\n/g, "\n");

const CART_SOURCE = read("assets/cart.js");
const CART_ADD_SOURCE = read("assets/cart-add.js");

const EXPECTED_DECLARATION = {
  family: "fox",
  version: "1.0.1",
  contract: 1,
  cardView: "embedify-loop",
  batchLimit: 50,
  cartApi: "FOX.cartAction",
};

const IN_STOCK = 1001;
const SOLD_OUT = 2002;

function createBrowser({ buyingOff = false, miniCart = true } = {}) {
  const listeners = new Map();
  const reportedErrors = [];
  const dispatched = [];
  const timeline = [];
  const miniCartOpens = { count: 0 };
  const busyStates = [];
  const cartRoot = { toggleAttribute: (name, on) => busyStates.push(on) };
  const view = { dataset: { itemCount: "1", totalPrice: "0" }, querySelector: () => null, querySelectorAll: () => [] };

  const document = {
    body: { classList: { contains: (name) => buyingOff && name === "fox-buying-off" } },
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
      if (selector === "mini-cart") return miniCart ? { open: () => { miniCartOpens.count += 1; } } : null;
      if (selector === '[data-role="cart-view"]') return view;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "cart-root") return [cartRoot];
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
    setTimeout,
    clearTimeout,
  });
  vm.runInContext(CART_SOURCE, context);
  vm.runInContext(CART_ADD_SOURCE, context);

  const added = () => dispatched.filter((event) => event.type === "cart:added").map((event) => ({ ...event.detail }));

  return { window, document, FOX: window.FOX, requests, location, timeline, reportedErrors, miniCartOpens, busyStates, added };
}

function openTags(source, index) {
  const stack = [];
  const pattern = /\{%-?\s*(if|unless|endif|endunless)\b([^%]*)-?%\}/g;
  for (const match of source.slice(0, index).matchAll(pattern)) {
    if (match[1] === "if" || match[1] === "unless") stack.push(match[2].trim());
    else stack.pop();
  }
  return stack;
}

test("template search.embedify-loop: layout none, tối đa 50 thẻ, mỗi thẻ bọc data-emb-product-id", () => {
  const source = read("templates/search.embedify-loop.liquid");
  assert.match(source, /^\{% layout none %\}/);
  assert.match(source, /\{%- paginate search\.results by 50 -%\}/);
  assert.match(source, /<div data-emb-cards>/);
  assert.match(source, /<div data-emb-product-id="\{\{ product\.id \}\}">\{%- include 'product-loop' -%\}<\/div>/);
  assert.match(source, /product_card_context = 'lookbook'/);
  assert.doesNotMatch(source, /\{%-?\s*comment/);
});

test("khai báo #embedify-theme: một dòng, JSON hợp lệ, không chạy được như script", () => {
  const source = read("snippets/embedify-theme.liquid").trim();
  assert.equal(source.split("\n").length, 1);
  const match = /^<script type="application\/json" id="embedify-theme">(.*)<\/script>$/.exec(source);
  assert.ok(match, "phải là script type application/json có id embedify-theme");
  assert.deepEqual(JSON.parse(match[1]), EXPECTED_DECLARATION);
  assert.doesNotMatch(source, /\{\{|\{%/);
});

test("layout: khai báo nằm trong <head>, ngay sau head_styles, không phụ thuộc điều kiện", () => {
  const source = read("layout/theme.liquid");
  const styles = source.indexOf("{%- include 'head_styles' -%}");
  const declaration = source.indexOf("{%- include 'embedify-theme' -%}");
  const headEnd = source.indexOf("</head>");
  assert.ok(styles > -1 && declaration > styles && declaration < headEnd);
  assert.match(source.slice(styles, declaration), /^\{%- include 'head_styles' -%\}\s*$/);
  assert.deepEqual(openTags(source, declaration), []);
});

test("cartApi khai báo trỏ đúng tới FOX.cartAction có addToCart và buyNow", () => {
  const { FOX } = createBrowser();
  assert.equal(typeof FOX.cartAction.addToCart, "function");
  assert.equal(typeof FOX.cartAction.buyNow, "function");
});

test("product-loop: <product-card> có data-variant-ids, class và link sản phẩm giữ nguyên", () => {
  const source = read("snippets/product-loop.liquid");
  const tags = source.match(/<product-card\b[^>]*>/g) || [];
  assert.equal(tags.length, 1);
  assert.match(tags[0], /^<product-card data-variant-ids="\{\{ product\.variants \| map: 'id' \| join: ',' \}\}" class="product-card \{\{grid\}\}/);
  assert.match(source, /<a href="\{\{ product\.url \}\}" class="ratio-image"/);
  const productLinks = source.match(/href="\{\{ product\.url[^"]*"/g) || [];
  productLinks.forEach((href) => assert.equal(href, 'href="{{ product.url }}"'));
  assert.match(source, /<add-to-cart data-variant-id=/);
  assert.match(source, /data-action="quickview"/);
});

test("script cho thẻ sản phẩm nạp trên mọi template (gồm article, page, product)", () => {
  const footer = read("snippets/footer-scripts.liquid");
  ["product-card.js", "quick-view.js", "wishlist.js"].forEach((file) => {
    const index = footer.indexOf(`'${file}'`);
    assert.ok(index > -1, `${file} phải có trong footer-scripts`);
    const conditions = openTags(footer, index);
    conditions.forEach((condition) => assert.doesNotMatch(condition, /template/, `${file} đang nạp theo template: ${condition}`));
  });
  const config = read("snippets/shop-config.liquid");
  const scripts = config.slice(config.indexOf("scriptcallafter"), config.indexOf("scriptcallidle"));
  ["http.js", "toast.js", "cart.js", "cart-add.js"].forEach((file) => {
    const index = scripts.indexOf(`'${file}'`);
    assert.ok(index > -1, `${file} phải có trong scriptcallafter`);
    assert.deepEqual(openTags(scripts, index), [], `${file} không được nằm trong điều kiện`);
  });
  const layout = read("layout/theme.liquid");
  const modal = layout.indexOf("{%- include 'quick-view-modal' -%}");
  assert.ok(modal > -1);
  assert.deepEqual(openTags(layout, modal), []);
});

test("mua ngay thành công: phát cart:added (buyNow) sau khi thêm, trước kiểm tra thanh toán, rồi sang /checkout", async () => {
  const browser = createBrowser();
  browser.FOX.cartCheckoutHooks.push(async () => browser.timeline.push("hook"));
  await browser.FOX.cart.buyNow(IN_STOCK, 2);
  assert.deepEqual(browser.added(), [{ variantId: IN_STOCK, quantity: 2, buyNow: true }]);
  assert.deepEqual(browser.timeline, ["request:/cart/add.js", "event:cart:added", "hook", "navigate:/checkout"]);
});

test("mua ngay: giỏ nhanh không mở; thêm giỏ thường: giỏ nhanh vẫn mở như cũ", async () => {
  const browser = createBrowser();
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 0);
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 1);
  assert.deepEqual(browser.added()[1], { variantId: IN_STOCK, quantity: 1 });
});

test("mua ngay thất bại (hết hàng): không phát sự kiện, không chuyển trang, lỗi trả về cho nút hiện thông báo", async () => {
  const browser = createBrowser();
  await assert.rejects(browser.FOX.cart.buyNow(SOLD_OUT, 1), /hết hàng/);
  assert.deepEqual(browser.added(), []);
  assert.deepEqual(browser.location.assigned, []);
  assert.equal(browser.busyStates.at(-1), false, "trạng thái bận của giỏ phải được nhả");
});

test("tắt mua hàng: mua ngay và thêm giỏ không phát sự kiện, không gọi Haravan", async () => {
  const browser = createBrowser({ buyingOff: true });
  await assert.rejects(browser.FOX.cart.buyNow(IN_STOCK, 1));
  await assert.rejects(browser.FOX.cart.add(IN_STOCK, 1));
  assert.deepEqual(browser.added(), []);
  assert.deepEqual(browser.requests, []);
});

test("app lỗi khi nghe cart:added: mua ngay vẫn sang thanh toán, thêm giỏ vẫn mở giỏ nhanh", async () => {
  const browser = createBrowser();
  browser.document.addEventListener("cart:added", () => {
    throw new Error("Embedify tracking lỗi");
  });
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 1);
  assert.equal(browser.reportedErrors.length, 2);
});

test("app treo khi nghe cart:added (promise không bao giờ xong): theme không chờ", async () => {
  const browser = createBrowser();
  browser.document.addEventListener("cart:added", () => new Promise(() => {}));
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
});

test("app gắn bước kiểm tra trước thanh toán bị lỗi: vẫn sang thanh toán", async () => {
  const browser = createBrowser();
  browser.FOX.cartCheckoutHooks.push(async () => {
    throw new Error("hook của app lỗi");
  });
  await browser.FOX.cart.buyNow(IN_STOCK, 1);
  assert.deepEqual(browser.location.assigned, ["/checkout"]);
});

test("app gọi FOX.cartAction đúng hợp đồng: số lượng mặc định 1, mua ngay có buyNow", async () => {
  const browser = createBrowser();
  await browser.FOX.cartAction.addToCart({ variantId: IN_STOCK });
  await browser.FOX.cartAction.buyNow({ variantId: IN_STOCK, quantity: 3 });
  assert.deepEqual(browser.added(), [
    { variantId: IN_STOCK, quantity: 1 },
    { variantId: IN_STOCK, quantity: 3, buyNow: true },
  ]);
  assert.equal(browser.miniCartOpens.count, 1);
});

test("app gọi FOX.cartAction sai dữ liệu: lỗi chỉ trả về cho app, không phát sự kiện, không kẹt trạng thái bận", async () => {
  const browser = createBrowser();
  await assert.rejects(browser.FOX.cartAction.addToCart({}));
  await assert.rejects(browser.FOX.cartAction.buyNow({ variantId: SOLD_OUT }));
  await assert.rejects(async () => browser.FOX.cartAction.addToCart());
  assert.deepEqual(browser.added(), []);
  assert.deepEqual(browser.location.assigned, []);
  assert.equal(browser.miniCartOpens.count, 0);
  assert.equal(browser.busyStates.at(-1), false);
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.equal(browser.miniCartOpens.count, 1, "sau lỗi của app, thêm giỏ của theme vẫn chạy");
});

test("thêm nhiều: chỉ phát cart:added khi có ít nhất một món vào giỏ", async () => {
  const browser = createBrowser();
  await browser.FOX.cart.addMany([{ variantId: SOLD_OUT }]);
  assert.deepEqual(browser.added(), []);
  await browser.FOX.cart.addMany([{ variantId: SOLD_OUT }, { variantId: IN_STOCK, quantity: 2 }]);
  const [detail] = browser.added();
  assert.equal(detail.added, 1);
  assert.equal(detail.items.length, 2);
  assert.equal(detail.buyNow, undefined);
});

test("trang giỏ hàng không có giỏ nhanh: thêm giỏ không lỗi", async () => {
  const browser = createBrowser({ miniCart: false });
  await browser.FOX.cart.add(IN_STOCK, 1);
  assert.deepEqual(browser.reportedErrors, []);
});
