/* ============================================================
   historyPanel.js — history drawer rendering + interactions
   Exposes: CalcHistoryPanel.init(), .render(state), .open(), .close()
   ============================================================ */
(function (global) {
  'use strict';

  var els = {};
  var isOpen = false;

  function q(id) { return document.getElementById(id); }

  function init() {
    els.panel = q('historyPanel');
    els.list = q('historyList');
    els.empty = q('historyEmpty');
    els.scrim = q('scrim');
    els.toggleBtn = q('historyBtn');
    els.clearBtn = q('clearHistoryBtn');
    els.closeBtn = q('closeHistoryBtn');

    if (els.toggleBtn) {
      els.toggleBtn.addEventListener('click', function () {
        if (isOpen) close(); else open();
      });
    }
    if (els.closeBtn) els.closeBtn.addEventListener('click', close);
    if (els.scrim) els.scrim.addEventListener('click', close);

    if (els.clearBtn) {
      els.clearBtn.addEventListener('click', function () {
        global.CalcHistory.clear();
        if (global.CalcApp && global.CalcApp.toast) global.CalcApp.toast('History cleared');
      });
    }

    if (els.list) {
      els.list.addEventListener('click', onItemClick);
      els.list.addEventListener('keydown', onItemKey);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) close();
    });
  }

  function onItemClick(event) {
    var item = event.target.closest ? event.target.closest('.history-item') : null;
    if (!item) return;
    reuse(Number(item.dataset.index));
  }

  function onItemKey(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var item = event.target.closest ? event.target.closest('.history-item') : null;
    if (!item) return;
    event.preventDefault();
    reuse(Number(item.dataset.index));
  }

  function reuse(index) {
    var list = global.CalcHistory.all();
    var entry = list[index];
    if (!entry) return;

    global.CalcStore.setExpression(entry.expr);
    close();
    if (global.CalcKeyboard && global.CalcKeyboard.focus) global.CalcKeyboard.focus();
  }

  function open() {
    if (!els.panel) return;
    isOpen = true;
    els.panel.hidden = false;
    if (els.scrim) els.scrim.hidden = false;
    if (els.toggleBtn) els.toggleBtn.setAttribute('aria-expanded', 'true');
    render(global.CalcStore.getState());
  }

  function close() {
    if (!els.panel) return;
    isOpen = false;
    els.panel.hidden = true;
    if (els.scrim) els.scrim.hidden = true;
    if (els.toggleBtn) els.toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function render(state) {
    if (!els.list) return;

    var list = (state && state.history) || [];
    els.list.textContent = '';

    if (els.empty) els.empty.hidden = list.length > 0;

    var fmt = global.CalcFormatter;

    for (var i = 0; i < list.length; i++) {
      var entry = list[i];

      var li = document.createElement('li');
      li.className = 'history-item';
      li.dataset.index = String(i);
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', entry.expr + ' equals ' + entry.result);

      var exprEl = document.createElement('span');
      exprEl.className = 'history-expr';
      exprEl.textContent = entry.expr;

      var resEl = document.createElement('span');
      resEl.className = 'history-res';
      resEl.textContent = fmt ? fmt.formatGrouped(entry.result) : String(entry.result);

      li.appendChild(exprEl);
      li.appendChild(resEl);
      els.list.appendChild(li);
    }
  }

  global.CalcHistoryPanel = {
    init: init,
    render: render,
    open: open,
    close: close,
    isOpen: function () { return isOpen; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
