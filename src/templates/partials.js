'use strict';

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function imgUrl(file) {
  return '/images/' + encodeURI(String(file || ''));
}

function buildWhatsappUrl(number, message) {
  var clean = String(number || '').replace(/\D/g, '');
  var text = typeof message === 'string' ? message : '';
  return 'https://wa.me/' + clean + '?text=' + encodeURIComponent(text);
}

function isValidAwId(id) {
  return typeof id === 'string' && /^AW-[A-Za-z0-9_-]+$/.test(id.trim());
}

var ICONS = {
  phone:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  whatsapp:
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.07c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.16.1-1.88-.12-.44-.14-1-.32-1.72-.63-3.03-1.31-5.01-4.38-5.16-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.26.62.88 2.14.96 2.3.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.54-.15.15-.3.32-.13.62.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.48.13.66-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.75.83 2.05.98.3.15.5.23.57.35.08.13.08.73-.16 1.41z"/></svg>',
  check:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  menu:
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  arrowUp:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>',
  chevronDown:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
  shield:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  mapPin:
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
};

function renderHead(opts) {
  var config = opts.config;
  var title = opts.title;
  var description = opts.description;
  var canonicalPath = opts.canonicalPath || '/';
  var heroBgUrl = opts.heroBgUrl || '';
  var inlinedCss = opts.inlinedCss || '';
  var extraSchema = opts.extraSchema || [];
  var noindex = Boolean(opts.noindex);

  var baseDomain = String(config.site.domain || '').replace(/\/+$/, '');
  var canonicalUrl = baseDomain + canonicalPath;
  var ogImageUrl = baseDomain + config.site.ogImagePublicPath;
  var logoUrl = imgUrl(config.site.logo);

  var trackingConfig = {
    conversionId: config.googleAds && config.googleAds.conversionId ? config.googleAds.conversionId : '',
    labels: (config.googleAds && config.googleAds.labels) || { call: '', whatsapp: '', form_whatsapp: '' },
    excludedPhones: Array.isArray(config.excludedPhones) ? config.excludedPhones : [],
    whatsappNumber: config.contact.whatsappNumber,
    whatsappDefaultMessage: config.contact.whatsappDefaultMessage
  };

  var localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: config.site.businessName,
    alternateName: config.site.shortName,
    description: config.site.description,
    url: baseDomain,
    telephone: '+966' + String(config.contact.phoneTel).replace(/^0/, ''),
    image: ogImageUrl,
    logo: baseDomain + logoUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: config.site.city,
      addressRegion: config.site.city,
      addressCountry: 'SA'
    },
    areaServed: {
      '@type': 'City',
      name: config.site.city
    },
    priceRange: '$$'
  };

  var allSchemas = [localBusinessSchema].concat(extraSchema);
  var schemaScripts = allSchemas
    .map(function (schema) {
      return '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>';
    })
    .join('\n  ');

  var preloadTag = heroBgUrl
    ? '<link rel="preload" as="image" href="' + escapeHtml(heroBgUrl) + '" fetchpriority="high" />'
    : '';

  var gtagHeadSnippet = '';
  if (isValidAwId(trackingConfig.conversionId)) {
    var safeId = escapeHtml(trackingConfig.conversionId.trim());
    gtagHeadSnippet =
      '<script async src="https://www.googletagmanager.com/gtag/js?id=' +
      safeId +
      '"></script>\n' +
      '  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","' +
      safeId +
      '");</script>';
  }

  return (
    '<!DOCTYPE html>\n' +
    '<html lang="ar" dir="rtl">\n' +
    '<head>\n' +
    '  <meta charset="utf-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
    '  <title>' + escapeHtml(title) + '</title>\n' +
    '  <meta name="description" content="' + escapeHtml(description) + '" />\n' +
    (noindex ? '  <meta name="robots" content="noindex, nofollow" />\n' : '  <meta name="robots" content="index, follow" />\n') +
    '  <link rel="canonical" href="' + escapeHtml(canonicalUrl) + '" />\n' +
    '  <link rel="icon" href="' + escapeHtml(logoUrl) + '" type="image/webp" />\n' +
    '  <link rel="apple-touch-icon" href="' + escapeHtml(config.site.ogImagePublicPath) + '" />\n' +
    '  ' + preloadTag + '\n' +
    '  <meta property="og:type" content="website" />\n' +
    '  <meta property="og:locale" content="ar_SA" />\n' +
    '  <meta property="og:site_name" content="' + escapeHtml(config.site.shortName) + '" />\n' +
    '  <meta property="og:title" content="' + escapeHtml(title) + '" />\n' +
    '  <meta property="og:description" content="' + escapeHtml(description) + '" />\n' +
    '  <meta property="og:url" content="' + escapeHtml(canonicalUrl) + '" />\n' +
    '  <meta property="og:image" content="' + escapeHtml(ogImageUrl) + '" />\n' +
    '  <meta property="og:image:secure_url" content="' + escapeHtml(ogImageUrl) + '" />\n' +
    '  <meta property="og:image:type" content="image/jpeg" />\n' +
    '  <meta name="twitter:card" content="summary_large_image" />\n' +
    '  <meta name="twitter:title" content="' + escapeHtml(title) + '" />\n' +
    '  <meta name="twitter:description" content="' + escapeHtml(description) + '" />\n' +
    '  <meta name="twitter:image" content="' + escapeHtml(ogImageUrl) + '" />\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
    '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" media="print" onload="this.media=\'all\'" />\n' +
    '  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" /></noscript>\n' +
    '  <style>' + inlinedCss + '</style>\n' +
    '  <script>window.__TRACKING_CONFIG__=' + JSON.stringify(trackingConfig) + ';</script>\n' +
    '  ' + gtagHeadSnippet + '\n' +
    '  ' + schemaScripts + '\n' +
    '</head>\n'
  );
}

function renderHeader(config, activePath) {
  var navItems = [
    { href: '/', label: 'الرئيسية' },
    { href: '/painting-services/', label: 'الدهانات والأبواب' },
    { href: '/decor-installation/', label: 'الديكورات' },
    { href: '/renovation-finishing/', label: 'الترميم والتشطيب' },
    { href: '/wallpaper-installation/', label: 'ورق الجدران' },
    { href: '/gallery/', label: 'معرض الأعمال' },
    { href: '/about/', label: 'من نحن' },
    { href: '/contact/', label: 'اتصل بنا' }
  ];

  var navHtml = navItems
    .map(function (item) {
      var isActive = activePath === item.href ? ' is-active' : '';
      return '<a href="' + escapeHtml(item.href) + '" class="nav-link' + isActive + '">' + escapeHtml(item.label) + '</a>';
    })
    .join('\n          ');

  return (
    '<div class="top-strip">\n' +
    '    <div class="container top-strip-inner">\n' +
    '      <span class="top-strip-badge">' + ICONS.mapPin + '<span>معاينة مجانية • ' + escapeHtml(config.site.areasText) + '</span></span>\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="top-strip-phone" aria-label="اتصل بنا ' + escapeHtml(config.contact.phoneDisplay) + '">' + ICONS.phone + '<span>' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '  <header class="site-header">\n' +
    '    <div class="container header-inner">\n' +
    '      <a href="/" class="brand-link">\n' +
    '        <img src="' + escapeHtml(imgUrl(config.site.logo)) + '" alt="' + escapeHtml(config.site.shortName) + '" width="42" height="42" class="brand-logo" decoding="async" />\n' +
    '        <span class="brand-text">\n' +
    '          <span class="brand-name">' + escapeHtml(config.site.shortName) + '</span>\n' +
    '          <span class="brand-sub">دهانات • ديكورات • ترميم • ورق جدران</span>\n' +
    '        </span>\n' +
    '      </a>\n' +
    '      <nav id="main-nav" class="main-nav" aria-label="القائمة الرئيسية">\n' +
    '        ' + navHtml + '\n' +
    '      </nav>\n' +
    '      <div class="header-actions">\n' +
    '        <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="header-call-btn">' + ICONS.phone + '<span>اتصل الآن</span></a>\n' +
    '        <button type="button" id="mobile-menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="فتح القائمة">' + ICONS.menu + '</button>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </header>\n'
  );
}

function renderWhatsappForm(opts) {
  var config = opts.config;
  var defaultService = opts.defaultService || '';
  var formId = opts.formId || 'quick-wa-form';
  var title = opts.title || 'اطلب معاينة مجانية عبر الواتساب';
  var subtitle = opts.subtitle || 'نصلك في كل أحياء الرياض مع الكتالوجات وعرض السعر المناسب';

  var serviceOptions = config.services
    .map(function (srv) {
      var selected = srv.title === defaultService ? ' selected' : '';
      return '<option value="' + escapeHtml(srv.title) + '"' + selected + '>' + escapeHtml(srv.title) + '</option>';
    })
    .join('');

  return (
    '<div class="form-card">\n' +
    '  <div class="form-card-header">\n' +
    '    <h2 class="form-card-title">' + escapeHtml(title) + '</h2>\n' +
    '    <p class="form-card-desc">' + escapeHtml(subtitle) + '</p>\n' +
    '  </div>\n' +
    '  <form id="' + escapeHtml(formId) + '" data-whatsapp-form="true" novalidate>\n' +
    '    <div class="wa-form-grid">\n' +
    '      <div class="form-field">\n' +
    '        <label class="form-label" for="' + escapeHtml(formId) + '-name">الاسم الكريم</label>\n' +
    '        <input id="' + escapeHtml(formId) + '-name" name="customer_name" type="text" class="form-control" placeholder="مثال: أبو عبدالله" autocomplete="name" required />\n' +
    '      </div>\n' +
    '      <div class="form-field">\n' +
    '        <label class="form-label" for="' + escapeHtml(formId) + '-phone">رقم الجوال</label>\n' +
    '        <input id="' + escapeHtml(formId) + '-phone" name="customer_phone" type="tel" dir="ltr" class="form-control" placeholder="05XXXXXXXX" autocomplete="tel" required />\n' +
    '      </div>\n' +
    '      <div class="form-field">\n' +
    '        <label class="form-label" for="' + escapeHtml(formId) + '-service">الخدمة المطلوبة</label>\n' +
    '        <select id="' + escapeHtml(formId) + '-service" name="service_type" class="form-control" required>\n' +
    '          ' + serviceOptions + '\n' +
    '        </select>\n' +
    '      </div>\n' +
    '      <div class="form-field">\n' +
    '        <label class="form-label" for="' + escapeHtml(formId) + '-area">الحي في الرياض</label>\n' +
    '        <input id="' + escapeHtml(formId) + '-area" name="area_name" type="text" class="form-control" placeholder="مثال: شمال الرياض" />\n' +
    '      </div>\n' +
    '      <div class="form-field">\n' +
    '        <label class="form-label" for="' + escapeHtml(formId) + '-notes">تفاصيل إضافية (اختياري)</label>\n' +
    '        <textarea id="' + escapeHtml(formId) + '-notes" name="notes" class="form-control" placeholder="اكتب نوع العمل أو المساحة التقريبية..."></textarea>\n' +
    '      </div>\n' +
    '      <div class="form-error-msg" role="alert"></div>\n' +
    '      <button type="submit" class="btn btn-whatsapp btn-block">' + ICONS.whatsapp + '<span>إرسال الطلب عبر الواتساب</span></button>\n' +
    '    </div>\n' +
    '  </form>\n' +
    '</div>'
  );
}

function renderServiceCard(config, service) {
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + service.title
  );

  var tagsHtml = service.deliverables
    .slice(0, 3)
    .map(function (item) {
      return '<span class="tag-chip">' + escapeHtml(item) + '</span>';
    })
    .join('');

  return (
    '<article class="service-card">\n' +
    '  <div class="service-card-media">\n' +
    '    <img src="' + escapeHtml(imgUrl(service.cardImage)) + '" alt="' + escapeHtml(service.title + ' في الرياض') + '" width="640" height="400" loading="lazy" decoding="async" />\n' +
    '  </div>\n' +
    '  <div class="service-card-body">\n' +
    '    <h3 class="service-card-title">' + escapeHtml(service.title) + '</h3>\n' +
    '    <p class="service-card-desc">' + escapeHtml(service.summary) + '</p>\n' +
    '    <div class="service-card-tags">' + tagsHtml + '</div>\n' +
    '    <div class="service-card-actions">\n' +
    '      <a href="/' + escapeHtml(service.slug) + '/" class="btn btn-primary btn-sm btn-full-span">تفاصيل الخدمة والأعمال</a>\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-gold btn-sm">' + ICONS.phone + '<span>اتصال</span></a>\n' +
    '      <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">' + ICONS.whatsapp + '<span>واتساب</span></a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</article>'
  );
}

function renderCtaBanner(config, heading, text) {
  var waUrl = buildWhatsappUrl(config.contact.whatsappNumber, config.contact.whatsappDefaultMessage + config.site.specialty);
  return (
    '<div class="cta-banner">\n' +
    '  <div>\n' +
    '    <h2 class="cta-banner-title">' + escapeHtml(heading) + '</h2>\n' +
    '    <p class="cta-banner-desc">' + escapeHtml(text) + '</p>\n' +
    '  </div>\n' +
    '  <div class="cta-banner-actions">\n' +
    '    <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-gold">' + ICONS.phone + '<span>اتصال مباشر ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '    <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>تواصل واتساب</span></a>\n' +
    '  </div>\n' +
    '</div>'
  );
}

function renderFooter(config) {
  var devWaUrl = buildWhatsappUrl(config.developer.whatsappNumber, config.developer.whatsappMessage);
  var serviceLinksHtml = config.services
    .map(function (srv) {
      return '<li><a href="/' + escapeHtml(srv.slug) + '/">' + escapeHtml(srv.title) + '</a></li>';
    })
    .join('\n          ');

  var clientWaUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  return (
    '<footer class="site-footer">\n' +
    '  <div class="container">\n' +
    '    <div class="footer-grid">\n' +
    '      <div>\n' +
    '        <div class="footer-brand-row">\n' +
    '          <img src="' + escapeHtml(imgUrl(config.site.logo)) + '" alt="' + escapeHtml(config.site.shortName) + '" width="44" height="44" class="brand-logo" loading="lazy" decoding="async" />\n' +
    '          <div>\n' +
    '            <div style="font-weight:800;color:#ffffff;font-size:17px;">' + escapeHtml(config.site.shortName) + '</div>\n' +
    '            <div style="font-size:12.5px;color:#f3dfb9;">' + escapeHtml(config.site.areasText) + '</div>\n' +
    '          </div>\n' +
    '        </div>\n' +
    '        <p class="footer-desc">' + escapeHtml(config.site.description) + '</p>\n' +
    '      </div>\n' +
    '      <div>\n' +
    '        <h3 class="footer-title">خدماتنا في الرياض</h3>\n' +
    '        <ul class="footer-links">\n' +
    '          ' + serviceLinksHtml + '\n' +
    '        </ul>\n' +
    '      </div>\n' +
    '      <div>\n' +
    '        <h3 class="footer-title">روابط هامة</h3>\n' +
    '        <ul class="footer-links">\n' +
    '          <li><a href="/gallery/">معرض الأعمال المصنّف</a></li>\n' +
    '          <li><a href="/about/">من نحن ومميزاتنا</a></li>\n' +
    '          <li><a href="/faq/">الأسئلة الشائعة</a></li>\n' +
    '          <li><a href="/contact/">اتصل بنا والمعاينة المجانية</a></li>\n' +
    '          <li><a href="/privacy-policy/">سياسة الخصوصية</a></li>\n' +
    '          <li><a href="/terms/">الشروط والأحكام</a></li>\n' +
    '          <li><a href="/sitemap/">خريطة الموقع</a></li>\n' +
    '        </ul>\n' +
    '      </div>\n' +
    '      <div>\n' +
    '        <h3 class="footer-title">التواصل السريع</h3>\n' +
    '        <ul class="footer-links">\n' +
    '          <li>الهاتف: <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr">' + escapeHtml(config.contact.phoneDisplay) + '</a></li>\n' +
    '          <li>الواتساب: <a href="' + escapeHtml(clientWaUrl) + '" target="_blank" rel="noopener noreferrer">مراسلة مباشرة</a></li>\n' +
    '          <li>نطاق الخدمة: ' + escapeHtml(config.site.areasText) + '</li>\n' +
    '          <li>المعاينة: معاينة مجانية مع إحضار الكتالوجات</li>\n' +
    '          <li>الضمان: ' + escapeHtml(config.site.warranty) + '</li>\n' +
    '        </ul>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div class="footer-bottom">\n' +
    '      <span>جميع الحقوق محفوظة &copy; ' + new Date().getFullYear() + ' ' + escapeHtml(config.site.shortName) + '</span>\n' +
    '      <span class="dev-credit-wrap">تطوير <a href="' + escapeHtml(devWaUrl) + '" target="_blank" rel="noopener noreferrer" data-no-track="true" class="dev-credit-link">' + escapeHtml(config.developer.name) + '</a></span>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</footer>\n'
  );
}

function renderFloatingWidgets(config) {
  var clientWaUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  return (
    '<div class="floating-left" aria-label="أزرار التواصل السريع">\n' +
    '  <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="float-icon-btn float-call-btn" aria-label="اتصال مباشر ' + escapeHtml(config.contact.phoneDisplay) + '">\n' +
    '    ' + ICONS.phone + '\n' +
    '  </a>\n' +
    '  <a href="' + escapeHtml(clientWaUrl) + '" target="_blank" rel="noopener noreferrer" class="float-icon-btn float-wa-btn" aria-label="مراسلة واتساب مباشرة">\n' +
    '    ' + ICONS.whatsapp + '\n' +
    '  </a>\n' +
    '</div>\n' +
    '<button type="button" id="back-to-top" class="back-to-top" aria-label="العودة للأعلى">\n' +
    '  ' + ICONS.arrowUp + '\n' +
    '</button>\n' +
    '<div id="image-lightbox" class="lightbox-modal" aria-hidden="true" role="dialog" aria-label="معاينة الصورة">\n' +
    '  <div class="lightbox-inner">\n' +
    '    <button type="button" id="lightbox-close" class="lightbox-close" aria-label="إغلاق المعاينة">&times;</button>\n' +
    '    <img id="lightbox-img" src="" alt="" />\n' +
    '    <div id="lightbox-caption" class="lightbox-caption"></div>\n' +
    '  </div>\n' +
    '</div>\n'
  );
}

function renderLayout(opts) {
  var config = opts.config;
  return (
    renderHead(opts) +
    '<body>\n' +
    renderHeader(config, opts.activePath) +
    '<main id="main-content">\n' +
    opts.content +
    '</main>\n' +
    renderFooter(config) +
    renderFloatingWidgets(config) +
    '<script src="/assets/js/tracking.js" defer></script>\n' +
    '<script src="/assets/js/site.js" defer></script>\n' +
    '</body>\n' +
    '</html>\n'
  );
}

module.exports = {
  escapeHtml: escapeHtml,
  imgUrl: imgUrl,
  buildWhatsappUrl: buildWhatsappUrl,
  ICONS: ICONS,
  renderWhatsappForm: renderWhatsappForm,
  renderServiceCard: renderServiceCard,
  renderCtaBanner: renderCtaBanner,
  renderLayout: renderLayout
};
