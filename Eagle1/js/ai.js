/* ============================================================
   Books Maker — ai.js
   AI assistant: local layout generator + optional external API
   ============================================================ */
(function (global) {
  'use strict';

  const AI = {
    endpoint: U.store.get('ai.endpoint', ''),
    apiKey: U.store.get('ai.key', ''),
    model: U.store.get('ai.model', ''),
    history: []
  };

  /* ---------- palette generation ---------- */
  function paletteFor(seed) {
    const h = Math.abs(hash(seed)) % 360;
    return {
      primary: U.hsl(h, 62, 52),
      secondary: U.hsl((h + 40) % 360, 58, 62),
      dark: U.hsl(h, 40, 14),
      light: U.hsl(h, 30, 96),
      accent: U.hsl((h + 180) % 360, 70, 58)
    };
  }
  function hash(s) {
    let h = 0;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return h;
  }

  /* ---------- intent detection ---------- */
  function detectIntent(text) {
    const s = String(text || '').toLowerCase();
    if (/لون|ألوان|palette|color/.test(s)) return 'palette';
    if (/كتاب|book/.test(s)) return 'book';
    if (/ورقة|worksheet|تمارين/.test(s)) return 'worksheet';
    if (/مجلة|magazine/.test(s)) return 'magazine';
    if (/تقرير|report/.test(s)) return 'report';
    if (/عرض|presentation|شريحة|slide/.test(s)) return 'slide';
    if (/غلاف|cover/.test(s)) return 'cover';
    if (/حسّن|تحسين|improve|suggest/.test(s)) return 'improve';
    return 'layout';
  }

  /* ---------- local generator: build a page from a prompt ---------- */
  function buildPage(prompt, kind) {
    const pal = paletteFor(prompt);
    const D = State.doc.page;
    const W = D.w, H = D.h;
    const mg = D.margin || 15;
    const els = [];
    const T = Templates.T, S = Templates.S;

    els.push(S({ x: 0, y: 0, w: W, h: H, fill: pal.light, name: t('el.bg') }));
    els.push(S({ x: 0, y: 0, w: W, h: 10, fill: pal.primary, name: t('el.bar') }));

    const title = (prompt || t('ai.newDesign')).slice(0, 60);
    els.push(T({
      x: mg, y: mg + 8, w: W - mg * 2, h: 26,
      text: title, font: 'Cairo', size: 26, weight: 800,
      color: pal.dark, align: 'right', lineHeight: 1.25, name: t('el.title')
    }));
    els.push(S({ x: mg, y: mg + 38, w: 46, h: 1, fill: pal.primary, name: t('el.line') }));
    els.push(T({
      x: mg, y: mg + 46, w: W - mg * 2, h: 90,
      text: t('ai.genContent'),
      font: 'Cairo', size: 11.5, weight: 400, color: '#333a48',
      align: 'right', lineHeight: 1.9, name: t('el.content')
    }));
    els.push(S({
      x: mg, y: H - mg - 60, w: W - mg * 2, h: 46,
      fill: pal.secondary, radius: 3, name: t('el.card')
    }));
    els.push(T({
      x: mg + 6, y: H - mg - 52, w: W - mg * 2 - 12, h: 30,
      text: t('ai.genNote'),
      font: 'Cairo', size: 10, weight: 600, color: '#ffffff',
      align: 'right', lineHeight: 1.6, name: t('el.note')
    }));
    return { els, pal };
  }

  AI.palette = paletteFor;
  AI.detectIntent = detectIntent;
  AI.buildPage = buildPage;
  global.AI = AI;
})(window);
