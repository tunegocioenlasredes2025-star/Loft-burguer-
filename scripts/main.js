/* ============================================================
   LOFT HAMBURGUESERÍA — main.js
   ============================================================ */
'use strict';

/* ── LOADER ── */
(function () {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const hide = () => loader.classList.add('hidden');
  document.readyState === 'complete'
    ? setTimeout(hide, 400)
    : window.addEventListener('load', () => setTimeout(hide, 400));
})();


/* ── NAVBAR SCROLL ── */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const check = () => navbar.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', check, { passive: true });
  check();
})();


/* ── MOBILE MENU ── */
(function () {
  const toggle = document.getElementById('menuToggle');
  const menu   = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  const open  = () => { menu.classList.add('open');  toggle.classList.add('active');  toggle.setAttribute('aria-expanded','true');  document.body.style.overflow = 'hidden'; };
  const close = () => { menu.classList.remove('open'); toggle.classList.remove('active'); toggle.setAttribute('aria-expanded','false'); document.body.style.overflow = ''; };

  toggle.addEventListener('click', () => menu.classList.contains('open') ? close() : open());
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();


/* ── SCROLL REVEAL ── */
(function () {
  const els = document.querySelectorAll('.reveal-up');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
})();


/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const id = this.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  });
});


/* ── IMAGE FALLBACK ── */
document.querySelectorAll('.card__img img').forEach(img => {
  img.addEventListener('error', function () {
    this.style.display = 'none';
    const ph = this.nextElementSibling;
    if (ph) ph.style.display = 'flex';
  });
  img.addEventListener('load', function () {
    if (this.naturalWidth > 0) {
      const ph = this.nextElementSibling;
      if (ph) ph.style.display = 'none';
    }
  });
});
document.querySelectorAll('.gal-item img').forEach(img => {
  img.addEventListener('error', function () { this.style.display = 'none'; });
});


/* ======================================================
   CARRITO
   ====================================================== */

let cart = JSON.parse(localStorage.getItem('loft_cart') || '[]');

const cartDrawer  = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartBody    = document.getElementById('cartBody');
const cartFoot    = document.getElementById('cartFoot');
const cartBadge   = document.getElementById('cartBadge');
const cartToggle  = document.getElementById('cartToggle');
const cartClose   = document.getElementById('cartClose');

/* Abrir / cerrar */
function openCart() {
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden','false');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden','true');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartToggle && cartToggle.addEventListener('click', openCart);
cartClose  && cartClose.addEventListener('click', closeCart);
cartOverlay && cartOverlay.addEventListener('click', closeCart);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

/* Persistir */
function saveCart() {
  localStorage.setItem('loft_cart', JSON.stringify(cart));
}

/* Agregar item */
function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, price: price ? parseInt(price, 10) : null, qty: 1 });
  }
  saveCart();
  renderCart();
  updateBadge(true);
  shakeCartIcon();
}

/* Quitar item */
function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
  updateBadge(false);
}

/* Cambiar cantidad */
function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  saveCart();
  renderCart();
  updateBadge(false);
}

/* Vaciar */
function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  updateBadge(false);
}

/* Badge */
function updateBadge(animate) {
  if (!cartBadge) return;
  const total = cart.reduce((s, i) => s + i.qty, 0);
  cartBadge.textContent = total;
  if (total > 0) {
    cartBadge.classList.add('visible');
    if (animate) cartBadge.classList.add('pop');
    cartBadge.setAttribute('aria-label', total + ' productos');
  } else {
    cartBadge.classList.remove('visible');
  }
}
cartBadge && cartBadge.addEventListener('animationend', () => cartBadge.classList.remove('pop'));

/* Shake icon */
function shakeCartIcon() {
  if (!cartToggle) return;
  cartToggle.classList.remove('shake');
  requestAnimationFrame(() => requestAnimationFrame(() => cartToggle.classList.add('shake')));
}
cartToggle && cartToggle.addEventListener('animationend', () => cartToggle.classList.remove('shake'));

/* Formatear precio */
function fmt(n) {
  return '$' + n.toLocaleString('es-AR');
}

/* Construir mensaje WhatsApp */
function buildWaMessage() {
  const lines = cart.map(item => {
    const subtotal = item.price ? item.qty * item.price : null;
    const priceStr = subtotal ? fmt(subtotal) : 'precio a consultar';
    return `• ${item.qty}x ${item.name} — ${priceStr}`;
  });

  const numericTotal = cart.reduce((s, i) => s + (i.price ? i.qty * i.price : 0), 0);
  const hasConsult   = cart.some(i => !i.price);
  let totalLine      = '';

  if (numericTotal > 0 && !hasConsult) {
    totalLine = `\n\nTotal: ${fmt(numericTotal)}`;
  } else if (numericTotal > 0 && hasConsult) {
    totalLine = `\n\nSubtotal (sin consultar): ${fmt(numericTotal)}`;
  }

  const msg = `Hola LOFT 👋 quiero hacer el siguiente pedido:\n\n${lines.join('\n')}${totalLine}\n\n¡Gracias!`;
  return encodeURIComponent(msg);
}

/* Renderizar drawer */
function renderCart() {
  if (!cartBody || !cartFoot) return;
  cartBody.innerHTML = '';
  cartFoot.innerHTML = '';

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" width="56" height="56">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <p>Tu carrito está vacío</p>
        <span>Agregá una burger del menú</span>
      </div>`;

    cartFoot.innerHTML = `
      <button class="btn btn--wa cart-send-btn" disabled>
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        Enviar pedido por WhatsApp
      </button>`;
    return;
  }

  /* Items */
  cart.forEach(item => {
    const subtotal    = item.price ? fmt(item.qty * item.price) : null;
    const priceHtml   = subtotal
      ? `<span class="cart-item__price">${subtotal}</span>`
      : `<span class="cart-item__price cart-item__price--consult">Consultá</span>`;

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <span class="cart-item__name">${item.name}</span>
      <button class="cart-item__remove" data-id="${item.id}" aria-label="Quitar ${item.name}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
        </svg>
      </button>
      <div class="cart-item__controls">
        <button class="qty-btn" data-id="${item.id}" data-delta="-1" aria-label="Menos">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" data-id="${item.id}" data-delta="1" aria-label="Más">+</button>
      </div>
      ${priceHtml}
    `;
    cartBody.appendChild(el);
  });

  /* Footer */
  const total    = cart.reduce((s, i) => s + (i.price ? i.qty * i.price : 0), 0);
  const hasConsu = cart.some(i => !i.price);
  const totalLabel = hasConsu
    ? `<span class="cart-total__amount cart-total__amount--partial">${total > 0 ? fmt(total) + ' +' : 'A consultar'}</span>`
    : `<span class="cart-total__amount">${fmt(total)}</span>`;
  const note = hasConsu ? `<p class="cart-note">* La Pampa se consulta en el chat</p>` : '';

  cartFoot.innerHTML = `
    <div class="cart-total">
      <span class="cart-total__label">Total estimado</span>
      ${totalLabel}
    </div>
    ${note}
    <a href="https://wa.me/5491138935698?text=${buildWaMessage()}"
       class="btn btn--wa cart-send-btn" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
      Enviar pedido por WhatsApp
    </a>
    <button class="cart-clear-btn">Vaciar carrito</button>
  `;

  /* Events en footer */
  cartFoot.querySelector('.cart-clear-btn').addEventListener('click', clearCart);
}

/* Eventos delegados en el body del drawer */
cartBody && cartBody.addEventListener('click', e => {
  const removeBtn = e.target.closest('.cart-item__remove');
  const qtyBtn    = e.target.closest('.qty-btn');
  if (removeBtn) removeFromCart(removeBtn.dataset.id);
  if (qtyBtn)    updateQty(qtyBtn.dataset.id, parseInt(qtyBtn.dataset.delta, 10));
});

/* Botones "Agregar" de las tarjetas */
document.querySelectorAll('.js-add-cart').forEach(btn => {
  btn.addEventListener('click', function () {
    const card  = this.closest('[data-id]');
    if (!card) return;
    const id    = card.dataset.id;
    const name  = card.dataset.name;
    const price = card.dataset.price;

    addToCart(id, name, price);

    /* Feedback visual en el botón */
    const origHtml = this.innerHTML;
    this.classList.add('added');
    this.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="15" height="15">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      ¡Agregado!
    `;
    this.disabled = true;
    setTimeout(() => {
      this.innerHTML = origHtml;
      this.classList.remove('added');
      this.disabled = false;
    }, 1600);
  });
});

/* Inicializar carrito desde localStorage */
updateBadge(false);
renderCart();

/* WA Float hide near footer */
(function () {
  const btn    = document.querySelector('.wa-float');
  const footer = document.querySelector('.footer');
  if (!btn || !footer) return;
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      btn.style.opacity       = e.isIntersecting ? '0' : '1';
      btn.style.pointerEvents = e.isIntersecting ? 'none' : '';
    });
  }, { threshold: 0.3 }).observe(footer);
})();
