/* 
   ELEGANT FURNITURE - CART SYSTEM
   Handles LocalStorage, drawer updates, and product additions.
*/

// Cart State
let cart = [];

// DOM Elements
const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
const cartDrawerClose = document.getElementById('cart-drawer-close');
const cartIcon = document.getElementById('cart-icon-btn');
const cartCountBadge = document.querySelector('.cart-count');
const cartItemsContainer = document.querySelector('.cart-drawer-items');
const cartSubtotalElement = document.getElementById('cart-subtotal');
const cartTotalElement = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

// Initialize Cart
document.addEventListener('DOMContentLoaded', () => {
  loadCartFromStorage();
  updateCartUI();
  setupEventListeners();
});

// Setup Event Listeners for Cart Actions
function setupEventListeners() {
  // Toggle Drawer
  if (cartIcon) {
    cartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  }
  
  if (cartDrawerClose) {
    cartDrawerClose.addEventListener('click', closeCartDrawer);
  }
  
  if (cartDrawerOverlay) {
    cartDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === cartDrawerOverlay) {
        closeCartDrawer();
      }
    });
  }
  
  // Add to Cart Event Delegations
  document.addEventListener('click', (e) => {
    // Add to Cart from triggers
    const trigger = e.target.closest('.add-to-cart-trigger') || e.target.closest('.quick-add-cart');
    if (trigger) {
      e.preventDefault();
      const id = trigger.getAttribute('data-id');
      const name = trigger.getAttribute('data-name');
      const price = parseFloat(trigger.getAttribute('data-price'));
      const image = trigger.getAttribute('data-image');
      const category = trigger.getAttribute('data-category') || 'Furniture';
      
      // Get quantity if we are on details page
      let qty = 1;
      const qtyInput = document.getElementById('detail-qty-val');
      if (qtyInput) {
        qty = parseInt(qtyInput.textContent) || 1;
      }
      
      // Get color choice if any
      let color = 'Default';
      const activeColor = document.querySelector('.color-swatch.active');
      if (activeColor) {
        color = activeColor.getAttribute('data-color-name') || 'Default';
      }
      
      addToCart({ id, name, price, image, category, qty, color });
    }
    
    // Quantity controls inside Cart Drawer
    if (e.target.closest('.qty-minus-cart')) {
      const id = e.target.closest('.qty-minus-cart').getAttribute('data-id');
      changeItemQty(id, -1);
    }
    
    if (e.target.closest('.qty-plus-cart')) {
      const id = e.target.closest('.qty-plus-cart').getAttribute('data-id');
      changeItemQty(id, 1);
    }
    
    // Remove item from Cart
    if (e.target.closest('.cart-item-remove')) {
      const id = e.target.closest('.cart-item-remove').getAttribute('data-id');
      removeFromCart(id);
    }
  });
  
  // Checkout action
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      showToast('Thank you! Redirecting to secure checkout...');
      setTimeout(() => {
        alert('This is a frontend demonstration. Your order total is ' + formatPrice(calculateTotal()) + '.');
        clearCart();
        closeCartDrawer();
      }, 1000);
    });
  }
}

// Open / Close Cart Drawer
function openCartDrawer() {
  if (cartDrawerOverlay) {
    cartDrawerOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevents background scroll
  }
}

function closeCartDrawer() {
  if (cartDrawerOverlay) {
    cartDrawerOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Add Item to Cart
function addToCart(product) {
  const existingProductIndex = cart.findIndex(item => item.id === product.id && item.color === product.color);
  
  if (existingProductIndex > -1) {
    cart[existingProductIndex].qty += product.qty;
  } else {
    cart.push(product);
  }
  
  saveCartToStorage();
  updateCartUI();
  openCartDrawer();
  showToast(`Added ${product.name} (${product.color}) to your cart!`);
}

// Change Quantity
function changeItemQty(id, delta) {
  const itemIndex = cart.findIndex(item => item.id === id);
  if (itemIndex > -1) {
    cart[itemIndex].qty += delta;
    if (cart[itemIndex].qty <= 0) {
      cart.splice(itemIndex, 1);
    }
    saveCartToStorage();
    updateCartUI();
  }
}

// Remove from Cart
function removeFromCart(id) {
  const itemIndex = cart.findIndex(item => item.id === id);
  if (itemIndex > -1) {
    const itemName = cart[itemIndex].name;
    cart.splice(itemIndex, 1);
    saveCartToStorage();
    updateCartUI();
    showToast(`Removed ${itemName} from your cart.`);
  }
}

// Clear Cart
function clearCart() {
  cart = [];
  saveCartToStorage();
  updateCartUI();
}

// Calculations
function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function calculateTotal() {
  return calculateSubtotal(); // Add shipping or tax as needed
}

// Update UI Elements
function updateCartUI() {
  // Count items
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  if (cartCountBadge) {
    cartCountBadge.textContent = itemCount;
    cartCountBadge.style.display = itemCount > 0 ? 'flex' : 'none';
  }
  
  // Render items
  if (cartItemsContainer) {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty-message">
          <i class="ri-shopping-bag-line" style="font-size: 3rem; margin-bottom: 15px; display: block; opacity: 0.3;"></i>
          <p>Your bag is currently empty.</p>
        </div>
      `;
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.name}</h4>
            <p style="font-size: 0.8rem; margin-bottom: 6px; color: var(--text-muted);">Color: ${item.color} | Cat: ${item.category}</p>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
              <div class="cart-item-qty-control">
                <button class="cart-qty-btn qty-minus-cart" data-id="${item.id}">-</button>
                <div class="cart-qty-val">${item.qty}</div>
                <button class="cart-qty-btn qty-plus-cart" data-id="${item.id}">+</button>
              </div>
              <span class="cart-item-remove" data-id="${item.id}">Remove</span>
            </div>
          </div>
        </div>
      `).join('');
    }
  }
  
  // Update totals
  const subtotal = calculateSubtotal();
  const total = calculateTotal();
  
  if (cartSubtotalElement) cartSubtotalElement.textContent = formatPrice(subtotal);
  if (cartTotalElement) cartTotalElement.textContent = formatPrice(total);
  
  if (checkoutBtn) {
    if (cart.length === 0) {
      checkoutBtn.setAttribute('disabled', 'true');
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.cursor = 'not-allowed';
    } else {
      checkoutBtn.removeAttribute('disabled');
      checkoutBtn.style.opacity = '1';
      checkoutBtn.style.cursor = 'pointer';
    }
  }
}

// LocalStorage helpers
function saveCartToStorage() {
  localStorage.setItem('elegant_furniture_cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
  const stored = localStorage.getItem('elegant_furniture_cart');
  if (stored) {
    try {
      cart = JSON.parse(stored);
    } catch (e) {
      cart = [];
    }
  }
}

// Price formatting helper
function formatPrice(num) {
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Toast notification trigger
function showToast(message) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="ri-checkbox-circle-fill" style="color: var(--gold-accent); font-size: 1.2rem;"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto remove toast
  setTimeout(() => {
    toast.style.animation = 'slideInToast 0.4s ease reverse forwards';
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}
