/* ============================================================
   display.js — renders expression, caret, result, flags, errors
   Exposes: CalcDisplay.init(), CalcDisplay.render(state)
   ============================================================ */
(function (global) {
  'use strict';

  var els = {};
  var lastExprKey = '';

  function q(id) { return document.getElementById(id); }

  function init() {
    els.expr = q('expr');
    els.caret = q('caret');
    els.result = q('result');
    els.error = q('error');
    els.memFlag = q('memFlag');
    els.secondFlag = q('secondFlag');
    els.angleFlag = q('angleFlag');
    els.copyBtn = q('copyBtn');
    els.display = q('display');

    if (els.copyBtn) {
      els.copyBtn.addEventListener('click', copyResult);
    }
    if (els.expr) {
      els.expr.addEventListener('click', function () {
        if (global.CalcKeyboard && global.CalcKeyboard.focus) global.CalcKeyboard.focus();
      });
    }
  }

  /* ---------- expression + caret ---------- */
  function renderExpression(state) {
    if (!els.expr) return;

    var atoms = state.atoms || [];
    var key = atoms.join('\u0001') + '|' + state.cursor;

    if (key !== lastExprKey) {
      lastExprKey = key;
      els.expr.textContent = '';

      for (var i = 0; i < atoms.length; i++) {
        var span = document.createElement('span');
        span.className = 'atom';
        span.textContent = atoms[i];
        els.expr.appendChild(span);
      }
    }

    positionCaret(state);
  }

  function positionCaret(state) {
    if (!els.caret || !els.expr) return;

    var spans = els.expr.children;
    var cursor = state.cursor || 0;
    var left = 0;
    var height = 24;

    if (spans.length === 0) {
      left = 0;
    } else if (cursor >= spans.length) {
      var last = spans[spans.length - 1];
      left = last.offsetLeft + last.offsetWidth;
      height = last.offsetHeight || height;
    } else {
      var at = spans[cursor];
      left = at.offsetLeft;
      height = at.offsetHeight || height;
    }

    els.caret.style.left = left + 'px';
    els.caret.style.height = Math.max(18, height) + 'px';
    els.caret.classList.toggle('on', document.activeElement === document.body ||
                                        document.activeElement === els.expr);

    /* keep the caret in view */
    var wrap = els.expr.parentNode;
    if (wrap) {
      var pad = 24;
      if (left < els.expr.scrollLeft + pad) {
        els.expr.scrollLeft = Math.max(0, left - pad);
      } else if (left > els.expr.scrollLeft + els.expr.clientWidth - pad) {
        els.expr.scrollLeft = left - els.expr.clientWidth + pad;
      }
    }
  }

  /* ---------- result ---------- */
  function renderResult(state) {
    if (!els.result) return;

    var text = '0';
    var cls = 'result';

    if (state.error) {
      text = state.error;
      cls += ' is-error';
    } else if (state.preview !== null && state.preview !== undefined && state.preview !== '') {
      text = state.preview;
      cls += ' is-preview';
    } else if (typeof state.result === 'number') {
      text = global.CalcFormatter ? global.CalcFormatter.formatGrouped(state.result) : String(state.result);
    }

    if (els.result.textContent !== text) els.result.textContent = text;
    els.result.className = cls;
  }

  /* ---------- error banner ---------- */
  function renderError(state) {
    if (!els.error) return;
    if (state.error) {
      els.error.textContent = state.error;
      els.error.hidden = false;
    } else {
      els.error.textContent = '';
      els.error.hidden = true;
    }
  }

  /* ---------- flags ---------- */
  function renderFlags(state) {
    if (els.memFlag) els.memFlag.hidden = !(state.memory && state.memory !== 0);
    if (els.secondFlag) els.secondFlag.hidden = !state.second;
    if (els.angleFlag) els.angleFlag.textContent = state.angleMode || 'DEG';
  }

  /* ---------- copy ---------- */
  function copyResult() {
    var text = els.result ? els.result.textContent : '';
    if (!text) return;

    function done() {
      if (global.CalcApp && global.CalcApp.toast) global.CalcApp.toast('Copied');
    }

    if (global.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }

    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) { /* ignore */ }
    }
  }

  function render(state) {
    renderExpression(state);
    renderResult(state);
    renderError(state);
    renderFlags(state);
  }

  global.CalcDisplay = {
    init: init,
    render: render,
    copyResult: copyResult
  };
})(typeof window !== 'undefined' ? window : globalThis);
