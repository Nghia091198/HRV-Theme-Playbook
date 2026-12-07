class FoxProductStory extends HTMLElement {
  #abort = null;
  #cards = [];
  #modal = null;
  #modalSlider = null;
  #outerSlider = null;
  #progressItems = [];
  #productScrollbar = null;
  #productScrollbarThumb = null;
  #resumeTimer = null;
  #viewportObserver = null;
  #wasPlaying = false;
  #modalOpen = false;
  #reducedMotion = false;

  connectedCallback() {
    this.destroy();
    this.#abort = new AbortController();
    this.#cards = [...this.querySelectorAll('[data-story-card]')];
    this.#modal = this.querySelector('modal-component');
    this.#modalSlider = this.querySelector('[data-story-modal-slider]');
    this.#outerSlider = this.querySelector('.fox-product-story__slider');
    this.#progressItems = [...this.querySelectorAll('[data-story-progress-item]')];
    this.#productScrollbar = this.querySelector('[data-product-scrollbar]');
    this.#productScrollbarThumb = this.querySelector('[data-product-scrollbar-thumb]');
    this.#reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    if (!this.#cards.length || !this.#modal || !this.#modalSlider) {
      this.dataset.state = 'error';
      return;
    }

    const { signal } = this.#abort;
    this.addEventListener('click', (event) => this.#onClick(event), { signal });
    this.addEventListener('pointerover', (event) => this.#onPointerOver(event), { signal });
    this.addEventListener('pointerout', (event) => this.#onPointerOut(event), { signal });
    this.addEventListener('focusin', (event) => this.#onFocusIn(event), { signal });
    this.addEventListener('focusout', (event) => this.#onFocusOut(event), { signal });
    this.addEventListener('slider:change', (event) => this.#onSliderChange(event), { signal });
    this.addEventListener('modal:opened', () => this.#onModalOpened(), { signal });
    this.addEventListener('modal:closed', () => this.#onModalClosed(), { signal });
    this.querySelectorAll('.fox-product-story__products').forEach((products) => {
      products.addEventListener('scroll', () => {
        if (products === this.#getActiveProducts()) this.#syncProductScrollbar(products);
      }, { signal, passive: true });
      this.#enableProductDrag(products, signal);
    });
    this.#bindProductScrollbar(signal);
    this.querySelector('[data-story-progress]')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const bar = event.currentTarget;
      const count = this.#progressItems.length;
      if (count < 2) return;
      const rect = bar.getBoundingClientRect();
      const index = Math.min(count - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * count)));
      if (index !== Number(this.dataset.activeIndex || 0)) this.#modalSlider.goTo(index);
    }, { signal });
    this.#hydrateWhenNear();
    this.#observeMedia();
    this.#observeCovers();
    this.#observeFrames();
    this.#bindDismissFollow(signal);
    this.dataset.state = 'ready';
  }

  #observeFrames() {
    const frames = Array.from(this.querySelectorAll('[data-video-frame]'));
    if (!frames.length) return;
    if (!('IntersectionObserver' in window)) {
      frames.forEach((frame) => frame.setAttribute('data-in-view', ''));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.toggleAttribute('data-in-view', entry.isIntersecting));
    });
    frames.forEach((frame) => observer.observe(frame));
    this.#abort?.signal.addEventListener('abort', () => observer.disconnect());
  }

  #observeCovers() {
    const videos = this.#cards
      .map((card) => card.querySelector('.fox-product-story__media > video'))
      .filter((video) => video?.dataset.videoSrc && !video.parentElement.querySelector(':scope > img'));
    if (!videos.length) return;
    const showCover = (video) => {
      if (video.getAttribute('src')) return;
      video.preload = 'metadata';
      video.src = `${video.dataset.videoSrc}#t=0.1`;
    };
    if (!('IntersectionObserver' in window)) {
      videos.forEach(showCover);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        showCover(entry.target);
      });
    }, { rootMargin: '200px' });
    videos.forEach((video) => observer.observe(video));
    this.#abort?.signal.addEventListener('abort', () => observer.disconnect());
  }

  // The backdrop close button follows the pointer (composited transform, one write per frame) and parks back in its
  // corner over the story surface, where the regular cursor is needed. Mouse devices only.
  #bindDismissFollow(signal) {
    const dismiss = this.querySelector('.fox-product-story__dismiss');
    const dialog = dismiss?.closest('dialog');
    if (!dismiss || !dialog || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const park = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      dismiss.removeAttribute('data-follow');
      dismiss.style.removeProperty('transform');
    };

    dialog.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (event.target.closest('[data-role="surface"]')) {
        // Over the story: fade out where it is (like a custom cursor) instead of jumping back to the corner.
        if (dismiss.dataset.follow === 'true') dismiss.dataset.follow = 'idle';
        return;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      dismiss.dataset.follow = 'true';
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const half = dismiss.offsetWidth / 2;
        dismiss.style.transform = `translate3d(${pointerX - half}px, ${pointerY - half}px, 0)`;
      });
    }, { signal, passive: true });
    dialog.addEventListener('pointerleave', park, { signal });
    this.addEventListener('modal:closed', park, { signal });
  }

  disconnectedCallback() { this.destroy(); }

  destroy() {
    this.#abort?.abort();
    this.#abort = null;
    this.#viewportObserver?.disconnect();
    this.#viewportObserver = null;
    clearTimeout(this.#resumeTimer);
    this.#pauseAll(true);
    this.#cards = [];
    this.#modal = null;
    this.#modalSlider = null;
    this.#outerSlider = null;
    this.#progressItems = [];
    this.#productScrollbar = null;
    this.#productScrollbarThumb = null;
    this.#modalOpen = false;
    this.dataset.state = 'idle';
  }

  #onClick(event) {
    const quickView = event.target.closest('[data-action="quickview"]');
    // Quick view owns the document-level click handler, so this event must keep bubbling.
    if (quickView && this.contains(quickView)) return;

    if (event.target.closest('[data-story-product-link], [data-story-product], product-card, add-to-cart')) {
      event.stopPropagation();
      return;
    }
    const trigger = event.target.closest('[data-action="open-story"]');
    if (!trigger || !this.contains(trigger) || this.dataset.state === 'opening' || this.dataset.state === 'closing') return;
    event.preventDefault();
    const card = trigger.closest('[data-story-card]');
    this.#openStory(Number(card?.dataset.storyIndex || 0), trigger);
  }

  #onPointerOver(event) {
    if (event.pointerType === 'touch' || this.dataset.hoverPreview === 'false' || this.#reducedMotion || this.#modalOpen) return;
    const card = event.target.closest('[data-story-card]');
    if (!card || card.contains(event.relatedTarget)) return;
    clearTimeout(this.#resumeTimer);
    this.#outerSlider?.pause?.();
    this.#playCard(card);
  }

  #onPointerOut(event) {
    const card = event.target.closest('[data-story-card]');
    if (!card || card.contains(event.relatedTarget)) return;
    this.#stopCard(card, true);
    this.#queueResume();
  }

  #onFocusIn(event) {
    const card = event.target.closest('[data-story-card]');
    if (!card || this.#reducedMotion || this.dataset.hoverPreview === 'false') return;
    clearTimeout(this.#resumeTimer);
    this.#outerSlider?.pause?.();
    this.#playCard(card);
  }

  #onFocusOut(event) {
    const card = event.target.closest('[data-story-card]');
    if (!card || card.contains(event.relatedTarget)) return;
    this.#stopCard(card, true);
    this.#queueResume();
  }

  async #openStory(index, trigger) {
    this.dataset.state = 'opening';
    this.#wasPlaying = Boolean(this.#outerSlider?.isPlaying);
    this.#outerSlider?.pause?.();
    this.#pauseAll(false);
    this.#modalSlider.goTo(index);
    this.dataset.activeIndex = String(index);
    this.#syncProgress(index);
    this.dispatchEvent(new CustomEvent('product-story:open', { bubbles: true, detail: { index } }));
    const opened = await this.#modal.open(trigger);
    if (!opened) this.dataset.state = 'ready';
  }

  #onModalOpened() {
    this.#modalOpen = true;
    this.dataset.state = 'open';
    this.#playModal(Number(this.#modalSlider.activeIndex || 0));
    this.#syncActiveProductScrollbar();
    const duration = parseFloat(getComputedStyle(this.#modal).getPropertyValue('--modal-duration')) || 320;
    setTimeout(() => { if (this.#modalOpen) this.#syncActiveProductScrollbar(); }, duration + 40);
  }

  #onModalClosed() {
    const index = Number(this.dataset.activeIndex || 0);
    this.#modalOpen = false;
    this.#pauseAll(true);
    this.dataset.state = 'ready';
    if (this.#wasPlaying && !this.#reducedMotion) this.#outerSlider?.play?.();
    this.dispatchEvent(new CustomEvent('product-story:close', { bubbles: true, detail: { index } }));
  }

  #onSliderChange(event) {
    if (event.target !== this.#modalSlider) return;
    const index = Number(event.detail?.index || 0);
    this.dataset.activeIndex = String(index);
    this.#syncProgress(index);
    if (this.#modalOpen) this.#playModal(index);
    this.#syncActiveProductScrollbar(index);
    this.dispatchEvent(new CustomEvent('product-story:change', { bubbles: true, detail: { index } }));
  }

  #queueResume() {
    clearTimeout(this.#resumeTimer);
    this.#resumeTimer = setTimeout(() => {
      if (!this.#modalOpen && !this.#reducedMotion && !this.matches(':hover') && !this.contains(document.activeElement)) {
        this.#outerSlider?.play?.();
      }
    }, 200);
  }

  #playCard(card) {
    this.#cards.forEach((item) => { if (item !== card) this.#stopCard(item, true); });
    const video = card.querySelector('video');
    if (!video) return;
    this.#loadVideo(video);
    video.play().then(() => { card.dataset.previewing = 'true'; }).catch(() => {});
  }

  #stopCard(card, reset) {
    const video = card?.querySelector('video');
    if (!video) return;
    video.pause();
    // Without a poster image the paused video is the cover: back to 0.1s (same as the #t=0.1 preload), past a
    // possible black first frame.
    const hasPoster = Boolean(card.querySelector('.fox-product-story__media > img'));
    if (reset && hasPoster && video.dataset.videoSrc && video.getAttribute('src')) {
      // A paused <video> keeps buffering the whole file; drop the source so a card that scrolled away stops
      // downloading (#loadVideo sets it again on the next preview).
      video.removeAttribute('src');
      video.load();
    } else if (reset) {
      try { video.currentTime = hasPoster ? 0 : 0.1; } catch (error) {}
    }
    card.removeAttribute('data-previewing');
  }

  #playModal(index) {
    const slides = [...this.#modalSlider.querySelectorAll('.swiper-slide')];
    const swiper = this.#modalSlider.swiper;
    const active = swiper?.slides?.[swiper.activeIndex]
      || this.#modalSlider.querySelector('.swiper-slide-active')
      || this.querySelectorAll('[data-story-modal-slide]')[index];
    slides.forEach((slide) => {
      const video = slide.querySelector('video');
      if (!video) return;
      if (slide === active) {
        this.#loadVideo(video);
        video.play().catch(() => {});
      } else {
        video.pause();
        try { video.currentTime = 0; } catch (error) {}
      }
    });
  }

  #pauseAll(reset) {
    this.querySelectorAll('video').forEach((video) => {
      video.pause();
      const isCover = video.matches('.fox-product-story__media > video') && !video.parentElement.querySelector(':scope > img');
      if (reset) try { video.currentTime = isCover ? 0.1 : 0; } catch (error) {}
    });
    this.#cards.forEach((card) => card.removeAttribute('data-previewing'));
  }

  #loadVideo(video) {
    if (video.src || !video.dataset.videoSrc) return;
    video.src = video.dataset.videoSrc;
    video.load();
  }

  #syncProgress(activeIndex) {
    this.#progressItems.forEach((item, index) => {
      item.dataset.active = String(index === activeIndex);
      item.dataset.complete = String(index < activeIndex);
      const fill = item.firstElementChild;
      if (!fill || index !== activeIndex || this.#reducedMotion) return;
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.removeProperty('animation');
    });
  }

  #syncActiveProductScrollbar(activeIndex = Number(this.dataset.activeIndex || 0)) {
    requestAnimationFrame(() => {
      this.#syncProductScrollbar(this.#getActiveProducts(activeIndex));
    });
  }

  #getActiveProducts(activeIndex = Number(this.dataset.activeIndex || 0)) {
    const swiper = this.#modalSlider?.swiper;
    const activeSlide = swiper?.slides?.[swiper.activeIndex] || this.#modalSlider?.querySelector('.swiper-slide-active');
    if (activeSlide) return activeSlide.querySelector('.fox-product-story__products');
    const slide = this.querySelector(`[data-story-modal-slide][data-story-index="${activeIndex}"]`);
    return slide?.querySelector('.fox-product-story__products') || null;
  }

  #enableProductDrag(products, signal) {
    let pointerId = null;
    let startX = 0;
    let startScrollLeft = 0;
    let moved = false;

    products.addEventListener('pointerdown', (event) => {
      // Interactive quickview controls must not enter the horizontal drag gesture.
      const startedOnQuickView = event.target.closest('[data-action="quickview"]');
      if (
        event.button !== 0
        || startedOnQuickView
        || products.scrollWidth <= products.clientWidth
      ) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScrollLeft = products.scrollLeft;
      moved = false;
      products.dataset.dragging = 'true';
      products.setPointerCapture?.(pointerId);
    }, { signal });

    products.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointerId) return;
      const distance = startX - event.clientX;
      if (Math.abs(distance) > 3) moved = true;
      if (!moved) return;
      event.preventDefault();
      products.scrollLeft = startScrollLeft + distance;
    }, { signal });

    const finishDrag = (event) => {
      if (event.pointerId !== pointerId) return;
      if (products.hasPointerCapture?.(pointerId)) products.releasePointerCapture(pointerId);
      products.removeAttribute('data-dragging');
      pointerId = null;
    };
    products.addEventListener('pointerup', finishDrag, { signal });
    products.addEventListener('pointercancel', finishDrag, { signal });
    products.addEventListener('click', (event) => {
      // Let commerce handle quickview clicks even if a previous drag set moved.
      if (event.target.closest('[data-action="quickview"]')) {
        moved = false;
        return;
      }
      if (!moved) return;
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    }, { signal, capture: true });
  }

  #productOffsets(products) {
    const items = [...products.querySelectorAll(':scope > .fox-product-story__product')];
    const overflow = Math.max(0, products.scrollWidth - products.clientWidth);
    const start = items[0]?.offsetLeft || 0;
    return [...new Set(items.map((item) => Math.min(overflow, Math.max(0, item.offsetLeft - start))))];
  }

  #nearestProductOffset(products, left) {
    const offsets = this.#productOffsets(products);
    if (!offsets.length) return left;
    return offsets.reduce((best, offset) => (Math.abs(offset - left) < Math.abs(best - left) ? offset : best), offsets[0]);
  }

  #bindProductScrollbar(signal) {
    const track = this.#productScrollbar;
    const thumb = this.#productScrollbarThumb;
    if (!track || !thumb) return;
    let drag = null;

    track.addEventListener('pointerdown', (event) => {
      const products = this.#getActiveProducts();
      if (event.button !== 0 || !products) return;
      const overflow = products.scrollWidth - products.clientWidth;
      if (overflow <= 0) return;
      event.preventDefault();
      event.stopPropagation();
      this.#syncProductScrollbar(products);
      const trackRect = track.getBoundingClientRect();
      const thumbRect = thumb.getBoundingClientRect();
      const travel = Math.max(1, trackRect.width - thumbRect.width);
      if (event.clientX >= thumbRect.left - 4 && event.clientX <= thumbRect.right + 4) {
        drag = { pointerId: event.pointerId, products, startX: event.clientX, startLeft: products.scrollLeft, ratio: overflow / travel };
        track.dataset.dragging = 'true';
        products.style.scrollBehavior = 'auto';
        track.setPointerCapture?.(event.pointerId);
        return;
      }
      const position = Math.min(1, Math.max(0, (event.clientX - trackRect.left - thumbRect.width / 2) / travel));
      const offsets = this.#productOffsets(products);
      const index = Math.round(position * (offsets.length - 1));
      products.scrollTo({ left: offsets[index] ?? position * overflow, behavior: this.#reducedMotion ? 'auto' : 'smooth' });
    }, { signal });

    track.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag.products.scrollLeft = drag.startLeft + (event.clientX - drag.startX) * drag.ratio;
    }, { signal });

    const finish = (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const { products } = drag;
      if (track.hasPointerCapture?.(event.pointerId)) track.releasePointerCapture(event.pointerId);
      track.removeAttribute('data-dragging');
      products.style.removeProperty('scroll-behavior');
      drag = null;
      products.scrollTo({ left: this.#nearestProductOffset(products, products.scrollLeft), behavior: this.#reducedMotion ? 'auto' : 'smooth' });
    };
    track.addEventListener('pointerup', finish, { signal });
    track.addEventListener('pointercancel', finish, { signal });
    track.addEventListener('click', (event) => event.stopPropagation(), { signal });
  }

  #syncProductScrollbar(products) {
    if (!products || !this.#productScrollbar || !this.#productScrollbarThumb) return;
    const overflow = Math.max(0, products.scrollWidth - products.clientWidth);
    const trackWidth = this.#productScrollbar.clientWidth;
    const thumbWidth = overflow > 0
      ? Math.max(28, trackWidth * (products.clientWidth / products.scrollWidth))
      : trackWidth;
    const position = overflow > 0 ? products.scrollLeft / overflow : 0;
    this.#productScrollbarThumb.style.width = `${thumbWidth}px`;
    this.#productScrollbarThumb.style.transform = `translateX(${Math.max(0, trackWidth - thumbWidth) * position}px)`;
    this.#productScrollbar.hidden = products.scrollWidth <= products.clientWidth + 1;
  }

  #observeMedia() {
    if (!('IntersectionObserver' in window)) return;
    // Mobile previews start only for a card that stays in view for a moment (the row is a moving marquee: cards that
    // just pass by must not start downloading their video).
    const timers = new Map();
    const PREVIEW_DELAY = 800;
    this.#viewportObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        clearTimeout(timers.get(entry.target));
        timers.delete(entry.target);
        if (entry.isIntersecting) {
          if (this.dataset.mobilePreview !== 'false' && !this.#reducedMotion && !this.#modalOpen && !window.matchMedia('(hover: hover)').matches) {
            timers.set(entry.target, setTimeout(() => {
              timers.delete(entry.target);
              if (!this.#modalOpen) this.#playCard(entry.target);
            }, PREVIEW_DELAY));
          }
        } else {
          this.#stopCard(entry.target, true);
        }
      });
    }, { rootMargin: '0px', threshold: 0.65 });
    this.#cards.forEach((card) => this.#viewportObserver.observe(card));
    this.#abort?.signal.addEventListener('abort', () => timers.forEach((timer) => clearTimeout(timer)));
  }

  #hydrateWhenNear() {
    if (!('IntersectionObserver' in window)) {
      this.#hydrateProducts();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      this.#hydrateProducts();
    }, { rootMargin: '600px 0px' });
    observer.observe(this);
    this.#abort?.signal.addEventListener('abort', () => observer.disconnect());
  }

  async #hydrateProducts() {
    const targets = [...this.querySelectorAll('[data-story-product]')];
    await Promise.all(targets.map(async (target) => {
      const handle = window.FOX?.normalizeProductHandle?.(target.dataset.productHandle);
      if (!handle || typeof window.FOX?.loadProductFragment !== 'function') {
        target.dataset.state = 'error';
        return;
      }
      try {
        const fragment = await window.FOX.loadProductFragment(handle, 'product-loop-data'); 
        const product = fragment.querySelector('product-card');
        if (!product) throw new Error('missing-product-markup');
        product.classList.add('product-card--story');
        const storyProduct = product.cloneNode(true);
        target.replaceChildren(storyProduct);
        target.dataset.state = 'ready';
        this.#syncThumbnail(handle, product);
      } catch (error) {
        target.dataset.state = 'error';
        console.warn(`[FOX Product Story] Unable to load product "${handle}".`, error);
      }
    }));
    this.#syncActiveProductScrollbar();
  }

  #syncThumbnail(handle, product) {
    const image = product.querySelector('.proloop--image-front');
    if (!image?.src) return;
    this.querySelectorAll(`[data-story-product-link][data-product-handle="${CSS.escape(handle)}"]`).forEach((link) => {
      const thumbnail = document.createElement('img');
      thumbnail.src = window.FOX?.sizedImageUrl?.(image.getAttribute('src'), 'small') || image.src;
      thumbnail.alt = '';
      thumbnail.width = 44;
      thumbnail.height = 44;
      thumbnail.loading = 'lazy';
      link.replaceChildren(thumbnail);
    });
  }
}

if (!customElements.get('fox-product-story')) {
  customElements.define('fox-product-story', FoxProductStory);
}
