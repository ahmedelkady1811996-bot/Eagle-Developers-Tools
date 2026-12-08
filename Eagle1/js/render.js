/* ============================================================
   Books Maker — render.js
   DOM renderer for the live page + canvas renderer for export
   ============================================================ */
(function (global) {
  'use strict';

  const PXMM = State.PXMM;
  const R = { pageEl: null, host: null, selLayer: null };

  const mm = (v) => v * PXMM;

  function fontCss(el) {
    return Fonts.cssStack(el.font || 'Cairo');
  }

  /* ---------- background css (solid / gradient / pattern) ---------- */
  function bgCss(bg) {
    if (!bg) return '#ffffff';
    const s = String(bg).trim();
    if (/^(linear|radial|repeating|conic)/i.test(s)) return s;
    if (/^#|^rgb|^hsl/i.test(s)) return s;
    const pat = Assets.PATTERNS.find(p => p.id === s);
    if (pat) return pat.css;
    const gr = Assets.GRADIENTS.find(g => g.id === s);
    if (gr) return gr.css;
    return s;
  }

  /* ---------- text ---------- */
  function textStyle(el) {
    const st = {
      fontFamily: fontCss(el),
      fontSize: (el.size || 12) * State.PTMM * PXMM + 'px',
      fontWeight: el.weight || 400,
      color: el.color || '#111318',
      lineHeight: el.lineHeight || 1.6,
      letterSpacing: (el.letterSpacing || 0) * State.PTMM * PXMM + 'px',
      textAlign: el.align || 'right',
      direction: el.dir || (U.isRTL(el.text) ? 'rtl' : 'ltr'),
      fontStyle: el.italic ? 'italic' : 'normal',
      textDecoration: el.underline ? 'underline' : 'none',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      overflowWrap: 'break-word'
    };
    if (el.shadow) st.textShadow = '0 2px 6px rgba(0,0,0,.28)';
    return st;
  }

  function resolveText(el, pageIdx) {
    let t = el.text || '';
    if (el.dynamic === 'pageNumber') t = String((pageIdx == null ? State.pageIndex : pageIdx) + 1);
    return t;
  }

  /* ---------- element builders ---------- */
  function buildText(el, pageIdx) {
    const body = U.el('div', { class: 'el-body' });
    const inner = U.el('div', { class: 'txt-inner' });
    Object.assign(inner.style, textStyle(el));
    inner.textContent = resolveText(el, pageIdx);
    inner.style.padding = (el.padding || 0) * PXMM + 'px';
    if (el.valign === 'middle') inner.style.display = 'flex', inner.style.alignItems = 'center';
    else if (el.valign === 'bottom') inner.style.display = 'flex', inner.style.alignItems = 'flex-end';
    if ((el.columns || 1) > 1) {
      inner.style.columnCount = el.columns;
      inner.style.columnGap = '6mm';
    }
    body.appendChild(inner);
    return body;
  }

  function buildShape(el) {
    const body = U.el('div', { class: 'el-body' });
    const fill = el.fill && el.fill !== 'none' ? bgCss(el.fill) : 'none';
    if (el.icon) {
      body.innerHTML = Assets.iconSvg(el.icon, el.stroke && el.stroke !== 'none' ? el.stroke : (el.color || '#111318'), el.strokeWidth || 1.8);
      const svg = body.firstChild;
      if (svg) { svg.style.width = '100%'; svg.style.height = '100%'; }
      return body;
    }
    if (el.frame) {
      body.innerHTML = Assets.frameSvg(el.frame, el.stroke && el.stroke !== 'none' ? el.stroke : (el.color || '#111318'));
      const svg = body.firstChild;
      if (svg) { svg.style.width = '100%'; svg.style.height = '100%'; }
      return body;
    }
    if (el.shape === 'line') {
      body.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="50" x2="100" y2="50" stroke="' +
        (el.fill || '#111318') + '" stroke-width="' + (el.strokeWidth || 2) + '" vector-effect="non-scaling-stroke"/></svg>';
      return body;
    }
    const isGrad = /gradient/i.test(String(el.fill || ''));
    const path = Assets.shapePath(el.shape || 'rect');
    const svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      (isGrad ? '<defs><linearGradient id="g_' + el.id + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + gradStops(el.fill)[0] + '"/><stop offset="1" stop-color="' + gradStops(el.fill)[1] + '"/>' +
        '</linearGradient></defs>' : '') +
      '<path d="' + path + '" fill="' + (isGrad ? 'url(#g_' + el.id + ')' : fill) + '"' +
      ' stroke="' + (el.stroke && el.stroke !== 'none' ? el.stroke : 'none') + '"' +
      ' stroke-width="' + (el.strokeWidth || 0) + '" vector-effect="non-scaling-stroke"/></svg>';
    body.innerHTML = svg;
    if (el.radius) body.style.borderRadius = el.radius * PXMM + 'px';
    return body;
  }

  function gradStops(css) {
    const m = String(css).match(/#[0-9a-f]{3,8}/gi);
    return m && m.length >= 2 ? [m[0], m[1]] : ['#6c5ce7', '#a29bfe'];
  }

  function buildImage(el) {
    const body = U.el('div', { class: 'el-body' });
    const img = U.el('img', { src: el.src || '', alt: '' });
    img.draggable = false;
    const f = el.filters || {};
    const filters = [];
    if (f.blur) filters.push('blur(' + f.blur + 'px)');
    if (f.brightness && f.brightness !== 100) filters.push('brightness(' + f.brightness + '%)');
    if (f.contrast && f.contrast !== 100) filters.push('contrast(' + f.contrast + '%)');
    if (f.saturate && f.saturate !== 100) filters.push('saturate(' + f.saturate + '%)');
    if (f.grayscale) filters.push('grayscale(' + f.grayscale + '%)');
    if (filters.length) img.style.filter = filters.join(' ');
    img.style.objectFit = el.fit || 'cover';
    const c = el.crop || {};
    img.style.objectPosition = ((c.x == null ? 0.5 : c.x) * 100) + '% ' + ((c.y == null ? 0.5 : c.y) * 100) + '%';
    const tf = [];
    if (c.zoom && c.zoom !== 1) tf.push('scale(' + c.zoom + ')');
    if (el.flipH) tf.push('scaleX(-1)');
    if (el.flipV) tf.push('scaleY(-1)');
    if (tf.length) img.style.transform = tf.join(' ');
    body.style.overflow = 'hidden';
    const m = el.mask && el.mask !== 'none' ? Assets.mask(el.mask) : null;
    if (m && m.clip) body.style.clipPath = m.clip;
    if (m && m.radius) body.style.borderRadius = m.radius;
    if (el.radius) body.style.borderRadius = el.radius * PXMM + 'px';
    if (el.border && el.border !== 'none' && el.borderWidth) {
      body.style.border = (el.borderWidth * PXMM) + 'px solid ' + el.border;
    }
    body.appendChild(img);
    return body;
  }

  function buildTable(el) {
    const body = U.el('div', { class: 'el-body' });
    const rows = el.rows || 3, cols = el.cols || 3;
    const cs = el.cellStyle || {};
    const table = U.el('table');
    for (let r = 0; r < rows; r++) {
      const tr = U.el('tr');
      for (let c = 0; c < cols; c++) {
        const td = U.el('td');
        const val = el.cells && el.cells[r] && el.cells[r][c] != null ? el.cells[r][c] : (r === 0 ? t('app.colN', 'Column ') + (c + 1) : '');
        td.textContent = val;
        td.style.fontSize = (cs.size || 9) * State.PTMM * PXMM + 'px';
        td.style.color = cs.color || '#111318';
        td.style.borderColor = cs.border || '#c9cedb';
        td.style.fontFamily = fontCss(el);
        if (r === 0) { td.style.background = cs.headerFill || '#eef0f6'; td.style.fontWeight = '700'; }
        tr.appendChild(td);
      }
      table.appendChild(tr);
    }
    body.appendChild(table);
    return body;
  }

  function buildChart(el) {
    const body = U.el('div', { class: 'el-body' });
    const data = el.data || [30, 55, 40, 70];
    const labels = el.labels || [];
    const color = el.chartColor || '#6c5ce7';
    const W = 100, H = 100;
    const max = Math.max.apply(null, data.concat([1]));
    let svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">';
    if (el.chartType === 'pie') {
      const total = data.reduce((a, b) => a + b, 0) || 1;
      let acc = 0;
      data.forEach((v, i) => {
        const a0 = acc / total * Math.PI * 2 - Math.PI / 2;
        acc += v;
        const a1 = acc / total * Math.PI * 2 - Math.PI / 2;
        const x0 = 50 + 40 * Math.cos(a0), y0 = 50 + 40 * Math.sin(a0);
        const x1 = 50 + 40 * Math.cos(a1), y1 = 50 + 40 * Math.sin(a1);
        const large = (a1 - a0) > Math.PI ? 1 : 0;
        const col = U.shade(color, (i / data.length) * 0.9 - 0.45);
        svg += '<path d="M50 50 L' + x0 + ' ' + y0 + ' A40 40 0 ' + large + ' 1 ' + x1 + ' ' + y1 + ' Z" fill="' + col + '"/>';
      });
    } else if (el.chartType === 'line') {
      const pts = data.map((v, i) => {
        const x = data.length === 1 ? 50 : (i / (data.length - 1)) * 90 + 5;
        const y = 92 - (v / max) * 80;
        return x + ',' + y;
      }).join(' ');
      svg += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
      data.forEach((v, i) => {
        const x = data.length === 1 ? 50 : (i / (data.length - 1)) * 90 + 5;
        const y = 92 - (v / max) * 80;
        svg += '<circle cx="' + x + '" cy="' + y + '" r="1.6" fill="' + color + '"/>';
      });
    } else {
      const bw = 90 / data.length;
      data.forEach((v, i) => {
        const h = (v / max) * 82;
        const x = 5 + i * bw + bw * 0.15;
        const w = bw * 0.7;
        svg += '<rect x="' + x + '" y="' + (92 - h) + '" width="' + w + '" height="' + h + '" rx="1" fill="' + U.shade(color, (i / data.length) * 0.5 - 0.25) + '"/>';
      });
    }
    svg += '</svg>';
    body.innerHTML = svg;
    return body;
  }

  function buildLine(el) {
    const body = U.el('div', { class: 'el-body' });
    const c = el.fill || '#111318';
    const sw = el.strokeWidth || 2;
    body.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<line x1="0" y1="50" x2="100" y2="50" stroke="' + c + '" stroke-width="' + sw + '" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>';
    return body;
  }

  const BUILDERS = {
    text: buildText, shape: buildShape, image: buildImage,
    table: buildTable, chart: buildChart, line: buildLine
  };

  /* ---------- element node ---------- */
  function elementNode(el, pageIdx) {
    const node = U.el('div', {
      class: 'el el-' + el.type + (el.locked ? ' locked' : '') + (el.hidden ? ' hidden-el' : ''),
      'data-id': el.id
    });
    node.style.left = mm(el.x) + 'px';
    node.style.top = mm(el.y) + 'px';
    node.style.width = mm(el.w) + 'px';
    node.style.height = mm(el.h) + 'px';
    node.style.opacity = el.opacity == null ? 1 : el.opacity;
    if (el.rot) node.style.transform = 'rotate(' + el.rot + 'deg)';
    if (el.shadow && el.type !== 'text') node.style.filter = 'drop-shadow(0 3px 8px rgba(0,0,0,.28))';
    const builder = BUILDERS[el.type] || buildShape;
    node.appendChild(builder(el, pageIdx));
    return node;
  }

  /* ---------- page ---------- */
  function renderPage(host) {
    if (!State.doc) return null;
    const page = State.page();
    if (!page) return null;
    const D = State.doc.page;
    const pg = U.el('div', { class: 'page', 'data-page': String(State.pageIndex) });
    pg.style.width = mm(D.w) + 'px';
    pg.style.height = mm(D.h) + 'px';
    pg.style.background = bgCss(page.bg || D.bg || '#ffffff');

    /* overlays */
    const ov = U.el('div', { class: 'page-overlay' });
    if (State.settings.grid) {
      const g = U.el('div', { class: 'ov-grid' });
      g.style.backgroundSize = mm(5) + 'px ' + mm(5) + 'px';
      ov.appendChild(g);
    }
    if (State.settings.margins) {
      const m = U.el('div', { class: 'ov-margin' });
      const mg = D.margin || 15;
      m.style.inset = mm(mg) + 'px';
      ov.appendChild(m);
    }
    if (State.settings.safe) {
      const s = U.el('div', { class: 'ov-safe' });
      const mg = (D.margin || 15) + 5;
      s.style.inset = mm(mg) + 'px';
      ov.appendChild(s);
    }
    if (State.settings.bleed) {
      const b = U.el('div', { class: 'ov-bleed' });
      b.style.inset = '0';
      ov.appendChild(b);
    }
    pg.appendChild(ov);

    /* elements */
    (page.elements || []).forEach(el => {
      if (el.hidden) return;
      pg.appendChild(elementNode(el, State.pageIndex));
    });

    /* selection layer */
    const sel = U.el('div', { class: 'sel-layer' });
    sel.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:400;';
    pg.appendChild(sel);
    R.selLayer = sel;

    U.clear(host);
    host.appendChild(pg);
    R.pageEl = pg;
    R.host = host;
    renderSelection();
    return pg;
  }

  /* ---------- selection ---------- */
  function renderSelection() {
    const layer = R.selLayer;
    if (!layer) return;
    U.clear(layer);
    const els = State.selectedEls();
    if (!els.length) return;

    /* frame for every selected element */
    els.forEach(el => {
      const box = U.el('div', { class: 'sel-box' + (els.length > 1 ? ' multi' : '') });
      box.style.left = mm(el.x) + 'px';
      box.style.top = mm(el.y) + 'px';
      box.style.width = mm(el.w) + 'px';
      box.style.height = mm(el.h) + 'px';
      if (el.rot) box.style.transform = 'rotate(' + el.rot + 'deg)';
      layer.appendChild(box);
    });

    if (els.length !== 1) return;
    const el = els[0];

    const W = mm(el.w), H = mm(el.h);
    const wrap = U.el('div', { class: 'sel-wrap' });
    wrap.style.cssText = 'position:absolute;left:' + mm(el.x) + 'px;top:' + mm(el.y) +
      'px;width:' + W + 'px;height:' + H + 'px;pointer-events:none;';
    if (el.rot) wrap.style.transform = 'rotate(' + el.rot + 'deg)';

    if (el.locked) {
      const lock = U.el('div', { class: 'sel-lock', text: '🔒' });
      lock.style.left = (W / 2 - 11) + 'px';
      lock.style.top = '-30px';
      wrap.appendChild(lock);
      layer.appendChild(wrap);
      return;
    }

    /* rotate stem + knob */
    const stem = U.el('div', { class: 'sel-stem' });
    stem.style.left = (W / 2 - 0.5) + 'px';
    stem.style.top = '-18px';
    stem.style.height = '18px';
    wrap.appendChild(stem);

    const rot = U.el('div', { class: 'sel-rot', 'data-rot': el.id });
    rot.style.left = (W / 2 - 6) + 'px';
    rot.style.top = '-30px';
    wrap.appendChild(rot);

    /* 8 resize handles */
    const HS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    HS.forEach(h => {
      const d = U.el('div', { class: 'sel-handle h-' + h, 'data-h': h, 'data-id': el.id });
      const pos = {
        nw: [-5, -5], n: [W / 2 - 5, -5], ne: [W - 5, -5], e: [W - 5, H / 2 - 5],
        se: [W - 5, H - 5], s: [W / 2 - 5, H - 5], sw: [-5, H - 5], w: [-5, H / 2 - 5]
      }[h];
      d.style.left = pos[0] + 'px';
      d.style.top = pos[1] + 'px';
      wrap.appendChild(d);
    });

    /* size badge */
    const lbl = U.el('div', { class: 'sel-size' });
    lbl.textContent = U.round(el.w, 1) + ' × ' + U.round(el.h, 1) + ' mm';
    lbl.style.left = (W / 2) + 'px';
    lbl.style.top = (H + 10) + 'px';
    lbl.style.transform = 'translateX(-50%)';
    wrap.appendChild(lbl);

    layer.appendChild(wrap);
  }

  /* ---------- rulers ---------- */
  function renderRulers() {
    const h = U.$('#rulerH'), v = U.$('#rulerV');
    if (!h || !v) return;
    U.clear(h); U.clear(v);
    const zoom = State.zoom;
    const stepMM = zoom < 0.5 ? 50 : zoom < 1 ? 20 : 10;
    const px = mm(stepMM) * zoom;
    const totalW = h.clientWidth, totalH = v.clientHeight;
    for (let i = 0, x = 0; x < totalW; i++, x += px) {
      const t = U.el('div', { class: 'ruler-tick major' });
      t.style.left = x + 'px';
      h.appendChild(t);
      const l = U.el('div', { class: 'ruler-label' });
      l.textContent = String(i * stepMM);
      l.style.left = x + 'px';
      h.appendChild(l);
    }
    for (let i = 0, y = 0; y < totalH; i++, y += px) {
      const t = U.el('div', { class: 'ruler-tick major' });
      t.style.top = y + 'px';
      v.appendChild(t);
      const l = U.el('div', { class: 'ruler-label' });
      l.textContent = String(i * stepMM);
      l.style.top = y + 'px';
      v.appendChild(l);
    }
  }

  /* ---------- canvas helpers (thumbnails + export) ---------- */
  /* parse linear-gradient with ANY number of stops + optional percentages */
  function parseGradient(css) {
    const s = String(css || '');
    const m = s.match(/linear-gradient\(\s*([^,]+),([\s\S]*)\)\s*$/i);
    if (!m) return null;
    const head = m[1].trim();
    let angle = 180;
    if (/^[-\d.]+deg$/i.test(head)) angle = parseFloat(head);
    else if (/^to\s+/i.test(head)) {
      const d = head.toLowerCase();
      if (/right/.test(d)) angle = 90;
      else if (/left/.test(d)) angle = 270;
      else if (/top/.test(d)) angle = 0;
      else if (/bottom/.test(d)) angle = 180;
    }
    /* split stops on top-level commas only */
    const raw = m[2];
    const parts = [];
    let depth = 0, cur = '';
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) parts.push(cur);
    const stops = [];
    parts.forEach(p => {
      const t = p.trim();
      if (!t) return;
      const cm = t.match(/^(#[0-9a-f]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\)|[a-z]+)\s*([\d.]+%)?$/i);
      if (!cm) return;
      stops.push({ color: cm[1], pos: cm[2] ? parseFloat(cm[2]) / 100 : null });
    });
    if (stops.length < 2) return null;
    if (stops[0].pos == null) stops[0].pos = 0;
    if (stops[stops.length - 1].pos == null) stops[stops.length - 1].pos = 1;
    for (let i = 1; i < stops.length - 1; i++) {
      if (stops[i].pos == null) {
        let prev = i - 1; while (prev > 0 && stops[prev].pos == null) prev--;
        let next = i + 1; while (next < stops.length - 1 && stops[next].pos == null) next++;
        const a = stops[prev].pos, b = stops[next].pos;
        stops[i].pos = a + (b - a) * ((i - prev) / (next - prev));
      }
    }
    return { angle, stops, from: stops[0].color, to: stops[stops.length - 1].color };
  }

  function paintBg(ctx, bg, W, H) {
    const g = parseGradient(bg);
    if (g) {
      const a = U.rad(g.angle - 90);
      const cx = W / 2, cy = H / 2;
      const len = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a));
      const x0 = cx - Math.cos(a) * len / 2, y0 = cy - Math.sin(a) * len / 2;
      const x1 = cx + Math.cos(a) * len / 2, y1 = cy + Math.sin(a) * len / 2;
      const grd = ctx.createLinearGradient(x0, y0, x1, y1);
      g.stops.forEach(st => grd.addColorStop(U.clamp(st.pos, 0, 1), st.color));
      ctx.fillStyle = grd;
    } else {
      ctx.fillStyle = /^#|^rgb|^hsl/i.test(String(bg || '')) ? bg : '#ffffff';
    }
    ctx.fillRect(0, 0, W, H);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW) {
    const out = [];
    String(text || '').split('\n').forEach(par => {
      if (!par) { out.push(''); return; }
      const words = par.split(/(\s+)/);
      let line = '';
      words.forEach(w => {
        const test = line + w;
        if (ctx.measureText(test).width > maxW && line.trim()) {
          out.push(line.replace(/\s+$/, ''));
          line = w.replace(/^\s+/, '');
        } else {
          line = test;
        }
      });
      out.push(line);
    });
    return out;
  }

  /* ---------- draw one page to a canvas (thumbnails + export) ---------- */
  function drawPageToCanvas(page, opts) {
    const o = opts || {};
    const D = State.doc.page;
    const scale = o.scale || 2;
    const W = Math.max(1, Math.round(D.w * scale));
    const H = Math.max(1, Math.round(D.h * scale));
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const S = (v) => v * scale;

    if (!o.transparent) paintBg(ctx, page.bg || D.bg || '#ffffff', W, H);
    else { ctx.clearRect(0, 0, W, H); }

    (page.elements || []).forEach(el => {
      if (el.hidden) return;
      ctx.save();
      ctx.globalAlpha = el.opacity == null ? 1 : el.opacity;
      const cx = S(el.x + el.w / 2), cy = S(el.y + el.h / 2);
      if (el.rot) { ctx.translate(cx, cy); ctx.rotate(U.rad(el.rot)); ctx.translate(-cx, -cy); }
      try {
        if (el.type === 'text') drawText(ctx, el, S, page);
        else if (el.type === 'shape' || el.type === 'line') drawShape(ctx, el, S);
        else if (el.type === 'image') drawImage(ctx, el, S);
        else if (el.type === 'table') drawTable(ctx, el, S);
        else if (el.type === 'chart') drawChart(ctx, el, S);
      } catch (e) { console.warn('draw element failed', el.type, e); }
      ctx.restore();
    });
    return cv;
  }

  function drawText(ctx, el, S, page) {
    const size = (el.size || 12) * State.PTMM * S(1);
    const lh = (el.lineHeight || 1.6) * size;
    const pad = (el.padding || 0) * S(1);
    const x = S(el.x) + pad, y = S(el.y) + pad;
    const w = S(el.w) - pad * 2, h = S(el.h) - pad * 2;
    ctx.font = (el.italic ? 'italic ' : '') + (el.weight || 400) + ' ' + size + 'px ' + fontCss(el);
    ctx.fillStyle = el.color || '#111318';
    ctx.textBaseline = 'top';
    ctx.direction = el.dir || (U.isRTL(el.text) ? 'rtl' : 'ltr');
    const align = el.align || 'right';
    ctx.textAlign = align === 'center' ? 'center' : align === 'left' ? 'left' : 'right';
    const tx = align === 'center' ? x + w / 2 : align === 'left' ? x : x + w;
    const lines = wrapLines(ctx, resolveText(el, State.pageIndex), w);
    const totalH = lines.length * lh;
    let ty = y;
    if (el.valign === 'middle') ty = y + (h - totalH) / 2;
    else if (el.valign === 'bottom') ty = y + h - totalH;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    lines.forEach((ln, i) => {
      if (ty + i * lh > y + h + lh) return;
      ctx.fillText(ln, tx, ty + i * lh);
    });
    ctx.restore();
  }

  /* build a Path2D for a custom shape (Assets.SHAPES paths use a 0..100 viewBox) */
  function shapePath2D(shapeId, x, y, w, h) {
    const def = Assets.SHAPES[shapeId];
    if (!def || !def.path) return null;
    try {
      const p = new Path2D(def.path);
      const m = new DOMMatrix();
      m.a = w / 100; m.d = h / 100;
      m.e = x; m.f = y;
      return { path: p, matrix: m };
    } catch (e) { return null; }
  }

  function drawShape(ctx, el, S) {
    const x = S(el.x), y = S(el.y), w = S(el.w), h = S(el.h);
    const fill = el.fill && el.fill !== 'none' ? el.fill : null;
    const stroke = el.stroke && el.stroke !== 'none' ? el.stroke : null;
    const sw = (el.strokeWidth || 0) * S(1) / 3.78;

    /* custom SVG path shapes (burst, wave, star, hexagon, arch, heart, ...) */
    const custom = shapePath2D(el.shape, x, y, w, h);
    if (custom) {
      const p = new Path2D();
      p.addPath(custom.path, custom.matrix);
      if (fill) {
        const g = parseGradient(fill);
        if (g) {
          const grd = ctx.createLinearGradient(x, y, x + w, y + h);
          g.stops.forEach(st => grd.addColorStop(U.clamp(st.pos, 0, 1), st.color));
          ctx.fillStyle = grd;
        } else ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(sw, 0.5); ctx.stroke(p); }
      return;
    }

    ctx.beginPath();
    if (el.shape === 'ellipse') {
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (el.shape === 'triangle') {
      ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    } else if (el.shape === 'diamond') {
      ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x, y + h / 2); ctx.closePath();
    } else if (el.shape === 'line') {
      ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    } else {
      roundRect(ctx, x, y, w, h, (el.radius || 0) * S(1));
    }
    if (fill) {
      const g = parseGradient(fill);
      if (g) {
        const grd = ctx.createLinearGradient(x, y, x + w, y + h);
        g.stops.forEach(st => grd.addColorStop(U.clamp(st.pos, 0, 1), st.color));
        ctx.fillStyle = grd;
      } else ctx.fillStyle = fill;
      if (el.shape !== 'line') ctx.fill();
    }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(sw, 0.5); ctx.stroke(); }
  }

  /* ---------- image cache: export must draw synchronously ---------- */
  const imgCache = new Map();

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    const hit = imgCache.get(src);
    if (hit && hit.complete && hit.naturalWidth) return Promise.resolve(hit);
    return new Promise(res => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { imgCache.set(src, im); res(im); };
      im.onerror = () => { imgCache.set(src, null); res(null); };
      im.src = src;
    });
  }

  /* preload every image on a page — call this BEFORE drawing to canvas */
  function preloadPage(page) {
    const srcs = [];
    ((page && page.elements) || []).forEach(el => {
      if (el.type === 'image' && el.src) srcs.push(el.src);
    });
    return Promise.all(srcs.map(loadImage));
  }

  /* clip the canvas to an image mask (circle / ellipse / polygon / radius) */
  function applyMaskClip(ctx, maskId, x, y, w, h) {
    const m = maskId && maskId !== 'none' ? Assets.mask(maskId) : null;
    if (!m) return false;
    const c = String(m.clip || '');
    if (/^circle|^ellipse/i.test(c)) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.clip();
      return true;
    }
    const pm = c.match(/polygon\(([^)]+)\)/i);
    if (pm) {
      const pts = pm[1].split(',').map(s => s.trim()).filter(Boolean);
      if (pts.length >= 3) {
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const xy = pt.split(/\s+/);
          const px = x + (parseFloat(xy[0]) / 100) * w;
          const py = y + (parseFloat(xy[1]) / 100) * h;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.clip();
        return true;
      }
    }
    if (m.radius) {
      roundRect(ctx, x, y, w, h, Math.min(w, h) * 0.25);
      ctx.clip();
      return true;
    }
    return false;
  }

  function drawImage(ctx, el, S) {
    if (!el.src) return;
    const img = imgCache.get(el.src);
    if (!img || !img.complete || !img.naturalWidth) return;   /* not preloaded yet */
    const x = S(el.x), y = S(el.y), w = S(el.w), h = S(el.h);
    ctx.save();

    const masked = applyMaskClip(ctx, el.mask, x, y, w, h);
    if (!masked) {
      roundRect(ctx, x, y, w, h, (el.radius || 0) * S(1));
      ctx.clip();
    }

    /* fit + crop zoom + object-position */
    const c = el.crop || {};
    const zoom = c.zoom && c.zoom > 0 ? c.zoom : 1;
    const ir = img.naturalWidth / img.naturalHeight, br = w / h;
    let dw, dh;
    if (el.fit === 'fill') { dw = w; dh = h; }
    else if (el.fit === 'contain') {
      if (ir > br) { dh = h; dw = h * ir; } else { dw = w; dh = w / ir; }
    } else {
      if (ir > br) { dh = h; dw = h * ir; } else { dw = w; dh = w / ir; }
    }
    dw *= zoom; dh *= zoom;
    const px = c.x == null ? 0.5 : c.x;
    const py = c.y == null ? 0.5 : c.y;
    const dx = x + (w - dw) * px;
    const dy = y + (h - dh) * py;

    /* flip */
    if (el.flipH || el.flipV) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(el.flipH ? -1 : 1, el.flipV ? -1 : 1);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    /* filters */
    const f = el.filters || {};
    const parts = [];
    if (f.blur) parts.push('blur(' + f.blur + 'px)');
    if (f.brightness && f.brightness !== 100) parts.push('brightness(' + f.brightness + '%)');
    if (f.contrast && f.contrast !== 100) parts.push('contrast(' + f.contrast + '%)');
    if (f.saturate && f.saturate !== 100) parts.push('saturate(' + f.saturate + '%)');
    if (f.grayscale) parts.push('grayscale(' + f.grayscale + '%)');
    if (parts.length) ctx.filter = parts.join(' ');

    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';
    ctx.restore();

    /* border drawn on top of the clipped image */
    if (el.border && el.border !== 'none' && el.borderWidth) {
      ctx.save();
      const bw = Math.max(1, el.borderWidth * S(1) / 3.78);
      ctx.strokeStyle = el.border;
      ctx.lineWidth = bw;
      const m2 = el.mask && el.mask !== 'none' ? Assets.mask(el.mask) : null;
      if (m2 && /^circle|^ellipse/i.test(String(m2.clip || ''))) {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2 - bw / 2, h / 2 - bw / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        roundRect(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, (el.radius || 0) * S(1));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawTable(ctx, el, S) {
    const x = S(el.x), y = S(el.y), w = S(el.w), h = S(el.h);
    const rows = el.rows || 3, cols = el.cols || 3;
    const cs = el.cellStyle || {};
    const cw = w / cols, ch = h / rows;
    const size = (cs.size || 9) * State.PTMM * S(1);
    ctx.font = '400 ' + size + 'px ' + fontCss(el);
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = x + c * cw, cy = y + r * ch;
        if (r === 0) { ctx.fillStyle = cs.headerFill || '#eef0f6'; ctx.fillRect(cx, cy, cw, ch); }
        ctx.strokeStyle = cs.border || '#c9cedb';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy, cw, ch);
        const val = el.cells && el.cells[r] && el.cells[r][c] != null ? el.cells[r][c] : (r === 0 ? 'عنوان ' + (c + 1) : '');
        if (val) {
          ctx.fillStyle = cs.color || '#111318';
          ctx.save();
          ctx.beginPath(); ctx.rect(cx + 2, cy, cw - 4, ch); ctx.clip();
          ctx.fillText(String(val), cx + cw - 4, cy + ch / 2);
          ctx.restore();
        }
      }
    }
  }

  function drawChart(ctx, el, S) {
    const x = S(el.x), y = S(el.y), w = S(el.w), h = S(el.h);
    const data = el.data || [30, 55, 40, 70];
    const color = el.chartColor || '#6c5ce7';
    const max = Math.max.apply(null, data.concat([1]));
    if (el.chartType === 'pie') {
      const total = data.reduce((a, b) => a + b, 0) || 1;
      const cx = x + w / 2, cy = y + h / 2, rad = Math.min(w, h) / 2 - 2;
      let acc = 0;
      data.forEach((v, i) => {
        const a0 = acc / total * Math.PI * 2 - Math.PI / 2;
        acc += v;
        const a1 = acc / total * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rad, a0, a1);
        ctx.closePath();
        ctx.fillStyle = U.shade(color, (i / data.length) * 0.9 - 0.45);
        ctx.fill();
      });
    } else if (el.chartType === 'line') {
      ctx.beginPath();
      data.forEach((v, i) => {
        const px = data.length === 1 ? x + w / 2 : x + (i / (data.length - 1)) * w;
        const py = y + h - (v / max) * h * 0.92;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, S(0.6));
      ctx.stroke();
    } else {
      const bw = w / data.length;
      data.forEach((v, i) => {
        const bh = (v / max) * h * 0.92;
        ctx.fillStyle = U.shade(color, (i / data.length) * 0.5 - 0.25);
        ctx.fillRect(x + i * bw + bw * 0.15, y + h - bh, bw * 0.7, bh);
      });
    }
  }

  /* ---------- public API ---------- */
  R.renderPage = renderPage;
  R.renderSelection = renderSelection;
  R.renderRulers = renderRulers;
  R.drawPageToCanvas = drawPageToCanvas;
  R.preloadPage = preloadPage;
  R.loadImage = loadImage;
  R.mm = mm;
  R.bgCss = bgCss;
  R.fontCss = fontCss;
  R.textStyle = textStyle;
  R.resolveText = resolveText;
  R.elementNode = elementNode;
  R.gradStops = gradStops;
  R.paintBg = paintBg;
  R.wrapLines = wrapLines;

  global.Render = R;
})(window);
