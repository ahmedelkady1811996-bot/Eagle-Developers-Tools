/* ============================================================
   keypad.js — wires every on-screen key to a store action
   Exposes: CalcKeypad.init(), .handleKey(key, btn)
   ============================================================ */
(function (global) {
  'use strict';

  var S = global.CalcStore;

  /* function keys: normal label -> atom, second-layer atom */
  var FN_ATOMS = {
    sin: ['sin(', 'asin('],
    cos: ['cos(', 'acos('],
    tan: ['tan(', 'atan('],
    ln: ['ln(', 'sinh('],
    log: ['log(', 'cosh('],
    sqrt: ['√(', '∛('],
    sqr: ['²', '³'],
    inv: ['⁻¹', 'abs('],
    pi: ['π', 'φ'],
    e: ['e', 'nCr'],
    fact: ['!', 'nPr']
  };

  var ANGLES = ['DEG', 'RAD', 'GRAD'];

  function init() {
    var keypad = document.getElementById('keypad');
    if (keypad) {
      keypad.addEventListener('click', onClick);
      var keys = keypad.querySelectorAll('.key[data-alt]');
      for (var i = 0; i < keys.length; i++) {
        keys[i].dataset.label = keys[i].textContent;
      }
    }

    var memstrip = document.querySelector('.memstrip');
    if (memstrip) memstrip.addEventListener('click', onClick);

    var secondBtn = document.getElementById('secondBtn');
    if (secondBtn) secondBtn.addEventListener('click', toggleSecond);

    var angleBtn = document.getElementById('angleBtn');
    if (angleBtn) angleBtn.addEventListener('click', cycleAngle);

    syncSecond();
    syncAngle();
  }

  function onClick(event) {
    var btn = event.target.closest ? event.target.closest('button[data-key]') : null;
    if (!btn) return;
    event.preventDefault();
    handleKey(btn.dataset.key, btn);
  }

  /* ---------- main dispatcher ---------- */
  function handleKey(key, btn) {
    if (!key) return;

    var state = S.getState();

    /* ---- editing ---- */
    if (key === 'AC') { S.clearAll(); return; }
    if (key === 'CE') { S.clearEntry(); return; }
    if (key === 'BACK') { S.backspace(); return; }

    /* ---- evaluate ---- */
    if (key === '=') {
      if (global.CalcApp && global.CalcApp.commit) global.CalcApp.commit();
      return;
    }

    /* ---- memory ---- */
    if (key === 'MC') { global.CalcMemory.clear(); return; }
    if (key === 'MR') { S.insertAtCursor(String(global.CalcMemory.recall())); return; }
    if (key === 'M+') { global.CalcMemory.add(); return; }
    if (key === 'M-') { global.CalcMemory.subtract(); return; }
    if (key === 'MS') { global.CalcMemory.setValue(); return; }

    /* ---- constants / special ---- */
    if (key === 'ANS') { S.insertAtCursor('ANS'); return; }
    if (key === 'EXP') { S.insertAtCursor('×10^'); return; }

    /* ---- sign toggle ---- */
    if (key === 'neg') { toggleSign(); return; }

    /* ---- function keys (with second layer) ---- */
    if (FN_ATOMS[key]) {
      var pair = FN_ATOMS[key];
      var atom = state.second ? pair[1] : pair[0];
      S.insertAtCursor(atom);
      if (state.second) setSecond(false);
      return;
    }

    /* ---- plain atoms: digits, . ( ) % + - * / ^ ---- */
    S.insertAtCursor(key);
  }

  /* ---------- sign toggle ---------- */
  function toggleSign() {
    var state = S.getState();
    var atoms = state.atoms.slice();
    var cursor = state.cursor;

    /* find the start of the number run just before the cursor */
    var end = cursor;
    var start = end;
    while (start > 0 && /^[0-9.]$/.test(atoms[start - 1])) start--;

    if (start === end) {
      /* no number: insert a leading minus if it is legal here */
      var prev = start > 0 ? atoms[start - 1] : null;
      if (prev === null || prev === '(' || /[+\-*/^%]$/.test(prev)) {
        S.insertAtCursor('−');
      }
      return;
    }

    var before = start > 0 ? atoms[start - 1] : null;
    var beforeBefore = start > 1 ? atoms[start - 2] : null;

    if (before === '−' && (beforeBefore === null || beforeBefore === '(' || /[+\-*/^%]$/.test(beforeBefore))) {
      atoms.splice(start - 1, 1);
      S.set({ atoms: atoms, cursor: cursor - 1 });
    } else {
      atoms.splice(start, 0, '−');
      S.set({ atoms: atoms, cursor: cursor + 1 });
    }
  }

  /* ---------- second layer ---------- */
  function setSecond(on) {
    S.set({ second: !!on });
    syncSecond();
  }

  function toggleSecond() {
    setSecond(!S.getState().second);
  }

  function syncSecond() {
    var state = S.getState();
    var keypad = document.getElementById('keypad');
    var btn = document.getElementById('secondBtn');

    if (keypad) keypad.classList.toggle('is-second', !!state.second);
    if (btn) btn.setAttribute('aria-pressed', state.second ? 'true' : 'false');

    if (!keypad) return;
    var keys = keypad.querySelectorAll('.key[data-alt]');
    for (var i = 0; i < keys.length; i++) {
      var el = keys[i];
      var normal = el.dataset.label || el.textContent;
      el.textContent = state.second ? el.dataset.alt : normal;
    }
  }

  /* ---------- angle mode ---------- */
  function cycleAngle() {
    var state = S.getState();
    var idx = ANGLES.indexOf(state.angleMode);
    var next = ANGLES[(idx + 1) % ANGLES.length];
    S.set({ angleMode: next });
    syncAngle();
  }

  function syncAngle() {
    var state = S.getState();
    var btn = document.getElementById('angleBtn');
    if (btn) {
      btn.textContent = state.angleMode;
      btn.setAttribute('aria-label', 'Angle unit: ' + state.angleMode);
    }
  }

  global.CalcKeypad = {
    init: init,
    handleKey: handleKey,
    toggleSecond: toggleSecond,
    setSecond: setSecond,
    cycleAngle: cycleAngle,
    syncSecond: syncSecond,
    syncAngle: syncAngle
  };
})(typeof window !== 'undefined' ? window : globalThis);
