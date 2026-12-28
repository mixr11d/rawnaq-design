(function () {
  'use strict';

  // 1. Mobile Navigation Drawer
  var menuBtn = document.getElementById('mobile-menu-toggle');
  var navDrawer = document.getElementById('main-nav');

  function closeMenu() {
    if (!menuBtn || !navDrawer) return;
    navDrawer.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  }

  if (menuBtn && navDrawer) {
    menuBtn.addEventListener('click', function () {
      var isOpen = navDrawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('nav-open', isOpen);
    });

    navDrawer.addEventListener('click', function (e) {
      if (e.target && e.target.closest('a')) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMenu();
        closeLightbox();
      }
    });
  }

  // 2. Back To Top Button
  var backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    var toggleBackToTop = function () {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    };

    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. WhatsApp Quick Request Forms (data-whatsapp-form="true")
  var waForms = document.querySelectorAll('form[data-whatsapp-form="true"]');
  waForms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var errorBox = form.querySelector('.form-error-msg');
      if (errorBox) {
        errorBox.textContent = '';
        errorBox.style.display = 'none';
      }

      var nameInput = form.querySelector('[name="customer_name"]');
      var phoneInput = form.querySelector('[name="customer_phone"]');
      var serviceInput = form.querySelector('[name="service_type"]');
      var areaInput = form.querySelector('[name="area_name"]');
      var notesInput = form.querySelector('[name="notes"]');

      var nameVal = nameInput ? nameInput.value.trim() : '';
      var phoneVal = phoneInput ? phoneInput.value.trim() : '';
      var serviceVal = serviceInput ? serviceInput.value.trim() : '';
      var areaVal = areaInput ? areaInput.value.trim() : '';
      var notesVal = notesInput ? notesInput.value.trim() : '';

      var digitsOnly = phoneVal.replace(/\D/g, '');
      var errorMsg = '';

      if (!nameVal || nameVal.length < 2) {
        errorMsg = 'يرجى كتابة الاسم الكريم للمتابعة.';
        if (nameInput) nameInput.focus();
      } else if (!digitsOnly || digitsOnly.length < 9) {
        errorMsg = 'يرجى إدخال رقم جوال صحيح للتواصل.';
        if (phoneInput) phoneInput.focus();
      } else if (!serviceVal) {
        errorMsg = 'يرجى اختيار الخدمة المطلوبة.';
        if (serviceInput) serviceInput.focus();
      }

      if (errorMsg) {
        if (errorBox) {
          errorBox.textContent = errorMsg;
          errorBox.style.display = 'block';
        }
        return;
      }

      if (typeof window.trackGoogleConversion === 'function') {
        window.trackGoogleConversion('form_whatsapp');
      }

      var cfg = window.__TRACKING_CONFIG__ || {};
      var waNumber = String(cfg.whatsappNumber || '').replace(/\D/g, '');
      var defaultMsg = typeof cfg.whatsappDefaultMessage === 'string' ? cfg.whatsappDefaultMessage : '';

      var lines = [
        defaultMsg + serviceVal,
        'الاسم: ' + nameVal,
        'رقم الجوال: ' + phoneVal,
        'الحي / الموقع في الرياض: ' + (areaVal || 'الرياض')
      ];

      if (notesVal) {
        lines.push('تفاصيل إضافية: ' + notesVal);
      }

      var finalText = lines.join('\n');
      var waUrl = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(finalText);

      var win = window.open(waUrl, '_blank');
      if (win) {
        try {
          win.opener = null;
        } catch (e) {}
      } else {
        setTimeout(function () {
          window.location.href = waUrl;
        }, 250);
      }
    });
  });

  // 4. Gallery Category Filter
  var filterButtons = document.querySelectorAll('[data-gallery-filter]');
  var galleryItems = document.querySelectorAll('[data-gallery-item]');

  function applyGalleryFilter(category) {
    filterButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-gallery-filter') === category;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    galleryItems.forEach(function (item) {
      var itemCat = item.getAttribute('data-gallery-item');
      if (category === 'all' || itemCat === category) {
        item.style.display = '';
      } else {
        item.style.display = 'none';
      }
    });
  }

  if (filterButtons.length && galleryItems.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-gallery-filter') || 'all';
        applyGalleryFilter(cat);
      });
    });

    try {
      var params = new URLSearchParams(window.location.search);
      var initialCat = params.get('cat');
      if (initialCat) {
        var matchingBtn = document.querySelector('[data-gallery-filter="' + initialCat + '"]');
        if (matchingBtn) {
          applyGalleryFilter(initialCat);
        }
      }
    } catch (e) {}
  }

  // 5. FAQ Accordion
  var faqButtons = document.querySelectorAll('[data-faq-btn]');
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  // 6. Lightweight Lightbox for Gallery Images
  var lightbox = document.getElementById('image-lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxClose = document.getElementById('lightbox-close');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lightboxImg) lightboxImg.removeAttribute('src');
  }

  if (lightbox && lightboxImg) {
    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest('[data-lightbox-src]') : null;
      if (!trigger) return;
      var src = trigger.getAttribute('data-lightbox-src');
      var alt = trigger.getAttribute('data-lightbox-alt') || '';
      if (!src) return;
      lightboxImg.src = src;
      lightboxImg.alt = alt;
      if (lightboxCaption) lightboxCaption.textContent = alt;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }
})();
