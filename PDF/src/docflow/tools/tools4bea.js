/* ============================================================
   DocFlow Tools — client-side document/image conversions.
   No uploads: everything runs in the browser via pdf-lib,
   pdf.js and JSZip (lazy-loaded from CDN on first use).
   ============================================================ */
(function () {
  "use strict";

  /* ---------- lazy library loader ---------- */
  // pdf.js legacy build — the modern build's renderer can hang in some
  // browser/origin combinations; the legacy build is broadly compatible.
  const PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js";
  const LIBS = {
    pdflib: { url: "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", ok: () => window.PDFLib },
    jszip:  { url: "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", ok: () => window.JSZip },
    pdfjs:  {
      url: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.min.js",
      ok: () => window.pdfjsLib,
      // A Worker can't be created from a cross-origin URL, so fetch the worker
      // script and run it from a same-origin blob URL (falls back to the CDN URL).
      after: async () => {
        const o = window.pdfjsLib.GlobalWorkerOptions;
        try {
          const blob = await fetch(PDFJS_WORKER).then((r) => r.blob());
          o.workerSrc = URL.createObjectURL(blob);
        } catch (e) { o.workerSrc = PDFJS_WORKER; }
      }
    }
  };
  const _loaded = {};
  function injectScript(url) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url; s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load a required library. Check your connection."));
      document.head.appendChild(s);
    });
  }
  function loadLib(name) {
    if (_loaded[name]) return _loaded[name];
    const lib = LIBS[name];
    _loaded[name] = (async () => {
      if (!lib.ok()) await injectScript(lib.url);
      if (lib.after) await lib.after();
    })().catch((e) => { _loaded[name] = null; throw e; });
    return _loaded[name];
  }

  /* ---------- helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const PAGE = { a4: [595.28, 841.89], letter: [612, 792] };
  let _id = 0;

  function fmtSize(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }
  function baseName(n) { return (n || "file").replace(/\.[^.]+$/, ""); }

  function toast(msg, isErr) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.className = "toast" + (isErr ? " err" : "");
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4200);
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
  }

  async function decodeImage(file) {
    if ("createImageBitmap" in window) {
      try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (e) {}
    }
    return await new Promise((res, rej) => {
      const u = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Could not read image: " + file.name)); };
      im.src = u;
    });
  }
  const imgW = (b) => b.width || b.naturalWidth;
  const imgH = (b) => b.height || b.naturalHeight;

  function drawToCanvas(bmp, w, h) {
    const c = document.createElement("canvas");
    c.width = w || imgW(bmp); c.height = h || imgH(bmp);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    return c;
  }
  function canvasBlob(c, type, q) { return new Promise((r) => c.toBlob(r, type, q)); }
  async function blobBytes(b) { return new Uint8Array(await b.arrayBuffer()); }

  function parseRanges(str, total) {
    const out = new Set();
    (str || "").split(",").forEach((part) => {
      part = part.trim(); if (!part) return;
      const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) { let a = +m[1], b = +m[2]; if (a > b) [a, b] = [b, a]; for (let i = a; i <= b; i++) if (i >= 1 && i <= total) out.add(i); }
      else if (/^\d+$/.test(part)) { const n = +part; if (n >= 1 && n <= total) out.add(n); }
    });
    return [...out].sort((a, b) => a - b);
  }

  /* ---------- tool definitions ---------- */
  const TOOLS = {
    "images-to-pdf": {
      icon: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"/><path d=\"M21 15l-5-5L5 21\"/></svg>", title: "Images to PDF", desc: "JPG, PNG, WebP → one PDF",
      accept: "image/*", multiple: true, ordered: true,
      empty: "Add JPG, PNG or WebP images",
      options: [
        { id: "pageSize", label: "Page size", type: "select", def: "fit",
          choices: [["fit", "Fit to image"], ["a4", "A4"], ["letter", "US Letter"]] },
        { id: "orientation", label: "Orientation", type: "select", def: "auto",
          choices: [["auto", "Auto"], ["portrait", "Portrait"], ["landscape", "Landscape"]] },
        { id: "margin", label: "Margin", type: "select", def: "0",
          choices: [["0", "None"], ["24", "Small"], ["48", "Large"]] }
      ],
      run: async (files, opts, prog) => {
        await loadLib("pdflib");
        const { PDFDocument } = window.PDFLib;
        const doc = await PDFDocument.create();
        const margin = +opts.margin;
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          let emb;
          try {
            if (f.type === "image/png") emb = await doc.embedPng(await blobBytes(f));
            else if (f.type === "image/jpeg") emb = await doc.embedJpg(await blobBytes(f));
            else throw 0;
          } catch (e) {
            const bmp = await decodeImage(f);
            const jpg = await canvasBlob(drawToCanvas(bmp), "image/jpeg", 0.92);
            emb = await doc.embedJpg(await blobBytes(jpg));
          }
          let pw, ph;
          if (opts.pageSize === "fit") {
            pw = emb.width + margin * 2; ph = emb.height + margin * 2;
            if (opts.orientation === "landscape" && pw < ph) [pw, ph] = [ph, pw];
            if (opts.orientation === "portrait" && pw > ph) [pw, ph] = [ph, pw];
          } else {
            let [a, b] = PAGE[opts.pageSize];
            const land = opts.orientation === "landscape" || (opts.orientation === "auto" && emb.width > emb.height);
            [pw, ph] = land ? [b, a] : [a, b];
          }
          const page = doc.addPage([pw, ph]);
          const availW = pw - margin * 2, availH = ph - margin * 2;
          const scale = Math.min(availW / emb.width, availH / emb.height);
          const w = emb.width * scale, h = emb.height * scale;
          page.drawImage(emb, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
          prog((i + 1) / files.length);
        }
        const bytes = await doc.save();
        return { outputs: [{ name: "images.pdf", blob: new Blob([bytes], { type: "application/pdf" }) }] };
      }
    },

    "pdf-to-images": {
      icon: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6M8 18l3-4 2 2 3-4\"/></svg>", title: "PDF to Images", desc: "Each page → JPG or PNG",
      accept: "application/pdf", multiple: false,
      empty: "Add a PDF file",
      options: [
        { id: "format", label: "Image format", type: "select", def: "jpg",
          choices: [["jpg", "JPG"], ["png", "PNG"]] },
        { id: "res", label: "Resolution", type: "select", def: "2",
          choices: [["1.5", "Standard"], ["2", "High (screen)"], ["3", "Very high (print)"]] }
      ],
      run: async (files, opts, prog) => {
        await loadLib("pdfjs");
        const data = await blobBytes(files[0]);
        const CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/";
        const pdf = await window.pdfjsLib.getDocument({
          data,
          cMapUrl: CDN + "cmaps/", cMapPacked: true,
          standardFontDataUrl: CDN + "standard_fonts/"
        }).promise;
        const scale = +opts.res, isPng = opts.format === "png";
        const base = baseName(files[0].name), outputs = [];
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const vp = page.getViewport({ scale });
          const c = document.createElement("canvas");
          c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const blob = await canvasBlob(c, isPng ? "image/png" : "image/jpeg", 0.92);
          const num = String(p).padStart(String(pdf.numPages).length, "0");
          outputs.push({ name: `${base}-page-${num}.${isPng ? "png" : "jpg"}`, blob });
          prog(p / pdf.numPages);
        }
        return { outputs, zipName: base + "-images.zip" };
      }
    },

    "merge-pdf": {
      icon: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5\"/><path d=\"M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19\"/></svg>", title: "Merge PDF", desc: "Combine PDFs into one", labelSelect: "Select PDF files",
      accept: "application/pdf", multiple: true, ordered: true,
      empty: "Add two or more PDF files",
      options: [],
      run: async (files, opts, prog) => {
        if (files.length < 2) throw new Error("Add at least two PDFs to merge.");
        await loadLib("pdflib");
        const { PDFDocument } = window.PDFLib;
        const out = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const src = await PDFDocument.load(await blobBytes(files[i]), { ignoreEncryption: true });
          const pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach((pg) => out.addPage(pg));
          prog((i + 1) / files.length);
        }
        const bytes = await out.save();
        return { outputs: [{ name: "merged.pdf", blob: new Blob([bytes], { type: "application/pdf" }) }] };
      }
    },

    "split-pdf": {
      icon: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12\"/></svg>", title: "Split PDF", desc: "Extract pages or split each", labelSelect: "Select a PDF file",
      accept: "application/pdf", multiple: false,
      empty: "Add a PDF file",
      options: [
        { id: "mode", label: "Mode", type: "select", def: "extract",
          choices: [["extract", "Extract page range"], ["each", "Split every page"]] },
        { id: "ranges", label: "Pages (e.g. 1-3, 5)", type: "text", def: "", placeholder: "1-3, 5, 8" }
      ],
      run: async (files, opts, prog) => {
        await loadLib("pdflib");
        const { PDFDocument } = window.PDFLib;
        const src = await PDFDocument.load(await blobBytes(files[0]), { ignoreEncryption: true });
        const total = src.getPageCount();
        const base = baseName(files[0].name);
        if (opts.mode === "each") {
          const outputs = [];
          for (let i = 0; i < total; i++) {
            const out = await PDFDocument.create();
            const [pg] = await out.copyPages(src, [i]);
            out.addPage(pg);
            const bytes = await out.save();
            const num = String(i + 1).padStart(String(total).length, "0");
            outputs.push({ name: `${base}-page-${num}.pdf`, blob: new Blob([bytes], { type: "application/pdf" }) });
            prog((i + 1) / total);
          }
          return { outputs, zipName: base + "-pages.zip" };
        }
        const nums = parseRanges(opts.ranges, total);
        if (!nums.length) throw new Error(`Enter pages to extract (1–${total}), e.g. "1-3, 5".`);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, nums.map((n) => n - 1));
        pages.forEach((pg) => out.addPage(pg));
        prog(1);
        const bytes = await out.save();
        return { outputs: [{ name: `${base}-extracted.pdf`, blob: new Blob([bytes], { type: "application/pdf" }) }] };
      }
    },

    "compress-image": {
      icon: "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7\"/></svg>", title: "Compress Image", desc: "Shrink JPG / PNG / WebP",
      accept: "image/*", multiple: true,
      empty: "Add images to compress",
      options: [
        { id: "quality", label: "Quality", type: "range", def: "70", min: 30, max: 95, step: 5, suffix: "%" },
        { id: "maxw", label: "Max width", type: "select", def: "0",
          choices: [["0", "Keep original"], ["2560", "2560 px"], ["1920", "1920 px"], ["1280", "1280 px"]] }
      ],
      run: async (files, opts, prog) => {
        const q = (+opts.quality) / 100, maxw = +opts.maxw;
        const outputs = []; let before = 0, after = 0;
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const bmp = await decodeImage(f);
          let w = imgW(bmp), h = imgH(bmp);
          if (maxw && w > maxw) { h = Math.round(h * (maxw / w)); w = maxw; }
          const blob = await canvasBlob(drawToCanvas(bmp, w, h), "image/jpeg", q);
          before += f.size; after += blob.size;
          outputs.push({ name: baseName(f.name) + "-min.jpg", blob });
          prog((i + 1) / files.length);
        }
        const saved = before > 0 ? Math.max(0, Math.round((1 - after / before) * 100)) : 0;
        return { outputs, zipName: "compressed-images.zip",
          summary: `${fmtSize(before)} → ${fmtSize(after)} · saved ~${saved}%` };
      }
    }
  };

  const ORDER = ["images-to-pdf", "pdf-to-images", "merge-pdf", "split-pdf", "compress-image"];

  /* ---------- app state ---------- */
  const state = { tool: null, files: [] };
  let busy = false;

  /* ---------- rendering ---------- */
  function renderToolGrid() {
    const grid = $("#toolGrid");
    grid.innerHTML = "";
    ORDER.forEach((key) => {
      const t = TOOLS[key];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tool-card" + (state.tool === key ? " is-active" : "");
      b.setAttribute("aria-pressed", state.tool === key);
      b.innerHTML = `<span class="ti" aria-hidden="true">${t.icon}</span>
        <h3>${t.title}</h3><p>${t.desc}</p>`;
      b.addEventListener("click", () => selectTool(key, true));
      grid.appendChild(b);
    });
  }

  function selectTool(key, scroll) {
    state.tool = key; state.files = [];
    renderToolGrid();
    renderWorkspace();
    $("#fileInput").value = "";
    // scroll only on a click: scrolling on page load hid the heading under the header
    if (scroll) $("#workspace").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderWorkspace() {
    const t = TOOLS[state.tool];
    const ws = $("#workspace");
    const selLabel = t.labelSelect || (t.accept === "application/pdf" ? "Select PDF" + (t.multiple ? "s" : " file") : "Select images");
    ws.innerHTML = `
      <div class="ws-head">
        <span class="ti" aria-hidden="true">${t.icon}</span>
        <div><h2>${t.title}</h2><p>${t.desc} · runs entirely in your browser</p></div>
      </div>
      <div class="dropzone" id="dropzone">
        <div class="dz-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <h3>Drag &amp; drop ${t.accept === "application/pdf" ? "PDF" + (t.multiple ? "s" : "") : "images"} here</h3>
        <p class="hint">${t.empty} — your files never leave this device.</p>
        <button type="button" class="btn btn-primary" id="pickBtn">${selLabel}</button>
      </div>
      <ul class="filelist" id="filelist"></ul>
      ${t.options.length ? `<div class="options" id="options"></div>` : ""}
      <div class="actionbar">
        <button type="button" class="btn btn-primary" id="runBtn" disabled>${t.title}</button>
        <button type="button" class="btn btn-ghost" id="clearBtn" disabled>Clear</button>
        <span class="spacer"></span>
      </div>
      <div class="progress" id="progress"><div class="track"><div class="fill" id="progFill"></div></div><div class="lbl" id="progLbl"></div></div>
      <div class="result" id="result"></div>`;

    const fi = $("#fileInput");
    fi.accept = t.accept; fi.multiple = !!t.multiple;
    $("#pickBtn").addEventListener("click", () => fi.click());

    const dz = $("#dropzone");
    ["dragenter", "dragover"].forEach((e) => dz.addEventListener(e, (ev) => { ev.preventDefault(); dz.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((e) => dz.addEventListener(e, (ev) => { ev.preventDefault(); dz.classList.remove("is-over"); }));
    dz.addEventListener("drop", (ev) => addFiles(ev.dataTransfer.files));

    if (t.options.length) renderOptions(t);
    $("#runBtn").addEventListener("click", run);
    $("#clearBtn").addEventListener("click", () => { state.files = []; $("#fileInput").value = ""; renderFiles(); });
    renderFiles();
  }

  function renderOptions(t) {
    const box = $("#options"); box.innerHTML = "";
    t.options.forEach((o) => {
      const wrap = document.createElement("div"); wrap.className = "opt";
      if (o.type === "select") {
        wrap.innerHTML = `<label for="opt-${o.id}">${o.label}</label>
          <select id="opt-${o.id}">${o.choices.map((c) => `<option value="${c[0]}"${c[0] === o.def ? " selected" : ""}>${c[1]}</option>`).join("")}</select>`;
      } else if (o.type === "text") {
        wrap.innerHTML = `<label for="opt-${o.id}">${o.label}</label>
          <input type="text" id="opt-${o.id}" placeholder="${o.placeholder || ""}" value="${o.def || ""}">`;
      } else if (o.type === "range") {
        wrap.innerHTML = `<label for="opt-${o.id}">${o.label}</label>
          <div class="range-wrap"><input type="range" id="opt-${o.id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.def}">
          <span class="rangeval" id="rv-${o.id}">${o.def}${o.suffix || ""}</span></div>`;
      }
      box.appendChild(wrap);
      if (o.type === "range") {
        const inp = $("#opt-" + o.id), rv = $("#rv-" + o.id);
        inp.addEventListener("input", () => { rv.textContent = inp.value + (o.suffix || ""); });
      }
    });
  }

  function getOpts(t) {
    const o = {};
    t.options.forEach((opt) => { const el = $("#opt-" + opt.id); o[opt.id] = el ? el.value : opt.def; });
    return o;
  }

  function addFiles(fileList) {
    const t = TOOLS[state.tool];
    const isPdf = t.accept === "application/pdf";
    let added = 0, rejected = 0;
    Array.from(fileList).forEach((f) => {
      const okType = isPdf ? (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) : (f.type.startsWith("image/"));
      if (!okType) { rejected++; return; }
      f._uid = ++_id; // tag for keyed ops
      if (!t.multiple) state.files = [f]; else state.files.push(f);
      added++;
    });
    if (rejected) toast(`${rejected} file(s) skipped — wrong type for this tool.`, true);
    if (added) renderFiles();
  }

  function renderFiles() {
    const t = TOOLS[state.tool];
    const list = $("#filelist"); if (!list) return;
    list.innerHTML = "";
    state.files.forEach((f, idx) => {
      const li = document.createElement("li"); li.className = "fileitem";
      const isImg = f.type.startsWith("image/");
      let thumb;
      if (isImg) { thumb = document.createElement("img"); thumb.className = "thumb"; thumb.alt = ""; thumb.src = URL.createObjectURL(f); thumb.onload = () => URL.revokeObjectURL(thumb.src); }
      else { thumb = document.createElement("span"); thumb.className = "ph"; thumb.textContent = "PDF"; }
      const meta = document.createElement("div"); meta.className = "meta";
      meta.innerHTML = `<div class="nm"></div><div class="sz">${fmtSize(f.size)}</div>`;
      meta.querySelector(".nm").textContent = f.name;
      const ops = document.createElement("div"); ops.className = "ops";
      if (t.ordered && state.files.length > 1) {
        const up = mkIconBtn("↑", "Move up", idx === 0, () => { swap(idx, idx - 1); });
        const dn = mkIconBtn("↓", "Move down", idx === state.files.length - 1, () => { swap(idx, idx + 1); });
        ops.appendChild(up); ops.appendChild(dn);
      }
      const rm = mkIconBtn("×", "Remove", false, () => { state.files.splice(idx, 1); renderFiles(); });
      rm.classList.add("danger");
      ops.appendChild(rm);
      li.appendChild(thumb); li.appendChild(meta); li.appendChild(ops);
      list.appendChild(li);
    });
    const has = state.files.length > 0;
    $("#runBtn").disabled = !has || busy;
    $("#clearBtn").disabled = !has || busy;
    $("#result").classList.remove("show");
  }

  function mkIconBtn(label, title, disabled, onClick) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "iconbtn"; b.textContent = label;
    b.title = title; b.setAttribute("aria-label", title); b.disabled = disabled;
    b.addEventListener("click", onClick);
    return b;
  }
  function swap(a, b) { const f = state.files; [f[a], f[b]] = [f[b], f[a]]; renderFiles(); }

  function setProgress(p, label) {
    const box = $("#progress");
    box.classList.add("show");
    $("#progFill").style.width = Math.round(p * 100) + "%";
    $("#progLbl").textContent = label || (Math.round(p * 100) + "%");
  }

  async function run() {
    if (busy || !state.files.length) return;
    const t = TOOLS[state.tool];
    busy = true;
    $("#runBtn").disabled = true; $("#clearBtn").disabled = true;
    $("#result").classList.remove("show");
    setProgress(0.02, "Working…");
    try {
      const opts = getOpts(t);
      const res = await t.run(state.files.slice(), opts, (p) => setProgress(p, "Processing… " + Math.round(p * 100) + "%"));
      setProgress(1, "Done");
      await showResult(res);
    } catch (err) {
      console.error(err);
      toast(err && err.message ? err.message : "Something went wrong. Try different files.", true);
      $("#progress").classList.remove("show");
    } finally {
      busy = false;
      $("#runBtn").disabled = !state.files.length; $("#clearBtn").disabled = !state.files.length;
    }
  }

  async function showResult(res) {
    const box = $("#result");
    const outs = res.outputs || [];
    const multi = outs.length > 1;
    const totalSize = outs.reduce((a, o) => a + o.blob.size, 0);
    box.innerHTML = `<div class="ok" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></div>
      <h3>Ready!</h3>
      <p>${multi ? outs.length + " files" : outs[0].name} · ${fmtSize(totalSize)}${res.summary ? " · " + res.summary : ""}</p>
      <div class="downloads" id="downloads"></div>`;
    const dl = $("#downloads");
    if (multi) {
      const zipBtn = document.createElement("button");
      zipBtn.type = "button"; zipBtn.className = "btn btn-primary"; zipBtn.textContent = "Download all (.zip)";
      zipBtn.addEventListener("click", async () => {
        zipBtn.disabled = true; zipBtn.textContent = "Zipping…";
        try {
          await loadLib("jszip");
          const zip = new window.JSZip();
          outs.forEach((o) => zip.file(o.name, o.blob));
          const blob = await zip.generateAsync({ type: "blob" });
          download(blob, res.zipName || "files.zip");
        } catch (e) { toast(e.message || "ZIP failed", true); }
        finally { zipBtn.disabled = false; zipBtn.textContent = "Download all (.zip)"; }
      });
      dl.appendChild(zipBtn);
      if (outs.length <= 20) {
        const det = document.createElement("details");
        det.style.cssText = "margin-top:.7rem;font-size:.85rem";
        det.innerHTML = "<summary style='cursor:pointer;color:var(--text-soft)'>or download individually</summary>";
        const wrap = document.createElement("div"); wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin-top:.6rem";
        outs.forEach((o) => {
          const a = document.createElement("button"); a.type = "button"; a.className = "btn btn-ghost"; a.style.cssText = "padding:.4rem .9rem;font-size:.82rem";
          a.textContent = o.name; a.addEventListener("click", () => download(o.blob, o.name));
          wrap.appendChild(a);
        });
        det.appendChild(wrap); dl.appendChild(det);
      }
    } else {
      const a = document.createElement("button");
      a.type = "button"; a.className = "btn btn-primary"; a.textContent = "Download " + outs[0].name;
      a.addEventListener("click", () => download(outs[0].blob, outs[0].name));
      dl.appendChild(a);
    }
    box.classList.add("show");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- init ---------- */
  function init() {
    const fi = document.createElement("input");
    fi.type = "file"; fi.id = "fileInput"; fi.style.display = "none";
    fi.addEventListener("change", (e) => { addFiles(e.target.files); });
    document.body.appendChild(fi);
    renderToolGrid();
    // pick tool from #hash if valid, else default
    const h = (location.hash || "").replace("#", "");
    selectTool(TOOLS[h] ? h : ORDER[0], false);
    window.addEventListener("hashchange", () => { const k = (location.hash || "").replace("#", ""); if (TOOLS[k]) selectTool(k, true); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
