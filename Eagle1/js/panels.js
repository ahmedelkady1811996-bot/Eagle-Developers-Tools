/* ============================================================
   Books Maker — panels.js
   Left sidebar panels: templates, elements, text, uploads, brand
   ============================================================ */
(function (global) {
  'use strict';

  const P = { current: 'templates', search: {} };

  function body() { return U.$('#panelBody'); }
  function title() { return U.$('#panelTitle'); }

  /* ---------- small builders ---------- */
  function section(label) {
    return U.el('div', { class: 'section-title', text: label });
  }
  function searchBox(panel, placeholder, onInput) {
    const wrap = U.el('div', { class: 'field' });
    const inp = U.el('input', { class: 'inp', type: 'search', placeholder: placeholder || t('btn.search') });
    inp.value = P.search[panel] || '';
    inp.addEventListener('input', () => { P.search[panel] = inp.value; onInput(inp.value); });
    wrap.appendChild(inp);
    return wrap;
  }
  function grid(cols) {
    const g = U.el('div', { class: 'el-grid' });
    if (cols) g.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    return g;
  }

  /* ---------- templates ---------- */
  function renderTemplates() {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.templates');

    const cats = Templates.cats();
    const order = ['books', 'education', 'magazine', 'business', 'presentation', 'basic'];
    const q = (P.search.templates || '').toLowerCase();

    order.forEach(cat => {
      const list = (cats[cat] || []).filter(tp =>
        !q || tp.name.toLowerCase().includes(q) || (tp.nameEn || '').toLowerCase().includes(q));
      if (!list.length) return;
      b.appendChild(section(Templates.catLabel(cat)));
      const g = U.el('div', { class: 'tpl-grid' });
      list.forEach(tp => {
        const card = U.el('div', { class: 'tpl-card' });
        const thumb = U.el('div', { class: 'tpl-thumb' });
        thumb.style.background = tp.accent || '#6c5ce7';
        thumb.style.display = 'grid';
        thumb.style.placeItems = 'center';
        thumb.style.color = '#fff';
        thumb.style.fontWeight = '800';
        thumb.style.fontSize = '11px';
        thumb.style.textAlign = 'center';
        thumb.style.padding = '6px';
        const tpName = (I18N.lang === 'en' && tp.nameEn) ? tp.nameEn : tp.name;
        thumb.textContent = tpName;
        const meta = U.el('div', { class: 'tpl-meta' });
        meta.appendChild(U.el('strong', { text: tpName }));
        meta.appendChild(U.el('span', { text: (tp.pages || []).length + ' ' + t('app.pagesSuffix') }));
        card.appendChild(thumb);
        card.appendChild(meta);
        card.addEventListener('click', () => {
          if (State.doc && State.doc.pages.length > 1) {
            App.confirm(t('msg.confirmNew'), () => App.applyTemplate(tp.id));
          } else {
            App.applyTemplate(tp.id);
          }
        });
        g.appendChild(card);
      });
      b.appendChild(g);
    });

    b.insertBefore(searchBox('templates', t('panel.searchTemplates'), () => renderTemplates()), b.firstChild);
  }

  /* ---------- elements ---------- */
  function renderElements() {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.elements');

    /* shapes */
    b.appendChild(section(t('panel.shapes')));
    const sg = grid(4);
    Object.keys(Assets.SHAPES).forEach(key => {
      const cell = U.el('div', { class: 'el-cell', title: Assets.L(Assets.SHAPES[key]) });
      cell.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' +
        Assets.SHAPES[key].path + '" fill="currentColor"/></svg>';
      cell.addEventListener('click', () => App.addShape(key));
      sg.appendChild(cell);
    });
    b.appendChild(sg);

    /* lines */
    b.appendChild(section(t('panel.lines')));
    const lg = grid(4);
    [1, 2, 4, 8].forEach(w => {
      const cell = U.el('div', { class: 'el-cell', title: t('panel.lineTitle') + ' ' + w });
      cell.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" stroke-width="' + w + '"/></svg>';
      cell.addEventListener('click', () => App.addLine(w));
      lg.appendChild(cell);
    });
    b.appendChild(lg);

    /* icons */
    b.appendChild(section(t('panel.icons')));
    const ig = grid(5);
    Assets.iconNames().forEach(name => {
      const cell = U.el('div', { class: 'el-cell', title: name });
      cell.innerHTML = Assets.iconSvg(name, 'currentColor', 1.8);
      cell.addEventListener('click', () => App.addIcon(name));
      ig.appendChild(cell);
    });
    b.appendChild(ig);

    /* frames */
    b.appendChild(section(t('panel.frames')));
    const fg = grid(3);
    Assets.FRAMES.forEach(f => {
      const cell = U.el('div', { class: 'el-cell', title: Assets.L(f) });
      cell.innerHTML = Assets.frameSvg(f.id, 'currentColor');
      cell.addEventListener('click', () => App.addFrame(f.id));
      fg.appendChild(cell);
    });
    b.appendChild(fg);

    /* tables & charts */
    b.appendChild(section(t('panel.data')));
    const dg = grid(2);
    const tbl = U.el('div', { class: 'el-cell', title: t('panel.tableTitle') });
    tbl.innerHTML = Assets.iconSvg('table', 'currentColor', 1.6);
    tbl.addEventListener('click', () => App.addTable());
    dg.appendChild(tbl);
    ['bar', 'line', 'pie'].forEach(type => {
      const c = U.el('div', { class: 'el-cell', title: t('panel.chartTitle') + ' ' + type });
      c.innerHTML = Assets.iconSvg(type === 'pie' ? 'pie' : 'chart', 'currentColor', 1.6);
      c.addEventListener('click', () => App.addChart(type));
      dg.appendChild(c);
    });
    b.appendChild(dg);

    /* stickers */
    b.appendChild(section(t('panel.stickers')));
    const stg = grid(6);
    Assets.STICKERS.forEach(s => {
      const cell = U.el('div', { class: 'el-cell', title: s });
      cell.style.fontSize = '20px';
      cell.textContent = s;
      cell.addEventListener('click', () => App.addSticker(s));
      stg.appendChild(cell);
    });
    b.appendChild(stg);
  }

  /* ---------- text panel ---------- */
  function renderText() {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.text');

    b.appendChild(section(t('panel.textPresets')));
    const list = U.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } });
    Fonts.PRESETS.forEach(pr => {
      const row = U.el('div', { class: 'font-row' });
      const info = U.el('div');
      const nm = U.el('div', { class: 'fr-name', text: (I18N.lang === 'en' && pr.nameEn) ? pr.nameEn : pr.name });
      nm.style.fontWeight = String(pr.weight);
      nm.style.fontSize = Math.min(pr.size, 20) + 'px';
      info.appendChild(nm);
      info.appendChild(U.el('div', { class: 'fr-tag', text: pr.size + 'pt · ' + pr.weight }));
      row.appendChild(info);
      row.addEventListener('click', () => App.addTextPreset(pr));
      list.appendChild(row);
    });
    b.appendChild(list);

    b.appendChild(section(t('panel.addText')));
    const addRow = U.el('div', { style: { display: 'flex', gap: '6px' } });
    const b1 = U.el('button', { class: 'mini-btn accent', text: t('btn.addHeading') });
    b1.addEventListener('click', () => App.addText('heading'));
    const b2 = U.el('button', { class: 'mini-btn', text: t('btn.addBody') });
    b2.addEventListener('click', () => App.addText('body'));
    addRow.appendChild(b1); addRow.appendChild(b2);
    b.appendChild(addRow);

    b.appendChild(section(t('panel.fontLibrary')));
    b.appendChild(searchBox('fonts', t('panel.searchFonts'), () => renderText()));
    const q = (P.search.fonts || '').toLowerCase();
    const fg = U.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } });
    Fonts.search(q).forEach(f => {
      const row = U.el('div', { class: 'font-row' });
      const nm = U.el('div', { class: 'fr-name', text: f.label });
      nm.style.fontFamily = '"' + f.family + '", sans-serif';
      row.appendChild(nm);
      row.appendChild(U.el('div', { class: 'fr-tag', text: f.script === 'ar' ? t('val.arabic') : t('val.latin') }));
      row.addEventListener('click', () => App.applyFont(f.family));
      fg.appendChild(row);
    });
    b.appendChild(fg);

    const imp = U.el('button', { class: 'mini-btn', text: t('btn.importFont') });
    imp.style.marginTop = '10px';
    imp.addEventListener('click', async () => {
      const file = await U.pickFile('.ttf,.otf,.woff,.woff2');
      if (!file) return;
      try {
        const entry = await Fonts.importFile(file);
        if (entry) { App.toast(t('msg.fontImported') + ': ' + entry.label, 'ok'); renderText(); }
      } catch (err) { App.toast(t('msg.fontImportFailed'), 'err'); }
    });
    b.appendChild(imp);
  }

  /* ---------- uploads panel ---------- */
  function renderUploads() {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.uploads');

    const drop = U.el('div', { class: 'upload-drop' });
    drop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
    drop.appendChild(U.el('div', { text: t('panel.dropImages'), style: { fontSize: '11.5px', fontWeight: '700', marginTop: '6px' } }));
    drop.appendChild(U.el('div', { text: 'PNG · JPG · SVG · WEBP', style: { fontSize: '10px', opacity: '.6', marginTop: '3px' } }));
    drop.addEventListener('click', async () => {
      const files = await U.pickFile('image/*', true);
      if (files && files.length) App.uploadImages(files);
    });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault(); drop.classList.remove('over');
      const files = Array.from(e.dataTransfer.files || []).filter(f => /^image\//.test(f.type));
      if (files.length) App.uploadImages(files);
    });
    b.appendChild(drop);

    const media = U.store.get('media', []);
    if (media.length) {
      b.appendChild(section(t('panel.savedMedia')));
      const g = grid(3);
      media.forEach(m => {
        const cell = U.el('div', { class: 'el-cell', title: m.name || t('panel.imageTitle') });
        const img = U.el('img', { src: m.src, alt: '' });
        cell.appendChild(img);
        cell.addEventListener('click', () => App.addImage(m.src, m.w, m.h));
        g.appendChild(cell);
      });
      b.appendChild(g);
      const clr = U.el('button', { class: 'mini-btn', text: t('btn.clearLibrary') });
      clr.style.marginTop = '10px';
      clr.addEventListener('click', () => { U.store.set('media', []); renderUploads(); });
      b.appendChild(clr);
    }
  }

  /* ---------- brand kit panel ---------- */
  function renderBrand() {
    const b = body();
    U.clear(b);
    title().textContent = t('panel.brand');
    const brand = State.doc.brand || (State.doc.brand = { colors: [], fonts: [], logo: null });

    b.appendChild(section(t('panel.brandColors')));
    const cg = U.el('div', { class: 'swatches' });
    (brand.colors || []).forEach((c, i) => {
      const sw = U.el('div', { class: 'swatch', title: c });
      sw.style.background = c;
      sw.addEventListener('click', () => App.applyColor(c));
      sw.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        brand.colors.splice(i, 1);
        State.pushHistory('brand color');
        renderBrand();
      });
      cg.appendChild(sw);
    });
    const addC = U.el('div', { class: 'swatch', title: t('btn.addColor') });
    addC.style.cssText += 'display:grid;place-items:center;background:var(--bg-3);color:var(--txt-2);font-size:16px;font-weight:700;';
    addC.textContent = '+';
    addC.addEventListener('click', () => {
      const cur = State.selectedEl();
      const c = cur && cur.fill && /^#/.test(cur.fill) ? cur.fill : (cur && cur.color) || '#6c5ce7';
      brand.colors.push(c);
      State.pushHistory('brand color');
      renderBrand();
    });
    cg.appendChild(addC);
    b.appendChild(cg);

    b.appendChild(section(t('panel.palettes')));
    Assets.PALETTES.forEach(pal => {
      const row = U.el('div', { style: { marginBottom: '8px' } });
      row.appendChild(U.el('div', { text: Assets.L(pal), style: { fontSize: '10.5px', fontWeight: '700', color: 'var(--txt-3)', marginBottom: '4px' } }));
      const g = U.el('div', { class: 'swatches' });
      pal.colors.forEach(c => {
        const sw = U.el('div', { class: 'swatch', title: c });
        sw.style.background = c;
        sw.addEventListener('click', () => App.applyColor(c));
        g.appendChild(sw);
      });
      row.appendChild(g);
      b.appendChild(row);
    });

    b.appendChild(section(t('panel.brandFonts')));
    const fl = U.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } });
    (brand.fonts || []).forEach(f => {
      const row = U.el('div', { class: 'font-row' });
      const nm = U.el('div', { class: 'fr-name', text: f });
      nm.style.fontFamily = '"' + f + '", sans-serif';
      row.appendChild(nm);
      row.addEventListener('click', () => App.applyFont(f));
      fl.appendChild(row);
    });
    if (!(brand.fonts || []).length) {
      fl.appendChild(U.el('div', { class: 'empty-hint', text: t('panel.noBrandFonts') }));
    }
    b.appendChild(fl);
    const addF = U.el('button', { class: 'mini-btn', text: t('btn.addBrandFont') });
    addF.style.marginTop = '8px';
    addF.addEventListener('click', () => {
      const cur = State.selectedEl();
      if (!cur || cur.type !== 'text') { App.toast(t('msg.pickTextFirst'), 'err'); return; }
      brand.fonts = brand.fonts || [];
      if (brand.fonts.indexOf(cur.font) < 0) brand.fonts.push(cur.font);
      State.pushHistory('brand font');
      renderBrand();
    });
    b.appendChild(addF);

    b.appendChild(section(t('panel.logo')));
    if (brand.logo) {
      const box = U.el('div', { style: { background: 'var(--bg-2)', borderRadius: '10px', padding: '10px', textAlign: 'center' } });
      const img = U.el('img', { src: brand.logo, alt: 'logo' });
      img.style.maxWidth = '100%'; img.style.maxHeight = '80px';
      box.appendChild(img);
      const use = U.el('button', { class: 'mini-btn accent', text: t('btn.insertLogo') });
      use.style.marginTop = '8px';
      use.addEventListener('click', () => App.addImage(brand.logo, 40, 20));
      box.appendChild(use);
      b.appendChild(box);
    }
    const up = U.el('button', { class: 'mini-btn', text: brand.logo ? t('btn.changeLogo') : t('btn.uploadLogo') });
    up.style.marginTop = '8px';
    up.addEventListener('click', async () => {
      const f = await U.pickFile('image/*');
      if (!f) return;
      const src = await U.readFile(f, 'dataURL');
      brand.logo = src;
      State.pushHistory('brand logo');
      renderBrand();
    });
    b.appendChild(up);
  }

  /* ---------- public API ---------- */
  const RENDERERS = {
    templates: renderTemplates,
    elements: renderElements,
    text: renderText,
    uploads: renderUploads,
    images: () => { if (global.ImgTools) ImgTools.renderImages(); },
    stickers: () => { if (global.ImgTools) ImgTools.renderStickers(); },
    brand: renderBrand,
    pages: () => { if (global.PagesPanel) PagesPanel.render(); }
  };

  P.show = function (name) {
    if (!RENDERERS[name]) return;
    P.current = name;
    U.$$('.rail-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-panel') === name));
    RENDERERS[name]();
    const sb = U.$('#sidebar');
    if (sb) sb.classList.remove('collapsed');
  };
  P.refresh = function () {
    const fn = RENDERERS[P.current];
    if (fn) fn();
  };
  P.hide = function () {
    const sb = U.$('#sidebar');
    if (sb) sb.classList.add('collapsed');
    U.$$('.rail-btn').forEach(b => b.classList.remove('active'));
  };
  P.current = 'templates';

  global.Panels = P;
})(window);
