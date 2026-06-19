/* 
   ELEGANT FURNITURE - MAIN INTERACTIVE JS
   Handles navigation, scroll events, parallax, testimonials carousel, and search utility.
*/

// Products Master Data (For Search and Dynamic Filtering)
const PRODUCTS_DATA = [
  { id: 'p1', name: 'Minimalist Bouclé Sofa', price: 1299.00, category: 'Sofas', rating: 4.8, image: 'assets/category-sofa.png', originalPrice: 1599.00, featured: true },
  { id: 'p2', name: 'Walnut Lounge Armchair', price: 450.00, category: 'Chairs', rating: 4.9, image: 'assets/category-chair.png', featured: true },
  { id: 'p3', name: 'Scandinavian Oak Dining Table', price: 899.00, category: 'Dining Tables', rating: 4.7, image: 'assets/category-dining.png', featured: true },
  { id: 'p4', name: 'Modern Workspace Desk', price: 650.00, category: 'Office Furniture', rating: 4.6, image: 'assets/products/workspace-desk.png', featured: true },
  { id: 'p5', name: 'Classic Wingback Armchair', price: 380.00, category: 'Chairs', rating: 4.5, image: 'assets/products/wingback-chair.png', featured: false },
  { id: 'p6', name: 'Minimalist Bed Frame', price: 1100.00, category: 'Beds', rating: 4.8, image: 'assets/products/bed-frame.png', featured: false },
  { id: 'p7', name: 'Elegant Oak Wardrobe', price: 1450.00, category: 'Wardrobes', rating: 4.9, image: 'assets/products/oak-wardrobe.png', featured: false },
  { id: 'p8', name: 'Marble Topped Coffee Table', price: 520.00, category: 'Dining Tables', rating: 4.7, image: 'assets/products/coffee-table.png', featured: false }
];

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initParallax();
  initTestimonials();
  initSearch();
  initNewsletter();
  initContactForm();
  initDetailTabs();
  initProductDetailsPage();
});

// 1. Navbar shrink & background blur on scroll
function initNavbarScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// 2. Mobile Menu Toggle
function initMobileMenu() {
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        if (navLinks.classList.contains('open')) {
          icon.className = 'ri-close-line';
        } else {
          icon.className = 'ri-menu-line';
        }
      }
    });
    
    // Close nav links if link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'ri-menu-line';
      });
    });
  }
}

// 3. Parallax Hero Effect
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;
  
  window.addEventListener('scroll', () => {
    const depth = 0.4; // movement speed divider
    const scrollVal = window.scrollY;
    heroBg.style.transform = `translate3d(0, ${scrollVal * depth}px, 0)`;
  });
}

// 4. Testimonials Slider
function initTestimonials() {
  const slides = document.querySelectorAll('.testimonial-slide');
  const dotsContainer = document.querySelector('.slider-dots');
  if (slides.length === 0) return;
  
  let currentSlide = 0;
  let slideInterval;
  
  // Create dots
  slides.forEach((_, idx) => {
    const dot = document.createElement('div');
    dot.className = `slider-dot ${idx === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => {
      goToSlide(idx);
      resetSlideTimer();
    });
    dotsContainer.appendChild(dot);
  });
  
  const dots = document.querySelectorAll('.slider-dot');
  
  function goToSlide(idx) {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide = idx;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  }
  
  function nextSlide() {
    let next = (currentSlide + 1) % slides.length;
    goToSlide(next);
  }
  
  function startSlideTimer() {
    slideInterval = setInterval(nextSlide, 5000);
  }
  
  function resetSlideTimer() {
    clearInterval(slideInterval);
    startSlideTimer();
  }
  
  startSlideTimer();
}

// 5. Global Search Functionality
function initSearch() {
  const searchBtn = document.getElementById('search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('search-input-bar');
  const resultsContainer = document.querySelector('.search-results-preview');
  
  if (!searchOverlay) return;
  
  if (searchBtn) {
    searchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      searchOverlay.classList.add('open');
      setTimeout(() => searchInput.focus(), 300);
    });
  }
  
  if (searchClose) {
    searchClose.addEventListener('click', () => {
      searchOverlay.classList.remove('open');
      searchInput.value = '';
      resultsContainer.innerHTML = '';
    });
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (query.length < 2) {
        resultsContainer.innerHTML = '';
        return;
      }
      
      const filtered = PRODUCTS_DATA.filter(prod => 
        prod.name.toLowerCase().includes(query) || 
        prod.category.toLowerCase().includes(query)
      );
      
      if (filtered.length === 0) {
        resultsContainer.innerHTML = `<p style="color: rgba(255,255,255,0.4); text-align: center;">No matches found.</p>`;
      } else {
        resultsContainer.innerHTML = filtered.map(prod => `
          <a href="product-details.html?id=${prod.id}" class="search-result-item">
            <img src="${prod.image}" alt="${prod.name}" class="search-result-img">
            <div>
              <div style="font-weight: 500;">${prod.name}</div>
              <div style="font-size: 0.8rem; color: var(--gold-accent);">$${prod.price.toFixed(2)}</div>
            </div>
          </a>
        `).join('');
      }
    });
  }
}

// 6. Newsletter Subscription
function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('.newsletter-input');
    if (!input || !input.value.trim()) return;
    
    // Quick validation
    const email = input.value.trim();
    if (!validateEmail(email)) {
      alert('Please enter a valid email address.');
      return;
    }
    
    // Success feedback
    alert(`Thank you for subscribing! We've sent a subscription link to ${email}.`);
    input.value = '';
  });
}

// 7. Contact Form Handler
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    
    if (!name || !email || !message) {
      alert('Please fill out all required fields.');
      return;
    }
    
    if (!validateEmail(email)) {
      alert('Please enter a valid email address.');
      return;
    }
    
    alert(`Thank you, ${name}! Your inquiry has been sent. We will get back to you within 24 hours.`);
    form.reset();
  });
}

// 8. Tab Interactivity (Product Details)
function initDetailTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  if (tabBtns.length === 0) return;
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    });
  });
}

// 9. Render specific item on Product Detail Page from URL
function initProductDetailsPage() {
  const container = document.querySelector('.product-detail-grid');
  if (!container) return; // Not on details page
  
  // Parse URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'p1'; // fallback to first item
  
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  
  if (product) {
    // Render dynamic product details
    const mainImg = document.getElementById('detail-main-img');
    const categorySpan = document.getElementById('detail-category');
    const titleH1 = document.getElementById('detail-title');
    const priceDiv = document.getElementById('detail-price');
    const ratingStars = document.getElementById('detail-rating-stars');
    const ratingCount = document.getElementById('detail-rating-count');
    const triggerBtn = document.querySelector('.add-to-cart-trigger');
    
    if (mainImg) mainImg.src = product.image;
    if (categorySpan) categorySpan.textContent = product.category;
    if (titleH1) titleH1.textContent = product.name;
    if (priceDiv) priceDiv.textContent = `$${product.price.toFixed(2)}`;
    
    // Stars
    if (ratingStars) {
      let starsHTML = '';
      const fullStars = Math.floor(product.rating);
      for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
          starsHTML += '<i class="ri-star-fill"></i>';
        } else {
          starsHTML += '<i class="ri-star-line"></i>';
        }
      }
      ratingStars.innerHTML = starsHTML;
    }
    
    if (ratingCount) ratingCount.textContent = `(${product.rating} / 5.0 Rating)`;
    
    // Set trigger attributes
    if (triggerBtn) {
      triggerBtn.setAttribute('data-id', product.id);
      triggerBtn.setAttribute('data-name', product.name);
      triggerBtn.setAttribute('data-price', product.price);
      triggerBtn.setAttribute('data-image', product.image);
      triggerBtn.setAttribute('data-category', product.category);
    }
    
    // Main image interaction (zoom on hover)
    const zoomContainer = document.querySelector('.main-image-container');
    if (zoomContainer && mainImg) {
      zoomContainer.addEventListener('mousemove', (e) => {
        const rect = zoomContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        mainImg.style.transformOrigin = `${(x / rect.width) * 100}% ${(y / rect.height) * 100}%`;
        mainImg.style.transform = 'scale(1.5)';
      });
      
      zoomContainer.addEventListener('mouseleave', () => {
        mainImg.style.transform = 'scale(1)';
      });
    }
    
    // Quantity click controls
    const qtyVal = document.getElementById('detail-qty-val');
    const qtyMinus = document.querySelector('.detail-qty-minus');
    const qtyPlus = document.querySelector('.detail-qty-plus');
    
    if (qtyVal && qtyMinus && qtyPlus) {
      qtyMinus.addEventListener('click', () => {
        let current = parseInt(qtyVal.textContent) || 1;
        if (current > 1) {
          qtyVal.textContent = current - 1;
        }
      });
      qtyPlus.addEventListener('click', () => {
        let current = parseInt(qtyVal.textContent) || 1;
        qtyVal.textContent = current + 1;
      });
    }
    
    // Thumbnail strip clicks
    const thumbStrips = document.querySelector('.thumbnail-strip');
    if (thumbStrips && mainImg) {
      thumbStrips.innerHTML = `
        <img src="${product.image}" class="thumb-img active" alt="thumb">
        <img src="${product.image}" class="thumb-img" alt="thumb alternate 1" style="filter: brightness(0.9) hue-rotate(15deg);">
        <img src="${product.image}" class="thumb-img" alt="thumb alternate 2" style="filter: brightness(0.9) grayscale(0.25);">
      `;
      
      const thumbs = thumbStrips.querySelectorAll('.thumb-img');
      thumbs.forEach((thumb) => {
        thumb.addEventListener('click', () => {
          thumbs.forEach(t => t.classList.remove('active'));
          thumb.classList.add('active');
          mainImg.src = thumb.src;
          // preserve filters for simulation
          mainImg.style.filter = thumb.style.filter;
        });
      });
    }
    
    // Color swatches selection
    const swatches = document.querySelectorAll('.color-swatch');
    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        swatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
      });
    });
  }
}

// Utility Validation
function validateEmail(email) {
  const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
}
