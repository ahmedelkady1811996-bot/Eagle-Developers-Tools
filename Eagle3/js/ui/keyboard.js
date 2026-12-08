/* ============================================================
   keyboard.js — physical keyboard -> same actions as on-screen keys
   Exposes: CalcKeypad-like API: CalcKeyboard.init(), .focus()
   ============================================================ */
(function (global) {
  'use strict';

  var S = global.CalcStore;

  /* character -> key id understood by CalcKeypad.handleKey */
  var CHAR_MAP = {
    '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
    '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
    '.': '.', ',': '.',
    '+': '+', '-': '-', '*': '*', '/': '/', '^': '^', '%': '%',
    '(': '(', ')': ')', '!': 'fact',
    'x': '*', 'X': '*'
  };

  /* single-letter shortcuts for functions */
  var LETTER_MAP = {
    s: 'sin', c: 'cos', t: 'tan',
    l: 'log', n: 'ln', r: 'sqrt',
    p: 'pi', e: 'e'
  };

  function init() {
    document.addEventListener('keydown', onKeyDown);
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || el.isContentEditable;
  }

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;

    var key = event.key;

    /* ---- navigation / editing ---- */
    if (key === 'Enter' || key === '=') {
      event.preventDefault();
      if (global.CalcApp && global.CalcApp.commit) global.CalcApp.commit();
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      S.backspace();
      return;
    }
    if (key === 'Delete') {
      event.preventDefault();
      S.deleteForward();
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      S.clearAll();
      return;
    }
    if (key === 'ArrowLeft') {
      event.preventDefault();
      S.moveCursor(-1);
      return;
    }
    if (key === 'ArrowRight') {
      event.preventDefault();
      S.moveCursor(1);
      return;
    }
    if (key === 'Home') {
      event.preventDefault();
      S.setCursor(0);
      return;
    }
    if (key === 'End') {
      event.preventDefault();
      S.setCursor(S.getState().atoms.length);
      return;
    }

    /* ---- direct characters ---- */
    if (Object.prototype.hasOwnProperty.call(CHAR_MAP, key)) {
      event.preventDefault();
      global.CalcKeypad.handleKey(CHAR_MAP[key]);
      return;
    }

    /* ---- letter shortcuts (only when the expression is empty or after an operator) ---- */
    var lower = key.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(LETTER_MAP, lower)) {
      var state = S.getState();
      var prev = state.cursor > 0 ? state.atoms[state.cursor - 1] : null;
      var atBoundary = prev === null || /[+\-*/^%(]$/.test(prev);
      if (!atBoundary) return;
      event.preventDefault();
      global.CalcKeypad.handleKey(LETTER_MAP[lower]);
    }
  }

  function focus() {
    var expr = document.getElementById('expr');
    if (expr && expr.focus) expr.focus();
  }

  global.CalcKeyboard = {
    init: init,
    focus: focus
  };
})(typeof window !== 'undefined' ? window : globalThis);
