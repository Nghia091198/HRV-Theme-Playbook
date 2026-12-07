(() => {
  const CACHE_PREFIX = 'fox-stores:';
  const CACHE_TTL_MS = 30 * 60 * 1000;
  const GEO_TIMEOUT_MS = 10000;
  const TEXT = {
    loading: 'Đang tải danh sách cửa hàng…',
    noSheet: 'Chưa có dữ liệu cửa hàng.',
    error: 'Không tải được danh sách cửa hàng. Vui lòng thử lại sau.',
    empty: 'Không có cửa hàng phù hợp.',
    all: 'Tất cả',
    allLabel: 'Tất cả cửa hàng',
    nearLabel: 'Sắp xếp theo khoảng cách',
    locating: 'Đang xác định vị trí của bạn…',
    noGeo: 'Trình duyệt không hỗ trợ xác định vị trí.',
    denied: 'Bạn chưa cho phép truy cập vị trí. Hãy bật quyền vị trí cho trang để tìm cửa hàng gần nhất.',
    geoFailed: 'Không xác định được vị trí. Vui lòng thử lại.',
    noCoords: 'Các cửa hàng chưa có toạ độ để tính khoảng cách.',
    warehouse: 'Kho hàng',
    directions: 'Chỉ đường',
    mapPlaceholder: 'Bản đồ cửa hàng sẽ hiển thị tại đây.',
    mapNoStore: 'Chưa có cửa hàng để hiển thị trên bản đồ.',
    mapMissing: 'Cửa hàng này chưa có bản đồ.',
  };
  const COLUMNS = {
    name: ['ten cua hang', 'ten', 'cua hang'],
    type: ['loai'],
    street: ['dia chi', 'so nha', 'duong'],
    ward: ['phuong', 'xa'],
    district: ['quan', 'huyen'],
    province: ['tinh', 'thanh pho'],
    phone: ['dien thoai', 'so dien thoai', 'sdt', 'hotline'],
    hours: ['gio mo cua', 'gio'],
    services: ['dich vu'],
    map: ['ban do', 'map', 'iframe', 'google map'],
    lat: ['vi do', 'lat'],
    lng: ['kinh do', 'lng', 'long'],
  };

  const normalize = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

  function resolveCsvUrl(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.hostname !== 'docs.google.com') return parsed.href;
      if (/\/pub(html)?$/.test(parsed.pathname)) {
        parsed.pathname = parsed.pathname.replace(/\/pubhtml$/, '/pub');
        parsed.searchParams.set('output', 'csv');
        return parsed.href;
      }
      const sheet = parsed.pathname.match(/\/spreadsheets\/d\/([^/]+)/);
      if (sheet && sheet[1] !== 'e') {
        const gid = parsed.searchParams.get('gid') || (parsed.hash.match(/gid=(\d+)/) || [])[1] || '0';
        return `https://docs.google.com/spreadsheets/d/${sheet[1]}/export?format=csv&gid=${gid}`;
      }
      return parsed.href;
    } catch (error) {
      return '';
    }
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    const source = String(text || '').replace(/^\uFEFF/, '');
    for (let index = 0; index < source.length; index += 1) {
      const char = source[index];
      if (quoted) {
        if (char === '"' && source[index + 1] === '"') { cell += '"'; index += 1; } else if (char === '"') { quoted = false; } else { cell += char; }
      } else if (char === '"') {
        quoted = true;
      } else if (char === ',') {
        row.push(cell);
        cell = '';
      } else if (char === '\n' || char === '\r') {
        if (char === '\r' && source[index + 1] === '\n') index += 1;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += char;
      }
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function mapColumns(header) {
    const used = new Set();
    const result = {};
    Object.entries(COLUMNS).forEach(([field, aliases]) => {
      const index = header.findIndex((label, i) => !used.has(i) && aliases.some((alias) => label === alias || label.startsWith(`${alias} `) || label.startsWith(`${alias}/`)));
      if (index > -1) { result[field] = index; used.add(index); }
    });
    return result;
  }

  function toNumber(value) {
    const text = clean(value).replace(/\s/g, '');
    if (!text) return null;
    const normalized = /^-?\d+,\d+$/.test(text) ? text.replace(',', '.') : text;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  }

  function validCoords(lat, lng) {
    if (lat === null || lng === null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
    return { lat, lng };
  }

  function coordsFromText(text) {
    const lat = text.match(/!3d(-?\d+(?:\.\d+)?)/);
    const lng = text.match(/!2d(-?\d+(?:\.\d+)?)/);
    if (lat && lng) return validCoords(Number(lat[1]), Number(lng[1]));
    const at = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (at) return validCoords(Number(at[1]), Number(at[2]));
    const query = text.match(/[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i);
    if (query) return validCoords(Number(query[1]), Number(query[2]));
    return null;
  }

  function parseMap(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return { embed: '', coords: null };
    const source = (raw.match(/src\s*=\s*["']([^"']+)["']/i) || [])[1] || raw;
    try {
      const url = new URL(source.replace(/&amp;/g, '&'));
      const isGoogle = url.protocol === 'https:' && /(^|\.)google\.[a-z.]+$/i.test(url.hostname);
      const embed = isGoogle && url.pathname.startsWith('/maps/embed') ? url.href : '';
      return { embed, coords: coordsFromText(decodeURIComponent(url.href)) };
    } catch (error) {
      return { embed: '', coords: coordsFromText(raw) };
    }
  }

  function buildStores(rows) {
    const headerIndex = rows.findIndex((cells) => cells.some((cell) => clean(cell)));
    if (headerIndex < 0) return [];
    const columns = mapColumns(rows[headerIndex].map(normalize));
    if (columns.name === undefined) return [];
    const read = (cells, field) => (columns[field] === undefined ? '' : clean(cells[columns[field]]));

    return rows.slice(headerIndex + 1).map((cells) => {
      const name = read(cells, 'name');
      if (!name) return null;
      const province = read(cells, 'province');
      const address = ['street', 'ward', 'district', 'province'].map((field) => read(cells, field)).filter(Boolean).join(', ');
      const map = parseMap(columns.map === undefined ? '' : cells[columns.map]);
      const coords = validCoords(toNumber(read(cells, 'lat')), toNumber(read(cells, 'lng'))) || map.coords;
      const point = coords ? `${coords.lat},${coords.lng}` : '';
      const embed = map.embed
        || (point ? `https://maps.google.com/maps?q=${point}&z=16&output=embed` : '')
        || (address ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed` : '');
      const directions = point
        ? `https://www.google.com/maps/dir/?api=1&destination=${point}`
        : (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '');
      const phone = read(cells, 'phone');
      const tel = phone.replace(/[^\d+]/g, '');
      return {
        name,
        province,
        address,
        warehouse: normalize(read(cells, 'type')).includes('kho'),
        hours: read(cells, 'hours'),
        services: read(cells, 'services').split(';').map(clean).filter(Boolean),
        phone: tel.length >= 6 ? phone : '',
        tel: tel.length >= 6 ? tel : '',
        coords,
        embed,
        directions,
        search: normalize(`${name} ${address}`),
        distance: null,
      };
    }).filter(Boolean);
  }

  function distanceKm(from, to) {
    const rad = (deg) => (deg * Math.PI) / 180;
    const dLat = rad(to.lat - from.lat);
    const dLng = rad(to.lng - from.lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`);

  const ACTION_ICONS = {
    directions: '<path d="m3 11 18-8-8 18-2-8z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  };

  function actionLabel(button, role) {
    const existing = button.querySelector('.btn__label');
    if (existing) return existing;
    const label = document.createElement('span');
    const effect = document.createElement('span');
    label.className = 'btn__label';
    label.textContent = button.textContent.trim();
    effect.setAttribute('data-btn-effect-span', '');
    effect.setAttribute('aria-hidden', 'true');
    button.replaceChildren();
    button.insertAdjacentHTML('beforeend', `<svg class="fox-stores__action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">${ACTION_ICONS[role]}</svg>`);
    button.append(label, effect);
    button.setAttribute('button-effect', '');
    return label;
  }

  function readCache(key) {
    try {
      const cached = JSON.parse(window.sessionStorage.getItem(CACHE_PREFIX + key) || 'null');
      return cached && Date.now() - cached.savedAt < CACHE_TTL_MS ? cached.value : null;
    } catch (error) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      window.sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ savedAt: Date.now(), value }));
      return true;
    } catch (error) {
      return false;
    }
  }

  async function fetchCsv(url) {
    const cached = readCache(url);
    if (cached !== null) return cached;
    const response = await fetch(url, { credentials: 'omit' });
    if (!response.ok) throw new Error(`http-${response.status}`);
    const text = await response.text();
    writeCache(url, text);
    return text;
  }

  class StoreLocator extends HTMLElement {
    #stores = [];
    #province = '';
    #query = '';
    #selected = null;
    #origin = null;
    #abort = null;

    connectedCallback() {
      if (this.#abort) return;
      this.#abort = new AbortController();
      const { signal } = this.#abort;
      this.querySelector('[data-role="search"]')?.addEventListener('input', (event) => { this.#query = normalize(event.target.value); this.#render(); }, { signal });
      this.querySelector('[data-role="provinces"]')?.addEventListener('click', (event) => {
        const chip = event.target.closest('[data-province]');
        if (!chip) return;
        this.#province = chip.dataset.province;
        this.#render();
      }, { signal });
      this.querySelector('[data-role="near"]')?.addEventListener('click', () => this.#locate(), { signal });
      const chips = this.querySelector('[data-role="provinces"]');
      if (chips) this.#enableDragScroll(chips, signal);
      this.querySelector('[data-role="list"]')?.addEventListener('click', (event) => {
        const button = event.target.closest('[data-role="select"]');
        if (button) this.#select(this.#stores[Number(button.closest('[data-store-index]').dataset.storeIndex)]);
      }, { signal });
      this.#load();
    }

    disconnectedCallback() {
      this.#abort?.abort();
      this.#abort = null;
    }

    #enableDragScroll(container, signal) {
      const DRAG_THRESHOLD = 5;
      let startX = 0;
      let startScroll = 0;
      let pointerId = null;
      let dragged = false;
      const canScroll = () => container.scrollWidth > container.clientWidth + 1;

      container.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || !canScroll()) return;
        pointerId = event.pointerId;
        startX = event.clientX;
        startScroll = container.scrollLeft;
        dragged = false;
      }, { signal });
      container.addEventListener('pointermove', (event) => {
        if (event.pointerId !== pointerId) return;
        const distance = event.clientX - startX;
        if (!dragged && Math.abs(distance) < DRAG_THRESHOLD) return;
        if (!dragged) {
          dragged = true;
          container.setPointerCapture(pointerId);
          container.classList.add('is-dragging');
        }
        container.scrollLeft = startScroll - distance;
      }, { signal });
      const end = (event) => {
        if (event.pointerId !== pointerId) return;
        pointerId = null;
        container.classList.remove('is-dragging');
      };
      container.addEventListener('pointerup', end, { signal });
      container.addEventListener('pointercancel', end, { signal });
      container.addEventListener('click', (event) => {
        if (!dragged) return;
        dragged = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, { capture: true, signal });
      container.addEventListener('wheel', (event) => {
        if (!canScroll() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        const max = container.scrollWidth - container.clientWidth;
        const atEdge = (event.deltaY < 0 && container.scrollLeft <= 0) || (event.deltaY > 0 && container.scrollLeft >= max - 1);
        if (atEdge) return;
        event.preventDefault();
        container.scrollLeft += event.deltaY;
      }, { passive: false, signal });
    }

    #status(text) {
      const status = this.querySelector('[data-role="status"]');
      if (!status) return;
      status.textContent = text || '';
      status.hidden = !text;
    }

    async #load() {
      const url = resolveCsvUrl(this.dataset.sheetUrl);
      if (!url) {
        this.dataset.state = 'empty';
        this.#status(TEXT.noSheet);
        return;
      }
      try {
        this.#stores = buildStores(parseCsv(await fetchCsv(url)));
      } catch (error) {
        this.dataset.state = 'error';
        this.#status(TEXT.error);
        return;
      }
      if (!this.#stores.length) {
        this.dataset.state = 'empty';
        this.#status(TEXT.noSheet);
        return;
      }
      this.dataset.state = 'ready';
      this.#renderStats();
      this.#renderProvinces();
      this.#render();
    }

    #renderStats() {
      const stats = document.querySelector('[data-role="stats"]');
      if (!stats) return;
      const provinces = new Set(this.#stores.map((store) => store.province).filter(Boolean));
      stats.querySelector('[data-role="stat-stores"]').textContent = String(this.#stores.length);
      stats.querySelector('[data-role="stat-provinces"]').textContent = String(provinces.size);
      stats.querySelector('[data-role="stat-provinces"]').parentElement.hidden = !provinces.size;
      stats.hidden = false;
    }

    #renderProvinces() {
      const container = this.querySelector('[data-role="provinces"]');
      if (!container) return;
      const counts = new Map();
      this.#stores.forEach((store) => { if (store.province) counts.set(store.province, (counts.get(store.province) || 0) + 1); });
      container.hidden = counts.size < 2;
      const chip = (label, value, count) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'fox-stores__chip';
        button.dataset.province = value;
        button.textContent = label;
        const badge = document.createElement('span');
        badge.textContent = String(count);
        button.append(badge);
        return button;
      };
      container.replaceChildren(chip(TEXT.all, '', this.#stores.length), ...[...counts].map(([province, count]) => chip(province, province, count)));
    }

    #visibleStores() {
      const list = this.#stores.filter((store) => (!this.#province || store.province === this.#province) && (!this.#query || store.search.includes(this.#query)));
      if (!this.#origin) return list;
      return [...list].sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }

    #render() {
      this.querySelectorAll('[data-province]').forEach((chip) => {
        const active = chip.dataset.province === this.#province;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      const visible = this.#visibleStores();
      const list = this.querySelector('[data-role="list"]');
      const template = this.querySelector('[data-role="store-template"]');
      list.replaceChildren(...visible.map((store, position) => this.#renderStore(template, store, position)));
      this.#status(visible.length ? '' : TEXT.empty);
      if (!visible.includes(this.#selected)) this.#select(visible[0] || null);
      else this.#markSelected();
    }

    #renderStore(template, store, position) {
      const node = template.content.firstElementChild.cloneNode(true);
      node.dataset.storeIndex = String(this.#stores.indexOf(store));
      node.querySelector('[data-role="index"]').textContent = String(position + 1);
      node.querySelector('[data-role="name"]').textContent = store.name;
      const type = node.querySelector('[data-role="type"]');
      type.hidden = !store.warehouse;
      type.textContent = store.warehouse ? TEXT.warehouse : '';
      const distance = node.querySelector('[data-role="distance"]');
      distance.hidden = store.distance === null;
      if (store.distance !== null) distance.textContent = formatDistance(store.distance);
      const line = (role, value) => {
        const element = node.querySelector(`[data-role="${role}"]`);
        element.hidden = !value;
        if (value) element.querySelector('span').textContent = value;
      };
      line('address', store.address);
      line('hours', store.hours);
      line('services', store.services.join(' · '));
      const directions = node.querySelector('[data-role="directions"]');
      directions.hidden = !store.directions;
      if (store.directions) {
        actionLabel(directions, 'directions');
        directions.href = store.directions;
        directions.setAttribute('aria-label', `${TEXT.directions} tới ${store.name}`);
      }
      const phone = node.querySelector('[data-role="phone"]');
      phone.hidden = !store.tel;
      if (store.tel) {
        phone.href = `tel:${store.tel}`;
        phone.classList.remove('btn-primary');
        phone.classList.add('btn', 'btn-secondary');
        actionLabel(phone, 'phone').textContent = store.phone;
        phone.setAttribute('aria-label', `Gọi ${store.name}: ${store.phone}`);
      }
      return node;
    }

    #select(store) {
      this.#selected = store;
      this.#markSelected();
      const frame = this.querySelector('[data-role="map-frame"]');
      const empty = this.querySelector('[data-role="map-empty"]');
      if (!frame || !empty) return;
      const hasMap = Boolean(store?.embed);
      frame.hidden = !hasMap;
      empty.hidden = hasMap;
      if (hasMap && frame.getAttribute('src') !== store.embed) {
        frame.src = store.embed;
        frame.title = `Bản đồ ${store.name}`;
      }
      if (!hasMap) {
        const text = empty.querySelector('[data-role="map-empty-text"]');
        if (text) text.textContent = store ? TEXT.mapMissing : (this.#stores.length ? TEXT.mapNoStore : TEXT.mapPlaceholder);
      }
    }

    #markSelected() {
      this.querySelectorAll('[data-store-index]').forEach((node) => {
        const active = this.#stores[Number(node.dataset.storeIndex)] === this.#selected;
        node.classList.toggle('is-active', active);
        node.querySelector('[data-role="select"]').setAttribute('aria-pressed', String(active));
      });
    }

    #locate() {
      if (!this.#stores.some((store) => store.coords)) { this.#status(TEXT.noCoords); return; }
      if (!('geolocation' in navigator)) { this.#status(TEXT.noGeo); return; }
      const button = this.querySelector('[data-role="near"]');
      button.disabled = true;
      this.#status(TEXT.locating);
      navigator.geolocation.getCurrentPosition((position) => {
        button.disabled = false;
        this.#origin = { lat: position.coords.latitude, lng: position.coords.longitude };
        this.#stores.forEach((store) => { store.distance = store.coords ? distanceKm(this.#origin, store.coords) : null; });
        const label = this.querySelector('[data-role="sort-label"]');
        if (label) label.textContent = TEXT.nearLabel;
        this.#selected = null;
        this.#render();
      }, (error) => {
        button.disabled = false;
        this.#status(error.code === error.PERMISSION_DENIED ? TEXT.denied : TEXT.geoFailed);
      }, { enableHighAccuracy: false, timeout: GEO_TIMEOUT_MS, maximumAge: 5 * 60 * 1000 });
    }
  }

  window.FOX = window.FOX || {};
  window.FOX.storeLocator = { parseCsv, buildStores, parseMap, resolveCsvUrl, distanceKm };
  if (!customElements.get('store-locator')) customElements.define('store-locator', StoreLocator);
})();
