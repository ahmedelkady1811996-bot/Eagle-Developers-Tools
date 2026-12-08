/* ============================================================
   Books Maker — interact.js
   Selection, drag, resize, rotate, snapping, zoom, pan, keys
   ============================================================ */
(function (global) {
  'use strict';

  const PXMM = State.PXMM;
  const I = { drag: null, marquee: null, spaceDown: false, host: null, scroll: null, guides: [] };
  const mm = (v) => v * PXMM;

  /* ---------- coordinates ---------- */
  function pageRect() {
    const pg = Render.pageEl;
    return pg ? pg.getBoundingClientRect() : null;
  }
  function toMM(clientX, clientY) {
    const r = pageRect();
    if (!r) return { x: 0, y: 0 };
    /* derive the real scale from the rendered page so zoom never breaks dragging */
    const D = State.doc && State.doc.page;
    const base = D ? D.w * PXMM : r.width;
    const s = base > 0 ? r.width / base : 1;
    const k = PXMM * (s || 1);
    return { x: (clientX - r.left) / k, y: (clientY - r.top) / k };
  }

  /* ---------- hit test ---------- */
  function hitTest(pt) {
    const page = State.page();
    if (!page) return null;
    for (let i = page.elements.length - 1; i >= 0; i--) {
      const el = page.elements[i];
      if (el.hidden || el.locked) continue;
      if (pt.x >= el.x && pt.x <= el.x + el.w && pt.y >= el.y && pt.y <= el.y + el.h) return el;
    }
    return null;
  }

  /* ---------- snapping ---------- */
  function snapTargets(excludeIds) {
    const page = State.page();
    const D = State.doc.page;
    const out = { v: [], h: [] };
    out.v.push(0, D.w / 2, D.w);
    out.h.push(0, D.h / 2, D.h);
    const mg = D.margin || 15;
    out.v.push(mg, D.w - mg);
    out.h.push(mg, D.h - mg);
    (page.elements || []).forEach(el => {
      if (excludeIds.indexOf(el.id) >= 0 || el.hidden) return;
      out.v.push(el.x, el.x + el.w / 2, el.x + el.w);
      out.h.push(el.y, el.y + el.h / 2, el.y + el.h);
    });
    return out;
  }

  function snapValue(val, list, tol) {
    let best = null, bestD = tol;
    list.forEach(t => {
      const d = Math.abs(val - t);
      if (d < bestD) { bestD = d; best = t; }
    });
    return best;
  }

  function drawGuides(guides) {
    const layer = U.$('#guidesLayer');
    if (!layer) return;
    U.clear(layer);
    const r = pageRect();
    if (!r) return;
    const lr = layer.getBoundingClientRect();
    const D = State.doc && State.doc.page;
    const base = D ? D.w * PXMM : r.width;
    const s = base > 0 ? r.width / base : 1;
    const ox = r.left - lr.left, oy = r.top - lr.top;
    guides.forEach(g => {
      const d = U.el('div', { class: 'snap-guide ' + (g.axis === 'v' ? 'v' : 'h') });
      if (g.axis === 'v') {
        d.style.left = (ox + mm(g.pos) * s) + 'px';
        d.style.top = oy + 'px';
        d.style.height = r.height + 'px';
      } else {
        d.style.top = (oy + mm(g.pos) * s) + 'px';
        d.style.left = ox + 'px';
        d.style.width = r.width + 'px';
      }
      layer.appendChild(d);
    });
  }
  function clearGuides() { drawGuides([]); }

  /* ---------- drag ---------- */
  function startDrag(e, el, mode, handle) {
    const pt = toMM(e.clientX, e.clientY);
    const els = State.selectedEls();
    const list = (els.length && els.some(x => x.id === el.id)) ? els : [el];
    I.drag = {
      mode: mode || 'move',
      handle: handle || null,
      start: pt,
      els: list.map(x => ({ id: x.id, x: x.x, y: x.y, w: x.w, h: x.h, rot: x.rot || 0 })),
      moved: false,
      alt: e.altKey,
      shift: e.shiftKey
    };
    document.body.style.cursor = mode === 'move' ? 'grabbing' : 'default';
  }

  function onDragMove(e) {
    const d = I.drag;
    if (!d) return;
    const pt = toMM(e.clientX, e.clientY);
    let dx = pt.x - d.start.x, dy = pt.y - d.start.y;
    if (!d.moved && Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) return;
    d.moved = true;

    if (d.mode === 'move') {
      const ids = d.els.map(x => x.id);
      const targets = State.settings.snap ? snapTargets(ids) : null;
      const tol = 2.2;
      let guides = [];
      d.els.forEach(src => {
        let nx = src.x + dx, ny = src.y + dy;
        if (targets) {
          const sx1 = snapValue(nx, targets.v, tol);
          const sx2 = snapValue(nx + src.w / 2, targets.v, tol);
          const sx3 = snapValue(nx + src.w, targets.v, tol);
          if (sx1 != null) { nx = sx1; guides.push({ axis: 'v', pos: sx1 }); }
          else if (sx2 != null) { nx = sx2 - src.w / 2; guides.push({ axis: 'v', pos: sx2 }); }
          else if (sx3 != null) { nx = sx3 - src.w; guides.push({ axis: 'v', pos: sx3 }); }
          const sy1 = snapValue(ny, targets.h, tol);
          const sy2 = snapValue(ny + src.h / 2, targets.h, tol);
          const sy3 = snapValue(ny + src.h, targets.h, tol);
          if (sy1 != null) { ny = sy1; guides.push({ axis: 'h', pos: sy1 }); }
          else if (sy2 != null) { ny = sy2 - src.h / 2; guides.push({ axis: 'h', pos: sy2 }); }
          else if (sy3 != null) { ny = sy3 - src.h; guides.push({ axis: 'h', pos: sy3 }); }
        }
        if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) ny = src.y; else nx = src.x; }
        State.updateElement(src.id, { x: U.round(nx, 2), y: U.round(ny, 2) }, true);
      });
      drawGuides(guides);
      Render.renderPage(Render.host);
      emitLive();
    } else if (d.mode === 'resize') {
      resizeSelection(d, dx, dy, e);
    } else if (d.mode === 'rotate') {
      rotateSelection(d, pt, e);
    }
  }

  function emitLive() {
    State.emit('live', State.selectedEl());
  }

  /* ---------- resize ---------- */
  function resizeSelection(d, dx, dy, e) {
    const h = d.handle;
    const src = d.els[0];
    if (!src) return;
    let x = src.x, y = src.y, w = src.w, hh = src.h;
    const minW = 3, minH = 3;

    if (h.indexOf('e') >= 0) w = src.w + dx;
    if (h.indexOf('s') >= 0) hh = src.h + dy;
    if (h.indexOf('w') >= 0) { w = src.w - dx; x = src.x + dx; }
    if (h.indexOf('n') >= 0) { hh = src.h - dy; y = src.y + dy; }

    if (e.shiftKey && h.length === 2) {
      const ratio = src.w / src.h;
      if (Math.abs(w - src.w) > Math.abs(hh - src.h)) hh = w / ratio;
      else w = hh * ratio;
      if (h.indexOf('n') >= 0) y = src.y + (src.h - hh);
      if (h.indexOf('w') >= 0) x = src.x + (src.w - w);
    }

    if (w < minW) { if (h.indexOf('w') >= 0) x = src.x + src.w - minW; w = minW; }
    if (hh < minH) { if (h.indexOf('n') >= 0) y = src.y + src.h - minH; hh = minH; }

    State.updateElement(src.id, { x: U.round(x, 2), y: U.round(y, 2), w: U.round(w, 2), h: U.round(hh, 2) }, true);
    Render.renderPage(Render.host);
    emitLive();
  }

  /* ---------- rotate ---------- */
  function rotateSelection(d, pt, e) {
    const src = d.els[0];
    if (!src) return;
    const cx = src.x + src.w / 2, cy = src.y + src.h / 2;
    let ang = U.deg(Math.atan2(pt.y - cy, pt.x - cx)) + 90;
    if (e.shiftKey) ang = Math.round(ang / 15) * 15;
    ang = ((ang % 360) + 360) % 360;
    State.updateElement(src.id, { rot: U.round(ang, 1) }, true);
    Render.renderPage(Render.host);
    emitLive();
  }

  /* ---------- marquee ---------- */
  function startMarquee(e) {
    const pt = toMM(e.clientX, e.clientY);
    I.marquee = { start: pt, cur: pt };
    const box = U.el('div', { class: 'marquee' });
    box.id = 'marqueeBox';
    const host = Render.pageEl;
    if (host) host.appendChild(box);
  }

  function updateMarquee(e) {
    const m = I.marquee;
    if (!m) return;
    m.cur = toMM(e.clientX, e.clientY);
    const box = U.$('#marqueeBox');
    if (!box) return;
    const x = Math.min(m.start.x, m.cur.x), y = Math.min(m.start.y, m.cur.y);
    const w = Math.abs(m.cur.x - m.start.x), h = Math.abs(m.cur.y - m.start.y);
    box.style.left = mm(x) + 'px';
    box.style.top = mm(y) + 'px';
    box.style.width = mm(w) + 'px';
    box.style.height = mm(h) + 'px';
  }

  function endMarquee(e) {
    const m = I.marquee;
    I.marquee = null;
    const box = U.$('#marqueeBox');
    if (box) box.remove();
    if (!m) return;
    const x = Math.min(m.start.x, m.cur.x), y = Math.min(m.start.y, m.cur.y);
    const w = Math.abs(m.cur.x - m.start.x), h = Math.abs(m.cur.y - m.start.y);
    if (w < 1 && h < 1) { State.clearSelection(); return; }
    const rect = { x, y, w, h };
    const page = State.page();
    const ids = (page.elements || [])
      .filter(el => !el.hidden && !el.locked && U.rectsOverlap(rect, { x: el.x, y: el.y, w: el.w, h: el.h }))
      .map(el => el.id);
    State.select(ids, e.shiftKey);
  }

  /* ---------- pointer handlers ---------- */
  function onPointerDown(e) {
    if (e.button === 1 || (e.button === 0 && I.spaceDown)) { startPan(e); return; }

    /* right click -> element context menu */
    if (e.button === 2) {
      const node = e.target.closest('.el');
      const el = node ? State.findEl(node.getAttribute('data-id')) : null;
      if (el && State.selection.indexOf(el.id) < 0) State.select([el.id]);
      if (global.CtxMenu) CtxMenu.open(e.clientX, e.clientY, el);
      e.preventDefault();
      return;
    }
    if (e.button !== 0) return;

    /* inline text editing: let the caret and selection work normally */
    if (e.target.isContentEditable) return;

    const handle = e.target.closest('.sel-handle');
    if (handle) {
      const el = State.findEl(handle.getAttribute('data-id'));
      if (el) { startDrag(e, el, 'resize', handle.getAttribute('data-h')); e.preventDefault(); return; }
    }
    const rot = e.target.closest('.sel-rot');
    if (rot) {
      const el = State.findEl(rot.getAttribute('data-rot'));
      if (el) { startDrag(e, el, 'rotate'); e.preventDefault(); return; }
    }

    const node = e.target.closest('.el');
    if (node) {
      const el = State.findEl(node.getAttribute('data-id'));
      if (!el) return;
      if (el.locked) { State.select([el.id]); return; }
      if (e.shiftKey) State.select([el.id], true);
      else if (State.selection.indexOf(el.id) < 0) State.select([el.id]);
      startDrag(e, el, 'move');
      e.preventDefault();
      return;
    }

    if (e.target.closest('.page')) {
      if (!e.shiftKey) State.clearSelection();
      startMarquee(e);
      e.preventDefault();
    }
  }

  function onPointerMove(e) {
    if (I.pan) { doPan(e); return; }
    if (I.drag) { onDragMove(e); return; }
    if (I.marquee) { updateMarquee(e); return; }
  }

  function onPointerUp(e) {
    if (I.pan) { endPan(); return; }
    if (I.drag) {
      const d = I.drag;
      I.drag = null;
      document.body.style.cursor = '';
      clearGuides();
      if (d.moved) {
        State.pushHistory(d.mode === 'move' ? 'move' : d.mode);
        Render.renderPage(Render.host);
        State.emit('element', State.selectedEl());
      }
      return;
    }
    if (I.marquee) { endMarquee(e); return; }
  }

  /* ---------- pan ---------- */
  function startPan(e) {
    const sc = I.scroll || U.$('#canvasScroll');
    if (!sc) return;
    I.pan = { x: e.clientX, y: e.clientY, sl: sc.scrollLeft, st: sc.scrollTop };
    sc.classList.add('panning');
    e.preventDefault();
  }
  function doPan(e) {
    const sc = I.scroll || U.$('#canvasScroll');
    if (!sc || !I.pan) return;
    sc.scrollLeft = I.pan.sl - (e.clientX - I.pan.x);
    sc.scrollTop = I.pan.st - (e.clientY - I.pan.y);
  }
  function endPan() {
    I.pan = null;
    const sc = I.scroll || U.$('#canvasScroll');
    if (sc) sc.classList.remove('panning');
  }

  /* ---------- zoom ---------- */
  function onWheel(e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const dir = e.deltaY > 0 ? -1 : 1;
      State.setZoom(State.zoom * (dir > 0 ? 1.12 : 1 / 1.12));
    }
  }
  function zoomTo(z) { State.setZoom(z); }
  function zoomFit() {
    const sc = I.scroll || U.$('#canvasScroll');
    if (!sc || !State.doc) return;
    const D = State.doc.page;
    const availW = Math.max(120, sc.clientWidth - 110);
    const availH = Math.max(120, sc.clientHeight - 110);
    const z = Math.min(availW / mm(D.w), availH / mm(D.h));
    State.setZoom(U.clamp(z, 0.1, 4));
  }

  /* ---------- keyboard ---------- */
  function isTyping(e) {
    const t = e.target;
    if (!t) return false;
    const tag = (t.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  }

  function onKeyDown(e) {
    if (isTyping(e)) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();

    if (e.code === 'Space') { I.spaceDown = true; }

    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); State.undo(); return; }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); State.redo(); return; }
    if (mod && k === 'c') { e.preventDefault(); copySel(); return; }
    if (mod && k === 'v') { e.preventDefault(); pasteSel(); return; }
    if (mod && k === 'd') { e.preventDefault(); State.duplicateElements(State.selection); return; }
    if (mod && k === 'a') { e.preventDefault(); State.selectAll(); return; }
    if (mod && k === 's') { e.preventDefault(); State.saveProject(); State.emit('toast', { msg: t('msg.saved'), type: 'ok' }); return; }
    if (mod && (k === '=' || k === '+')) { e.preventDefault(); State.setZoom(State.zoom * 1.15); return; }
    if (mod && k === '-') { e.preventDefault(); State.setZoom(State.zoom / 1.15); return; }
    if (mod && k === '0') { e.preventDefault(); zoomFit(); return; }

    if (k === 'delete' || k === 'backspace') {
      if (State.selection.length) { e.preventDefault(); State.removeElements(State.selection); }
      return;
    }
    if (k === 'escape') { State.clearSelection(); return; }

    /* arrow nudge */
    const step = e.shiftKey ? 5 : 0.5;
    const map = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
    if (map[k] && State.selection.length) {
      e.preventDefault();
      const [dx, dy] = map[k];
      State.selectedEls().forEach(el => { el.x = U.round(el.x + dx, 2); el.y = U.round(el.y + dy, 2); });
      Render.renderPage(Render.host);
      State.emit('element', State.selectedEl());
      State.pushHistory('nudge');
    }
  }

  function onKeyUp(e) {
    if (e.code === 'Space') I.spaceDown = false;
  }

  /* ---------- clipboard ---------- */
  function copySel() {
    const els = State.selectedEls();
    if (!els.length) return;
    State.clipboard = JSON.parse(JSON.stringify(els));
    State.emit('toast', { msg: t('msg.copied'), type: 'ok' });
  }
  function pasteSel() {
    if (!State.clipboard || !State.clipboard.length) return;
    const page = State.page();
    const out = State.clipboard.map(src => {
      const c = JSON.parse(JSON.stringify(src));
      c.id = U.uid(c.type);
      c.x += 6; c.y += 6;
      page.elements.push(c);
      return c;
    });
    State.select(out.map(o => o.id));
    State.pushHistory('paste');
    Render.renderPage(Render.host);
    State.emit('toast', { msg: t('msg.pasted'), type: 'ok' });
  }

  /* ---------- inline text editing (edit on the page, not only in props) ---------- */
  function editText(el) {
    if (!el || el.type !== 'text') return;
    const node = document.querySelector('.el[data-id="' + el.id + '"]');
    if (!node) return;
    const inner = node.querySelector('.txt-inner');
    if (!inner) return;
    if (State.selection.indexOf(el.id) < 0) State.select([el.id]);

    node.classList.add('editing');
    inner.setAttribute('contenteditable', 'true');
    inner.spellcheck = false;
    inner.focus();
    try {
      const r = document.createRange();
      r.selectNodeContents(inner);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    } catch (err) { /* caret best effort */ }

    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      inner.removeAttribute('contenteditable');
      node.classList.remove('editing');
      const txt = (inner.innerText || '').replace(/\u00a0/g, ' ').replace(/\n$/, '');
      if (txt !== (el.text || '')) {
        State.updateElement(el.id, { text: txt });
        State.pushHistory('edit text');
      }
      Render.renderPage(Render.host);
      State.emit('selection', State.selection);
    };
    inner.addEventListener('blur', commit, { once: true });
    inner.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      /* commit directly so saving never depends on a blur event firing */
      if (ev.key === 'Escape') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); commit(); }
    });
  }

  /* ---------- init ---------- */
  I.init = function () {
    I.scroll = U.$('#canvasScroll');
    const host = U.$('#pageHost');
    I.host = host;
    if (!host) return;

    host.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    if (I.scroll) I.scroll.addEventListener('wheel', onWheel, { passive: false });

    /* double-click to edit text in place */
    host.addEventListener('dblclick', (e) => {
      const node = e.target.closest('.el-text');
      if (!node) return;
      const el = State.findEl(node.getAttribute('data-id'));
      if (el) editText(el);
    });

    /* suppress the native menu inside the canvas */
    host.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  I.zoomFit = zoomFit;
  I.zoomTo = zoomTo;
  I.editText = editText;
  I.copySel = copySel;
  I.pasteSel = pasteSel;
  I.hitTest = hitTest;
  I.toMM = toMM;

  global.Interact = I;
})(window);
