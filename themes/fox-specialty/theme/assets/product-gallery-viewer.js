(() => {
  const ZOOM_SCALE = 2.2;
  const SWIPE_THRESHOLD = 50;
  const DESKTOP_QUERY = '(min-width: 992px)';
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class ProductGalleryViewer extends HTMLElement {
    #abort = null;
    #images = [];
    #index = 0;
    #dialog = null;
    #trigger = null;
    #zoom = { scale: 1, x: 0, y: 0, dragging: false, startX: 0, startY: 0 };
    #touchStartX = 0;
    #requestId = 0;
    #loaded = new Map();

    connectedCallback() {
      if (this.#abort) return;
      try {
        this.#images = JSON.parse(this.querySelector('[data-role="gallery-images"]')?.textContent || '[]');
      } catch {
        this.#images = [];
      }
      if (!this.#images.length) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.addEventListener('click', (event) => {
        const tile = event.target.closest('[data-gallery-open]');
        if (tile) this.open(Number(tile.dataset.galleryOpen) || 0, tile);
      }, { signal });
      const product = this.closest('product-component');
      product?.addEventListener('click', (event) => {
        if (window.matchMedia(DESKTOP_QUERY).matches) return;
        const media = event.target.closest('[data-role="media"]');
        if (!media || !media.querySelector('img') || !product.contains(media)) return;
        this.open(Number(media.dataset.mediaIndex) || 0, media);
      }, { signal });
      product?.addEventListener('product:variant-change', (event) => this.#showVariantImage(event.detail?.variant), { signal });
      this.dataset.state = 'ready';
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
      this.#dialog?.remove();
      this.#dialog = null;
    }

    #showVariantImage(variant) {
      const featured = typeof variant?.featured_image === 'string' ? variant.featured_image : variant?.featured_image?.src;
      const mainImage = this.querySelector('[data-role="grid-main-image"]');
      if (!featured || !mainImage) return;
      const normalize = (value) => String(value || '').replace(/^https?:/i, '').split('?')[0].replace(/_(compact|grande|master|\d+x\d+)(?=\.[a-z]+$)/i, '');
      const index = this.#images.findIndex((image) => normalize(image.src) === normalize(featured));
      if (index < 0) return;
      const sized = window.FOX?.sizedImageUrl ?? ((url) => url);
      mainImage.removeAttribute('srcset');
      mainImage.src = sized(this.#images[index].src, '1024x1024');
      mainImage.alt = this.#images[index].alt;
      mainImage.closest('[data-gallery-open]').dataset.galleryOpen = String(index);
    }

    #build() {
      const dialog = document.createElement('dialog');
      dialog.className = 'fox-gallery-viewer';
      dialog.setAttribute('aria-label', 'Thư viện ảnh sản phẩm');
      dialog.innerHTML = `
        <div class="fox-gallery-viewer__top">
          <span class="fox-gallery-viewer__counter" data-role="counter" aria-live="polite"></span>
          <button type="button" class="fox-gallery-viewer__close" data-action="close" aria-label="Đóng">×</button>
        </div>
        <div class="fox-gallery-viewer__stage" data-role="stage">
          <img class="fox-gallery-viewer__image" data-role="image" alt="" decoding="async" draggable="false">
          <button type="button" class="fox-gallery-viewer__nav fox-gallery-viewer__nav--prev" data-action="prev" aria-label="Ảnh trước">‹</button>
          <button type="button" class="fox-gallery-viewer__nav fox-gallery-viewer__nav--next" data-action="next" aria-label="Ảnh tiếp theo">›</button>
        </div>
        <ul class="fox-gallery-viewer__thumbs" data-role="thumbs" role="list"></ul>`;
      const thumbs = dialog.querySelector('[data-role="thumbs"]');
      this.#images.forEach((image, index) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'fox-gallery-viewer__thumb';
        button.dataset.index = String(index);
        button.setAttribute('aria-label', `Xem ảnh ${index + 1}`);
        const thumb = document.createElement('img');
        thumb.src = image.thumb;
        thumb.alt = '';
        thumb.loading = 'lazy';
        button.append(thumb);
        item.append(button);
        thumbs.append(item);
      });
      dialog.addEventListener('click', (event) => this.#onDialogClick(event));
      dialog.addEventListener('keydown', (event) => this.#onKey(event));
      dialog.addEventListener('close', () => this.#onClose());
      const stage = dialog.querySelector('[data-role="stage"]');
      stage.addEventListener('dblclick', (event) => this.#toggleZoom(event));
      stage.addEventListener('wheel', (event) => this.#onWheel(event), { passive: false });
      stage.addEventListener('pointerdown', (event) => this.#onPointerDown(event));
      stage.addEventListener('pointermove', (event) => this.#onPointerMove(event));
      stage.addEventListener('pointerup', () => { this.#zoom.dragging = false; });
      stage.addEventListener('touchstart', (event) => { this.#touchStartX = event.touches[0].clientX; }, { passive: true });
      stage.addEventListener('touchend', (event) => this.#onSwipe(event.changedTouches[0].clientX), { passive: true });
      document.body.append(dialog);
      return dialog;
    }

    open(index, trigger) {
      this.#dialog ??= this.#build();
      this.#trigger = trigger || null;
      document.documentElement.classList.add('fox-gallery-viewer-open');
      this.#dialog.showModal();
      this.#show(index);
      this.#dialog.querySelector('[data-action="close"]').focus();
    }

    #onClose() {
      document.documentElement.classList.remove('fox-gallery-viewer-open');
      this.#resetZoom();
      this.#trigger?.focus?.();
    }

    #show(index) {
      const count = this.#images.length;
      this.#index = (index + count) % count;
      const image = this.#images[this.#index];
      const element = this.#dialog.querySelector('[data-role="image"]');
      const requestId = ++this.#requestId;
      this.#resetZoom();
      element.alt = image.alt;
      if (element.dataset.src !== image.src) {
        element.classList.add('is-loading');
        this.#load(image.src).then(() => {
          if (requestId !== this.#requestId) return;
          element.src = image.src;
          element.dataset.src = image.src;
          element.classList.remove('is-loading');
        });
      }
      this.#load(this.#images[(this.#index + 1) % count].src);
      this.#load(this.#images[(this.#index - 1 + count) % count].src);
      this.#dialog.querySelector('[data-role="counter"]').textContent = `${this.#index + 1} / ${count}`;
      this.#dialog.querySelectorAll('.fox-gallery-viewer__thumb').forEach((thumb, thumbIndex) => {
        const active = thumbIndex === this.#index;
        thumb.classList.toggle('is-active', active);
        thumb.setAttribute('aria-current', active ? 'true' : 'false');
        if (active) thumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
      });
    }

    #load(src) {
      if (!this.#loaded.has(src)) {
        const loader = new Image();
        loader.decoding = 'async';
        loader.src = src;
        this.#loaded.set(src, loader.decode().catch(() => {}));
      }
      return this.#loaded.get(src);
    }

    #onDialogClick(event) {
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'close') this.#dialog.close();
      else if (action === 'prev') this.#show(this.#index - 1);
      else if (action === 'next') this.#show(this.#index + 1);
      const thumb = event.target.closest('.fox-gallery-viewer__thumb');
      if (thumb) this.#show(Number(thumb.dataset.index));
    }

    #onKey(event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.#show(this.#index - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); this.#show(this.#index + 1); }
    }

    #onSwipe(endX) {
      if (this.#zoom.scale > 1) return;
      const delta = endX - this.#touchStartX;
      if (Math.abs(delta) < SWIPE_THRESHOLD) return;
      this.#show(this.#index + (delta < 0 ? 1 : -1));
    }

    #applyZoom() {
      const image = this.#dialog.querySelector('[data-role="image"]');
      image.style.transform = this.#zoom.scale > 1 ? `translate(${this.#zoom.x}px, ${this.#zoom.y}px) scale(${this.#zoom.scale})` : '';
      this.#dialog.classList.toggle('is-zoomed', this.#zoom.scale > 1);
    }

    #resetZoom() {
      Object.assign(this.#zoom, { scale: 1, x: 0, y: 0, dragging: false });
      if (this.#dialog) this.#applyZoom();
    }

    #toggleZoom(event) {
      if (event.target.closest('[data-action]')) return;
      if (this.#zoom.scale > 1) this.#resetZoom();
      else {
        this.#zoom.scale = ZOOM_SCALE;
        this.#applyZoom();
      }
    }

    #onWheel(event) {
      event.preventDefault();
      this.#zoom.scale = Math.min(4, Math.max(1, this.#zoom.scale - event.deltaY * 0.002));
      if (this.#zoom.scale === 1) this.#resetZoom();
      else this.#applyZoom();
    }

    #onPointerDown(event) {
      if (this.#zoom.scale <= 1 || event.target.closest('[data-action]')) return;
      Object.assign(this.#zoom, { dragging: true, startX: event.clientX - this.#zoom.x, startY: event.clientY - this.#zoom.y });
    }

    #onPointerMove(event) {
      if (!this.#zoom.dragging) return;
      this.#zoom.x = event.clientX - this.#zoom.startX;
      this.#zoom.y = event.clientY - this.#zoom.startY;
      this.#applyZoom();
    }
  }

  if (!customElements.get('product-gallery-viewer')) customElements.define('product-gallery-viewer', ProductGalleryViewer);
})();

