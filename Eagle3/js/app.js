/* ============================================================
   app.js — bootstrap: load persisted state, mount modules, render
   Exposes: CalcApp.commit(), CalcApp.toast(), CalcApp.refresh()
   ============================================================ */
(function (global) {
  'use strict';

  var S = global.CalcStore;
  var booted = false;
  var toastEl = null;
  var toastTimer = null;

  /* ---------- preview ---------- */
  function computePreview() {
    var state = S.getState();
    var text = S.getExpression();
    var preview = null;

    if (text && text.trim()) {
      try {
        var ast = global.CalcParser.parse(text);
        var value = global.CalcEvaluator.evaluate(ast, {
          angleMode: state.angleMode,
          ans: state.result
        });
        if (isFinite(value)) preview = global.CalcFormatter.preview(value);
      } catch (err) {
        preview = null; /* incomplete input is normal while typing */
      }
    }

    /* direct mutation: no emit, so we never loop */
    state.preview = preview;
    return preview;
  }

  function refresh() {
    computePreview();
    var state = S.getState();
    global.CalcDisplay.render(state);
    global.CalcHistoryPanel.render(state);
  }

  /* ---------- commit (=) ---------- */
  function commit() {
    var state = S.getState();
    var text = S.getExpression();

    if (!text || !text.trim()) return;

    try {
      var ast = global.CalcParser.parse(text);
      var value = global.CalcEvaluator.evaluate(ast, {
        angleMode: state.angleMode,
        ans: state.result
      });

      if (!isFinite(value)) throw new Error('Result is infinite');

      S.set({ result: value, error: null, atoms: [], cursor: 0 });
      global.CalcHistory.push(text, value);
      toast('= ' + global.CalcFormatter.formatGrouped(value));
    } catch (err) {
      var message = err && err.message ? err.message : 'Invalid expression';
      S.set({ error: message });
    }
  }

  /* ---------- toast ---------- */
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 1400);
  }

  /* ---------- boot ---------- */
  function boot() {
    if (booted) return;
    booted = true;

    global.CalcTheme.init();
    global.CalcDisplay.init();
    global.CalcKeypad.init();
    global.CalcHistoryPanel.init();
    global.CalcKeyboard.init();

    global.CalcMemory.load();
    global.CalcHistory.load();

    S.subscribe(refresh);
    refresh();

    if (global.CalcKeyboard && global.CalcKeyboard.focus) {
      global.CalcKeyboard.focus();
    }
  }

  global.CalcApp = {
    boot: boot,
    commit: commit,
    refresh: refresh,
    toast: toast
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
