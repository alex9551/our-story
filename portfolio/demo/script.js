const products = {
  lavender: { name: 'Lavender Slowdown', ingredients: 'Olive oil · lavender', price: 12, thumb: '✿', className: 'lavender' },
  oat: { name: 'Oat Milk Comfort', ingredients: 'Colloidal oats · local honey', price: 13, thumb: '✳', className: 'oat' },
  citrus: { name: 'Citrus Morning', ingredients: 'Sweet orange · peppermint', price: 11, thumb: '☼', className: 'citrus' },
};
const digits = new Intl.NumberFormat('en-US');
const money = (amount) => `$${amount.toFixed(2)}`;
const cart = new Map();
const cartCount = document.querySelector('#cart-count');
const drawerCount = document.querySelector('#drawer-count');
const cartItems = document.querySelector('#cart-items');
const cartEmpty = document.querySelector('#cart-empty');
const cartBottom = document.querySelector('#cart-bottom');
const toast = document.querySelector('#toast');
let toastTimer;

function saveCart() { localStorage.setItem('rooted-cart-v1', JSON.stringify([...cart.entries()])); }
function restoreCart() {
  try {
    const entries = JSON.parse(localStorage.getItem('rooted-cart-v1') || '[]');
    entries.forEach(([id, quantity]) => { if (products[id] && Number.isInteger(quantity) && quantity > 0) cart.set(id, quantity); });
  } catch { localStorage.removeItem('rooted-cart-v1'); }
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
function renderCart() {
  const totalCount = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const totalPrice = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  cartCount.textContent = digits.format(totalCount);
  drawerCount.textContent = `(${digits.format(totalCount)})`;
  document.querySelector('#cart-subtotal').textContent = money(totalPrice);
  cartEmpty.classList.toggle('visible', totalCount === 0);
  cartBottom.classList.toggle('hidden', totalCount === 0);
  cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
    const product = products[id];
    return `<div class="cart-row" data-id="${id}">
      <div class="cart-thumb ${product.className}" aria-hidden="true">${product.thumb}</div>
      <div class="cart-row-info"><b>${product.name}</b><small>${product.ingredients}</small>
        <div class="quantity-control"><button type="button" data-action="decrease" aria-label="Decrease quantity">−</button><span>${digits.format(quantity)}</span><button type="button" data-action="increase" aria-label="Increase quantity">+</button></div>
      </div><div class="cart-row-price"><strong>${money(product.price * quantity)}</strong><button class="remove-item" type="button" data-action="remove">Remove</button></div>
    </div>`;
  }).join('');
  saveCart();
}
function addProduct(id) {
  if (!products[id]) return;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  showToast(`${products[id].name} added to your bag`);
}
function openCart() {
  document.body.classList.add('drawer-open');
  document.querySelector('#cart-drawer').setAttribute('aria-hidden', 'false');
  document.querySelector('#close-cart').focus();
}
function closeCart() {
  document.body.classList.remove('drawer-open');
  document.querySelector('#cart-drawer').setAttribute('aria-hidden', 'true');
  document.querySelector('#open-cart').focus();
}

document.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', () => addProduct(button.dataset.add)));
document.querySelector('#open-cart').addEventListener('click', openCart);
document.querySelector('#close-cart').addEventListener('click', closeCart);
document.querySelector('#drawer-backdrop').addEventListener('click', closeCart);
document.querySelector('#continue-shopping').addEventListener('click', closeCart);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && document.body.classList.contains('drawer-open')) closeCart(); });

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = button.closest('[data-id]')?.dataset.id;
  if (!cart.has(id)) return;
  const action = button.dataset.action;
  const next = cart.get(id) + (action === 'increase' ? 1 : action === 'decrease' ? -1 : 0);
  if (action === 'remove' || next <= 0) cart.delete(id); else cart.set(id, next);
  renderCart();
});

document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach((filter) => filter.classList.toggle('active', filter === button));
  document.querySelectorAll('.product-card').forEach((card) => card.classList.toggle('hidden', button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter));
}));

document.querySelector('#checkout').addEventListener('click', () => {
  if (!cart.size) return;
  const lines = [...cart.entries()].map(([id, quantity]) => `• ${products[id].name} — ${digits.format(quantity)} × ${money(products[id].price)} = ${money(products[id].price * quantity)}`);
  const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  const message = `Hello Rooted, I would like to place this order:\n\n${lines.join('\n')}\n\nSubtotal: ${money(total)}\nPlease let me know the shipping cost and payment options.`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

document.querySelector('#newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.querySelector('#newsletter-email');
  const message = document.querySelector('#newsletter-message');
  if (!email.reportValidity()) return;
  message.textContent = 'Thanks! Email signup is a demo until a mailing service is connected.';
  message.classList.add('newsletter-note');
});

const revealItems = document.querySelectorAll('.benefits, .section-heading, .product-card, .story, .quote-section, .newsletter');
revealItems.forEach((item) => item.classList.add('reveal'));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else revealItems.forEach((item) => item.classList.add('visible'));

restoreCart();
renderCart();

