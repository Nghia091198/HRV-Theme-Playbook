(() => {
  const MESSAGES = {
    saveFailed: 'Không lưu được lời nhắn. Vui lòng thử lại.',
    removeConfirm: 'Xoá cả giỏ quà này khỏi giỏ hàng?',
  };

  class CartGiftNote extends HTMLElement {
    #abort = null;

    connectedCallback() {
      this.#abort = new AbortController();
      this.addEventListener('click', (event) => this.#onClick(event), { signal: this.#abort.signal });
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
    }

    get #toggle() { return this.querySelector('[data-role="toggle"]'); }
    get #form() { return this.querySelector('[data-role="form"]'); }
    get #input() { return this.querySelector('[data-role="input"]'); }
    get #basket() { return window.FOX?.giftBasket; }

    #setOpen(open) {
      this.#form.hidden = !open;
      this.#toggle.setAttribute('aria-expanded', String(open));
      if (open) this.#input.focus();
    }

    async #run(button, task) {
      if (!this.#basket) return;
      button.disabled = true;
      this.closest('.fox-mini-cart__group')?.setAttribute('data-state', 'updating');
      try {
        await task();
      } catch (error) {
        window.FOX?.toast?.error?.(error?.message || MESSAGES.saveFailed);
        this.closest('.fox-mini-cart__group')?.removeAttribute('data-state');
        button.disabled = false;
      }
    }

    #onClick(event) {
      const button = event.target.closest('[data-role]');
      const role = button?.dataset.role;
      if (role === 'toggle') this.#setOpen(this.#form.hidden);
      else if (role === 'cancel') this.#setOpen(false);
      else if (role === 'save') this.#run(button, () => this.#basket.setCard(this.dataset.basket, this.#input.value));
      else if (role === 'remove-basket') this.#run(button, () => this.#basket.remove(this.dataset.basket));
    }
  }

  if (!customElements.get('cart-gift-note')) customElements.define('cart-gift-note', CartGiftNote);
})();

