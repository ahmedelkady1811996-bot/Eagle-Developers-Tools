/* ============================================================
   history.js — calculation history + localStorage persistence
   Exposes: CalcHistory
   ============================================================ */
(function (global) {
  'use strict';

  var KEY = 'calc.history';
  var MAX = 50;

  function store() {
    return global.CalcStore;
  }

  function readRaw() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeRaw(list) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(list));
    } catch (e) { /* storage unavailable */ }
  }

  function sanitize(entry) {
    if (!entry || typeof entry !== 'object') return null;
    var expr = typeof entry.expr === 'string' ? entry.expr : '';
    var result = typeof entry.result === 'number' && isFinite(entry.result) ? entry.result : null;
    if (!expr || result === null) return null;
    return { expr: expr, result: result, at: entry.at || Date.now() };
  }

  function load() {
    var list = readRaw().map(sanitize).filter(Boolean).slice(0, MAX);
    store().set({ history: list });
    return list;
  }

  function all() {
    var s = store().getState();
    return Array.isArray(s.history) ? s.history : [];
  }

  function push(expr, result) {
    if (!expr || typeof result !== 'number' || !isFinite(result)) return all();

    var list = all().slice();
    var last = list[0];

    /* avoid duplicate consecutive entries */
    if (last && last.expr === expr && last.result === result) return list;

    list.unshift({ expr: expr, result: result, at: Date.now() });
    if (list.length > MAX) list = list.slice(0, MAX);

    writeRaw(list);
    store().set({ history: list });
    return list;
  }

  function clear() {
    writeRaw([]);
    store().set({ history: [] });
    return [];
  }

  function removeAt(index) {
    var list = all().slice();
    if (index < 0 || index >= list.length) return list;
    list.splice(index, 1);
    writeRaw(list);
    store().set({ history: list });
    return list;
  }

  function count() {
    return all().length;
  }

  global.CalcHistory = {
    load: load,
    all: all,
    push: push,
    clear: clear,
    removeAt: removeAt,
    count: count
  };
})(typeof window !== 'undefined' ? window : globalThis);
