(() => {
  const FOX = window.FOX || {};
  const promotion = FOX.promotion;
  if (!promotion || promotion.app !== 'combo') return;

  const TEXT = {
    heading: 'Mua combo tiết kiệm hơn',
    current: 'Đang xem',
    total: 'Tổng combo',
    save: 'Tiết kiệm',
    add: 'Thêm combo vào giỏ',
    adding: 'Đang thêm…',
    soldOut: 'Combo tạm hết hàng',
    itemSoldOut: 'Hết hàng',
    variant: 'Phân loại',
    failed: 'Không thêm được combo, vui lòng thử lại.',
  };

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const money = (cents) => (typeof FOX.cart?.formatMoney === 'function' ? FOX.cart.formatMoney(cents) : String(Math.round(cents / 100)));
  const toCents = (value) => Math.round(Number(value) * 100) || 0;

  function comboPrice(price, rule) {
    if (rule.none_promotion) return price;
    const value = Number(rule.promotion_value) || 0;
    switch (Number(rule.type)) {
      case 1: return Math.max(0, price - toCents(value));
      case 2: return Math.max(0, Math.round(price - (price * value) / 100));
      default: return Math.max(0, toCents(value));
    }
  }

  function buildRows(combo, data) {
    const rows = [];
    for (const rule of combo.recommendeds || []) {
      const product = data[String(rule.product_id)];
      if (!product) return null;
      if (rule.is_apply_by_variant) {
        const applied = Array.isArray(rule.apply_productvariants) ? rule.apply_productvariants : [];
        if (!applied.length) return null;
        for (const entry of applied) {
          const variant = product.variants.find((item) => Number(item.id) === Number(entry?.id));
          if (!variant) return null;
          rows.push({
            product,
            variants: [variant],
            rule: { type: entry.type ?? rule.type, promotion_value: entry.promotion_value ?? rule.promotion_value, none_promotion: rule.none_promotion },
            quantity: Number(entry.qty || rule.quantity) || 1,
          });
        }
      } else {
        rows.push({ product, variants: product.variants, rule, quantity: Number(rule.quantity) || 1 });
      }
    }
    return rows.length ? rows : null;
  }

  const firstAvailable = (variants) => variants.find((variant) => variant.available) || variants[0];

  const CHEVRON = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="m7 10 5 5 5-5z"/></svg>';
  const CHECK = '<svg class="fox-combo__option-check" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';

  const handleize = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const isColorOption = (name) => /mau|color/.test(handleize(name));

  function optionsFor(row) {
    const options = row.product.options;
    if (row.variants.length < 2 || !Array.isArray(options) || !options.length) return null;
    return options.map((option, index) => ({
      name: option.name,
      color: isColorOption(option.name),
      values: (option.values || []).filter((value) => row.variants.some((variant) => variant.options?.[index] === value)),
    }));
  }

  function pickerHtml(row, index, selected) {
    const options = optionsFor(row);
    if (!options) {
      const title = row.variants[0].title;
      return title && title !== 'Default Title' ? `<span class="fox-combo__fixed-variant">${escapeHtml(title)}</span>` : '';
    }
    const uid = Math.random().toString(36).slice(2, 8);
    return `<div class="fox-combo__options" data-combo-picker="${index}">${options.map((option, optionIndex) => {
      const current = selected.options?.[optionIndex] ?? option.values[0];
      const menuId = `fox-combo-menu-${uid}-${index}-${optionIndex}`;
      return `<div class="fox-combo__option-group" data-option-index="${optionIndex}" data-value="${escapeHtml(current)}">
        <span class="fox-combo__label" id="${menuId}-label">${escapeHtml(option.name)}</span>
        <button type="button" class="fox-combo__trigger" data-combo-toggle aria-haspopup="listbox" aria-expanded="false" aria-controls="${menuId}" aria-labelledby="${menuId}-label ${menuId}-value">
          <span class="fox-combo__trigger-value" id="${menuId}-value" data-combo-value>${escapeHtml(current)}</span>
          ${CHEVRON}
        </button>
        <div class="fox-combo__menu" id="${menuId}" role="listbox" aria-label="${escapeHtml(option.name)}" hidden>
          ${option.values.map((value) => `<button type="button" class="fox-combo__option${value === current ? ' is-active' : ''}" role="option" data-value="${escapeHtml(value)}" aria-selected="${value === current}">
            ${option.color ? `<span class="fox-combo__dot fox-color--${handleize(value)}" aria-hidden="true"></span>` : ''}
            <span class="fox-combo__option-label">${escapeHtml(value)}</span>
            ${CHECK}
          </button>`).join('')}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function rowHtml(row, index, currentId) {
    const selected = firstAvailable(row.variants);
    const isCurrent = Number(row.product.id) === Number(currentId);
    return `<li class="fox-combo__item" data-combo-row="${index}">
      <a class="fox-combo__thumb" href="${escapeHtml(row.product.url)}"><img src="${escapeHtml(selected.image || row.product.image || '')}" alt="" width="56" height="70" loading="lazy" decoding="async" data-combo-image></a>
      <div class="fox-combo__info">
        <a class="fox-combo__name" href="${escapeHtml(row.product.url)}">${row.quantity} × ${escapeHtml(row.product.title)}</a>
        ${isCurrent ? `<span class="fox-combo__current">${TEXT.current}</span>` : ''}
        ${pickerHtml(row, index, selected)}
        <p class="fox-combo__soldout" data-combo-soldout hidden>${TEXT.itemSoldOut}</p>
      </div>
      <p class="fox-combo__prices"><strong data-combo-price></strong><del data-combo-original></del></p>
    </li>`;
  }

  function comboHtml(combo, rows, currentId, index) {
    const bodyId = `fox-combo-body-${Math.random().toString(36).slice(2, 8)}-${index}`;
    const open = index === 0;
    const name = combo.name_combo ? escapeHtml(combo.name_combo) : `Combo ${index + 1}`;
    return `<section class="fox-combo" data-combo="${index}">
      <h3 class="fox-combo__head">
        <button type="button" class="fox-combo__toggle" data-combo-section-toggle aria-expanded="${open}" aria-controls="${bodyId}">
          <span class="fox-combo__name-combo">${name}</span>
          <strong class="fox-combo__head-total" data-combo-total-head></strong>
          ${CHEVRON}
        </button>
      </h3>
      <div class="fox-combo__body" id="${bodyId}"${open ? '' : ' hidden'}>
        <ul class="fox-combo__list">${rows.map((row, rowIndex) => rowHtml(row, rowIndex, currentId)).join('')}</ul>
        <div class="fox-combo__footer">
          <p class="fox-combo__total"><span>${TEXT.total}</span><strong data-combo-total></strong></p>
          <p class="fox-combo__save" data-combo-save-row>${TEXT.save} <strong data-combo-save></strong></p>
          <p class="fox-combo__status" data-combo-status hidden>${TEXT.soldOut}</p>
          <button type="button" class="btn btn-primary fox-combo__add" button-effect data-combo-add>
            <span class="btn__label" data-combo-add-label>${TEXT.add}</span>
            <span data-btn-effect-span aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </section>`;
  }

  const groupValues = (picker) => [...picker.querySelectorAll('[data-option-index]')].map((group) => group.dataset.value);
  const matchVariant = (row, values) => row.variants.find((variant) => values.every((value, index) => variant.options?.[index] === value)) || null;

  function selection(section, rows) {
    return rows.map((row, index) => {
      const picker = section.querySelector(`[data-combo-picker="${index}"]`);
      const variant = picker ? matchVariant(row, groupValues(picker)) : firstAvailable(row.variants);
      return { row, variant: variant || firstAvailable(row.variants), exact: Boolean(variant) };
    });
  }

  function closeMenus(scope, except = null) {
    scope.querySelectorAll('[data-option-index]').forEach((group) => {
      if (group === except) return;
      group.querySelector('.fox-combo__menu').hidden = true;
      group.querySelector('[data-combo-toggle]').setAttribute('aria-expanded', 'false');
    });
  }

  function syncPicker(picker, row) {
    const values = groupValues(picker);
    picker.querySelectorAll('[data-option-index]').forEach((group) => {
      const optionIndex = Number(group.dataset.optionIndex);
      group.querySelector('[data-combo-value]').textContent = group.dataset.value;
      group.querySelectorAll('.fox-combo__option').forEach((item) => {
        const value = item.dataset.value;
        const active = value === group.dataset.value;
        const anyAvailable = row.variants.some((variant) => variant.available && variant.options?.[optionIndex] === value);
        const fitsCurrent = row.variants.some((variant) => variant.available && variant.options?.every((option, index) => (index === optionIndex ? option === value : option === values[index])));
        item.classList.toggle('is-active', active);
        item.classList.toggle('is-dim', anyAvailable && !fitsCurrent);
        item.setAttribute('aria-selected', String(active));
        item.disabled = !anyAvailable;
      });
    });
  }

  function choose(picker, group, option, row) {
    const optionIndex = Number(group.dataset.optionIndex);
    group.dataset.value = option.dataset.value;
    const values = groupValues(picker);
    const exact = matchVariant(row, values);
    if (!exact || !exact.available) {
      const score = (variant) => variant.options.filter((value, index) => value === values[index]).length;
      const best = row.variants
        .filter((variant) => variant.available && variant.options?.[optionIndex] === option.dataset.value)
        .sort((a, b) => score(b) - score(a))[0];
      if (best) {
        picker.querySelectorAll('[data-option-index]').forEach((item) => { item.dataset.value = best.options[Number(item.dataset.optionIndex)]; });
      }
    }
    syncPicker(picker, row);
    group.querySelector('.fox-combo__menu').hidden = true;
    const toggle = group.querySelector('[data-combo-toggle]');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }

  function refresh(section, rows) {
    let total = 0;
    let original = 0;
    let allAvailable = true;
    selection(section, rows).forEach(({ row, variant, exact }, index) => {
      const node = section.querySelector(`[data-combo-row="${index}"]`);
      const unit = comboPrice(variant.price, row.rule);
      const lineCombo = unit * row.quantity;
      const lineOriginal = variant.price * row.quantity;
      const buyable = exact && variant.available;
      total += lineCombo;
      original += lineOriginal;
      if (!buyable) allAvailable = false;
      node.querySelector('[data-combo-price]').textContent = money(lineCombo);
      const del = node.querySelector('[data-combo-original]');
      del.textContent = lineOriginal > lineCombo ? money(lineOriginal) : '';
      del.hidden = !(lineOriginal > lineCombo);
      node.querySelector('[data-combo-soldout]').hidden = buyable;
      node.classList.toggle('is-soldout', !buyable);
      if (variant.image) node.querySelector('[data-combo-image]').src = variant.image;
    });
    section.querySelector('[data-combo-total]').textContent = money(total);
    const headTotal = section.querySelector('[data-combo-total-head]');
    if (headTotal) headTotal.textContent = money(total);
    section.querySelector('[data-combo-save]').textContent = money(Math.max(0, original - total));
    section.querySelector('[data-combo-save-row]').hidden = !(original > total);
    section.querySelector('[data-combo-status]').hidden = allAvailable;
    section.querySelector('[data-combo-add]').disabled = !allAvailable;
  }

  async function addCombo(section, rows) {
    const button = section.querySelector('[data-combo-add]');
    const label = section.querySelector('[data-combo-add-label]');
    const items = selection(section, rows).map(({ row, variant }) => ({ variantId: variant.id, quantity: row.quantity }));
    if (items.some((item) => !item.variantId) || !FOX.cart?.addMany) return;
    button.disabled = true;
    label.textContent = TEXT.adding;
    FOX.cart.progress?.start();
    try {
      const result = await FOX.cart.addMany(items);
      if (!result || result.added !== items.length) throw new Error(TEXT.failed);
    } catch (error) {
      FOX.toast?.error?.(error?.message || TEXT.failed);
    } finally {
      FOX.cart.progress?.done();
      label.textContent = TEXT.add;
      refresh(section, rows);
    }
  }

  async function render(host) {
    const productId = host.dataset.productId;
    const combos = await promotion.programs(productId);
    if (!combos.length) return false;
    const ids = combos.flatMap((combo) => (combo.recommendeds || []).map((rule) => rule.product_id));
    const data = await promotion.products(ids);
    const built = combos.map((combo) => ({ combo, rows: buildRows(combo, data) })).filter((entry) => entry.rows);
    if (!built.length) return false;

    const listId = `fox-promotion-list-${Math.random().toString(36).slice(2, 8)}`;
    host.innerHTML = `<div class="fox-promotion fox-promotion--combo">
      <button type="button" class="fox-promotion__toggle" data-promotion-toggle aria-expanded="true" aria-controls="${listId}">
        <span class="fox-promotion__heading">${TEXT.heading}</span>
        <span class="fox-promotion__count">${built.length} combo</span>
        ${CHEVRON}
      </button>
      <div class="fox-promotion__list" id="${listId}">
        ${built.map((entry, index) => comboHtml(entry.combo, entry.rows, productId, index)).join('')}
      </div>
    </div>`;

    host.querySelector('[data-promotion-toggle]').addEventListener('click', (event) => {
      const toggle = event.currentTarget;
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      host.querySelector(`#${listId}`).hidden = !open;
      if (!open) closeMenus(host);
    });

    built.forEach((entry, index) => {
      const section = host.querySelector(`[data-combo="${index}"]`);
      section.querySelectorAll('[data-combo-picker]').forEach((picker) => syncPicker(picker, entry.rows[Number(picker.dataset.comboPicker)]));
      refresh(section, entry.rows);
      section.addEventListener('click', (event) => {
        const sectionToggle = event.target.closest('[data-combo-section-toggle]');
        if (sectionToggle) {
          const open = sectionToggle.getAttribute('aria-expanded') !== 'true';
          sectionToggle.setAttribute('aria-expanded', String(open));
          section.querySelector('.fox-combo__body').hidden = !open;
          if (!open) closeMenus(section);
          return;
        }
        const toggle = event.target.closest('[data-combo-toggle]');
        if (toggle) {
          const group = toggle.closest('[data-option-index]');
          const menu = group.querySelector('.fox-combo__menu');
          const open = menu.hidden;
          closeMenus(host, group);
          menu.hidden = !open;
          toggle.setAttribute('aria-expanded', String(open));
          if (open) (menu.querySelector('.fox-combo__option.is-active:not(:disabled)') || menu.querySelector('.fox-combo__option:not(:disabled)'))?.focus();
          return;
        }
        const option = event.target.closest('.fox-combo__option');
        if (option && !option.disabled) {
          const picker = option.closest('[data-combo-picker]');
          choose(picker, option.closest('[data-option-index]'), option, entry.rows[Number(picker.dataset.comboPicker)]);
          refresh(section, entry.rows);
        }
      });
      section.querySelector('[data-combo-add]').addEventListener('click', () => addCombo(section, entry.rows));
    });

    const onOutside = (event) => {
      if (!host.isConnected) {
        document.removeEventListener('click', onOutside, true);
        document.removeEventListener('keydown', onEscape);
        return;
      }
      if (!host.contains(event.target)) closeMenus(host);
    };
    const onEscape = (event) => {
      if (event.key === 'Escape' && host.querySelector('.fox-combo__menu:not([hidden])')) {
        event.stopPropagation();
        closeMenus(host);
      }
    };
    document.addEventListener('click', onOutside, true);
    document.addEventListener('keydown', onEscape);
    return true;
  }

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  async function perSetQuantities(group) {
    const tag = String(group[0].item.properties.Combo);
    const name = tag.slice(tag.indexOf('-') + 1).trim();
    const fallback = () => {
      const divisor = group.reduce((acc, entry) => gcd(acc, entry.item.quantity), 0) || 1;
      return new Map(group.map((entry) => [entry.index, Math.max(1, entry.item.quantity / divisor)]));
    };
    const combos = await promotion.programs(group[0].item.product_id);
    const combo = combos.find((entry) => String(entry.name_combo || '').trim() === name);
    if (!combo) return fallback();
    const result = new Map();
    for (const entry of group) {
      const rule = (combo.recommendeds || []).find((item) => Number(item.product_id) === Number(entry.item.product_id));
      if (!rule) return fallback();
      const byVariant = rule.is_apply_by_variant
        ? (rule.apply_productvariants || []).find((item) => Number(item?.id) === Number(entry.item.variant_id))
        : null;
      result.set(entry.index, Math.max(1, Number(byVariant?.qty || rule.quantity) || 1));
    }
    return result;
  }

  async function planQuantity(line, quantity) {
    const response = await fetch('/cart.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const cart = await response.json();
    const target = cart.items?.[Number(line) - 1];
    const tag = target?.properties?.Combo;
    if (!tag) return null;
    if (Number(quantity) > Number(target.quantity)) return null;
    const group = cart.items.map((item, index) => ({ item, index })).filter((entry) => entry.item.properties?.Combo === tag);
    if (group.length < 2) return null;
    const perSet = await perSetQuantities(group);
    const sets = Math.max(0, Math.round(Number(quantity) / perSet.get(Number(line) - 1)));
    return cart.items.map((item, index) => (perSet.has(index) ? sets * perSet.get(index) : item.quantity));
  }

  promotion.register('combo', {
    render,
    planQuantity,
    handleAdd: (item, addLine) => addLine(item.variantId, item.quantity, item.properties),
  });
})();
