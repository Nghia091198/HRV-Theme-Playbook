(() => {
  const FLY_DURATION = 600;
  const BOUNCE_DURATION = 300;
  const NAME_LIMIT = 30;
  const MESSAGES = {
    slots: (left, min) => `Còn ${left} chỗ trống · tối thiểu ${min} món`,
    full: (max) => `Giỏ đã đủ ${max} món.`,
    tooMany: (label, max) => `${label} chỉ chứa ${max} món, hãy bớt món trước khi đổi.`,
    chosen: (count, max) => `Đã chọn ${count} / ${max}`,
    counter: (count, max) => `${count}/${max} món`,
    container: (label, max) => `${label} · ${max} món`,
    free: 'Miễn phí',
    summary: (label, count) => `${label} · ${count} món`,
    nameMissing: 'Nhập tên giỏ quà để phân biệt trong giỏ hàng.',
    nameTaken: (name) => `Tên "${name}" đã có trong giỏ hàng, hãy chọn tên khác.`,
    addFailed: 'Không thêm được giỏ quà. Vui lòng thử lại.',
    notReady: 'Tính năng giỏ quà chưa sẵn sàng, vui lòng tải lại trang.',
  };

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (cents) => window.FOX?.cart?.formatMoney?.(cents)
    ?? (typeof window.ShopMoney === 'function'
      ? String(window.ShopMoney(cents)).replace(/^(?!.*(₫|VND)).*$/i, (value) => `${value}₫`)
      : `${Math.round(cents / 100).toLocaleString('vi-VN')}₫`);

  const readJson = (node, fallback) => {
    try {
      return JSON.parse(node?.textContent || '') ?? fallback;
    } catch {
      return fallback;
    }
  };

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  class MixGift extends HTMLElement {
    #abort = null;
    #selected = new Map();
    #filters = { price: '' };
    #page = 1;

    connectedCallback() {
      if (this.#abort) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      const role = (name) => this.querySelector(`[data-role="${name}"]`);
      this.min = Number(this.dataset.min) || 3;
      this.pageSize = Number(this.dataset.pageSize) || 6;
      this.containers = readJson(role('containers'), []).filter((container) => container?.label);
      this.container = this.containers[0] || { label: '', max: 6, price: 0, free: true };
      this.basket = role('basket');
      this.basketItems = role('basket-items');
      this.stageImage = role('stage-image');
      this.list = role('list');
      this.products = role('products');
      this.picker = role('containers-picker');
      this.toggleContainers = this.querySelector('[data-mix-toggle-containers]');
      this.next = role('next');
      this.modal = role('name-modal');
      this.nameInput = role('name');
      this.cardInput = role('card');
      this.submit = role('submit');
      if (this.toggleContainers && this.containers.length > 1) this.toggleContainers.hidden = false;
      if (this.picker && this.containers.length < 2) this.picker.hidden = true;

      this.addEventListener('click', (event) => this.#onClick(event), { signal });
      this.nameInput?.addEventListener('input', () => this.#syncName(), { signal });
      role('sort')?.addEventListener('change', (event) => this.#sort(event.target.value), { signal });
      this.#renderContainers();
      this.#applyContainer(this.container);
      this.#applyView();
      this.dataset.state = 'ready';
      this.#sync();
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
    }

    #onClick(event) {
      const target = event.target;
      const item = target.closest('[data-mix-item]');
      if (item) return this.#toggle(this.#fromCard(item), item);
      const step = target.closest('[data-mix-step]');
      if (step) return this.#step(step.dataset.id, Number(step.dataset.mixStep));
      const remove = target.closest('[data-mix-remove]');
      if (remove) return this.#remove(remove.dataset.mixRemove);
      const page = target.closest('[data-mix-page]');
      if (page) return this.#goTo(Number(page.dataset.mixPage));
      const filter = target.closest('[data-mix-filter]');
      if (filter) return this.#filter(filter);
      const container = target.closest('[data-mix-container]');
      if (container) return this.#chooseContainer(Number(container.dataset.mixContainer));
      if (target.closest('[data-mix-toggle-containers]')) return this.#togglePicker();
      const suggest = target.closest('[data-mix-suggest]');
      if (suggest) {
        this.nameInput.value = suggest.dataset.mixSuggest;
        this.#syncName();
        return;
      }
      if (target.closest('[data-role="next"]')) return this.#openModal();
      if (target.closest('[data-role="submit"]')) this.#addToCart();
    }

    #fromCard(card) {
      return {
        id: card.dataset.variantId,
        title: card.dataset.title,
        price: Number(card.dataset.price) || 0,
        image: card.querySelector('[data-mix-image]')?.getAttribute('src') || '',
      };
    }

    #count() {
      return Array.from(this.#selected.values()).reduce((sum, item) => sum + item.quantity, 0);
    }

    #card(id) {
      return this.querySelector(`[data-mix-item][data-variant-id="${CSS.escape(String(id))}"]`);
    }

    #toggle(item, source = null) {
      this.#setError('');
      if (this.#selected.has(item.id)) return this.#remove(item.id);
      if (this.#count() >= this.container.max) {
        this.#setError(MESSAGES.full(this.container.max));
        return;
      }
      this.#selected.set(item.id, { ...item, quantity: 1 });
      this.#card(item.id)?.setAttribute('aria-pressed', 'true');
      this.#placeInBasket(item, source);
      this.#sync();
    }

    #remove(id) {
      this.#selected.delete(id);
      this.#card(id)?.setAttribute('aria-pressed', 'false');
      this.basketItems.querySelector(`[data-basket-item="${CSS.escape(String(id))}"]`)?.remove();
      this.#setError('');
      this.#sync();
    }

    #step(id, delta) {
      const selected = this.#selected.get(id);
      if (!selected) return;
      this.#setError('');
      if (delta > 0 && this.#count() >= this.container.max) {
        this.#setError(MESSAGES.full(this.container.max));
        return;
      }
      const next = selected.quantity + delta;
      if (next < 1) return this.#remove(id);
      selected.quantity = next;
      this.#sync();
    }

    #filter(button) {
      const kind = button.dataset.mixFilter;
      const value = button.dataset.value || '';
      this.#filters[kind] = this.#filters[kind] === value ? '' : value;
      this.querySelectorAll(`[data-mix-filter="${kind}"]`).forEach((chip) => {
        const active = (chip.dataset.value || '') === this.#filters[kind];
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      this.#page = 1;
      this.#applyView();
    }

    #sort(mode) {
      if (!this.products) return;
      const cards = Array.from(this.products.children);
      const key = mode === 'price-asc' || mode === 'price-desc' ? 'price' : 'order';
      const direction = mode === 'price-desc' ? -1 : 1;
      cards.sort((a, b) => (Number(a.dataset[key]) - Number(b.dataset[key])) * direction);
      this.products.append(...cards);
      this.#page = 1;
      this.#applyView();
    }

    #matches(card) {
      if (!this.#filters.price) return true;
      const [low, high] = this.#filters.price.split('-').map(Number);
      const price = Number(card.dataset.price) || 0;
      return price >= low && price < high;
    }

    #applyView() {
      if (!this.products) return;
      const cards = Array.from(this.products.querySelectorAll('[data-mix-card]'));
      const matching = cards.filter((card) => this.#matches(card));
      const pages = Math.max(1, Math.ceil(matching.length / this.pageSize));
      this.#page = Math.min(Math.max(1, this.#page), pages);
      const start = (this.#page - 1) * this.pageSize;
      const visible = new Set(matching.slice(start, start + this.pageSize));
      cards.forEach((card) => { card.hidden = !visible.has(card); });
      const empty = this.querySelector('[data-role="empty"]');
      if (empty) empty.hidden = matching.length > 0;
      this.#renderPagination(pages);
    }

    #pageButton(page, label, { current = false, direction = '' } = {}) {
      if (current) {
        const span = element('span', 'fox-pagination__link is-current', String(page));
        span.setAttribute('aria-current', 'page');
        return span;
      }
      const button = element('button', `fox-pagination__link btn btn-secondary${direction ? ' fox-pagination__link--direction' : ''}`);
      button.type = 'button';
      button.dataset.mixPage = String(page);
      button.setAttribute('button-effect', '');
      button.setAttribute('aria-label', label);
      if (direction) {
        button.dataset.paginationLink = direction;
        button.innerHTML = '<svg class="icon-svg" aria-hidden="true" focusable="false"><use xlink:href="#ic-arrow-right"></use></svg>';
      } else {
        button.append(element('span', 'btn__label', String(page)));
      }
      const effect = element('span');
      effect.setAttribute('data-btn-effect-span', '');
      effect.setAttribute('aria-hidden', 'true');
      button.append(effect);
      return button;
    }

    #renderPagination(pages) {
      const nav = this.querySelector('[data-role="pagination"]');
      if (!nav) return;
      nav.hidden = pages < 2;
      if (pages < 2) { nav.replaceChildren(); return; }
      const items = [];
      if (this.#page > 1) items.push(this.#pageButton(this.#page - 1, 'Trang trước', { direction: 'previous' }));
      const numbers = element('div', 'fox-pagination__pages');
      for (let page = 1; page <= pages; page += 1) {
        numbers.append(this.#pageButton(page, `Trang ${page}`, { current: page === this.#page }));
      }
      items.push(numbers);
      if (this.#page < pages) items.push(this.#pageButton(this.#page + 1, 'Trang sau', { direction: 'next' }));
      nav.replaceChildren(...items);
    }

    #goTo(page) {
      this.#page = page;
      this.#applyView();
      const top = this.products.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fox-header-height')) || 92) - 16;
      if (this.products.getBoundingClientRect().top < 0) window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }

    #renderContainers() {
      const options = this.querySelector('[data-role="container-options"]');
      if (!options) return;
      options.replaceChildren(...this.containers.map((container) => {
        const button = element('button', 'fox-mix__container');
        button.type = 'button';
        button.dataset.mixContainer = String(container.index);
        const thumb = element('span', 'fox-mix__container-thumb');
        if (container.thumb) thumb.append(Object.assign(element('img'), { src: container.thumb, alt: '', loading: 'lazy' }));
        button.append(thumb, element('strong', '', container.label), element('span', '', container.free ? `${container.max} món · ${MESSAGES.free}` : `${container.max} món`));
        return button;
      }));
    }

    #togglePicker(open) {
      if (!this.picker) return;
      const show = open ?? this.picker.hidden;
      this.picker.hidden = !show;
      this.toggleContainers?.setAttribute('aria-expanded', String(show));
    }

    #chooseContainer(index) {
      const container = this.containers.find((entry) => entry.index === index);
      if (!container || container === this.container) return;
      if (this.#count() > container.max) {
        this.#setError(MESSAGES.tooMany(container.label, container.max));
        return;
      }
      this.#setError('');
      this.#applyContainer(container);
      if (this.toggleContainers) this.#togglePicker(false);
      this.#sync();
    }

    #applyContainer(container) {
      this.container = container;
      this.querySelectorAll('[data-mix-container]').forEach((button) => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.mixContainer) === container.index));
      });
      if (this.stageImage) {
        if (container.image) this.stageImage.src = container.image;
        this.stageImage.hidden = !container.image;
      }
    }

    #placeInBasket(item, source) {
      const slot = element('span', 'fox-mix__basket-item');
      slot.dataset.basketItem = item.id;
      slot.style.setProperty('--fox-mix-index', String(this.basketItems.children.length));
      if (item.image) slot.append(Object.assign(element('img'), { src: item.image, alt: '' }));
      this.basketItems.append(slot);
      const image = source?.querySelector('[data-mix-image]');
      if (!image || reducedMotion() || typeof slot.animate !== 'function') return;

      const from = image.getBoundingClientRect();
      const to = slot.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const scale = from.width / Math.max(to.width, 1);
      slot.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.9 },
        { transform: `translate(${dx / 2}px, ${dy / 2 - 80}px) scale(${(scale + 1) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.55 },
        { transform: 'none', opacity: 1 },
      ], { duration: FLY_DURATION, easing: 'cubic-bezier(.22,.8,.3,1)' });
      this.basket.animate([
        { transform: 'none' },
        { transform: 'translateY(6px) scale(.98)' },
        { transform: 'none' },
      ], { duration: BOUNCE_DURATION, delay: FLY_DURATION - 60, easing: 'ease-out' });
    }

    #total() {
      const count = this.#count();
      const items = Array.from(this.#selected.values());
      return items.reduce((sum, item) => sum + item.price * item.quantity, count ? Number(this.container.price) || 0 : 0);
    }

    #row(item, count) {
      const row = element('li', 'fox-mix__row');
      const thumb = element('span', 'fox-mix__row-thumb');
      if (item.image) thumb.append(Object.assign(element('img'), { src: item.image, alt: '', loading: 'lazy' }));
      const stepper = element('span', 'fox-mix__qty');
      const minus = element('button', '', '−');
      minus.type = 'button';
      minus.dataset.mixStep = '-1';
      minus.dataset.id = item.id;
      minus.setAttribute('aria-label', `Bớt ${item.title}`);
      const plus = element('button', '', '+');
      plus.type = 'button';
      plus.dataset.mixStep = '1';
      plus.dataset.id = item.id;
      plus.disabled = count >= this.container.max;
      plus.setAttribute('aria-label', `Thêm ${item.title}`);
      stepper.append(minus, element('output', '', String(item.quantity)), plus);
      const remove = element('button', 'fox-mix__remove', '×');
      remove.type = 'button';
      remove.dataset.mixRemove = item.id;
      remove.setAttribute('aria-label', `Bỏ ${item.title}`);
      row.append(thumb, element('span', 'fox-mix__row-title', item.title), stepper, element('b', '', money(item.price * item.quantity)), remove);
      return row;
    }

    #sync() {
      const count = this.#count();
      const { max, label } = this.container;
      const items = Array.from(this.#selected.values());
      const text = (name, value) => {
        const node = this.querySelector(`[data-role="${name}"]`);
        if (node) node.textContent = value;
      };
      text('count', String(count));
      text('counter', MESSAGES.counter(count, max));
      text('total', money(this.#total()));
      text('status', count >= max ? MESSAGES.full(max) : MESSAGES.slots(max - count, this.min));
      text('container-summary', `${label} · ${this.container.free ? MESSAGES.free : money(Number(this.container.price) || 0)}`);
      text('step-1-note', MESSAGES.container(label, max));
      text('step-2-note', MESSAGES.chosen(count, max));
      const progress = this.querySelector('[data-role="progress"]');
      if (progress) {
        progress.replaceChildren(...Array.from({ length: max }, (_, index) => element('span', index < count ? 'is-filled' : '')));
      }
      this.list.replaceChildren(...items.map((item) => this.#row(item, count)));
      this.querySelector('[data-step="1"]')?.classList.add('is-done');
      this.querySelector('[data-step="2"]')?.classList.toggle('is-done', count >= this.min);
      this.querySelector('[data-step="2"]')?.classList.toggle('is-active', count < this.min);
      this.querySelector('[data-step="3"]')?.classList.toggle('is-active', count >= this.min);
      this.next.disabled = count < this.min;
    }

    #syncName() {
      const counter = this.querySelector('[data-role="name-count"]');
      if (counter) counter.textContent = String(this.nameInput.value.length);
      this.#setError('', 'modal-error');
    }

    #openModal() {
      const count = this.#count();
      if (count < this.min) return;
      const items = Array.from(this.#selected.values());
      const text = (name, value) => {
        const node = this.querySelector(`[data-role="${name}"]`);
        if (node) node.textContent = value;
      };
      text('summary-title', MESSAGES.summary(this.container.label, count));
      text('summary-items', items.map((item) => (item.quantity > 1 ? `${item.title} ×${item.quantity}` : item.title)).join(', '));
      text('summary-total', money(this.#total()));
      const thumb = this.querySelector('[data-role="summary-thumb"]');
      const image = this.container.thumb || this.container.image;
      if (thumb) thumb.replaceChildren(...(image ? [Object.assign(element('img'), { src: image, alt: '' })] : []));
      this.#syncName();
      this.modal?.open?.(this.next);
      window.setTimeout(() => this.nameInput?.focus(), 80);
    }

    #setError(message, role = 'error') {
      const error = this.querySelector(`[data-role="${role}"]`);
      if (!error) return;
      error.textContent = message;
      error.hidden = !message;
    }

    async #nameTaken(basket, name) {
      try {
        return (await basket.names()).includes(name);
      } catch {
        return false;
      }
    }

    async #addToCart() {
      const basket = window.FOX?.giftBasket;
      const raw = this.nameInput.value.slice(0, NAME_LIMIT);
      const name = basket?.basketName ? basket.basketName(raw) : raw.trim();
      if (!name) {
        this.#setError(MESSAGES.nameMissing, 'modal-error');
        this.nameInput.focus();
        return;
      }
      if (!basket) {
        this.#setError(MESSAGES.notReady, 'modal-error');
        return;
      }
      if (this.#count() < this.min) return;
      this.submit.disabled = true;
      this.dataset.state = 'loading';
      try {
        if (await this.#nameTaken(basket, name)) {
          this.#setError(MESSAGES.nameTaken(name), 'modal-error');
          this.nameInput.focus();
          return;
        }
        const items = Array.from(this.#selected.values(), (item) => ({ variantId: Number(item.id), quantity: item.quantity }));
        if (this.container.variant) items.unshift({ variantId: Number(this.container.variant), quantity: 1 });
        await basket.create({ name, card: this.cardInput?.value.trim() || '', items, shell: this.container.free ? `${this.container.label} (${MESSAGES.free.toLowerCase()})` : this.container.label });
        this.modal?.close?.();
        this.#reset();
        document.querySelector('mini-cart')?.open?.(this.next);
      } catch (error) {
        this.#setError(error?.message || MESSAGES.addFailed, 'modal-error');
      } finally {
        this.submit.disabled = false;
        this.dataset.state = 'ready';
        this.#sync();
      }
    }

    #reset() {
      this.#selected.clear();
      this.querySelectorAll('[data-mix-item][aria-pressed="true"]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
      this.basketItems.replaceChildren();
      this.nameInput.value = '';
      if (this.cardInput) this.cardInput.value = '';
    }

    usePreset({ container, items }) {
      const target = this.containers.find((entry) => entry.index === Number(container)) || this.container;
      this.#reset();
      this.#applyContainer(target);
      (items || []).slice(0, target.max).forEach((item) => {
        const entry = { id: String(item.id), title: item.title, price: Number(item.price) || 0, image: item.image || '' };
        this.#selected.set(entry.id, { ...entry, quantity: 1 });
        this.#card(entry.id)?.setAttribute('aria-pressed', 'true');
        this.#placeInBasket(entry, null);
      });
      this.#setError('');
      this.#sync();
      this.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  if (!customElements.get('mix-gift')) customElements.define('mix-gift', MixGift);

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-mix-preset]');
    if (!trigger) return;
    const builder = document.querySelector('mix-gift');
    if (!builder?.usePreset) return;
    event.preventDefault();
    builder.usePreset(readJson(trigger.querySelector('script[type="application/json"]'), {}));
  });
})();
