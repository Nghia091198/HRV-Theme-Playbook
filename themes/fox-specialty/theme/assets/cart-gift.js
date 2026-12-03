(() => {
  const UPDATE_URL = '/cart/update.js';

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

    #setOpen(open) {
      this.#form.hidden = !open;
      this.#toggle.setAttribute('aria-expanded', String(open));
      if (open) this.#input.focus();
    }

    async #save() {
      const save = this.querySelector('[data-role="save"]');
      const message = this.#input.value.trim();
      save.disabled = true;
      try {
        const response = await fetch(UPDATE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ attributes: { [this.dataset.key]: message } }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const group = this.closest('.fox-mini-cart__group');
        const card = group?.querySelector('[data-role="gift-card"]');
        const text = group?.querySelector('[data-role="gift-card-text"]');
        if (card && text) {
          text.textContent = message;
          card.hidden = !message;
        }
        this.#toggle.textContent = message ? 'Sửa lời nhắn' : 'Thêm lời nhắn';
        this.#setOpen(false);
      } catch (error) {
        console.warn('[cart-gift-note] Không lưu được lời nhắn.', error);
      } finally {
        save.disabled = false;
      }
    }

    #onClick(event) {
      const role = event.target.closest('[data-role]')?.dataset.role;
      if (role === 'toggle') this.#setOpen(this.#form.hidden);
      else if (role === 'cancel') this.#setOpen(false);
      else if (role === 'save') this.#save();
    }
  }


  if (!customElements.get('cart-gift-note')) customElements.define('cart-gift-note', CartGiftNote);
})();
