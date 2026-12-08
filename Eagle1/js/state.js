/* ============================================================
   Books Maker — state.js
   Document model, selection, history (undo/redo), autosave
   ============================================================ */
(function (global) {
  'use strict';

  const PXMM = 96 / 25.4;          /* px per mm at 100% zoom */
  const PTMM = 25.4 / 72;          /* mm per pt */

  const PAGE_SIZES = {
    a4: { w: 210, h: 297, label: 'A4 (210×297)' },
    a5: { w: 148, h: 210, label: 'A5 (148×210)' },
    a3: { w: 297, h: 420, label: 'A3 (297×420)' },
    letter: { w: 215.9, h: 279.4, label: 'Letter (8.5×11)' },
    legal: { w: 215.9, h: 355.6, label: 'Legal (8.5×14)' },
    square: { w: 210, h: 210, label: 'مربع (210×210)', labelKey: 'size.square' },
    slide: { w: 338.7, h: 190.5, label: 'عرض 16:9', labelKey: 'size.slide' },
    custom: { w: 210, h: 297, label: 'مخصص', labelKey: 'size.custom' }
  };

  const listeners = {};
  const on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); return () => off(ev, fn); };
  const off = (ev, fn) => { const a = listeners[ev]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } };
  const emit = (ev, data) => { (listeners[ev] || []).slice().forEach(fn => { try { fn(data); } catch (e) { console.error('[state]', ev, e); } }); };

  const State = {
    PXMM, PTMM, PAGE_SIZES,
    doc: null,
    pageIndex: 0,
    selection: [],
    zoom: 1,
    clipboard: null,
    settings: {
      theme: 'dark', accent: '#6c5ce7', lang: 'ar',
      grid: false, rulers: true, snap: true, margins: false, bleed: false, safe: false,
      sidebarOpen: true, propsOpen: true, activePanel: 'templates'
    },
    history: [],
    hIndex: -1,
    hLimit: 80,
    dirty: false,
    on, off, emit
  };

  /* ---------- document ---------- */
  function blankPage(name) {
    return { id: U.uid('pg'), name: name || t('app.page'), bg: '#ffffff', elements: [], master: null, showNumber: true };
  }

  State.newDoc = function (templateId) {
    let doc;
    if (templateId && global.Templates) {
      const t = Templates.instantiate(templateId);
      if (t) {
        doc = {
          id: U.uid('doc'), title: t.name, unit: 'mm',
          page: { w: t.page.w, h: t.page.h, bleed: 3, margin: 15, bg: '#ffffff', sizeKey: 'custom' },
          pages: t.pages, brand: { colors: [], fonts: [], logo: null },
          meta: { created: Date.now(), modified: Date.now() }
        };
      }
    }
    if (!doc) {
      doc = {
        id: U.uid('doc'), title: t('app.untitled'), unit: 'mm',
        page: { w: 210, h: 297, bleed: 3, margin: 15, bg: '#ffffff', sizeKey: 'a4' },
        pages: [blankPage(t('app.page') + ' 1')],
        brand: { colors: [], fonts: [], logo: null },
        meta: { created: Date.now(), modified: Date.now() }
      };
    }
    State.doc = doc;
    State.pageIndex = 0;
    State.selection = [];
    State.history = []; State.hIndex = -1;
    State.pushHistory('new');
    emit('doc', doc);
    emit('render');
    return doc;
  };

  State.page = function () { return State.doc ? State.doc.pages[State.pageIndex] : null; };
  State.pages = function () { return State.doc ? State.doc.pages : []; };

  State.findEl = function (id) {
    const p = State.page();
    if (!p) return null;
    return p.elements.find(e => e.id === id) || null;
  };
  State.selectedEls = function () {
    const p = State.page();
    if (!p) return [];
    return State.selection.map(id => p.elements.find(e => e.id === id)).filter(Boolean);
  };
  State.selectedEl = function () { return State.selectedEls()[0] || null; };

  /* ---------- selection ---------- */
  State.select = function (ids, additive) {
    const arr = Array.isArray(ids) ? ids : (ids ? [ids] : []);
    if (additive) {
      arr.forEach(id => {
        const i = State.selection.indexOf(id);
        if (i >= 0) State.selection.splice(i, 1); else State.selection.push(id);
      });
    } else {
      State.selection = arr.slice();
    }
    emit('selection', State.selection);
  };
  State.selectAll = function () {
    const p = State.page();
    if (!p) return;
    State.select(p.elements.filter(e => !e.locked && !e.hidden).map(e => e.id));
  };
  State.clearSelection = function () { State.select([]); };

  /* ---------- history ---------- */
  function snapshot() {
    return JSON.stringify({ pages: State.doc.pages, page: State.doc.page, title: State.doc.title, brand: State.doc.brand });
  }
  State.pushHistory = function (label) {
    if (!State.doc) return;
    const snap = snapshot();
    if (State.hIndex >= 0 && State.history[State.hIndex] && State.history[State.hIndex].snap === snap) return;
    State.history = State.history.slice(0, State.hIndex + 1);
    State.history.push({ snap, label: label || 'edit', at: Date.now() });
    if (State.history.length > State.hLimit) State.history.shift();
    State.hIndex = State.history.length - 1;
    State.dirty = true;
    emit('history');
    State.autosave();
  };
  State.undo = function () {
    if (State.hIndex <= 0) return false;
    State.hIndex--;
    applySnap(State.history[State.hIndex].snap);
    return true;
  };
  State.redo = function () {
    if (State.hIndex >= State.history.length - 1) return false;
    State.hIndex++;
    applySnap(State.history[State.hIndex].snap);
    return true;
  };
  function applySnap(snap) {
    try {
      const d = JSON.parse(snap);
      State.doc.pages = d.pages;
      State.doc.page = d.page;
      State.doc.title = d.title;
      State.doc.brand = d.brand || State.doc.brand;
      if (State.pageIndex >= State.doc.pages.length) State.pageIndex = State.doc.pages.length - 1;
      State.selection = State.selection.filter(id => State.findEl(id));
      State.dirty = true;
      emit('doc', State.doc);
      emit('render');
      emit('selection', State.selection);
      emit('history');
      State.autosave();
    } catch (e) { console.error('undo failed', e); }
  }
  State.canUndo = () => State.hIndex > 0;
  State.canRedo = () => State.hIndex < State.history.length - 1;

  /* ---------- elements ---------- */
  State.addElement = function (el, opts) {
    const p = State.page();
    if (!p) return null;
    if (!el.id) el.id = U.uid(el.type || 'el');
    p.elements.push(el);
    if (!opts || opts.select !== false) State.select([el.id]);
    State.pushHistory('add ' + el.type);
    emit('render');
    return el;
  };
  State.updateElement = function (id, patch, silent) {
    const el = State.findEl(id);
    if (!el) return null;
    Object.assign(el, patch);
    if (!silent) { State.dirty = true; emit('render'); emit('element', el); }
    return el;
  };
  State.updateSelected = function (patch, silent) {
    State.selectedEls().forEach(el => Object.assign(el, patch));
    State.dirty = true;
    if (!silent) { emit('render'); emit('element', State.selectedEl()); }
  };
  State.removeElements = function (ids) {
    const p = State.page();
    if (!p) return;
    const set = new Set(Array.isArray(ids) ? ids : [ids]);
    p.elements = p.elements.filter(e => !set.has(e.id));
    State.selection = State.selection.filter(id => !set.has(id));
    State.pushHistory('delete');
    emit('render');
    emit('selection', State.selection);
  };
  State.duplicateElements = function (ids) {
    const p = State.page();
    if (!p) return [];
    const list = (Array.isArray(ids) ? ids : [ids]).map(id => p.elements.find(e => e.id === id)).filter(Boolean);
    const out = list.map(src => {
      const c = JSON.parse(JSON.stringify(src));
      c.id = U.uid(c.type);
      c.x += 5; c.y += 5;
      c.name = (src.name || '') + t('app.copySuffix');
      p.elements.push(c);
      return c;
    });
    if (out.length) { State.select(out.map(o => o.id)); State.pushHistory('duplicate'); emit('render'); }
    return out;
  };
  State.reorder = function (id, where) {
    const p = State.page();
    if (!p) return;
    const i = p.elements.findIndex(e => e.id === id);
    if (i < 0) return;
    const [el] = p.elements.splice(i, 1);
    if (where === 'front') p.elements.push(el);
    else if (where === 'back') p.elements.unshift(el);
    else if (where === 'forward') p.elements.splice(Math.min(i + 1, p.elements.length), 0, el);
    else p.elements.splice(Math.max(i - 1, 0), 0, el);
    State.pushHistory('reorder');
    emit('render');
  };

  /* ---------- pages ---------- */
  State.addPage = function (after) {
    const idx = after == null ? State.pageIndex + 1 : after + 1;
    const p = blankPage(t('app.page') + ' ' + (State.doc.pages.length + 1));
    State.doc.pages.splice(idx, 0, p);
    State.pageIndex = idx;
    State.selection = [];
    State.pushHistory('add page');
    emit('render'); emit('pages'); emit('selection', []);
    return p;
  };
  State.duplicatePage = function (idx) {
    const i = idx == null ? State.pageIndex : idx;
    const src = State.doc.pages[i];
    if (!src) return null;
    const c = JSON.parse(JSON.stringify(src));
    c.id = U.uid('pg');
    c.elements = (c.elements || []).map(e => { e.id = U.uid(e.type); return e; });
    c.name = src.name + t('app.copySuffix');
    State.doc.pages.splice(i + 1, 0, c);
    State.pageIndex = i + 1;
    State.selection = [];
    State.pushHistory('duplicate page');
    emit('render'); emit('pages'); emit('selection', []);
    return c;
  };
  State.removePage = function (idx) {
    if (State.doc.pages.length <= 1) return false;
    const i = idx == null ? State.pageIndex : idx;
    State.doc.pages.splice(i, 1);
    if (State.pageIndex >= State.doc.pages.length) State.pageIndex = State.doc.pages.length - 1;
    State.selection = [];
    State.pushHistory('delete page');
    emit('render'); emit('pages'); emit('selection', []);
    return true;
  };
  State.movePage = function (from, to) {
    const pages = State.doc.pages;
    if (from < 0 || from >= pages.length || to < 0 || to >= pages.length || from === to) return;
    const [p] = pages.splice(from, 1);
    pages.splice(to, 0, p);
    State.pageIndex = to;
    State.pushHistory('move page');
    emit('render'); emit('pages');
  };
  State.gotoPage = function (i) {
    if (!State.doc || i < 0 || i >= State.doc.pages.length) return;
    State.pageIndex = i;
    State.selection = [];
    emit('render'); emit('pages'); emit('selection', []);
  };

  /* ---------- zoom ---------- */
  State.setZoom = function (z) {
    State.zoom = U.clamp(z, 0.1, 6);
    emit('zoom', State.zoom);
  };

  /* ---------- persistence ---------- */
  const AUTOSAVE_KEY = 'autosave';
  const PROJECTS_KEY = 'projects';

  State.serialize = function () {
    return {
      v: 2, app: 'BooksMaker',
      doc: State.doc,
      pageIndex: State.pageIndex,
      settings: State.settings,
      savedAt: Date.now()
    };
  };
  State.autosave = U.debounce(function () {
    if (!State.doc) return;
    emit('savestate', 'saving');
    const ok = U.store.set(AUTOSAVE_KEY, State.serialize());
    State.dirty = !ok;
    emit('savestate', ok ? 'saved' : 'dirty');
  }, 900);

  State.scheduleAutosave = function () {
    State.dirty = true;
    State.autosave();
  };

  State.saveProject = function (name) {
    const list = U.store.get(PROJECTS_KEY, []);
    const entry = {
      id: State.doc.id,
      title: name || State.doc.title,
      at: Date.now(),
      pages: State.doc.pages.length,
      data: State.serialize()
    };
    const i = list.findIndex(p => p.id === entry.id);
    if (i >= 0) list[i] = entry; else list.unshift(entry);
    U.store.set(PROJECTS_KEY, list.slice(0, 30));
    U.store.set(AUTOSAVE_KEY, entry.data);
    emit('savestate', 'saved');
    return entry;
  };
  State.listProjects = function () { return U.store.get(PROJECTS_KEY, []); };
  State.deleteProject = function (id) {
    const list = U.store.get(PROJECTS_KEY, []).filter(p => p.id !== id);
    U.store.set(PROJECTS_KEY, list);
  };

  State.load = function (payload) {
    if (!payload) return false;
    const data = payload.doc ? payload : (payload.data && payload.data.doc ? payload.data : null);
    if (!data || !data.doc || !Array.isArray(data.doc.pages)) return false;
    State.doc = data.doc;
    if (!State.doc.brand) State.doc.brand = { colors: [], fonts: [], logo: null };
    if (!State.doc.page) State.doc.page = { w: 210, h: 297, bleed: 3, margin: 15, bg: '#ffffff', sizeKey: 'a4' };
    State.pageIndex = U.clamp(data.pageIndex || 0, 0, State.doc.pages.length - 1);
    if (data.settings) Object.assign(State.settings, data.settings);
    State.selection = [];
    State.history = []; State.hIndex = -1;
    State.pushHistory('load');
    emit('doc', State.doc);
    emit('render'); emit('pages'); emit('selection', []);
    return true;
  };

  State.restoreAutosave = function () {
    const data = U.store.get(AUTOSAVE_KEY, null);
    if (!data) return false;
    return State.load(data);
  };

  State.setPageSize = function (key, custom) {
    const s = PAGE_SIZES[key] || PAGE_SIZES.a4;
    const w = custom && custom.w ? custom.w : s.w;
    const h = custom && custom.h ? custom.h : s.h;
    State.doc.page.w = w; State.doc.page.h = h; State.doc.page.sizeKey = key;
    State.pushHistory('page size');
    emit('render'); emit('pages');
  };

  /* ---------- init ---------- */
  State.init = function () {
    let restored = false;
    try {
      restored = State.restoreAutosave();
    } catch (e) {
      console.warn('[state] autosave restore failed', e);
    }
    if (!restored) {
      State.newDoc(null);
    }
    State.dirty = false;
    emit('doc', State.doc);
    emit('render');
    emit('pages');
    emit('selection', []);
    emit('history');
    return State.doc;
  };

  global.State = State;
})(window);
