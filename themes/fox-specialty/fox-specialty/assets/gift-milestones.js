(() => {
  const FOX = (window.FOX = window.FOX || {});
  const PROPERTY = 'Quà tặng';
  const ROUTES = {
    cart: '/cart.js',
    add: '/cart/add.js',
    change: '/cart/change.js',
    checkout: '/checkout',
  };
  const SELECTORS = {
    config: '#FoxGiftMilestonesConfig',
    modal: '#FoxGiftMilestonesModal',
    open: '[data-gift-ms-open]',
    group: '[data-gift-group]',
    item: '[data-gift-item]',
    pick: '[data-gift-pick]',
    variant: '[data-gift-variant]',
    label: '[data-role="milestone-label"]',
    status: '[data-role="milestone-status"]',
  };
  const MESSAGES = {
    failed: 'Không cập nhật được quà tặng. Vui lòng thử lại.',
    notReached: (amount) => `Mua thêm ${amount} để mở quà ở mốc này.`,
    higherReached: (label) => `Bạn đã đạt mốc ${label} — quà được chọn ở mốc cao nhất.`,
    notAllowed: 'Quà này không thuộc mốc bạn đang đạt.',
    removedAll: 'Đơn hàng chưa đạt mốc quà tặng, quà đã được bỏ khỏi giỏ.',
    changedMilestone: 'Mốc quà tặng đã thay đổi, vui lòng chọn lại quà.',
    picked: 'Đã thêm quà tặng vào giỏ hàng.',
    pick: 'Chọn',
    picked_label: 'Đã chọn',
  };

  let milestones = [];
  let queue = Promise.resolve();

  async function post(url, body) {
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: new URLSearchParams(body).toString(),
    });
    if (!response.ok) {
      let message = '';
      try {
        const data = await response.json();
        message = data?.description || data?.message || '';
      } catch {}
      throw new Error(message || MESSAGES.failed);
    }
    return response.json().catch(() => null);
  }

  const money = (cents) => FOX.cart?.formatMoney?.(cents) ?? `${Math.round(cents / 100).toLocaleString('vi-VN')}₫`;

  function configure(config) {
    milestones = (config?.milestones || [])
      .map((milestone) => ({
        index: Number(milestone.index),
        price: Number(milestone.price),
        label: String(milestone.label || money(Number(milestone.price))),
        ids: new Set((milestone.ids || []).map(Number)),
      }))
      .filter((milestone) => milestone.price > 0)
      .sort((a, b) => a.price - b.price);
    return milestones.some((milestone) => milestone.ids.size) ? milestones.length : 0;
  }

  const giftMilestoneOf = (variantId) => milestones.find((milestone) => milestone.ids.has(Number(variantId))) || null;
  const isGift = (variantId) => Boolean(giftMilestoneOf(variantId));

  function evaluate(cart) {
    const gifts = [];
    let total = 0;
    (cart.items || []).forEach((item) => {
      if (isGift(item.variant_id) && Number(item.price) === 0) gifts.push({ variantId: Number(item.variant_id), quantity: Number(item.quantity) });
      else total += Number(item.line_price) || 0;
    });
    const reached = milestones.filter((milestone) => total >= milestone.price && milestone.ids.size);
    const highest = reached[reached.length - 1] || null;
    const next = milestones.find((milestone) => total < milestone.price) || null;
    return { total, gifts, highest, next };
  }

  function plan(cart) {
    const { gifts, highest } = evaluate(cart);
    const changes = [];
    let kept = false;
    gifts.forEach((gift) => {
      const allowed = Boolean(highest?.ids.has(gift.variantId));
      if (allowed && !kept) {
        kept = true;
        if (gift.quantity !== 1) changes.push({ variantId: gift.variantId, quantity: 1 });
        return;
      }
      changes.push({ variantId: gift.variantId, quantity: 0 });
    });
    const removedAll = gifts.length > 0 && !kept;
    return { changes, reason: removedAll ? (highest ? 'changedMilestone' : 'removedAll') : null };
  }

  async function readCart() {
    const response = await fetch(ROUTES.cart, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(MESSAGES.failed);
    return response.json();
  }

  const setQuantity = (variantId, quantity) => post(ROUTES.change, { id: variantId, quantity });

  async function applyChanges(changes) {
    for (const change of changes) await setQuantity(change.variantId, change.quantity);
  }

  function exclusive(task) {
    const next = queue.then(task, task);
    queue = next.catch(() => {});
    return next;
  }

  const validate = ({ notify = true, refresh = true } = {}) =>
    exclusive(async () => {
      if (!milestones.some((milestone) => milestone.ids.size)) return 0;
      const { changes, reason } = plan(await readCart());
      if (!changes.length) return 0;
      await applyChanges(changes);
      if (notify && reason) FOX.toast?.info?.(MESSAGES[reason]);
      if (refresh) await FOX.cart?.refresh?.().catch(() => {});
      return changes.length;
    });

  const select = (variantId) =>
    exclusive(async () => {
      const id = Number(variantId);
      const cart = await readCart();
      const { highest, gifts } = evaluate(cart);
      if (!highest || !highest.ids.has(id)) throw new Error(MESSAGES.notAllowed);
      try {
        const existing = gifts.find((gift) => gift.variantId === id);
        if (!existing) await post(ROUTES.add, { id, quantity: 1, [`properties[${PROPERTY}]`]: `Mốc ${highest.label}` });
        else if (existing.quantity !== 1) await setQuantity(id, 1);
        await applyChanges(gifts.filter((gift) => gift.variantId !== id).map((gift) => ({ variantId: gift.variantId, quantity: 0 })));
      } finally {
        await FOX.cart?.refresh?.().catch(() => {});
      }
      return id;
    });

  const remove = () =>
    exclusive(async () => {
      const { gifts } = evaluate(await readCart());
      try {
        await applyChanges(gifts.map((gift) => ({ variantId: gift.variantId, quantity: 0 })));
      } finally {
        await FOX.cart?.refresh?.().catch(() => {});
      }
    });

  FOX.giftMilestones = { property: PROPERTY, configure, evaluate, plan, validate, select, remove, isGift };

  if (typeof document === 'undefined' || !document.querySelector) return;

  function readConfig() {
    const node = document.querySelector(SELECTORS.config);
    if (!node) return 0;
    try {
      return configure(JSON.parse(node.textContent));
    } catch {
      return 0;
    }
  }

  async function markPicked(modal) {
    let cart;
    try {
      cart = await readCart();
    } catch {
      return;
    }
    const inCart = new Set((cart.items || []).map((item) => Number(item.variant_id)));
    modal.querySelectorAll(SELECTORS.item).forEach((item) => {
      const select = item.querySelector(SELECTORS.variant);
      const button = item.querySelector(SELECTORS.pick);
      const options = select ? Array.from(select.options).map((option) => Number(option.value)) : [Number(button.dataset.variantId)];
      const picked = options.find((id) => inCart.has(id));
      if (picked && select) select.value = String(picked);
      if (picked) button.dataset.variantId = String(picked);
      item.classList.toggle('is-picked', Boolean(picked));
      if (item.classList.contains('is-sold-out')) return;
      button.disabled = modal.classList.contains('is-locked') && !picked;
      button.textContent = picked ? MESSAGES.picked_label : MESSAGES.pick;
    });
  }

  async function openMilestone(index, trigger) {
    const modal = document.querySelector(SELECTORS.modal);
    if (!modal) return;
    let state;
    try {
      state = evaluate(await readCart());
    } catch {
      FOX.toast?.error?.(MESSAGES.failed);
      return;
    }
    const target = milestones.find((milestone) => milestone.index === Number(index));
    if (!target) return;
    let blocked = '';
    if (state.total < target.price) blocked = MESSAGES.notReached(money(target.price - state.total));
    else if (!target.ids.size) blocked = '';
    else if (state.highest && state.highest.index !== target.index) blocked = MESSAGES.higherReached(state.highest.label);
    const status = modal.querySelector(SELECTORS.status);
    if (status) {
      status.textContent = blocked;
      status.hidden = !blocked;
    }
    modal.classList.toggle('is-locked', Boolean(blocked));
    modal.querySelectorAll(SELECTORS.group).forEach((group) => {
      group.hidden = Number(group.dataset.giftGroup) !== target.index;
    });
    const label = modal.querySelector(SELECTORS.label);
    if (label) label.textContent = `Mốc ${target.label}`;
    await markPicked(modal);
    modal.open?.(trigger);
  }

  async function pick(button) {
    const modal = document.querySelector(SELECTORS.modal);
    const item = button.closest(SELECTORS.item);
    if (item?.classList.contains('is-picked')) {
      button.disabled = true;
      try {
        await remove();
        modal?.close?.('removed');
      } catch (error) {
        FOX.toast?.error?.(error?.message || MESSAGES.failed);
      } finally {
        button.disabled = false;
      }
      return;
    }
    button.disabled = true;
    try {
      await select(button.dataset.variantId);
      FOX.toast?.success?.(MESSAGES.picked);
      modal?.close?.('picked');
    } catch (error) {
      FOX.toast?.error?.(error?.message || MESSAGES.failed);
    } finally {
      button.disabled = false;
    }
  }

  function isCheckoutLink(target) {
    const link = target.closest?.('a[href]');
    if (!link || link.closest('cart-root')) return false;
    return new URL(link.href, window.location.href).pathname === ROUTES.checkout;
  }

  function bind() {
    document.addEventListener('click', (event) => {
      const opener = event.target.closest?.(SELECTORS.open);
      if (opener) {
        event.preventDefault();
        openMilestone(opener.dataset.giftMsOpen, opener);
        return;
      }
      const button = event.target.closest?.(SELECTORS.pick);
      if (button) {
        event.preventDefault();
        pick(button);
        return;
      }
      if (isCheckoutLink(event.target)) {
        event.preventDefault();
        validate({ refresh: false }).catch(() => {}).finally(() => window.location.assign(ROUTES.checkout));
      }
    });
    document.addEventListener('change', (event) => {
      const select = event.target.closest?.(SELECTORS.variant);
      if (!select) return;
      const button = select.closest(SELECTORS.item)?.querySelector(SELECTORS.pick);
      if (button) button.dataset.variantId = select.value;
    });
    document.addEventListener(FOX.cart?.events?.changed || 'cart:changed', () => {
      validate().catch((error) => console.warn('[gift-milestones] Không kiểm tra được quà tặng.', error?.message));
    });
    (FOX.cartCheckoutHooks = FOX.cartCheckoutHooks || []).push(() => validate({ refresh: false }));
  }

  function start() {
    if (!readConfig()) return;
    bind();
    validate().catch(() => {});
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
