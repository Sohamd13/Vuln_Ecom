const state = {
  user: null,
  cartCount: 0,
  products: [],
  selectedProduct: null,
  selectedReviews: [],
  selectedQuestions: [],
  cart: { items: [], subtotal: 0 },
  orders: [],
  adminStats: null,
  search: "",
  category: "all",
  view: "shop",
  wishlist: JSON.parse(localStorage.getItem('qiklab_wishlist') || '[]'),
  live: [],
};

const app = document.querySelector("#app");
const toastContainer = document.querySelector("#toast-container");

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function dateTime(value) {
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function escapeAttr(value) {
  return String(value ?? "").replaceAll('"', "&quot;");
}

function showToast(message, type = 'info') {
  if (!toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<strong>${type === 'success' ? '✓' : type === 'error' ? '!' : 'ℹ'}</strong> ${message}`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

async function api(path, options = {}) {
  const init = { credentials: "include", ...options };
  if (init.body && typeof init.body !== "string") {
    init.headers = { "Content-Type": "application/json", ...(init.headers || {}) };
    init.body = JSON.stringify(init.body);
  }
  const response = await fetch(path, init);
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(data.error || `Request failed: ${response.status}`);
  }
  return data;
}

async function loadMe() {
  const data = await api("/api/me");
  state.user = data.user;
  state.cartCount = data.cartCount || 0;
}

async function loadProducts() {
  const params = new URLSearchParams({ q: state.search, category: state.category });
  const data = await api(`/api/products?${params}`);
  state.products = data.products;
}

async function loadCart() {
  const data = await api("/api/cart");
  state.cart = data;
  state.cartCount = data.items.length;
}

async function loadOrders(params = "") {
  const data = await api(`/api/orders${params}`);
  state.orders = data.orders;
}

async function loadProduct(id) {
  const data = await api(`/api/products/${id}`);
  state.selectedProduct = data.product;
  state.selectedReviews = data.reviews || [];
  state.selectedQuestions = data.questions || [];
}

async function loadAdminStats() {
  const data = await api("/api/admin/stats");
  state.adminStats = data;
}

function toggleWishlist(productId) {
  const id = Number(productId);
  if (state.wishlist.includes(id)) {
    state.wishlist = state.wishlist.filter(item => item !== id);
    showToast('Removed from wishlist');
  } else {
    state.wishlist.push(id);
    showToast('Added to wishlist', 'success');
  }
  localStorage.setItem('qiklab_wishlist', JSON.stringify(state.wishlist));
  render();
}

function navButton(view, label) {
  const active = state.view === view ? "active" : "";
  return `<button class="${active}" data-action="view" data-view="${view}">${label}</button>`;
}

function renderHeader() {
  const userMenu = state.user ? `
    <div class="user-menu" id="user-dropdown-wrap">
      <div class="user-avatar" onclick="document.getElementById('user-dropdown').classList.toggle('open')">
        ${state.user.displayName ? state.user.displayName.charAt(0).toUpperCase() : 'U'}
      </div>
      <div class="dropdown" id="user-dropdown">
        <div style="padding:8px 12px">
          <strong style="display:block;font-size:14px;color:var(--ink-strong)">${state.user.displayName || state.user.username}</strong>
          <span style="font-size:12px;color:var(--muted)">${state.user.email}</span>
        </div>
        <div class="divider"></div>
        <button data-action="view" data-view="account">My Profile</button>
        <button data-action="view" data-view="orders">Order History</button>
        ${state.user.role === 'admin' ? '<button data-action="view" data-view="admin" class="text-brand">Admin Dashboard</button>' : ''}
        <div class="divider"></div>
        <button data-action="logout" class="text-danger">Sign out</button>
      </div>
    </div>
  ` : `<button class="secondary" data-action="view" data-view="account">Sign In</button>`;

  return `
    <header class="topbar animate-fade">
      <div class="brand" data-action="view" data-view="shop">
        <span class="brand-mark">Q</span>
        <span>QikLab Connect</span>
      </div>
      <nav class="nav">
        ${navButton("shop", "Products")}
        ${navButton("support", "Support")}
        ${navButton("wishlist", "Wishlist")}
      </nav>
      <div class="top-actions">
        <div class="search-wrapper">
          <input type="text" class="field" style="width:200px;min-height:36px" placeholder="Search..." id="header-search" autocomplete="off" />
          <div class="autocomplete" id="search-autocomplete"></div>
        </div>
        <button class="ghost cart-btn" data-action="view" data-view="cart">
          Cart
          ${state.cartCount > 0 ? `<span class="cart-badge">${state.cartCount}</span>` : ''}
        </button>
        ${userMenu}
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="footer">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">QikLab Connect</div>
          <p class="footer-text">Premium connectivity hardware for modern workspaces. 5G routers, VoIP phones, and networking accessories designed for reliability.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <ul class="footer-links">
            <li><a href="#" data-action="view" data-view="shop">All Products</a></li>
            <li><a href="#" onclick="event.preventDefault(); document.querySelector('[data-action=category]').value='Routers'; document.querySelector('[data-action=category]').dispatchEvent(new Event('change', {bubbles:true}))">Routers & Gateways</a></li>
            <li><a href="#" onclick="event.preventDefault(); document.querySelector('[data-action=category]').value='VoIP'; document.querySelector('[data-action=category]').dispatchEvent(new Event('change', {bubbles:true}))">VoIP Phones</a></li>
            <li><a href="#" onclick="event.preventDefault(); document.querySelector('[data-action=category]').value='Antennas'; document.querySelector('[data-action=category]').dispatchEvent(new Event('change', {bubbles:true}))">Antennas</a></li>
          </ul>
        </div>
        <div>
          <h4>Support</h4>
          <ul class="footer-links">
            <li><a href="#" data-action="view" data-view="support">Contact Us</a></li>
            <li><a href="#" data-action="view" data-view="support">Network Diagnostics</a></li>
            <li><a href="#">Shipping Policy</a></li>
            <li><a href="#">Return Policy</a></li>
          </ul>
        </div>
        <div>
          <h4>Newsletter</h4>
          <p class="footer-text" style="font-size:13px;margin-bottom:8px">Subscribe for exclusive deals and product updates.</p>
          <form class="newsletter-form" data-action="newsletter">
            <input type="email" class="field" name="email" placeholder="Email address" required />
            <button class="primary" style="min-height:38px;padding:6px 12px">Subscribe</button>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <div>&copy; 2026 QikLab Connect. All rights reserved.</div>
        <div style="display:flex;gap:16px">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="/api/sitemap.xml" target="_blank">Sitemap</a>
        </div>
      </div>
    </footer>
  `;
}

function layout(content) {
  return `
    ${renderHeader()}
    <div class="shell">
      <main class="main">
        ${content}
      </main>
      ${renderSidePanel()}
    </div>
    ${renderFooter()}
  `;
}

function renderSidePanel() {
  const liveItems = state.live.length
    ? state.live
        .map(
          (item) => `
          <div class="live-item">
            <strong>${item.title}</strong>
            <div class="muted" style="font-size:12px;margin-top:4px">${item.body}</div>
          </div>
        `
        )
        .join("")
    : `<div class="live-item" style="text-align:center;padding:24px 12px"><div class="muted" style="font-size:13px">Waiting for real-time orders...</div></div>`;

  const recentlyViewed = state.selectedProduct ? `
    <section class="panel animate-in" style="animation-delay: 0.1s">
      <div class="side-panel-header">
        <div class="side-panel-icon icon-user">👁</div>
        <h3 style="margin:0">Recently Viewed</h3>
      </div>
      <div style="display:flex;gap:12px;align-items:center;margin-top:12px;cursor:pointer" data-action="product" data-product="${state.selectedProduct.id}">
        <img src="${state.selectedProduct.image}" style="width:48px;height:48px;border-radius:6px;object-fit:cover;background:var(--bg-raised)">
        <div>
          <strong style="font-size:13px;color:var(--ink-strong);display:block">${state.selectedProduct.name}</strong>
          <span style="font-size:13px;color:var(--brand)">${money(state.selectedProduct.price)}</span>
        </div>
      </div>
    </section>
  ` : '';

  return `
    <aside class="side">
      ${recentlyViewed}
      <section class="panel animate-in" style="animation-delay: 0.2s">
        <div class="side-panel-header">
          <div class="side-panel-icon icon-feed">⚡</div>
          <h3 style="margin:0">Live Feed</h3>
        </div>
        <div class="live-list">${liveItems}</div>
      </section>
    </aside>
  `;
}

function renderShop() {
  const featured = state.products.filter(p => p.featured);
  const others = state.products.filter(p => !p.featured);
  let displayProducts = state.products;

  // Simple client-side sorting/filtering for display if search/category active
  if (state.search || state.category !== 'all') {
    displayProducts = state.products;
  }

  const productCards = displayProducts.length
    ? displayProducts.map(renderProductCard).join("")
    : `<div class="warning">No products matched your query.</div>`;

  const optionList = ["all", "Routers", "VoIP", "Antennas", "Power", "Switches"]
    .map(
      (category) =>
        `<option value="${category}" ${category === state.category ? "selected" : ""}>${category === 'all' ? 'All Categories' : category}</option>`
    )
    .join("");

  return layout(`
    ${!state.search && state.category === 'all' ? `
    <div class="deals-banner animate-in">
      <div>
        <span class="tag tag-accent" style="margin-right:12px">SUMMER SALE</span>
        <span class="deals-text">Use code <strong>SUMMER25</strong> for 25% off all mesh routers and antennas.</span>
      </div>
      <div style="margin-left:auto;text-align:right">
        <div style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:1px">Ends in</div>
        <div class="countdown" id="deals-timer">12:45:30</div>
      </div>
    </div>
    <section class="hero animate-in">
      <div>
        <h1>Enterprise Grade.<br>Consumer Simple.</h1>
        <p>Equip your remote workforce and branch offices with our premium selection of 5G routers, mesh systems, and reliable VoIP hardware.</p>
        <div class="hero-cta">
          <button class="primary" onclick="document.getElementById('shop-grid').scrollIntoView({behavior:'smooth'})">Shop Hardware</button>
          <button class="secondary" data-action="view" data-view="support">Contact Sales</button>
        </div>
      </div>
      <div class="hero-panel">
        <div class="signal-card" style="margin-bottom:12px">
          <strong>Best-in-class 5G speeds</strong>
          <div class="signal-bars"><i></i><i></i><i></i><i></i><i></i></div>
          <span>Tested on all major carriers</span>
        </div>
      </div>
    </section>
    <section class="trust-strip animate-in" style="animation-delay: 0.1s">
      <div class="trust-item">
        <strong>TrustScore 4.8</strong>
        <div class="stars" style="margin:4px 0">★★★★★</div>
        <span class="muted" style="font-size:12px">Based on 1,200+ reviews</span>
      </div>
      <div class="trust-item">
        <strong>Next Day Delivery</strong>
        <div class="trust-value">24h</div>
        <span class="muted" style="font-size:12px">On orders before 2PM</span>
      </div>
      <div class="trust-item">
        <strong>Secure Payment</strong>
        <div class="trust-value">256-bit</div>
        <span class="muted" style="font-size:12px">Encrypted checkout</span>
      </div>
      <div class="trust-item">
        <strong>Expert Support</strong>
        <div class="trust-value">24/7</div>
        <span class="muted" style="font-size:12px">Technical assistance</span>
      </div>
    </section>
    ` : ''}

    <section class="toolbar animate-in" id="shop-grid">
      <form class="search-form" data-action="search" style="grid-column: 1 / 3">
        <input class="field" name="q" value="${escapeAttr(state.search)}" placeholder="Search products..." />
        <button class="secondary">Search</button>
      </form>
      <select class="select" data-action="category">
        ${optionList}
      </select>
    </section>
    ${state.search ? `<p class="muted">Results for "${escapeAttr(state.search)}"</p>` : ""}
    <section class="grid animate-fade">${productCards}</section>
  `);
}

function renderProductCard(product) {
  const isWishlisted = state.wishlist.includes(product.id);
  const priceDisplay = product.originalPrice
    ? `<strong class="price">${money(product.price)}</strong><span class="price-old">${money(product.originalPrice)}</span>`
    : `<strong class="price">${money(product.price)}</strong>`;

  let badge = '';
  if (product.stock <= 10) {
    badge = `<div class="stock-badge stock-low">Only ${product.stock} left</div>`;
  } else if (product.featured) {
    badge = `<div class="stock-badge stock-ok">Best Seller</div>`;
  }

  return `
    <article class="card product-card">
      <div class="card-image">
        <div class="card-category">${product.category}</div>
        ${badge}
        <img src="${product.image}" alt="${escapeAttr(product.name)}" />
      </div>
      <div class="product-card-body">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:start">
            <h3>${product.name}</h3>
            <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${product.id})" title="Wishlist">♥</button>
          </div>
          <div class="stars" style="margin-top:6px">
            ${'★'.repeat(Math.round(product.rating))}${'☆'.repeat(5 - Math.round(product.rating))}
            <span class="muted" style="font-size:12px;margin-left:4px">(${product.reviewCount})</span>
          </div>
        </div>
        <p class="muted" style="font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${product.description}</p>
        <div class="product-meta" style="margin-top:auto">
          ${priceDisplay}
        </div>
        <div class="card-actions">
          <button class="primary" data-action="add-cart" data-product="${product.id}" style="width:100%">Add to Cart</button>
          <button class="secondary" data-action="product" data-product="${product.id}">Details</button>
        </div>
      </div>
    </article>
  `;
}

function renderProductDetail() {
  const product = state.selectedProduct;
  if (!product) {
    return layout(`<div class="warning">Product not loaded.</div>`);
  }
  const isWishlisted = state.wishlist.includes(product.id);

  const reviews = state.selectedReviews.length
    ? state.selectedReviews
        .map(
          (review) => `
          <article class="review">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <strong>${review.title}</strong>
              <div class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
            </div>
            <p style="margin:0 0 12px;font-size:14px;color:var(--ink)">${review.body}</p>
            <div class="muted" style="font-size:12px">${review.author} · Verified Buyer · ${dateTime(review.createdAt)}</div>
          </article>
        `
        )
        .join("")
    : `<div class="muted">No reviews yet. Be the first to review!</div>`;

  const questions = state.selectedQuestions.length
    ? state.selectedQuestions
        .map(
          (q) => `
          <div style="padding:16px;border-bottom:1px solid var(--line)">
            <div style="display:flex;gap:12px;margin-bottom:8px">
              <strong style="color:var(--brand)">Q:</strong>
              <div>
                <div style="color:var(--ink-strong);font-weight:500">${q.question}</div>
                <div class="muted" style="font-size:12px;margin-top:4px">${q.author} · ${dateTime(q.createdAt)}</div>
              </div>
            </div>
            ${q.answer ? `
            <div style="display:flex;gap:12px;margin-top:12px;padding-left:24px">
              <strong style="color:var(--ok)">A:</strong>
              <div>
                <div style="color:var(--ink);font-size:14px">${q.answer}</div>
                <div class="muted" style="font-size:12px;margin-top:4px">${q.answeredBy}</div>
              </div>
            </div>
            ` : '<div class="muted" style="padding-left:36px;font-size:13px;margin-top:8px">Awaiting answer...</div>'}
          </div>
        `
        )
        .join("")
    : `<div class="muted" style="padding:16px 0">No questions yet. Ask one below!</div>`;


  return layout(`
    <div class="breadcrumb animate-in">
      <a href="#" data-action="view" data-view="shop">Home</a>
      <span class="sep">/</span>
      <a href="#" onclick="event.preventDefault(); document.querySelector('[data-action=category]').value='${product.category}'; document.querySelector('[data-action=category]').dispatchEvent(new Event('change', {bubbles:true}))">${product.category}</a>
      <span class="sep">/</span>
      <span style="color:var(--ink-strong)">${product.name}</span>
    </div>

    <section class="detail animate-in" style="animation-delay:0.1s">
      <div class="detail-visual">
        <img class="detail-image" src="${product.image}" alt="${escapeAttr(product.name)}" />
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;align-items:start">
          <h2 style="font-size:32px;margin-bottom:8px">${product.name}</h2>
          <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${product.id})" style="transform:scale(1.2);margin-top:8px">♥</button>
        </div>
        <div class="stars" style="font-size:16px;margin-bottom:16px">
          ${'★'.repeat(Math.round(product.rating))}${'☆'.repeat(5 - Math.round(product.rating))}
          <a href="#reviews" class="muted" style="font-size:14px;margin-left:8px;text-decoration:underline">${product.reviewCount} Reviews</a>
          <span class="muted" style="margin:0 8px">|</span>
          <a href="#qa" class="muted" style="font-size:14px;text-decoration:underline">${state.selectedQuestions.length} Q&A</a>
        </div>
        <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:20px">
          <span class="price" style="font-size:36px">${money(product.price)}</span>
          ${product.originalPrice ? `<span class="price-old" style="font-size:20px">${money(product.originalPrice)}</span> <span class="tag tag-accent">Save ${money(product.originalPrice - product.price)}</span>` : ''}
        </div>

        <p style="font-size:16px;color:var(--ink);line-height:1.7;margin-bottom:24px">${product.description}</p>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:32px">
          <div style="padding:16px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-raised)">
            <div style="color:var(--muted);font-size:12px;text-transform:uppercase;margin-bottom:4px">Availability</div>
            <div style="font-weight:600;color:${product.stock > 10 ? 'var(--ok)' : 'var(--danger)'}">${product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">Ships within 24 hours</div>
          </div>
          <div style="padding:16px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-raised)">
            <div style="color:var(--muted);font-size:12px;text-transform:uppercase;margin-bottom:4px">Shipping</div>
            <div style="font-weight:600;color:var(--ink-strong)">Free Standard</div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">Express options at checkout</div>
          </div>
        </div>

        <button class="primary" data-action="add-cart" data-product="${product.id}" style="width:100%;height:54px;font-size:16px" ${product.stock === 0 ? 'disabled' : ''}>
          ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart — ' + money(product.price)}
        </button>

        <div class="divider" style="margin:32px 0"></div>

        <h3 style="margin-bottom:12px">Technical Specifications</h3>
        <ul class="specs">
          ${product.specs.map((spec) => `<li>${spec}</li>`).join("")}
        </ul>
      </div>
    </section>

    <div class="two-col animate-in" style="animation-delay:0.2s;margin-top:32px">
      <section class="panel" id="reviews">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <h2 style="margin:0">Customer Reviews</h2>
          <a href="/api/products/${product.id}/reviews.xml" target="_blank" class="tag" style="text-decoration:none">RSS Feed</a>
        </div>
        <div class="review-list">${reviews}</div>

        <div class="divider"></div>
        <h3 style="margin-bottom:12px">Write a Review</h3>
        ${
          state.user
            ? `
          <form class="form" data-action="review">
            <input type="hidden" name="productId" value="${product.id}" />
            <label>Title<input class="field" name="title" required placeholder="Summarize your experience"/></label>
            <label>Rating
              <select class="select" name="rating">
                <option value="5">★★★★★ (5/5)</option>
                <option value="4">★★★★☆ (4/5)</option>
                <option value="3">★★★☆☆ (3/5)</option>
                <option value="2">★★☆☆☆ (2/5)</option>
                <option value="1">★☆☆☆☆ (1/5)</option>
              </select>
            </label>
            <label>Review<textarea name="body" required placeholder="Tell others what you liked or disliked about this product."></textarea></label>
            <button class="secondary">Submit Review</button>
          </form>
        `
            : `<div class="notice">Please <a href="#" data-action="view" data-view="account" style="text-decoration:underline">sign in</a> to write a review.</div>`
        }
      </section>

      <section class="panel" id="qa">
        <h2 style="margin-bottom:20px">Questions & Answers</h2>
        <div style="border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-raised)">
          ${questions}
        </div>

        <div class="divider"></div>
        <h3 style="margin-bottom:12px">Ask a Question</h3>
        ${
          state.user
            ? `
          <form class="form" data-action="ask-question">
            <input type="hidden" name="productId" value="${product.id}" />
            <label>Your Question<textarea name="question" required placeholder="What do you need to know about this product?"></textarea></label>
            <button class="secondary">Submit Question</button>
          </form>
        `
            : `<div class="notice">Please <a href="#" data-action="view" data-view="account" style="text-decoration:underline">sign in</a> to ask a question.</div>`
        }
      </section>
    </div>
  `);
}

function renderAccount() {
  if (!state.user) {
    return layout(`
      <div class="auth-grid animate-in">
        <div class="panel">
          <h2 style="font-size:28px;margin-bottom:8px">Sign In</h2>
          <p class="muted" style="margin-bottom:24px">Welcome back. Enter your credentials to access your account.</p>
          <form class="form" data-action="login">
            <label>Email Address<input class="field" name="identifier" type="text" autocomplete="username" required placeholder="name@company.com" /></label>
            <label>Password<input class="field" name="password" type="password" autocomplete="current-password" required placeholder="••••••••" /></label>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
              <label style="display:flex;flex-direction:row;align-items:center;gap:8px;cursor:pointer"><input type="checkbox"> Remember me</label>
              <a href="#" onclick="event.preventDefault(); document.getElementById('reset-modal').style.display='block'" style="font-size:13px">Forgot password?</a>
            </div>
            <button class="primary" style="margin-top:8px;height:44px">Sign In</button>
          </form>
        </div>
        <div class="panel">
          <h2 style="font-size:28px;margin-bottom:8px">Create Account</h2>
          <p class="muted" style="margin-bottom:24px">New to QikLab Connect? Set up your business account here.</p>
          <form class="form" data-action="register">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <label>Full Name<input class="field" name="displayName" required placeholder="Jane Doe" /></label>
              <label>Username<input class="field" name="username" required placeholder="janedoe" /></label>
            </div>
            <label>Work Email<input class="field" name="email" type="email" required placeholder="jane@company.com" /></label>
            <label>Company / Organization<input class="field" name="company" placeholder="Acme Corp" /></label>
            <label>Password<input class="field" name="password" type="password" required placeholder="Create a strong password" /></label>
            <button class="secondary" style="margin-top:8px;height:44px">Create Account</button>
          </form>
        </div>
      </div>

      <!-- Password Reset Modal (Hidden by default) -->
      <div id="reset-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);z-index:999;place-items:center;padding:20px">
        <div class="panel" style="width:100%;max-width:400px;margin:10vh auto;position:relative">
          <button style="position:absolute;top:16px;right:16px;background:none;border:none;color:var(--muted);font-size:20px" onclick="document.getElementById('reset-modal').style.display='none'">×</button>
          <h3 style="font-size:24px;margin-bottom:8px">Reset Password</h3>
          <p class="muted" style="margin-bottom:20px">Enter your email address and we'll send you a link to reset your password.</p>
          <form class="form" data-action="password-reset">
            <label>Email Address<input class="field" type="email" name="email" required placeholder="name@company.com" /></label>
            <button class="primary" style="margin-top:12px">Send Reset Link</button>
          </form>
        </div>
      </div>
    `);
  }

  return layout(`
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:32px" class="animate-in">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,var(--brand),var(--purple));display:grid;place-items:center;color:#fff;font-size:32px;font-weight:700">
        ${state.user.displayName ? state.user.displayName.charAt(0).toUpperCase() : 'U'}
      </div>
      <div>
        <h1 style="font-size:32px;margin:0 0 4px">${state.user.displayName || state.user.username}</h1>
        <div class="muted">${state.user.email} · ${state.user.company || 'Personal Account'}</div>
      </div>
    </div>

    <div class="two-col animate-in" style="animation-delay:0.1s">
      <section class="panel">
        <h2 style="margin-bottom:20px">Profile Settings</h2>
        <form class="form" data-action="profile">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label>Display Name<input class="field" name="displayName" value="${escapeAttr(state.user.displayName)}" /></label>
            <label>Username<input class="field" name="username" value="${escapeAttr(state.user.username)}" /></label>
          </div>
          <label>Email Address<input class="field" name="email" value="${escapeAttr(state.user.email)}" /></label>
          <label>Company<input class="field" name="company" value="${escapeAttr(state.user.company)}" /></label>
          <button class="primary" style="margin-top:12px;align-self:start">Save Changes</button>
        </form>
      </section>
      
      <div style="display:grid;gap:20px">
        <section class="panel">
          <h2 style="margin-bottom:16px">Account Status</h2>
          <div style="display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid var(--line)">
            <span class="muted">Account Type</span>
            <span style="text-transform:capitalize;font-weight:600">${state.user.role}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid var(--line)">
            <span class="muted">Credit Limit</span>
            <span class="text-brand" style="font-weight:700">${money(state.user.creditLimit)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px">
            <span class="muted">API Key</span>
            <code style="background:var(--bg-raised);padding:2px 6px;border-radius:4px;font-size:12px;border:1px solid var(--line)">${state.user.apiKey.slice(0,8)}...</code>
          </div>
        </section>

        <section class="panel">
          <h2 style="margin-bottom:16px">Quick Actions</h2>
          <div style="display:grid;gap:12px">
            <button class="secondary" data-action="view" data-view="orders" style="justify-content:start">📦 View Order History</button>
            <button class="secondary" data-action="view" data-view="wishlist" style="justify-content:start">♥ View Wishlist</button>
            <button class="ghost text-danger" data-action="logout" style="justify-content:start;border:1px solid var(--danger-dim)">Sign Out</button>
          </div>
        </section>
      </div>
    </div>
  `);
}

function renderWishlist() {
  const wishlistItems = state.products.filter(p => state.wishlist.includes(p.id));
  
  if (wishlistItems.length === 0) {
    return layout(`
      <section class="panel animate-in" style="text-align:center;padding:64px 20px">
        <div style="font-size:48px;margin-bottom:16px">♥</div>
        <h2 style="margin-bottom:8px">Your wishlist is empty</h2>
        <p class="muted" style="margin-bottom:24px">Save items you're interested in to view them later.</p>
        <button class="primary" data-action="view" data-view="shop">Explore Products</button>
      </section>
    `);
  }

  return layout(`
    <h1 style="margin-bottom:24px" class="animate-in">My Wishlist</h1>
    <section class="grid animate-fade">
      ${wishlistItems.map(renderProductCard).join('')}
    </section>
  `);
}

function renderCart() {
  if (!state.user) {
    return layout(`
      <section class="panel animate-in" style="text-align:center;padding:64px 20px">
        <h2 style="margin-bottom:16px">Sign in to view your cart</h2>
        <button class="primary" data-action="view" data-view="account">Sign In / Register</button>
      </section>
    `);
  }
  
  if (state.cart.items.length === 0) {
    return layout(`
      <section class="panel animate-in" style="text-align:center;padding:64px 20px">
        <div style="font-size:48px;margin-bottom:16px">🛒</div>
        <h2 style="margin-bottom:8px">Your cart is empty</h2>
        <p class="muted" style="margin-bottom:24px">Looks like you haven't added any gear yet.</p>
        <button class="primary" data-action="view" data-view="shop">Return to Shop</button>
      </section>
    `);
  }

  const lines = state.cart.items.map(
    (item) => `
      <div class="cart-line">
        <div style="display:flex;align-items:center;gap:16px">
          ${item.product ? `<img src="${item.product.image}" style="width:60px;height:60px;border-radius:8px;object-fit:cover;background:var(--bg-raised)">` : ''}
          <div>
            <strong style="font-size:16px;color:var(--ink-strong)">${item.name}</strong>
            <div class="muted" style="font-size:13px;margin-top:4px">SKU: ${item.productId}</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px">
          <label style="font-size:11px;color:var(--muted);text-transform:uppercase">Qty</label>
          <input class="field" type="number" min="1" step="1" value="${item.quantity}" data-action="cart-qty" data-item="${item.id}" style="min-height:36px;padding:6px 10px" />
        </div>
        <div style="display:flex;flex-direction:column;gap:4px">
          <label style="font-size:11px;color:var(--muted);text-transform:uppercase">Price</label>
          <input class="field" type="number" min="0" step="0.01" value="${item.unitPrice}" data-action="cart-price" data-item="${item.id}" style="min-height:36px;padding:6px 10px" />
        </div>
        <button class="ghost text-danger" data-action="remove-cart" data-item="${item.id}" style="padding:8px" title="Remove item">✕</button>
      </div>
    `
  ).join("");

  return layout(`
    <h1 style="margin-bottom:24px" class="animate-in">Shopping Cart</h1>
    <div class="detail animate-in" style="animation-delay:0.1s;align-items:start">
      <section class="panel" style="padding:0;overflow:hidden">
        <div style="padding:20px;border-bottom:1px solid var(--line-strong);background:var(--bg-raised);display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0">Items (${state.cart.items.length})</h3>
          <button class="ghost text-danger" data-action="clear-cart" style="font-size:13px;padding:4px 8px;min-height:auto">Clear Cart</button>
        </div>
        <div style="padding:20px" class="cart-lines">${lines}</div>
      </section>
      
      <section class="panel" style="position:sticky;top:82px">
        <h2 style="margin-bottom:24px">Order Summary</h2>
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;color:var(--muted)">
          <span>Subtotal</span>
          <span>${money(state.cart.subtotal)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:16px;color:var(--muted)">
          <span>Estimated Shipping</span>
          <span>Calculated at checkout</span>
        </div>
        
        <div class="divider"></div>
        
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:24px">
          <span style="font-weight:600;font-size:16px;color:var(--ink-strong)">Total</span>
          <span class="price" style="font-size:28px">${money(state.cart.subtotal)}</span>
        </div>

        <form class="form" data-action="checkout">
          <label style="margin-bottom:4px">Delivery Address</label>
          <textarea name="address" required placeholder="Enter full shipping address..." style="margin-bottom:12px;min-height:80px">12 Lab Street, Pune, 411001, India</textarea>
          
          <label style="margin-bottom:4px">Discount Code</label>
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <input class="field" name="coupon" id="coupon-input" placeholder="e.g. SUMMER25" />
            <button type="button" class="secondary" data-action="validate-coupon" style="min-width:80px">Apply</button>
          </div>
          <input type="hidden" name="discountPercent" id="discount-percent-input" value="0">
          <div id="coupon-msg" style="font-size:13px;margin-top:-8px;margin-bottom:12px"></div>
          
          <label style="margin-bottom:4px">Order Notes (Optional)</label>
          <textarea name="notes" placeholder="Special delivery instructions..." style="margin-bottom:20px;min-height:60px"></textarea>
          
          <button class="primary" style="width:100%;height:54px;font-size:16px">Proceed to Secure Checkout</button>
        </form>
      </section>
    </div>
  `);
}

function renderOrders() {
  if (!state.user) {
    return layout(`
      <section class="panel animate-in" style="text-align:center;padding:64px 20px">
        <h2 style="margin-bottom:16px">Sign in to view orders</h2>
        <button class="primary" data-action="view" data-view="account">Sign In / Register</button>
      </section>
    `);
  }
  
  const statusColors = {
    'processing': 'var(--accent)',
    'packed': 'var(--purple)',
    'shipped': 'var(--brand)',
    'delivered': 'var(--ok)',
    'cancelled': 'var(--danger)'
  };

  const orders = state.orders.length
    ? state.orders
        .map(
          (order) => `
        <article class="order">
          <div>
            <strong style="font-size:16px;color:var(--ink-strong)">Order #${order.id}</strong>
            <div class="muted" style="font-size:13px;margin-top:4px">${dateTime(order.createdAt)}</div>
          </div>
          <div style="font-weight:700;font-size:16px;color:var(--ink-strong)">${money(order.total)}</div>
          <div>
            <span class="tag" style="background:${statusColors[order.status] || 'var(--muted)'}20; color:${statusColors[order.status] || 'var(--muted)'}; border:1px solid ${statusColors[order.status] || 'var(--muted)'}40">
              ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <a href="/api/invoice/${order.id}" target="_blank" class="secondary" style="padding:6px 12px;font-size:13px;text-decoration:none">📄 Invoice</a>
            <button class="secondary" data-action="track-order" data-order="${order.id}" style="padding:6px 12px;font-size:13px">Track</button>
          </div>
        </article>
      `
        )
        .join("")
    : `<div class="notice">You haven't placed any orders yet.</div>`;

  return layout(`
    <div style="display:flex;justify-content:space-between;align-items:end;margin-bottom:24px" class="animate-in">
      <h1 style="margin:0">Order History</h1>
      ${state.user.role === 'admin' ? `
        <form class="search-form" data-action="order-filter" style="width:300px">
          <input class="field" name="userId" placeholder="Filter by User ID (Admin)" style="min-height:36px" />
          <button class="secondary" style="min-height:36px">Filter</button>
        </form>
      ` : ''}
    </div>
    <div class="order-list animate-in" style="animation-delay:0.1s">${orders}</div>

    <!-- Tracking Modal -->
    <div id="tracking-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);z-index:999;place-items:center;padding:20px">
      <div class="panel" style="width:100%;max-width:500px;margin:5vh auto;position:relative" id="tracking-content">
        <!-- Content injected dynamically -->
      </div>
    </div>
  `);
}

function renderSupport() {
  return layout(`
    <div class="hero animate-in" style="min-height:280px;margin-bottom:32px;background:linear-gradient(135deg, #1e293b, #0f172a)">
      <div style="grid-column: 1/-1;text-align:center">
        <h1 style="font-size:48px">How can we help?</h1>
        <p style="margin:16px auto 0;max-width:600px">Our technical support team is available 24/7 to help you troubleshoot your networking gear and resolve connectivity issues.</p>
      </div>
    </div>

    <section class="two-col animate-in" style="animation-delay:0.1s">
      <div class="panel">
        <div class="side-panel-header" style="margin-bottom:24px">
          <div class="side-panel-icon icon-user">✉</div>
          <h2 style="margin:0">Contact Support</h2>
        </div>
        <form class="form" data-action="contact">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <label>Full Name<input class="field" name="name" value="${escapeAttr(state.user?.displayName || "")}" required/></label>
            <label>Email Address<input class="field" name="email" type="email" value="${escapeAttr(state.user?.email || "")}" required/></label>
          </div>
          <label>Category
            <select class="select" name="category">
              <option>Technical Support</option>
              <option>Order Inquiry</option>
              <option>Billing Question</option>
              <option>Returns & RMA</option>
            </select>
          </label>
          <label>Message<textarea name="message" required placeholder="Describe your issue in detail..."></textarea></label>
          <button class="primary" style="margin-top:8px">Submit Request</button>
        </form>
        <div id="contact-preview" style="margin-top:20px;display:none" class="notice"></div>
      </div>
      
      <div style="display:grid;gap:24px;align-content:start">
        <div class="panel">
          <div class="side-panel-header" style="margin-bottom:16px">
            <div class="side-panel-icon icon-feed">🔧</div>
            <h2 style="margin:0">Network Diagnostics</h2>
          </div>
          <p class="muted" style="font-size:14px;margin-bottom:20px">Run a server-side ping test to verify connectivity from our infrastructure to your endpoint.</p>
          <form class="form" data-action="diagnostics">
            <label>Target Host / IP<input class="field" name="host" value="qiklab.local" placeholder="e.g. 8.8.8.8" required/></label>
            <button class="secondary" style="margin-top:8px">Run Ping Test</button>
          </form>
          ${state.diagnostics ? `<pre class="code-output" style="margin-top:20px">$ ${state.diagnostics}</pre>` : ""}
        </div>

        <div class="panel">
          <div class="side-panel-header" style="margin-bottom:12px">
            <div class="side-panel-icon icon-trending">📚</div>
            <h2 style="margin:0">Resources</h2>
          </div>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:12px">
            <li><a href="#" style="display:flex;align-items:center;gap:8px;font-weight:500"><span>📄</span> Setup Guides</a></li>
            <li><a href="#" style="display:flex;align-items:center;gap:8px;font-weight:500"><span>Firmware</span> Downloads</a></li>
            <li><a href="/api/download?file=invoice-sample.txt" style="display:flex;align-items:center;gap:8px;font-weight:500"><span>⬇</span> Download Sample Invoice</a></li>
          </ul>
        </div>
      </div>
    </section>
  `);
}

function renderAdmin() {
  if (!state.user || state.user.role !== 'admin') {
    return layout(`
      <section class="panel animate-in" style="text-align:center;padding:64px 20px;border-color:var(--danger)">
        <div style="font-size:48px;margin-bottom:16px">⛔</div>
        <h2 style="margin-bottom:8px;color:var(--danger)">Access Denied</h2>
        <p class="muted" style="margin-bottom:24px">This area requires administrator privileges.</p>
        <button class="primary" data-action="view" data-view="shop">Return to Shop</button>
      </section>
    `);
  }

  const s = state.adminStats || { totalRevenue:0, totalOrders:0, totalProducts:0, totalUsers:0, lowStock:0, recentOrders:[] };

  return layout(`
    <div style="display:flex;justify-content:space-between;align-items:end;margin-bottom:24px" class="animate-in">
      <div>
        <h1 style="margin:0;font-size:32px">Admin Dashboard</h1>
        <div class="muted">Overview of store performance and inventory.</div>
      </div>
      <div style="display:flex;gap:12px">
        <button class="secondary" onclick="window.location.href='/api/products/export'">⬇ Export Catalog (CSV)</button>
        <button class="secondary" data-action="admin-refresh">↻ Refresh Stats</button>
      </div>
    </div>

    <div class="stats-grid animate-in" style="animation-delay:0.1s">
      <div class="stat-card brand">
        <div class="stat-value">${money(s.totalRevenue)}</div>
        <div class="stat-label">Total Revenue</div>
      </div>
      <div class="stat-card accent">
        <div class="stat-value">${s.totalOrders}</div>
        <div class="stat-label">Total Orders</div>
      </div>
      <div class="stat-card purple">
        <div class="stat-value">${s.totalUsers}</div>
        <div class="stat-label">Registered Users</div>
      </div>
      <div class="stat-card ${s.lowStock > 0 ? 'ok' : ''}" style="${s.lowStock > 0 ? 'border-color:var(--danger)' : ''}">
        <div class="stat-value" style="${s.lowStock > 0 ? 'color:var(--danger)' : ''}">${s.lowStock}</div>
        <div class="stat-label">Low Stock Items</div>
      </div>
    </div>

    <div class="two-col animate-in" style="animation-delay:0.2s">
      <section class="panel" style="padding:0;overflow:hidden">
        <h2 style="padding:20px 20px 16px;margin:0;border-bottom:1px solid var(--line)">Recent Orders</h2>
        <div class="table-wrap" style="border:none;border-radius:0">
          <table>
            <thead><tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              ${s.recentOrders.length ? s.recentOrders.map(o => `
                <tr>
                  <td>#${o.id}</td>
                  <td>${o.customerName}<br><span class="muted" style="font-size:12px">${o.email}</span></td>
                  <td style="font-weight:600">${money(o.total)}</td>
                  <td><span class="tag" style="font-size:11px">${o.status}</span></td>
                </tr>
              `).join('') : `<tr><td colspan="4" style="text-align:center;padding:24px">No orders yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
      
      <div style="display:grid;gap:20px;align-content:start">
        <section class="panel">
          <h2 style="margin-bottom:16px">Store Configuration</h2>
          <form class="form" data-action="admin-theme">
            <p class="muted" style="font-size:14px;margin-top:0">Upload a custom theme JSON file to rebrand the storefront.</p>
            <label>Theme Name<input class="field" name="fileName" value="holiday-theme.json" required/></label>
            <label>Configuration (JSON)<textarea name="content" style="font-family:monospace;font-size:12px;min-height:120px" required>{
  "theme": "holiday",
  "primaryColor": "#ff0000",
  "defaultDiscount": 10
}</textarea></label>
            <button class="primary" style="margin-top:8px">Apply Theme</button>
          </form>
        </section>

        <section class="panel">
          <h2 style="margin-bottom:16px">Import Product</h2>
          <form class="form" data-action="admin-import">
            <p class="muted" style="font-size:14px;margin-top:0">Import product definitions from partner inventory systems via URL.</p>
            <label>Inventory Source URL<input class="field" name="url" value="http://inventory.internal/product.json" required/></label>
            <button class="secondary" style="margin-top:8px">Fetch Data</button>
          </form>
        </section>
      </div>
    </div>
    
    <!-- Modals for admin actions -->
    <div id="admin-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);z-index:999;place-items:center;padding:20px">
      <div class="panel" style="width:100%;max-width:600px;margin:5vh auto;position:relative">
        <button style="position:absolute;top:16px;right:16px;background:none;border:none;color:var(--muted);font-size:20px" onclick="document.getElementById('admin-modal').style.display='none'">×</button>
        <h3 id="admin-modal-title" style="font-size:20px;margin-bottom:16px">Result</h3>
        <pre id="admin-modal-content" class="code-output"></pre>
      </div>
    </div>
  `);
}

function render() {
  if (state.view === "product") {
    app.innerHTML = renderProductDetail();
  } else if (state.view === "account") {
    app.innerHTML = renderAccount();
  } else if (state.view === "cart") {
    app.innerHTML = renderCart();
  } else if (state.view === "orders") {
    app.innerHTML = renderOrders();
  } else if (state.view === "support") {
    app.innerHTML = renderSupport();
  } else if (state.view === "wishlist") {
    app.innerHTML = renderWishlist();
  } else if (state.view === "admin") {
    app.innerHTML = renderAdmin();
  } else {
    app.innerHTML = renderShop();
  }
  setupSearchAutocomplete();
}

async function refresh(view = state.view) {
  state.view = view;
  if (view === "shop") {
    await loadProducts();
  }
  if (view === "cart" && state.user) {
    await loadCart();
  }
  if (view === "orders" && state.user) {
    await loadOrders();
  }
  if (view === "admin" && state.user && state.user.role === 'admin') {
    await loadAdminStats();
  }
  if (view === "wishlist") {
    // Ensure products are loaded so we can render cards
    if(state.products.length === 0) await loadProducts();
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// Setup search autocomplete logic
function setupSearchAutocomplete() {
  const input = document.getElementById('header-search');
  const popup = document.getElementById('search-autocomplete');
  if (!input || !popup) return;

  let timeout;
  input.addEventListener('input', (e) => {
    clearTimeout(timeout);
    const q = e.target.value.trim();
    if (q.length < 2) {
      popup.classList.remove('open');
      return;
    }
    timeout = setTimeout(async () => {
      try {
        const data = await api(`/api/products/autocomplete?q=${encodeURIComponent(q)}`);
        if (data.results && data.results.length > 0) {
          popup.innerHTML = data.results.map(r => `
            <div class="autocomplete-item" onclick="document.querySelector('[data-action=product][data-product=\\'${r.id}\\']').click()">
              <img src="${r.image}" alt="">
              <div>
                <div style="color:var(--ink-strong);font-weight:600">${r.name}</div>
                <div style="color:var(--brand);font-size:12px">${money(r.price)}</div>
              </div>
            </div>
            <!-- Hidden button to trigger routing -->
            <button style="display:none" data-action="product" data-product="${r.id}"></button>
          `).join('');
          popup.classList.add('open');
        } else {
          popup.innerHTML = '<div style="padding:12px;color:var(--muted);font-size:13px;text-align:center">No matches found</div>';
          popup.classList.add('open');
        }
      } catch (err) {
        console.error("Autocomplete error", err);
      }
    }, 300);
  });

  // Close on click outside
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !popup.contains(e.target)) {
      popup.classList.remove('open');
    }
  });
}

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("form[data-action]");
  if (!form) return;
  event.preventDefault();
  const action = form.dataset.action;
  
  // Provide visual feedback during request
  const submitBtn = form.querySelector('button[type="submit"], button:not([type="button"])');
  const originalText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.innerHTML = '<span style="opacity:0.7">Processing...</span>';
    submitBtn.disabled = true;
  }

  try {
    if (action === "search") {
      state.search = new FormData(form).get("q") || "";
      await refresh("shop");
    }
    if (action === "login") {
      const data = await api("/api/login", { method: "POST", body: formData(form) });
      state.user = data.user;
      showToast(`Welcome back, ${data.user.displayName || data.user.username}!`, 'success');
      await loadMe();
      await refresh("shop");
    }
    if (action === "register") {
      await api("/api/register", { method: "POST", body: formData(form) });
      showToast("Account created successfully. Please sign in.", 'success');
      // Clear form and stay on account page
      form.reset();
      render();
    }
    if (action === "password-reset") {
      await api("/api/password/reset", { method: "POST", body: formData(form) });
      showToast("If an account exists, a reset link has been sent.", 'success');
      document.getElementById('reset-modal').style.display='none';
    }
    if (action === "profile") {
      const data = await api("/api/profile", { method: "POST", body: formData(form) });
      state.user = data.user;
      showToast(data.message || "Profile updated successfully.", 'success');
      render();
    }
    if (action === "checkout") {
      const data = await api("/api/checkout", { method: "POST", body: formData(form) });
      showToast(`Order #${data.order.id} placed successfully!`, 'success');
      await loadMe();
      await refresh("orders");
    }
    if (action === "review") {
      await api("/api/reviews", { method: "POST", body: formData(form) });
      await loadProduct(state.selectedProduct.id);
      showToast("Your review has been published.", 'success');
      render();
    }
    if (action === "ask-question") {
      await api(`/api/products/${state.selectedProduct.id}/questions`, { method: "POST", body: formData(form) });
      await loadProduct(state.selectedProduct.id);
      showToast("Question submitted. Our team will answer shortly.", 'success');
      render();
    }
    if (action === "newsletter") {
      const data = await api("/api/newsletter", { method: "POST", body: formData(form) });
      showToast(data.message, 'success');
      form.reset();
    }
    if (action === "contact") {
      const data = await api("/api/contact", { method: "POST", body: formData(form) });
      const previewEl = document.getElementById('contact-preview');
      if (previewEl) {
        previewEl.innerHTML = data.preview;
        previewEl.style.display = 'block';
      }
      showToast(data.message, 'success');
      form.reset();
    }
    if (action === "diagnostics") {
      const data = await api("/api/support/diagnostics", { method: "POST", body: formData(form) });
      state.diagnostics = `${data.command}\n${data.output}`;
      render();
      showToast("Diagnostic test completed.", 'success');
    }
    if (action === "order-filter") {
      const userId = new FormData(form).get("userId");
      await loadOrders(userId ? `?userId=${encodeURIComponent(userId)}` : "");
      render();
    }
    if (action === "admin-theme") {
      const data = await api("/api/admin/theme", { method: "POST", body: formData(form) });
      const modal = document.getElementById('admin-modal');
      document.getElementById('admin-modal-title').innerText = "Theme Upload Result";
      document.getElementById('admin-modal-content').innerText = JSON.stringify(data, null, 2);
      modal.style.display = 'grid';
      if(data.effects && data.effects.length) showToast("Theme applied with side-effects.", 'warning');
      await loadMe(); // role might have changed
    }
    if (action === "admin-import") {
      const data = await api("/api/admin/import", { method: "POST", body: formData(form) });
      const modal = document.getElementById('admin-modal');
      document.getElementById('admin-modal-title').innerText = "Import Result";
      document.getElementById('admin-modal-content').innerText = JSON.stringify(data, null, 2);
      modal.style.display = 'grid';
    }
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    if (submitBtn) {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  }
});

document.addEventListener("change", async (event) => {
  const target = event.target;
  try {
    if (target.dataset.action === "category") {
      state.category = target.value;
      await refresh("shop");
    }
    if (target.dataset.action === "cart-qty") {
      await api("/api/cart/update", {
        method: "POST",
        body: { itemId: target.dataset.item, quantity: target.value },
      });
      await refresh("cart");
    }
    if (target.dataset.action === "cart-price") {
      await api("/api/cart/update", {
        method: "POST",
        body: { itemId: target.dataset.item, unitPrice: target.value },
      });
      await refresh("cart");
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
});

document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;
  
  try {
    if (action === "view") {
      await refresh(control.dataset.view);
    }
    if (action === "product") {
      await loadProduct(control.dataset.product);
      state.view = "product";
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (action === "add-cart") {
      if (!state.user) {
        showToast("Please sign in to add items to your cart.", 'warning');
        await refresh("account");
        return;
      }
      const btn = control;
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span style="opacity:0.7">Adding...</span>';
      btn.disabled = true;
      
      await api("/api/cart/add", {
        method: "POST",
        body: { productId: Number(control.dataset.product), quantity: 1 },
      });
      await loadMe();
      showToast("Item added to your cart.", 'success');
      
      btn.innerHTML = originalText;
      btn.disabled = false;
      renderHeader(); // Just update header for cart count
      const headerHtml = renderHeader();
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = headerHtml;
      document.querySelector('.topbar').replaceWith(tempDiv.firstElementChild);
      setupSearchAutocomplete();
    }
    if (action === "remove-cart") {
      await api("/api/cart/remove", { method: "POST", body: { itemId: control.dataset.item } });
      await refresh("cart");
      showToast("Item removed from cart.");
    }
    if (action === "clear-cart") {
      await api("/api/cart/clear", { method: "POST" });
      await refresh("cart");
      showToast("Cart cleared.");
    }
    if (action === "validate-coupon") {
      const codeInput = document.getElementById('coupon-input');
      const code = codeInput ? codeInput.value : '';
      const msgDiv = document.getElementById('coupon-msg');
      const discountInput = document.getElementById('discount-percent-input');
      if (!code) return;
      
      try {
        const data = await api("/api/coupon/validate", { method: "POST", body: { code } });
        if (data.valid) {
          msgDiv.innerHTML = `<span style="color:var(--ok)">✓ Coupon applied: ${data.discount}% off</span>`;
          discountInput.value = data.discount;
          // Note: In real app, we'd update UI subtotal here. 
          // Leaving it simple to allow tampering with the hidden input for the vuln.
        }
      } catch(e) {
        msgDiv.innerHTML = `<span style="color:var(--danger)">! ${e.message}</span>`;
        discountInput.value = "0";
      }
    }
    if (action === "track-order") {
      const orderId = control.dataset.order;
      const data = await api(`/api/orders/${orderId}`);
      const o = data.order;
      const modal = document.getElementById('tracking-modal');
      const content = document.getElementById('tracking-content');
      
      const steps = ['processing', 'packed', 'shipped', 'delivered'];
      const currentStepIdx = steps.indexOf(o.status);
      
      let timelineHtml = '<div class="timeline">';
      steps.forEach((step, idx) => {
        const isDone = idx < currentStepIdx;
        const isActive = idx === currentStepIdx;
        const stateClass = isDone ? 'done' : (isActive ? 'active' : '');
        
        timelineHtml += `
          <div class="timeline-step">
            <div class="timeline-dot ${stateClass}"></div>
            <div>
              <strong style="color:var(--ink-strong);text-transform:capitalize">${step}</strong>
              ${isActive ? `<div class="muted" style="font-size:12px;margin-top:4px">Current Status</div>` : ''}
              ${step === 'shipped' && o.trackingNumber ? `<div style="font-size:12px;margin-top:4px;color:var(--brand)">Tracking: ${o.trackingNumber}</div>` : ''}
            </div>
          </div>
        `;
      });
      timelineHtml += '</div>';

      content.innerHTML = `
        <button style="position:absolute;top:16px;right:16px;background:none;border:none;color:var(--muted);font-size:20px" onclick="document.getElementById('tracking-modal').style.display='none'">×</button>
        <h3 style="font-size:20px;margin-bottom:8px">Track Order #${o.id}</h3>
        <p class="muted" style="margin-bottom:24px">Placed on ${dateTime(o.createdAt)}</p>
        ${timelineHtml}
        <div style="margin-top:24px;padding:16px;background:var(--bg-raised);border-radius:var(--radius);border:1px solid var(--line)">
          <strong style="display:block;margin-bottom:8px;font-size:14px">Delivery Address</strong>
          <div class="muted" style="font-size:14px;white-space:pre-wrap">${o.address}</div>
        </div>
      `;
      modal.style.display = 'grid';
    }
    if (action === "logout") {
      await api("/api/logout", { method: "POST" });
      state.user = null;
      state.cartCount = 0;
      showToast("You have been signed out.");
      await refresh("shop");
    }
    if (action === "admin-refresh") {
      await refresh("admin");
      showToast("Stats refreshed", "success");
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
});

function connectEvents() {
  const events = new EventSource("/events");
  events.addEventListener("order-created", (event) => {
    const order = JSON.parse(event.data);
    state.live.unshift({
      title: `Order #${order.id} Placed`,
      body: `${order.customerName} purchased gear totaling ${money(order.total)}. Status: ${order.status}`,
    });
    state.live = state.live.slice(0, 5);
    // Only re-render side panel if we're on a page that shows it
    if (['shop', 'product'].includes(state.view)) {
      render();
    }
  });
  events.addEventListener("lab-reset", () => {
    state.live.unshift({ title: "System Notification", body: "Database restored to factory defaults." });
    state.live = state.live.slice(0, 5);
    if (['shop', 'product'].includes(state.view)) render();
  });
}

// Deals countdown timer logic
setInterval(() => {
  const timer = document.getElementById('deals-timer');
  if(!timer) return;
  // Just a fake visual countdown that resets occasionally
  const now = new Date();
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const diff = end - now;
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  timer.innerText = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}, 1000);

async function init() {
  try {
    await loadMe();
    await loadProducts();
    connectEvents();
    render();
  } catch (error) {
    app.innerHTML = `<div class="shell"><main class="panel"><h1 style="color:var(--danger)">Startup Error</h1><p>${error.message}</p></main></div>`;
  }
}

init();
