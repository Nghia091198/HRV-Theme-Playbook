(() => {
  const FOX = (window.FOX = window.FOX || {});
  const APP = FOX.config?.app?.promotion || 'none';
  if (APP === 'none') return;

  const ENDPOINTS = {
    combo: 'https://combo-omni.haravan.com/js/list_recommendeds?product_id=',
    buyxgety: 'https://buyxgety-omni.haravan.com/js/recommendeds?product_id=',
  };
  const DATA_VIEW = 'datacombo';
  const TIMEOUT = 4000;
  const RETRIES = 1;
  const STORAGE_KEY = 'fox-promotion';

  const programCache = new Map();
  const productCache = new Map();
  const modules = {};

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function fetchJSON(url, attempt = 0) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    try {
      const response = await fetch(url, { signal: controller.signal, credentials: url.startsWith('/') ? 'same-origin' : 'omit' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      return JSON.parse(text);
    } catch (error) {
      if (attempt < RETRIES && error?.name !== 'AbortError') {
        await wait(600);
        return fetchJSON(url, attempt + 1);
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  function programs(productId) {
    const id = String(productId || '');
    if (!id || !ENDPOINTS[APP]) return Promise.resolve([]);
    if (!programCache.has(id)) {
      const request = fetchJSON(`${ENDPOINTS[APP]}${encodeURIComponent(id)}`)
        .then((data) => {
          if (APP === 'combo') return Array.isArray(data) ? data : [];
          return Array.isArray(data?.recommendeds) ? data.recommendeds : [];
        })
        .catch((error) => {
          console.warn('[FOX.promotion] Không lấy được chương trình, bỏ qua khuyến mãi.', error?.message);
          return [];
        });
      programCache.set(id, request);
    }
    return programCache.get(id);
  }

  async function products(ids) {
    const unique = [...new Set(ids.map(String).filter(Boolean))];
    const missing = unique.filter((id) => !productCache.has(id));
    if (missing.length) {
      const query = `filter=((id:product=${missing.join(')||(id:product=')}))`;
      const request = fetchJSON(`/search?q=${encodeURIComponent(query)}&view=${DATA_VIEW}`).catch((error) => {
        console.warn('[FOX.promotion] Không lấy được dữ liệu sản phẩm.', error?.message);
        return {};
      });
      missing.forEach((id) => productCache.set(id, request.then((data) => data?.[id] || null)));
    }
    const entries = await Promise.all(unique.map(async (id) => [id, await productCache.get(id)]));
    return Object.fromEntries(entries.filter(([, product]) => product));
  }

  const storage = {
    read() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
    },
    write(data) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
    },
    get(variantId) {
      return this.read()[String(variantId)] || null;
    },
    set(variantId, value) {
      const data = this.read();
      if (value) data[String(variantId)] = { ...value, savedAt: Date.now() };
      else delete data[String(variantId)];
      this.write(data);
    },
  };

  const handled = (error) => {
    const result = error instanceof Error ? error : new Error(String(error));
    result.promotionHandled = true;
    return result;
  };

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const handleize = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const CHEVRON = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="m7 10 5 5 5-5z"/></svg>';
  const CHECK = '<svg class="fox-combo__option-check" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';

  const picker = {
    firstAvailable: (variants) => variants.find((variant) => variant.available) || variants[0],

    html(product, variants, selected) {
      const options = Array.isArray(product.options) ? product.options : [];
      if (variants.length < 2 || !options.length) {
        const title = variants[0]?.title;
        return title && title !== 'Default Title' ? `<span class="fox-combo__fixed-variant">${escapeHtml(title)}</span>` : '';
      }
      const uid = Math.random().toString(36).slice(2, 8);
      return `<div class="fox-combo__options" data-variant-picker>${options.map((option, optionIndex) => {
        const values = (option.values || []).filter((value) => variants.some((variant) => variant.options?.[optionIndex] === value));
        const current = selected.options?.[optionIndex] ?? values[0];
        const color = /mau|color/.test(handleize(option.name));
        const menuId = `fox-picker-${uid}-${optionIndex}`;
        return `<div class="fox-combo__option-group" data-option-index="${optionIndex}" data-value="${escapeHtml(current)}">
          <span class="fox-combo__label" id="${menuId}-label">${escapeHtml(option.name)}</span>
          <button type="button" class="fox-combo__trigger" data-picker-toggle aria-haspopup="listbox" aria-expanded="false" aria-controls="${menuId}" aria-labelledby="${menuId}-label ${menuId}-value">
            <span class="fox-combo__trigger-value" id="${menuId}-value" data-picker-value>${escapeHtml(current)}</span>
            ${CHEVRON}
          </button>
          <div class="fox-combo__menu" id="${menuId}" role="listbox" aria-label="${escapeHtml(option.name)}" hidden>
            ${values.map((value) => `<button type="button" class="fox-combo__option${value === current ? ' is-active' : ''}" role="option" data-value="${escapeHtml(value)}" aria-selected="${value === current}">
              ${color ? `<span class="fox-combo__dot fox-color--${handleize(value)}" aria-hidden="true"></span>` : ''}
              <span class="fox-combo__option-label">${escapeHtml(value)}</span>
              ${CHECK}
            </button>`).join('')}
          </div>
        </div>`;
      }).join('')}</div>`;
    },

    values: (node) => [...node.querySelectorAll('[data-option-index]')].map((group) => group.dataset.value),
    match: (variants, values) => variants.find((variant) => values.every((value, index) => variant.options?.[index] === value)) || null,

    read(node, variants) {
      if (!node) return picker.firstAvailable(variants);
      return picker.match(variants, picker.values(node));
    },

    sync(node, variants) {
      const values = picker.values(node);
      node.querySelectorAll('[data-option-index]').forEach((group) => {
        const optionIndex = Number(group.dataset.optionIndex);
        group.querySelector('[data-picker-value]').textContent = group.dataset.value;
        group.querySelectorAll('.fox-combo__option').forEach((item) => {
          const value = item.dataset.value;
          const active = value === group.dataset.value;
          const anyAvailable = variants.some((variant) => variant.available && variant.options?.[optionIndex] === value);
          const fitsCurrent = variants.some((variant) => variant.available && variant.options?.every((option, index) => (index === optionIndex ? option === value : option === values[index])));
          item.classList.toggle('is-active', active);
          item.classList.toggle('is-dim', anyAvailable && !fitsCurrent);
          item.setAttribute('aria-selected', String(active));
          item.disabled = !anyAvailable;
        });
      });
    },

    close(scope, except = null) {
      scope.querySelectorAll('[data-variant-picker] [data-option-index]').forEach((group) => {
        if (group === except) return;
        group.querySelector('.fox-combo__menu').hidden = true;
        group.querySelector('[data-picker-toggle]').setAttribute('aria-expanded', 'false');
      });
    },

    bind(scope, variantsFor, onChange) {
      scope.querySelectorAll('[data-variant-picker]').forEach((node) => picker.sync(node, variantsFor(node)));
      scope.addEventListener('click', (event) => {
        const toggle = event.target.closest('[data-picker-toggle]');
        if (toggle) {
          event.preventDefault();
          const group = toggle.closest('[data-option-index]');
          const menu = group.querySelector('.fox-combo__menu');
          const open = menu.hidden;
          picker.close(scope, group);
          menu.hidden = !open;
          toggle.setAttribute('aria-expanded', String(open));
          if (open) (menu.querySelector('.fox-combo__option.is-active:not(:disabled)') || menu.querySelector('.fox-combo__option:not(:disabled)'))?.focus();
          return;
        }
        const item = event.target.closest('[data-variant-picker] .fox-combo__option');
        if (!item || item.disabled) return;
        event.preventDefault();
        const node = item.closest('[data-variant-picker]');
        const group = item.closest('[data-option-index]');
        const variants = variantsFor(node);
        const optionIndex = Number(group.dataset.optionIndex);
        group.dataset.value = item.dataset.value;
        const exact = picker.match(variants, picker.values(node));
        if (!exact || !exact.available) {
          const values = picker.values(node);
          const score = (variant) => variant.options.filter((value, index) => value === values[index]).length;
          const best = variants.filter((variant) => variant.available && variant.options?.[optionIndex] === item.dataset.value).sort((a, b) => score(b) - score(a))[0];
          if (best) node.querySelectorAll('[data-option-index]').forEach((entry) => { entry.dataset.value = best.options[Number(entry.dataset.optionIndex)]; });
        }
        picker.sync(node, variants);
        group.querySelector('.fox-combo__menu').hidden = true;
        const toggleButton = group.querySelector('[data-picker-toggle]');
        toggleButton.setAttribute('aria-expanded', 'false');
        toggleButton.focus();
        onChange(node);
      });
      const onOutside = (event) => {
        if (!scope.isConnected) {
          document.removeEventListener('click', onOutside, true);
          document.removeEventListener('keydown', onEscape);
          return;
        }
        if (!scope.contains(event.target)) picker.close(scope);
      };
      const onEscape = (event) => {
        if (event.key === 'Escape' && scope.querySelector('[data-variant-picker] .fox-combo__menu:not([hidden])')) {
          event.stopPropagation();
          picker.close(scope);
        }
      };
      document.addEventListener('click', onOutside, true);
      document.addEventListener('keydown', onEscape);
    },
  };

  const MODULE_WAIT = 5000;
  let resolveActive;
  const activeReady = new Promise((resolve) => { resolveActive = resolve; });
  setTimeout(() => resolveActive(null), MODULE_WAIT);

  FOX.promotion = {
    app: APP,
    programs,
    products,
    storage,
    handled,
    picker,
    register(name, module) {
      if (name !== APP) return;
      modules[name] = module;
      resolveActive(module);
    },
    get active() {
      return modules[APP] || null;
    },
    whenActive: () => activeReady,
    planQuantity(line, quantity) {
      const module = modules[APP];
      return typeof module?.planQuantity === 'function' ? module.planQuantity(line, quantity) : null;
    },
    handleAdd(item, addLine) {
      const module = modules[APP];
      if (typeof module?.handleAdd !== 'function') return addLine(item.variantId, item.quantity, item.properties);
      return module.handleAdd(item, addLine);
    },
  };

  class PromotionOffer extends HTMLElement {
    async connectedCallback() {
      if (this.dataset.state) return;
      this.dataset.state = 'loading';
      const module = await activeReady;
      if (!this.isConnected) return;
      let shown = false;
      try {
        shown = typeof module?.render === 'function' ? await module.render(this) : false;
      } catch (error) {
        console.warn('[FOX.promotion] Không hiển thị được khuyến mãi.', error?.message);
      }
      if (shown) {
        this.hidden = false;
        this.dataset.state = 'ready';
      } else {
        this.remove();
      }
    }
  }

  if (!customElements.get('promotion-offer')) customElements.define('promotion-offer', PromotionOffer);

  const GIFT = '[data-promo-product]';
  const CARD = '.product-card';
  const CHECK_LIMIT = 4;
  const queue = [];
  let running = 0;

  function pump() {
    while (running < CHECK_LIMIT && queue.length) {
      const badge = queue.shift();
      running += 1;
      programs(badge.dataset.promoProduct)
        .then((list) => { if (list.length && badge.isConnected) badge.hidden = false; })
        .finally(() => { running -= 1; pump(); });
    }
  }

  const enqueue = (badge) => { queue.push(badge); pump(); };
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          entry.target.querySelectorAll(GIFT).forEach(enqueue);
        });
      }, { rootMargin: '200px 0px' })
    : null;

  function watchBadges(root) {
    root.querySelectorAll?.(GIFT).forEach((badge) => {
      if (badge.dataset.promoWatched) return;
      badge.dataset.promoWatched = 'true';
      const card = badge.closest(CARD) || badge.parentElement;
      if (observer && card) observer.observe(card);
      else enqueue(badge);
    });
  }

  watchBadges(document);
  new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) watchBadges(node.matches?.(GIFT) ? node.parentElement : node);
    }));
  }).observe(document.body, { childList: true, subtree: true });

  const CARD_ADD = ':is(.proloop--action, .proloop--quick) add-to-cart [data-role="trigger"]';
  const passThrough = new WeakSet();

  document.addEventListener('click', async (event) => {
    const trigger = event.target.closest(CARD_ADD);
    if (!trigger) return;
    if (passThrough.has(trigger)) {
      passThrough.delete(trigger);
      return;
    }
    const card = trigger.closest(CARD);
    const badge = card?.querySelector(GIFT);
    const adder = trigger.closest('add-to-cart');
    if (!badge || !adder?.dataset.handle) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const list = await programs(badge.dataset.promoProduct);
    if (list.length) {
      const variant = adder.dataset.variantId ? `?variant=${encodeURIComponent(adder.dataset.variantId)}` : '';
      window.location.href = `/products/${encodeURIComponent(adder.dataset.handle)}${variant}`;
      return;
    }
    passThrough.add(trigger);
    trigger.click();
  }, true);

  document.dispatchEvent(new CustomEvent('promotion:ready', { detail: { app: APP } }));
})();

