(() => {
  class FoxGiftBox extends HTMLElement {
    #abort = null;

    connectedCallback() {
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.addEventListener('change', (event) => {
        if (event.target.matches('input[name="fox-gift-box-variant"]')) this.#selectVariant(event.target);
        if (event.target.matches('[data-role="quantity"]')) this.#setQuantity(event.target.value);
      }, { signal });
      this.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action="minus"], [data-action="plus"]');
        if (!button) return;
        const input = this.querySelector('[data-role="quantity"]');
        const current = Number.parseInt(input?.value, 10) || 1;
        this.#setQuantity(button.dataset.action === 'plus' ? current + 1 : current - 1);
      }, { signal });
    }

    disconnectedCallback() {
      this.#abort?.abort();
    }

    #selectVariant(radio) {
      const addToCart = this.querySelector('add-to-cart');
      if (addToCart) {
        addToCart.dataset.variantId = radio.value;
        addToCart.querySelector('[data-role="trigger"]')?.toggleAttribute('disabled', radio.dataset.buyable === 'false');
      }
      this.#showContents(radio.dataset.title);
      const price = this.querySelector('[data-role="price"]');
      const compare = this.querySelector('[data-role="compare"]');
      const badge = this.querySelector('[data-role="badge"]');
      if (price) price.textContent = radio.dataset.price;
      if (compare) {
        compare.textContent = radio.dataset.compare;
        compare.hidden = !radio.dataset.compare;
      }
      if (badge) {
        badge.textContent = radio.dataset.saving ? `-${radio.dataset.saving}%` : '';
        badge.hidden = !radio.dataset.saving;
      }
    }

    #showContents(variantTitle) {
      const key = `,${variantTitle},`;
      const belongs = (element) => !element.dataset.variants || element.dataset.variants.includes(key);
      this.querySelectorAll('.fox-gift-box__list li[data-variants]').forEach((item) => {
        item.hidden = !belongs(item);
      });
      const chips = Array.from(this.querySelectorAll('[data-gift-chip]')).filter(belongs);
      const slotMax = chips.length > 4 ? 3 : 4;
      this.querySelectorAll('[data-gift-chip]').forEach((chip) => {
        const slot = chips.indexOf(chip) + 1;
        const visible = slot > 0 && slot <= slotMax;
        chip.hidden = !visible;
        if (visible) chip.dataset.slot = String(slot);
        else delete chip.dataset.slot;
      });
      const more = this.querySelector('[data-gift-chip-more]');
      if (!more) return;
      more.dataset.desktop = chips.length > 4 ? '1' : '0';
      more.dataset.mobile = chips.length > 2 ? '1' : '0';
      const desktopCount = more.querySelector('[data-role="more-desktop"]');
      const mobileCount = more.querySelector('[data-role="more-mobile"]');
      if (desktopCount) desktopCount.textContent = `+${chips.length - 3}`;
      if (mobileCount) mobileCount.textContent = `+${chips.length - 2}`;
    }

    #setQuantity(value) {
      const quantity = Math.max(1, Number.parseInt(value, 10) || 1);
      const input = this.querySelector('[data-role="quantity"]');
      if (input) input.value = String(quantity);
      const addToCart = this.querySelector('add-to-cart');
      if (addToCart) addToCart.dataset.quantity = String(quantity);
    }
  }

  if (!customElements.get('fox-gift-box')) customElements.define('fox-gift-box', FoxGiftBox);
})();
