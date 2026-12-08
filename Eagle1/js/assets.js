/* ============================================================
   Books Maker — assets.js
   Shapes, icons, patterns, backgrounds, frames, stickers
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- shape path generators (viewBox 0 0 100 100) ---------- */
  const SHAPES = {
    rect: { label: 'مستطيل', labelEn: 'Rectangle', path: 'M0 0H100V100H0Z' },
    roundRect: { label: 'مستطيل مستدير', labelEn: 'Rounded rect', path: 'M14 0H86A14 14 0 0 1 100 14V86A14 14 0 0 1 86 100H14A14 14 0 0 1 0 86V14A14 14 0 0 1 14 0Z' },
    ellipse: { label: 'دائرة', labelEn: 'Circle', path: 'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z' },
    triangle: { label: 'مثلث', labelEn: 'Triangle', path: 'M50 2L98 96H2Z' },
    diamond: { label: 'معين', labelEn: 'Diamond', path: 'M50 0L100 50L50 100L0 50Z' },
    pentagon: { label: 'خماسي', labelEn: 'Pentagon', path: 'M50 1L98 36L80 94H20L2 36Z' },
    hexagon: { label: 'سداسي', labelEn: 'Hexagon', path: 'M25 2H75L100 50L75 98H25L0 50Z' },
    octagon: { label: 'ثماني', labelEn: 'Octagon', path: 'M30 2H70L98 30V70L70 98H30L2 70V30Z' },
    star: { label: 'نجمة', labelEn: 'Star', path: 'M50 1L61 36H98L68 58L79 94L50 72L21 94L32 58L2 36H39Z' },
    star6: { label: 'نجمة سداسية', labelEn: '6-point star', path: 'M50 0L62 25L90 25L76 50L90 75L62 75L50 100L38 75L10 75L24 50L10 25L38 25Z' },
    heart: { label: 'قلب', labelEn: 'Heart', path: 'M50 92C20 70 2 52 2 33A24 24 0 0 1 50 22A24 24 0 0 1 98 33C98 52 80 70 50 92Z' },
    arrow: { label: 'سهم', labelEn: 'Arrow', path: 'M0 34H58V8L100 50L58 92V66H0Z' },
    chevron: { label: 'شيفرون', labelEn: 'Chevron', path: 'M0 0H70L100 50L70 100H0L30 50Z' },
    cross: { label: 'صليب', labelEn: 'Cross', path: 'M34 0H66V34H100V66H66V100H34V66H0V34H34Z' },
    burst: { label: 'انفجار', labelEn: 'Burst', path: 'M50 0L58 18L76 8L74 28L94 26L84 44L100 50L84 56L94 74L74 72L76 92L58 82L50 100L42 82L24 92L26 72L6 74L16 56L0 50L16 44L6 26L26 28L24 8L42 18Z' },
    blob: { label: 'شكل حر', labelEn: 'Blob', path: 'M50 2C74 2 96 18 96 44C96 70 78 98 50 98C22 98 4 74 4 48C4 22 26 2 50 2Z' },
    wave: { label: 'موجة', labelEn: 'Wave', path: 'M0 60C18 30 34 30 50 60C66 90 82 90 100 60V100H0Z' },
    arch: { label: 'قوس', labelEn: 'Arch', path: 'M0 100V50A50 50 0 0 1 100 50V100Z' },
    frame: { label: 'إطار', labelEn: 'Frame', path: 'M0 0H100V100H0ZM8 8V92H92V8Z' },
    line: { label: 'خط', labelEn: 'Line', path: 'M0 48H100V52H0Z' },
    quote: { label: 'اقتباس', labelEn: 'Quote', path: 'M0 20H34V54C34 74 22 86 4 90L0 80C12 76 18 68 18 54H0ZM56 20H90V54C90 74 78 86 60 90L56 80C68 76 74 68 74 54H56Z' }
  };

  /* ---------- icon set (stroke paths, 24x24) ---------- */
  const ICONS = {
    star: '<path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8Z"/>',
    heart: '<path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    arrowR: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    arrowL: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    arrowU: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    arrowD: '<path d="M12 4v15M6 13l6 6 6-6"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>',
    chevL: '<path d="M15 5l-7 7 7 7"/>',
    chevD: '<path d="M5 9l7 7 7-7"/>',
    chevU: '<path d="M5 15l7-7 7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 5.2a3.4 3.4 0 0 1 0 6.6M18 21a7 7 0 0 0-2-4.9"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4Z"/><path d="M20 4h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3Z"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16Z"/><path d="M14 5l3 3"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3Z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    pie: '<path d="M12 3a9 9 0 1 0 9 9h-9Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12"/><path d="M12 9S9 3 6.5 5.5 9 9 12 9s5.5.5 5.5-3.5S12 9 12 9Z"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.6"/><path d="M8 7l1.5-3h5L16 7"/>',
    music: '<circle cx="7" cy="18" r="3"/><circle cx="18" cy="15" r="3"/><path d="M10 18V6l11-3v12"/>',
    play: '<path d="M7 4l13 8-13 8Z"/>',
    pause: '<path d="M8 4v16M16 4v16"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M6 10v11h12V10"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7-2.6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
    grid: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5Z"/><path d="M3 13l9 5 9-5"/>',
    type: '<path d="M5 6h14M12 6v13M9 19h6"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/>',
    triangle: '<path d="M12 4l8 15H4Z"/>',
    line: '<path d="M4 20L20 4"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9Z"/>'
  };

  /* ---------- patterns (CSS backgrounds) ---------- */
  const PATTERNS = [
    { id: 'dots', label: 'نقاط', labelEn: 'Dots', css: 'radial-gradient(circle, rgba(0,0,0,.16) 1.2px, transparent 1.3px) 0 0/14px 14px' },
    { id: 'grid', label: 'شبكة', labelEn: 'Grid', css: 'linear-gradient(rgba(0,0,0,.1) 1px, transparent 1px) 0 0/18px 18px, linear-gradient(90deg, rgba(0,0,0,.1) 1px, transparent 1px) 0 0/18px 18px' },
    { id: 'diag', label: 'خطوط مائلة', labelEn: 'Diagonal lines', css: 'repeating-linear-gradient(45deg, rgba(0,0,0,.09) 0 2px, transparent 2px 12px)' },
    { id: 'lines', label: 'خطوط أفقية', labelEn: 'Horizontal lines', css: 'repeating-linear-gradient(0deg, rgba(0,0,0,.09) 0 1px, transparent 1px 10px)' },
    { id: 'cross', label: 'تقاطع', labelEn: 'Crosshatch', css: 'repeating-linear-gradient(45deg, rgba(0,0,0,.07) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgba(0,0,0,.07) 0 1px, transparent 1px 14px)' },
    { id: 'waves', label: 'موجات', labelEn: 'Waves', css: 'repeating-radial-gradient(circle at 50% 0, rgba(0,0,0,.08) 0 2px, transparent 2px 16px)' },
    { id: 'checks', label: 'مربعات', labelEn: 'Checks', css: 'repeating-conic-gradient(rgba(0,0,0,.08) 0 25%, transparent 0 50%) 0 0/22px 22px' },
    { id: 'zig', label: 'زجزاج', labelEn: 'Zigzag', css: 'repeating-linear-gradient(135deg, rgba(0,0,0,.08) 0 6px, transparent 6px 12px)' }
  ];

  /* ---------- gradient backgrounds ---------- */
  const GRADIENTS = [
    { id: 'g1', label: 'بنفسجي', labelEn: 'Purple', css: 'linear-gradient(135deg,#6c5ce7,#a29bfe)' },
    { id: 'g2', label: 'غروب', labelEn: 'Sunset', css: 'linear-gradient(135deg,#ff7e5f,#feb47b)' },
    { id: 'g3', label: 'محيط', labelEn: 'Ocean', css: 'linear-gradient(135deg,#2b5876,#4e4376)' },
    { id: 'g4', label: 'غابة', labelEn: 'Forest', css: 'linear-gradient(135deg,#134e5e,#71b280)' },
    { id: 'g5', label: 'ذهبي', labelEn: 'Gold', css: 'linear-gradient(135deg,#c79a3a,#f6e27a)' },
    { id: 'g6', label: 'وردي', labelEn: 'Pink', css: 'linear-gradient(135deg,#ee9ca7,#ffdde1)' },
    { id: 'g7', label: 'سماء', labelEn: 'Sky', css: 'linear-gradient(135deg,#2193b0,#6dd5ed)' },
    { id: 'g8', label: 'ليل', labelEn: 'Night', css: 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)' },
    { id: 'g9', label: 'نعناع', labelEn: 'Mint', css: 'linear-gradient(135deg,#00b09b,#96c93d)' },
    { id: 'g10', label: 'أرجواني', labelEn: 'Violet', css: 'linear-gradient(135deg,#8e2de2,#4a00e0)' },
    { id: 'g11', label: 'ورق', labelEn: 'Paper', css: 'linear-gradient(160deg,#fdfbfb,#ebedee)' },
    { id: 'g12', label: 'رملي', labelEn: 'Sand', css: 'linear-gradient(160deg,#f6d365,#fda085)' }
  ];

  /* ---------- solid palettes ---------- */
  const PALETTES = [
    { id: 'basic',  label: 'أساسي',  labelEn: 'Basic',  colors: ['#111318', '#2a3040', '#4a5265', '#7a8296', '#c9cedb', '#ffffff'] },
    { id: 'violet', label: 'بنفسجي', labelEn: 'Violet', colors: ['#2d1b69', '#4c2fa8', '#6c5ce7', '#a29bfe', '#d6d2ff', '#f4f2ff'] },
    { id: 'sunset', label: 'غروب',   labelEn: 'Sunset', colors: ['#5c1a1a', '#a83232', '#ff7e5f', '#feb47b', '#ffe0c2', '#fff6ee'] },
    { id: 'ocean',  label: 'محيط',   labelEn: 'Ocean',  colors: ['#0b1e2d', '#2b5876', '#4e4376', '#7b8fd4', '#c3d0f0', '#eef3ff'] },
    { id: 'forest', label: 'غابة',   labelEn: 'Forest', colors: ['#0d2b26', '#134e5e', '#3f8f6b', '#71b280', '#c8e6c9', '#f1f8f2'] },
    { id: 'gold',   label: 'ذهبي',   labelEn: 'Gold',   colors: ['#3d2c0a', '#8a6a1f', '#c79a3a', '#f6e27a', '#fdf3c4', '#fffdf2'] },
    { id: 'rose',   label: 'وردي',   labelEn: 'Rose',   colors: ['#5c1f2b', '#b34a63', '#ee9ca7', '#ffdde1', '#fff0f3', '#fffafb'] },
    { id: 'gray',   label: 'رمادي',  labelEn: 'Gray',   colors: ['#1a1a1a', '#3d3d3d', '#6b6b6b', '#a3a3a3', '#d4d4d4', '#f5f5f5'] }
  ];

  /* ---------- frames (decorative borders) ---------- */
  const FRAMES = [
    { id: 'f1', label: 'إطار مزدوج', labelEn: 'Double frame', svg: '<rect x="2" y="2" width="96" height="96" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7" y="7" width="86" height="86" fill="none" stroke="currentColor" stroke-width="1"/>' },
    { id: 'f2', label: 'زوايا', labelEn: 'Corners', svg: '<path d="M2 20V2h18M80 2h18v18M98 80v18H80M20 98H2V80" fill="none" stroke="currentColor" stroke-width="3"/>' },
    { id: 'f3', label: 'منقط', labelEn: 'Dotted', svg: '<rect x="3" y="3" width="94" height="94" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>' },
    { id: 'f4', label: 'قوس علوي', labelEn: 'Top arch', svg: '<path d="M2 98V40A48 48 0 0 1 98 40v58" fill="none" stroke="currentColor" stroke-width="2.5"/>' },
    { id: 'f5', label: 'موجة', labelEn: 'Wave', svg: '<path d="M2 12c12-8 24 8 36 0s24-8 36 0 12 8 24 0M2 88c12-8 24 8 36 0s24-8 36 0 12 8 24 0" fill="none" stroke="currentColor" stroke-width="2.5"/>' },
    { id: 'f6', label: 'شريط', labelEn: 'Band', svg: '<rect x="2" y="2" width="96" height="96" fill="none" stroke="currentColor" stroke-width="1"/><rect x="2" y="2" width="96" height="10" fill="currentColor"/><rect x="2" y="88" width="96" height="10" fill="currentColor"/>' }
  ];

  /* ---------- stickers (decorative glyphs, grouped by category) ---------- */
  const STICKER_CATS = [
    { id: 'shapes', label: 'أشكال', labelEn: 'Shapes',
      items: ['✦', '✧', '❖', '❋', '✺', '✹', '★', '☆', '◆', '◇', '●', '○', '▲', '▼', '◀', '▶', '■', '□', '◈', '◉', '⬟', '⬢', '✱', '✲'] },
    { id: 'marks', label: 'علامات', labelEn: 'Marks',
      items: ['❝', '❞', '§', '¶', '†', '‡', '•', '‣', '⁂', '※', '⌘', '☙', '❦', '❧', '✓', '✔', '✗', '✘', '‼', '⁇', '⁈', '⁉', '№', '℗'] },
    { id: 'arrows', label: 'أسهم', labelEn: 'Arrows',
      items: ['→', '←', '↑', '↓', '↔', '↕', '➜', '➤', '➔', '⇢', '⇠', '⇡', '⇣', '⇒', '⇐', '⇔', '➨', '➩', '➪', '➫', '➬', '➭', '➮', '➯'] },
    { id: 'faces', label: 'وجوه', labelEn: 'Faces',
      items: ['☺', '☻', '☹', '😀', '😃', '😄', '😁', '😆', '😊', '🙂', '😉', '😍', '😎', '🤩', '😴', '😢', '😡', '🤔', '🤗', '😇', '🥳', '😋', '😜', '🤓'] },
    { id: 'nature', label: 'طبيعة', labelEn: 'Nature',
      items: ['✿', '❀', '❁', '❃', '☘', '🍀', '🌿', '🌱', '🌵', '🌴', '🌳', '🌲', '🌸', '🌺', '🌻', '🌼', '🌷', '🍁', '🍂', '🍃', '🌾', '🌊', '🔥', '❄'] },
    { id: 'objects', label: 'أشياء', labelEn: 'Objects',
      items: ['✎', '✏', '✐', '✑', '✒', '🖊', '🖌', '🖍', '📌', '📍', '📎', '✂', '📏', '📐', '🔖', '📖', '📚', '📝', '💡', '🔔', '🎯', '🏆', '🎁', '⭐'] },
    { id: 'school', label: 'مدرسة', labelEn: 'School',
      items: ['📓', '📔', '📕', '📗', '📘', '📙', '📒', '🔬', '🔭', '🧪', '🧫', '🧬', '🎓', '🏫', '📊', '📈', '📉', '🗒', '🗓', '📋', '📄', '📃', '🖇', '🗂'] },
    { id: 'badges', label: 'شارات', labelEn: 'Badges',
      items: ['🏅', '🎖', '🥇', '🥈', '🥉', '🎗', '🎫', '🎟', '💯', '✅', '☑', '🔰', '⚜', '👑', '💎', '🔱', '⚡', '✨', '💫', '🌟', '🌠', '🎉', '🎊', '🪄'] }
  ];
  const STICKERS = STICKER_CATS.reduce((a, c) => a.concat(c.items), []);

  /* ---------- image masks (clip-path / border-radius) ---------- */
  const IMAGE_MASKS = [
    { id: 'none', label: 'بدون', labelEn: 'None', clip: '', radius: '' },
    { id: 'circle', label: 'دائرة', labelEn: 'Circle', clip: 'circle(50% at 50% 50%)' },
    { id: 'ellipse', label: 'بيضاوي', labelEn: 'Ellipse', clip: 'ellipse(50% 50% at 50% 50%)' },
    { id: 'arch', label: 'قوس', labelEn: 'Arch', radius: '50% 50% 0 0 / 40% 40% 0 0' },
    { id: 'blob', label: 'عضوي', labelEn: 'Blob', radius: '42% 58% 63% 37% / 41% 44% 56% 59%' },
    { id: 'hex', label: 'سداسي', labelEn: 'Hexagon', clip: 'polygon(25% 0%,75% 0%,100% 50%,75% 100%,25% 100%,0% 50%)' },
    { id: 'diamond', label: 'معيّن', labelEn: 'Diamond', clip: 'polygon(50% 0%,100% 50%,50% 100%,0% 50%)' },
    { id: 'star', label: 'نجمة', labelEn: 'Star', clip: 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' },
    { id: 'triangle', label: 'مثلث', labelEn: 'Triangle', clip: 'polygon(50% 0%,100% 100%,0% 100%)' }
  ];

  const Assets = {
    SHAPES, ICONS, PATTERNS, GRADIENTS, PALETTES, FRAMES, STICKERS, STICKER_CATS, IMAGE_MASKS,
    mask(id) { return IMAGE_MASKS.find(m => m.id === id) || IMAGE_MASKS[0]; },
    shapePath(id) { return (SHAPES[id] || SHAPES.rect).path; },
    shapeSvg(id, fill, stroke, sw) {
      const p = Assets.shapePath(id);
      const f = fill || 'none';
      const s = stroke && stroke !== 'none' ? stroke : 'none';
      return '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + p + '" fill="' + f + '" stroke="' + s + '" stroke-width="' + (sw || 0) + '" vector-effect="non-scaling-stroke"/></svg>';
    },
    iconSvg(name, color, sw) {
      const p = ICONS[name] || ICONS.star;
      return '<svg viewBox="0 0 24 24" fill="none" stroke="' + (color || '#111') + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
    },
    frameSvg(id, color) {
      const f = FRAMES.find(x => x.id === id) || FRAMES[0];
      return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="color:' + (color || '#111') + '">' + f.svg + '</svg>';
    },
    /* localized label for any asset entry (shape/pattern/gradient/frame) */
    L(obj) {
      if (!obj) return '';
      const en = (global.I18N && global.I18N.lang === 'en');
      return (en && obj.labelEn) ? obj.labelEn : (obj.label || '');
    },
    iconNames() { return Object.keys(ICONS); },
    searchIcons(q) {
      const s = String(q || '').toLowerCase();
      return Assets.iconNames().filter(n => !s || n.toLowerCase().includes(s));
    }
  };

  global.Assets = Assets;
})(window);
