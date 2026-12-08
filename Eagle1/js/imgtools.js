/* ============================================================
   Books Maker — imgtools.js
   Images panel (upload from device + full control)
   Stickers panel (categories + search)
   ============================================================ */
(function (global) {
  'use strict';

  const IT = { _cat: 'all', _q: '' };
  const body = () => U.$('#panelBody');
  const title = () => U.$('#panelTitle');
  const section = (label) => U.el('div', { class: 'section-title', text: label });

  function grid(cols) {
    const g = U.el('div', { class: 'el-grid' });
    if (cols) g.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    return g;
  }

  /* ---------- upload zone ---------- */
  function uploadZone(onFiles) {
    const drop = U.el('div', { class: 'upload-drop' });
    drop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
    drop.appendChild(U.el('div', { text: t('panel.dropImages'), style: { fontSize: '11.5px', fontWeight: '700', marginTop: '6px' } }));
    drop.appendChild(U.el('div', { text: 'PNG · JPG · SVG · WEBP', style: { fontSize: '10px', opacity: '.6', marginTop: '3px' } }));
    drop.addEventListener('click', async () => {
      const files = await U.pickFile('image/*', true);
      if (files && files.length) onFiles(files);
    });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault(); drop.classList.remove('over');
      const files = Array.from(e.dataTransfer.files || []).filter(f => /^image\//.test(f.type));
      if (files.length) onFiles(files);
    });
    return drop;
  }

  /* ---------- media library ---------- */
  function mediaLibrary() {
    const media = U.store.get('media', []);
    if (!media.length) return null;
    const wrap = U.el('div');
    wrap.appendChild(section(t('panel.savedMedia')));
    const g = grid(3);
    media.forEach((m, i) => {
      const cell = U.el('div', { class: 'media-cell', title: m.name || '' });
      cell.appendChild(U.el('img', { src: m.src, alt: '' }));
      const del = U.el('button', { class: 'media-del', text: '\u00d7', title: t('btn.delete') });
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        const list = U.store.get('media', []);
        list.splice(i, 1);
        U.store.set('media', list);
        IT.renderImages();
      });
      cell.appendChild(del);
      cell.addEventListener('click', () => App.addImage(m.src, m.w, m.h));
      g.appendChild(cell);
    });
    wrap.appendChild(g);
    const clr = U.el('button', { class: 'mini-btn', text: t('btn.clearLibrary') });
    clr.style.marginTop = '10px';
    clr.addEventListener('click', () => { U.store.set('media', []); IT.renderImages(); });
    wrap.appendChild(clr);
    return wrap;
  }

  /* ---------- mask gallery ---------- */
  function maskGallery() {
    const wrap = U.el('div');
    wrap.appendChild(section(t('panel.masks')));
    const g = grid(4);
    Assets.IMAGE_MASKS.forEach(m => {
      const cell = U.el('div', { class: 'mask-cell', title: Assets.L(m) });
      const box = U.el('div', { class: 'mask-box' });
      if (m.clip) box.style.clipPath = m.clip;
      if (m.radius) box.style.borderRadius = m.radius;
      cell.appendChild(box);
      cell.addEventListener('click', () => {
        const sel = State.selectedEls().filter(e => e.type === 'image');
        if (sel.length) {
          sel.forEach(e => { e.mask = m.id; });
          State.pushHistory('mask');
          State.emit('render');
          if (global.Props) Props.render();
          return;
        }
        const last = U.store.get('media', [])[0];
        if (!last) { App.toast(t('msg.uploadFirst'), 'err'); return; }
        const el = App.addImage(last.src, last.w, last.h);
        if (el) { el.mask = m.id; State.emit('render'); if (global.Props) Props.render(); }
      });
      g.appendChild(cell);
    });
    wrap.appendChild(g);
    return wrap;
  }

  /* ---------- quick image presets ---------- */
  function presetGallery() {
    const wrap = U.el('div');
    wrap.appendChild(section(t('panel.imagePresets')));
    const g = grid(2);
    const presets = [
      { id: 'circle', label: t('preset.circle'), mask: 'circle', shadow: true },
      { id: 'arch', label: t('preset.arch'), mask: 'arch', shadow: true },
      { id: 'frame', label: t('preset.frame'), mask: 'none', border: '#6c5ce7', borderWidth: 1.2, radius: 3 },
      { id: 'soft', label: t('preset.soft'), mask: 'none', radius: 6, shadow: true }
    ];
    presets.forEach(p => {
      const cell = U.el('div', { class: 'preset-cell', title: p.label });
      const box = U.el('div', { class: 'preset-box' });
      const m = Assets.mask(p.mask);
      if (m.clip) box.style.clipPath = m.clip;
      if (m.radius) box.style.borderRadius = m.radius;
      if (p.radius) box.style.borderRadius = p.radius + 'px';
      if (p.border) box.style.border = '2px solid ' + p.border;
      cell.appendChild(box);
      cell.appendChild(U.el('span', { text: p.label }));
      cell.addEventListener('click', () => {
        const last = U.store.get('media', [])[0];
        if (!last) { App.toast(t('msg.uploadFirst'), 'err'); return; }
        const el = App.addImage(last.src, last.w, last.h);
        if (!el) return;
        el.mask = p.mask;
        if (p.shadow) el.shadow = true;
        if (p.border) { el.border = p.border; el.borderWidth = p.borderWidth; }
        if (p.radius) el.radius = p.radius;
        State.emit('render');
        if (global.Props) Props.render();
      });
      g.appendChild(cell);
    });
    wrap.appendChild(g);
    return wrap;
  }

  /* ---------- images panel ---------- */
  IT.renderImages = function () {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.images');

    const addBtn = U.el('button', { class: 'big-btn' });
    addBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
    addBtn.appendChild(U.el('span', { text: t('btn.addFromDevice') }));
    addBtn.addEventListener('click', async () => {
      const files = await U.pickFile('image/*', true);
      if (files && files.length) App.uploadImages(files);
    });
    b.appendChild(addBtn);

    b.appendChild(uploadZone((files) => App.uploadImages(files)));

    const lib = mediaLibrary();
    if (lib) b.appendChild(lib);

    b.appendChild(maskGallery());
    b.appendChild(presetGallery());

    const hint = U.el('div', { class: 'panel-hint', text: t('panel.imageHint') });
    b.appendChild(hint);
  };

  /* ---------- stickers panel ---------- */
  IT.renderStickers = function () {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.stickers');

    const search = U.el('input', { class: 'inp', type: 'search', placeholder: t('panel.searchStickers') });
    search.value = IT._q || '';
    search.addEventListener('input', () => { IT._q = search.value; drawGrid(); });
    const sw = U.el('div', { class: 'field' });
    sw.appendChild(search);
    b.appendChild(sw);

    const tabs = U.el('div', { class: 'chip-row' });
    const cats = [{ id: 'all', label: t('panel.all') }].concat(
      Assets.STICKER_CATS.map(c => ({ id: c.id, label: Assets.L(c) }))
    );
    cats.forEach(c => {
      const chip = U.el('button', { class: 'chip' + (IT._cat === c.id ? ' active' : ''), text: c.label });
      chip.addEventListener('click', () => {
        IT._cat = c.id;
        U.$$('.chip', tabs).forEach(x => x.classList.remove('active'));
        chip.classList.add('active');
        drawGrid();
      });
      tabs.appendChild(chip);
    });
    b.appendChild(tabs);

    const host = U.el('div');
    b.appendChild(host);

    function drawGrid() {
      U.clear(host);
      const q = String(IT._q || '').trim();
      let items = [];
      if (IT._cat === 'all') items = Assets.STICKERS.slice();
      else {
        const cat = Assets.STICKER_CATS.find(c => c.id === IT._cat);
        items = cat ? cat.items.slice() : [];
      }
      if (q) items = items.filter(s => s.indexOf(q) >= 0);
      if (!items.length) {
        host.appendChild(U.el('div', { class: 'panel-hint', text: t('panel.noResults') }));
        return;
      }
      const g = grid(6);
      items.forEach(s => {
        const cell = U.el('div', { class: 'el-cell sticker-cell', title: s });
        cell.textContent = s;
        cell.addEventListener('click', () => App.addSticker(s));
        g.appendChild(cell);
      });
      host.appendChild(g);
    }
    drawGrid();
  };

  global.ImgTools = IT;
})(window);
