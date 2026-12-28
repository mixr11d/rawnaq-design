'use strict';

var fs = require('fs');
var path = require('path');
var pages = require('../src/templates/pages');

var ROOT_DIR = path.resolve(__dirname, '..');
var DIST_DIR = path.join(ROOT_DIR, 'dist');
var CONFIG_PATH = path.join(ROOT_DIR, 'src', 'data', 'site-config.json');
var CSS_PATH = path.join(ROOT_DIR, 'src', 'assets', 'css', 'styles.css');
var JS_SRC_DIR = path.join(ROOT_DIR, 'src', 'assets', 'js');
var IMAGES_SRC_DIR = path.join(ROOT_DIR, 'images');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function copyDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  ensureDir(destDir);
  var entries = fs.readdirSync(srcDir, { withFileTypes: true });
  entries.forEach(function (entry) {
    var srcPath = path.join(srcDir, entry.name);
    var destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}

function writePage(routePath, htmlContent) {
  var cleanRoute = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  var targetFile;
  if (!cleanRoute) {
    targetFile = path.join(DIST_DIR, 'index.html');
  } else if (cleanRoute.endsWith('.html')) {
    targetFile = path.join(DIST_DIR, cleanRoute);
  } else {
    targetFile = path.join(DIST_DIR, cleanRoute, 'index.html');
  }
  ensureDir(path.dirname(targetFile));
  fs.writeFileSync(targetFile, htmlContent, 'utf8');
}

function build() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('Missing site-config.json at ' + CONFIG_PATH);
  }

  var config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  var rawCss = fs.readFileSync(CSS_PATH, 'utf8');
  var inlinedCss = minifyCss(rawCss);

  // Clean and prepare dist/
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  ensureDir(DIST_DIR);

  // Copy JS assets
  copyDirectory(JS_SRC_DIR, path.join(DIST_DIR, 'assets', 'js'));

  // Copy images/ directory and verify expected images
  if (fs.existsSync(IMAGES_SRC_DIR)) {
    copyDirectory(IMAGES_SRC_DIR, path.join(DIST_DIR, 'images'));
  } else {
    console.warn('[WARN] images/ directory not found at: ' + IMAGES_SRC_DIR);
  }

  // Verify logo & service images presence
  var logoPath = path.join(IMAGES_SRC_DIR, config.site.logo);
  if (!fs.existsSync(logoPath)) {
    console.warn('[WARN] Logo image not found: images/' + config.site.logo);
  }

  config.services.forEach(function (srv) {
    [srv.heroImage, srv.cardImage].forEach(function (imgFile) {
      if (!fs.existsSync(path.join(IMAGES_SRC_DIR, imgFile))) {
        console.warn('[WARN] Service image missing: images/' + imgFile);
      }
    });
    srv.images.forEach(function (imgObj) {
      if (!fs.existsSync(path.join(IMAGES_SRC_DIR, imgObj.file))) {
        console.warn('[WARN] Gallery image missing: images/' + imgObj.file);
      }
    });
  });

  // Copy OG image (checks project root first, then images/) to dist root
  var ogFileName = config.site.ogImageSource;
  var ogRootCandidate = path.join(ROOT_DIR, ogFileName);
  var ogImagesCandidate = path.join(IMAGES_SRC_DIR, ogFileName);
  var foundOgSource = fs.existsSync(ogRootCandidate)
    ? ogRootCandidate
    : fs.existsSync(ogImagesCandidate)
      ? ogImagesCandidate
      : '';

  if (foundOgSource) {
    var publicOgTarget = path.join(DIST_DIR, config.site.ogImagePublicPath.replace(/^\/+/, ''));
    fs.copyFileSync(foundOgSource, publicOgTarget);
    fs.copyFileSync(foundOgSource, path.join(DIST_DIR, ogFileName));
  } else {
    console.warn(
      '[WARN] OG image "' +
        ogFileName +
        '" was NOT found in project root or images/. WhatsApp preview image may not load until provided.'
    );
  }

  // Build HTML Pages (Directory-based Clean URLs)
  var indexableRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/gallery/', priority: '0.8', changefreq: 'weekly' },
    { path: '/about/', priority: '0.7', changefreq: 'monthly' },
    { path: '/contact/', priority: '0.9', changefreq: 'monthly' },
    { path: '/faq/', priority: '0.7', changefreq: 'monthly' },
    { path: '/privacy-policy/', priority: '0.4', changefreq: 'yearly' },
    { path: '/terms/', priority: '0.4', changefreq: 'yearly' },
    { path: '/sitemap/', priority: '0.5', changefreq: 'monthly' }
  ];

  writePage('/', pages.renderHomePage(config, inlinedCss));
  writePage('/gallery/', pages.renderGalleryPage(config, inlinedCss));
  writePage('/about/', pages.renderAboutPage(config, inlinedCss));
  writePage('/contact/', pages.renderContactPage(config, inlinedCss));
  writePage('/faq/', pages.renderFaqPage(config, inlinedCss));
  writePage('/privacy-policy/', pages.renderPrivacyPage(config, inlinedCss));
  writePage('/terms/', pages.renderTermsPage(config, inlinedCss));
  writePage('/sitemap/', pages.renderSitemapPage(config, inlinedCss));

  config.services.forEach(function (srv) {
    var route = '/' + srv.slug + '/';
    writePage(route, pages.renderServicePage(config, srv, inlinedCss));
    indexableRoutes.push({ path: route, priority: '0.9', changefreq: 'weekly' });
  });

  // 404 Page (excluded from sitemap.xml)
  writePage('/404.html', pages.render404Page(config, inlinedCss));

  // Generate sitemap.xml
  var baseDomain = String(config.site.domain || '').replace(/\/+$/, '');
  var today = new Date().toISOString().split('T')[0];
  var sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexableRoutes
      .map(function (item) {
        return (
          '  <url>\n' +
          '    <loc>' + baseDomain + item.path + '</loc>\n' +
          '    <lastmod>' + today + '</lastmod>\n' +
          '    <changefreq>' + item.changefreq + '</changefreq>\n' +
          '    <priority>' + item.priority + '</priority>\n' +
          '  </url>'
        );
      })
      .join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Generate robots.txt
  var robotsTxt =
    'User-agent: *\n' +
    'Allow: /\n\n' +
    'Sitemap: ' + baseDomain + '/sitemap.xml\n';
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // Generate _redirects for Cloudflare Pages (normalizes .html legacy URLs to clean directories)
  var redirectsLines = [
    '/index.html / 301',
    '/gallery.html /gallery/ 301',
    '/about.html /about/ 301',
    '/contact.html /contact/ 301',
    '/faq.html /faq/ 301',
    '/privacy-policy.html /privacy-policy/ 301',
    '/terms.html /terms/ 301',
    '/sitemap.html /sitemap/ 301'
  ];
  config.services.forEach(function (srv) {
    redirectsLines.push('/' + srv.slug + '.html /' + srv.slug + '/ 301');
  });
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirectsLines.join('\n') + '\n', 'utf8');

  // Generate _headers for Cloudflare Pages Edge CDN caching & security
  var headersContent =
    '/images/*\n' +
    '  Cache-Control: public, max-age=31536000, immutable\n\n' +
    '/assets/*\n' +
    '  Cache-Control: public, max-age=31536000, immutable\n\n' +
    '/og-image.jpeg\n' +
    '  Cache-Control: public, max-age=604800\n\n' +
    '/*\n' +
    '  X-Content-Type-Options: nosniff\n' +
    '  Referrer-Policy: strict-origin-when-cross-origin\n' +
    '  X-Frame-Options: SAMEORIGIN\n';
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf8');

  console.log('[BUILD] Successfully generated ' + (indexableRoutes.length + 1) + ' HTML pages + SEO/CDN files in dist/');
}

build();
