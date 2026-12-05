(() => {
  const FOX = (window.FOX = window.FOX || {});
  const KEY = {
    label: 'Giỏ quà - ',
  };
  // Checkout Haravan hiện mọi cart attribute (kể cả khoá bắt đầu bằng "_"), nên mã món chỉ lưu trên trình duyệt.
  const LEGACY_KEY = {
    data: '_gb ',
    card: '_gbc ',
    shell: '_gbs ',
  };
  const STORE_KEY = 'fox-gift-baskets';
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

  const store = {
    read() {
      try {
        const value = JSON.parse(window.localStorage?.getItem(STORE_KEY) || '{}');
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
      } catch (error) {
        return {};
      }
    },
    write(value) {
      try {
        window.localStorage?.setItem(STORE_KEY, JSON.stringify(value));
      } catch (error) {
        console.warn('[gift-basket] Trình duyệt không lưu được giỏ quà.', error?.message);
      }
    },
  };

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

  const labelNames = (attributes) => Object.entries(attributes || {})
    .filter(([key, value]) => key.startsWith(KEY.label) && String(value || '').trim())
    .map(([key]) => key.slice(KEY.label.length));

  const legacyEntry = (attributes, name) => (attributes[`${LEGACY_KEY.data}${name}`]
    ? { items: attributes[`${LEGACY_KEY.data}${name}`], card: attributes[`${LEGACY_KEY.card}${name}`] || '', shell: attributes[`${LEGACY_KEY.shell}${name}`] || '', legacy: true }
    : null);

  const hasLegacy = (attributes) => Object.keys(attributes || {}).some((key) => key.startsWith(LEGACY_KEY.data) || key.startsWith(LEGACY_KEY.card) || key.startsWith(LEGACY_KEY.shell));

  function readBaskets(cart) {
    const attributes = cart.attributes || {};
    const saved = store.read();
    return labelNames(attributes).flatMap((name) => {
      const entry = legacyEntry(attributes, name) || saved[name];
      const items = parseItems(entry?.items);
      if (!items.size) return [];
      return [{ name, items, card: entry.card || '', shell: entry.shell || '', legacy: Boolean(entry.legacy) }];
    });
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
    const attributes = { [`${KEY.label}${basket.name}`]: basket.items.size ? describe(basket, cart) : '' };
    Object.values(LEGACY_KEY).forEach((prefix) => {
      if (`${prefix}${basket.name}` in (cart.attributes || {})) attributes[`${prefix}${basket.name}`] = '';
    });
    return attributes;
  }

  function saveBaskets(baskets) {
    const saved = store.read();
    baskets.forEach((basket) => {
      if (basket.items.size) saved[basket.name] = { items: formatItems(basket.items), card: basket.card || '', shell: basket.shell || '' };
      else delete saved[basket.name];
    });
    store.write(saved);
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
    saveBaskets(baskets);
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
    const baskets = readBaskets(cart);
    const changed = fitToLines(baskets, cart);
    const legacy = hasLegacy(cart.attributes) ? baskets.filter((basket) => basket.legacy && !changed.includes(basket)) : [];
    await writeBaskets([...changed, ...legacy]);
    return changed.length + legacy.length;
  }

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function groupHead(basket, count) {
    const name = escapeHtml(basket.name);
    const hasCard = Boolean(basket.card);
    const card = escapeHtml(basket.card);
    return `<header class="fox-mini-cart__group-head">
      <div class="fox-mini-cart__group-title">
        <span class="fox-mini-cart__group-tag">Giỏ quà · ${count} món</span>
        <b>${name}</b>
      </div>
      <cart-gift-note class="fox-mini-cart__gift-note" data-basket="${name}">
        <button type="button" class="fox-mini-cart__gift-action" data-role="toggle" aria-expanded="false" title="${hasCard ? 'Sửa lời nhắn' : 'Thêm lời nhắn'}">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>
          <span>${hasCard ? 'Sửa lời nhắn' : 'Lời nhắn'}</span>
        </button>
        <button type="button" class="fox-mini-cart__gift-action fox-mini-cart__gift-action--remove" data-role="remove-basket" aria-label="Xoá giỏ ${name}" title="Xoá giỏ">
          <svg class="icon-svg" aria-hidden="true"><use xlink:href="#ic-trash"></use></svg>
        </button>
        <div class="fox-mini-cart__gift-note-form" data-role="form" hidden>
          <textarea data-role="input" rows="2" maxlength="${LIMITS.card}" aria-label="Lời nhắn thiệp cho giỏ ${name}" placeholder="Lời nhắn viết tay trên thiệp">${card}</textarea>
          <div class="fox-mini-cart__gift-note-actions">
            <button type="button" data-role="cancel">Huỷ</button>
            <button type="button" data-role="save">Lưu lời nhắn</button>
          </div>
        </div>
      </cart-gift-note>
    </header>
    <p class="fox-mini-cart__group-card" data-role="gift-card"${hasCard ? '' : ' hidden'}>Thiệp: “<span data-role="gift-card-text">${card}</span>”</p>`;
  }

  function setRowQuantity(row, quantity, basketName = '') {
    row.dataset.quantity = String(quantity);
    row.dataset.basket = basketName;
    const input = row.querySelector('[data-role="quantity"]');
    if (input) input.value = quantity;
  }

  function groupList(list, source) {
    let data = {};
    try {
      data = JSON.parse(`{${source.dataset.pairs || ''}}`);
    } catch (error) {
      return;
    }
    const baskets = readBaskets({ attributes: data });
    const saved = store.read();
    const present = new Set(labelNames(data));
    if (Object.keys(saved).some((name) => !present.has(name))) {
      store.write(Object.fromEntries(Object.entries(saved).filter(([name]) => present.has(name))));
    }
    if (!baskets.length) return;

    const rows = Array.from(list.querySelectorAll(':scope > [data-role="item"]'));
    const left = new Map(rows.map((row) => [row, Number(row.dataset.lineQuantity) || Number(row.dataset.quantity) || 0]));
    const sections = [];
    baskets.forEach((basket) => {
      const section = document.createElement('section');
      section.className = 'fox-mini-cart__group fox-mini-cart__group--basket';
      section.setAttribute('aria-label', `Giỏ quà ${basket.name}`);
      let count = 0;
      const picked = [];
      basket.items.forEach((quantity, variantId) => {
        let need = quantity;
        rows.forEach((row) => {
          if (need <= 0 || Number(row.dataset.variantId) !== variantId) return;
          const take = Math.min(need, left.get(row) || 0);
          if (take <= 0) return;
          const clone = row.cloneNode(true);
          setRowQuantity(clone, take, basket.name);
          picked.push(clone);
          left.set(row, left.get(row) - take);
          need -= take;
          count += take;
        });
      });
      if (!count) return;
      section.innerHTML = groupHead(basket, count);
      section.append(...picked);
      sections.push(section);
    });
    if (!sections.length) return;

    const loose = rows.filter((row) => left.get(row) > 0);
    loose.forEach((row) => setRowQuantity(row, left.get(row)));
    rows[0].before(...sections);
    if (loose.length) {
      const section = document.createElement('section');
      section.className = 'fox-mini-cart__group';
      section.setAttribute('aria-label', 'Sản phẩm lẻ');
      section.innerHTML = '<header class="fox-mini-cart__group-head"><b>Sản phẩm lẻ</b></header>';
      sections[sections.length - 1].after(section);
      section.append(...loose);
    }
    rows.forEach((row) => {
      if (!loose.includes(row)) row.remove();
    });
  }

  function group(scope = document) {
    scope.querySelectorAll?.('[data-gift-baskets]').forEach((source) => {
      const list = source.closest('[data-role="list"]');
      if (!list || list.dataset.giftGrouped === 'true') return;
      list.dataset.giftGrouped = 'true';
      groupList(list, source);
    });
  }

  FOX.giftBasket = {
    keys: KEY,
    basketName,
    reconcile,
    group,

    async names() {
      return readBaskets(await readCart()).map((basket) => basket.name);
    },

    create({ name, card = '', items, shell = '' }) {
      return withRefresh(async () => {
        const key = basketName(name);
        if (!key) throw new Error(MESSAGES.nameMissing);
        const cart = await readCart();
        if (labelNames(cart.attributes).includes(key)) throw new Error(MESSAGES.nameTaken(key));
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

  group();
  if (document.readyState === 'complete') reconcileOnCartPage();
  else window.addEventListener('load', reconcileOnCartPage, { once: true });
})();

