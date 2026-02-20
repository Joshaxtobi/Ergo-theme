/**
 * Ergo Homes Theme - Main JavaScript
 */

(function() {
  'use strict';

  // Theme namespace
  window.ErgoHomes = window.ErgoHomes || {};

  /**
   * Hero Slider
   */
  ErgoHomes.HeroSlider = class {
    constructor(container) {
      this.container = container;
      this.slides = container.querySelectorAll('.hero-slide');
      this.dots = container.querySelectorAll('.hero-slider-dot');
      this.prevBtn = container.querySelector('.hero-slider-prev');
      this.nextBtn = container.querySelector('.hero-slider-next');
      this.slidesContainer = container.querySelector('.hero-slides');
      this.currentSlide = 0;
      this.totalSlides = this.slides.length;
      this.autoplayInterval = null;
      this.autoplaySpeed = parseInt(container.dataset.autoplaySpeed) || 5000;
      this.autoplay = container.dataset.autoplay === 'true';

      if (this.totalSlides > 1) {
        this.init();
      }
    }

    init() {
      this.bindEvents();
      if (this.autoplay) {
        this.startAutoplay();
      }
    }

    bindEvents() {
      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => this.prev());
      }
      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => this.next());
      }

      this.dots.forEach((dot, index) => {
        dot.addEventListener('click', () => this.goTo(index));
      });

      // Pause autoplay on hover
      this.container.addEventListener('mouseenter', () => this.stopAutoplay());
      this.container.addEventListener('mouseleave', () => {
        if (this.autoplay) this.startAutoplay();
      });

      // Touch support
      let touchStartX = 0;
      let touchEndX = 0;

      this.container.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      this.container.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 50) {
          this.next();
        } else if (touchEndX - touchStartX > 50) {
          this.prev();
        }
      }, { passive: true });
    }

    goTo(index) {
      this.currentSlide = index;
      this.updateSlider();
    }

    prev() {
      this.currentSlide = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
      this.updateSlider();
    }

    next() {
      this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
      this.updateSlider();
    }

    updateSlider() {
      if (this.slidesContainer) {
        this.slidesContainer.style.transform = `translateX(-${this.currentSlide * 100}%)`;
      }

      this.dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === this.currentSlide);
      });
    }

    startAutoplay() {
      this.stopAutoplay();
      this.autoplayInterval = setInterval(() => this.next(), this.autoplaySpeed);
    }

    stopAutoplay() {
      if (this.autoplayInterval) {
        clearInterval(this.autoplayInterval);
      }
    }
  };

  /**
   * Mobile Menu
   */
  ErgoHomes.MobileMenu = class {
    constructor() {
      this.toggle = document.querySelector('.mobile-menu-toggle');
      this.nav = document.querySelector('.header-nav');
      this.overlay = document.querySelector('.menu-overlay');

      if (this.toggle && this.nav) {
        this.init();
      }
    }

    init() {
      this.toggle.addEventListener('click', () => this.toggleMenu());
      if (this.overlay) {
        this.overlay.addEventListener('click', () => this.closeMenu());
      }

      // Close on escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.nav.classList.contains('is-open')) {
          this.closeMenu();
        }
      });
    }

    toggleMenu() {
      this.nav.classList.toggle('is-open');
      document.body.classList.toggle('menu-open');
      this.toggle.setAttribute('aria-expanded', this.nav.classList.contains('is-open'));
    }

    closeMenu() {
      this.nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      this.toggle.setAttribute('aria-expanded', 'false');
    }
  };

  /**
   * Cart Drawer
   */
  ErgoHomes.CartDrawer = class {
    constructor() {
      this.drawer = document.querySelector('.cart-drawer');
      this.overlay = document.querySelector('.cart-overlay');
      this.openBtns = document.querySelectorAll('[data-cart-open]');
      this.closeBtns = document.querySelectorAll('[data-cart-close]');

      if (this.drawer) {
        this.init();
      }
    }

    init() {
      this.openBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.open();
        });
      });

      this.closeBtns.forEach(btn => {
        btn.addEventListener('click', () => this.close());
      });

      if (this.overlay) {
        this.overlay.addEventListener('click', () => this.close());
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.drawer.classList.contains('is-open')) {
          this.close();
        }
      });
    }

    open() {
      this.drawer.classList.add('is-open');
      if (this.overlay) this.overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    close() {
      this.drawer.classList.remove('is-open');
      if (this.overlay) this.overlay.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    async updateCart() {
      try {
        const response = await fetch(window.routes.cart_url + '.js');
        const cart = await response.json();
        this.updateCartCount(cart.item_count);
        return cart;
      } catch (error) {
        console.error('Error updating cart:', error);
      }
    }

    updateCartCount(count) {
      const countElements = document.querySelectorAll('.cart-count');
      countElements.forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
      });
    }
  };

  /**
   * Add to Cart
   */
  ErgoHomes.AddToCart = class {
    constructor() {
      this.forms = document.querySelectorAll('form.product-form, form[action*="/cart/add"]');
      this.init();
    }

    init() {
      this.forms.forEach(form => {
        form.addEventListener('submit', (e) => this.handleSubmit(e, form));
      });
    }

    async handleSubmit(e, form) {
      e.preventDefault();

      const button = form.querySelector('[type="submit"]');
      const originalText = button.textContent;
      button.disabled = true;
      button.classList.add('loading');
      button.textContent = '';

      try {
        const formData = new FormData(form);
        const response = await fetch(window.routes.cart_add_url, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: formData
        });

        const data = await response.json();

        if (response.ok) {
          // Update cart count
          if (window.ErgoHomes.cartDrawer) {
            window.ErgoHomes.cartDrawer.updateCart();
            window.ErgoHomes.cartDrawer.open();
          }
        } else {
          throw new Error(data.description || window.cartStrings.error);
        }
      } catch (error) {
        console.error('Add to cart error:', error);
        alert(error.message);
      } finally {
        button.disabled = false;
        button.classList.remove('loading');
        button.textContent = originalText;
      }
    }
  };

  /**
   * Product Options
   */
  ErgoHomes.ProductOptions = class {
    constructor(container) {
      this.container = container;
      this.options = container.querySelectorAll('.option-value');
      this.variantInput = container.querySelector('input[name="id"]');
      this.variants = JSON.parse(container.dataset.variants || '[]');

      if (this.options.length) {
        this.init();
      }
    }

    init() {
      this.options.forEach(option => {
        option.addEventListener('click', () => this.selectOption(option));
      });
    }

    selectOption(option) {
      const optionGroup = option.closest('.option-values');
      optionGroup.querySelectorAll('.option-value').forEach(opt => {
        opt.classList.remove('selected');
      });
      option.classList.add('selected');

      this.updateVariant();
    }

    updateVariant() {
      const selectedOptions = [];
      this.container.querySelectorAll('.option-value.selected').forEach(option => {
        selectedOptions.push(option.dataset.value);
      });

      const variant = this.variants.find(v => {
        return JSON.stringify(v.options) === JSON.stringify(selectedOptions);
      });

      if (variant && this.variantInput) {
        this.variantInput.value = variant.id;
        this.updatePrice(variant);
      }
    }

    updatePrice(variant) {
      const priceElement = this.container.querySelector('.product-price .price');
      const compareElement = this.container.querySelector('.product-price .compare-price');

      if (priceElement) {
        priceElement.textContent = this.formatMoney(variant.price);
      }

      if (compareElement && variant.compare_at_price) {
        compareElement.textContent = this.formatMoney(variant.compare_at_price);
        compareElement.style.display = 'inline';
      } else if (compareElement) {
        compareElement.style.display = 'none';
      }
    }

    formatMoney(cents) {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN'
      }).format(cents / 100);
    }
  };

  /**
   * Quantity Selector
   */
  ErgoHomes.QuantitySelector = class {
    constructor(container) {
      this.container = container;
      this.input = container.querySelector('.quantity-input');
      this.minusBtn = container.querySelector('.quantity-minus');
      this.plusBtn = container.querySelector('.quantity-plus');
      this.min = parseInt(this.input?.min) || 1;
      this.max = parseInt(this.input?.max) || 999;

      if (this.input) {
        this.init();
      }
    }

    init() {
      this.minusBtn?.addEventListener('click', () => this.decrease());
      this.plusBtn?.addEventListener('click', () => this.increase());
      this.input.addEventListener('change', () => this.validate());
    }

    decrease() {
      const value = parseInt(this.input.value) || this.min;
      if (value > this.min) {
        this.input.value = value - 1;
        this.input.dispatchEvent(new Event('change'));
      }
    }

    increase() {
      const value = parseInt(this.input.value) || this.min;
      if (value < this.max) {
        this.input.value = value + 1;
        this.input.dispatchEvent(new Event('change'));
      }
    }

    validate() {
      let value = parseInt(this.input.value) || this.min;
      value = Math.max(this.min, Math.min(this.max, value));
      this.input.value = value;
    }
  };

  /**
   * Testimonials Slider
   */
  ErgoHomes.TestimonialsSlider = class {
    constructor(container) {
      this.container = container;
      this.track = container.querySelector('.testimonials-track');
      this.cards = container.querySelectorAll('.testimonial-card');
      this.currentIndex = 0;

      if (this.track && this.cards.length > 3) {
        this.init();
      }
    }

    init() {
      // Auto-scroll testimonials
      setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % (this.cards.length - 2);
        this.updatePosition();
      }, 4000);
    }

    updatePosition() {
      const cardWidth = this.cards[0].offsetWidth + 24; // gap
      this.track.style.transform = `translateX(-${this.currentIndex * cardWidth}px)`;
    }
  };

  /**
   * Initialize all components
   */
  document.addEventListener('DOMContentLoaded', () => {
    // Hero Sliders
    document.querySelectorAll('.hero-slider').forEach(slider => {
      new ErgoHomes.HeroSlider(slider);
    });

    // Mobile Menu
    window.ErgoHomes.mobileMenu = new ErgoHomes.MobileMenu();

    // Cart Drawer
    window.ErgoHomes.cartDrawer = new ErgoHomes.CartDrawer();

    // Add to Cart
    window.ErgoHomes.addToCart = new ErgoHomes.AddToCart();

    // Product Options
    document.querySelectorAll('.product-form').forEach(form => {
      new ErgoHomes.ProductOptions(form);
    });

    // Quantity Selectors
    document.querySelectorAll('.quantity-selector').forEach(selector => {
      new ErgoHomes.QuantitySelector(selector);
    });

    // Testimonials
    document.querySelectorAll('.testimonials-slider').forEach(slider => {
      new ErgoHomes.TestimonialsSlider(slider);
    });

    // Lazy load images
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.classList.add('loaded');
              observer.unobserve(img);
            }
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  });

})();
