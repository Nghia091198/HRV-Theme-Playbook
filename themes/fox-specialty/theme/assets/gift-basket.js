(() => {
  const FOX = (window.FOX = window.FOX || {});
  const PROPERTY = {
    name: 'Tên giỏ',
    items: 'Gồm',
    data: '_items',
    card: 'Thiệp',
  };
  const ROUTES = {
    cart: '/cart.js',
    add: '/cart/add.js',
    change: '/cart/change.js',
  };
  const MESSAGES = {
    noSlot: 'Giỏ hàng đã đủ số giỏ quà tối đa. Vui lòng đặt đơn này trước.',
    missing: 'Không tìm thấy giỏ quà trong giỏ hàng. Vui lòng tải lại trang.',
    failed: 'Không cập nhật được giỏ quà. Vui lòng thử lại.',
  };

  const http = {
    json: (url, options) => {
      if (!FOX.http) throw new Error(MESSAGES.failed);
      return FOX.http.json(url, options);
    },
  };

  async function readCart() {
    const response = await fetch(ROUTES.cart, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(MESSAGES.failed);
    return response.json();
  }

  const findLine = (cart, variantId) => {
    const index = cart.items.findIndex((item) => Number(item.variant_id) === Number(variantId));
    return index < 0 ? null : { line: index + 1, item: cart.items[index] };
  };

  function addLine(variantId, quantity, properties = null) {
    const body = { id: variantId, quantity };
    Object.entries(properties || {}).forEach(([key, value]) => {
      body[`properties[${key}]`] = value;
    });
    return http.json(ROUTES.add, { method: 'POST', body });
  }

  const changeLine = (line, quantity) =>
    http.json(ROUTES.change, { method: 'POST', body: { line, quantity: Math.max(0, quantity) } });

  async function adjustVariant(variantId, delta) {
    if (!delta) return;
    if (delta > 0) {
      await addLine(variantId, delta);
      return;
    }
    const found = findLine(await readCart(), variantId);
    if (found) await changeLine(found.line, found.item.quantity + delta);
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

  function describeItems(items, cart) {
    return Array.from(items, ([variantId, quantity]) => {
      const item = cart.items.find((line) => Number(line.variant_id) === variantId);
      const title = item
        ? [item.title, item.variant_title].filter((part) => part && part !== 'Default Title').join(' - ')
        : String(variantId);
      return `${title} ×${quantity}`;
    }).join(', ');
  }

  function readBasket(cart, slotId) {
    const found = findLine(cart, slotId);
    if (!found) throw new Error(MESSAGES.missing);
    const properties = found.item.properties || {};
    return {
      slotId: Number(slotId),
      name: properties[PROPERTY.name] || '',
      card: properties[PROPERTY.card] || '',
      items: parseItems(properties[PROPERTY.data]),
    };
  }

  async function writeBasket(basket) {
    const current = findLine(await readCart(), basket.slotId);
    if (current) await changeLine(current.line, 0);
    if (!basket.items.size) return;
    const cart = await readCart();
    const properties = {
      [PROPERTY.name]: basket.name,
      [PROPERTY.items]: describeItems(basket.items, cart),
      [PROPERTY.data]: formatItems(basket.items),
    };
    if (basket.card) properties[PROPERTY.card] = basket.card;
    await addLine(basket.slotId, 1, properties);
  }

  async function withRefresh(task) {
    try {
      return await task();
    } finally {
      await FOX.cart?.refresh?.().catch(() => {});
    }
  }

  async function update(slotId, change) {
    return withRefresh(async () => {
      const basket = readBasket(await readCart(), slotId);
      await change(basket);
      await writeBasket(basket);
    });
  }

  FOX.giftBasket = {
    property: PROPERTY,

    async names() {
      const cart = await readCart();
      return cart.items
        .map((item) => (item.properties || {})[PROPERTY.name])
        .filter(Boolean);
    },

    create({ name, card = '', items, slots }) {
      return withRefresh(async () => {
        const cart = await readCart();
        const used = new Set(cart.items.map((item) => Number(item.variant_id)));
        const slotId = slots.map(Number).find((id) => id > 0 && !used.has(id));
        if (!slotId) throw new Error(MESSAGES.noSlot);
        const basketItems = new Map();
        for (const { variantId, quantity } of items) {
          await addLine(variantId, quantity);
          basketItems.set(Number(variantId), (basketItems.get(Number(variantId)) || 0) + quantity);
        }
        await writeBasket({ slotId, name, card, items: basketItems });
        return slotId;
      });
    },

    setItem: (slotId, variantId, quantity) =>
      update(slotId, async (basket) => {
        const id = Number(variantId);
        const next = Math.max(0, quantity);
        await adjustVariant(id, next - (basket.items.get(id) || 0));
        if (next) basket.items.set(id, next);
        else basket.items.delete(id);
      }),

    swapItem: (slotId, fromId, toId) =>
      update(slotId, async (basket) => {
        const quantity = basket.items.get(Number(fromId)) || 0;
        if (!quantity) return;
        await adjustVariant(Number(fromId), -quantity);
        await addLine(Number(toId), quantity);
        const next = new Map();
        basket.items.forEach((current, variantId) => {
          if (variantId === Number(fromId)) next.set(Number(toId), (next.get(Number(toId)) || 0) + quantity);
          else next.set(variantId, (next.get(variantId) || 0) + current);
        });
        basket.items = next;
      }),

    setCard: (slotId, card) =>
      update(slotId, async (basket) => {
        basket.card = String(card || '').trim();
      }),

    remove: (slotId) =>
      update(slotId, async (basket) => {
        for (const [variantId, quantity] of basket.items) await adjustVariant(variantId, -quantity);
        basket.items.clear();
      }),
  };
})();
