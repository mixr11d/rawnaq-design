'use strict';

var partials = require('./partials');
var escapeHtml = partials.escapeHtml;
var imgUrl = partials.imgUrl;
var buildWhatsappUrl = partials.buildWhatsappUrl;
var ICONS = partials.ICONS;

function makeBreadcrumbSchema(config, items) {
  var base = String(config.site.domain || '').replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(function (item, idx) {
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: base + item.path
      };
    })
  };
}

function makeFaqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(function (faq) {
      return {
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a
        }
      };
    })
  };
}

function renderBreadcrumbsHtml(items) {
  return (
    '<nav class="breadcrumbs" aria-label="مسار التنقل">\n' +
    items
      .map(function (item, index) {
        if (index === items.length - 1) {
          return '<span aria-current="page">' + escapeHtml(item.name) + '</span>';
        }
        return '<a href="' + escapeHtml(item.path) + '">' + escapeHtml(item.name) + '</a> <span aria-hidden="true">/</span>';
      })
      .join(' ') +
    '\n</nav>'
  );
}

function renderFeaturesGrid(features) {
  return (
    '<div class="features-grid">\n' +
    features
      .map(function (feat) {
        return (
          '<article class="feature-card">\n' +
          '  <div class="feature-icon">' + ICONS.shield + '</div>\n' +
          '  <div>\n' +
          '    <h3 class="feature-title">' + escapeHtml(feat.title) + '</h3>\n' +
          '    <p class="feature-desc">' + escapeHtml(feat.description) + '</p>\n' +
          '  </div>\n' +
          '</article>'
        );
      })
      .join('\n') +
    '\n</div>'
  );
}

function renderFaqList(faqs) {
  return (
    '<div class="faq-list">\n' +
    faqs
      .map(function (faq, idx) {
        var openClass = idx === 0 ? ' is-open' : '';
        var expanded = idx === 0 ? 'true' : 'false';
        return (
          '<article class="faq-item' + openClass + '">\n' +
          '  <button type="button" class="faq-question" data-faq-btn aria-expanded="' + expanded + '">\n' +
          '    <span>' + escapeHtml(faq.q) + '</span>\n' +
          '    <span class="faq-chevron">' + ICONS.chevronDown + '</span>\n' +
          '  </button>\n' +
          '  <div class="faq-answer">' + escapeHtml(faq.a) + '</div>\n' +
          '</article>'
        );
      })
      .join('\n') +
    '\n</div>'
  );
}

function renderHomePage(config, inlinedCss) {
  var heroBg = imgUrl('interior-painting-2_result.webp');
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var servicesHtml = config.services
    .map(function (srv) {
      return partials.renderServiceCard(config, srv);
    })
    .join('\n');

  // معرض مختار متوازن من كل خدمة (3 صور لكل خدمة = 12 صورة)
  var featuredGalleryHtml = config.services
    .map(function (srv) {
      return srv.images
        .slice(0, 3)
        .map(function (img) {
          var url = imgUrl(img.file);
          return (
            '<article class="gallery-item">\n' +
            '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
            '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
            '  </button>\n' +
            '  <div class="gallery-caption">' + escapeHtml(srv.shortTitle) + '</div>\n' +
            '</article>'
          );
        })
        .join('\n');
    })
    .join('\n');

  var areasHtml = config.site.areasList
    .map(function (area) {
      return '<span class="area-pill">' + ICONS.mapPin + '<span>' + escapeHtml(area) + '</span></span>';
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-container">\n' +
    '    <div>\n' +
    '      <div class="hero-badge">' + ICONS.shield + '<span>معاينة مجانية • ' + escapeHtml(config.site.warranty) + ' • ' + escapeHtml(config.site.city) + '</span></div>\n' +
    '      <h1 class="hero-title">' + escapeHtml(config.site.businessName) + '</h1>\n' +
    '      <p class="hero-subtitle">' + escapeHtml(config.site.description) + '</p>\n' +
    '      <div class="hero-cta-row">\n' +
    '        <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-gold">' + ICONS.phone + '<span>اتصل الآن ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '        <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>مراسلة واتساب</span></a>\n' +
    '      </div>\n' +
    '      <div class="hero-trust-pills">\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>معاينة مجانية بالرياض</span></span>\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>كتالوجات للمعاينة والاختيار</span></span>\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>نحافظ على نظافة الأثاث</span></span>\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>مواد أصلية وأسعار مناسبة</span></span>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div>\n' +
    '      ' + partials.renderWhatsappForm({ config: config, formId: 'hero-wa-form' }) + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section" id="services">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">خدماتنا المتخصصة في الرياض</span>\n' +
    '      <h2 class="section-title">تنفيذ دهانات وديكورات وترميم وورق جدران باحترافية</h2>\n' +
    '      <p class="section-subtitle">اختر الخدمة المطلوبة لاستعراض التفاصيل وأعمالنا المنفذة، أو تواصل معنا مباشرة للمعاينة المجانية.</p>\n' +
    '    </div>\n' +
    '    <div class="cards-grid">\n' +
    '      ' + servicesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream" id="features">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">لماذا رونق ديزاين الرياض؟</span>\n' +
    '      <h2 class="section-title">مميزات تضمن لك راحة البال وجودة التشطيب</h2>\n' +
    '      <p class="section-subtitle">نلتزم بالمصداقية والأمانة في التعامل ونحضر إليك أينما كنت في الرياض بالكتالوجات وخامات التنفيذ الأصلية.</p>\n' +
    '    </div>\n' +
    '    ' + renderFeaturesGrid(config.features) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section" id="recent-works">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">نماذج من أعمالنا</span>\n' +
    '      <h2 class="section-title">معرض أعمال الدهانات والديكورات والترميم وورق الجدران</h2>\n' +
    '      <p class="section-subtitle">صور حقيقية لأعمالنا المنفذة في الرياض، مع إمكانية تصفح المعرض الكامل المصنّف حسب كل خدمة.</p>\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + featuredGalleryHtml + '\n' +
    '    </div>\n' +
    '    <div style="text-align:center;margin-top:24px;">\n' +
    '      <a href="/gallery/" class="btn btn-primary">تصفح معرض الأعمال الكامل</a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-navy">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header" style="margin-bottom:18px;">\n' +
    '      <span class="section-kicker">تغطية شاملة</span>\n' +
    '      <h2 class="section-title">نصلك حيث أنت في ' + escapeHtml(config.site.areasText) + '</h2>\n' +
    '      <p class="section-subtitle">فريقنا جاهز للمعاينة المجانية وإحضار الكتالوجات وتنفيذ أعمالك في الموعد المتفق عليه.</p>\n' +
    '    </div>\n' +
    '    <div class="areas-wrap">\n' +
    '      ' + areasHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">الأسئلة الشائعة</span>\n' +
    '      <h2 class="section-title">إجابات سريعة قبل طلب المعاينة</h2>\n' +
    '    </div>\n' +
    '    ' + renderFaqList(config.faqs) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'هل تبحث عن تشطيب راقٍ وسعر مناسب في الرياض؟', 'احجز معاينة مجانية الآن وسنصلك بالكتالوجات في كل أحياء الرياض وشمال الرياض.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: config.site.businessName,
    description: config.site.description,
    canonicalPath: '/',
    activePath: '/',
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeFaqSchema(config.faqs)],
    content: content
  });
}

function renderServicePage(config, service, inlinedCss) {
  var heroBg = imgUrl(service.heroImage);
  var pagePath = '/' + service.slug + '/';
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + service.title
  );

  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: service.shortTitle, path: pagePath }
  ];

  var detailsHtml = service.details
    .map(function (line) {
      return '<li><span class="check-list-icon">' + ICONS.check + '</span><span>' + escapeHtml(line) + '</span></li>';
    })
    .join('\n');

  var deliverablesHtml = service.deliverables
    .map(function (tag) {
      return '<span class="tag-chip">' + escapeHtml(tag) + '</span>';
    })
    .join('');

  var serviceGalleryHtml = service.images
    .map(function (img) {
      var url = imgUrl(img.file);
      return (
        '<article class="gallery-item">\n' +
        '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
        '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
        '  </button>\n' +
        '  <div class="gallery-caption">' + escapeHtml(img.alt) + '</div>\n' +
        '</article>'
      );
    })
    .join('\n');

  var otherServicesHtml = config.services
    .filter(function (s) {
      return s.slug !== service.slug;
    })
    .map(function (s) {
      return partials.renderServiceCard(config, s);
    })
    .join('\n');

  var serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.seoDescription,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      name: config.site.shortName,
      telephone: '+966' + String(config.contact.phoneTel).replace(/^0/, '')
    },
    areaServed: {
      '@type': 'City',
      name: config.site.city
    }
  };

  var content =
    '<section class="hero-section" style="background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container hero-container">\n' +
    '    <div>\n' +
    '      ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '      <div class="hero-badge">' + ICONS.shield + '<span>' + escapeHtml(service.heroBadge) + '</span></div>\n' +
    '      <h1 class="hero-title">' + escapeHtml(service.heroTitle) + '</h1>\n' +
    '      <p class="hero-subtitle">' + escapeHtml(service.heroSubtitle) + '</p>\n' +
    '      <div class="hero-cta-row">\n' +
    '        <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-gold">' + ICONS.phone + '<span>اتصل الآن ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '        <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>اطلب الخدمة واتساب</span></a>\n' +
    '      </div>\n' +
    '      <div class="hero-trust-pills">\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>' + escapeHtml(config.site.areasText) + '</span></span>\n' +
    '        <span class="trust-pill">' + ICONS.check + '<span>' + escapeHtml(config.site.warranty) + '</span></span>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div>\n' +
    '      ' + partials.renderWhatsappForm({ config: config, defaultService: service.title, formId: 'service-wa-form', title: 'اطلب معاينة مجانية لخدمة ' + service.shortTitle }) + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="content-box">\n' +
    '      <span class="section-kicker">تفاصيل الخدمة</span>\n' +
    '      <h2 class="section-title" style="margin-bottom:14px;">ما الذي نقدمه في ' + escapeHtml(service.title) + '؟</h2>\n' +
    '      <ul class="check-list" style="margin-bottom:18px;">\n' +
    '        ' + detailsHtml + '\n' +
    '      </ul>\n' +
    '      <div class="service-card-tags" style="margin-bottom:0;">' + deliverablesHtml + '</div>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">أعمالنا في هذا التخصص</span>\n' +
    '      <h2 class="section-title">صور أعمال ' + escapeHtml(service.shortTitle) + ' في الرياض</h2>\n' +
    '      <p class="section-subtitle">اضغط على أي صورة للتكبير والمعاينة بوضوح.</p>\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + serviceGalleryHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="section-header">\n' +
    '      <span class="section-kicker">خدمات أخرى من رونق ديزاين الرياض</span>\n' +
    '      <h2 class="section-title">تكامل كامل لجميع أعمال التشطيب والديكور</h2>\n' +
    '    </div>\n' +
    '    <div class="cards-grid">\n' +
    '      ' + otherServicesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'جاهز لبدء تنفيذ ' + service.shortTitle + ' في الرياض؟', 'معاينة مجانية مع إحضار الكتالوجات وأسعار مخفضة ومناسبة وضمان تنفيذ وتركيب.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: service.seoTitle,
    description: service.seoDescription,
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems), serviceSchema],
    content: content
  });
}

function renderGalleryPage(config, inlinedCss) {
  var heroBg = imgUrl('decor (1)_result.webp');
  var pagePath = '/gallery/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'معرض الأعمال', path: pagePath }
  ];

  var filterBtnsHtml =
    '<button type="button" class="filter-btn is-active" data-gallery-filter="all" aria-pressed="true">جميع الأعمال</button>\n' +
    config.services
      .map(function (srv) {
        return '<button type="button" class="filter-btn" data-gallery-filter="' + escapeHtml(srv.slug) + '" aria-pressed="false">' + escapeHtml(srv.shortTitle) + '</button>';
      })
      .join('\n');

  var allImagesHtml = config.services
    .map(function (srv) {
      return srv.images
        .map(function (img) {
          var url = imgUrl(img.file);
          return (
            '<article class="gallery-item" data-gallery-item="' + escapeHtml(srv.slug) + '">\n' +
            '  <button type="button" class="gallery-item-btn" data-lightbox-src="' + escapeHtml(url) + '" data-lightbox-alt="' + escapeHtml(img.alt) + '" aria-label="عرض ' + escapeHtml(img.alt) + '">\n' +
            '    <img src="' + escapeHtml(url) + '" alt="' + escapeHtml(img.alt) + '" width="480" height="360" loading="lazy" decoding="async" />\n' +
            '  </button>\n' +
            '  <div class="gallery-caption">' + escapeHtml(srv.shortTitle) + ' — ' + escapeHtml(img.alt) + '</div>\n' +
            '</article>'
          );
        })
        .join('\n');
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="min-height:280px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">معرض أعمال رونق ديزاين الرياض</h1>\n' +
    '    <p class="hero-subtitle">تصفح أعمالنا المصنّفة في الدهانات الداخلية والخارجية ورش الأبواب والديكورات والترميم وورق الجدران في الرياض.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="gallery-filters" role="group" aria-label="تصنيف الأعمال">\n' +
    '      ' + filterBtnsHtml + '\n' +
    '    </div>\n' +
    '    <div class="gallery-grid">\n' +
    '      ' + allImagesHtml + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'أعجبك أحد التصاميم؟ نحضر لك الكتالوجات مجاناً', 'تواصل معنا في الرياض لتحديد موعد المعاينة المجانية وأخذ المقاسات.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'معرض الأعمال المصنّف | ' + config.site.shortName,
    description: 'معرض أعمال الدهانات والديكورات والترميم وورق الجدران المنفذة في الرياض وشمال الرياض من رونق ديزاين الرياض.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderAboutPage(config, inlinedCss) {
  var heroBg = imgUrl('renovation-finishing (3)_result.webp');
  var pagePath = '/about/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'من نحن', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:280px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">من نحن — ' + escapeHtml(config.site.shortName) + '</h1>\n' +
    '    <p class="hero-subtitle">' + escapeHtml(config.site.description) + '</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="content-box" style="margin-bottom:26px;">\n' +
    '      <span class="section-kicker">خبرة وجودة ومصداقية</span>\n' +
    '      <h2 class="section-title">التزامنا في كل مشروع بالرياض</h2>\n' +
    '      <p style="color:var(--color-muted);margin:0;">في ' + escapeHtml(config.site.businessName) + ' نجمع بين الخبرة الميدانية الطويلة والدقة في التنفيذ والالتزام بالمواعيد، مع توفير معاينة مجانية وإحضار الكتالوجات إلى موقع العميل في كل أحياء الرياض وشمال الرياض، وتقديم ضمان تنفيذ وتركيب باستخدام أجود المواد الأصلية وبأسعار مناسبة ومعقولة.</p>\n' +
    '    </div>\n' +
    '    ' + renderFeaturesGrid(config.features) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'اطلب معاينتك المجانية اليوم', 'فريقنا جاهز لخدمتك في كل أحياء الرياض وشمال الرياض.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'من نحن ومميزاتنا | ' + config.site.shortName,
    description: 'تعرف على رونق ديزاين الرياض ومميزاتنا في تنفيذ الدهانات والديكورات والترميم وورق الجدران مع المعاينة المجانية وضمان التنفيذ والتركيب.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderContactPage(config, inlinedCss) {
  var heroBg = imgUrl('interior-painting-execution-7_result.webp');
  var pagePath = '/contact/';
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'اتصل بنا', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:260px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">اتصل بنا واحجز معاينة مجانية في الرياض</h1>\n' +
    '    <p class="hero-subtitle">نصلك أينما كنت في كل أحياء الرياض وشمال الرياض ومعنا الكتالوجات للمعاينة والاختيار.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container split-2">\n' +
    '    <div class="content-box" style="margin-bottom:20px;">\n' +
    '      <span class="section-kicker">قنوات التواصل المباشر</span>\n' +
    '      <h2 class="section-title" style="margin-bottom:14px;">تواصل معنا الآن</h2>\n' +
    '      <ul class="check-list" style="margin-bottom:20px;">\n' +
    '        <li><span class="check-list-icon">' + ICONS.phone + '</span><span><strong>الهاتف المباشر:</strong> <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;text-decoration:underline;">' + escapeHtml(config.contact.phoneDisplay) + '</a></span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.whatsapp + '</span><span><strong>الواتساب:</strong> <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" style="font-weight:800;color:var(--color-wa);text-decoration:underline;">مراسلة فورية عبر واتساب</a></span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.mapPin + '</span><span><strong>منطقة الخدمة:</strong> ' + escapeHtml(config.site.areasText) + '</span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.check + '</span><span><strong>المعاينة:</strong> معاينة مجانية مع إحضار الكتالوجات</span></li>\n' +
    '        <li><span class="check-list-icon">' + ICONS.shield + '</span><span><strong>الضمان:</strong> ' + escapeHtml(config.site.warranty) + '</span></li>\n' +
    '      </ul>\n' +
    '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">\n' +
    '        <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-gold">' + ICONS.phone + '<span>اتصال مباشر</span></a>\n' +
    '        <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>واتساب</span></a>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div>\n' +
    '      ' + partials.renderWhatsappForm({ config: config, formId: 'contact-wa-form', title: 'نموذج طلب معاينة مجانية سريع' }) + '\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'اتصل بنا والمعاينة المجانية | ' + config.site.shortName,
    description: 'تواصل مع رونق ديزاين الرياض عبر الهاتف أو الواتساب لحجز معاينة مجانية لأعمال الدهانات والديكورات والترميم وورق الجدران في الرياض.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderFaqPage(config, inlinedCss) {
  var heroBg = imgUrl('wallpaper (4)_result.webp');
  var pagePath = '/faq/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الأسئلة الشائعة', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:250px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">الأسئلة الشائعة</h1>\n' +
    '    <p class="hero-subtitle">إجابات واضحة حول المعاينة المجانية والكتالوجات والضمان وأسعار التنفيذ في الرياض.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    ' + renderFaqList(config.faqs) + '\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section section-cream">\n' +
    '  <div class="container">\n' +
    '    ' + partials.renderCtaBanner(config, 'لديك استفسار خاص بمشروعك؟', 'تواصل معنا هاتفياً أو عبر الواتساب وسنرد عليك فوراً.') + '\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الأسئلة الشائعة | ' + config.site.shortName,
    description: 'الأسئلة الشائعة حول خدمات رونق ديزاين الرياض في الدهانات والديكورات والترميم وورق الجدران بالرياض.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems), makeFaqSchema(config.faqs)],
    content: content
  });
}

function renderPrivacyPage(config, inlinedCss) {
  var heroBg = imgUrl('interior-painting-15_result.webp');
  var pagePath = '/privacy-policy/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'سياسة الخصوصية', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:220px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">سياسة الخصوصية</h1>\n' +
    '    <p class="hero-subtitle">نحترم خصوصية زوارنا وعملائنا في ' + escapeHtml(config.site.shortName) + '.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <h2>المعلومات التي تقدمها طواعية</h2>\n' +
    '      <p>عند استخدام نموذج طلب المعاينة المجانية وإرساله عبر الواتساب، يتم توجيه بياناتك (الاسم، رقم الجوال، الخدمة المطلوبة، الحي) مباشرة إلى محادثة الواتساب الخاصة بـ ' + escapeHtml(config.site.shortName) + ' دون تخزينها في قواعد بيانات خارجية غير مرخصة.</p>\n' +
    '      <h2>استخدام البيانات</h2>\n' +
    '      <p>تُستخدم بيانات التواصل حصرياً للرد على استفساراتك، وتحديد مواعيد المعاينة المجانية، وتقديم عروض الأسعار وتنفيذ الأعمال المطلوبة في الرياض، ولا يتم بيعها أو مشاركتها مع أي أطراف تسويقية أخرى.</p>\n' +
    '      <h2>قياس أداء الإعلانات</h2>\n' +
    '      <p>قد يستخدم الموقع أدوات قياس تحويلات إعلانات قوقل (Google Ads) لقياس نقرات أزرار الاتصال والواتساب وإرسال نموذج الطلب بهدف تحسين جودة الخدمة الإعلانية دون جمع بيانات حساسة عن الزائر.</p>\n' +
    '      <h2>التواصل بخصوص الخصوصية</h2>\n' +
    '      <p>لأي استفسار حول سياسة الخصوصية يمكنك التواصل معنا على الرقم: <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;">' + escapeHtml(config.contact.phoneDisplay) + '</a>.</p>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'سياسة الخصوصية | ' + config.site.shortName,
    description: 'سياسة الخصوصية لموقع ' + config.site.shortName + ' وكيفية التعامل مع بيانات طلبات المعاينة والتواصل.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderTermsPage(config, inlinedCss) {
  var heroBg = imgUrl('interior-painting-16_result.webp');
  var pagePath = '/terms/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الشروط والأحكام', path: pagePath }
  ];

  var content =
    '<section class="hero-section" style="min-height:220px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">الشروط والأحكام</h1>\n' +
    '    <p class="hero-subtitle">ضوابط تقديم الخدمات والمعاينة والضمان لدى ' + escapeHtml(config.site.shortName) + '.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <h2>المعاينة المجانية وتقديم السعر</h2>\n' +
    '      <p>نقدم خدمة المعاينة المجانية في الرياض لتقدير المساحات والخامات المطلوبة بدقة، ويُحدد السعر النهائي ومدة التنفيذ بوضوح مع العميل قبل المباشرة بالعمل.</p>\n' +
    '      <h2>الخامات ونظافة الموقع</h2>\n' +
    '      <p>نلتزم باستخدام المواد الأصلية المتفق عليها مع العميل وحماية الأثاث والأرضيات أثناء العمل وتسليم الموقع نظيفاً عند الانتهاء.</p>\n' +
    '      <h2>الضمان</h2>\n' +
    '      <p>تشمل أعمالنا ' + escapeHtml(config.site.warranty) + ' وفق نطاق العمل المتفق عليه عند التعاقد، مع استثناء أي أضرار ناتجة عن سوء الاستخدام أو تسربات أو تعديلات لاحقة من أطراف أخرى.</p>\n' +
    '      <h2>التواصل والاستفسارات</h2>\n' +
    '      <p>لأي استفسارات حول الشروط أو طلب معاينة، تواصل معنا على الرقم <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" dir="ltr" style="font-weight:800;">' + escapeHtml(config.contact.phoneDisplay) + '</a>.</p>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الشروط والأحكام | ' + config.site.shortName,
    description: 'الشروط والأحكام الخاصة بخدمات رونق ديزاين الرياض في الدهانات والديكورات والترميم وورق الجدران.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function renderSitemapPage(config, inlinedCss) {
  var heroBg = imgUrl('decor (3)_result.webp');
  var pagePath = '/sitemap/';
  var breadcrumbItems = [
    { name: 'الرئيسية', path: '/' },
    { name: 'خريطة الموقع', path: pagePath }
  ];

  var serviceLinks = config.services
    .map(function (srv) {
      return '<li><a href="/' + escapeHtml(srv.slug) + '/">' + escapeHtml(srv.title) + '</a></li>';
    })
    .join('\n');

  var content =
    '<section class="hero-section" style="min-height:220px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;">\n' +
    '    ' + renderBreadcrumbsHtml(breadcrumbItems) + '\n' +
    '    <h1 class="hero-title">خريطة الموقع</h1>\n' +
    '    <p class="hero-subtitle">فهرس كامل لجميع صفحات وخدمات ' + escapeHtml(config.site.shortName) + ' لتسهيل التصفح والأرشفة في محركات البحث.</p>\n' +
    '  </div>\n' +
    '</section>\n' +
    '<section class="section">\n' +
    '  <div class="container">\n' +
    '    <div class="prose-card">\n' +
    '      <div class="sitemap-links-grid">\n' +
    '        <div class="sitemap-group">\n' +
    '          <h3>الصفحات الرئيسية والتعريفية</h3>\n' +
    '          <ul>\n' +
    '            <li><a href="/">الصفحة الرئيسية</a></li>\n' +
    '            <li><a href="/gallery/">معرض الأعمال المصنّف</a></li>\n' +
    '            <li><a href="/about/">من نحن ومميزاتنا</a></li>\n' +
    '            <li><a href="/contact/">اتصل بنا والمعاينة المجانية</a></li>\n' +
    '            <li><a href="/faq/">الأسئلة الشائعة</a></li>\n' +
    '            <li><a href="/privacy-policy/">سياسة الخصوصية</a></li>\n' +
    '            <li><a href="/terms/">الشروط والأحكام</a></li>\n' +
    '          </ul>\n' +
    '        </div>\n' +
    '        <div class="sitemap-group">\n' +
    '          <h3>صفحات الخدمات المستقلة</h3>\n' +
    '          <ul>\n' +
    '            ' + serviceLinks + '\n' +
    '          </ul>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'خريطة الموقع | ' + config.site.shortName,
    description: 'خريطة الموقع الكاملة لجميع صفحات وخدمات رونق ديزاين الرياض لتسهيل الزحف والأرشفة.',
    canonicalPath: pagePath,
    activePath: pagePath,
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    extraSchema: [makeBreadcrumbSchema(config, breadcrumbItems)],
    content: content
  });
}

function render404Page(config, inlinedCss) {
  var heroBg = imgUrl('interior-painting-1_result.webp');
  var waUrl = buildWhatsappUrl(
    config.contact.whatsappNumber,
    config.contact.whatsappDefaultMessage + config.site.specialty
  );

  var content =
    '<section class="hero-section" style="min-height:420px;background-image:url(\'' + escapeHtml(heroBg) + '\')">\n' +
    '  <div class="container" style="position:relative;z-index:2;text-align:center;max-width:680px;">\n' +
    '    <div class="hero-badge">404 • الصفحة غير موجودة</div>\n' +
    '    <h1 class="hero-title">عذراً، لم يتم العثور على الصفحة المطلوبة</h1>\n' +
    '    <p class="hero-subtitle" style="margin-inline:auto;">قد يكون الرابط تغير أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو التواصل معنا مباشرة لطلب الخدمة.</p>\n' +
    '    <div class="hero-cta-row" style="justify-content:center;">\n' +
    '      <a href="/" class="btn btn-gold">العودة للرئيسية</a>\n' +
    '      <a href="tel:' + escapeHtml(config.contact.phoneTel) + '" class="btn btn-outline-light">' + ICONS.phone + '<span>اتصل ' + escapeHtml(config.contact.phoneDisplay) + '</span></a>\n' +
    '      <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">' + ICONS.whatsapp + '<span>واتساب</span></a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '</section>\n';

  return partials.renderLayout({
    config: config,
    title: 'الصفحة غير موجودة (404) | ' + config.site.shortName,
    description: 'الصفحة المطلوبة غير موجودة في موقع رونق ديزاين الرياض.',
    canonicalPath: '/404.html',
    activePath: '',
    heroBgUrl: heroBg,
    inlinedCss: inlinedCss,
    noindex: true,
    content: content
  });
}

module.exports = {
  renderHomePage: renderHomePage,
  renderServicePage: renderServicePage,
  renderGalleryPage: renderGalleryPage,
  renderAboutPage: renderAboutPage,
  renderContactPage: renderContactPage,
  renderFaqPage: renderFaqPage,
  renderPrivacyPage: renderPrivacyPage,
  renderTermsPage: renderTermsPage,
  renderSitemapPage: renderSitemapPage,
  render404Page: render404Page
};
