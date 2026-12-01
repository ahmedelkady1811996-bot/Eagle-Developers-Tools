/* NasrTech funnel tracking (GA4, G-YRPLD0YQ45) — one file for the blog, tool and product pages.
 *
 * Events (all carry page_type and page_lang):
 *   product_link_click  any click that leads to a product: our product pages, Gumroad,
 *                       Google Play, Microsoft Store.  product, dest, placement, link_text
 *   page_engaged        30 s and 90 s of visible time on the page.  seconds
 *   page_scroll         25 / 50 / 75 / 100 % of the page read.  percent
 * Gumroad links get ?ga_cid=<GA client id> so a sale can be joined back to the visit later.
 * Pages may set <body data-page-type="..."> and links data-placement="..." to label themselves.
 */
(function () {
  'use strict';
  var GA_ID = 'G-YRPLD0YQ45';
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  function send(name, params) { try { window.gtag('event', name, params); } catch (e) {} }

  var path = location.pathname;
  var lang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2);
  var pageType = (document.body && document.body.getAttribute('data-page-type')) ||
    (/^\/(ar\/|fr\/)?blog\/category\//.test(path) ? 'blog_category'
      : /^\/(ar\/|fr\/)?blog\/?$/.test(path) ? 'blog_index'
      : /^\/(ar\/|fr\/)?blog\//.test(path) ? 'blog_article'
      : /^\/(ar\/)?tools\/(video-repair|3d-anatomy|website-to-app)\//.test(path) ? 'paid_tool'
      : /^\/(ar\/)?tools\//.test(path) ? 'free_tool'
      : path === '/' ? 'home' : 'product_or_page');

  // Product a link points to, from its URL. Unknown links are not tracked.
  var PRODUCTS = [
    [/\/animkit(\/|$|\.html|-redeem)/, 'animkit'], [/gumroad\.com\/l\/(animkit|animkit-lt|ankmo)(|$)/i, 'animkit'],
    [/gumroad\.com\/l\/wotjx/i, 'mixamo_retargeter'], [/gumroad\.com\/l\/storekit/i, 'store_kit'],
    [/gumroad\.com\/l\/app-maker/i, 'website_to_app'],
    [/\/store-kit(\/|$)/, 'store_kit'],
    [/\/tools\/video-repair(\/|$)/, 'video_repair_online'], [/\/videorepair-windows(\/|$)/, 'video_repair_windows'],
    [/\/videorepair(\/|$)/, 'video_repair_android'], [/com\.nasr\.videorepair/, 'video_repair_android'],
    [/9PFTHSTBH4Z1/i, 'video_repair_windows'], [/gumroad\.com\/l\/video-repair/i, 'video_repair_online'],
    [/\/tools\/3d-anatomy(\/|$)/, 'anatomy_online'], [/gumroad\.com\/l\/anatomy/i, 'anatomy_online'],
    [/\/anatomy3d(\/|$)/, 'anatomy_android'],
    [/\/tools\/website-to-app(\/|$)/, 'website_to_app'], [/\/appmaker(\/|$)/, 'app_maker'],
    [/\/docflow\/tools(\/|$)/, 'docflow_web_tools'], [/\/docflow(\/|$)/, 'docflow'], [/com\.docflow\.scanner/, 'docflow'],
    [/\/mediarescue(\/|$)/, 'media_rescue'], [/\/rawtojpg(\/|$)/, 'raw_to_jpg'],
    [/\/tempnumber(\/|$)/, 'temp_number'], [/\/gallerycleaner(\/|$)/, 'gallery_cleaner'],
    [/\/phototoolkit(\/|$)/, 'photo_toolkit'], [/\/cvmaker(\/|$)/, 'cv_maker'],
    [/\/pullwise(\/|$)/, 'pullwise'], [/com\.nasr\.card_scanner/, 'pullwise'],
    [/play\.google\.com\/store\/apps\/details\?id=([\w.]+)/, 'play:$1'],
    [/gumroad\.com\/l\/([\w-]+)/i, 'gumroad:$1'],
  ];
  function productOf(url) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      var m = PRODUCTS[i][0].exec(url);
      if (m) return PRODUCTS[i][1].replace('$1', m[1] || '');
    }
    return '';
  }
  function destOf(u) {
    var h = u.hostname;
    if (/gumroad\.com$/.test(h)) return 'gumroad';
    if (h === 'play.google.com') return 'google_play';
    if (/microsoft\.com$/.test(h)) return 'microsoft_store';
    return h === location.hostname || /(^|\.)nasrtech\.dev$/.test(h) ? 'site_page' : 'other';
  }
  function placementOf(a) {
    var tagged = a.closest('[data-placement]');
    if (tagged) return tagged.getAttribute('data-placement');
    if (a.closest('.product-cta, .cta-box, [class*="cta"]')) return 'cta_box';
    if (a.closest('header, .nt-header')) return 'header';
    if (a.closest('footer, .nt-footer')) return 'footer';
    if (a.closest('article, .post-body, main')) return 'in_content';
    return 'other';
  }
  function gaClientId(cb) {
    try { window.gtag('get', GA_ID, 'client_id', function (id) { cb(id || ''); }); } catch (e) { cb(''); }
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
    var product = productOf(u.href);
    if (!product) return;
    var dest = destOf(u);
    // Same-page anchors and links to the page we're on are not funnel steps.
    if (dest === 'site_page' && u.pathname.replace(/\/$/, '') === path.replace(/\/$/, '')) return;
    send('product_link_click', {
      product: product, dest: dest, placement: placementOf(a), page_type: pageType, page_lang: lang,
      link_text: (a.textContent || '').trim().slice(0, 80), link_url: u.href.slice(0, 300),
    });
    if (dest === 'gumroad' && !u.searchParams.has('ga_cid')) {
      gaClientId(function (cid) { if (cid) { u.searchParams.set('ga_cid', cid); a.href = u.href; } });
    }
  }, true);

  // Visible time on the page (pauses while the tab is hidden).
  var visible = 0, marks = [30, 90], last = Date.now();
  setInterval(function () {
    var now = Date.now();
    if (document.visibilityState === 'visible') visible += (now - last) / 1000;
    last = now;
    while (marks.length && visible >= marks[0]) {
      send('page_engaged', { seconds: marks.shift(), page_type: pageType, page_lang: lang });
    }
  }, 5000);

  // Read depth.
  var depths = [25, 50, 75, 100];
  function onScroll() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var pct = Math.min(100, Math.round((window.scrollY / max) * 100));
    while (depths.length && pct >= depths[0]) {
      send('page_scroll', { percent: depths.shift(), page_type: pageType, page_lang: lang });
    }
    if (!depths.length) window.removeEventListener('scroll', onScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// Signed-in customer: show their first name instead of "Sign in" (hint stored by /account/, no Firebase here)
(function () {
  var u = null;
  try { u = JSON.parse(localStorage.getItem('nt_user') || 'null'); } catch (e) {}
  var a = document.querySelector('a.nt-acct');
  if (!u || !u.name || !a) return;
  var first = String(u.name).trim().split(/\s+/)[0].slice(0, 16);
  if (!first) return;
  var av = document.createElement('i');
  av.textContent = first.charAt(0).toUpperCase();
  av.setAttribute('aria-hidden', 'true');
  av.style.cssText = 'display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#06121f;color:#4aa8ff;font-style:normal;font-weight:800;font-size:.72rem;line-height:1';
  var label = document.createElement('span');
  label.textContent = first;
  a.textContent = '';
  a.append(av, label);
  a.setAttribute('aria-label', 'My account: ' + first);
  a.title = String(u.name).slice(0, 60);
})();
