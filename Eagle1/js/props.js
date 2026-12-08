/* ============================================================
   Books Maker — props.js
   Right properties panel: page + element properties
   ============================================================ */
(function (global) {
  'use strict';

  const PR = {};
  const body = () => U.$('#propsBody');
  const titleEl = () => U.$('#propsTitle');

  /* ---------- control builders ---------- */
  function field(label, node) {
    const f = U.el('div', { class: 'field' });
    if (label) f.appendChild(U.el('div', { class: 'field-label', text: label }));
    f.appendChild(node);
    return f;
  }
  function row() {
    const r = U.el('div', { class: 'field-row' });
    for (let i = 0; i < arguments.length; i++) if (arguments[i]) r.appendChild(arguments[i]);
    return r;
  }
  function sec(label) { return U.el('div', { class: 'section-title', text: label }); }

  function numInp(value, onChange, opts) {
    const o = opts || {};
    const inp = U.el('input', { class: 'inp', type: 'number' });
    inp.value = value == null ? '' : U.round(value, 2);
    if (o.min != null) inp.min = o.min;
    if (o.max != null) inp.max = o.max;
    if (o.step != null) inp.step = o.step;
    inp.addEventListener('change', () => {
      const v = parseFloat(inp.value);
      if (!isNaN(v)) onChange(v);
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
    return inp;
  }

  function colorInp(value, onChange) {
    const wrap = U.el('div', { class: 'color-wrap' });
    const sw = U.el('input', { class: 'color-inp', type: 'color' });
    sw.value = /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#6c5ce7';
    const txt = U.el('input', { class: 'inp', type: 'text' });
    txt.value = value || '';
    sw.addEventListener('input', () => { txt.value = sw.value; onChange(sw.value); });
    txt.addEventListener('change', () => {
      const v = txt.value.trim();
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) { sw.value = v; onChange(v); }
    });
    wrap.appendChild(sw);
    wrap.appendChild(txt);
    return wrap;
  }

  function selInp(options, value, onChange) {
    const s = U.el('select', { class: 'sel' });
    options.forEach(o => {
      const opt = U.el('option', { value: o.value, text: o.label });
      if (String(o.value) === String(value)) opt.selected = true;
      s.appendChild(opt);
    });
    s.addEventListener('change', () => onChange(s.value));
    return s;
  }

  function segInp(items, value, onChange) {
    const g = U.el('div', { class: 'seg' });
    items.forEach(it => {
      const b = U.el('button', { title: it.title || it.label || '' });
      if (it.icon) b.innerHTML = it.icon;
      else b.textContent = it.label;
      if (String(it.value) === String(value)) b.classList.add('active');
      b.addEventListener('click', () => {
        U.$$('button', g).forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        onChange(it.value);
      });
      g.appendChild(b);
    });
    return g;
  }

  function rangeInp(value, min, max, step, onChange) {
    const wrap = U.el('div', { class: 'range-wrap' });
    const r = U.el('input', { type: 'range', min: min, max: max, step: step || 1 });
    r.value = value;
    const out = U.el('span', { class: 'range-val', text: String(value) });
    r.addEventListener('input', () => { out.textContent = r.value; onChange(parseFloat(r.value)); });
    wrap.appendChild(r);
    wrap.appendChild(out);
    return wrap;
  }

  function checkInp(label, checked, onChange) {
    const l = U.el('label', { class: 'chk' });
    const c = U.el('input', { type: 'checkbox' });
    c.checked = !!checked;
    c.addEventListener('change', () => onChange(c.checked));
    l.appendChild(c);
    l.appendChild(U.el('span', { text: label }));
    return l;
  }

  function btnRow(items) {
    const r = U.el('div', { class: 'btn-row' });
    items.forEach(it => {
      const b = U.el('button', { class: 'mini-btn' + (it.accent ? ' accent' : ''), text: it.label, title: it.title || it.label });
      b.addEventListener('click', it.onClick);
      r.appendChild(b);
    });
    return r;
  }

  /* ---------- page properties ---------- */
  function renderPageProps() {
    const b = body();
    U.clear(b);
    titleEl().textContent = t('props.page');
    const D = State.doc.page;

    b.appendChild(sec(t('sec.page')));

    const sizeOpts = Object.keys(State.PAGE_SIZES).map(k => {
      const s = State.PAGE_SIZES[k];
      return { value: k, label: s.labelKey ? t(s.labelKey) : s.label };
    });
    b.appendChild(field(t('f.pageSize'), selInp(sizeOpts, D.sizeKey || 'custom', (v) => {
      State.setPageSize(v);
      Props.render();
    })));

    b.appendChild(field(t('f.orientation'), segInp([
      { value: 'portrait', label: t('val.portrait') },
      { value: 'landscape', label: t('val.landscape') }
    ], D.w > D.h ? 'landscape' : 'portrait', (v) => {
      const w = D.w, h = D.h;
      if (v === 'landscape' && w < h) { D.w = h; D.h = w; }
      if (v === 'portrait' && w > h) { D.w = h; D.h = w; }
      State.pushHistory('orientation');
      State.emit('render'); State.emit('pages');
      Props.render();
    })));

    b.appendChild(field(t('f.width') + ' / ' + t('f.height'), row(
      numInp(D.w, (v) => { D.w = U.clamp(v, 20, 2000); State.pushHistory('size'); State.emit('render'); }, { min: 20, step: 1 }),
      numInp(D.h, (v) => { D.h = U.clamp(v, 20, 2000); State.pushHistory('size'); State.emit('render'); }, { min: 20, step: 1 })
    )));

    b.appendChild(field(t('f.background'), colorInp(State.page().bg || '#ffffff', (v) => {
      State.page().bg = v;
      State.pushHistory('page bg');
      State.emit('render');
    })));

    b.appendChild(sec(t('sec.margins')));
    b.appendChild(field(t('f.margin') + ' (mm)', numInp(D.margin || 15, (v) => {
      D.margin = U.clamp(v, 0, 60);
      State.pushHistory('margin');
      State.emit('render');
    }, { min: 0, max: 60, step: 1 })));

    b.appendChild(field(t('f.bleed') + ' (mm)', numInp(D.bleed || 3, (v) => {
      D.bleed = U.clamp(v, 0, 20);
      State.pushHistory('bleed');
    }, { min: 0, max: 20, step: 0.5 })));

    b.appendChild(sec(t('sec.guides')));
    b.appendChild(checkInp(t('chk.showMargins'), State.settings.margins, (v) => {
      State.settings.margins = v; State.emit('render'); App.saveSettings();
    }));
    b.appendChild(checkInp(t('chk.showSafe'), State.settings.safe, (v) => {
      State.settings.safe = v; State.emit('render'); App.saveSettings();
    }));
    b.appendChild(checkInp(t('chk.showBleed'), State.settings.bleed, (v) => {
      State.settings.bleed = v; State.emit('render'); App.saveSettings();
    }));
    b.appendChild(checkInp(t('chk.showGrid'), State.settings.grid, (v) => {
      State.settings.grid = v; State.emit('render'); App.saveSettings();
    }));

    b.appendChild(sec(t('sec.bgPresets')));
    const g = U.el('div', { class: 'swatches' });
    Assets.GRADIENTS.forEach(gr => {
      const sw = U.el('div', { class: 'swatch', title: Assets.L(gr) });
      sw.style.background = gr.css;
      sw.addEventListener('click', () => {
        State.page().bg = gr.css;
        State.pushHistory('page bg');
        State.emit('render');
        Props.render();
      });
      g.appendChild(sw);
    });
    b.appendChild(g);

    b.appendChild(sec(t('sec.patterns')));
    const pg = U.el('div', { class: 'swatches' });
    Assets.PATTERNS.forEach(p => {
      const sw = U.el('div', { class: 'swatch', title: Assets.L(p) });
      sw.style.background = '#ffffff';
      sw.style.backgroundImage = p.css;
      sw.addEventListener('click', () => {
        State.page().bg = p.id;
        State.pushHistory('page pattern');
        State.emit('render');
        Props.render();
      });
      pg.appendChild(sw);
    });
    b.appendChild(pg);
  }

  /* ---------- element properties ---------- */
  function renderElementProps(el) {
    const b = body();
    U.clear(b);
    titleEl().textContent = t('props.element');

    /* quick actions */
    const qa = U.el('div', { class: 'props-quick' });
    if (el.type === 'text') {
      const ed = U.el('button', { class: 'mini-btn accent', text: '✎ ' + t('btn.editInPage') });
      ed.addEventListener('click', () => Interact.editText(el));
      qa.appendChild(ed);
    }
    const dupBtn = U.el('button', { class: 'mini-btn', text: '⧉ ' + t('btn.duplicate') });
    dupBtn.addEventListener('click', () => { State.duplicateElements([el.id]); Props.render(); });
    qa.appendChild(dupBtn);
    const lockBtn = U.el('button', { class: 'mini-btn', text: el.locked ? '🔓 ' + t('btn.unlock') : '🔒 ' + t('btn.lock') });
    lockBtn.addEventListener('click', () => {
      State.updateElement(el.id, { locked: !el.locked });
      State.emit('selection', State.selection);
      Props.render();
    });
    qa.appendChild(lockBtn);
    const delBtn = U.el('button', { class: 'mini-btn danger', text: '🗑 ' + t('btn.delete') });
    delBtn.addEventListener('click', () => { State.removeElements([el.id]); Props.render(); });
    qa.appendChild(delBtn);
    b.appendChild(qa);

    /* position & size */
    b.appendChild(sec(t('sec.position')));
    b.appendChild(field(t('f.x') + ' / ' + t('f.y'), row(
      numInp(el.x, (v) => { el.x = v; State.pushHistory('pos'); State.emit('render'); }, { step: 0.5 }),
      numInp(el.y, (v) => { el.y = v; State.pushHistory('pos'); State.emit('render'); }, { step: 0.5 })
    )));
    b.appendChild(field(t('f.width') + ' / ' + t('f.height'), row(
      numInp(el.w, (v) => { el.w = Math.max(1, v); State.pushHistory('size'); State.emit('render'); }, { min: 1, step: 0.5 }),
      numInp(el.h, (v) => { el.h = Math.max(1, v); State.pushHistory('size'); State.emit('render'); }, { min: 1, step: 0.5 })
    )));
    b.appendChild(field(t('f.rotation') + ' (°)', numInp(el.rot || 0, (v) => {
      el.rot = v; State.pushHistory('rot'); State.emit('render');
    }, { step: 1 })));
    b.appendChild(field(t('f.opacity'), rangeInp(Math.round((el.opacity == null ? 1 : el.opacity) * 100), 0, 100, 1, (v) => {
      el.opacity = v / 100; State.emit('render');
    })));

    /* type specific */
    if (el.type === 'text') renderTextProps(b, el);
    else if (el.type === 'shape' || el.type === 'line') renderShapeProps(b, el);
    else if (el.type === 'image') renderImageProps(b, el);
    else if (el.type === 'table') renderTableProps(b, el);
    else if (el.type === 'chart') renderChartProps(b, el);

    /* arrange */
    b.appendChild(sec(t('sec.arrange')));
    b.appendChild(btnRow([
      { label: t('btn.forward'), onClick: () => { State.reorder(el.id, 'forward'); Props.render(); } },
      { label: t('btn.backward'), onClick: () => { State.reorder(el.id, 'backward'); Props.render(); } },
      { label: t('btn.front'), onClick: () => { State.reorder(el.id, 'front'); Props.render(); } },
      { label: t('btn.back'), onClick: () => { State.reorder(el.id, 'back'); Props.render(); } }
    ]));
    b.appendChild(btnRow([
      { label: el.locked ? t('btn.unlock') : t('btn.lock'), onClick: () => { el.locked = !el.locked; State.pushHistory('lock'); State.emit('render'); Props.render(); } },
      { label: t('btn.duplicate'), onClick: () => { State.duplicateElements([el.id]); Props.render(); } },
      { label: t('btn.delete'), onClick: () => { State.removeElements([el.id]); Props.render(); } }
    ]));
  }

  function renderTextProps(b, el) {
    b.appendChild(sec(t('sec.typography')));
    const fams = Fonts.all().map(f => ({ value: f.family, label: f.label }));
    b.appendChild(field(t('f.font'), selInp(fams, el.font, (v) => {
      el.font = v; State.pushHistory('font'); State.emit('render');
    })));
    b.appendChild(field(t('f.size') + ' (pt) / ' + t('f.weight'), row(
      numInp(el.size, (v) => { el.size = U.clamp(v, 4, 400); State.pushHistory('size'); State.emit('render'); }, { min: 4, max: 400, step: 0.5 }),
      selInp([300, 400, 500, 600, 700, 800, 900].map(w => ({ value: w, label: String(w) })), el.weight, (v) => {
        el.weight = parseInt(v, 10); State.pushHistory('weight'); State.emit('render');
      })
    )));
    b.appendChild(field(t('f.color'), colorInp(el.color, (v) => {
      el.color = v; State.pushHistory('color'); State.emit('render');
    })));
    b.appendChild(field(t('f.align'), segInp([
      { value: 'right', label: t('val.right') }, { value: 'center', label: t('val.center') }, { value: 'left', label: t('val.left') }
    ], el.align, (v) => { el.align = v; State.pushHistory('align'); State.emit('render'); })));
    b.appendChild(field(t('f.direction'), segInp([
      { value: 'rtl', label: 'RTL' }, { value: 'ltr', label: 'LTR' }
    ], el.dir, (v) => { el.dir = v; State.pushHistory('dir'); State.emit('render'); })));
    b.appendChild(field(t('f.lineHeight'), numInp(el.lineHeight, (v) => {
      el.lineHeight = U.clamp(v, 0.8, 4); State.pushHistory('lh'); State.emit('render');
    }, { min: 0.8, max: 4, step: 0.05 })));
    b.appendChild(field(t('f.letterSpacing'), numInp(el.letterSpacing || 0, (v) => {
      el.letterSpacing = v; State.pushHistory('ls'); State.emit('render');
    }, { step: 0.1 })));
    b.appendChild(field(t('f.padding') + ' (mm)', numInp(el.padding || 0, (v) => {
      el.padding = U.clamp(v, 0, 40); State.pushHistory('pad'); State.emit('render');
    }, { min: 0, max: 40, step: 0.5 })));
    b.appendChild(field(t('f.columns'), numInp(el.columns || 1, (v) => {
      el.columns = U.clamp(Math.round(v), 1, 6); State.pushHistory('cols'); State.emit('render');
    }, { min: 1, max: 6, step: 1 })));
    b.appendChild(checkInp(t('val.italic'), el.italic, (v) => { el.italic = v; State.pushHistory('italic'); State.emit('render'); }));
    b.appendChild(checkInp(t('val.underline'), el.underline, (v) => { el.underline = v; State.pushHistory('underline'); State.emit('render'); }));
    b.appendChild(checkInp(t('val.textShadow'), el.shadow, (v) => { el.shadow = v; State.pushHistory('shadow'); State.emit('render'); }));

    b.appendChild(sec(t('sec.content')));
    const ta = U.el('textarea', { class: 'inp' });
    ta.value = el.text || '';
    ta.addEventListener('input', () => { el.text = ta.value; State.emit('render'); });
    ta.addEventListener('change', () => State.pushHistory('text'));
    b.appendChild(ta);
  }

  function renderShapeProps(b, el) {
    b.appendChild(sec(t('sec.shape')));
    const shapes = Object.keys(Assets.SHAPES).map(k => ({ value: k, label: Assets.L(Assets.SHAPES[k]) }));
    b.appendChild(field(t('sec.shape'), selInp(shapes, el.shape || 'rect', (v) => {
      el.shape = v; State.pushHistory('shape'); State.emit('render');
    })));
    b.appendChild(field(t('f.fill'), colorInp(el.fill, (v) => {
      el.fill = v; State.pushHistory('fill'); State.emit('render');
    })));
    b.appendChild(field(t('f.stroke'), colorInp(el.stroke === 'none' ? '' : el.stroke, (v) => {
      el.stroke = v || 'none'; State.pushHistory('stroke'); State.emit('render');
    })));
    b.appendChild(field(t('f.strokeWidth'), numInp(el.strokeWidth || 0, (v) => {
      el.strokeWidth = U.clamp(v, 0, 40); State.pushHistory('sw'); State.emit('render');
    }, { min: 0, max: 40, step: 0.5 })));
    b.appendChild(field(t('f.radius') + ' (mm)', numInp(el.radius || 0, (v) => {
      el.radius = U.clamp(v, 0, 100); State.pushHistory('radius'); State.emit('render');
    }, { min: 0, max: 100, step: 0.5 })));
    b.appendChild(checkInp(t('val.shadow'), el.shadow, (v) => { el.shadow = v; State.pushHistory('shadow'); State.emit('render'); }));

    b.appendChild(sec(t('sec.gradients')));
    const g = U.el('div', { class: 'swatches' });
    Assets.GRADIENTS.forEach(gr => {
      const sw = U.el('div', { class: 'swatch', title: Assets.L(gr) });
      sw.style.background = gr.css;
      sw.addEventListener('click', () => { el.fill = gr.css; State.pushHistory('fill'); State.emit('render'); Props.render(); });
      g.appendChild(sw);
    });
    b.appendChild(g);
  }

  function renderImageProps(b, el) {
    const touch = (label) => { State.pushHistory(label); State.emit('render'); };

    b.appendChild(sec(t('sec.image')));
    b.appendChild(field(t('f.fit'), segInp([
      { value: 'cover', label: t('val.cover') },
      { value: 'contain', label: t('val.contain') },
      { value: 'fill', label: t('val.fill') }
    ], el.fit || 'cover', (v) => { el.fit = v; touch('fit'); })));

    b.appendChild(field(t('f.mask'), selInp(
      Assets.IMAGE_MASKS.map(m => ({ value: m.id, label: Assets.L(m) })),
      el.mask || 'none',
      (v) => { el.mask = v; touch('mask'); }
    )));

    b.appendChild(field(t('f.radius') + ' (mm)', numInp(el.radius || 0, (v) => {
      el.radius = U.clamp(v, 0, 100); touch('radius');
    }, { min: 0, max: 100, step: 0.5 })));

    b.appendChild(field(t('f.borderColor'), colorInp(el.border && el.border !== 'none' ? el.border : '#6c5ce7', (v) => {
      el.border = v; if (!el.borderWidth) el.borderWidth = 1; touch('border');
    })));
    b.appendChild(field(t('f.borderWidth') + ' (mm)', numInp(el.borderWidth || 0, (v) => {
      el.borderWidth = U.clamp(v, 0, 20); touch('border width');
    }, { min: 0, max: 20, step: 0.2 })));

    b.appendChild(field('', checkInp(t('f.shadow'), el.shadow, (v) => { el.shadow = v; touch('shadow'); })));

    /* ---------- crop / position ---------- */
    b.appendChild(sec(t('sec.crop')));
    const c = el.crop || (el.crop = { x: 0.5, y: 0.5, zoom: 1 });
    b.appendChild(field(t('f.zoom'), rangeInp(c.zoom || 1, 1, 4, 0.05, (v) => { c.zoom = v; State.emit('render'); })));
    b.appendChild(field(t('f.posX'), rangeInp(c.x == null ? 0.5 : c.x, 0, 1, 0.01, (v) => { c.x = v; State.emit('render'); })));
    b.appendChild(field(t('f.posY'), rangeInp(c.y == null ? 0.5 : c.y, 0, 1, 0.01, (v) => { c.y = v; State.emit('render'); })));
    b.appendChild(btnRow([
      { label: t('btn.flipH'), accent: !!el.flipH, onClick: () => { el.flipH = !el.flipH; touch('flip'); Props.render(); } },
      { label: t('btn.flipV'), accent: !!el.flipV, onClick: () => { el.flipV = !el.flipV; touch('flip'); Props.render(); } },
      { label: t('btn.centerCrop'), onClick: () => { c.x = 0.5; c.y = 0.5; c.zoom = 1; touch('center'); Props.render(); } }
    ]));

    /* ---------- effects ---------- */
    b.appendChild(sec(t('sec.effects')));
    const f = el.filters || (el.filters = { blur: 0, brightness: 100, contrast: 100, saturate: 100, grayscale: 0 });
    b.appendChild(field(t('f.blur'), rangeInp(f.blur || 0, 0, 20, 0.5, (v) => { f.blur = v; State.emit('render'); })));
    b.appendChild(field(t('f.brightness'), rangeInp(f.brightness || 100, 20, 200, 1, (v) => { f.brightness = v; State.emit('render'); })));
    b.appendChild(field(t('f.contrast'), rangeInp(f.contrast || 100, 20, 200, 1, (v) => { f.contrast = v; State.emit('render'); })));
    b.appendChild(field(t('f.saturation'), rangeInp(f.saturate || 100, 0, 200, 1, (v) => { f.saturate = v; State.emit('render'); })));
    b.appendChild(field(t('f.grayscale'), rangeInp(f.grayscale || 0, 0, 100, 1, (v) => { f.grayscale = v; State.emit('render'); })));
    b.appendChild(field(t('f.opacity'), rangeInp(el.opacity == null ? 1 : el.opacity, 0.05, 1, 0.01, (v) => { el.opacity = v; State.emit('render'); })));

    b.appendChild(btnRow([
      { label: t('btn.replace'), onClick: async () => {
        const file = await U.pickFile('image/*');
        if (!file) return;
        el.src = await U.readFile(file, 'dataURL');
        touch('replace image');
      } },
      { label: t('btn.reset'), onClick: () => {
        el.filters = { blur: 0, brightness: 100, contrast: 100, saturate: 100, grayscale: 0 };
        el.crop = { x: 0.5, y: 0.5, zoom: 1 };
        el.mask = 'none'; el.flipH = false; el.flipV = false;
        el.radius = 0; el.border = 'none'; el.borderWidth = 0; el.shadow = false;
        el.opacity = 1;
        touch('reset image'); Props.render();
      } }
    ]));
  }

  function renderTableProps(b, el) {
    b.appendChild(sec(t('sec.table')));
    b.appendChild(field(t('f.rows') + ' / ' + t('f.cols'), row(
      numInp(el.rows || 3, (v) => { el.rows = U.clamp(Math.round(v), 1, 40); State.pushHistory('rows'); State.emit('render'); }, { min: 1, max: 40, step: 1 }),
      numInp(el.cols || 3, (v) => { el.cols = U.clamp(Math.round(v), 1, 20); State.pushHistory('cols'); State.emit('render'); }, { min: 1, max: 20, step: 1 })
    )));
    const cs = el.cellStyle || (el.cellStyle = { size: 9, color: '#111318', border: '#c9cedb', headerFill: '#eef0f6' });
    b.appendChild(field(t('f.cellSize'), numInp(cs.size, (v) => { cs.size = v; State.pushHistory('cell size'); State.emit('render'); }, { min: 4, max: 40, step: 0.5 })));
    b.appendChild(field(t('f.textColor'), colorInp(cs.color, (v) => { cs.color = v; State.pushHistory('cell color'); State.emit('render'); })));
    b.appendChild(field(t('f.borderColor'), colorInp(cs.border, (v) => { cs.border = v; State.pushHistory('cell border'); State.emit('render'); })));
    b.appendChild(field(t('f.headerFill'), colorInp(cs.headerFill, (v) => { cs.headerFill = v; State.pushHistory('cell head'); State.emit('render'); })));
  }

  function renderChartProps(b, el) {
    b.appendChild(sec(t('sec.chart')));
    b.appendChild(field(t('f.chartType'), segInp([
      { value: 'bar', label: t('val.bar') }, { value: 'line', label: t('val.line') }, { value: 'pie', label: t('val.pie') }
    ], el.chartType || 'bar', (v) => { el.chartType = v; State.pushHistory('chart type'); State.emit('render'); })));
    b.appendChild(field(t('f.color'), colorInp(el.chartColor, (v) => { el.chartColor = v; State.pushHistory('chart color'); State.emit('render'); })));
    const ta = U.el('textarea', { class: 'inp' });
    ta.value = (el.data || []).join(', ');
    ta.placeholder = t('f.chartDataPh');
    ta.addEventListener('change', () => {
      const nums = ta.value.split(/[,\s]+/).map(Number).filter(n => !isNaN(n));
      if (nums.length) { el.data = nums; State.pushHistory('chart data'); State.emit('render'); }
    });
    b.appendChild(field(t('f.data'), ta));
  }

  /* ---------- multi selection ---------- */
  function renderMultiProps(els) {
    const b = body();
    U.clear(b);
    titleEl().textContent = t('props.multi') + ' (' + els.length + ')';

    b.appendChild(sec(t('sec.multi')));
    b.appendChild(U.el('div', {
      class: 'empty-hint',
      text: t('msg.multiSelected') + ' ' + els.length + ' ' + t('msg.elements') + '. ' + t('msg.multiHint')
    }));

    b.appendChild(sec(t('sec.color')));
    b.appendChild(field(t('f.color'), colorInp('#6c5ce7', (v) => {
      els.forEach(el => {
        if (el.type === 'text') el.color = v;
        else el.fill = v;
      });
      State.pushHistory('multi color');
      State.emit('render');
    })));

    b.appendChild(sec(t('sec.arrange')));
    b.appendChild(btnRow([
      { label: t('btn.forward'), onClick: () => { els.forEach(el => State.reorder(el.id, 'forward')); Props.render(); } },
      { label: t('btn.backward'), onClick: () => { els.forEach(el => State.reorder(el.id, 'backward')); Props.render(); } },
      { label: t('btn.duplicate'), onClick: () => { State.duplicateElements(els.map(e => e.id)); Props.render(); } },
      { label: t('btn.delete'), onClick: () => { State.removeElements(els.map(e => e.id)); Props.render(); } }
    ]));
  }

  /* ---------- dispatcher ---------- */
  PR.render = function () {
    if (!State.doc) return;
    const els = State.selectedEls();
    if (!els.length) renderPageProps();
    else if (els.length === 1) renderElementProps(els[0]);
    else renderMultiProps(els);
  };

  PR.refreshLive = function () {
    /* update only numeric readouts while dragging */
    const el = State.selectedEl();
    if (!el) return;
    const b = body();
    if (!b) return;
    const nums = U.$$('input[type="number"]', b);
    if (nums[0]) nums[0].value = U.round(el.x, 2);
    if (nums[1]) nums[1].value = U.round(el.y, 2);
    if (nums[2]) nums[2].value = U.round(el.w, 2);
    if (nums[3]) nums[3].value = U.round(el.h, 2);
  };

  global.Props = PR;
})(window);
