/* ============================================================
   Books Maker — util.js
   DOM helpers, math, color, storage, toast, modal
   ============================================================ */
(function (global) {
  'use strict';

  const U = {};

  /* ---------- DOM ---------- */
  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  U.el = (tag, attrs, kids) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k === 'style' && typeof attrs[k] === 'object') Object.assign(n.style, attrs[k]);
      else if (k.startsWith('on') && typeof attrs[k] === 'function') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    if (kids) (Array.isArray(kids) ? kids : [kids]).forEach(c => {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };
  U.svg = (path, size) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    if (size) { s.setAttribute('width', size); s.setAttribute('height', size); }
    s.innerHTML = path;
    return s;
  };
  U.clear = (n) => { while (n && n.firstChild) n.removeChild(n.firstChild); return n; };

  /* ---------- ids / math ---------- */
  let _idc = 0;
  U.uid = (p) => (p || 'id') + '_' + Date.now().toString(36) + '_' + (++_idc).toString(36);
  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.round = (v, d) => { const m = Math.pow(10, d == null ? 2 : d); return Math.round(v * m) / m; };
  U.deg = (r) => r * 180 / Math.PI;
  U.rad = (d) => d * Math.PI / 180;
  U.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.rectsOverlap = (a, b) => !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
  U.rectContains = (outer, inner) =>
    inner.x >= outer.x && inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;

  /* ---------- color ---------- */
  U.hexToRgb = (hex) => {
    let h = String(hex || '#000').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    if (isNaN(n)) return { r: 0, g: 0, b: 0 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };
  U.rgbToHex = (r, g, b) =>
    '#' + [r, g, b].map(v => U.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  U.lum = (hex) => {
    const { r, g, b } = U.hexToRgb(hex);
    const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  };
  U.contrastText = (hex) => (U.lum(hex) > .55 ? '#111318' : '#ffffff');
  U.mix = (a, b, t) => {
    const A = U.hexToRgb(a), B = U.hexToRgb(b);
    return U.rgbToHex(U.lerp(A.r, B.r, t), U.lerp(A.g, B.g, t), U.lerp(A.b, B.b, t));
  };
  U.shade = (hex, amt) => (amt >= 0 ? U.mix(hex, '#ffffff', amt) : U.mix(hex, '#000000', -amt));
  U.hsl = (h, s, l) => {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
    return U.rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  };
  U.palette = (base, n) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push(U.shade(base, (i / (n - 1)) * 1.1 - .55));
    return out;
  };

  /* ---------- storage ---------- */
  const NS = 'booksmaker.';
  U.store = {
    get(k, d) {
      try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem(NS + k, JSON.stringify(v)); return true; }
      catch (e) { console.warn('storage full', e); return false; }
    },
    del(k) { try { localStorage.removeItem(NS + k); } catch (e) {} },
    keys() {
      const out = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf(NS) === 0) out.push(k.slice(NS.length));
        }
      } catch (e) {}
      return out;
    }
  };

  /* ---------- misc ---------- */
  U.debounce = (fn, ms) => {
    let t = null;
    const d = function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms || 200); };
    d.cancel = () => clearTimeout(t);
    d.flush = function () { clearTimeout(t); fn.apply(this, arguments); };
    return d;
  };
  U.throttle = (fn, ms) => {
    let last = 0, t = null;
    return function () {
      const now = Date.now(), a = arguments, c = this;
      if (now - last >= ms) { last = now; fn.apply(c, a); }
      else { clearTimeout(t); t = setTimeout(() => { last = Date.now(); fn.apply(c, a); }, ms - (now - last)); }
    };
  };
  U.download = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
  };
  U.readFile = (file, as) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    if (as === 'dataURL') r.readAsDataURL(file);
    else if (as === 'arrayBuffer') r.readAsArrayBuffer(file);
    else r.readAsText(file);
  });
  U.pickFile = (accept, multiple) => new Promise((res) => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = accept || ''; inp.multiple = !!multiple;
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', () => {
      const files = Array.from(inp.files || []);
      inp.remove();
      res(multiple ? files : files[0] || null);
    });
    inp.click();
  });
  U.escapeHtml = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  U.slug = (s) => String(s || 'design').trim().replace(/[^\w\u0600-\u06FF\- ]+/g, '').replace(/\s+/g, '-').slice(0, 60) || 'design';
  U.fmtDate = (ts) => {
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  U.isRTL = (txt) => /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(txt || '');

  global.U = U;
})(window);
