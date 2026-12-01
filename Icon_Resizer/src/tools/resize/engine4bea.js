/* NasrTech Resize Image — client-side image resizing engine.
   No uploads: decode + resize (cover/contain/stretch, bg fill, presets) +
   re-encode happen in the browser (Web Worker + OffscreenCanvas, with a
   main-thread Canvas fallback). Zero external deps incl. a store-method ZIP.

   Page hooks (all optional, set before this script):
     window.__RESIZE_PRESET   preset key selected on load ("gp-icon")
     window.__RESIZE_POPULAR  preset keys shown in the Popular row
     window.__RESIZE_FORMAT   output format selected on load ("png", "png24", "jpg")
     window.__RESIZE_ICONSET  true = show the "Export icon set (ZIP)" action */
(function () {
  'use strict';

  var MAX_BYTES = 60 * 1024 * 1024, MAX_FILES = 60;
  var ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------------- presets ---------------- */
  var PRESETS = {
    'YouTube': [
      { key: 'yt-thumb', name: 'Thumbnail', w: 1280, h: 720 },
      { key: 'yt-banner', name: 'Channel Banner', w: 2560, h: 1440 },
      { key: 'yt-pfp', name: 'Profile Picture', w: 800, h: 800 },
      { key: 'yt-community', name: 'Community Post', w: 1080, h: 1080 }
    ],
    'Google Play': [
      { key: 'gp-icon', name: 'App Icon', w: 512, h: 512, fmt: 'png', maxKB: 1024,
        note: 'Google Play asks for a 32-bit PNG of at most 1024 KB, so the output is set to PNG.' },
      { key: 'gp-feature', name: 'Feature Graphic', w: 1024, h: 500, fmt: 'png24',
        note: 'Google Play asks for a JPEG or a 24-bit PNG with no alpha channel, so the output is set to 24-bit PNG and transparent areas are filled with the background colour.' },
      { key: 'gp-phone', name: 'Phone Screenshot', w: 1080, h: 1920 },
      { key: 'gp-tab7', name: '7" Tablet Shot', w: 1200, h: 1920 },
      { key: 'gp-tab10', name: '10" Tablet Shot', w: 1600, h: 2560 }
    ],
    'App / Mobile': [
      { key: 'app-icon', name: 'App Icon', w: 1024, h: 1024, fmt: 'png24',
        note: 'The App Store rejects icons that contain an alpha channel, so the output is set to 24-bit PNG. Choose PNG if you need transparency.' },
      { key: 'adaptive-fg', name: 'Adaptive Icon FG', w: 432, h: 432, fmt: 'png' },
      { key: 'splash', name: 'Splash Image', w: 2732, h: 2732 },
      { key: 'phone-ss', name: 'Phone Screenshot', w: 1290, h: 2796 }
    ],
    'Instagram': [
      { key: 'ig-square', name: 'Square Post', w: 1080, h: 1080 },
      { key: 'ig-portrait', name: 'Portrait Post', w: 1080, h: 1350 },
      { key: 'ig-story', name: 'Story / Reel', w: 1080, h: 1920 },
      { key: 'ig-pfp', name: 'Profile Picture', w: 320, h: 320 }
    ],
    'Facebook': [
      { key: 'fb-post', name: 'Post', w: 1200, h: 630 },
      { key: 'fb-cover', name: 'Cover', w: 1640, h: 924 },
      { key: 'fb-story', name: 'Story', w: 1080, h: 1920 },
      { key: 'fb-pfp', name: 'Profile Picture', w: 400, h: 400 }
    ],
    'X / Twitter': [
      { key: 'x-post', name: 'Post Image', w: 1600, h: 900 },
      { key: 'x-header', name: 'Header', w: 1500, h: 500 },
      { key: 'x-pfp', name: 'Profile Picture', w: 400, h: 400 }
    ],
    'LinkedIn': [
      { key: 'li-post', name: 'Post', w: 1200, h: 627 },
      { key: 'li-cover', name: 'Cover', w: 1584, h: 396 },
      { key: 'li-pfp', name: 'Profile Picture', w: 400, h: 400 }
    ],
    'Website / SEO': [
      { key: 'og', name: 'Open Graph', w: 1200, h: 630 },
      { key: 'favicon', name: 'Favicon', w: 32, h: 32, fmt: 'png' },
      { key: 'logo', name: 'Website Logo', w: 512, h: 512 },
      { key: 'blog-featured', name: 'Blog Featured', w: 1200, h: 675 }
    ]
  };
  // A page can put its own family first (the Google Play icon page shows the
  // Play sizes) by setting window.__RESIZE_POPULAR to a list of preset keys.
  var POPULAR = (window.__RESIZE_POPULAR && window.__RESIZE_POPULAR.length) ? window.__RESIZE_POPULAR
    : ['yt-thumb', 'gp-icon', 'ig-square', 'ig-story', 'fb-cover', 'og', 'favicon', 'app-icon'];
  var PRESET_BY_KEY = {}, PRESET_CAT = {};
  Object.keys(PRESETS).forEach(function (cat) {
    PRESETS[cat].forEach(function (p) { PRESET_BY_KEY[p.key] = p; PRESET_CAT[p.key] = cat; });
  });

  /* ---------------- strings ---------------- */
  var STR = {
    drop_h: 'Drop images here', drop_p: 'or pick files from your device — they never leave this device.',
    select: 'Select Images', formats: 'JPG · PNG · WebP · GIF · SVG — up to 60 MB per file',
    ws_title: 'Resize your images', ws_sub: 'Set exact pixels, a percentage, or a ready-made preset — then download. All in your browser.',
    t_device: 'Your images stay on your device', t_noup: 'No upload', t_nowm: 'No watermark',
    m_dimensions: 'Dimensions', m_percent: 'Percentage', m_presets: 'Presets',
    width: 'Width', height: 'Height', lock: 'Lock aspect ratio',
    keepaspect: 'Maintain aspect ratio', dontenlarge: 'Do not enlarge if smaller',
    custom: 'Custom', fit: 'Fit mode', fit_cover: 'Crop to fit', fit_contain: 'Fit inside', fit_stretch: 'Stretch',
    bg: 'Background', transparent: 'Transparent', format: 'Output format', f_original: 'Same as original', f_png24: 'PNG 24-bit (no alpha)', quality: 'Quality',
    popular: 'Popular:', resize_all: 'Resize All', download_zip: 'Download All (ZIP)', clear: 'Clear',
    total_before: 'Total before', total_after: 'Total after', total_saved: 'Saved', total_count: 'Images',
    empty: 'No images yet. Drop some above to get started.',
    st_waiting: 'Waiting', st_resizing: 'Resizing', st_completed: 'Done', st_error: 'Error',
    download: 'Download', remove: 'Remove',
    err_type: 'Unsupported file', err_big: 'File is larger than 60 MB', err_fail: 'Resize failed',
    gif_note: 'GIF → still frame', preview_lead: 'Preview:',
    over_limit: 'Over the %s KB limit for this asset', iconset_done: 'Icon set exported', iconset_none: 'Add an image first',
    flat_note: 'This format has no transparency: transparent areas are filled with the background colour.'
  };
  function t(k) { return STR[k] != null ? STR[k] : k; }

  /* ---------------- helpers ---------------- */
  function fmtBytes(n) {
    if (n == null) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
    return (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + ' MB';
  }
  function extFor(m) { return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg' }[m] || 'img'; }
  function baseName(n) { return n.replace(/\.[^.]+$/, ''); }
  function uid() { uid._n = (uid._n || 0) + 1; return 'f' + uid._n; }
  function escHtml(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function escAttr(s) { return escHtml(s).replace(/"/g, '&quot;'); }
  function toast(msg, kind) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.className = 'toast ' + (kind || '') + ' show';
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.className = 'toast ' + (kind || ''); }, 3200);
  }

  var AVIF_OK = false;
  (function () { try { var c = document.createElement('canvas'); c.width = c.height = 2; AVIF_OK = c.toDataURL('image/avif').indexOf('data:image/avif') === 0; } catch (e) { AVIF_OK = false; } })();

  /* ---------------- geometry (shared with worker logic) ---------------- */
  function computeGeom(sw, sh, o) {
    var de = o.dontEnlarge;
    if (o.mode === 'percent') {
      var s = (o.percent || 100) / 100; if (de && s > 1) s = 1;
      var w = Math.max(1, Math.round(sw * s)), h = Math.max(1, Math.round(sh * s));
      return { cw: w, ch: h, dx: 0, dy: 0, dw: w, dh: h, bg: false };
    }
    var tw = o.targetW | 0, th = o.targetH | 0;
    if (tw && th && o.bothFixed) {
      var fit = o.fitMode || 'cover';
      if (fit === 'stretch') return { cw: tw, ch: th, dx: 0, dy: 0, dw: tw, dh: th, bg: false };
      var scale = (fit === 'cover') ? Math.max(tw / sw, th / sh) : Math.min(tw / sw, th / sh);
      if (de && scale > 1) scale = 1;
      var dw = Math.max(1, Math.round(sw * scale)), dh = Math.max(1, Math.round(sh * scale));
      return { cw: tw, ch: th, dx: Math.round((tw - dw) / 2), dy: Math.round((th - dh) / 2), dw: dw, dh: dh, bg: fit === 'contain' };
    }
    var sc = tw ? (tw / sw) : (th ? (th / sh) : 1); if (de && sc > 1) sc = 1;
    var ow = Math.max(1, Math.round(sw * sc)), oh = Math.max(1, Math.round(sh * sc));
    return { cw: ow, ch: oh, dx: 0, dy: 0, dw: ow, dh: oh, bg: false };
  }

  /* ---------------- worker pool + main-thread fallback ---------------- */
  var pool = (function () {
    var ok = (typeof Worker !== 'undefined') && (typeof OffscreenCanvas !== 'undefined') &&
      OffscreenCanvas.prototype && typeof OffscreenCanvas.prototype.convertToBlob === 'function';
    if (!ok) return null;
    var size = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) - 1));
    var idle = [], waiting = [], pending = {}, nid = 1, workers = [];
    function spawn() { var w; try { w = new Worker('/tools/resize/worker.js'); } catch (e) { return null; }
      w.onmessage = function (e) { var cb = pending[e.data.id]; delete pending[e.data.id]; if (cb) cb(e.data); idle.push(w); pump(); };
      w.onerror = function () { }; return w; }
    for (var i = 0; i < size; i++) { var w = spawn(); if (w) { workers.push(w); idle.push(w); } }
    if (!workers.length) return null;
    function pump() {
      while (idle.length && waiting.length) {
        var wk = idle.shift(), job = waiting.shift(), id = nid++;
        pending[id] = job.resolve;
        try { wk.postMessage({ id: id, buffer: job.buffer, type: job.type, opts: job.opts }, [job.buffer]); }
        catch (e) { delete pending[id]; job.resolve({ ok: false, error: String(e) }); idle.push(wk); }
      }
    }
    return { run: function (buffer, type, opts) { return new Promise(function (res) { waiting.push({ buffer: buffer, type: type, opts: opts, resolve: res }); pump(); }); } };
  })();

  function loadImage(url) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('decode')); }; im.src = url; }); }
  function canvasToBlob(c, type, q) { return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('encode')); }, type, q); }); }

  async function encodeMain(file, opts) {
    var url = URL.createObjectURL(file);
    try {
      var img = await loadImage(url);
      var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
      if (!sw || !sh) { sw = opts.targetW || 512; sh = opts.targetH || 512; }
      var g = computeGeom(sw, sh, opts);
      var c = document.createElement('canvas'); c.width = g.cw; c.height = g.ch;
      var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      if (opts.flat) { x.fillStyle = opts.flatColor || '#ffffff'; x.fillRect(0, 0, g.cw, g.ch); }
      else if (g.bg && opts.bgColor && opts.bgColor !== 'transparent') { x.fillStyle = opts.bgColor; x.fillRect(0, 0, g.cw, g.ch); }
      x.drawImage(img, g.dx, g.dy, g.dw, g.dh);
      var lossy = (opts.outType === 'image/jpeg' || opts.outType === 'image/webp' || opts.outType === 'image/avif');
      var blob = null;
      if (opts.png24) blob = await encodePng24(x.getImageData(0, 0, g.cw, g.ch).data, g.cw, g.ch);
      if (!blob) blob = await canvasToBlob(c, opts.outType, lossy ? opts.quality : undefined);
      return { blob: blob, width: g.cw, height: g.ch, srcW: sw, srcH: sh };
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------------- 24-bit PNG (no alpha channel) ----------------
     canvas.toBlob always writes RGBA. Stores that refuse an alpha channel
     (Play feature graphic, App Store icon) want colour type 2, so this
     writes the PNG by hand: RGB rows with the Sub filter, zlib through
     CompressionStream. Returns null when the browser has no
     CompressionStream; the caller then falls back to the canvas encoder. */
  var PNG_CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
  function pngChunk(type, data) {
    var out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
    dv.setUint32(0, data.length);
    for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    var c = 0xFFFFFFFF;
    for (var j = 4; j < 8 + data.length; j++) c = PNG_CRC[(c ^ out[j]) & 0xFF] ^ (c >>> 8);
    dv.setUint32(8 + data.length, (c ^ 0xFFFFFFFF) >>> 0);
    return out;
  }
  async function encodePng24(rgba, w, h) {
    if (typeof CompressionStream === 'undefined') return null;
    try {
      var stride = 1 + w * 3, raw = new Uint8Array(stride * h), p = 0, q = 0;
      for (var y = 0; y < h; y++) {
        raw[q++] = 1; // filter type 1: Sub
        var pr = 0, pg = 0, pb = 0;
        for (var x = 0; x < w; x++) {
          var r = rgba[p], g = rgba[p + 1], b = rgba[p + 2]; p += 4;
          raw[q++] = (r - pr) & 255; raw[q++] = (g - pg) & 255; raw[q++] = (b - pb) & 255;
          pr = r; pg = g; pb = b;
        }
      }
      var z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
      var ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
      dv.setUint32(0, w); dv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = 2; // 8 bits per channel, colour type 2 = RGB
      return new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', ihdr), pngChunk('IDAT', z), pngChunk('IEND', new Uint8Array(0))], { type: 'image/png' });
    } catch (e) { return null; }
  }

  /* ---------------- output format ---------------- */
  function isFlat(inType) { return state.outFormat === 'png24' || resolveOut(inType) === 'image/jpeg'; }
  function resolveOut(inType) {
    var f = state.outFormat;
    if (f === 'jpg') return 'image/jpeg';
    if (f === 'png' || f === 'png24') return 'image/png';
    if (f === 'webp') return 'image/webp';
    if (f === 'avif') return AVIF_OK ? 'image/avif' : 'image/webp';
    // original: canvas can't emit svg/gif
    if (inType === 'image/svg+xml' || inType === 'image/gif') return 'image/png';
    return inType;
  }

  /* ---------------- settings ---------------- */
  var state = {
    mode: 'dimensions', W: 0, H: 0, maintainAspect: true, dontEnlarge: false,
    percent: 100, presetKey: '', fitMode: 'cover', bgColor: '#ffffff', bgTransparent: false,
    outFormat: 'original', quality: 90, _aspect: 0
  };
  function settingsActive() {
    if (state.mode === 'percent') return state.percent > 0;
    if (state.mode === 'preset') return !!state.presetKey;
    return state.W > 0 || state.H > 0;
  }
  function buildOpts(inType) {
    return {
      mode: state.mode === 'percent' ? 'percent' : 'pixels',
      percent: state.percent,
      targetW: state.W, targetH: state.H,
      bothFixed: (state.mode === 'preset') || (state.mode === 'dimensions' && state.W > 0 && state.H > 0 && !state.maintainAspect),
      maintainAspect: state.maintainAspect, dontEnlarge: state.dontEnlarge,
      fitMode: state.fitMode, bgColor: state.bgTransparent ? 'transparent' : state.bgColor,
      outType: resolveOut(inType), quality: state.quality / 100,
      flat: isFlat(inType), flatColor: state.bgColor, png24: state.outFormat === 'png24'
    };
  }

  /* ---------------- state / queue ---------------- */
  var items = [];

  async function resizeItem(it) {
    if (!settingsActive()) return;
    it.status = 'resizing'; it.err = ''; renderRow(it); updateButtons();
    try {
      var opts = buildOpts(it.inType);
      if (it.inType === 'image/gif') it.note = t('gif_note');
      var res;
      if (pool && it.inType !== 'image/svg+xml') {
        var buf = await it.file.arrayBuffer();
        var r = await pool.run(buf, it.inType, opts);
        if (!r.ok) throw new Error(r.error || 'worker');
        res = { blob: new Blob([r.buffer], { type: r.outType }), width: r.width, height: r.height, outType: r.outType, srcW: r.srcW, srcH: r.srcH };
      } else {
        var m = await encodeMain(it.file, opts);
        res = { blob: m.blob, width: m.width, height: m.height, outType: m.blob.type || opts.outType, srcW: m.srcW, srcH: m.srcH };
      }
      if (res.srcW) { it.srcW = res.srcW; it.srcH = res.srcH; }
      finalize(it, res.blob, res.outType || opts.outType, res.width, res.height);
    } catch (e) {
      it.status = 'error'; it.err = t('err_fail') + (e && e.message ? ' · ' + e.message : '');
      renderRow(it); updateStats(); updateButtons();
    }
  }
  function finalize(it, blob, outType, w, h) {
    if (it.outUrl) URL.revokeObjectURL(it.outUrl);
    it.outBlob = blob; it.outSize = blob.size; it.outType = outType; it.outW = w; it.outH = h;
    it.outUrl = URL.createObjectURL(blob);
    var lim = (state.mode === 'preset' && PRESET_BY_KEY[state.presetKey]) ? PRESET_BY_KEY[state.presetKey].maxKB : 0;
    it.warn = (lim && blob.size > lim * 1024) ? t('over_limit').replace('%s', lim) : '';
    it.status = 'completed';
    renderRow(it); updateStats(); updateButtons();
  }
  function resizeAll() { items.forEach(function (it) { if (it.status !== 'resizing') resizeItem(it); }); }
  var _reTimer;
  function reResizeDebounced() {
    if (!items.length || !settingsActive()) { livePreview(); return; }
    clearTimeout(_reTimer);
    _reTimer = setTimeout(function () { items.forEach(function (it) { if (it.status !== 'resizing') resizeItem(it); }); }, 280);
    livePreview();
  }

  /* ---------------- add / validate ---------------- */
  function guessType(name) { var e = (name.split('.').pop() || '').toLowerCase(); return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' }[e] || ''; }
  function addFiles(list) {
    var arr = Array.prototype.slice.call(list || []); if (!arr.length) return;
    var added = [];
    arr.forEach(function (f) {
      if (items.length >= MAX_FILES) { toast('Max ' + MAX_FILES + ' images', 'err'); return; }
      var type = f.type || guessType(f.name);
      if (ACCEPT.indexOf(type) === -1) { toast(t('err_type') + ': ' + f.name, 'err'); return; }
      if (f.size > MAX_BYTES) { toast(t('err_big') + ': ' + f.name, 'err'); return; }
      var it = { id: uid(), file: f, name: f.name, inType: type, inSize: f.size, thumbUrl: URL.createObjectURL(f), status: 'waiting', srcW: 0, srcH: 0, note: '' };
      items.push(it); added.push(it);
    });
    if (!added.length) return;
    renderAll(); updateStats(); updateButtons();
    // decode source dimensions, then auto-resize
    added.forEach(function (it) {
      var im = new Image();
      im.onload = function () { it.srcW = im.naturalWidth || im.width; it.srcH = im.naturalHeight || im.height; computeAspect(); renderRow(it); livePreview(); if (settingsActive()) resizeItem(it); };
      im.onerror = function () { if (settingsActive()) resizeItem(it); };
      im.src = it.thumbUrl;
    });
  }

  /* ---------------- rendering ---------------- */
  var ICON = {
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></svg>',
    remove: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>'
  };
  function rowEl(it) {
    var el = document.getElementById('row-' + it.id);
    if (!el) { el = document.createElement('li'); el.className = 'fileitem'; el.id = 'row-' + it.id; $('#queue').appendChild(el); }
    return el;
  }
  function projDims(it) {
    if (!it.srcW || !it.srcH || !settingsActive()) return null;
    var g = computeGeom(it.srcW, it.srcH, buildOpts(it.inType));
    return g.cw + '×' + g.ch;
  }
  function iconBtn(act, cls, icon, label) { return '<button class="iconbtn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" title="' + label + '" aria-label="' + label + '">' + icon + '</button>'; }
  function renderRow(it) {
    var el = rowEl(it), done = it.status === 'completed';
    var srcDim = it.srcW ? (it.srcW + '×' + it.srcH) : '…';
    var newDim = done ? (it.outW + '×' + it.outH) : (projDims(it) || '');
    var dimsHtml = '<span class="ic-dims">' + srcDim + (newDim ? ' → ' + newDim : '') + '</span>';
    var conv = '<span class="ic-conv">' + extFor(it.inType).toUpperCase() + (done && it.outType !== it.inType ? ' → ' + extFor(it.outType).toUpperCase() : '') + '</span>';
    var sizeHtml = '<span class="ic-from">' + fmtBytes(it.inSize) + '</span>' + (done ? ' → <span class="ic-to">' + fmtBytes(it.outSize) + '</span>' : '');
    var statusHtml = '<span class="ic-status" data-s="' + it.status + '"><span class="ic-dot"></span>' + t('st_' + it.status) + '</span>';
    var bar = it.status === 'resizing' ? '<div class="ic-bar"><i style="width:60%"></i></div>' : '';
    var thumb = it.thumbUrl ? '<img class="thumb" src="' + it.thumbUrl + '" alt="">' : '<span class="ph">' + extFor(it.inType).toUpperCase() + '</span>';
    var ops = done
      ? iconBtn('download', 'dl', ICON.download, t('download')) + iconBtn('remove', 'danger', ICON.remove, t('remove'))
      : iconBtn('remove', 'danger', ICON.remove, t('remove'));
    el.innerHTML = thumb +
      '<div class="meta"><div class="nm" title="' + escAttr(it.name) + '">' + escHtml(it.name) + '</div>' +
      '<div class="sz">' + statusHtml + dimsHtml + conv + sizeHtml + '</div>' + bar +
      (it.err ? '<div class="ic-err">' + escHtml(it.err) + '</div>' : '') +
      (done && it.warn ? '<div class="ic-warn">' + escHtml(it.warn) + ' · <a href="/image-compressor/">Image Compressor</a></div>' : '') + '</div>' +
      '<div class="ops">' + ops + '</div>';
  }
  function renderAll() {
    var empty = $('#emptyState');
    if (!items.length) { empty.style.display = 'block'; $('#queue').innerHTML = ''; livePreview(); return; }
    empty.style.display = 'none';
    Array.prototype.slice.call($('#queue').children).forEach(function (c) { var id = c.id.replace('row-', ''); if (!items.some(function (i) { return i.id === id; })) c.remove(); });
    items.forEach(renderRow);
  }
  function updateStats() {
    var done = items.filter(function (i) { return i.status === 'completed'; });
    var bar = $('#stats'); if (!done.length) { bar.classList.remove('on'); return; }
    var before = 0, after = 0; done.forEach(function (i) { before += i.inSize; after += i.outSize; });
    bar.classList.add('on');
    $('#totalCount').textContent = done.length;
    $('#totalBefore').textContent = fmtBytes(before);
    $('#totalAfter').textContent = fmtBytes(after);
    var sp = before ? Math.round((1 - after / before) * 100) : 0;
    $('#totalSaved').textContent = (sp > 0 ? '−' + sp + '%' : sp + '%');
  }
  function updateButtons() {
    $('#downloadAllBtn').disabled = !items.some(function (i) { return i.status === 'completed'; });
    $('#resizeAllBtn').disabled = !items.length || !settingsActive();
    $('#clearBtn').disabled = !items.length;
    var isb = $('#iconSetBtn'); if (isb) isb.disabled = !items.length;
  }
  function livePreview() {
    var el = $('#rzPreview'); if (!el) return;
    var ref = items.find(function (i) { return i.srcW; });
    if (!ref || !settingsActive()) { el.style.display = 'none'; return; }
    var g = computeGeom(ref.srcW, ref.srcH, buildOpts(ref.inType));
    el.style.display = 'flex';
    el.innerHTML = '<span>' + t('preview_lead') + '</span>' +
      '<span><b>' + ref.srcW + '×' + ref.srcH + '</b> → <b>' + g.cw + '×' + g.ch + '</b> px</span>';
  }

  /* ---------------- per-item actions ---------------- */
  function findItem(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }
  function downloadOne(it) {
    if (!it.outBlob) return;
    var a = document.createElement('a'); a.href = it.outUrl || URL.createObjectURL(it.outBlob);
    var dim = it.outW + 'x' + it.outH;
    a.download = baseName(it.name) + '-' + dim + '.' + extFor(it.outType);
    document.body.appendChild(a); a.click(); a.remove();
  }
  function removeItem(it) {
    if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl); if (it.outUrl) URL.revokeObjectURL(it.outUrl);
    items = items.filter(function (x) { return x !== it; });
    var el = document.getElementById('row-' + it.id); if (el) el.remove();
    renderAll(); updateStats(); updateButtons();
  }

  /* ---------------- ZIP (store method, no deps) ---------------- */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function sb(s) { return new TextEncoder().encode(s); }
  function buildZip(entries) {
    var chunks = [], central = [], offset = 0, now = new Date();
    var dt = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
    var dd = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    function u16(n) { return [n & 255, (n >>> 8) & 255]; }
    function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i], nameB = sb(e.name), crc = crc32(e.u8), len = e.u8.length;
      var local = [].concat(u32(0x04034b50), u16(20), u16(0), u16(0), u16(dt), u16(dd), u32(crc), u32(len), u32(len), u16(nameB.length), u16(0));
      chunks.push(new Uint8Array(local), nameB, e.u8);
      var c1 = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(dt), u16(dd), u32(crc), u32(len), u32(len), u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
      central.push({ head: new Uint8Array(c1), name: nameB });
      offset += local.length + nameB.length + len;
    }
    var cstart = offset, csize = 0;
    for (var j = 0; j < central.length; j++) { chunks.push(central[j].head, central[j].name); csize += central[j].head.length + central[j].name.length; }
    chunks.push(new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(csize), u32(cstart), u16(0))));
    return new Blob(chunks, { type: 'application/zip' });
  }
  async function downloadZip() {
    var done = items.filter(function (i) { return i.status === 'completed' && i.outBlob; }); if (!done.length) return;
    var btn = $('#downloadAllBtn'); btn.disabled = true;
    try {
      var seen = {}, entries = [];
      for (var i = 0; i < done.length; i++) {
        var it = done[i], nm = baseName(it.name) + '-' + it.outW + 'x' + it.outH + '.' + extFor(it.outType);
        if (seen[nm]) { seen[nm]++; nm = baseName(it.name) + '-' + it.outW + 'x' + it.outH + '(' + seen[nm] + ').' + extFor(it.outType); } else seen[nm] = 1;
        entries.push({ name: nm, u8: new Uint8Array(await it.outBlob.arrayBuffer()) });
      }
      var zip = buildZip(entries), a = document.createElement('a');
      a.href = URL.createObjectURL(zip); a.download = 'nasrtech-resized-' + done.length + '-images.zip';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast(t('download') + ' · ' + done.length, 'ok');
    } catch (e) { toast(t('err_fail'), 'err'); } finally { btn.disabled = false; }
  }

  /* ---------------- icon set (one source -> every store / launcher size) ---------------- */
  var ICONSET = [
    { path: 'play-store/icon-512.png', size: 512, flat: false },
    { path: 'app-store/icon-1024.png', size: 1024, flat: true },
    { path: 'android/mipmap-mdpi/ic_launcher.png', size: 48, flat: false },
    { path: 'android/mipmap-hdpi/ic_launcher.png', size: 72, flat: false },
    { path: 'android/mipmap-xhdpi/ic_launcher.png', size: 96, flat: false },
    { path: 'android/mipmap-xxhdpi/ic_launcher.png', size: 144, flat: false },
    { path: 'android/mipmap-xxxhdpi/ic_launcher.png', size: 192, flat: false }
  ];
  function squareMaster(img, size, flat) {
    var sw = img.naturalWidth || img.width || size, sh = img.naturalHeight || img.height || size;
    var g = computeGeom(sw, sh, { mode: 'pixels', targetW: size, targetH: size, bothFixed: true, fitMode: state.fitMode, dontEnlarge: false });
    var c = document.createElement('canvas'); c.width = size; c.height = size;
    var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    if (flat || (g.bg && !state.bgTransparent)) { x.fillStyle = state.bgColor; x.fillRect(0, 0, size, size); }
    x.drawImage(img, g.dx, g.dy, g.dw, g.dh);
    return c;
  }
  // halve repeatedly, then one final draw: far cleaner small icons than a single big jump
  function stepDown(src, size) {
    var cur = src;
    while (cur.width / 2 >= size * 1.5) {
      var n = document.createElement('canvas'); n.width = Math.round(cur.width / 2); n.height = Math.round(cur.height / 2);
      var nx = n.getContext('2d'); nx.imageSmoothingEnabled = true; nx.imageSmoothingQuality = 'high';
      nx.drawImage(cur, 0, 0, n.width, n.height); cur = n;
    }
    if (cur.width === size) return cur;
    var o = document.createElement('canvas'); o.width = size; o.height = size;
    var ox = o.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high';
    ox.drawImage(cur, 0, 0, size, size);
    return o;
  }
  async function exportIconSet() {
    var src = items.filter(function (i) { return i.thumbUrl; });
    if (!src.length) { toast(t('iconset_none'), 'err'); return; }
    var btn = $('#iconSetBtn'); if (btn) btn.disabled = true;
    try {
      var entries = [];
      for (var i = 0; i < src.length; i++) {
        var img = await loadImage(src[i].thumbUrl);
        var prefix = src.length > 1 ? baseName(src[i].name).replace(/[^\w.-]+/g, '_') + '-' + (i + 1) + '/' : '';
        var master = squareMaster(img, 1024, false), flatMaster = null;
        for (var k = 0; k < ICONSET.length; k++) {
          var spec = ICONSET[k], c;
          if (spec.flat) { flatMaster = flatMaster || squareMaster(img, 1024, true); c = stepDown(flatMaster, spec.size); }
          else c = stepDown(master, spec.size);
          var blob = null;
          if (spec.flat) blob = await encodePng24(c.getContext('2d').getImageData(0, 0, spec.size, spec.size).data, spec.size, spec.size);
          if (!blob) blob = await canvasToBlob(c, 'image/png');
          entries.push({ name: prefix + spec.path, u8: new Uint8Array(await blob.arrayBuffer()) });
        }
      }
      var zip = buildZip(entries), a = document.createElement('a');
      a.href = URL.createObjectURL(zip); a.download = 'app-icon-set.zip';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast(t('iconset_done') + ' · ' + entries.length + ' files', 'ok');
    } catch (e) { toast(t('err_fail'), 'err'); }
    finally { if (btn) btn.disabled = !items.length; }
  }

  /* ---------------- preset / mode UI ---------------- */
  function buildPresets() {
    var cats = Object.keys(PRESETS), catBar = $('#rzCats'), grid = $('#rzGrid');
    catBar.innerHTML = cats.map(function (c, i) { return '<button class="rz-cat" role="tab" aria-selected="' + (i === 0) + '" data-cat="' + escAttr(c) + '">' + escHtml(c) + '</button>'; }).join('');
    renderPresetGrid(cats[0]);
    catBar.addEventListener('click', function (e) {
      var b = e.target.closest('.rz-cat'); if (!b) return;
      catBar.querySelectorAll('.rz-cat').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      renderPresetGrid(b.getAttribute('data-cat'));
    });
    grid.addEventListener('click', function (e) { var b = e.target.closest('.rz-preset'); if (b) selectPreset(b.getAttribute('data-key'), true); });
  }
  function renderPresetGrid(cat) {
    $('#rzGrid').innerHTML = PRESETS[cat].map(function (p) {
      return '<button class="rz-preset' + (state.presetKey === p.key ? ' is-active' : '') + '" data-key="' + p.key + '" aria-pressed="' + (state.presetKey === p.key) + '">' +
        '<span class="rz-pname">' + escHtml(p.name) + '</span><span class="rz-pdim">' + p.w + ' × ' + p.h + '</span></button>';
    }).join('');
  }
  function buildPopular() {
    $('#rzPopular').insertAdjacentHTML('beforeend', POPULAR.map(function (k) {
      var p = PRESET_BY_KEY[k]; return '<button class="rz-chip" data-key="' + k + '">' + escHtml(p.name) + ' ' + p.w + '×' + p.h + '</button>';
    }).join(''));
    $('#rzPopular').addEventListener('click', function (e) { var b = e.target.closest('.rz-chip'); if (b) selectPreset(b.getAttribute('data-key'), true); });
  }
  function selectPreset(key, switchMode) {
    var p = PRESET_BY_KEY[key]; if (!p) return;
    state.presetKey = key; state.W = p.w; state.H = p.h;
    if (switchMode) setMode('preset');
    // open the right category tab + mark cards
    var cat = PRESET_CAT[key];
    $('#rzCats').querySelectorAll('.rz-cat').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-cat') === cat); });
    renderPresetGrid(cat);
    $('#rzPopular').querySelectorAll('.rz-chip').forEach(function (x) { x.classList.toggle('is-active', x.getAttribute('data-key') === key); });
    // reflect dims into the dimensions inputs too
    $('#rzW').value = p.w; $('#rzH').value = p.h;
    $('#fitRow').classList.remove('rz-hide');
    if (p.fmt) setFormat(p.fmt);
    syncNote();
    syncBgRow();
    reResizeDebounced();
  }
  function setMode(mode) {
    state.mode = mode;
    $('#rzModes').querySelectorAll('.rz-mode').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-mode') === mode); });
    ['dimensions', 'percent', 'preset'].forEach(function (m) { var p = $('#panel-' + m); if (p) p.hidden = (m !== mode); });
    if (mode !== 'preset') { state.presetKey = ''; $('#rzPopular').querySelectorAll('.rz-chip').forEach(function (x) { x.classList.remove('is-active'); }); if ($('#rzGrid')) $('#rzGrid').querySelectorAll('.rz-preset').forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); }); }
    // fit row only relevant when both dims fixed (preset, or free-aspect pixels)
    var showFit = (mode === 'preset') || (mode === 'dimensions' && !state.maintainAspect);
    $('#fitRow').classList.toggle('rz-hide', !showFit);
    syncNote();
    syncBgRow();
    reResizeDebounced();
  }
  function flatFormat() { return state.outFormat === 'png24' || state.outFormat === 'jpg'; }
  function syncBgRow() {
    var showFit = !$('#fitRow').classList.contains('rz-hide');
    // the background colour matters when the image is letterboxed, and whenever
    // the output format cannot store transparency
    $('#bgRow').classList.toggle('rz-hide', !((showFit && state.fitMode === 'contain') || flatFormat()));
    var tr = $('#bgTransparent'), sw = tr && tr.closest('.ic-switch');
    if (sw) sw.style.display = flatFormat() ? 'none' : '';
  }
  function setFormat(f) {
    var sel = $('#format'); if (!sel || !sel.querySelector('option[value="' + f + '"]')) return;
    sel.value = f; state.outFormat = f; toggleQuality();
  }
  function syncNote() {
    var el = $('#rzNote'); if (!el) return;
    var p = (state.mode === 'preset') ? PRESET_BY_KEY[state.presetKey] : null;
    var msg = (p && p.note && p.fmt === state.outFormat) ? p.note : (flatFormat() ? t('flat_note') : '');
    el.textContent = msg; el.hidden = !msg;
  }

  /* ---------------- event wiring ---------------- */
  function initDropzone() {
    var dz = $('#dropzone'), input = $('#fileInput');
    $('#selectBtn').addEventListener('click', function (e) { e.stopPropagation(); input.click(); });
    dz.addEventListener('click', function () { input.click(); });
    dz.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', function () { addFiles(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); if (ev === 'dragleave' && dz.contains(e.relatedTarget)) return; dz.classList.remove('is-over'); }); });
    dz.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
    window.addEventListener('paste', function (e) { if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) addFiles(e.clipboardData.files); });
  }
  function initControls() {
    // mode tabs
    $('#rzModes').addEventListener('click', function (e) { var b = e.target.closest('.rz-mode'); if (b) setMode(b.getAttribute('data-mode')); });
    // dimensions
    var W = $('#rzW'), H = $('#rzH');
    function onDim(which) {
      var w = parseInt(W.value, 10) || 0, h = parseInt(H.value, 10) || 0;
      if (state.maintainAspect && state._aspect) {
        if (which === 'w' && w) { h = Math.round(w / state._aspect); H.value = h; }
        else if (which === 'h' && h) { w = Math.round(h * state._aspect); W.value = w; }
      }
      state.W = w; state.H = h; updateButtons(); reResizeDebounced();
    }
    W.addEventListener('input', function () { onDim('w'); });
    H.addEventListener('input', function () { onDim('h'); });
    // aspect lock
    var lock = $('#rzLock');
    lock.addEventListener('click', function () {
      state.maintainAspect = !state.maintainAspect;
      lock.setAttribute('aria-pressed', String(state.maintainAspect));
      $('#keepAspect').checked = state.maintainAspect;
      computeAspect(); setMode(state.mode); // refresh fit visibility
    });
    $('#keepAspect').addEventListener('change', function () { state.maintainAspect = this.checked; lock.setAttribute('aria-pressed', String(this.checked)); computeAspect(); setMode(state.mode); });
    $('#dontEnlarge').addEventListener('change', function () { state.dontEnlarge = this.checked; reResizeDebounced(); });
    // percentage
    $('#rzPcts').addEventListener('click', function (e) {
      var b = e.target.closest('.rz-pct'); if (!b) return;
      state.percent = parseInt(b.getAttribute('data-pct'), 10);
      $('#rzPctCustom').value = state.percent;
      $('#rzPcts').querySelectorAll('.rz-pct').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      reResizeDebounced();
    });
    $('#rzPctCustom').addEventListener('input', function () {
      var v = parseInt(this.value, 10) || 0; state.percent = v;
      $('#rzPcts').querySelectorAll('.rz-pct').forEach(function (x) { x.setAttribute('aria-pressed', parseInt(x.getAttribute('data-pct'), 10) === v); });
      reResizeDebounced();
    });
    // fit mode
    $('#fitSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.fitMode = b.getAttribute('data-fit');
      $('#fitSeg').querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      syncBgRow(); reResizeDebounced();
    });
    // background
    $('#bgColor').addEventListener('input', function () { state.bgColor = this.value; if (!state.bgTransparent || flatFormat()) reResizeDebounced(); });
    $('#bgTransparent').addEventListener('change', function () { state.bgTransparent = this.checked; reResizeDebounced(); });
    // output
    $('#format').addEventListener('change', function () { state.outFormat = this.value; toggleQuality(); syncNote(); syncBgRow(); reResizeDebounced(); });
    var q = $('#quality');
    q.addEventListener('input', function () { state.quality = parseInt(q.value, 10); $('#qualityVal').textContent = q.value + '%'; reResizeDebounced(); });
  }
  function computeAspect() {
    var ref = items.find(function (i) { return i.srcW; });
    if (ref) state._aspect = ref.srcW / ref.srcH;
    else if (state.W && state.H) state._aspect = state.W / state.H;
  }
  function toggleQuality() {
    var f = state.outFormat, lossy = (f === 'jpg' || f === 'webp' || f === 'avif' || f === 'original');
    $('#qualityField').style.display = lossy ? '' : 'none';
  }
  function initActions() {
    $('#resizeAllBtn').addEventListener('click', resizeAll);
    $('#downloadAllBtn').addEventListener('click', downloadZip);
    $('#clearBtn').addEventListener('click', function () {
      items.forEach(function (it) { if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl); if (it.outUrl) URL.revokeObjectURL(it.outUrl); });
      items = []; renderAll(); updateStats(); updateButtons();
    });
    $('#queue').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]'); if (!btn) return;
      var row = e.target.closest('.fileitem'); if (!row) return;
      var it = findItem(row.id.replace('row-', '')); if (!it) return;
      var act = btn.getAttribute('data-act');
      if (act === 'download') downloadOne(it); else if (act === 'remove') removeItem(it);
    });
    var isb = $('#iconSetBtn'); if (isb) isb.addEventListener('click', exportIconSet);
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!AVIF_OK) { var o = $('#format').querySelector('option[value="avif"]'); if (o) o.remove(); }
    state.outFormat = $('#format').value; state.quality = parseInt($('#quality').value, 10) || 90;
    buildPresets(); buildPopular(); initDropzone(); initControls(); initActions();
    toggleQuality();
    var pre = (window.__RESIZE_PRESET || '').trim();
    if (pre && PRESET_BY_KEY[pre]) { selectPreset(pre, true); }
    else { setMode('dimensions'); }
    if (window.__RESIZE_FORMAT) { setFormat(String(window.__RESIZE_FORMAT)); syncNote(); syncBgRow(); }
    var isb = $('#iconSetBtn'); if (isb) isb.hidden = !window.__RESIZE_ICONSET;
    updateButtons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
