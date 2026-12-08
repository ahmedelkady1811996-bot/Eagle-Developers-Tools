/* ============================================================
   store.js — single source of truth + pub/sub
   Exposes: CalcStore
   State shape:
     atoms   : string[]  display atoms, e.g. ["sin(", "30", ")"]
     cursor  : number    insertion index into atoms
     result  : number    last committed result
     error   : string|null
     angleMode: 'DEG' | 'RAD' | 'GRAD'
     second  : boolean   second-function layer active
     memory  : number
     history : {expr, result}[]
     theme   : 'dark' | 'light'
   ============================================================ */
(function (global) {
  'use strict';

  var state = {
    atoms: [],
    cursor: 0,
    result: 0,
    error: null,
    angleMode: 'DEG',
    second: false,
    memory: 0,
    history: [],
    theme: 'dark'
  };

  var listeners = [];

  function getState() {
    return state;
  }

  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](state);
      } catch (err) {
        if (global.console) console.error('[store] listener failed', err);
      }
    }
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function unsubscribe() {
      var idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  }

  function set(patch) {
    if (!patch) return state;
    for (var key in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) {
        state[key] = patch[key];
      }
    }
    emit();
    return state;
  }

  /* ---------- expression helpers ---------- */
  function getExpression() {
    return state.atoms.join('');
  }

  function setExpression(text) {
    state.atoms = text ? [String(text)] : [];
    state.cursor = state.atoms.length;
    emit();
  }

  function insertAtCursor(atom) {
    if (!atom) return;
    var atoms = state.atoms.slice();
    atoms.splice(state.cursor, 0, atom);
    state.atoms = atoms;
    state.cursor = Math.min(state.cursor + 1, atoms.length);
    emit();
  }

  function insertMany(list) {
    if (!list || !list.length) return;
    var atoms = state.atoms.slice();
    var args = [state.cursor, 0].concat(list);
    Array.prototype.splice.apply(atoms, args);
    state.atoms = atoms;
    state.cursor = Math.min(state.cursor + list.length, atoms.length);
    emit();
  }

  function backspace() {
    if (state.cursor === 0) return;
    var atoms = state.atoms.slice();
    atoms.splice(state.cursor - 1, 1);
    state.atoms = atoms;
    state.cursor -= 1;
    emit();
  }

  function deleteForward() {
    if (state.cursor >= state.atoms.length) return;
    var atoms = state.atoms.slice();
    atoms.splice(state.cursor, 1);
    state.atoms = atoms;
    emit();
  }

  function clearAll() {
    state.atoms = [];
    state.cursor = 0;
    state.error = null;
    emit();
  }

  function clearEntry() {
    /* remove the trailing number/atom run before the cursor */
    var atoms = state.atoms.slice();
    var i = state.cursor;
    while (i > 0 && /^[0-9.]$/.test(atoms[i - 1])) i--;
    if (i === state.cursor) {
      /* nothing numeric: drop one atom */
      if (state.cursor > 0) i = state.cursor - 1;
    }
    atoms.splice(i, state.cursor - i);
    state.atoms = atoms;
    state.cursor = i;
    state.error = null;
    emit();
  }

  function moveCursor(delta) {
    var next = state.cursor + delta;
    if (next < 0) next = 0;
    if (next > state.atoms.length) next = state.atoms.length;
    state.cursor = next;
    emit();
  }

  function setCursor(index) {
    var n = Math.max(0, Math.min(index, state.atoms.length));
    state.cursor = n;
    emit();
  }

  global.CalcStore = {
    getState: getState,
    set: set,
    subscribe: subscribe,
    emit: emit,
    getExpression: getExpression,
    setExpression: setExpression,
    insertAtCursor: insertAtCursor,
    insertMany: insertMany,
    backspace: backspace,
    deleteForward: deleteForward,
    clearAll: clearAll,
    clearEntry: clearEntry,
    moveCursor: moveCursor,
    setCursor: setCursor
  };
})(typeof window !== 'undefined' ? window : globalThis);
