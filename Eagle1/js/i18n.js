/* ============================================================
   Books Maker — i18n.js  (ar / en / fr / es)
   ============================================================ */
(function (global) {
  'use strict';

  /* dictionaries live in i18n-dict.js (Arabic + English only) */
  const DICT = global.I18N_DICT || { ar: {}, en: {} };

  const LANGS = [
    { code: 'ar', label: 'العربية', dir: 'rtl', short: 'AR' },
    { code: 'en', label: 'English', dir: 'ltr', short: 'EN' }
  ];

  let current = 'ar';

  const I18N = {
    LANGS,
    get lang() { return current; },
    dir(code) { const l = LANGS.find(x => x.code === (code || current)); return l ? l.dir : 'ltr'; },
    set(code) {
      if (!DICT[code]) code = 'en';
      current = code;
      const dir = I18N.dir(code);
      document.documentElement.lang = code;
      document.documentElement.dir = dir;
      document.body.dir = dir;
      const app = document.getElementById('app');
      if (app) app.dir = dir;
      I18N.apply();
      return code;
    },
    t(key, fallback) {
      const d = DICT[current] || DICT.en;
      if (d && d[key] != null) return d[key];
      if (DICT.en[key] != null) return DICT.en[key];
      return fallback != null ? fallback : key;
    },
    apply(root) {
      const scope = root || document;
      scope.querySelectorAll('[data-i18n]').forEach(n => {
        const k = n.getAttribute('data-i18n');
        const v = I18N.t(k, null);
        if (v != null && v !== k) n.textContent = v;
      });
      scope.querySelectorAll('[data-i18n-ph]').forEach(n => {
        const k = n.getAttribute('data-i18n-ph');
        const v = I18N.t(k, null);
        if (v != null && v !== k) n.setAttribute('placeholder', v);
      });
      scope.querySelectorAll('[data-i18n-title]').forEach(n => {
        const k = n.getAttribute('data-i18n-title');
        const v = I18N.t(k, null);
        if (v != null && v !== k) n.setAttribute('title', v);
      });
    },
    next() {
      const i = LANGS.findIndex(l => l.code === current);
      return LANGS[(i + 1) % LANGS.length].code;
    }
  };

  global.I18N = I18N;
  global.t = (k, f) => I18N.t(k, f);
})(window);
