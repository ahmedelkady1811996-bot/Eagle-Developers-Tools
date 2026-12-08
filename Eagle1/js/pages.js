/* ============================================================
   Books Maker — pages.js
   Page manager: thumbnails, reorder, add/duplicate/delete
   ============================================================ */
(function (global) {
  'use strict';

  const PG = { dragFrom: null };
  const body = () => U.$('#panelBody');

  /* ---------- thumbnail ---------- */
  function thumbCanvas(page, w) {
    const D = State.doc.page;
    const scale = w / D.w;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(D.w * scale));
    cv.height = Math.max(1, Math.round(D.h * scale));
    const ctx = cv.getContext('2d');
    try {
      Render.paintBg(ctx, page.bg || D.bg || '#ffffff', cv.width, cv.height);
      (page.elements || []).forEach(el => {
        if (el.hidden) return;
        ctx.save();
        ctx.globalAlpha = el.opacity == null ? 1 : el.opacity;
        const S = (v) => v * scale;
        const cx = S(el.x + el.w / 2), cy = S(el.y + el.h / 2);
        if (el.rot) { ctx.translate(cx, cy); ctx.rotate(U.rad(el.rot)); ctx.translate(-cx, -cy); }
        if (el.type === 'text') {
          const size = Math.max(2, (el.size || 12) * State.PTMM * scale);
          ctx.font = (el.weight || 400) + ' ' + size + 'px ' + Render.fontCss(el);
          ctx.fillStyle = el.color || '#111';
          ctx.textBaseline = 'top';
          ctx.direction = el.dir || 'rtl';
          ctx.textAlign = el.align === 'center' ? 'center' : el.align === 'left' ? 'left' : 'right';
          const tx = el.align === 'center' ? S(el.x + el.w / 2) : el.align === 'left' ? S(el.x) : S(el.x + el.w);
          const lines = Render.wrapLines(ctx, Render.resolveText(el, State.pageIndex), S(el.w));
          lines.slice(0, 12).forEach((ln, i) => ctx.fillText(ln, tx, S(el.y) + i * size * (el.lineHeight || 1.6)));
        } else if (el.type === 'shape' || el.type === 'line') {
          ctx.fillStyle = el.fill && el.fill !== 'none' && !/gradient/i.test(el.fill) ? el.fill : '#6c5ce7';
          if (el.shape === 'ellipse') {
            ctx.beginPath();
            ctx.ellipse(S(el.x + el.w / 2), S(el.y + el.h / 2), S(el.w / 2), S(el.h / 2), 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(S(el.x), S(el.y), S(el.w), S(el.h));
          }
        } else if (el.type === 'image') {
          ctx.fillStyle = '#d8dce6';
          ctx.fillRect(S(el.x), S(el.y), S(el.w), S(el.h));
        } else {
          ctx.fillStyle = '#e6e9f0';
          ctx.fillRect(S(el.x), S(el.y), S(el.w), S(el.h));
        }
        ctx.restore();
      });
    } catch (e) { /* thumbnail best-effort */ }
    return cv;
  }

  /* ---------- render ---------- */
  function render() {
    const b = body();
    if (!b) return;
    U.clear(b);
    const titleEl = U.$('#panelTitle');
    if (titleEl) titleEl.textContent = t('panel.pages');

    const list = U.el('div', { class: 'pages-list' });

    State.pages().forEach((page, i) => {
      const row = U.el('div', { class: 'page-thumb' + (i === State.pageIndex ? ' active' : '') });
      row.draggable = true;
      row.setAttribute('data-index', String(i));

      const box = U.el('div', { class: 'pt-canvas' });
      try { box.appendChild(thumbCanvas(page, 54)); } catch (e) {}
      row.appendChild(box);

      const info = U.el('div', { class: 'pt-info' });
      const pName = (I18N.lang === 'en' && page.nameEn) ? page.nameEn : page.name;
      info.appendChild(U.el('strong', { text: pName || (t('status.page') + ' ' + (i + 1)) }));
      info.appendChild(U.el('span', { text: (page.elements || []).length + ' ' + t('unit.element') }));
      row.appendChild(info);

      const acts = U.el('div', { class: 'pt-actions' });
      const dup = U.el('button', { title: t('btn.duplicate') });
      dup.innerHTML = '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
      dup.addEventListener('click', (e) => { e.stopPropagation(); State.duplicatePage(i); render(); });
      const del = U.el('button', { title: t('btn.delete') });
      del.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/></svg>';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        if (State.pages().length <= 1) { App.toast(t('msg.cannotDeleteLastPage'), 'err'); return; }
        App.confirm(t('msg.confirmDeletePage'), () => { State.removePage(i); render(); });
      });
      acts.appendChild(dup);
      acts.appendChild(del);
      row.appendChild(acts);

      row.addEventListener('click', () => { State.gotoPage(i); render(); });

      /* drag & drop reorder */
      row.addEventListener('dragstart', (e) => {
        PG.dragFrom = i;
        row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(i)); } catch (err) {}
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('dragging');
        U.$$('.page-thumb', list).forEach(n => n.classList.remove('drop-before', 'drop-after'));
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        const after = (e.clientY - r.top) > r.height / 2;
        row.classList.toggle('drop-after', after);
        row.classList.toggle('drop-before', !after);
      });
      row.addEventListener('dragleave', () => row.classList.remove('drop-before', 'drop-after'));
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        const after = (e.clientY - r.top) > r.height / 2;
        let to = i + (after ? 1 : 0);
        const from = PG.dragFrom;
        if (from == null) return;
        if (from < to) to--;
        if (from !== to) { State.movePage(from, to); }
        PG.dragFrom = null;
        render();
      });

      list.appendChild(row);
    });

    b.appendChild(list);

    const add = U.el('button', { class: 'mini-btn accent', text: '+ ' + t('btn.addPage') });
    add.style.cssText += 'width:100%;margin-top:12px;padding:9px;';
    add.addEventListener('click', () => { State.addPage(); render(); });
    b.appendChild(add);

    const dupAll = U.el('button', { class: 'mini-btn', text: t('btn.dupCurrentPage') });
    dupAll.style.cssText += 'width:100%;margin-top:6px;padding:8px;';
    dupAll.addEventListener('click', () => { State.duplicatePage(); render(); });
    b.appendChild(dupAll);
  }

  global.PagesPanel = { render };
})(window);
