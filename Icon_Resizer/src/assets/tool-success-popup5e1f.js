/* NasrTech tools: inline "next step" card.
   GENERATED FILE — edit assets/tool-success-popup.template.js and re-run
   scripts/build_tool_popup.py. Editing the built file directly gets overwritten.

   When a visitor has what they came for (a download, or a copy of the result),
   a small card appears under the tool listing up to three tools from the same
   group, in the order the job usually continues (Play icon -> feature graphic
   -> privacy policy). It is part of the page: no overlay, no modal, nothing
   to dismiss before carrying on, and focus is never moved.

   Plain links only. No requests, no storage, no cookies, no tracking.
   (The file keeps its old name so existing <script> tags still resolve; the
   full-screen popup and its "Your code" block were removed on 2026-10-01.) */
(function () {
  'use strict';

  // [{u: path, n: name, h: one-line hint, g: group}] in catalogue order
  var TOOLS = [{"u":"/tools/google-play-icon-resizer/","n":"Google Play Icon Resizer","h":"512 × 512 PNG for the store listing","g":"publish"},{"u":"/tools/google-play-feature-graphic-resizer/","n":"Feature Graphic Resizer","h":"1024 × 500 banner with no alpha channel","g":"publish"},{"u":"/tools/app-icon-resizer/","n":"App Icon Resizer","h":"1024 × 1024 icon plus the Android launcher sizes","g":"publish"},{"u":"/tools/google-play-privacy-policy-generator/","n":"Google Play Privacy Policy","h":"The privacy policy URL every Play listing needs","g":"publish"},{"u":"/tools/app-data-deletion-policy-generator/","n":"Account Deletion Page","h":"The delete-account URL for the Data safety form","g":"publish"},{"u":"/tools/privacy-policy-generator/","n":"Privacy Policy Generator","h":"One policy for Android, iOS and a website","g":"publish"},{"u":"/tools/app-store-privacy-policy-generator/","n":"App Store Privacy Policy","h":"iOS policy with privacy-label notes","g":"publish"},{"u":"/tools/admob-privacy-policy-generator/","n":"AdMob Privacy Policy","h":"Covers ads and the advertising ID","g":"publish"},{"u":"/tools/facebook-link-preview-generator/","n":"Facebook Link Preview","h":"Open Graph tags and the card they produce","g":"share"},{"u":"/tools/twitter-card-generator/","n":"X (Twitter) Card Generator","h":"twitter: tags with a card preview","g":"share"},{"u":"/tools/meta-tag-generator/","n":"Meta Tag Generator","h":"Title, description and social tags in one block","g":"share"},{"u":"/tools/seo-checker/","n":"SEO Checker","h":"Read a live URL and list what is missing","g":"share"},{"u":"/tools/sitemap-generator/","n":"Sitemap Generator","h":"sitemap.xml, an HTML sitemap and robots.txt","g":"share"},{"u":"/tools/resize-image/","n":"Resize Image","h":"Exact pixels, a percentage or a preset","g":"images"},{"u":"/image-compressor/","n":"Image Compressor","h":"Smaller JPG, PNG or WebP, or a target size in KB","g":"images"},{"u":"/tools/image-format-converter/","n":"Image Format Converter","h":"PNG, JPG and WebP in either direction","g":"images"},{"u":"/tools/video-repair/","n":"Video Repair Online","h":"Fix an MP4 or MOV that won't play","g":"images"},{"u":"/docflow/tools/","n":"PDF & Image Tools","h":"Images to PDF, merge and split","g":"images"},{"u":"/tools/qr-code-generator/","n":"QR Code Generator","h":"Links, Wi-Fi, WhatsApp and contact cards","g":"utilities"},{"u":"/tools/color-converter/","n":"Color Converter","h":"HEX, RGB, HSL, HSV, CMYK and OKLCH","g":"utilities"},{"u":"/tools/hex-to-oklch/","n":"HEX to OKLCH","h":"oklch() values with L, C and H sliders","g":"utilities"},{"u":"/tools/password-generator/","n":"Password Generator","h":"Random passwords and passphrases","g":"utilities"},{"u":"/tools/random-pin-generator/","n":"Random PIN Generator","h":"4 to 12 digit codes","g":"utilities"},{"u":"/tools/word-counter/","n":"Word Counter","h":"Words, characters and platform limits","g":"utilities"},{"u":"/tools/case-converter/","n":"Case Converter","h":"UPPER, lower, Title, camelCase and slug","g":"utilities"}];

  function herePath() {
    var p = location.pathname.replace(/index\.html?$/i, '');
    return p.charAt(p.length - 1) === '/' ? p : p + '/';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* The tools that follow this one inside its own group, wrapping round.
     A page that is not in the catalogue gets no card at all. */
  function nextTools(max) {
    var here = herePath(), at = -1, i;
    for (i = 0; i < TOOLS.length; i++) if (TOOLS[i].u === here) { at = i; break; }
    if (at < 0) return [];
    var out = [];
    for (i = 1; i < TOOLS.length && out.length < max; i++) {
      var t = TOOLS[(at + i) % TOOLS.length];
      if (t.g === TOOLS[at].g) out.push(t);
    }
    return out;
  }

  var shown = false;

  function show() {
    if (shown) return;
    var list = nextTools(3);
    if (!list.length) return;
    var mount = document.getElementById('tlNext');
    if (!mount) {
      var ws = document.querySelector('.workspace');
      if (!ws || !ws.parentNode) return;
      mount = document.createElement('aside');
      mount.id = 'tlNext';
      mount.className = 'tl-next';
      ws.parentNode.insertBefore(mount, ws.nextSibling);
    }
    shown = true;
    mount.setAttribute('aria-label', 'Next step');
    mount.innerHTML =
      '<div class="tl-next-head"><h2>Next step</h2>' +
        '<button type="button" class="tl-next-x" aria-label="Hide suggestions">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
        '</button></div>' +
      '<ul>' + list.map(function (t) {
        return '<li><a href="' + esc(t.u) + '"><b>' + esc(t.n) + '</b><span>' + esc(t.h) + '</span></a></li>';
      }).join('') + '</ul>';
    mount.hidden = false;
    mount.querySelector('.tl-next-x').addEventListener('click', function () { mount.hidden = true; });
  }

  /* The trigger is the result, not any click: an explicit download element, a
     control marked data-success-trigger, or a control that says "download". */
  function isResultControl(el) {
    if (el.hasAttribute('data-success-trigger')) return true;
    if (el.matches('a[download]')) return true;
    var hay = [
      el.id || '',
      String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || ''),
      el.getAttribute('aria-label') || '',
      el.getAttribute('title') || '',
      (el.textContent || '').slice(0, 60)
    ].join(' ');
    return /download/i.test(hay);
  }

  document.addEventListener('click', function (ev) {
    if (shown) return;
    var t = ev.target && ev.target.closest && ev.target.closest('a, button, input[type=submit], [data-success-trigger]');
    if (!t || t.disabled) return;
    if (t.closest('.tl-next')) return;
    if (!isResultControl(t)) return;
    setTimeout(show, 700);            // a beat, so the download or copy lands first
  }, true);
})();
