/* Books Maker - ctxmenu.js : right-click menu + floating quick bar */
(function (global) {
  'use strict';

  const C = { menu: null, bar: null };

  function closeMenu() { if (C.menu) { C.menu.remove(); C.menu = null; } }
  function closeBar() { if (C.bar) { C.bar.remove(); C.bar = null; } }

  function mi(label, hint, fn, danger) {
    const b = U.el('button', { class: 'cm-item' + (danger ? ' danger' : '') });
    b.appendChild(U.el('span', { class: 'cm-lbl', text: label }));
    if (hint) b.appendChild(U.el('span', { class: 'cm-key', text: hint }));
    b.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); fn(); });
    return b;
  }

  function sep() { return U.el('div', { class: 'cm-sep' }); }

  function open(x, y, el) {
    closeMenu();
    const m = U.el('div', { class: 'ctx-menu' });

    if (el) {
      if (el.type === 'text') {
        m.appendChild(mi(t('ctx.editText'), t('hint.dblclick'), function () { Interact.editText(el); }));
        m.appendChild(sep());
      }
      if (el.type === 'image') {
        m.appendChild(mi(t('ctx.replaceImage'), null, async function () {
          const file = await U.pickFile('image/*');
          if (!file) return;
          el.src = await U.readFile(file, 'dataURL');
          State.pushHistory('replace image');
          State.emit('render');
          if (global.Props) Props.render();
        }));
        m.appendChild(mi(t('ctx.flipH'), null, function () {
          el.flipH = !el.flipH; State.pushHistory('flip'); State.emit('render');
        }));
        m.appendChild(mi(t('ctx.flipV'), null, function () {
          el.flipV = !el.flipV; State.pushHistory('flip'); State.emit('render');
        }));
        m.appendChild(mi(t('ctx.centerCrop'), null, function () {
          el.crop = { x: 0.5, y: 0.5, zoom: 1 };
          State.pushHistory('center crop'); State.emit('render');
          if (global.Props) Props.render();
        }));
        m.appendChild(mi(t('ctx.clearMask'), null, function () {
          el.mask = 'none'; el.radius = 0;
          State.pushHistory('clear mask'); State.emit('render');
          if (global.Props) Props.render();
        }));
        m.appendChild(sep());
      }
      m.appendChild(mi(t('ctx.copy'), 'Ctrl+C', function () { Interact.copySel(); }));
      m.appendChild(mi(t('ctx.duplicate'), 'Ctrl+D', function () { State.duplicateElements(State.selection); }));
      m.appendChild(mi(t('ctx.paste'), 'Ctrl+V', function () { Interact.pasteSel(); }));
      m.appendChild(sep());
      m.appendChild(mi(t('ctx.bringFront'), null, function () { State.reorder(el.id, 'front'); }));
      m.appendChild(mi(t('ctx.sendBack'), null, function () { State.reorder(el.id, 'back'); }));
      m.appendChild(sep());
      m.appendChild(mi(el.locked ? t('ctx.unlock') : t('ctx.lock'), null, function () {
        State.updateElement(el.id, { locked: !el.locked });
        State.emit('selection', State.selection);
      }));
      m.appendChild(mi(t('ctx.hide'), null, function () {
        State.updateElement(el.id, { hidden: true });
        State.clearSelection();
      }));
      m.appendChild(sep());
      m.appendChild(mi(t('ctx.delete'), 'Del', function () { State.removeElements(State.selection); }, true));
    } else {
      m.appendChild(mi(t('ctx.paste'), 'Ctrl+V', function () { Interact.pasteSel(); }));
      m.appendChild(mi(t('ctx.selectAll'), 'Ctrl+A', function () { State.selectAll(); }));
      m.appendChild(sep());
      m.appendChild(mi(t('ctx.addPage'), null, function () { State.addPage(); }));
      m.appendChild(mi(t('ctx.fitScreen'), 'Ctrl+0', function () { Interact.zoomFit(); }));
    }

    document.body.appendChild(m);
    const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(6, Math.min(x, window.innerWidth - w - 8)) + 'px';
    m.style.top = Math.max(6, Math.min(y, window.innerHeight - h - 8)) + 'px';
    C.menu = m;
  }

  function quick(el) {
    closeBar();
    if (!el) return;
    const bar = U.el('div', { class: 'quick-bar' });
    const add = function (label, title, fn) {
      const b = U.el('button', { class: 'qb-btn', title: title || label, text: label });
      b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
      bar.appendChild(b);
    };

    if (el.type === 'text') {
      add('✎', t('ctx.editText'), function () { Interact.editText(el); });
      add('B', t('btn.bold'), function () {
        State.updateElement(el.id, { weight: (el.weight || 400) >= 700 ? 400 : 700 });
      });
      add('I', t('btn.italic'), function () { State.updateElement(el.id, { italic: !el.italic }); });
      add('≡', t('btn.align'), function () {
        const order = ['right', 'center', 'left', 'justify'];
        const i = order.indexOf(el.align || 'right');
        State.updateElement(el.id, { align: order[(i + 1) % order.length] });
      });
    }

    if (el.type === 'image') {
      add('⇋', t('ctx.flipH'), function () {
        el.flipH = !el.flipH; State.pushHistory('flip'); State.emit('render');
      });
      add('⇅', t('ctx.flipV'), function () {
        el.flipV = !el.flipV; State.pushHistory('flip'); State.emit('render');
      });
      add('◯', t('ctx.maskCircle'), function () {
        el.mask = el.mask === 'circle' ? 'none' : 'circle';
        State.pushHistory('mask'); State.emit('render');
        if (global.Props) Props.render();
      });
    }

    add('⧉', t('ctx.duplicate'), function () { State.duplicateElements([el.id]); });
    add(el.locked ? '🔓' : '🔒', t('btn.lock'), function () {
      State.updateElement(el.id, { locked: !el.locked });
      State.emit('selection', State.selection);
    });
    add('🗑', t('ctx.delete'), function () { State.removeElements([el.id]); });

    document.body.appendChild(bar);
    const node = document.querySelector('.el[data-id="' + el.id + '"]');
    const r = node ? node.getBoundingClientRect() : null;
    if (!r) { bar.remove(); return; }
    const bw = bar.offsetWidth, bh = bar.offsetHeight;
    let left = r.left + r.width / 2 - bw / 2;
    let top = r.top - bh - 10;
    if (top < 8) top = r.bottom + 10;
    bar.style.left = Math.max(8, Math.min(left, window.innerWidth - bw - 8)) + 'px';
    bar.style.top = Math.max(8, top) + 'px';
    C.bar = bar;
  }

  function closeAll() { closeMenu(); closeBar(); }

  /* suppress the native browser menu everywhere in the app
     (inputs/textareas keep it so copy/paste still works there) */
  document.addEventListener('contextmenu', function (e) {
    const n = e.target;
    if (n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA')) return;
    e.preventDefault();
  }, false);

  document.addEventListener('pointerdown', function (e) {
    if (C.menu && !C.menu.contains(e.target)) closeMenu();
    if (C.bar && !C.bar.contains(e.target) && !e.target.closest('.el')) closeBar();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll();
  });

  window.addEventListener('resize', closeAll);
  window.addEventListener('scroll', closeAll, true);

  global.CtxMenu = {
    open: open, quick: quick, close: closeAll,
    closeMenu: closeMenu, closeBar: closeBar
  };
})(window);
