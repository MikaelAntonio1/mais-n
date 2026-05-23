/* ============================================
   MAISÔN — script.js
   Para trocar fotos: substitua os arquivos em /images
   ou edite os caminhos abaixo no array PRODUCTS.
   ============================================ */

const PRODUCTS = [
  { id: 1, name: 'Vestido Midi Seda', price: 1290, img: 'images/product-1.jpg', tag: 'Novo' },
  { id: 2, name: 'Casaco Lã Oversized', price: 2450, img: 'images/product-2.jpg', tag: '' },
  { id: 3, name: 'Blazer Alfaiataria', price: 1890, img: 'images/product-3.jpg', tag: 'Best' },
  { id: 4, name: 'Calça Wide Linho', price: 890, img: 'images/product-4.jpg', tag: '' },
  { id: 5, name: 'Camisa Cetim Marfim', price: 790, img: 'images/product-5.jpg', tag: '' },
  { id: 6, name: 'Saia Plissada Longa', price: 1190, img: 'images/product-6.jpg', tag: 'Novo' },
  { id: 7, name: 'Tricô Cashmere', price: 1690, img: 'images/product-7.jpg', tag: '' },
  { id: 8, name: 'Trench Coat Clássico', price: 3290, img: 'images/product-8.jpg', tag: '' },
];

const fmt = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* ---------- LOADER ---------- */
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('hidden'), 600);
});

/* ---------- NAVBAR ---------- */
const navbar = document.getElementById('navbar');
const updateNav = () => {
  const y = window.scrollY;
  navbar.classList.toggle('scrolled', y > 60);
  navbar.classList.toggle('dark', y < window.innerHeight - 100);
};
updateNav();
window.addEventListener('scroll', updateNav);

document.getElementById('menu-toggle').addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});

/* ---------- PARALLAX ---------- */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  document.querySelectorAll('.hero-bg, .promo-bg').forEach(el => {
    const rect = el.parentElement.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const speed = (y - el.parentElement.offsetTop) * 0.25;
      el.style.transform = `translateY(${speed}px)`;
    }
  });
});

/* ---------- REVEAL ON SCROLL ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.15 });

/* ---------- RENDER PRODUCTS ---------- */
const grid = document.getElementById('products-grid');
grid.innerHTML = PRODUCTS.map(p => `
  <div class="product reveal">
    <div class="product-img">
      ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
      <img src="${p.img}" alt="${p.name}" loading="lazy"/>
      <button class="product-add" data-id="${p.id}">Adicionar ao carrinho</button>
    </div>
    <div class="product-name">${p.name}</div>
    <div class="product-price">${fmt(p.price)}</div>
  </div>
`).join('');

document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.querySelectorAll('.category-card, .lookbook-grid img, .benefit, .section-head')
  .forEach(el => { el.classList.add('reveal'); io.observe(el); });

/* ---------- CART ---------- */
const cart = JSON.parse(localStorage.getItem('maison_cart') || '[]');

const saveCart = () => localStorage.setItem('maison_cart', JSON.stringify(cart));

const cartBtn = document.getElementById('cart-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartClose = document.getElementById('cart-close');
const cartItems = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');

const openCart = () => { cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); };
const closeCart = () => { cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); };

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="cart-empty">Sua sacola está vazia</div>`;
  } else {
    cartItems.innerHTML = cart.map(it => `
      <div class="cart-item">
        <img src="${it.img}" alt="${it.name}"/>
        <div class="cart-item-info">
          <h4>${it.name}</h4>
          <div class="price">${fmt(it.price)}</div>
          <div class="qty">
            <button data-act="dec" data-id="${it.id}">−</button>
            <span>${it.qty}</span>
            <button data-act="inc" data-id="${it.id}">+</button>
          </div>
          <button class="remove" data-act="rm" data-id="${it.id}">remover</button>
        </div>
        <div><strong>${fmt(it.price * it.qty)}</strong></div>
      </div>
    `).join('');
  }
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalVal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  cartCount.textContent = totalQty;
  cartTotal.textContent = fmt(totalVal);
  saveCart();
}

cartItems.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const id = +btn.dataset.id;
  const idx = cart.findIndex(i => i.id === id);
  if (idx < 0) return;
  if (btn.dataset.act === 'inc') cart[idx].qty++;
  if (btn.dataset.act === 'dec') cart[idx].qty > 1 ? cart[idx].qty-- : cart.splice(idx, 1);
  if (btn.dataset.act === 'rm') cart.splice(idx, 1);
  renderCart();
});

document.querySelectorAll('.product-add').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = +btn.dataset.id;
    const p = PRODUCTS.find(x => x.id === id);
    const ex = cart.find(x => x.id === id);
    if (ex) ex.qty++; else cart.push({ ...p, qty: 1 });
    renderCart();
    showToast(`${p.name} adicionado à sacola`);
    cartBtn.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }],
      { duration: 400 }
    );
  });
});

/* ---------- TOAST ---------- */
let toastTimer;
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

renderCart();