/* ===== Eagle Notes — theme, language, direction ===== */
(function (global) {
  'use strict';

  var Theme = {
    init: function () {
      var s = Store.settings;
      Theme.applyTheme(s.theme || 'dark');
      Theme.applyDir(s.dir || 'rtl');
      I18N.setLang(s.lang || 'ar');
      Theme.syncButtons();
    },

    applyTheme: function (theme) {
      document.documentElement.setAttribute('data-theme', theme);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'light' ? '#eef2f8' : '#0b0f14');
      var btn = document.getElementById('btnTheme');
      if (btn) btn.textContent = theme === 'light' ? '☀️' : '🌙';
    },

    toggleTheme: function () {
      var next = (Store.settings.theme === 'light') ? 'dark' : 'light';
      Store.setSetting('theme', next);
      Theme.applyTheme(next);
      Theme.syncButtons();
      return next;
    },

    applyDir: function (dir) {
      document.documentElement.setAttribute('dir', dir);
      var btn = document.getElementById('btnDir');
      if (btn) btn.textContent = dir === 'rtl' ? 'RTL' : 'LTR';
    },

    toggleDir: function () {
      var next = (Store.settings.dir === 'rtl') ? 'ltr' : 'rtl';
      Store.setSetting('dir', next);
      Theme.applyDir(next);
      return next;
    },

    toggleLang: function () {
      var next = (Store.settings.lang === 'ar') ? 'en' : 'ar';
      Store.setSetting('lang', next);
      I18N.setLang(next);
      Theme.syncButtons();
      return next;
    },

    syncButtons: function () {
      var t = document.getElementById('btnTheme');
      if (t) t.textContent = Store.settings.theme === 'light' ? '☀️' : '🌙';
      var l = document.getElementById('btnLang');
      if (l) l.textContent = I18N.t('langLabel');
      var d = document.getElementById('btnDir');
      if (d) d.textContent = I18N.t('dirLabel');
    }
  };

  global.Theme = Theme;
})(window);
