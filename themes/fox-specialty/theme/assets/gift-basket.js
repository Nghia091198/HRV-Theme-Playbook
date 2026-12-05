(() => {
  const FOX = (window.FOX = window.FOX || {});
  const KEY = {
    label: 'Giỏ quà - ',
    data: '_gb ',
    card: '_gbc ',
    shell: '_gbs ',
  };
  // Đo trên store: giá trị cart attribute bị cắt ở 500 ký tự.
  const LIMITS = {
    value: 500,
    name: 30,
    card: 200,
    shell: 60,
  };
  const ROUTES = {
    cart: '/cart.js',
    add: '/cart/add.js',
    change: '/cart/change.js',
  };
  const MESSAGES = {
    missing: 'Không tìm thấy giỏ quà trong giỏ hàng. Vui lòng tải lại trang.',
    failed: 'Không cập nhật được giỏ quà. Vui lòng thử lại.',
    notSaved: 'Không lưu được thông tin giỏ quà. Vui lòng thử lại.',
    nameMissing: 'Nhập tên giỏ quà để phân biệt trong giỏ hàng.',
    nameTaken: (name) => `Tên "${name}" đã có trong giỏ hàng, hãy chọn tên khác.`,
  };
  const NAME_UNSAFE = /[[\]\r\n]/g;

  const http = {
    json: (url, options) => {
      if (!FOX.http) throw new Error(MESSAGES.failed);
      return FOX.http.json(url, options);
    },
  };

  const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
  const basketName = (name) => clip(String(name || '').replace(NAME_UNSAFE, ' ').replace(/\s+/g, ' ').trim(), LIMITS.name);

  async function readCart() {
    const response = await fetch(ROUTES.cart, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(MESSAGES.failed);
    return response.json();
  }

  const addLine = (variantId, quantity) =>
    http.json(ROUTES.add, { method: 'POST', body: { id: variantId, quantity } });

  const setVariantQuantity = (variantId, quantity) =>
    http.json(ROUTES.change, { method: 'POST', body: { id: variantId, quantity: Math.max(0, quantity) } });

  function lineQuantities(cart) {
    const quantities = new Map();
    cart.items.forEach((item) => {
      const id = Number(item.variant_id);
      quantities.set(id, (quantities.get(id) || 0) + Number(item.quantity));
    });
    return quantities;
  }

  async function adjustVariant(variantId, delta, quantities) {
    const id = Number(variantId);
    if (!delta) return;
    const current = quantities.get(id) || 0;
    if (delta > 0) await addLine(id, delta);
    else if (current) await setVariantQuantity(id, current + delta);
    quantities.set(id, Math.max(0, current + delta));
  }

  function parseItems(value) {
    const items = new Map();
    String(value || '').split(',').forEach((pair) => {
      const [variantId, quantity] = pair.split(':').map(Number);
      if (variantId > 0 && quantity > 0) items.set(variantId, (items.get(variantId) || 0) + quantity);
    });
    return items;
  }

  const formatItems = (items) => Array.from(items, ([variantId, quantity]) => `${variantId}:${quantity}`).join(',');

  function readBaskets(cart) {
    const attributes = cart.attributes || {};
    const baskets = [];
    Object.entries(attributes).forEach(([key, value]) => {
      if (!key.startsWith(KEY.data) || !value) return;
      const name = key.slice(KEY.data.length);
      baskets.push({ name, items: parseItems(value), card: attributes[`${KEY.card}${name}`] || '', shell: attributes[`${KEY.shell}${name}`] || '' });
    });
    return baskets;
  }

  function readBasket(cart, name) {
    const basket = readBaskets(cart).find((item) => item.name === name);
    if (!basket) throw new Error(MESSAGES.missing);
    return basket;
  }

  function describe(basket, cart) {
    const list = (withVariant) => Array.from(basket.items, ([variantId, quantity]) => {
      const item = cart.items.find((line) => Number(line.variant_id) === variantId);
      const parts = item ? [item.title, withVariant ? item.variant_title : ''] : [String(variantId)];
      const title = parts.filter((part) => part && part !== 'Default Title').join(' - ');
      return `${title} ×${quantity}`;
    }).join(', ');
    const card = basket.card ? ` · Thiệp: “${basket.card}”` : '';
    const shell = basket.shell ? `Vỏ: ${basket.shell} · ` : '';
    const full = `${shell}${list(true)}${card}`;
    if (full.length <= LIMITS.value) return full;
    return clip(`${shell}${list(false)}${card}`, LIMITS.value);
  }

  function basketAttributes(basket, cart) {
    if (!basket.items.size) {
      return { [`${KEY.label}${basket.name}`]: '', [`${KEY.data}${basket.name}`]: '', [`${KEY.card}${basket.name}`]: '', [`${KEY.shell}${basket.name}`]: '' };
    }
    return {
      [`${KEY.label}${basket.name}`]: describe(basket, cart),
      [`${KEY.data}${basket.name}`]: formatItems(basket.items),
      [`${KEY.card}${basket.name}`]: basket.card,
      [`${KEY.shell}${basket.name}`]: basket.shell || '',
    };
  }

  async function writeBaskets(baskets) {
    if (!baskets.length) return;
    const cart = await readCart();
    const attributes = Object.assign({}, ...baskets.map((basket) => basketAttributes(basket, cart)));
    if (!FOX.cart?.setAttributes) throw new Error(MESSAGES.failed);
    const result = await FOX.cart.setAttributes(attributes);
    const saved = (result?.attributes ? result : await readCart()).attributes || {};
    const lost = Object.entries(attributes).some(([key, value]) => (saved[key] || '') !== value);
    if (lost) throw new Error(MESSAGES.notSaved);
  }

  function fitToLines(baskets, cart) {
    const available = new Map();
    cart.items.forEach((item) => {
      const id = Number(item.variant_id);
      available.set(id, (available.get(id) || 0) + Number(item.quantity));
    });
    return baskets.filter((basket) => {
      let changed = false;
      basket.items.forEach((quantity, variantId) => {
        const left = available.get(variantId) || 0;
        const kept = Math.min(quantity, left);
        available.set(variantId, left - kept);
        if (kept === quantity) return;
        changed = true;
        if (kept > 0) basket.items.set(variantId, kept);
        else basket.items.delete(variantId);
      });
      return changed;
    });
  }

  async function withRefresh(task) {
    try {
      return await task();
    } finally {
      await FOX.cart?.refresh?.().catch(() => {});
    }
  }

  const update = (name, change) =>
    withRefresh(async () => {
      const cart = await readCart();
      const basket = readBasket(cart, name);
      await change(basket, lineQuantities(cart));
      await writeBaskets([basket]);
    });

  async function reconcile() {
    const cart = await readCart();
    const changed = fitToLines(readBaskets(cart), cart);
    await writeBaskets(changed);
    return changed.length;
  }

  FOX.giftBasket = {
    keys: KEY,
    basketName,
    reconcile,

    async names() {
      return readBaskets(await readCart()).map((basket) => basket.name);
    },

    create({ name, card = '', items, shell = '' }) {
      return withRefresh(async () => {
        const key = basketName(name);
        if (!key) throw new Error(MESSAGES.nameMissing);
        const cart = await readCart();
        if (readBaskets(cart).some((basket) => basket.name === key)) throw new Error(MESSAGES.nameTaken(key));
        const quantities = lineQuantities(cart);
        const added = new Map();
        try {
          for (const { variantId, quantity } of items) {
            await adjustVariant(variantId, quantity, quantities);
            added.set(Number(variantId), (added.get(Number(variantId)) || 0) + quantity);
          }
          await writeBaskets([{ name: key, card: clip(String(card || '').trim(), LIMITS.card), shell: clip(String(shell || '').trim(), LIMITS.shell), items: added }]);
        } catch (error) {
          for (const [variantId, quantity] of added) await adjustVariant(variantId, -quantity, quantities).catch(() => {});
          throw error;
        }
        return key;
      });
    },

    setItem: (name, variantId, quantity) =>
      update(name, async (basket, quantities) => {
        const id = Number(variantId);
        const next = Math.max(0, quantity);
        await adjustVariant(id, next - (basket.items.get(id) || 0), quantities);
        if (next) basket.items.set(id, next);
        else basket.items.delete(id);
      }),

    swapItem: (name, fromId, toId) =>
      update(name, async (basket, quantities) => {
        const quantity = basket.items.get(Number(fromId)) || 0;
        if (!quantity) return;
        await adjustVariant(Number(fromId), -quantity, quantities);
        await adjustVariant(Number(toId), quantity, quantities);
        const next = new Map();
        basket.items.forEach((current, variantId) => {
          const id = variantId === Number(fromId) ? Number(toId) : variantId;
          next.set(id, (next.get(id) || 0) + (variantId === Number(fromId) ? quantity : current));
        });
        basket.items = next;
      }),

    setCard: (name, card) =>
      update(name, async (basket) => {
        basket.card = clip(String(card || '').trim(), LIMITS.card);
      }),

    remove: (name) =>
      update(name, async (basket, quantities) => {
        for (const [variantId, quantity] of basket.items) await adjustVariant(variantId, -quantity, quantities);
        basket.items.clear();
      }),
  };

  async function whenCartReady(tries = 25) {
    for (let attempt = 0; attempt < tries && !FOX.cart?.setAttributes; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return Boolean(FOX.cart?.setAttributes);
  }

  function reconcileOnCartPage() {
    if (!document.querySelector('[data-gift-baskets]')) return;
    whenCartReady()
      .then((ready) => (ready ? reconcile() : 0))
      .then((changed) => (changed ? FOX.cart?.refresh?.() : null))
      .catch((error) => console.warn('[gift-basket] Không khớp lại được giỏ quà.', error?.message));
  }

  if (document.readyState === 'complete') reconcileOnCartPage();
  else window.addEventListener('load', reconcileOnCartPage, { once: true });
})();

