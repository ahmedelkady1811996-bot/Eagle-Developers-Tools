/* ============================================================
   theme.js — light / dark toggle, persisted
   Exposes: CalcTheme.init(), .toggle(), .apply(name)
   ============================================================ */
(function (global) {
  'use strict';

  var KEY = 'calc.theme';
  var current = 'dark';

  function read() {
    try {
      var saved = global.localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) { /* ignore */ }
    try {
      if (global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
    } catch (e) { /* ignore */ }
    return 'dark';
  }

  function apply(name) {
    current = name === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = current;

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', current === 'light' ? '#eef2f9' : '#070b14');

    var btn = document.getElementById('themeBtn');
    if (btn) {
      btn.setAttribute('aria-label',
        current === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      btn.textContent = current === 'light' ? '☀' : '◐';
    }

    if (global.CalcStore) global.CalcStore.set({ theme: current });
    return current;
  }

  function save(name) {
    try {
      global.localStorage.setItem(KEY, name);
    } catch (e) { /* ignore */ }
  }

  function toggle() {
    var next = current === 'light' ? 'dark' : 'light';
    apply(next);
    save(next);
    return next;
  }

  function init() {
    apply(read());
    var btn = document.getElementById('themeBtn');
    if (btn) btn.addEventListener('click', toggle);
  }

  global.CalcTheme = {
    init: init,
    apply: apply,
    toggle: toggle,
    current: function () { return current; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
