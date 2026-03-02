// ===== ADMIN PAGE RENDERERS =====

// ===== DASHBOARD =====
function renderAdminDashboard() {
  const orders = ordersManager.getAll();
  const now = Date.now();
  const dayMs = 86400000;
  const weekMs = 7 * dayMs;
  const monthMs = 30 * dayMs;

  const todayOrders = orders.filter(o => now - o.timestamp < dayMs);
  const weekOrders = orders.filter(o => now - o.timestamp < weekMs);
  const monthOrders = orders.filter(o => now - o.timestamp < monthMs);

  const todayRev = todayOrders.reduce((s, o) => s + o.total, 0);
  const weekRev = weekOrders.reduce((s, o) => s + o.total, 0);
  const monthRev = monthOrders.reduce((s, o) => s + o.total, 0);

  const pending = orders.filter(o => o.status === 'pending').length;
  const preparing = orders.filter(o => o.status === 'preparing').length;
  const completed = orders.filter(o => o.status === 'completed').length;
  const cancelled = orders.filter(o => o.status === 'cancelled').length;

  // Category revenue
  const catRev = {};
  orders.forEach(o => o.items.forEach(i => {
    const cat = CATEGORIES.find(c => c.id === i.category)?.name || i.category;
    catRev[cat] = (catRev[cat] || 0) + i.price * i.qty;
  }));
  const sortedCats = Object.entries(catRev).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxCatRev = sortedCats[0]?.[1] || 1;

  const el = document.getElementById('admin-dashboard-page');
  if (!el) return;
  el.innerHTML = `
  <div class="admin-topbar">
    <span class="admin-topbar-title">Dashboard</span>
    <div class="admin-topbar-right">
      <div class="admin-user-badge">👤 Admin</div>
      <div class="export-dropdown">
        <button class="btn-secondary" style="padding:8px 16px;font-size:0.85rem" onclick="toggleExportMenu()">📤 Export ▾</button>
        <div class="export-menu hidden" id="export-dropdown-menu">
          <div class="export-menu-item" onclick="exportCSV('all-orders')">📋 All Orders (.xlsx)</div>
          <div class="export-menu-item" onclick="exportCSV('daily-summary')">📅 Daily Summary (.xlsx)</div>
          <div class="export-menu-item" onclick="exportCSV('menu-items')">🍽️ Menu Items (.xlsx)</div>
          <div class="export-menu-item" onclick="exportCSV('best-sellers')">⭐ Best Sellers (.xlsx)</div>
        </div>
      </div>
    </div>
  </div>
  <div class="admin-content">
    <div class="stats-grid">
      ${statCard('Today\'s Orders', todayOrders.length, '🛒', 'amber', `${weekOrders.length} this week`)}
      ${statCard('Today\'s Revenue', formatCurrency(todayRev), '💰', 'green', `${formatCurrency(weekRev)} this week`)}
      ${statCard('Month Orders', monthOrders.length, '📊', 'blue', `${formatCurrency(monthRev)} revenue`)}
      ${statCard('Total Items', menuManager.getAll().length, '🍽️', 'purple', `${menuManager.getAvailable().length} available`)}
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Order Status Overview</span></div>
      <div class="status-overview">
        <div class="status-ov-item"><div class="status-ov-count" style="color:#fbbf24">${pending}</div><div class="status-ov-label">Pending</div></div>
        <div class="status-ov-item"><div class="status-ov-count" style="color:#60a5fa">${preparing}</div><div class="status-ov-label">Preparing</div></div>
        <div class="status-ov-item"><div class="status-ov-count" style="color:#34d399">${completed}</div><div class="status-ov-label">Completed</div></div>
        <div class="status-ov-item"><div class="status-ov-count" style="color:#f87171">${cancelled}</div><div class="status-ov-label">Cancelled</div></div>
      </div>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Top Categories by Revenue</span></div>
      <div style="padding:16px 20px">
        <div class="cat-bar-list">
          ${sortedCats.map(([cat, rev]) => `
            <div class="cat-bar-item">
              <div class="cat-bar-label"><span>${cat}</span><span>${formatCurrency(rev)}</span></div>
              <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${Math.round(rev / maxCatRev * 100)}%"></div></div>
            </div>`).join('')}
        </div>
      </div>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Recent Orders</span></div>
      <div class="table-wrapper">
        ${renderOrdersTable(orders.slice(0, 8), true)}
      </div>
    </div>
  </div>`;
}

function statCard(label, value, icon, color, change = '') {
  return `
  <div class="stat-card">
    <div class="stat-card-header">
      <div>
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
        ${change ? `<div class="stat-change">${change}</div>` : ''}
      </div>
      <div class="stat-icon ${color}">${icon}</div>
    </div>
  </div>`;
}

// ===== ORDERS PAGE =====
let ordersFilter = { status: 'all', dateFrom: '', dateTo: '', table: '' };

function renderAdminOrders() {
  const el = document.getElementById('admin-orders-page');
  if (!el) return;
  let orders = ordersManager.getAll();

  if (ordersFilter.status !== 'all') orders = orders.filter(o => o.status === ordersFilter.status);
  if (ordersFilter.dateFrom) {
    const from = new Date(ordersFilter.dateFrom).getTime();
    orders = orders.filter(o => o.timestamp >= from);
  }
  if (ordersFilter.dateTo) {
    const to = new Date(ordersFilter.dateTo).getTime() + 86400000;
    orders = orders.filter(o => o.timestamp <= to);
  }
  if (ordersFilter.table) {
    orders = orders.filter(o => String(o.table ?? '').includes(ordersFilter.table));
  }

  el.innerHTML = `
  <div class="admin-topbar">
    <span class="admin-topbar-title">Orders</span>
    <div class="admin-topbar-right">
      <span style="color:var(--text-muted);font-size:0.85rem">${orders.length} orders</span>
    </div>
  </div>
  <div class="admin-content">
    <div class="admin-card">
      <div class="filter-bar">
        <select class="filter-select" onchange="ordersFilter.status=this.value;renderAdminOrders()">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="preparing">Preparing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="number" min="1" placeholder="🪑 Table No." style="padding:8px 12px;font-size:0.85rem;width:120px"
          value="${ordersFilter.table}" oninput="ordersFilter.table=this.value;renderAdminOrders()" />
        <input type="date" id="filter-date-from" style="padding:8px 12px;font-size:0.85rem"
          value="${ordersFilter.dateFrom}" onchange="ordersFilter.dateFrom=this.value;renderAdminOrders()" />
        <input type="date" id="filter-date-to" style="padding:8px 12px;font-size:0.85rem"
          value="${ordersFilter.dateTo}" onchange="ordersFilter.dateTo=this.value;renderAdminOrders()" />
        <button class="filter-toggle" onclick="ordersFilter={status:'all',dateFrom:'',dateTo:'',table:''};renderAdminOrders()">Clear Filters</button>
      </div>
      <div class="table-wrapper">
        ${orders.length ? renderOrdersTable(orders, false) : `<div class="empty-state"><span class="empty-state-icon">📋</span><h3>No orders found</h3><p>Try adjusting your filters</p></div>`}
      </div>
    </div>
  </div>`;
}

function renderOrdersTable(orders, compact = false) {
  return `
  <table>
    <thead>
      <tr>
        <th>Order ID</th>
        <th>Date & Time</th>
        <th>Customer</th>
        ${compact ? '' : '<th>Type</th>'}
        <th>Table No.</th>
        <th>Items</th>
        <th>Total</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>
      ${orders.map(o => `
        <tr>
          <td style="font-family:monospace;color:var(--amber);font-size:0.82rem">${o.id}</td>
          <td style="color:var(--text-secondary);font-size:0.82rem">${formatDateTime(o.timestamp)}</td>
          <td>${o.customerName}</td>
          ${compact ? '' : `<td style="text-transform:capitalize">${o.type}</td>`}
          <td>
            ${o.table
      ? `<span style="display:inline-block;background:rgba(217,119,6,0.15);color:var(--amber);border:1px solid rgba(217,119,6,0.35);border-radius:20px;padding:2px 10px;font-size:0.78rem;font-weight:700;letter-spacing:0.03em">🪑 ${o.table}</span>`
      : `<span style="color:var(--text-muted);font-size:0.82rem">—</span>`}
          </td>
          <td style="color:var(--text-muted)">${o.items.length} item${o.items.length !== 1 ? 's' : ''}</td>
          <td style="color:var(--amber);font-weight:600">${formatCurrency(o.total)}</td>
          <td><span class="status-pill status-${o.status}">${o.status}</span></td>
          <td>
            <button class="table-action-btn primary" onclick="openOrderDetail('${o.id}')">View</button>
            ${o.status === 'completed' ? `<button class="table-action-btn bill-btn" onclick="openBillModal('${o.id}')">🧾 Bill</button>` : ''}
          </td>
        </tr>`).join('')}
    </tbody>
  </table>`;
}

// ===== MENU MANAGEMENT =====
let menuSearchQuery = '';

function renderAdminMenu() {
  const el = document.getElementById('admin-menu-page');
  if (!el) return;
  let items = menuManager.getAll();
  if (menuSearchQuery) {
    const q = menuSearchQuery.toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }

  el.innerHTML = `
  <div class="admin-topbar">
    <span class="admin-topbar-title">Menu Management</span>
    <div class="admin-topbar-right">
      <button class="btn-primary" style="padding:8px 18px;font-size:0.85rem" onclick="openMenuItemForm()">+ Add Item</button>
    </div>
  </div>
  <div class="admin-content">
    <div class="admin-card">
      <div class="filter-bar">
        <input type="text" class="filter-search" placeholder="🔍 Search menu items…"
          value="${menuSearchQuery}"
          oninput="menuSearchQuery=this.value;renderAdminMenu()"
          style="background:#13110e;border-color:var(--brown-border)" />
        <span style="color:var(--text-muted);font-size:0.85rem;margin-left:auto">${items.length} items</span>
      </div>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Price</th>
              <th>Type</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <span style="font-size:1.4rem">${item.emoji}</span>
                    <div>
                      <div style="font-weight:600">${item.name}</div>
                      <div style="font-size:0.75rem;color:var(--text-muted)">${item.description?.slice(0, 40)}…</div>
                    </div>
                  </div>
                </td>
                <td style="color:var(--text-secondary)">${CATEGORIES.find(c => c.id === item.category)?.name || item.category}</td>
                <td style="color:var(--amber);font-weight:600">${formatCurrency(item.price)}</td>
                <td>
                  ${item.vegetarian ? '<span class="badge badge-veg">Veg</span>' : '<span style="color:var(--text-muted);font-size:0.78rem">Non-Veg</span>'}
                  ${item.specialty ? ' <span class="badge badge-special">Special</span>' : ''}
                  ${item.bestSeller ? ' <span class="badge badge-bestseller">Best</span>' : ''}
                </td>
                <td>
                  <button class="avail-toggle ${item.available ? 'on' : ''}" onclick="toggleMenuItemAvail(${item.id})" title="${item.available ? 'Click to disable' : 'Click to enable'}"></button>
                </td>
                <td>
                  <button class="table-action-btn primary" onclick="openMenuItemForm(${item.id})">✏️ Edit</button>
                  <button class="table-action-btn danger" onclick="deleteMenuItem(${item.id})">🗑️ Delete</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

// ===== ANALYTICS PAGE =====
let chartInstances = {};

function renderAdminAnalytics() {
  const el = document.getElementById('admin-analytics-page');
  if (!el) return;
  el.innerHTML = `
  <div class="admin-topbar">
    <span class="admin-topbar-title">Analytics</span>
    <div class="admin-topbar-right">
      <span style="color:var(--text-muted);font-size:0.85rem">Last 30 days</span>
    </div>
  </div>
  <div class="admin-content">
    <div class="charts-grid">
      <div class="chart-card">
        <h3>📈 Daily Revenue (Last 14 Days)</h3>
        <div class="chart-container"><canvas id="sales-chart"></canvas></div>
      </div>
      <div class="chart-card">
        <h3>🍕 Revenue by Category</h3>
        <div class="chart-container" style="height:200px"><canvas id="cat-chart"></canvas></div>
        <div class="cat-legend" id="cat-legend"></div>
      </div>
    </div>
    <div class="charts-grid">
      <div class="chart-card">
        <h3>🏆 Top 10 Items by Quantity</h3>
        <div class="chart-container"><canvas id="top-items-chart"></canvas></div>
      </div>
      <div class="admin-card" style="margin-bottom:0">
        <div class="admin-card-header">
          <span class="admin-card-title">Items Sold</span>
          <button class="sort-btn" id="sort-toggle-btn" onclick="toggleSortOrder()">⬇ Sort Asc</button>
        </div>
        <div class="table-wrapper" id="sortable-table-wrapper">
        </div>
      </div>
    </div>
  </div>`;

  setTimeout(() => {
    buildSalesChart();
    buildCategoryChart();
    buildTopItemsChart();
    buildSortableTable('desc');
  }, 50);
}

let sortOrder = 'desc';
function toggleSortOrder() {
  sortOrder = sortOrder === 'desc' ? 'asc' : 'desc';
  const btn = document.getElementById('sort-toggle-btn');
  if (btn) btn.textContent = sortOrder === 'desc' ? '⬇ Sort Asc' : '⬆ Sort Desc';
  buildSortableTable(sortOrder);
}

function getItemQuantities() {
  const counts = {};
  ordersManager.getAll().forEach(o => o.items.forEach(i => {
    counts[i.name] = (counts[i.name] || 0) + i.qty;
  }));
  return counts;
}

function buildSortableTable(order) {
  const counts = getItemQuantities();
  const sorted = Object.entries(counts).sort((a, b) => order === 'desc' ? b[1] - a[1] : a[1] - b[1]);
  const wrapper = document.getElementById('sortable-table-wrapper');
  if (!wrapper) return;
  wrapper.innerHTML = `
  <table>
    <thead><tr><th>#</th><th>Item</th><th>Qty Sold</th></tr></thead>
    <tbody>
      ${sorted.slice(0, 15).map(([name, qty], i) => `
        <tr>
          <td style="color:var(--text-muted)">${i + 1}</td>
          <td>${name}</td>
          <td style="color:var(--amber);font-weight:600">${qty}</td>
        </tr>`).join('')}
    </tbody>
  </table>`;
}

function getDailySales(days = 14) {
  const now = Date.now();
  const data = [];
  for (let d = days - 1; d >= 0; d--) {
    const dayStart = now - d * 86400000 - (now % 86400000);
    const dayEnd = dayStart + 86400000;
    const dayOrders = ordersManager.getAll().filter(o => o.timestamp >= dayStart && o.timestamp < dayEnd && o.status !== 'cancelled');
    data.push({
      label: new Date(dayStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }
  return data;
}

function destroyChart(id) {
  if (chartInstances[id]) { try { chartInstances[id].destroy(); } catch (e) { } }
}

function buildSalesChart() {
  destroyChart('sales');
  const ctx = document.getElementById('sales-chart');
  if (!ctx) return;
  const data = getDailySales(14);
  chartInstances['sales'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d => d.label),
      datasets: [{
        label: 'Revenue ($)',
        data: data.map(d => +d.revenue.toFixed(2)),
        borderColor: '#d97706',
        backgroundColor: 'rgba(217,119,6,0.08)',
        borderWidth: 2,
        pointBackgroundColor: '#d97706',
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(61,53,48,0.5)' }, ticks: { color: '#7a6a5e', font: { size: 11 } } },
        y: { grid: { color: 'rgba(61,53,48,0.5)' }, ticks: { color: '#7a6a5e', font: { size: 11 }, callback: v => '$' + v } }
      }
    }
  });
}

function buildCategoryChart() {
  destroyChart('cat');
  const ctx = document.getElementById('cat-chart');
  if (!ctx) return;
  const catRev = {};
  ordersManager.getAll().forEach(o => o.items.forEach(i => {
    catRev[i.category] = (catRev[i.category] || 0) + i.price * i.qty;
  }));
  const labels = Object.keys(catRev).map(id => CATEGORIES.find(c => c.id === id)?.name || id);
  const values = Object.values(catRev);
  const total = values.reduce((s, v) => s + v, 0);
  const colors = ['#d97706', '#f59e0b', '#fbbf24', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  chartInstances['cat'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data: values.map(v => +v.toFixed(2)), backgroundColor: colors, borderWidth: 2, borderColor: '#231f1a' }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      cutout: '65%',
    }
  });

  // Legend
  const legend = document.getElementById('cat-legend');
  if (legend) {
    legend.innerHTML = labels.map((l, i) => `
      <div class="cat-legend-item">
        <div class="cat-legend-dot" style="background:${colors[i % colors.length]}"></div>
        <span>${l}</span>
        <span class="cat-legend-pct">${((values[i] / total) * 100).toFixed(1)}%</span>
      </div>`).join('');
  }
}

function buildTopItemsChart() {
  destroyChart('top');
  const ctx = document.getElementById('top-items-chart');
  if (!ctx) return;
  const counts = getItemQuantities();
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);

  chartInstances['top'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sorted.map(([n]) => n.length > 15 ? n.slice(0, 13) + '…' : n),
      datasets: [{
        label: 'Qty Sold',
        data: sorted.map(([, q]) => q),
        backgroundColor: 'rgba(217,119,6,0.7)',
        borderColor: '#d97706',
        borderWidth: 1,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#7a6a5e', font: { size: 10 } } },
        y: { grid: { color: 'rgba(61,53,48,0.5)' }, ticks: { color: '#7a6a5e', font: { size: 11 } } }
      }
    }
  });
}

// ===== ADMIN CREDENTIAL HELPERS =====
const CRED_KEY = 'cafe_trapeza_admin_creds';
const SETUP_LOCK = 'cafe_trapeza_setup_locked'; // written once, never cleared

function getAdminCreds() {
  try { return JSON.parse(localStorage.getItem(CRED_KEY)); } catch { return null; }
}
function saveAdminCreds(obj) {
  localStorage.setItem(CRED_KEY, JSON.stringify(obj));
}
function isSetupLocked() {
  return localStorage.getItem(SETUP_LOCK) === '1';
}
function lockSetup() {
  localStorage.setItem(SETUP_LOCK, '1');
}
// Setup should be shown ONLY if it has never been completed before
function isFirstTime() {
  return !isSetupLocked() && !getAdminCreds();
}

// ===== ADMIN LOGIN PAGE =====
// loginView: 'login' | 'setup' | 'forgot-pin' | 'forgot-reset'
let loginView = 'login';

function renderAdminLogin(container) {
  // Decide view:
  // - setup only if never completed before (no lock)
  // - if locked but creds missing somehow, show error, not setup
  if (isFirstTime()) {
    loginView = 'setup';
  } else if (loginView === 'setup') {
    // setup already locked — cannot re-enter setup
    loginView = 'login';
  }

  const views = {
    setup: renderSetupView,
    login: renderLoginView,
    'forgot-pin': renderForgotPinView,
    'forgot-reset': renderForgotResetView,
  };
  container.innerHTML = `<div class="admin-login-page"><div class="login-card">${(views[loginView] || renderLoginView)()}</div></div>`;
}

// ── VIEW: First-time Setup ──────────────────────────────────────────
function renderSetupView() {
  return `
    <div class="login-card-icon">☕</div>
    <h1>Cafe De Trapeza</h1>
    <p class="login-setup-label">👋 Welcome! Set up your admin account to get started.</p>

    <div class="form-group">
      <label>Choose Username</label>
      <input type="text" class="form-input" id="setup-username" placeholder="e.g. admin" autocomplete="off" />
    </div>
    <div class="form-group">
      <label>Choose Password</label>
      <input type="password" class="form-input" id="setup-password" placeholder="Min. 4 characters" />
    </div>
    <div class="form-group">
      <label>Confirm Password</label>
      <input type="password" class="form-input" id="setup-password2" placeholder="Re-enter password" />
    </div>
    <div class="form-group">
      <label>Recovery PIN <span style="color:var(--text-muted);font-size:.75rem">(4 digits — used if you forget your password)</span></label>
      <input type="text" class="form-input" id="setup-pin" placeholder="e.g. 1234" maxlength="4" inputmode="numeric"
        oninput="this.value=this.value.replace(/[^0-9]/g,'')" />
    </div>
    <button class="login-btn" onclick="submitSetup()">✅ Create Account</button>`;
}

// ── VIEW: Normal Login ──────────────────────────────────────────────
function renderLoginView() {
  return `
    <div class="login-card-icon">☕</div>
    <h1>Cafe De Trapeza</h1>
    <p>Sign in to manage your café</p>
    <div class="form-group">
      <label>Username</label>
      <input type="text" class="form-input" id="admin-username" placeholder="Your username" autocomplete="off"
        onkeydown="if(event.key==='Enter')attemptAdminLogin()" />
    </div>
    <div class="form-group">
      <label>Password</label>
      <input type="password" class="form-input" id="admin-password" placeholder="••••••••"
        onkeydown="if(event.key==='Enter')attemptAdminLogin()" />
    </div>
    <button class="login-btn" onclick="attemptAdminLogin()">🔐 Sign In to Dashboard</button>
    <button class="login-forgot-btn" onclick="switchLoginView('forgot-pin')">🔑 Forgot Password?</button>`;
}

// ── VIEW: Forgot – Enter PIN ────────────────────────────────────────
function renderForgotPinView() {
  return `
    <div class="login-card-icon" style="font-size:1.6rem">🔑</div>
    <h1 style="font-size:1.4rem">Reset Password</h1>
    <p>Enter your 4-digit recovery PIN to continue.</p>
    <div class="form-group">
      <label>Recovery PIN</label>
      <input type="text" class="form-input pin-input" id="forgot-pin" placeholder="• • • •" maxlength="4"
        inputmode="numeric" oninput="this.value=this.value.replace(/[^0-9]/g,'')"
        onkeydown="if(event.key==='Enter')verifyRecoveryPin()" />
    </div>
    <button class="login-btn" onclick="verifyRecoveryPin()">➡️ Verify PIN</button>
    <button class="login-forgot-btn" onclick="switchLoginView('login')">← Back to Login</button>`;
}

// ── VIEW: Forgot – Reset Credentials (username + password + optional PIN) ──
function renderForgotResetView() {
  const current = getAdminCreds();
  return `
    <div class="login-card-icon" style="font-size:1.6rem">🔓</div>
    <h1 style="font-size:1.4rem">Reset Credentials</h1>
    <p style="color:var(--success);font-size:.85rem">✅ PIN verified! Update your username, password and/or PIN.</p>
    <div class="form-group" style="margin-top:16px">
      <label>New Username</label>
      <input type="text" class="form-input" id="new-username" placeholder="New username"
        value="${current?.username || ''}" autocomplete="off" />
    </div>
    <div class="form-group">
      <label>New Password</label>
      <input type="password" class="form-input" id="new-password" placeholder="Min. 4 characters" />
    </div>
    <div class="form-group">
      <label>Confirm New Password</label>
      <input type="password" class="form-input" id="new-password2" placeholder="Re-enter new password" />
    </div>
    <div class="form-group">
      <label>New Recovery PIN
        <span style="color:var(--text-muted);font-size:.75rem;font-weight:400">
          (leave blank to keep current PIN)
        </span>
      </label>
      <input type="text" class="form-input pin-input" id="new-pin"
        placeholder="• • • •" maxlength="4" inputmode="numeric"
        oninput="this.value=this.value.replace(/[^0-9]/g,'')" />
    </div>
    <button class="login-btn" onclick="submitNewPassword()">💾 Save Changes</button>
    <button class="login-forgot-btn" onclick="switchLoginView('login')">← Back to Login</button>`;
}

// ── HELPERS ─────────────────────────────────────────────────────────
function switchLoginView(view) {
  loginView = view;
  const container = document.getElementById('admin-login-container');
  if (container) renderAdminLogin(container);
}

function submitSetup() {
  // Hard guard — setup can only run once
  if (isSetupLocked()) {
    showToast('Admin account is already set up.', 'error');
    loginView = 'login';
    const container = document.getElementById('admin-login-container');
    if (container) renderAdminLogin(container);
    return;
  }

  const username = document.getElementById('setup-username')?.value.trim();
  const pass = document.getElementById('setup-password')?.value;
  const pass2 = document.getElementById('setup-password2')?.value;
  const pin = document.getElementById('setup-pin')?.value.trim();

  if (!username) { showToast('Please enter a username', 'error'); return; }
  if (pass.length < 4) { showToast('Password must be at least 4 characters', 'error'); return; }
  if (pass !== pass2) { showToast('Passwords do not match', 'error'); return; }
  if (!/^\d{4}$/.test(pin)) { showToast('PIN must be exactly 4 digits', 'error'); return; }

  // Save credentials and permanently lock the setup
  saveAdminCreds({ username, password: pass, pin });
  lockSetup(); // ← one-time lock, never cleared
  loginView = 'login';
  showToast('Account created! Please sign in 🎉', 'success');
  const container = document.getElementById('admin-login-container');
  if (container) renderAdminLogin(container);
}

function attemptAdminLogin() {
  const creds = getAdminCreds();
  const username = document.getElementById('admin-username')?.value.trim();
  const password = document.getElementById('admin-password')?.value;

  // No credentials set at all (setup not done)
  if (!creds) {
    showToast('Admin account not configured. Contact the owner.', 'error');
    return;
  }

  if (username === creds.username && password === creds.password) {
    auth.login({ username });
    showToast(`Welcome back, ${username}! 🎉`, 'success');
    showAdminDashboard();
  } else {
    showToast('Incorrect username or password', 'error');
  }
}

function verifyRecoveryPin() {
  const creds = getAdminCreds();
  const pin = document.getElementById('forgot-pin')?.value.trim();
  if (!creds) { showToast('No account found. Please set up first.', 'error'); return; }
  if (pin === creds.pin) {
    loginView = 'forgot-reset';
    const container = document.getElementById('admin-login-container');
    if (container) renderAdminLogin(container);
  } else {
    showToast('Incorrect PIN. Please try again.', 'error');
    const input = document.getElementById('forgot-pin');
    if (input) { input.value = ''; input.focus(); }
  }
}

function submitNewPassword() {
  const creds = getAdminCreds();
  const newUsername = document.getElementById('new-username')?.value.trim();
  const pass = document.getElementById('new-password')?.value;
  const pass2 = document.getElementById('new-password2')?.value;
  const newPin = document.getElementById('new-pin')?.value.trim();

  // Validate username
  if (!newUsername) { showToast('Username cannot be empty', 'error'); return; }
  // Validate password
  if (pass.length < 4) { showToast('Password must be at least 4 characters', 'error'); return; }
  if (pass !== pass2) { showToast('Passwords do not match', 'error'); return; }
  // Validate new PIN only if the admin actually typed something
  if (newPin !== '' && !/^\d{4}$/.test(newPin)) {
    showToast('New PIN must be exactly 4 digits', 'error');
    return;
  }

  // Keep old PIN if field was left blank
  const pinToSave = newPin !== '' ? newPin : creds.pin;

  saveAdminCreds({ ...creds, username: newUsername, password: pass, pin: pinToSave });
  loginView = 'login';

  const changed = [];
  changed.push('username', 'password');
  if (newPin !== '') changed.push('PIN');
  showToast(`Updated: ${changed.join(', ')}. Please sign in. 🎉`, 'success');

  const container = document.getElementById('admin-login-container');
  if (container) renderAdminLogin(container);
}

// ===== LIVE ORDER LISTENER (admin tab receives new orders from customer tab) =====
(() => {
  let _adminChannel;
  try { _adminChannel = new BroadcastChannel('cafe_orders'); } catch { return; }

  _adminChannel.onmessage = (event) => {
    if (!event.data || event.data.type !== 'NEW_ORDER') return;
    const incoming = event.data.order;
    if (!incoming) return;

    // Guard against duplicate messages
    const already = ordersStore.get().orders.some(o => o.id === incoming.id);
    if (already) return;

    // Prepend to in-memory store (customer tab already persisted to localStorage)
    ordersStore.set(s => ({ orders: [incoming, ...s.orders] }));

    // Show toast notification if admin UI is mounted
    if (document.getElementById('toast-container')) {
      const tableLabel = incoming.table ? ` — Table ${incoming.table}` : '';
      showToast(`\uD83D\uDD14 New order received${tableLabel}!`, 'success', 4000);
    }

    // Refresh whichever admin page is currently visible
    const dashEl = document.getElementById('admin-dashboard-page');
    if (dashEl && dashEl.style.display !== 'none' && dashEl.innerHTML) renderAdminDashboard();

    const ordersEl = document.getElementById('admin-orders-page');
    if (ordersEl && ordersEl.style.display !== 'none' && ordersEl.innerHTML) renderAdminOrders();
  };
})();


