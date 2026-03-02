// ── READ TABLE NUMBER FROM QR CODE URL ──────────────────
const urlParams = new URLSearchParams(window.location.search);
const tableNumber = urlParams.get('table');                    // e.g. "5"

if (!tableNumber) {
  console.warn('No table number found in URL. Was this opened from a QR code?');
}
// ────────────────────────────────────────────────────────

// ===== ROUTER / NAVIGATION =====
let currentPage = 'home';
let currentAdminTab = 'dashboard';

function hideAll() {
  // Hide all customer pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Hide admin login container (inline style required to beat inline display:none)
  const loginContainer = document.getElementById('admin-login-container');
  if (loginContainer) loginContainer.style.display = 'none';
  // Hide admin layout
  const adminLayout = document.getElementById('admin-layout');
  if (adminLayout) adminLayout.style.display = 'none';
}

function navigate(page) {
  currentPage = page;
  hideAll();

  // Update navbar active states
  document.querySelectorAll('.nav-link[data-page]').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });

  if (page === 'home') {
    document.getElementById('navbar').style.display = 'flex';
    document.getElementById('nav-cart-btn').style.display = '';
    document.getElementById('page-home').classList.add('active');
    renderHome();

  } else if (page === 'menu') {
    document.getElementById('navbar').style.display = 'flex';
    document.getElementById('nav-cart-btn').style.display = '';
    document.getElementById('page-menu').classList.add('active');
    renderMenu();

  } else if (page === 'admin') {
    if (!auth.isAdmin()) {
      showAdminLogin();
    } else {
      showAdminDashboard();
    }

  } else if (page === 'admin-login') {
    showAdminLogin();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showAdminLogin() {
  currentPage = 'admin-login';
  hideAll();
  document.getElementById('navbar').style.display = 'none';
  const container = document.getElementById('admin-login-container');
  container.style.display = 'block';
  renderAdminLogin(container);
}

function showAdminDashboard() {
  currentPage = 'admin';
  hideAll();
  document.getElementById('navbar').style.display = 'none';
  document.getElementById('admin-layout').style.display = 'flex';
  navigateAdmin(currentAdminTab);
}

function navigateAdmin(tab) {
  currentAdminTab = tab;
  currentPage = 'admin';

  if (!auth.isAdmin()) {
    showAdminLogin();
    return;
  }

  // Ensure admin layout is visible, customer nav hidden
  document.getElementById('navbar').style.display = 'none';
  document.getElementById('admin-layout').style.display = 'flex';
  const loginContainer = document.getElementById('admin-login-container');
  if (loginContainer) loginContainer.style.display = 'none';
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Update sidebar active states
  document.querySelectorAll('.admin-nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.tab === tab);
  });

  // Hide all tab panels, show the selected one
  ['dashboard', 'orders', 'menu', 'analytics'].forEach(t => {
    const el = document.getElementById(`admin-${t}-page`);
    if (el) {
      el.style.display = 'none';
      el.innerHTML = '';
    }
  });

  const activeEl = document.getElementById(`admin-${tab}-page`);
  if (activeEl) activeEl.style.display = 'block';

  if (tab === 'dashboard') renderAdminDashboard();
  else if (tab === 'orders') renderAdminOrders();
  else if (tab === 'menu') renderAdminMenu();
  else if (tab === 'analytics') renderAdminAnalytics();
}

function adminLogout() {
  auth.logout();
  showToast('Logged out successfully', 'info');
  navigate('home');
}

// ===== FULL APP SKELETON =====
function buildAppSkeleton() {
  document.getElementById('app').innerHTML = `
    <!-- TOAST -->
    <div id="toast-container"></div>

    <!-- NAVBAR -->
    <nav id="navbar">
      <a class="nav-logo" href="#" onclick="navigate('home');return false;">
        <div class="nav-logo-icon">☕</div>
        <span class="nav-logo-text">Cafe De Trapeza</span>
      </a>
      <div class="nav-links">
        <button class="nav-link" data-page="home" onclick="navigate('home')">Home</button>
        <button class="nav-link" data-page="menu" onclick="navigate('menu')">Menu</button>
        <button class="nav-cart-btn" id="nav-cart-btn" onclick="openCart()">
          🛒 Cart <span id="cart-count-text"></span>
          <span class="cart-badge" id="cart-badge" style="display:none">0</span>
        </button>
        <!-- Admin access: Ctrl+Shift+A or url#admin (hidden from customers) -->
      </div>
    </nav>

    <!-- HOME PAGE -->
    <div class="page" id="page-home">
      <section class="hero">
        <div class="hero-bg"></div>
        <div class="hero-content">
          <div class="hero-badge">✨ Premium Café Experience</div>
          <h1>Where Every Sip Tells a Story</h1>
          <p class="hero-sub">Artisan brews, handcrafted pastries, and a warm atmosphere — discover Cafe De Trapeza.</p>
          <div class="hero-actions">
            <button class="btn-primary" onclick="navigate('menu')">Explore Menu</button>
            <button class="btn-secondary" onclick="openCart()">View Cart</button>
          </div>
        </div>
        <div class="hero-scroll">
          <span><div class="hero-scroll-dot"></div></span>
        </div>
      </section>

      <div style="background:linear-gradient(180deg,#1c1410 0%,#0f0d0a 100%)">
        <div class="section">
          <div class="section-header">
            <div class="section-tag">Chef's Picks</div>
            <h2>Our Signature Specialties</h2>
            <p class="section-desc">Handpicked by our master baristas — crafted for those who appreciate the extraordinary.</p>
          </div>
          <div class="specials-grid" id="specials-grid"></div>
        </div>
      </div>

      <div class="cta-section">
        <h2>Ready to Order?</h2>
        <p>Browse our full menu and build your perfect order. Fresh, made-to-order, every time.</p>
        <button class="btn-primary" onclick="navigate('menu')">View Full Menu →</button>
      </div>

      <footer>
        <p>© 2026 Cafe De Trapeza &nbsp;·&nbsp; Made with ☕ by <a href="#">caffeine.ai</a></p>
      </footer>
    </div>

    <!-- MENU PAGE -->
    <div class="page" id="page-menu">
      <div class="menu-header">
        <h1>Our Menu</h1>
        <p>Fresh, crafted with care — explore everything we have to offer</p>
      </div>
      <div class="menu-filters">
        <div class="filter-row">
          <input type="text" class="filter-search" id="menu-search" placeholder="🔍 Search items…"
            oninput="menuState.search=this.value;renderMenu()" />
          <select class="filter-select" id="category-filter" onchange="menuState.category=this.value;renderMenu()">
            <option value="all">All Categories</option>
          </select>
          <button class="filter-toggle" id="veg-toggle" onclick="toggleVegFilter()">🌿 Veg Only</button>
        </div>
      </div>
      <div class="menu-content">
        <div id="menu-categories"></div>
      </div>
      <footer style="margin-top:40px">
        <p>© 2026 Cafe De Trapeza &nbsp;·&nbsp; Made with ☕ by <a href="#">caffeine.ai</a></p>
      </footer>
    </div>

    <!-- ADMIN LOGIN (hidden by default, shown via JS) -->
    <div id="admin-login-container" style="display:none;min-height:100vh"></div>

    <!-- ADMIN LAYOUT (hidden by default, shown via JS) -->
    <div id="admin-layout" style="display:none;min-height:100vh">
      <aside class="admin-sidebar">
        <a class="admin-logo" href="#" onclick="navigateAdmin('dashboard');return false;">
          <div class="admin-logo-icon">☕</div>
          <div>
            <div class="admin-logo-text">De Trapeza</div>
            <div class="admin-logo-sub">Admin Portal</div>
          </div>
        </a>
        <nav class="admin-nav">
          <button class="admin-nav-link" data-tab="dashboard" onclick="navigateAdmin('dashboard')">
            <span class="admin-nav-icon">📊</span> Dashboard
          </button>
          <button class="admin-nav-link" data-tab="orders" onclick="navigateAdmin('orders')">
            <span class="admin-nav-icon">📋</span> Orders
          </button>
          <button class="admin-nav-link" data-tab="menu" onclick="navigateAdmin('menu')">
            <span class="admin-nav-icon">🍽️</span> Menu
          </button>
          <button class="admin-nav-link" data-tab="analytics" onclick="navigateAdmin('analytics')">
            <span class="admin-nav-icon">📈</span> Analytics
          </button>
          <div class="admin-nav-divider"></div>
        </nav>
        <button class="admin-logout" onclick="adminLogout()">🚪 Logout</button>
      </aside>
      <main class="admin-main">
        <div id="admin-dashboard-page" style="min-height:100vh;display:none"></div>
        <div id="admin-orders-page"   style="min-height:100vh;display:none"></div>
        <div id="admin-menu-page"     style="min-height:100vh;display:none"></div>
        <div id="admin-analytics-page" style="min-height:100vh;display:none"></div>
      </main>
    </div>
  `;
}

function toggleVegFilter() {
  menuState.vegOnly = !menuState.vegOnly;
  const btn = document.getElementById('veg-toggle');
  if (btn) btn.classList.toggle('active', menuState.vegOnly);
  renderMenu();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  buildAppSkeleton();
  renderCategoryOptions();
  renderNavCart();

  // Hash-based routing: open index.html#admin or index.html#menu
  const hash = location.hash.replace('#', '');
  if (hash === 'admin') navigate('admin');
  else if (hash === 'menu') navigate('menu');
  else navigate('home');

  // Ctrl+Shift+Z = quick admin access (Ctrl+Shift+A is reserved by Chrome/Edge)
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'z') navigate('admin');
  });
});
