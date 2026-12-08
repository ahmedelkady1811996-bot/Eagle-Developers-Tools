/* ============================================================
   Books Maker — app.js
   Bootstrap, toolbar, menus, modals, element factories
   ============================================================ */
(function (global) {
  'use strict';

  const App = {};

  /* ---------- toast ---------- */
  App.toast = function (msg, type) {
    const wrap = U.$('#toastWrap');
    if (!wrap) return;
    const el = U.el('div', { class: 'toast ' + (type || ''), text: msg });
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 260);
    }, 2400);
  };

  /* ---------- modal ---------- */
  App.modal = function (opts) {
    const root = U.$('#modalRoot');
    if (!root) return null;
    U.clear(root);
    const box = U.el('div', { class: 'modal' + (opts.wide ? ' wide' : '') });
    const head = U.el('div', { class: 'modal-head' });
    head.appendChild(U.el('h3', { text: opts.title || '' }));
    const x = U.el('button', { class: 'icon-btn sm' });
    x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.addEventListener('click', () => App.closeModal());
    head.appendChild(x);
    box.appendChild(head);

    const bodyEl = U.el('div', { class: 'modal-body' });
    if (typeof opts.body === 'string') bodyEl.innerHTML = opts.body;
    else if (opts.body) bodyEl.appendChild(opts.body);
    box.appendChild(bodyEl);

    if (opts.buttons && opts.buttons.length) {
      const foot = U.el('div', { class: 'modal-foot' });
      opts.buttons.forEach(b => {
        const btn = U.el('button', { class: b.primary ? 'btn-solid' : 'btn-ghost', text: b.label });
        btn.addEventListener('click', () => {
          if (b.onClick) b.onClick();
          if (b.close !== false) App.closeModal();
        });
        foot.appendChild(btn);
      });
      box.appendChild(foot);
    }

    root.appendChild(box);
    root.hidden = false;
    return { root, box, body: bodyEl };
  };

  App.closeModal = function () {
    const root = U.$('#modalRoot');
    if (!root) return;
    root.hidden = true;
    U.clear(root);
  };

  App.confirm = function (msg, onYes) {
    App.modal({
      title: t('app.confirm'),
      body: U.el('div', { text: msg, style: { fontSize: '13px', lineHeight: '1.8' } }),
      buttons: [
        { label: t('btn.cancel') },
        { label: t('app.confirm'), primary: true, onClick: onYes }
      ]
    });
  };

  /* ---------- settings ---------- */
  App.saveSettings = function () {
    U.store.set('settings', State.settings);
  };
  App.loadSettings = function () {
    const s = U.store.get('settings', null);
    if (s) Object.assign(State.settings, s);
    return State.settings;
  };

  App.applyTheme = function (theme) {
    State.settings.theme = theme;
    const app = U.$('#app');
    if (app) app.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    App.saveSettings();
  };
  App.applyAccent = function (color) {
    State.settings.accent = color;
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-2', U.shade(color, 0.35));
    document.documentElement.style.setProperty('--accent-soft', color + '29');
    App.saveSettings();
  };
  App.applyLang = function (code) {
    const prevUntitled = t('app.untitled');
    State.settings.lang = code;
    I18N.set(code);
    const btn = U.$('#btnLang');
    if (btn) btn.textContent = (I18N.LANGS.find(l => l.code === code) || {}).short || 'AR';
    /* keep the default document title in sync with the language */
    if (State.doc && State.doc.title === prevUntitled) {
      State.doc.title = t('app.untitled');
      const ti = U.$('#docTitle');
      if (ti) ti.value = State.doc.title;
    }
    document.title = t('app.title');
    App.saveSettings();
    Panels.refresh();
    Props.render();
    App.syncUI();
  };

  /* ---------- element factories ---------- */
  function centerPos(w, h) {
    const D = State.doc.page;
    return { x: U.round((D.w - w) / 2, 1), y: U.round((D.h - h) / 2, 1) };
  }

  App.addText = function (kind) {
    const D = State.doc.page;
    const mg = D.margin || 15;
    const isHead = kind === 'heading';
    const el = Templates.T({
      x: mg, y: isHead ? mg + 10 : mg + 40,
      w: D.w - mg * 2, h: isHead ? 18 : 40,
      text: isHead ? t('app.newHeading') : t('app.typeHere'),
      font: 'Cairo',
      size: isHead ? 26 : 12,
      weight: isHead ? 800 : 400,
      color: isHead ? '#111318' : '#333a48',
      align: 'right', lineHeight: isHead ? 1.25 : 1.8,
      name: isHead ? t('app.heading') : t('app.text')
    });
    State.addElement(el);
    App.toast(t('msg.textAdded'), 'ok');
    return el;
  };

  App.addTextPreset = function (preset) {
    const D = State.doc.page;
    const mg = D.margin || 15;
    const el = Templates.T({
      x: mg, y: mg + 20, w: D.w - mg * 2, h: Math.max(14, preset.size * 0.55),
      text: preset.name,
      font: 'Cairo', size: preset.size, weight: preset.weight,
      color: preset.color, align: 'right',
      lineHeight: preset.lineHeight, letterSpacing: preset.letterSpacing,
      italic: !!preset.italic, name: preset.name
    });
    State.addElement(el);
    return el;
  };

  App.addShape = function (shapeId) {
    const D = State.doc.page;
    const w = Math.min(60, D.w * 0.4), h = Math.min(60, D.h * 0.3);
    const p = centerPos(w, h);
    const el = Templates.S({
      x: p.x, y: p.y, w: w, h: h,
      shape: shapeId, fill: State.settings.accent || '#6c5ce7',
      name: (Assets.SHAPES[shapeId] || {}).label || t('app.shape')
    });
    State.addElement(el);
    return el;
  };

  App.addLine = function (weight) {
    const D = State.doc.page;
    const mg = D.margin || 15;
    const el = Templates.S({
      x: mg, y: D.h / 2, w: D.w - mg * 2, h: 0.8,
      shape: 'line', fill: '#111318', strokeWidth: weight || 2, name: t('app.line')
    });
    State.addElement(el);
    return el;
  };

  App.addIcon = function (name) {
    const D = State.doc.page;
    const size = Math.min(30, D.w * 0.2);
    const p = centerPos(size, size);
    const el = Templates.S({
      x: p.x, y: p.y, w: size, h: size,
      shape: 'rect', icon: name, fill: 'none',
      stroke: State.settings.accent || '#6c5ce7', strokeWidth: 1.8,
      name: t('app.icon') + ' ' + name
    });
    State.addElement(el);
    return el;
  };

  App.addFrame = function (id) {
    const D = State.doc.page;
    const mg = D.margin || 15;
    const el = Templates.S({
      x: mg, y: mg, w: D.w - mg * 2, h: D.h - mg * 2,
      shape: 'rect', frame: id, fill: 'none',
      stroke: State.settings.accent || '#6c5ce7', name: t('app.frame')
    });
    State.addElement(el);
    return el;
  };

  App.addTable = function () {
    const D = State.doc.page;
    const w = Math.min(120, D.w - 30), h = Math.min(60, D.h * 0.3);
    const p = centerPos(w, h);
    const el = Templates.E('table', {
      x: p.x, y: p.y, w: w, h: h, rows: 4, cols: 3,
      cells: [[t('app.col1'), t('app.col2'), t('app.col3')], ['', '', ''], ['', '', ''], ['', '', '']],
      name: t('app.table')
    });
    State.addElement(el);
    return el;
  };

  App.addChart = function (type) {
    const D = State.doc.page;
    const w = Math.min(120, D.w - 30), h = Math.min(70, D.h * 0.3);
    const p = centerPos(w, h);
    const el = Templates.E('chart', {
      x: p.x, y: p.y, w: w, h: h,
      chartType: type || 'bar',
      data: [35, 62, 48, 78, 55],
      labels: t('app.chartLabels').split(','),
      chartColor: State.settings.accent || '#6c5ce7',
      name: t('app.chart')
    });
    State.addElement(el);
    return el;
  };

  App.addSticker = function (ch) {
    const D = State.doc.page;
    const size = 20;
    const p = centerPos(size, size);
    const el = Templates.T({
      x: p.x, y: p.y, w: size, h: size,
      text: ch, font: 'Cairo', size: 40, weight: 400,
      color: State.settings.accent || '#6c5ce7',
      align: 'center', valign: 'middle', name: t('app.sticker')
    });
    State.addElement(el);
    return el;
  };

  App.addImage = function (src, w, h) {
    const D = State.doc.page;
    let iw = w || 80, ih = h || 60;
    const maxW = D.w - 30;
    if (iw > maxW) { ih = ih * (maxW / iw); iw = maxW; }
    const p = centerPos(iw, ih);
    const el = Templates.I({
      x: p.x, y: p.y, w: iw, h: ih, src: src,
      fit: 'cover', name: t('app.image')
    });
    State.addElement(el);
    return el;
  };

  App.uploadImages = async function (files) {
    const media = U.store.get('media', []);
    for (const f of files) {
      try {
        const info = await Exporters.importImage(f);
        media.unshift({ src: info.src, w: info.w, h: info.h, name: info.name });
        App.addImage(info.src, 80, 60);
      } catch (e) { App.toast(t('msg.imageUploadFailed'), 'err'); }
    }
    U.store.set('media', media.slice(0, 24));
    Panels.refresh();
  };

  App.applyFont = function (family) {
    const els = State.selectedEls().filter(e => e.type === 'text');
    if (!els.length) { App.toast(t('msg.pickTextFirst'), 'err'); return; }
    els.forEach(e => { e.font = family; });
    State.pushHistory('font');
    State.emit('render');
    Props.render();
  };

  App.applyColor = function (color) {
    const els = State.selectedEls();
    if (!els.length) {
      State.page().bg = color;
      State.pushHistory('page bg');
      State.emit('render');
      return;
    }
    els.forEach(e => {
      if (e.type === 'text') e.color = color;
      else e.fill = color;
    });
    State.pushHistory('color');
    State.emit('render');
    Props.render();
  };

  App.applyTemplate = function (id) {
    State.newDoc(id);
    App.syncUI();
    App.toast(t('msg.templateApplied'), 'ok');
  };

  /* ---------- menus ----------
     rebuilt on every open so labels follow the current language */
  const menus = () => ({
    file: [
      { label: t('menu.newProject'), onClick: () => App.newProject() },
      { label: t('menu.openProject'), onClick: () => App.openProject() },
      { label: t('menu.saveProject'), key: 'Ctrl+S', onClick: () => { State.saveProject(); App.toast(t('msg.saved'), 'ok'); } },
      { sep: true },
      { label: t('menu.savedProjects'), onClick: () => App.showProjects() },
      { sep: true },
      { label: t('menu.export'), onClick: () => App.showExport() },
      { label: t('menu.print'), key: 'Ctrl+P', onClick: () => window.print() }
    ],
    edit: [
      { label: t('menu.undo'), key: 'Ctrl+Z', onClick: () => State.undo() },
      { label: t('menu.redo'), key: 'Ctrl+Y', onClick: () => State.redo() },
      { sep: true },
      { label: t('menu.copy'), key: 'Ctrl+C', onClick: () => Interact.copySel() },
      { label: t('menu.paste'), key: 'Ctrl+V', onClick: () => Interact.pasteSel() },
      { label: t('menu.duplicate'), key: 'Ctrl+D', onClick: () => State.duplicateElements(State.selection) },
      { label: t('menu.selectAll'), key: 'Ctrl+A', onClick: () => State.selectAll() },
      { sep: true },
      { label: t('menu.delete'), key: 'Del', onClick: () => State.removeElements(State.selection) }
    ],
    view: [
      { label: t('menu.zoomIn'), key: 'Ctrl++', onClick: () => State.setZoom(State.zoom * 1.15) },
      { label: t('menu.zoomOut'), key: 'Ctrl+-', onClick: () => State.setZoom(State.zoom / 1.15) },
      { label: t('menu.fitScreen'), key: 'Ctrl+0', onClick: () => Interact.zoomFit() },
      { label: '100%', onClick: () => State.setZoom(1) },
      { sep: true },
      { label: t('menu.grid'), onClick: () => App.toggle('grid') },
      { label: t('menu.rulers'), onClick: () => App.toggle('rulers') },
      { label: t('menu.snap'), onClick: () => App.toggle('snap') },
      { label: t('menu.margins'), onClick: () => App.toggle('margins') },
      { sep: true },
      { label: t('menu.preview'), onClick: () => App.togglePreview() }
    ],
    insert: [
      { label: t('menu.text'), onClick: () => App.addText('body') },
      { label: t('menu.heading'), onClick: () => App.addText('heading') },
      { label: t('menu.rect'), onClick: () => App.addShape('rect') },
      { label: t('menu.circle'), onClick: () => App.addShape('ellipse') },
      { label: t('menu.line'), onClick: () => App.addLine(2) },
      { sep: true },
      { label: t('menu.table'), onClick: () => App.addTable() },
      { label: t('menu.chart'), onClick: () => App.addChart('bar') },
      { sep: true },
      { label: t('menu.image'), onClick: () => App.pickImage() }
    ],
    page: [
      { label: t('menu.addPage'), onClick: () => { State.addPage(); App.syncUI(); } },
      { label: t('menu.dupPage'), onClick: () => { State.duplicatePage(); App.syncUI(); } },
      { label: t('menu.delPage'), onClick: () => {
        if (State.doc.pages.length <= 1) { App.toast(t('msg.cannotDeleteLastPage'), 'err'); return; }
        App.confirm(t('msg.confirmDeletePage'), () => { State.removePage(); App.syncUI(); });
      } },
      { sep: true },
      { label: t('menu.prevPage'), onClick: () => { State.gotoPage(State.pageIndex - 1); App.syncUI(); } },
      { label: t('menu.nextPage'), onClick: () => { State.gotoPage(State.pageIndex + 1); App.syncUI(); } },
      { sep: true },
      { label: t('menu.managePages'), onClick: () => Panels.show('pages') }
    ]
  });

  App.openMenu = function (name, anchor) {
    const pop = U.$('#menuPop');
    if (!pop) return;
    U.clear(pop);
    (menus()[name] || []).forEach(item => {
      if (item.sep) { pop.appendChild(U.el('div', { class: 'menu-sep' })); return; }
      const b = U.el('button', { class: 'menu-item' });
      b.appendChild(U.el('span', { text: item.label }));
      if (item.key) b.appendChild(U.el('span', { class: 'mi-key', text: item.key }));
      b.addEventListener('click', () => { App.closeMenu(); if (item.onClick) item.onClick(); });
      pop.appendChild(b);
    });
    const r = anchor.getBoundingClientRect();
    pop.hidden = false;
    const pw = pop.offsetWidth;
    const dir = document.documentElement.dir;
    let left = dir === 'rtl' ? r.right - pw : r.left;
    left = U.clamp(left, 8, window.innerWidth - pw - 8);
    pop.style.left = left + 'px';
    pop.style.top = (r.bottom + 6) + 'px';
    U.$$('.tb-btn').forEach(x => x.classList.toggle('open', x === anchor));
  };
  App.closeMenu = function () {
    const pop = U.$('#menuPop');
    if (pop) pop.hidden = true;
    U.$$('.tb-btn').forEach(x => x.classList.remove('open'));
  };

  App.toggle = function (key) {
    State.settings[key] = !State.settings[key];
    App.saveSettings();
    App.syncUI();
    State.emit('render');
  };

  /* ---------- export dialog ---------- */
  App.showExport = function () {
    const bodyEl = U.el('div', { class: 'export-opts' });

    const fmtRow = U.el('div', { class: 'export-opt-row' });
    const fmtLbl = U.el('div');
    fmtLbl.appendChild(U.el('div', { class: 'eo-label', text: t('export.format') }));
    fmtLbl.appendChild(U.el('div', { class: 'eo-desc', text: t('export.formatHint') }));
    fmtRow.appendChild(fmtLbl);
    const fmtSel = U.el('select', { class: 'sel' });
    [['pdf', t('export.pdfDesc')], ['png', t('export.pngDesc')], ['jpg', t('export.jpgDesc')], ['svg', t('export.svgDesc')], ['json', t('export.jsonDesc')]]
      .forEach(([v, l]) => fmtSel.appendChild(U.el('option', { value: v, text: l })));
    fmtRow.appendChild(fmtSel);
    bodyEl.appendChild(fmtRow);

    const scopeRow = U.el('div', { class: 'export-opt-row' });
    const scopeLbl = U.el('div');
    scopeLbl.appendChild(U.el('div', { class: 'eo-label', text: t('export.scope') }));
    scopeLbl.appendChild(U.el('div', { class: 'eo-desc', text: t('export.scopeHint') }));
    scopeRow.appendChild(scopeLbl);
    const scopeSel = U.el('select', { class: 'sel' });
    scopeSel.appendChild(U.el('option', { value: 'all', text: t('export.allPages') }));
    scopeSel.appendChild(U.el('option', { value: 'one', text: t('export.currentPage') }));
    scopeRow.appendChild(scopeSel);
    bodyEl.appendChild(scopeRow);

    const qRow = U.el('div', { class: 'export-opt-row' });
    const qLbl = U.el('div');
    qLbl.appendChild(U.el('div', { class: 'eo-label', text: t('export.quality') }));
    qLbl.appendChild(U.el('div', { class: 'eo-desc', text: t('export.qualityHint') }));
    qRow.appendChild(qLbl);
    const qSel = U.el('select', { class: 'sel' });
    [['2', t('export.qNormal')], ['3', t('export.qHigh')], ['4', t('export.qPrint')], ['6', t('export.qUltra')]]
      .forEach(([v, l]) => qSel.appendChild(U.el('option', { value: v, text: l })));
    qSel.value = '3';
    qRow.appendChild(qSel);
    bodyEl.appendChild(qRow);

    const prog = U.el('div', { class: 'progress-bar' });
    prog.appendChild(U.el('i'));
    prog.style.display = 'none';
    bodyEl.appendChild(prog);

    const info = U.el('div', { class: 'eo-desc', text: '' });
    bodyEl.appendChild(info);

    const m = App.modal({
      title: t('export.title'),
      body: bodyEl,
      buttons: [
        { label: t('btn.cancel') },
        { label: t('btn.export'), primary: true, close: false, onClick: async () => {
          const fmt = fmtSel.value;
          const allPages = scopeSel.value === 'all';
          const scale = parseFloat(qSel.value);
          prog.style.display = 'block';
          const bar = prog.firstChild;
          info.textContent = t('export.progress');
          try {
            if (fmt === 'json') {
              Exporters.exportJSON();
              info.textContent = t('msg.exportedProject');
            } else if (fmt === 'svg') {
              Exporters.exportSVG({ allPages });
              info.textContent = t('msg.exportedSvg');
            } else if (fmt === 'pdf') {
              await Exporters.exportPDF({ allPages, scale, onProgress: (p) => { bar.style.width = (p * 100) + '%'; } });
              info.textContent = t('msg.exportedPdf');
            } else {
              await Exporters.exportImages({ format: fmt, allPages, scale });
              info.textContent = t('msg.exportedImages');
            }
            App.toast(t('msg.exported'), 'ok');
            setTimeout(() => App.closeModal(), 700);
          } catch (err) {
            console.error(err);
            info.textContent = t('msg.exportFailedDetail') + err.message;
            App.toast(t('msg.exportFailed'), 'err');
          }
        } }
      ]
    });
    return m;
  };

  /* ---------- projects ---------- */
  App.newProject = function () {
    App.confirm(t('msg.confirmNew'), () => {
      State.newDoc(null);
      App.syncUI();
      App.toast(t('msg.newProject'), 'ok');
    });
  };

  App.openProject = async function () {
    const file = await U.pickFile('.json,application/json');
    if (!file) return;
    try {
      await Exporters.importJSON(file);
      App.syncUI();
      App.toast(t('msg.projectOpened'), 'ok');
    } catch (e) {
      App.toast(t('msg.invalidFile'), 'err');
    }
  };

  App.showProjects = function () {
    const list = State.listProjects();
    const wrap = U.el('div');
    if (!list.length) {
      wrap.appendChild(U.el('div', { class: 'empty-hint', text: t('msg.noSavedProjects') }));
    } else {
      list.forEach(p => {
        const row = U.el('div', { class: 'export-opt-row' });
        const info = U.el('div');
        info.appendChild(U.el('div', { class: 'eo-label', text: p.title }));
        info.appendChild(U.el('div', { class: 'eo-desc', text: U.fmtDate(p.at) + ' · ' + p.pages + ' ' + t('app.pagesSuffix') }));
        row.appendChild(info);
        const btns = U.el('div', { style: { display: 'flex', gap: '6px' } });
        const open = U.el('button', { class: 'mini-btn accent', text: t('app.open') });
        open.addEventListener('click', () => {
          State.load(p.data);
          App.syncUI();
          App.closeModal();
          App.toast(t('msg.projectOpened'), 'ok');
        });
        const del = U.el('button', { class: 'mini-btn', text: t('app.delete') });
        del.addEventListener('click', () => {
          State.deleteProject(p.id);
          App.closeModal();
          App.showProjects();
        });
        btns.appendChild(open); btns.appendChild(del);
        row.appendChild(btns);
        wrap.appendChild(row);
      });
    }
    App.modal({ title: t('menu.savedProjects'), body: wrap, buttons: [{ label: t('btn.close') }] });
  };

  App.pickImage = async function () {
    const files = await U.pickFile('image/*', true);
    if (files && files.length) App.uploadImages(files);
  };

  /* ---------- preview ---------- */
  App.togglePreview = function () {
    const app = U.$('#app');
    if (!app) return;
    app.classList.toggle('preview-mode');
    if (app.classList.contains('preview-mode')) {
      Interact.zoomFit();
      App.toast(t('msg.previewMode'), 'ok');
    }
  };

  /* ---------- UI sync ---------- */
  App.syncUI = function () {
    const doc = State.doc;
    if (!doc) return;

    const titleInp = U.$('#docTitle');
    if (titleInp && document.activeElement !== titleInp) titleInp.value = doc.title;

    const zp = U.$('#zoomVal');
    if (zp) zp.textContent = Math.round(State.zoom * 100) + '%';
    const sz = U.$('#statusZoom');
    if (sz) sz.textContent = Math.round(State.zoom * 100) + '%';

    const sp = U.$('#statusPage');
    if (sp) sp.textContent = t('status.page') + ' ' + (State.pageIndex + 1) + ' ' + t('status.of') + ' ' + doc.pages.length;

    const ss = U.$('#statusSel');
    if (ss) {
      const n = State.selection.length;
      ss.textContent = n === 0 ? t('status.noSelection') : n === 1 ? t('status.elementSelected') : n + ' ' + t('status.elementsSelected');
    }

    const undo = U.$('#btnUndo'), redo = U.$('#btnRedo');
    if (undo) undo.disabled = !State.canUndo();
    if (redo) redo.disabled = !State.canRedo();

    ['grid', 'rulers', 'snap'].forEach(k => {
      const b = U.$('#btn' + k.charAt(0).toUpperCase() + k.slice(1));
      if (b) b.classList.toggle('on', !!State.settings[k]);
    });

    const rh = U.$('#rulerH'), rv = U.$('#rulerV'), rc = U.$('#rulerCorner');
    const sc = U.$('#canvasScroll');
    const showRulers = !!State.settings.rulers;
    if (rh) rh.classList.toggle('hidden', !showRulers);
    if (rv) rv.classList.toggle('hidden', !showRulers);
    if (rc) rc.classList.toggle('hidden', !showRulers);
    if (sc) sc.classList.toggle('no-rulers', !showRulers);

    /* zoom: scale the page host and grow the stage so scrollbars stay correct */
    const stage = U.$('#canvasStage');
    const host = U.$('#pageHost');
    const D = State.doc.page;
    if (stage && host && D) {
      const w = D.w * State.PXMM, h = D.h * State.PXMM;
      stage.style.width = Math.round(w * State.zoom) + 'px';
      stage.style.height = Math.round(h * State.zoom) + 'px';
      stage.style.transform = 'none';
      host.style.transformOrigin = 'top left';
      host.style.transform = 'scale(' + State.zoom + ')';
    }
  };

  /* ---------- zoom presets ---------- */
  App.showZoomMenu = function (anchor) {
    const old = U.$('#zoomMenu');
    if (old) { old.remove(); return; }
    const m = U.el('div', { class: 'zoom-menu' });
    m.id = 'zoomMenu';
    const items = [
      { label: t('menu.fitScreen'), key: 'Ctrl+0', fn: () => Interact.zoomFit() },
      { label: t('menu.fitWidth'), key: '', fn: () => {
        const sc = U.$('#canvasScroll');
        if (!sc) return;
        const z = (sc.clientWidth - 110) / (State.doc.page.w * State.PXMM);
        State.setZoom(U.clamp(z, 0.1, 4));
      } },
      { label: '100%', key: 'Ctrl+1', fn: () => State.setZoom(1) },
      { label: '150%', key: '', fn: () => State.setZoom(1.5) },
      { label: '200%', key: '', fn: () => State.setZoom(2) },
      { label: '400%', key: '', fn: () => State.setZoom(4) }
    ];
    items.forEach(it => {
      const b = U.el('button');
      b.appendChild(U.el('span', { text: it.label }));
      if (it.key) b.appendChild(U.el('span', { class: 'zm-key', text: it.key }));
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        m.remove();
        it.fn();
      });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth;
    m.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8)) + 'px';
    m.style.top = (r.bottom + 6) + 'px';
    setTimeout(() => {
      document.addEventListener('pointerdown', function close(ev) {
        if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('pointerdown', close); }
      });
    }, 0);
  };

  /* ---------- render pipeline ---------- */
  App.render = function () {
    const host = U.$('#pageHost');
    if (!host || !State.doc) return;
    Render.renderPage(host);
    App.syncUI();
    if (State.settings.rulers) Render.renderRulers();
  };

  /* ---------- AI panel ---------- */
  App.showAI = function () {
    const b = U.$('#panelBody');
    if (!b) return;
    U.$$('.rail-btn').forEach(x => x.classList.toggle('active', x.getAttribute('data-panel') === 'ai'));
    U.$('#panelTitle').textContent = t('panel.ai');
    U.clear(b);

    const chat = U.el('div', { class: 'ai-chat' });
    chat.id = 'aiChat';
    const hello = U.el('div', { class: 'ai-msg bot' });
    hello.innerHTML = t('ai.hello');
    chat.appendChild(hello);
    b.appendChild(chat);

    const chips = U.el('div', { class: 'ai-chips' });
    [t('ai.suggest1'), t('ai.suggest2'), t('ai.suggest3'), t('ai.suggest4'), t('ai.suggest5')].forEach(c => {
      const chip = U.el('button', { class: 'ai-chip', text: c });
      chip.addEventListener('click', () => App.aiSend(c));
      chips.appendChild(chip);
    });
    b.appendChild(chips);

    const wrap = U.el('div', { class: 'ai-input-wrap' });
    const ta = U.el('textarea', { class: 'ai-input', placeholder: t('ai.placeholder') });
    ta.id = 'aiInput';
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); App.aiSend(ta.value); ta.value = ''; }
    });
    const send = U.el('button', { class: 'ai-send' });
    send.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-6Z"/></svg>';
    send.addEventListener('click', () => { App.aiSend(ta.value); ta.value = ''; });
    wrap.appendChild(ta);
    wrap.appendChild(send);
    b.appendChild(wrap);
  };

  App.aiSend = function (text) {
    const msg = String(text || '').trim();
    if (!msg) return;
    const chat = U.$('#aiChat');
    if (!chat) return;

    const u = U.el('div', { class: 'ai-msg user', text: msg });
    chat.appendChild(u);

    const thinking = U.el('div', { class: 'ai-msg bot', text: t('ai.thinking') });
    chat.appendChild(thinking);
    chat.scrollTop = chat.scrollHeight;

    setTimeout(() => {
      thinking.remove();
      const kind = AI.detectIntent(msg);
      const reply = U.el('div', { class: 'ai-msg bot' });

      if (kind === 'palette') {
        const pal = AI.palette(msg);
        reply.innerHTML = t('ai.paletteReply');
        const sw = U.el('div', { class: 'swatches' });
        sw.style.marginTop = '8px';
        Object.keys(pal).forEach(k => {
          const c = U.el('div', { class: 'swatch', title: k + ' ' + pal[k] });
          c.style.background = pal[k];
          c.addEventListener('click', () => App.applyColor(pal[k]));
          sw.appendChild(c);
        });
        reply.appendChild(sw);
        chat.appendChild(reply);
      } else {
        const built = AI.buildPage(msg, kind);
        const page = State.page();
        built.els.forEach(el => {
          el.id = U.uid(el.type);
          page.elements.push(el);
        });
        State.pushHistory('ai layout');
        App.render();
        Props.render();
        reply.innerHTML = t('ai.done');
        chat.appendChild(reply);
        App.toast(t('msg.designGenerated'), 'ok');
      }
      chat.scrollTop = chat.scrollHeight;
    }, 420);
  };

  /* ---------- theme dialog ---------- */
  App.showTheme = function () {
    const wrap = U.el('div');
    wrap.appendChild(U.el('div', { class: 'section-title', text: t('theme.title') }));
    const themes = [['dark', t('theme.dark')], ['light', t('theme.light')], ['midnight', t('theme.midnight')], ['oled', t('theme.oled')]];
    const g = U.el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '8px' } });
    themes.forEach(([id, label]) => {
      const b = U.el('button', { class: 'mini-btn' + (State.settings.theme === id ? ' accent' : ''), text: label });
      b.addEventListener('click', () => { App.applyTheme(id); App.closeModal(); App.showTheme(); });
      g.appendChild(b);
    });
    wrap.appendChild(g);

    wrap.appendChild(U.el('div', { class: 'section-title', text: t('theme.primary'), style: { marginTop: '16px' } }));
    const accents = ['#6c5ce7', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6'];
    const ag = U.el('div', { class: 'swatches' });
    accents.forEach(c => {
      const s = U.el('div', { class: 'swatch' });
      s.style.background = c;
      s.addEventListener('click', () => { App.applyAccent(c); App.closeModal(); App.showTheme(); });
      ag.appendChild(s);
    });
    wrap.appendChild(ag);

    App.modal({ title: t('theme.title'), body: wrap, buttons: [{ label: t('btn.close') }] });
  };

  /* ---------- toolbar / bindings ---------- */
  App.bindToolbar = function () {
    U.$$('.tb-btn[data-menu]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const name = btn.getAttribute('data-menu');
        const pop = U.$('#menuPop');
        if (pop && !pop.hidden && btn.classList.contains('open')) { App.closeMenu(); return; }
        App.openMenu(name, btn);
      });
    });

    document.addEventListener('click', (e) => {
      const pop = U.$('#menuPop');
      if (pop && !pop.hidden && !pop.contains(e.target)) App.closeMenu();
    });

    const bind = (sel, fn) => { const el = U.$(sel); if (el) el.addEventListener('click', fn); };
    bind('#btnUndo', () => State.undo());
    bind('#btnRedo', () => State.redo());
    bind('#btnZoomIn', () => State.setZoom(State.zoom * 1.15));
    bind('#btnZoomOut', () => State.setZoom(State.zoom / 1.15));
    bind('#btnZoomFit', () => Interact.zoomFit());
    bind('#btnGrid', () => App.toggle('grid'));
    bind('#btnRulers', () => App.toggle('rulers'));
    bind('#btnSnap', () => App.toggle('snap'));
    bind('#btnPreview', () => App.togglePreview());
    bind('#btnExport', () => App.showExport());
    bind('#btnTheme', () => App.showTheme());
    bind('#btnSave', () => { State.saveProject(); App.toast(t('msg.saved'), 'ok'); });
    bind('#btnNew', () => App.newProject());
    bind('#btnOpen', () => App.openProject());

    const langBtn = U.$('#btnLang');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const langs = I18N.LANGS;
        const idx = langs.findIndex(l => l.code === State.settings.lang);
        const next = langs[(idx + 1) % langs.length];
        App.applyLang(next.code);
        App.toast(next.label, 'ok');
      });
    }

    const titleInp = U.$('#docTitle');
    if (titleInp) {
      titleInp.addEventListener('input', () => {
        State.doc.title = titleInp.value;
        State.scheduleAutosave();
      });
    }

    U.$$('.rail-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-panel');
        if (p === 'ai') App.showAI();
        else Panels.show(p);
      });
    });

    const closePanel = U.$('#btnClosePanel') || U.$('#panelClose');
    if (closePanel) closePanel.addEventListener('click', () => Panels.hide());

    /* zoom value button -> preset menu */
    const zv = U.$('#zoomVal');
    if (zv) zv.addEventListener('click', (e) => { e.stopPropagation(); App.showZoomMenu(zv); });

    const modalRoot = U.$('#modalRoot');
    if (modalRoot) {
      modalRoot.addEventListener('click', (e) => { if (e.target === modalRoot) App.closeModal(); });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        App.closeMenu();
        const app = U.$('#app');
        if (app && app.classList.contains('preview-mode')) app.classList.remove('preview-mode');
        if (modalRoot && !modalRoot.hidden) App.closeModal();
      }
    });
  };

  /* ---------- init ---------- */
  App.init = function () {
    App.loadSettings();

    const theme = State.settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    const appEl = U.$('#app');
    if (appEl) appEl.setAttribute('data-theme', theme);

    if (State.settings.accent) App.applyAccent(State.settings.accent);
    if (State.settings.lang) {
      I18N.set(State.settings.lang);
      const lb = U.$('#btnLang');
      if (lb) lb.textContent = (I18N.LANGS.find(l => l.code === State.settings.lang) || {}).short || 'AR';
    }

    State.init();
    App.bindToolbar();
    App.render();
    Panels.show('templates');
    Props.render();

    Interact.init();
    if (typeof TextFlow !== 'undefined' && TextFlow.init) TextFlow.init();

    State.on('render', () => App.render());
    /* selection must repaint the selection layer immediately (no drag needed) */
    State.on('selection', () => {
      Render.renderSelection();
      Props.render();
      App.syncUI();
      if (global.CtxMenu) CtxMenu.quick(State.selectedEl());
    });
    State.on('page', () => { App.render(); Panels.refresh(); });
    State.on('pages', () => { App.syncUI(); Panels.refresh(); });
    State.on('zoom', () => {
      App.syncUI();
      if (State.settings.rulers) Render.renderRulers();
      if (global.CtxMenu) CtxMenu.quick(State.selectedEl());
    });
    State.on('edittext', (el) => { if (el) Interact.editText(el); });
    State.on('element', () => { if (global.CtxMenu) CtxMenu.quick(State.selectedEl()); });

    setTimeout(() => { try { Interact.zoomFit(); } catch (e) {} }, 120);

    console.log('[Books Maker] ready —', State.doc.pages.length, 'page(s)');
  };

  global.App = App;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    App.init();
  }

})(window);
