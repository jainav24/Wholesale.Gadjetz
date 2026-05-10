/* ============================================
   WHOLESALE GADJETZ — script.js
   ============================================ */

/* ---- PRODUCT DATA ---- */
const products = [
  { id:1, title:'ProFit Ultra Smartwatch', category:'Smart Watches', emoji:'⌚', price:3499, original:7999, discount:56, rating:4.8, reviews:1240, badge:'Sale', isNew:false },
  { id:2, title:'SoundBeat ANC Earbuds', category:'Earbuds', emoji:'🎧', price:1799, original:3999, discount:55, rating:4.7, reviews:980, badge:'Hot', isNew:false },
  { id:3, title:'OptiCam 4K Action Pro', category:'Cameras', emoji:'📷', price:8999, original:17999, discount:50, rating:4.9, reviews:560, badge:'Sale', isNew:false },
  { id:4, title:'GamePad X Elite', category:'Gaming', emoji:'🎮', price:2299, original:4999, discount:54, rating:4.6, reviews:2100, badge:'', isNew:true },
  { id:5, title:'AeroDrone MiniX', category:'Drones', emoji:'🚁', price:11999, original:24999, discount:52, rating:4.8, reviews:340, badge:'Sale', isNew:false },
  { id:6, title:'SmartHome Hub Pro', category:'Home Appliances', emoji:'🏠', price:2999, original:5999, discount:50, rating:4.5, reviews:780, badge:'', isNew:true },
  { id:7, title:'NeonBand Fitness Watch', category:'Smart Watches', emoji:'⌚', price:1599, original:3499, discount:54, rating:4.4, reviews:1560, badge:'Hot', isNew:false },
  { id:8, title:'BassMax Headphones', category:'Headphones', emoji:'🎵', price:4299, original:8999, discount:52, rating:4.9, reviews:720, badge:'', isNew:true },
  { id:9, title:'MiniCam 360 Pro', category:'Cameras', emoji:'📸', price:5499, original:10999, discount:50, rating:4.7, reviews:420, badge:'Sale', isNew:false },
  { id:10, title:'RGB Mechanical Keyboard', category:'Gaming', emoji:'⌨️', price:2799, original:5999, discount:53, rating:4.8, reviews:1890, badge:'Hot', isNew:false },
  { id:11, title:'SmartBot Vacuum X3', category:'Home Appliances', emoji:'🤖', price:7999, original:15999, discount:50, rating:4.6, reviews:650, badge:'', isNew:true },
  { id:12, title:'ProBuds Wireless TWS', category:'Earbuds', emoji:'🎶', price:999, original:2499, discount:60, rating:4.3, reviews:3200, badge:'Sale', isNew:false },
];

let visibleCount = 8;
let cart = JSON.parse(localStorage.getItem('wg_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('wg_wishlist') || '[]');

/* ---- RENDER STARS ---- */
function renderStars(r) {
  let s = '';
  const full = Math.floor(r), half = r % 1 >= 0.5;
  for (let i = 0; i < full; i++) s += '<i class="fas fa-star"></i>';
  if (half) s += '<i class="fas fa-star-half-alt"></i>';
  for (let i = full + (half ? 1 : 0); i < 5; i++) s += '<i class="far fa-star"></i>';
  return s;
}

/* ---- RENDER PRODUCTS ---- */
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const slice = products.slice(0, visibleCount);
  slice.forEach((p, i) => {
    const inWish = wishlist.includes(p.id);
    const delay = (i % 4) * 0.1;
    const badgeHTML = p.badge ? `<span class="product-badge${p.isNew ? ' new' : ''}">${p.isNew ? '✨ New' : p.badge}</span>` : (p.isNew ? `<span class="product-badge new">✨ New</span>` : '');
    grid.innerHTML += `
      <div class="product-card fade-in" style="transition-delay:${delay}s" data-id="${p.id}">
        <div class="product-img-wrap">
          ${badgeHTML}
          <div class="product-emoji">${p.emoji}</div>
          <button class="wishlist-btn ${inWish ? 'active' : ''}" data-pid="${p.id}" aria-label="Wishlist">
            <i class="${inWish ? 'fas' : 'far'} fa-heart"></i>
          </button>
        </div>
        <div class="product-body">
          <span class="product-category">${p.category}</span>
          <h3 class="product-title">${p.title}</h3>
          <div class="product-rating">
            <div class="stars">${renderStars(p.rating)}</div>
            <span class="rating-count">(${p.reviews.toLocaleString()})</span>
          </div>
          <div class="product-price">
            <span class="new-price">₹${p.price.toLocaleString()}</span>
            <span class="old-price">₹${p.original.toLocaleString()}</span>
            <span class="discount">${p.discount}% OFF</span>
          </div>
          <button class="add-cart-btn" data-pid="${p.id}">
            <i class="fas fa-shopping-cart"></i> Add to Cart
          </button>
        </div>
      </div>`;
  });
  document.getElementById('loadMore').style.display = visibleCount >= products.length ? 'none' : 'inline-flex';
  observeFadeIns();
  attachProductEvents();
}

/* ---- PRODUCT EVENTS ---- */
function attachProductEvents() {
  document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const pid = parseInt(this.dataset.pid);
      addToCart(pid);
      ripple(this);
    });
  });
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const pid = parseInt(this.dataset.pid);
      toggleWishlist(pid, this);
    });
  });
}

/* ---- CART ---- */
function addToCart(pid) {
  const p = products.find(x => x.id === pid);
  if (!p) return;
  const existing = cart.find(x => x.id === pid);
  if (existing) existing.qty = (existing.qty || 1) + 1;
  else cart.push({ ...p, qty: 1 });
  saveCart();
  updateCartUI();
  openCart();
  showToast(`${p.title} added to cart! 🛒`);
}

function removeFromCart(pid) {
  cart = cart.filter(x => x.id !== pid);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('wg_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const totalQty = cart.reduce((a, c) => a + (c.qty || 1), 0);
  badge.textContent = totalQty;
  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="cart-empty">🛒 Your cart is empty.</p>';
    totalEl.textContent = '₹0';
    return;
  }
  let total = 0;
  itemsEl.innerHTML = cart.map(c => {
    total += c.price * (c.qty || 1);
    return `<div class="cart-item">
      <div class="cart-item-img">${c.emoji}</div>
      <div class="cart-item-info">
        <h4>${c.title}</h4>
        <div class="cart-item-price">₹${c.price.toLocaleString()} × ${c.qty || 1}</div>
        <button class="cart-item-remove" data-pid="${c.id}">✕ Remove</button>
      </div>
    </div>`;
  }).join('');
  totalEl.textContent = `₹${total.toLocaleString()}`;
  itemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.pid)));
  });
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
}
function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
}

/* ---- WISHLIST ---- */
function toggleWishlist(pid, btn) {
  if (wishlist.includes(pid)) {
    wishlist = wishlist.filter(x => x !== pid);
    btn.classList.remove('active');
    btn.innerHTML = '<i class="far fa-heart"></i>';
  } else {
    wishlist.push(pid);
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-heart"></i>';
    showToast('Added to wishlist! ❤️');
  }
  localStorage.setItem('wg_wishlist', JSON.stringify(wishlist));
}

/* ---- HERO SLIDER ---- */
let currentSlide = 0;
let sliderInterval;
const slides = document.querySelectorAll('.slide');
const dotsContainer = document.getElementById('sliderDots');

function initSlider() {
  if (!slides.length) return;
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Slide ${i + 1}`);
    d.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(d);
  });
  startSlider();
  document.getElementById('prevSlide').addEventListener('click', () => { goToSlide((currentSlide - 1 + slides.length) % slides.length); resetTimer(); });
  document.getElementById('nextSlide').addEventListener('click', () => { goToSlide((currentSlide + 1) % slides.length); resetTimer(); });
  const hero = document.querySelector('.hero');
  hero.addEventListener('mouseenter', () => clearInterval(sliderInterval));
  hero.addEventListener('mouseleave', startSlider);
  // Touch support
  let tx = 0;
  hero.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    const diff = tx - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goToSlide(diff > 0 ? (currentSlide + 1) % slides.length : (currentSlide - 1 + slides.length) % slides.length);
  });
}

function goToSlide(n) {
  slides[currentSlide].classList.remove('active');
  slides[currentSlide].classList.add('exit');
  setTimeout(() => slides[currentSlide < slides.length ? currentSlide : 0].classList.remove('exit'), 1200);
  currentSlide = n;
  slides[currentSlide].classList.add('active');
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

function startSlider() { sliderInterval = setInterval(() => goToSlide((currentSlide + 1) % slides.length), 5000); }
function resetTimer() { clearInterval(sliderInterval); startSlider(); }

/* ---- HERO PARTICLES ---- */
function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;
  const colors = ['#6366f1','#8b5cf6','#0ea5e9','#a78bfa','#38bdf8'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left:${Math.random() * 100}%;
      width:${Math.random() * 4 + 1}px;
      height:${Math.random() * 4 + 1}px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${Math.random() * 8 + 6}s;
      animation-delay:${Math.random() * 8}s;
    `;
    container.appendChild(p);
  }
}

/* ---- NAVBAR ---- */
function initNavbar() {
  const nav = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('backTop').classList.toggle('visible', window.scrollY > 400);
  });
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      navLinks.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

/* ---- ACTIVE NAV ON SCROLL ---- */
function initScrollSpy() {
  const sections = ['home','categories','products','deals','about','contact'];
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  });
}

/* ---- COUNTDOWN ---- */
function initCountdown() {
  const target = new Date();
  target.setHours(target.getHours() + 5, target.getMinutes() + 47, target.getSeconds() + 23);
  function tick() {
    const diff = target - new Date();
    if (diff <= 0) { clearInterval(ci); return; }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  }
  tick();
  const ci = setInterval(tick, 1000);
}

/* ---- TESTIMONIALS SLIDER ---- */
let testiIdx = 0;
function initTestimonials() {
  const track = document.getElementById('testimonialsTrack');
  const dotsEl = document.getElementById('testiDots');
  if (!track) return;
  const cards = track.querySelectorAll('.testi-card');
  const perView = window.innerWidth < 600 ? 1 : window.innerWidth < 900 ? 2 : 3;
  const total = Math.ceil(cards.length / perView);
  for (let i = 0; i < total; i++) {
    const d = document.createElement('button');
    d.className = 'testi-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Review page ${i + 1}`);
    d.addEventListener('click', () => goTesti(i));
    dotsEl.appendChild(d);
  }
  const autoT = setInterval(() => goTesti((testiIdx + 1) % total), 4000);
  function goTesti(n) {
    testiIdx = n;
    const cardW = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${n * perView * cardW}px)`;
    dotsEl.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === n));
  }
}

/* ---- NEWSLETTER ---- */
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  const msg = document.getElementById('newsletterMsg');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      msg.textContent = '⚠️ Please enter a valid email address.';
      msg.style.color = '#f87171';
      return;
    }
    msg.textContent = '🎉 Subscribed! Welcome to Wholesale Gadjetz.';
    msg.style.color = '#10b981';
    form.reset();
    setTimeout(() => msg.textContent = '', 4000);
  });
}

/* ---- SCROLL FADE-IN ---- */
function observeFadeIns() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-in:not(.visible)').forEach(el => io.observe(el));
}

/* ---- ADD FADE-IN CLASSES ---- */
function addFadeClasses() {
  const selectors = [
    '.section-header', '.cat-card', '.why-card',
    '.testi-card', '.deal-item', '.newsletter-inner'
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('fade-in');
      if (i < 5) el.classList.add(`fade-in-delay-${i + 1}`);
    });
  });
}

/* ---- RIPPLE EFFECT ---- */
function ripple(el) {
  const r = document.createElement('span');
  r.style.cssText = `position:absolute;border-radius:50%;background:rgba(255,255,255,0.35);width:10px;height:10px;transform:scale(0);animation:rippleAnim 0.6s linear;pointer-events:none;top:50%;left:50%;margin:-5px`;
  el.appendChild(r);
  setTimeout(() => r.remove(), 700);
  if (!document.getElementById('rippleStyle')) {
    const s = document.createElement('style');
    s.id = 'rippleStyle';
    s.textContent = '@keyframes rippleAnim{to{transform:scale(30);opacity:0}}';
    document.head.appendChild(s);
  }
}

/* ---- TOAST ---- */
let toastTimer;
function showToast(msg) {
  let t = document.getElementById('wg-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'wg-toast';
    t.style.cssText = `position:fixed;bottom:90px;left:50%;transform:translateX(-50%) translateY(20px);background:rgba(13,17,23,0.97);border:1px solid rgba(99,102,241,0.4);backdrop-filter:blur(20px);color:#fff;padding:14px 28px;border-radius:50px;font-size:0.88rem;font-weight:600;z-index:9999;opacity:0;transition:all 0.3s ease;white-space:nowrap;box-shadow:0 8px 30px rgba(0,0,0,0.4)`;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3000);
}

/* ---- BACK TO TOP ---- */
function initBackTop() {
  document.getElementById('backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---- LOAD MORE ---- */
function initLoadMore() {
  document.getElementById('loadMore').addEventListener('click', function () {
    visibleCount = Math.min(visibleCount + 4, products.length);
    renderProducts();
    ripple(this);
  });
}

/* ---- CART EVENTS ---- */
function initCartEvents() {
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);
}

/* ---- SEARCH ---- */
function initSearch() {
  const input = document.getElementById('searchInput');
  const btn = document.getElementById('searchBtn');
  if (!input) return;
  function doSearch() {
    const q = input.value.trim().toLowerCase();
    if (!q) return;
    const match = products.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    showToast(match.length ? `Found ${match.length} product(s) for "${q}"` : `No results for "${q}"`);
    if (match.length) document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  }
  btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
}

/* ---- PARALLAX ---- */
function initParallax() {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    document.querySelectorAll('.shape').forEach((s, i) => {
      s.style.transform = `translateY(${y * (i % 2 === 0 ? 0.05 : -0.05)}px)`;
    });
  });
}

/* ---- INIT ---- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollSpy();
  initSlider();
  initParticles();
  initCountdown();
  addFadeClasses();
  renderProducts();
  initTestimonials();
  initNewsletter();
  initBackTop();
  initLoadMore();
  initCartEvents();
  initSearch();
  initParallax();
  updateCartUI();
  observeFadeIns();

  // Unregister any old service workers that might be causing 404/TypeError in console
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(registrations) {
      for(let registration of registrations) {
        registration.unregister();
      }
    });
  }
});
