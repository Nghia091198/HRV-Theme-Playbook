(() => {
  const money = (cents) => window.FOX?.cart?.formatMoney?.(cents) ?? (typeof window.ShopMoney === 'function' ? String(window.ShopMoney(cents)).replace(/^(?!.*(\u20ab|VND)).*$/i, (value) => `${value}\u20ab`) : `${Math.round(cents / 100).toLocaleString('en-US')}\u20ab`);
  const MESSAGE_FAILED = 'Không thêm được set quà. Vui lòng thử lại.';

  class GiftSet extends HTMLElement {
    #abort = null;

    connectedCallback() {
      if (this.#abort) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.addEventListener('change', () => this.#sync(), { signal });
      this.querySelector('[data-role="add"]')?.addEventListener('click', () => this.#add(), { signal });
      this.#sync();
      this.dataset.state = 'ready';
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
    }

    #checked() {
      return [...this.querySelectorAll('[data-set-variant]')].filter((input) => input.checked);
    }

    #sync() {
      const totalElement = this.querySelector('[data-role="total"]');
      if (!totalElement) return;
      const total = this.#checked().reduce((sum, input) => sum + (Number(input.dataset.setPrice) || 0), 0);
      totalElement.textContent = money(total);
    }

    async #add() {
      const button = this.querySelector('[data-role="add"]');
      const error = this.querySelector('[data-role="error"]');
      const lines = this.#checked().map((input) => ({ variantId: input.dataset.setVariant, quantity: 1 }));
      if (!window.FOX?.cart || !lines.length) return;
      button.disabled = true;
      error.hidden = true;
      this.dataset.state = 'loading';
      try {
        const result = await window.FOX.cart.addMany(lines);
        if (!result?.added) throw new Error(MESSAGE_FAILED);
        document.querySelector('mini-cart')?.open?.(button);
      } catch (failure) {
        error.textContent = failure?.message || MESSAGE_FAILED;
        error.hidden = false;
      } finally {
        button.disabled = false;
        this.dataset.state = 'ready';
      }
    }
  }

  if (!customElements.get('gift-set')) customElements.define('gift-set', GiftSet);
})();

