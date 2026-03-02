// ===== SIMPLE REACTIVE STORE =====
function createStore(initialState) {
    let state = { ...initialState };
    const listeners = new Set();
    return {
        get: () => state,
        set: (partial) => {
            state = { ...state, ...(typeof partial === 'function' ? partial(state) : partial) };
            listeners.forEach(fn => fn(state));
        },
        subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    };
}

// ===== CART STORE =====
const cartStore = createStore({ items: [] });

const cart = {
    getItems: () => cartStore.get().items,
    getTotal: () => cartStore.get().items.reduce((s, i) => s + i.price * i.qty, 0),
    getCount: () => cartStore.get().items.reduce((s, i) => s + i.qty, 0),
    add: (item) => {
        cartStore.set(s => {
            const existing = s.items.find(i => i.id === item.id);
            if (existing) {
                return { items: s.items.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) };
            }
            return { items: [...s.items, { ...item, qty: 1 }] };
        });
        renderNavCart();
    },
    remove: (id) => {
        cartStore.set(s => ({ items: s.items.filter(i => i.id !== id) }));
        renderNavCart();
    },
    update: (id, qty) => {
        if (qty <= 0) { cart.remove(id); return; }
        cartStore.set(s => ({ items: s.items.map(i => i.id === id ? { ...i, qty } : i) }));
        renderNavCart();
    },
    clear: () => { cartStore.set({ items: [] }); renderNavCart(); },
    subscribe: (fn) => cartStore.subscribe(fn),
};

// ===== AUTH STORE =====
const authStore = createStore({ isAdmin: false, user: null });
const auth = {
    isAdmin: () => authStore.get().isAdmin,
    login: (user) => { authStore.set({ isAdmin: true, user }); },
    logout: () => { authStore.set({ isAdmin: false, user: null }); },
    subscribe: (fn) => authStore.subscribe(fn),
};

// ===== MENU STORE (mutable for admin) =====
const menuStore = createStore({ items: [...MENU_ITEMS] });
const menuManager = {
    getAll: () => menuStore.get().items,
    getAvailable: () => menuStore.get().items.filter(i => i.available),
    add: (item) => {
        const newItem = { ...item, id: Date.now(), available: true };
        menuStore.set(s => ({ items: [...s.items, newItem] }));
        return newItem;
    },
    update: (id, changes) => {
        menuStore.set(s => ({ items: s.items.map(i => i.id === id ? { ...i, ...changes } : i) }));
    },
    delete: (id) => {
        menuStore.set(s => ({ items: s.items.filter(i => i.id !== id) }));
    },
    toggleAvail: (id) => {
        menuStore.set(s => ({ items: s.items.map(i => i.id === id ? { ...i, available: !i.available } : i) }));
    },
    subscribe: (fn) => menuStore.subscribe(fn),
};

// ===== ORDER PERSISTENCE (localStorage + BroadcastChannel) =====
const ORDERS_KEY = 'cafe_orders';
const _orderChannel = (() => { try { return new BroadcastChannel('cafe_orders'); } catch { return null; } })();

function _loadPersistedOrders() {
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); } catch { return []; }
}
function _persistOrders(orders) {
    try {
        // Only save real orders (not the auto-generated SAMPLE_ORDERS whose ids start with ORD-1
        const realOrders = orders.filter(o => !SAMPLE_ORDERS.some(s => s.id === o.id));
        localStorage.setItem(ORDERS_KEY, JSON.stringify(realOrders));
    } catch { /* quota exceeded — ignore */ }
}

// ===== ORDERS STORE =====
// Merge persisted real orders (newest first) on top of sample data
const _persisted = _loadPersistedOrders();
const _persistedIds = new Set(_persisted.map(o => o.id));
const _initialOrders = [
    ..._persisted,
    ...SAMPLE_ORDERS.filter(o => !_persistedIds.has(o.id))
];
const ordersStore = createStore({ orders: _initialOrders });
const ordersManager = {
    getAll: () => ordersStore.get().orders,
    add: (order) => {
        const newOrder = { ...order, id: `ORD-${Date.now()}`, timestamp: Date.now() };
        ordersStore.set(s => ({ orders: [newOrder, ...s.orders] }));
        // Persist to localStorage
        _persistOrders(ordersStore.get().orders);
        // Broadcast to any open admin tab
        if (_orderChannel) {
            try { _orderChannel.postMessage({ type: 'NEW_ORDER', order: newOrder }); } catch { }
        }
        return newOrder;
    },
    updateStatus: (id, status) => {
        ordersStore.set(s => ({ orders: s.orders.map(o => o.id === id ? { ...o, status } : o) }));
    },
    updateDiscount: (id, discount) => {
        ordersStore.set(s => ({ orders: s.orders.map(o => o.id === id ? { ...o, discount } : o) }));
    },
    subscribe: (fn) => ordersStore.subscribe(fn),
};

// ===== TOAST =====
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ===== HELPERS =====
function formatCurrency(n) { return `₹${Math.round(n)}`; }
function formatDate(ts) {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatDateTime(ts) {
    return new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function escapeCSV(v) {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
}
function downloadCSV(filename, rows) {
    const csv = rows.map(r => r.map(escapeCSV).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = filename;
    a.click();
}
