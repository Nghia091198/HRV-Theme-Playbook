(() => {
  const FOX = window.FOX || {};
  const promotion = FOX.promotion;
  if (!promotion || promotion.app !== 'buyxgety') return;
  const picker = promotion.picker;

  const TEXT = {
    heading: 'Quà tặng khi mua',
    only: 'Chỉ mua sản phẩm này',
    soldOut: 'Quà tặng đã hết. Hẹn bạn ở chương trình sau nhé!',
    variantSoldOut: 'Phân loại này đã hết quà',
    gift: (x, y) => `Mua ${x} tặng ${y}`,
    discount: (x, value) => `Mua ${x} giảm ${value}`,
    confirmTitle: 'Chưa đủ số lượng nhận quà',
    confirmText: (x, title) => `Mua tối thiểu ${x} sản phẩm ${title} để nhận quà. Bạn vẫn muốn thêm vào giỏ?`,
    confirmYes: 'Vẫn thêm vào giỏ',
    confirmNo: 'Ở lại trang',
    cancelled: 'Đã huỷ thêm vào giỏ.',
    giftFailed: 'Đã thêm sản phẩm nhưng không thêm được quà tặng.',
  };

  const hosts = new Set();
  const GIFT_TYPE = 3;
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const money = (cents) => (typeof FOX.cart?.formatMoney === 'function' ? FOX.cart.formatMoney(cents) : String(Math.round(cents / 100)));
  const toCents = (value) => Math.round(Number(value) * 100) || 0;
  const isFree = (rule) => Number(rule.type) === GIFT_TYPE || Number(rule.percent) === 100;

  function giftPrice(price, rule) {
    if (isFree(rule)) return 0;
    if (rule.percent != null && rule.percent !== '') return Math.max(0, Math.round(price * (1 - Number(rule.percent) / 100)));
    return Math.max(0, price - toCents(rule.amount));
  }

  function ruleLabel(rule) {
    if (isFree(rule)) return TEXT.gift(rule.buy, rule.gift);
    const value = rule.percent != null && rule.percent !== '' ? `${rule.percent}%` : money(toCents(rule.amount));
    return TEXT.discount(rule.buy, value);
  }

  const makeRule = (entry, fallbackType) => ({
    buy: Math.max(1, Number(entry.quantity) || 1),
    gift: Math.max(1, Number(entry.apply_quantity) || 1),
    percent: entry.percent,
    amount: entry.amount,
    type: entry.type ?? fallbackType,
  });

  const ruleKey = (rule) => [rule.buy, rule.gift, rule.percent ?? '', rule.amount ?? '', rule.type ?? ''].join('|');

  function buildOptions(programs, data) {
    const options = [];
    for (const program of programs) {
      const product = data[String(program.product_id)];
      if (!product) continue;
      const groups = new Map();
      const assign = (variantId, rule) => {
        const key = ruleKey(rule);
        if (!groups.has(key)) groups.set(key, { rule, ids: new Set() });
        groups.get(key).ids.add(String(variantId));
      };
      if (program.is_apply_variant) {
        (program.apply_variants || []).forEach((entry) => assign(entry.variant_id, makeRule(entry, program.type)));
      } else {
        const ids = Array.isArray(program.variant_ids) && program.variant_ids.length ? program.variant_ids : product.variants.map((variant) => variant.id);
        const rule = makeRule(program, program.type);
        ids.forEach((id) => assign(id, rule));
      }
      for (const { rule, ids } of groups.values()) {
        const variants = product.variants.filter((variant) => ids.has(String(variant.id)));
        if (!variants.some((variant) => variant.available)) continue;
        options.push({ product, variants, rules: new Map(variants.map((variant) => [String(variant.id), rule])) });
      }
    }
    return options;
  }

  function optionHtml(option, index, name, checked) {
    const selected = picker.firstAvailable(option.variants);
    const inputId = `${name}-${index}`;
    return `<div class="fox-gift__option" data-gift-option="${index}">
      <input type="radio" id="${inputId}" name="${name}" value="${index}"${checked ? ' checked' : ''}>
      <img class="fox-gift__thumb" src="${escapeHtml(selected.image || option.product.image || '')}" alt="" width="48" height="60" loading="lazy" decoding="async" data-gift-image>
      <div class="fox-gift__info">
        <label class="fox-gift__rule" for="${inputId}" data-gift-rule></label>
        <label class="fox-gift__name" for="${inputId}">${escapeHtml(option.product.title)}</label>
        ${picker.html(option.product, option.variants, selected)}
        <p class="fox-gift__note" data-gift-note hidden>${TEXT.variantSoldOut}</p>
      </div>
      <span class="fox-gift__prices"><strong data-gift-price></strong><del data-gift-original></del></span>
    </div>`;
  }

  function current(node, option) {
    const variant = picker.read(node.querySelector('[data-variant-picker]'), option.variants) || picker.firstAvailable(option.variants);
    return { variant, rule: option.rules.get(String(variant.id)) };
  }

  function refresh(node, option) {
    const { variant, rule } = current(node, option);
    const price = giftPrice(variant.price, rule);
    node.querySelector('[data-gift-rule]').textContent = ruleLabel(rule);
    node.querySelector('[data-gift-price]').textContent = money(price);
    const del = node.querySelector('[data-gift-original]');
    del.textContent = variant.price > price ? money(variant.price) : '';
    del.hidden = !(variant.price > price);
    node.querySelector('[data-gift-note]').hidden = variant.available;
    node.classList.toggle('is-soldout', !variant.available);
    if (variant.image) node.querySelector('[data-gift-image]').src = variant.image;
  }

  async function render(host) {
    const programs = await promotion.programs(host.dataset.productId);
    if (!programs.length) return false;
    const data = await promotion.products(programs.map((program) => program.product_id));
    const options = buildOptions(programs, data);
    const name = `fox-gift-${Math.random().toString(36).slice(2, 8)}`;
    const listId = `${name}-list`;
    const chevron = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="m7 10 5 5 5-5z"/></svg>';
    host.giftOptions = options;
    host.innerHTML = `<div class="fox-promotion fox-promotion--gift">
      <button type="button" class="fox-promotion__toggle" data-promotion-toggle aria-expanded="true" aria-controls="${listId}">
        <span class="fox-promotion__heading">${TEXT.heading}</span>
        ${options.length ? `<span class="fox-promotion__count">${options.length} lựa chọn</span>` : ''}
        ${chevron}
      </button>
      <div class="fox-promotion__list" id="${listId}">
      ${options.length
        ? `<div class="fox-gift__list" role="radiogroup" aria-label="${TEXT.heading}">
            ${options.map((option, index) => optionHtml(option, index, name, index === 0)).join('')}
            <label class="fox-gift__option fox-gift__option--none"><input type="radio" name="${name}" value="none"><span class="fox-gift__info"><span class="fox-gift__name">${TEXT.only}</span></span></label>
          </div>`
        : `<p class="fox-gift__empty">${TEXT.soldOut}</p>`}
      </div>
    </div>`;

    host.querySelector('[data-promotion-toggle]').addEventListener('click', (event) => {
      const toggle = event.currentTarget;
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      host.querySelector(`#${listId}`).hidden = !open;
      if (!open) picker.close(host);
    });

    host.querySelectorAll('[data-gift-option]').forEach((node) => refresh(node, options[Number(node.dataset.giftOption)]));
    const optionFor = (pickerNode) => options[Number(pickerNode.closest('[data-gift-option]').dataset.giftOption)];
    picker.bind(host, (pickerNode) => optionFor(pickerNode).variants, (pickerNode) => {
      const node = pickerNode.closest('[data-gift-option]');
      node.querySelector('input[type="radio"]').checked = true;
      refresh(node, optionFor(pickerNode));
    });
    host.addEventListener('click', (event) => {
      const node = event.target.closest('[data-gift-option]');
      if (node && !event.target.closest('[data-variant-picker], input, label')) node.querySelector('input[type="radio"]').checked = true;
    });
    hosts.add(host);
    return true;
  }

  function selectedGift(variantId) {
    for (const host of hosts) {
      if (!host.isConnected) { hosts.delete(host); continue; }
      const ids = String(host.dataset.variantIds || '').split(',');
      if (!ids.includes(String(variantId))) continue;
      const checked = host.querySelector('input[type="radio"]:checked');
      if (!checked || checked.value === 'none') return { host, gift: null };
      const node = checked.closest('[data-gift-option]');
      const option = host.giftOptions?.[Number(checked.value)];
      if (!node || !option) return { host, gift: null };
      const { variant, rule } = current(node, option);
      return { host, gift: variant.available ? { variant, rule } : null };
    }
    return null;
  }

  function confirmAdd(rule, title) {
    return new Promise((resolve) => {
      const dialog = document.createElement('dialog');
      dialog.className = 'fox-gift-confirm';
      dialog.setAttribute('aria-labelledby', 'fox-gift-confirm-title');
      dialog.innerHTML = `<form method="dialog" class="fox-gift-confirm__panel">
        <p class="fox-gift-confirm__title" id="fox-gift-confirm-title">${TEXT.confirmTitle}</p>
        <p class="fox-gift-confirm__text">${escapeHtml(TEXT.confirmText(rule.buy, title))}</p>
        <div class="fox-gift-confirm__actions">
          <button value="no" class="btn btn-secondary" button-effect><span class="btn__label">${TEXT.confirmNo}</span><span data-btn-effect-span aria-hidden="true"></span></button>
          <button value="yes" class="btn btn-primary" button-effect><span class="btn__label">${TEXT.confirmYes}</span><span data-btn-effect-span aria-hidden="true"></span></button>
        </div>
      </form>`;
      dialog.addEventListener('close', () => { resolve(dialog.returnValue === 'yes'); dialog.remove(); });
      dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close('no'); });
      document.body.append(dialog);
      dialog.showModal();
    });
  }

  async function handleAdd(item, addLine) {
    const found = selectedGift(item.variantId);
    if (!found?.gift) return addLine(item.variantId, item.quantity, item.properties);
    const { gift, host } = found;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const sets = Math.floor(quantity / gift.rule.buy);
    const saved = { gift: gift.variant.id, buy: gift.rule.buy, giftQty: gift.rule.gift, type: Number(gift.rule.type) };
    if (sets < 1) {
      const proceed = await confirmAdd(gift.rule, host.dataset.productTitle || '');
      if (!proceed) throw promotion.handled(new Error(TEXT.cancelled));
      promotion.storage.set(item.variantId, saved);
      return addLine(item.variantId, quantity, item.properties);
    }
    const result = await addLine(item.variantId, quantity, item.properties);
    promotion.storage.set(item.variantId, saved);
    try {
      await addLine(gift.variant.id, sets * gift.rule.gift);
    } catch (error) {
      FOX.toast?.error?.(TEXT.giftFailed);
    }
    return result;
  }

  async function planQuantity(line, quantity) {
    const response = await fetch('/cart.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const cart = await response.json();
    const target = cart.items?.[Number(line) - 1];
    if (!target || Number(target.price) === 0) return null;
    const rule = promotion.storage.get(target.variant_id);
    const increase = Number(quantity) - Number(target.quantity);
    const isGiftMain = rule && Number(rule.type) === GIFT_TYPE;
    if (increase > 0 && target.properties?.BuyXGetY && !isGiftMain) {
      return { addLine: { variantId: target.variant_id, quantity: increase } };
    }
    if (!isGiftMain) return null;
    const giftIndex = cart.items.findIndex((item, index) => index !== Number(line) - 1 && Number(item.variant_id) === Number(rule.gift) && Number(item.price) === 0);
    if (giftIndex < 0) return null;
    const newQuantity = Math.max(0, Number(quantity) || 0);
    const giftQuantity = Math.floor(newQuantity / rule.buy) * rule.giftQty;
    return cart.items.map((item, index) => {
      if (index === Number(line) - 1) return newQuantity;
      if (index === giftIndex) return giftQuantity;
      return item.quantity;
    });
  }

  promotion.register('buyxgety', { render, handleAdd, planQuantity });
})();
