/* ============================================================
   memory.js — MC / MR / M+ / M- / MS
   Exposes: CalcMemory
   ============================================================ */
(function (global) {
  'use strict';

  var KEY = 'calc.memory';

  function store() {
    return global.CalcStore;
  }

  function read() {
    try {
      var raw = global.localStorage.getItem(KEY);
      var n = parseFloat(raw);
      return isFinite(n) ? n : 0;
    } catch (e) {
      return 0;
    }
  }

  function write(value) {
    var n = isFinite(value) ? value : 0;
    try {
      global.localStorage.setItem(KEY, String(n));
    } catch (e) { /* storage unavailable — keep in state only */ }
    store().set({ memory: n });
    return n;
  }

  function current() {
    var s = store().getState();
    return typeof s.memory === 'number' ? s.memory : 0;
  }

  /* value currently shown on the display (result or live preview) */
  function displayValue() {
    var s = store().getState();
    return typeof s.result === 'number' && isFinite(s.result) ? s.result : 0;
  }

  function clear() {
    write(0);
    return 0;
  }

  function recall() {
    return current();
  }

  function add() {
    return write(current() + displayValue());
  }

  function subtract() {
    return write(current() - displayValue());
  }

  function setValue() {
    return write(displayValue());
  }

  function load() {
    var n = read();
    store().set({ memory: n });
    return n;
  }

  function hasValue() {
    return current() !== 0;
  }

  global.CalcMemory = {
    load: load,
    clear: clear,
    recall: recall,
    add: add,
    subtract: subtract,
    setValue: setValue,
    current: current,
    hasValue: hasValue
  };
})(typeof window !== 'undefined' ? window : globalThis);
