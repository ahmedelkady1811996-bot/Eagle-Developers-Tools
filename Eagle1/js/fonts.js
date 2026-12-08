/* ============================================================
   Books Maker — fonts.js
   Font library, text presets, custom font import
   ============================================================ */
(function (global) {
  'use strict';

  const ARABIC = [
    { family: 'Cairo', label: 'Cairo — القاهرة', script: 'ar', cat: 'sans', weights: [300, 400, 600, 700, 900] },
    { family: 'Tajawal', label: 'Tajawal — تجوال', script: 'ar', cat: 'sans', weights: [300, 400, 500, 700, 800] },
    { family: 'Almarai', label: 'Almarai — المراعي', script: 'ar', cat: 'sans', weights: [300, 400, 700, 800] },
    { family: 'Reem Kufi', label: 'Reem Kufi — ريم كوفي', script: 'ar', cat: 'display', weights: [400, 600, 700] },
    { family: 'Amiri', label: 'Amiri — أميري', script: 'ar', cat: 'serif', weights: [400, 700] },
    { family: 'Noto Naskh Arabic', label: 'Noto Naskh — نسخ', script: 'ar', cat: 'serif', weights: [400, 600, 700] }
  ];

  const LATIN = [
    { family: 'Inter', label: 'Inter', script: 'latin', cat: 'sans', weights: [300, 400, 500, 600, 700, 800] },
    { family: 'Poppins', label: 'Poppins', script: 'latin', cat: 'sans', weights: [300, 400, 600, 700, 800] },
    { family: 'Montserrat', label: 'Montserrat', script: 'latin', cat: 'sans', weights: [300, 400, 600, 700, 800] },
    { family: 'Playfair Display', label: 'Playfair Display', script: 'latin', cat: 'serif', weights: [400, 700] },
    { family: 'Lora', label: 'Lora', script: 'latin', cat: 'serif', weights: [400, 700] },
    { family: 'Merriweather', label: 'Merriweather', script: 'latin', cat: 'serif', weights: [400, 700] }
  ];

  const SYSTEM = [
    { family: 'system-ui', label: 'System UI', script: 'latin', cat: 'sans', weights: [400, 700] },
    { family: 'Georgia', label: 'Georgia', script: 'latin', cat: 'serif', weights: [400, 700] },
    { family: 'Courier New', label: 'Courier New', script: 'latin', cat: 'mono', weights: [400, 700] },
    { family: 'Arial', label: 'Arial', script: 'latin', cat: 'sans', weights: [400, 700] },
    { family: 'Times New Roman', label: 'Times New Roman', script: 'latin', cat: 'serif', weights: [400, 700] }
  ];

  const FONTS = { arabic: ARABIC, latin: LATIN, system: SYSTEM };

  const PRESETS = [
    { id: 'h1', name: 'عنوان رئيسي', nameEn: 'Heading 1', size: 34, weight: 800, lineHeight: 1.25, letterSpacing: -0.5, color: '#111318' },
    { id: 'h2', name: 'عنوان فرعي', nameEn: 'Heading 2', size: 24, weight: 700, lineHeight: 1.3, letterSpacing: -0.2, color: '#1b1f2a' },
    { id: 'h3', name: 'عنوان صغير', nameEn: 'Heading 3', size: 18, weight: 700, lineHeight: 1.35, letterSpacing: 0, color: '#2a3040' },
    { id: 'body', name: 'نص أساسي', nameEn: 'Body', size: 12, weight: 400, lineHeight: 1.75, letterSpacing: 0, color: '#333a48' },
    { id: 'lead', name: 'مقدمة', nameEn: 'Lead', size: 15, weight: 400, lineHeight: 1.7, letterSpacing: 0, color: '#4a5265' },
    { id: 'caption', name: 'تعليق', nameEn: 'Caption', size: 9, weight: 400, lineHeight: 1.5, letterSpacing: 0.2, color: '#7a8296' },
    { id: 'quote', name: 'اقتباس', nameEn: 'Quote', size: 16, weight: 400, lineHeight: 1.8, letterSpacing: 0, color: '#5b6478', italic: true },
    { id: 'label', name: 'تسمية', nameEn: 'Label', size: 8, weight: 800, lineHeight: 1.4, letterSpacing: 1.6, color: '#8b93a5' }
  ];

  const custom = [];

  const Fonts = {
    FONTS, PRESETS,
    all() {
      return [].concat(ARABIC, LATIN, SYSTEM, custom);
    },
    byFamily(fam) {
      return Fonts.all().find(f => f.family === fam) || null;
    },
    arabic() { return ARABIC.concat(custom.filter(f => f.script === 'ar')); },
    latin() { return LATIN.concat(custom.filter(f => f.script === 'latin')); },
    search(q) {
      const s = String(q || '').toLowerCase().trim();
      const list = Fonts.all();
      if (!s) return list;
      return list.filter(f => f.family.toLowerCase().includes(s) || f.label.toLowerCase().includes(s));
    },
    cssStack(family) {
      const f = Fonts.byFamily(family);
      const script = f ? f.script : (U.isRTL(family) ? 'ar' : 'latin');
      const fallback = script === 'ar'
        ? '"Cairo", "Tajawal", "Segoe UI", Tahoma, sans-serif'
        : '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
      return '"' + family + '", ' + fallback;
    },
    /* import a .ttf/.otf/.woff/.woff2 file into the document */
    async importFile(file) {
      if (!file) return null;
      const buf = await U.readFile(file, 'arrayBuffer');
      const name = (file.name || 'Custom').replace(/\.(ttf|otf|woff2?|TTF|OTF|WOFF2?)$/, '').replace(/[-_]+/g, ' ');
      const family = 'Custom ' + name;
      const fmt = /\.woff2$/i.test(file.name) ? 'woff2'
        : /\.woff$/i.test(file.name) ? 'woff'
        : /\.otf$/i.test(file.name) ? 'opentype' : 'truetype';
      const face = new FontFace(family, buf, { weight: '100 900' });
      await face.load();
      document.fonts.add(face);
      const entry = { family, label: name + ' (مخصص)', script: U.isRTL(name) ? 'ar' : 'latin', cat: 'custom', weights: [400, 700], custom: true };
      custom.push(entry);
      return entry;
    },
    /* import from a Google Fonts family name (needs network) */
    async importGoogle(family) {
      const fam = String(family || '').trim();
      if (!fam) return null;
      const url = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(fam).replace(/%20/g, '+') + ':wght@300;400;600;700;800&display=swap';
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = url;
      document.head.appendChild(link);
      try { await document.fonts.load('400 16px "' + fam + '"'); } catch (e) {}
      const entry = { family: fam, label: fam + ' (Google)', script: 'latin', cat: 'custom', weights: [300, 400, 600, 700, 800], custom: true };
      if (!custom.some(c => c.family === fam)) custom.push(entry);
      return entry;
    },
    customList() { return custom.slice(); },
    restore(list) {
      (list || []).forEach(f => { if (!custom.some(c => c.family === f.family)) custom.push(f); });
    }
  };

  global.Fonts = Fonts;
})(window);
