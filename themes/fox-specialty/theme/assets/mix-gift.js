(() => {
  const FLY_DURATION = 600;
  const BOUNCE_DURATION = 300;
  const MESSAGES = {
    pick: (min, max) => `Chọn từ ${min} đến ${max} món.`,
    count: (count, max) => `Đã chọn ${count} / ${max} món.`,
    full: (max) => `Giỏ đã đủ ${max} món.`,
    nameMissing: 'Nhập tên giỏ quà để phân biệt trong giỏ hàng.',
    nameTaken: (name) => `Tên "${name}" đã có trong giỏ hàng, hãy chọn tên khác.`,
    addFailed: 'Không thêm được giỏ quà. Vui lòng thử lại.',
    notReady: 'Chưa cấu hình sản phẩm giỏ quà. Vui lòng liên hệ cửa hàng.',
  };

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (cents) => window.FOX?.cart?.formatMoney?.(cents) ?? (typeof window.ShopMoney === 'function' ? String(window.ShopMoney(cents)).replace(/^(?!.*(\u20ab|VND)).*$/i, (value) => `${value}\u20ab`) : `${Math.round(cents / 100).toLocaleString('en-US')}\u20ab`);

  class MixGift extends HTMLElement {
    #abort = null;
    #selected = new Map();

    connectedCallback() {
      if (this.#abort) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.min = Number(this.dataset.min) || 3;
      this.max = Number(this.dataset.max) || 6;
      this.basket = this.querySelector('[data-role="basket"]');
      this.basketItems = this.querySelector('[data-role="basket-items"]');
      this.list = this.querySelector('[data-role="list"]');
      this.nameInput = this.querySelector('[data-role="name"]');
      this.cardInput = this.querySelector('[data-role="card"]');
      this.submit = this.querySelector('[data-role="submit"]');
      this.addEventListener('click', (event) => this.#onClick(event), { signal });
      this.nameInput?.addEventListener('input', () => this.#sync(), { signal });
      this.dataset.state = 'ready';
      this.#sync();
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
    }

    #onClick(event) {
      const item = event.target.closest('[data-mix-item]');
      if (item) {
        this.#toggle(item);
        return;
      }
      const step = event.target.closest('[data-mix-step]');
      if (step) {
        this.#step(step.dataset.id, Number(step.dataset.mixStep));
        return;
      }
      const remove = event.target.closest('[data-mix-remove]');
      if (remove) {
        const source = this.querySelector(`[data-mix-item][data-variant-id="${remove.dataset.mixRemove}"]`);
        if (source) this.#toggle(source);
        return;
      }
      if (event.target.closest('[data-role="submit"]')) this.#addToCart();
    }

    #toggle(item) {
      this.#setError('');
      const id = item.dataset.variantId;
      if (this.#selected.has(id)) {
        this.#selected.delete(id);
        item.setAttribute('aria-pressed', 'false');
        this.basketItems.querySelector(`[data-basket-item="${id}"]`)?.remove();
        this.#sync();
        return;
      }
      if (this.#count() >= this.max) {
        this.#setError(MESSAGES.full(this.max));
        return;
      }
      this.#selected.set(id, { id, title: item.dataset.title, price: Number(item.dataset.price) || 0, quantity: 1 });
      item.setAttribute('aria-pressed', 'true');
      this.#placeInBasket(item, id);
      this.#sync();
    }

    #count() {
      return Array.from(this.#selected.values()).reduce((sum, item) => sum + item.quantity, 0);
    }

    #step(id, delta) {
      const selected = this.#selected.get(id);
      if (!selected) return;
      this.#setError('');
      if (delta > 0 && this.#count() >= this.max) {
        this.#setError(MESSAGES.full(this.max));
        return;
      }
      const next = selected.quantity + delta;
      if (next < 1) {
        const source = this.querySelector(`[data-mix-item][data-variant-id="${id}"]`);
        if (source) this.#toggle(source);
        return;
      }
      selected.quantity = next;
      this.#sync();
    }

    #placeInBasket(item, id) {
      const image = item.querySelector('[data-mix-image]');
      const slot = document.createElement('span');
      slot.className = 'fox-mix__basket-item';
      slot.dataset.basketItem = id;
      slot.style.setProperty('--fox-mix-index', String(this.basketItems.children.length));
      if (image) slot.append(Object.assign(image.cloneNode(), { alt: '' }));
      this.basketItems.append(slot);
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

    #sync() {
      const count = this.#count();
      const items = Array.from(this.#selected.values());
      const containerPrice = Number(this.dataset.containerPrice) || 0;
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, count ? containerPrice : 0);
      this.querySelector('[data-role="count"]').textContent = String(count);
      this.querySelector('[data-role="total"]').textContent = money(total);
      this.querySelector('[data-role="status"]').textContent = count ? MESSAGES.count(count, this.max) : MESSAGES.pick(this.min, this.max);
      this.list.replaceChildren(...items.map((item) => {
        const row = document.createElement('li');
        row.className = 'fox-mix__row';
        const title = document.createElement('span');
        title.textContent = item.title;
        const stepper = document.createElement('span');
        stepper.className = 'fox-mix__qty';
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.dataset.mixStep = '-1';
        minus.dataset.id = item.id;
        minus.setAttribute('aria-label', `Bớt ${item.title}`);
        minus.textContent = '−';
        const value = document.createElement('output');
        value.textContent = String(item.quantity);
        const plus = document.createElement('button');
        plus.type = 'button';
        plus.dataset.mixStep = '1';
        plus.dataset.id = item.id;
        plus.setAttribute('aria-label', `Thêm ${item.title}`);
        plus.textContent = '+';
        plus.disabled = count >= this.max;
        stepper.append(minus, value, plus);
        const price = document.createElement('b');
        price.textContent = money(item.price * item.quantity);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'fox-mix__remove';
        remove.dataset.mixRemove = item.id;
        remove.setAttribute('aria-label', `Bỏ ${item.title}`);
        remove.textContent = '×';
        row.append(title, stepper, price, remove);
        return row;
      }));
      this.submit.disabled = count < this.min || !this.nameInput.value.trim();
    }

    #setError(message) {
      const error = this.querySelector('[data-role="error"]');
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
      const slots = String(this.dataset.basketSlots || '').split(',').filter(Boolean);
      const name = this.nameInput.value.trim();
      if (!name) {
        this.#setError(MESSAGES.nameMissing);
        this.nameInput.focus();
        return;
      }
      if (!basket || !slots.length) {
        this.#setError(MESSAGES.notReady);
        return;
      }
      if (this.#count() < this.min) return;
      this.submit.disabled = true;
      this.dataset.state = 'loading';
      try {
        if (await this.#nameTaken(basket, name)) {
          this.#setError(MESSAGES.nameTaken(name));
          this.nameInput.focus();
          return;
        }
        const items = Array.from(this.#selected.values(), (item) => ({ variantId: Number(item.id), quantity: item.quantity }));
        if (this.dataset.containerVariant) items.unshift({ variantId: Number(this.dataset.containerVariant), quantity: 1 });
        await basket.create({ name, card: this.cardInput?.value.trim() || '', items, slots });
        this.#reset();
        document.querySelector('mini-cart')?.open?.(this.submit);
      } catch (error) {
        this.#setError(error?.message || MESSAGES.addFailed);
      } finally {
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
  }

  if (!customElements.get('mix-gift')) customElements.define('mix-gift', MixGift);
})();

