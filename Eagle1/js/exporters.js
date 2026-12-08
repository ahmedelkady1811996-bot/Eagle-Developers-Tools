/* ============================================================
   Books Maker — exporters.js
   PDF (print-ready), PNG, JPG, SVG, JSON + importers
   ============================================================ */
(function (global) {
  'use strict';

  const EX = {};
  const MM2PT = 72 / 25.4;

  /* ---------- helpers ---------- */
  function dataUrlToBytes(dataUrl) {
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function canvasToJpeg(cv, quality) {
    return cv.toDataURL('image/jpeg', quality == null ? 0.92 : quality);
  }

  /* ---------- render pages to canvases ---------- */
  /* async: preload every image first, then draw synchronously */
  EX.renderPages = async function (opts) {
    const o = opts || {};
    const pages = o.allPages === false ? [State.page()] : State.doc.pages;
    const scale = o.scale || 3;                 /* px per mm */
    if (Render.preloadPage) {
      await Promise.all(pages.map(p => Render.preloadPage(p)));
    }
    return pages.map(p => Render.drawPageToCanvas(p, { scale, transparent: !!o.transparent }));
  };

  /* ---------- PNG / JPG ---------- */
  EX.exportImages = async function (opts) {
    const o = opts || {};
    const fmt = o.format === 'jpg' ? 'jpg' : 'png';
    const canvases = await EX.renderPages({ scale: o.scale || 3, allPages: o.allPages, transparent: o.transparent });
    const base = U.slug(State.doc.title);
    for (let i = 0; i < canvases.length; i++) {
      const cv = canvases[i];
      const blob = await new Promise(res => cv.toBlob(res, fmt === 'jpg' ? 'image/jpeg' : 'image/png', o.quality || 0.95));
      const name = canvases.length > 1 ? base + '-' + (i + 1) + '.' + fmt : base + '.' + fmt;
      U.download(blob, name);
      if (i < canvases.length - 1) await new Promise(r => setTimeout(r, 220));
    }
    return canvases.length;
  };

  /* ---------- SVG ---------- */
  EX.exportSVG = function (opts) {
    const o = opts || {};
    const D = State.doc.page;
    const page = State.page();
    const W = D.w, H = D.h;
    const parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + 'mm" height="' + H + 'mm" viewBox="0 0 ' + W + ' ' + H + '">');
    parts.push('<defs><style>text{font-family:Cairo,sans-serif}</style></defs>');

    const bg = page.bg || D.bg || '#ffffff';
    if (!/gradient/i.test(bg)) parts.push('<rect width="' + W + '" height="' + H + '" fill="' + bg + '"/>');

    (page.elements || []).forEach(el => {
      if (el.hidden) return;
      const op = el.opacity == null ? 1 : el.opacity;
      const tr = el.rot ? ' transform="rotate(' + el.rot + ' ' + (el.x + el.w / 2) + ' ' + (el.y + el.h / 2) + ')"' : '';
      parts.push('<g opacity="' + op + '"' + tr + '>');
      if (el.type === 'shape') {
        const fill = el.fill && el.fill !== 'none' && !/gradient/i.test(el.fill) ? el.fill : 'none';
        const stroke = el.stroke && el.stroke !== 'none' ? el.stroke : 'none';
        if (el.shape === 'ellipse') {
          parts.push('<ellipse cx="' + (el.x + el.w / 2) + '" cy="' + (el.y + el.h / 2) + '" rx="' + (el.w / 2) + '" ry="' + (el.h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (el.strokeWidth || 0) + '"/>');
        } else {
          parts.push('<rect x="' + el.x + '" y="' + el.y + '" width="' + el.w + '" height="' + el.h + '" rx="' + (el.radius || 0) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (el.strokeWidth || 0) + '"/>');
        }
      } else if (el.type === 'text') {
        const size = (el.size || 12) * 0.3528;
        const lh = size * (el.lineHeight || 1.6);
        const lines = String(el.text || '').split('\n');
        const anchor = el.align === 'center' ? 'middle' : el.align === 'left' ? 'start' : 'end';
        const tx = el.align === 'center' ? el.x + el.w / 2 : el.align === 'left' ? el.x : el.x + el.w;
        parts.push('<text x="' + tx + '" y="' + (el.y + size) + '" font-size="' + size + '" font-weight="' + (el.weight || 400) + '" fill="' + (el.color || '#111') + '" text-anchor="' + anchor + '" direction="' + (el.dir || 'rtl') + '">');
        lines.forEach((ln, i) => {
          parts.push('<tspan x="' + tx + '" dy="' + (i === 0 ? 0 : lh) + '">' + U.escapeHtml(ln) + '</tspan>');
        });
        parts.push('</text>');
      } else if (el.type === 'image' && el.src && el.src.indexOf('data:') === 0) {
        parts.push('<image x="' + el.x + '" y="' + el.y + '" width="' + el.w + '" height="' + el.h + '" preserveAspectRatio="xMidYMid slice" href="' + el.src + '"/>');
      }
      parts.push('</g>');
    });

    parts.push('</svg>');
    const svg = parts.join('\n');
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    U.download(blob, U.slug(State.doc.title) + '.svg');
    return svg.length;
  };

  /* ---------- minimal PDF writer (JPEG pages, print-ready) ---------- */
  function buildPDF(pageImages, meta) {
    const enc = new TextEncoder();
    const chunks = [];
    let len = 0;
    const offsets = {};

    function push(data) {
      const b = typeof data === 'string' ? enc.encode(data) : data;
      chunks.push(b);
      len += b.length;
    }
    function obj(num, body) {
      offsets[num] = len;
      push(num + ' 0 obj\n' + body + '\nendobj\n');
    }

    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    const n = pageImages.length;
    const kids = [];
    for (let i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');

    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>');

    for (let i = 0; i < n; i++) {
      const img = pageImages[i];
      const pageNum = 3 + i * 3;
      const contentNum = pageNum + 1;
      const imgNum = pageNum + 2;
      const wPt = (img.wmm * MM2PT).toFixed(2);
      const hPt = (img.hmm * MM2PT).toFixed(2);

      obj(pageNum, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + '] ' +
        '/Resources << /XObject << /Im0 ' + imgNum + ' 0 R >> >> /Contents ' + contentNum + ' 0 R >>');

      const stream = 'q\n' + wPt + ' 0 0 ' + hPt + ' 0 0 cm\n/Im0 Do\nQ\n';
      obj(contentNum, '<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream');

      const bytes = img.bytes;
      offsets[imgNum] = len;
      push(imgNum + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + img.pxW +
        ' /Height ' + img.pxH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        bytes.length + ' >>\nstream\n');
      push(bytes);
      push('\nendstream\nendobj\n');
    }

    const infoNum = 3 + n * 3;
    obj(infoNum, '<< /Title (' + String(meta.title || 'Books Maker').replace(/[()\\]/g, '') +
      ') /Producer (Books Maker) /Creator (Books Maker) >>');

    const xrefPos = len;
    let xref = 'xref\n0 ' + (infoNum + 1) + '\n0000000000 65535 f \n';
    for (let i = 1; i <= infoNum; i++) {
      xref += String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n';
    }
    push(xref);
    push('trailer\n<< /Size ' + (infoNum + 1) + ' /Root 1 0 R /Info ' + infoNum + ' 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');

    const total = new Uint8Array(len);
    let off = 0;
    chunks.forEach(c => { total.set(c, off); off += c.length; });
    return new Blob([total], { type: 'application/pdf' });
  }

  /* ---------- PDF export ---------- */
  EX.exportPDF = async function (opts) {
    const o = opts || {};
    const D = State.doc.page;
    const pages = o.allPages === false ? [State.page()] : State.doc.pages;
    const scale = o.scale || 3;
    const imgs = [];
    for (let i = 0; i < pages.length; i++) {
      const cv = Render.drawPageToCanvas(pages[i], { scale });
      const dataUrl = canvasToJpeg(cv, o.quality || 0.92);
      imgs.push({
        bytes: dataUrlToBytes(dataUrl),
        pxW: cv.width, pxH: cv.height,
        wmm: D.w, hmm: D.h
      });
      if (o.onProgress) o.onProgress((i + 1) / pages.length);
      await new Promise(r => setTimeout(r, 0));
    }
    const blob = buildPDF(imgs, { title: State.doc.title });
    U.download(blob, U.slug(State.doc.title) + '.pdf');
    return pages.length;
  };

  /* ---------- JSON project ---------- */
  EX.exportJSON = function () {
    const data = State.serialize();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    U.download(blob, U.slug(State.doc.title) + '.json');
    return blob.size;
  };

  /* ---------- importers ---------- */
  EX.importJSON = async function (file) {
    const text = await U.readFile(file, 'text');
    const data = JSON.parse(text);
    if (!State.load(data)) throw new Error(t('msg.invalidFile', 'Invalid file'));
    return true;
  };

  EX.importImage = async function (file) {
    const src = await U.readFile(file, 'dataURL');
    const dim = await new Promise(res => {
      const im = new Image();
      im.onload = () => res({ w: im.width, h: im.height });
      im.onerror = () => res({ w: 100, h: 100 });
      im.src = src;
    });
    return { src, w: dim.w, h: dim.h, name: file.name };
  };

  EX.importSVG = async function (file) {
    const text = await U.readFile(file, 'text');
    const src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(text)));
    return { src, w: 100, h: 100, name: file.name };
  };

  global.Exporters = EX;
})(window);
