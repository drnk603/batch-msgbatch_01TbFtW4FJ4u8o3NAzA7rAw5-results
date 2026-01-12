(function() {
  'use strict';

  const AppState = {
    initialized: false,
    burgerOpen: false,
    forms: new Map()
  };

  const DOMCache = {
    header: null,
    burgerToggle: null,
    nav: null,
    navLinks: null,
    forms: null
  };

  function cacheDOMElements() {
    DOMCache.header = document.querySelector('.l-header');
    DOMCache.burgerToggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    DOMCache.nav = document.querySelector('.navbar-collapse, #navbarNav');
    DOMCache.navLinks = document.querySelectorAll('.nav-link');
    DOMCache.forms = document.querySelectorAll('form[data-form]');
  }

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  class BurgerMenu {
    constructor() {
      this.toggle = DOMCache.burgerToggle;
      this.nav = DOMCache.nav;
      this.links = DOMCache.navLinks;
      
      if (!this.toggle || !this.nav) return;
      
      this.init();
    }

    init() {
      this.toggle.addEventListener('click', (e) => this.handleToggle(e));
      
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && AppState.burgerOpen) {
          this.close();
        }
      });

      document.addEventListener('click', (e) => {
        if (AppState.burgerOpen && !this.nav.contains(e.target) && !this.toggle.contains(e.target)) {
          this.close();
        }
      });

      this.links.forEach(link => {
        link.addEventListener('click', () => {
          if (AppState.burgerOpen) {
            this.close();
          }
        });
      });

      window.addEventListener('resize', debounce(() => {
        if (window.innerWidth >= 768 && AppState.burgerOpen) {
          this.close();
        }
      }, 150));
    }

    handleToggle(e) {
      e.preventDefault();
      AppState.burgerOpen ? this.close() : this.open();
    }

    open() {
      this.nav.classList.add('show');
      this.toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('u-no-scroll');
      AppState.burgerOpen = true;
    }

    close() {
      this.nav.classList.remove('show');
      this.toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('u-no-scroll');
      AppState.burgerOpen = false;
    }
  }

  class SmoothScroll {
    constructor() {
      this.init();
    }

    init() {
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href*="#"]');
        if (!link) return;

        const href = link.getAttribute('href');
        if (!href || href === '#' || href === '#!') return;

        const hash = href.includes('#') ? href.split('#')[1] : null;
        if (!hash) return;

        const target = document.getElementById(hash);
        if (!target) return;

        e.preventDefault();
        this.scrollToElement(target);

        if (history.pushState) {
          history.pushState(null, null, `#${hash}`);
        }
      });
    }

    scrollToElement(element) {
      const headerHeight = DOMCache.header ? DOMCache.header.offsetHeight : 80;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }

  class ActiveNavigation {
    constructor() {
      this.init();
    }

    init() {
      const currentPath = window.location.pathname;
      
      DOMCache.navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (!linkPath) return;

        const linkPathClean = linkPath.split('#')[0];

        if (this.isCurrentPage(linkPathClean, currentPath)) {
          link.setAttribute('aria-current', 'page');
          link.classList.add('active');
        }
      });
    }

    isCurrentPage(linkPath, currentPath) {
      return linkPath === currentPath ||
             (currentPath === '/' && linkPath === '/index.html') ||
             (currentPath === '/index.html' && linkPath === '/');
    }
  }

  class FormValidator {
    constructor(form) {
      this.form = form;
      this.formType = form.getAttribute('data-form');
      this.submitButton = form.querySelector('button[type="submit"]');
      this.originalButtonText = this.submitButton ? this.submitButton.textContent : '';
      
      this.patterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        name: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/,
        phone: /^[\d\s\+\-\(\)]{10,20}$/
      };

      this.init();
    }

    init() {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    handleSubmit(e) {
      e.preventDefault();
      e.stopPropagation();

      this.clearErrors();

      const validation = this.validateForm();
      
      if (!validation.isValid) {
        this.displayErrors(validation.errors);
        return;
      }

      this.submitForm();
    }

    validateForm() {
      const errors = [];
      const formData = new FormData(this.form);

      if (this.formType === 'newsletter') {
        const email = formData.get('email');
        const consent = formData.get('consent');

        if (!email || !this.patterns.email.test(email)) {
          errors.push({
            field: 'newsletter-email',
            message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
          });
        }

        if (!consent) {
          errors.push({
            field: 'newsletter-consent',
            message: 'Bitte akzeptieren Sie die Datenschutzerklärung.'
          });
        }
      }

      if (this.formType === 'contact') {
        const firstname = formData.get('firstname');
        const lastname = formData.get('lastname');
        const email = formData.get('email');
        const phone = formData.get('phone');
        const destination = formData.get('destination');
        const message = formData.get('message');
        const consent = formData.get('consent');

        if (!firstname || !this.patterns.name.test(firstname)) {
          errors.push({
            field: 'contact-firstname',
            message: 'Bitte geben Sie einen gültigen Vornamen ein (2-50 Zeichen).'
          });
        }

        if (!lastname || !this.patterns.name.test(lastname)) {
          errors.push({
            field: 'contact-lastname',
            message: 'Bitte geben Sie einen gültigen Nachnamen ein (2-50 Zeichen).'
          });
        }

        if (!email || !this.patterns.email.test(email)) {
          errors.push({
            field: 'contact-email',
            message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'
          });
        }

        if (phone && !this.patterns.phone.test(phone)) {
          errors.push({
            field: 'contact-phone',
            message: 'Bitte geben Sie eine gültige Telefonnummer ein.'
          });
        }

        if (!destination || destination === '') {
          errors.push({
            field: 'contact-destination',
            message: 'Bitte wählen Sie ein Reiseziel aus.'
          });
        }

        if (!message || message.trim().length < 10) {
          errors.push({
            field: 'contact-message',
            message: 'Bitte geben Sie eine Nachricht mit mindestens 10 Zeichen ein.'
          });
        }

        if (!consent) {
          errors.push({
            field: 'contact-consent',
            message: 'Bitte akzeptieren Sie die Datenschutzerklärung.'
          });
        }
      }

      return {
        isValid: errors.length === 0,
        errors: errors
      };
    }

    displayErrors(errors) {
      errors.forEach(error => {
        const field = document.getElementById(error.field);
        const errorElement = document.getElementById(`${error.field}-error`);

        if (field) {
          field.classList.add('is-invalid');
          field.setAttribute('aria-invalid', 'true');
        }

        if (errorElement) {
          errorElement.textContent = error.message;
          errorElement.style.display = 'block';
        }
      });

      const firstError = errors[0];
      const firstField = document.getElementById(firstError.field);
      if (firstField) {
        firstField.focus();
      }
    }

    clearErrors() {
      const errorElements = this.form.querySelectorAll('[id$="-error"]');
      errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
      });

      const invalidFields = this.form.querySelectorAll('.is-invalid');
      invalidFields.forEach(field => {
        field.classList.remove('is-invalid');
        field.removeAttribute('aria-invalid');
      });
    }

    submitForm() {
      if (this.submitButton) {
        this.submitButton.disabled = true;
        this.submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';
      }

      setTimeout(() => {
        this.showNotification('Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.', 'success');
        
        setTimeout(() => {
          window.location.href = 'thank_you.html';
        }, 1500);
      }, 1000);
    }

    showNotification(message, type) {
      let container = document.getElementById('notification-container');
      
      if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;';
        document.body.appendChild(container);
      }

      const notification = document.createElement('div');
      notification.className = `alert alert-${type} alert-dismissible fade show`;
      notification.setAttribute('role', 'alert');
      notification.style.cssText = 'min-width:300px;margin-bottom:10px;box-shadow:var(--shadow-lg);';
      notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" aria-label="Schließen"></button>
      `;

      const closeButton = notification.querySelector('.btn-close');
      closeButton.addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 150);
      });

      container.appendChild(notification);
      notification.classList.add('show');

      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 150);
      }, 5000);
    }
  }

  class ImageOptimizer {
    constructor() {
      this.init();
    }

    init() {
      const images = document.querySelectorAll('img');

      images.forEach(img => {
        if (!img.classList.contains('img-fluid')) {
          img.classList.add('img-fluid');
        }

        const isCritical = img.classList.contains('c-logo__img') || 
                          img.hasAttribute('data-critical') ||
                          img.closest('.l-header');

        if (!img.hasAttribute('loading') && !isCritical) {
          img.setAttribute('loading', 'lazy');
        }

        img.addEventListener('error', function() {
          this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23e0e0e0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-family="sans-serif" font-size="16"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
          this.style.objectFit = 'contain';
        });
      });
    }
  }

  class FAQSearch {
    constructor() {
      this.searchInput = document.getElementById('faqSearch');
      if (!this.searchInput) return;
      
      this.accordionItems = document.querySelectorAll('.accordion-item');
      this.init();
    }

    init() {
      this.searchInput.addEventListener('input', debounce((e) => {
        this.filterFAQs(e.target.value);
      }, 300));
    }

    filterFAQs(query) {
      const searchTerm = query.toLowerCase().trim();

      this.accordionItems.forEach(item => {
        const button = item.querySelector('.accordion-button');
        const body = item.querySelector('.accordion-body');
        
        if (!button || !body) return;

        const title = button.textContent.toLowerCase();
        const content = body.textContent.toLowerCase();

        if (searchTerm === '' || title.includes(searchTerm) || content.includes(searchTerm)) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    }
  }

  class ScrollToTop {
    constructor() {
      this.button = this.createButton();
      this.init();
    }

    createButton() {
      const btn = document.createElement('button');
      btn.innerHTML = '↑';
      btn.className = 'scroll-to-top';
      btn.setAttribute('aria-label', 'Nach oben scrollen');
      btn.style.cssText = 'position:fixed;bottom:30px;right:30px;width:50px;height:50px;border-radius:50%;background:var(--color-gold);color:var(--color-neutral-900);border:none;cursor:pointer;opacity:0;visibility:hidden;transition:all 0.3s;z-index:999;font-size:24px;box-shadow:var(--shadow-lg);';
      document.body.appendChild(btn);
      return btn;
    }

    init() {
      const toggleVisibility = throttle(() => {
        if (window.pageYOffset > 300) {
          this.button.style.opacity = '1';
          this.button.style.visibility = 'visible';
        } else {
          this.button.style.opacity = '0';
          this.button.style.visibility = 'hidden';
        }
      }, 100);

      window.addEventListener('scroll', toggleVisibility);

      this.button.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }
  }

  class HeaderScroll {
    constructor() {
      if (!DOMCache.header) return;
      this.init();
    }

    init() {
      const handleScroll = throttle(() => {
        if (window.pageYOffset > 50) {
          DOMCache.header.classList.add('is-scrolled');
        } else {
          DOMCache.header.classList.remove('is-scrolled');
        }
      }, 100);

      window.addEventListener('scroll', handleScroll);
    }
  }

  class ModalManager {
    constructor() {
      this.init();
    }

    init() {
      const privacyLinks = document.querySelectorAll('a[href*="privacy"]');
      
      privacyLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          if (link.hasAttribute('data-modal')) {
            e.preventDefault();
            this.openModal('privacy');
          }
        });
      });
    }

    openModal(type) {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:1100;display:flex;align-items:center;justify-content:center;';

      const modal = document.createElement('div');
      modal.className = 'modal-content';
      modal.style.cssText = 'background:var(--color-bg);padding:var(--space-2xl);border-radius:var(--border-radius-lg);max-width:600px;max-height:80vh;overflow-y:auto;position:relative;';

      modal.innerHTML = `
        <button class="modal-close" aria-label="Schließen" style="position:absolute;top:10px;right:10px;background:none;border:none;font-size:28px;cursor:pointer;color:var(--color-neutral-700);">&times;</button>
        <h2>Datenschutzerklärung</h2>
        <p>Weitere Informationen finden Sie auf unserer <a href="privacy.html">Datenschutzseite</a>.</p>
      `;

      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      document.body.classList.add('u-no-scroll');

      const closeModal = () => {
        overlay.remove();
        document.body.classList.remove('u-no-scroll');
      };

      modal.querySelector('.modal-close').addEventListener('click', closeModal);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });

      document.addEventListener('keydown', function escHandler(e) {
        if (e.key === 'Escape') {
          closeModal();
          document.removeEventListener('keydown', escHandler);
        }
      });
    }
  }

  function init() {
    if (AppState.initialized) return;
    AppState.initialized = true;

    cacheDOMElements();

    new BurgerMenu();
    new SmoothScroll();
    new ActiveNavigation();
    new ImageOptimizer();
    new FAQSearch();
    new ScrollToTop();
    new HeaderScroll();
    new ModalManager();

    DOMCache.forms.forEach(form => {
      new FormValidator(form);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
