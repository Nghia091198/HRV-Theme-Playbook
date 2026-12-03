(() => {
    const FOX = (window.FOX = window.FOX || {});
    const routes = FOX.config?.routes || {};

    const CART_EVENTS = {
        changed: 'cart:changed',
        added: 'cart:added',
    };

    const CART_ROUTES = {
        view: routes.cartView || '/cart?view=data',
        add: routes.cartAdd || '/cart/add.js',
        change: routes.cartChange || '/cart/change.js',
        update: routes.cartUpdate || '/cart/update.js',
        checkout: '/checkout',
    };

    const VIEW = '[data-role="cart-view"]';
    const NOTE_INPUT = '[data-role="note-input"]';
    const CART_COUNT = '.fox-header-action__badge:not(.fox-header-action__badge--wishlist), [data-role="cart-count"]';
    const NOTE_SAVE_DELAY = 600;

    const http = FOX.http;
    if (!http) {
        console.warn('[FOX.cart] Thiếu FOX.http — nạp http.js trước cart.js.');
        return;
    }

    let version = 0;
    let pending = 0;

    const emit = (name, detail) =>
        document.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

    const busy = (delta) => {
        pending = Math.max(0, pending + delta);
        document
            .querySelectorAll('cart-root')
            .forEach((el) => el.toggleAttribute('data-busy', pending > 0));
    };

    const readView = (view) => ({
        itemCount: Number(view?.dataset.itemCount) || 0,
        totalPrice: Number(view?.dataset.totalPrice) || 0,
    });

    const formatMoney = (amount) => {
        const value = window.ShopMoney(amount);
        const currency = window.Haravan?.currency || window.HaravanAnalytics?.meta?.currency;
        return currency === 'VND' && !/(\u20ab|VND)/i.test(value)
            ? `${value}\u20ab`
            : value;
    };

    async function render() {
        const token = ++version;
        const doc = await http.html(CART_ROUTES.view);
        const next = doc.querySelector(VIEW);
        if (!next) throw new Error('Không thể tải giỏ hàng. Vui lòng thử lại.');
        if (token !== version) return null;

        document.querySelectorAll(VIEW).forEach((old) => {
            const fresh = next.cloneNode(true);
            const host = old.closest('cart-root');
            old.replaceWith(fresh);
            host?.afterRender?.(fresh);
        });
        return next;
    }

    // Haravan gộp các dòng cùng variant và ghi đè properties, nên phần chia giỏ quà lưu ở cart attribute.
    const BASKET_ATTRIBUTE = 'Giỏ quà';
    const BASKET_SUMMARY_ATTRIBUTE = 'Chi tiết giỏ quà';
    const BASKET_NAME_UNSAFE = /[;=,:|]/g;

    const basketName = (name) => String(name || '').replace(BASKET_NAME_UNSAFE, ' ').replace(/\s+/g, ' ').trim();

    async function fetchCart() {
        const response = await fetch('/cart.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('Không tải được giỏ hàng. Vui lòng thử lại.');
        return response.json();
    }

    function parseBaskets(value) {
        const baskets = new Map();
        String(value || '').split(';').forEach((entry) => {
            const [rawName, list = ''] = entry.split('=');
            const name = basketName(rawName);
            if (!name) return;
            const entries = baskets.get(name) || new Map();
            list.split(',').forEach((pair) => {
                const [variantId, quantity] = pair.split(':').map(Number);
                if (variantId > 0 && quantity > 0) entries.set(variantId, (entries.get(variantId) || 0) + quantity);
            });
            baskets.set(name, entries);
        });
        return baskets;
    }

    function setBasketEntry(baskets, name, variantId, quantity) {
        const entries = baskets.get(name) || new Map();
        if (quantity > 0) entries.set(Number(variantId), quantity);
        else entries.delete(Number(variantId));
        baskets.set(name, entries);
    }

    function addBasketEntry(baskets, name, variantId, quantity) {
        const current = baskets.get(name)?.get(Number(variantId)) || 0;
        setBasketEntry(baskets, name, variantId, current + quantity);
    }

    function replaceBasketEntry(baskets, name, fromId, toId, quantity) {
        const entries = baskets.get(name) || new Map();
        const merged = (entries.get(Number(toId)) || 0) + quantity;
        const next = new Map();
        entries.forEach((current, variantId) => {
            if (variantId === Number(fromId)) next.set(Number(toId), merged);
            else if (variantId !== Number(toId)) next.set(variantId, current);
        });
        if (!next.has(Number(toId))) next.set(Number(toId), merged);
        baskets.set(name, next);
    }

    function fitBasketsToLines(baskets, items) {
        const available = new Map();
        items.forEach((item) => {
            const id = Number(item.variant_id);
            available.set(id, (available.get(id) || 0) + Number(item.quantity));
        });
        baskets.forEach((entries, name) => {
            entries.forEach((quantity, variantId) => {
                const left = available.get(variantId) || 0;
                const kept = Math.min(quantity, left);
                available.set(variantId, left - kept);
                if (kept > 0) entries.set(variantId, kept);
                else entries.delete(variantId);
            });
            if (!entries.size) baskets.delete(name);
        });
    }

    const formatBaskets = (baskets) => Array.from(baskets, ([name, entries]) =>
        `${name}=${Array.from(entries, ([variantId, quantity]) => `${variantId}:${quantity}`).join(',')}`
    ).join(';');

    function describeBaskets(baskets, items) {
        const titles = new Map(items.map((item) => [
            Number(item.variant_id),
            [item.title, item.variant_title].filter((part) => part && part !== 'Default Title').join(' - '),
        ]));
        return Array.from(baskets, ([name, entries]) =>
            `${name}: ${Array.from(entries, ([variantId, quantity]) => `${titles.get(variantId) || variantId} ×${quantity}`).join(', ')}`
        ).join(' | ');
    }

    function lineBasketLabel(baskets, item) {
        const variantId = Number(item.variant_id);
        const parts = [];
        let allocated = 0;
        baskets.forEach((entries, name) => {
            const quantity = entries.get(variantId) || 0;
            if (!quantity) return;
            allocated += quantity;
            parts.push(`${name} ×${quantity}`);
        });
        if (parts.length && Number(item.quantity) > allocated) parts.push(`Lẻ ×${Number(item.quantity) - allocated}`);
        return parts.join(', ');
    }

    // /cart/change.js của Haravan bỏ qua properties; /cart/add.js với quantity 0 ghi properties mà không đổi số lượng.
    async function writeLineBasketLabels(baskets, items) {
        for (const item of items) {
            const label = lineBasketLabel(baskets, item);
            const properties = { ...(item.properties || {}) };
            if ((properties[BASKET_ATTRIBUTE] || '') === label) continue;
            if (label) properties[BASKET_ATTRIBUTE] = label;
            else delete properties[BASKET_ATTRIBUTE];
            const body = new URLSearchParams({ id: String(item.variant_id), quantity: '0' });
            Object.entries(properties).forEach(([key, value]) => body.append(`properties[${key}]`, String(value ?? '')));
            await fetch(CART_ROUTES.add, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' }, body });
        }
    }

    async function saveBaskets(edit = null) {
        const current = await fetchCart();
        const stored = current.attributes?.[BASKET_ATTRIBUTE] || '';
        if (!stored && !edit) return;
        const baskets = parseBaskets(stored);
        edit?.(baskets);
        fitBasketsToLines(baskets, current.items || []);
        const value = formatBaskets(baskets);
        if (value !== stored || edit) {
            await http.json(CART_ROUTES.update, {
                method: 'POST',
                body: {
                    [`attributes[${BASKET_ATTRIBUTE}]`]: value,
                    [`attributes[${BASKET_SUMMARY_ATTRIBUTE}]`]: describeBaskets(baskets, current.items || []),
                },
            });
        }
        await writeLineBasketLabels(baskets, current.items || []);
    }

    async function setLineQuantity(line, quantity) {
        if (quantity > 0) return changeQuantity(line, quantity);
        return change(line, 0);
    }

    const BUYING_OFF_CLASS = 'fox-buying-off';
    const BUYING_OFF_MESSAGE = 'Tính năng mua hàng đang tạm tắt.';

    function addLine(variantId, quantity, properties) {
        const body = { id: variantId, quantity };
        if (properties) {
            Object.entries(properties).forEach(([key, value]) => {
                body[`properties[${key}]`] = value;
            });
        }
        return http.json(CART_ROUTES.add, { method: 'POST', body });
    }

    async function rawAdd(variantId, quantity, properties) {
        if (document.body?.classList.contains(BUYING_OFF_CLASS)) {
            throw new Error(BUYING_OFF_MESSAGE);
        }
        const handleAdd = FOX.promotion?.handleAdd;
        if (typeof handleAdd === 'function') {
            try {
                return await handleAdd({ variantId, quantity, properties }, addLine);
            } catch (error) {
                if (error?.promotionHandled) throw error;
                console.warn('[FOX.cart] Khuyến mãi lỗi, thêm sản phẩm như thường.', error?.message);
            }
        }
        return addLine(variantId, quantity, properties);
    }

    const change = (line, quantity) =>
        http.json(CART_ROUTES.change, {
            method: 'POST',
            body: { line, quantity },
        });

    async function updateLines(quantities) {
        const body = new URLSearchParams();
        quantities.forEach((quantity) => body.append('updates[]', String(Math.max(0, Number(quantity) || 0))));
        const response = await fetch(CART_ROUTES.update, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body,
        });
        if (!response.ok) throw new Error('Không cập nhật được giỏ hàng. Vui lòng thử lại.');
        return response.json();
    }

    async function changeQuantity(line, quantity) {
        let plan = null;
        if (typeof FOX.promotion?.planQuantity === 'function') {
            try {
                plan = await FOX.promotion.planQuantity(line, quantity);
            } catch (error) {
                console.warn('[FOX.cart] Khuyến mãi lỗi, đổi số lượng như thường.', error?.message);
            }
        }
        if (Array.isArray(plan)) return updateLines(plan);
        if (plan?.addLine) {
            await addLine(plan.addLine.variantId, plan.addLine.quantity);
            const response = await fetch('/cart.js', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error('Không tải được giỏ hàng. Vui lòng thử lại.');
            return response.json();
        }
        return change(line, quantity);
    }

    function preview(view) {
        if (!view || typeof window.ShopMoney !== 'function') return;

        let total = Number(view.dataset.totalPrice) || 0;
        let count = Number(view.dataset.itemCount) || 0;
        view.querySelectorAll('[data-role="item"]').forEach((item) => {
            const quantity = Number.parseInt(item.querySelector('[data-role="quantity"]')?.value, 10);
            const previous = Number(item.dataset.quantity);
            const price = Number(item.dataset.unitPrice);
            if (!Number.isFinite(quantity) || !Number.isFinite(previous) || !Number.isFinite(price)) return;

            total += (quantity - previous) * price;
            count += quantity - previous;
            const sale = item.querySelector('.fox-mini-cart__price-sale');
            const original = item.querySelector('.fox-mini-cart__price-original');
            if (sale) sale.textContent = formatMoney(price);
            if (original) original.textContent = formatMoney(Number(item.dataset.compareAtPrice));
        });

        view.querySelectorAll('[data-role="total-price"]').forEach((node) => { node.textContent = formatMoney(total); });
        view.querySelectorAll('[data-role="item-count"]').forEach((node) => { node.textContent = String(Math.max(0, count)); });

        const shipping = view.querySelector('[data-role="free-shipping"]');
        const { enabled, threshold: configuredThreshold } = FOX.config?.cart?.freeShipping || {};
        const threshold = Number(shipping?.dataset.threshold || configuredThreshold);
        if (!shipping || !enabled || !(Number(threshold) > 0)) return;
        const progress = shipping.querySelector('[data-role="free-shipping-progress"]');
        const message = shipping.querySelector('[data-role="free-shipping-message"]');
        if (progress) progress.style.width = `${Math.min(100, Math.max(0, total / threshold * 100))}%`;
        if (message) message.textContent = total >= threshold
            ? '\u0110\u01a1n h\u00e0ng \u0111\u00e3 \u0111\u1ee7 \u0111i\u1ec1u ki\u1ec7n mi\u1ec5n ph\u00ed v\u1eadn chuy\u1ec3n.'
            : `B\u1ea1n c\u00f2n ${formatMoney(threshold - total)} \u0111\u1ec3 \u0111\u01b0\u1ee3c mi\u1ec5n ph\u00ed v\u1eadn chuy\u1ec3n.`;
    }

    function syncQuantity(response) {
        const views = Array.from(document.querySelectorAll(VIEW));
        const items = response?.items;
        if (!views.length || !Array.isArray(items) ||
            !Number.isFinite(Number(response.total_price)) ||
            !Number.isFinite(Number(response.item_count)) ||
            typeof window.ShopMoney !== 'function') return null;

        const rowsByView = views.map((view) => Array.from(view.querySelectorAll('[data-role="item"]')));
        if (rowsByView.some((rows) => rows.length !== items.length || rows.some((row, index) =>
            Number(row.dataset.variantId) !== Number(items[index].variant_id ?? items[index].id) ||
            !Number.isFinite(Number(items[index].quantity)) ||
            !Number.isFinite(Number(items[index].price))))) return null;

        views.forEach((view, viewIndex) => {
            rowsByView[viewIndex].forEach((row, index) => {
                const item = items[index];
                row.dataset.quantity = String(item.quantity);
                row.dataset.unitPrice = String(item.price);
                row.dataset.state = 'idle';
                const input = row.querySelector('[data-role="quantity"]');
                if (input) input.value = item.quantity;
            });
            view.dataset.itemCount = String(response.item_count);
            view.dataset.totalPrice = String(response.total_price);
            preview(view);
        });
        return views[0];
    }

    async function mutate(reason, run, sync = null) {
        busy(1);
        try {
            const response = await run();
            const view = (sync && sync(response)) || await render();
            if (!view) return null;
            const detail = { reason, ...readView(view) };
            emit(CART_EVENTS.changed, detail);
            return detail;
        } finally {
            busy(-1);
        }
    }

    FOX.cart = {
        events: CART_EVENTS,
        routes: CART_ROUTES,
        preview,
        addLine,

        get snapshot() {
            return readView(document.querySelector(VIEW));
        },

        get itemCount() {
            return this.snapshot.itemCount;
        },

        async add(variantId, quantity = 1, properties = null) {
            const result = await mutate('add', async () => {
                await rawAdd(variantId, quantity, properties);
                await saveBaskets();
            });
            emit(CART_EVENTS.added, { variantId, quantity });
            return result;
        },

        async addMany(items) {
            const addNext = async (index, added) => {
                if (index >= items.length) return added;
                const item = items[index];
                try {
                    await rawAdd(item.variantId, item.quantity || 1, item.properties || null);
                    added += 1;
                } catch (error) {
                    console.warn('[FOX.cart] Không thêm được', item.variantId, error?.message);
                }
                return addNext(index + 1, added);
            };
            let added = 0;
            const result = await mutate('add', async () => {
                added = await addNext(0, 0);
                await saveBaskets();
            });
            if (added) emit(CART_EVENTS.added, { items, added });
            return { ...result, added };
        },

        async buyNow(variantId, quantity = 1, properties = null) {
            busy(1);
            try {
                await rawAdd(variantId, quantity, properties);
                await saveBaskets().catch(() => {});
                window.location.assign(CART_ROUTES.checkout);
            } finally {
                busy(-1);
            }
        },

        setQuantity: (line, quantity) =>
            mutate('quantity', () => changeQuantity(line, quantity), syncQuantity),

        remove: (line) => mutate('remove', () => change(line, 0)),

        basketName,

        async basketNames() {
            const current = await fetchCart();
            return Array.from(parseBaskets(current.attributes?.[BASKET_ATTRIBUTE]).keys());
        },

        async addBasket(name, items) {
            const key = basketName(name);
            const added = [];
            const result = await mutate('add', async () => {
                for (const item of items) {
                    try {
                        await rawAdd(item.variantId, item.quantity || 1, null);
                        added.push(item);
                    } catch (error) {
                        console.warn('[FOX.cart] Không thêm được', item.variantId, error?.message);
                    }
                }
                if (added.length) {
                    await saveBaskets((baskets) => added.forEach((item) =>
                        addBasketEntry(baskets, key, item.variantId, item.quantity || 1)));
                }
            });
            if (added.length) emit(CART_EVENTS.added, { items: added, added: added.length });
            return { ...result, added: added.length, name: key };
        },

        setRowQuantity: (row, quantity) =>
            mutate('quantity', async () => {
                await setLineQuantity(row.line, Math.max(0, row.lineQuantity - row.shown + quantity));
                await saveBaskets(row.basket
                    ? (baskets) => setBasketEntry(baskets, row.basket, row.variantId, quantity)
                    : null);
            }),

        swapRowVariant: (row, toId, properties = null) =>
            mutate('variant', async () => {
                await change(row.line, Math.max(0, row.lineQuantity - row.shown));
                await rawAdd(toId, row.shown, properties);
                await saveBaskets(row.basket
                    ? (baskets) => replaceBasketEntry(baskets, row.basket, row.variantId, toId, row.shown)
                    : null);
            }),

        swapVariant: (fromLine, toId, quantity = 1, properties = null) =>
            mutate('variant', async () => {
                await change(fromLine, 0);
                await rawAdd(toId, quantity, properties);
                await saveBaskets();
            }),

        refresh: () => mutate('refresh', async () => {}),

        setNote: (note) =>
            http.json(CART_ROUTES.update, { method: 'POST', body: { note: String(note || '') } }),

        setAttributes: (attributes) =>
            http.json(CART_ROUTES.update, {
                method: 'POST',
                body: Object.fromEntries(
                    Object.entries(attributes).map(([key, value]) => [`attributes[${key}]`, String(value ?? '')])
                ),
            }),

        formatMoney,
    };

    let noteTimer = 0;
    const saveNote = (input) => {
        window.clearTimeout(noteTimer);
        FOX.cart.setNote(input.value).catch((error) => console.warn('[FOX.cart] Không lưu được ghi chú.', error?.message));
    };
    document.addEventListener('input', (event) => {
        const input = event.target.closest?.(NOTE_INPUT);
        if (!input) return;
        window.clearTimeout(noteTimer);
        noteTimer = window.setTimeout(() => saveNote(input), NOTE_SAVE_DELAY);
    });
    document.addEventListener('change', (event) => {
        const input = event.target.closest?.(NOTE_INPUT);
        if (input) saveNote(input);
    });

    FOX.cartAction = {
        addToCart: ({ variantId, quantity = 1 }) => FOX.cart.add(variantId, quantity),
        buyNow: ({ variantId, quantity = 1 }) => FOX.cart.buyNow(variantId, quantity),
    };

    document.addEventListener(CART_EVENTS.changed, ({ detail }) => {
        document.querySelectorAll(CART_COUNT).forEach((el) => {
            el.textContent = detail.itemCount;
            el.toggleAttribute('hidden', detail.itemCount === 0);
        });
    });
})();
