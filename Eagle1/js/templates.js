/* ============================================================
   Books Maker — templates.js
   Professional multi-page templates (books, worksheets, covers)
   ============================================================ */
(function (global) {
  'use strict';

  let seq = 0;
  const nid = (p) => (p || 'el') + '_t' + (++seq);

  /* element factory — geometry in mm, font size in pt */
  function E(type, o) {
    const base = {
      id: nid(type), type: type,
      x: 0, y: 0, w: 40, h: 20, rot: 0, opacity: 1,
      locked: false, hidden: false, name: '',
      /* text */
      text: '', font: 'Cairo', size: 12, weight: 400, color: '#111318',
      align: 'right', valign: 'top', lineHeight: 1.6, letterSpacing: 0,
      dir: 'rtl', italic: false, underline: false, padding: 0, columns: 1,
      /* shape */
      shape: 'rect', fill: '#6c5ce7', stroke: 'none', strokeWidth: 0, radius: 0,
      shadow: false, icon: null, frame: null,
      /* image */
      src: '', fit: 'cover', filters: { blur: 0, brightness: 100, contrast: 100, saturate: 100, grayscale: 0 },
      crop: { x: 0.5, y: 0.5, zoom: 1 }, mask: 'none', flipH: false, flipV: false,
      border: 'none', borderWidth: 0,
      /* table */
      rows: 3, cols: 3, cells: null, cellStyle: { size: 9, color: '#111318', border: '#c9cedb', headerFill: '#eef0f6' },
      /* chart */
      chartType: 'bar', data: [30, 55, 40, 70], labels: ['أ', 'ب', 'ج', 'د'], chartColor: '#6c5ce7'
    };
    return Object.assign(base, o || {});
  }

  const T = (o) => E('text', o);
  const S = (o) => E('shape', o);
  const I = (o) => E('image', o);

  /* ---------- shared pieces ---------- */
  function pageNum(y, w) {
    return T({ x: w / 2 - 15, y: y, w: 30, h: 8, text: '{{page}}', size: 9, weight: 600, color: '#8b93a5', align: 'center', name: 'رقم الصفحة', dynamic: 'pageNumber' });
  }
  function rule(x, y, w, color) {
    return S({ x: x, y: y, w: w, h: 0.6, shape: 'rect', fill: color || '#6c5ce7', name: 'خط فاصل' });
  }

  /* ============================================================
     TEMPLATES
     ============================================================ */
  const TEMPLATES = [];

  /* 1 — Book cover */
  TEMPLATES.push({
    id: 'book-cover', name: 'غلاف كتاب', nameEn: 'Book cover', cat: 'books', accent: '#6c5ce7',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'الغلاف', bg: '#12141c', elements: [
        S({ x: 0, y: 0, w: 210, h: 297, fill: 'linear-gradient(160deg,#1b1f3a,#0d0f18)', name: 'خلفية' }),
        S({ x: 0, y: 0, w: 210, h: 8, fill: '#6c5ce7', name: 'شريط علوي' }),
        S({ x: 24, y: 40, w: 162, h: 0.8, fill: '#a29bfe', name: 'خط' }),
        T({ x: 24, y: 52, w: 162, h: 60, text: 'عنوان الكتاب\nالرئيسي', font: 'Reem Kufi', size: 40, weight: 700, color: '#ffffff', align: 'right', lineHeight: 1.25, name: 'العنوان' }),
        T({ x: 24, y: 118, w: 162, h: 16, text: 'عنوان فرعي يوضح فكرة الكتاب', font: 'Cairo', size: 14, weight: 400, color: '#a29bfe', align: 'right', name: 'العنوان الفرعي' }),
        S({ x: 24, y: 142, w: 60, h: 0.6, fill: '#6c5ce7', name: 'خط' }),
        T({ x: 24, y: 158, w: 162, h: 40, text: 'اسم المؤلف', font: 'Cairo', size: 16, weight: 700, color: '#ffffff', align: 'right', name: 'المؤلف' }),
        T({ x: 24, y: 172, w: 162, h: 12, text: 'دار النشر — 2026', font: 'Cairo', size: 10, weight: 400, color: '#7a8296', align: 'right', name: 'الناشر' }),
        S({ x: 24, y: 250, w: 162, h: 0.6, fill: '#2a3040', name: 'خط سفلي' }),
        T({ x: 24, y: 258, w: 162, h: 10, text: 'الطبعة الأولى', font: 'Cairo', size: 9, weight: 600, color: '#6f7889', align: 'right', name: 'الطبعة' })
      ]
    }]
  });

  /* 2 — Chapter divider */
  TEMPLATES.push({
    id: 'book-chapter', name: 'فاصل فصل', nameEn: 'Chapter divider', cat: 'books', accent: '#a29bfe',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'فاصل', bg: '#ffffff', elements: [
        S({ x: 0, y: 0, w: 210, h: 297, fill: '#f7f8fc', name: 'خلفية' }),
        S({ x: 0, y: 120, w: 210, h: 60, fill: '#6c5ce7', name: 'شريط' }),
        T({ x: 20, y: 128, w: 170, h: 20, text: 'الفصل الأول', font: 'Cairo', size: 12, weight: 700, color: '#d6d2ff', align: 'center', letterSpacing: 3, name: 'تسمية' }),
        T({ x: 20, y: 146, w: 170, h: 26, text: 'عنوان الفصل', font: 'Reem Kufi', size: 30, weight: 700, color: '#ffffff', align: 'center', name: 'العنوان' }),
        T({ x: 40, y: 200, w: 130, h: 40, text: 'وصف مختصر لمحتوى هذا الفصل وما يتناوله من أفكار.', font: 'Cairo', size: 12, weight: 400, color: '#5a6274', align: 'center', lineHeight: 1.8, name: 'الوصف' })
      ]
    }]
  });

  /* 3 — Book text page */
  TEMPLATES.push({
    id: 'book-page', name: 'صفحة نص', nameEn: 'Text page', cat: 'books', accent: '#4a5265',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'صفحة نص', bg: '#ffffff', elements: [
        T({ x: 20, y: 18, w: 170, h: 10, text: 'عنوان الصفحة', font: 'Cairo', size: 16, weight: 700, color: '#111318', align: 'right', name: 'عنوان' }),
        rule(20, 30, 170, '#6c5ce7'),
        T({ x: 20, y: 38, w: 170, h: 200, text: 'هذا نص تجريبي يمثل محتوى الصفحة. يمكنك استبداله بأي محتوى تريده، وسيتم توزيعه تلقائياً على الأسطر داخل الإطار. يدعم المحرر النص العربي والإنجليزي معاً بشكل كامل، مع تشكيل الحروف واتجاه الكتابة من اليمين إلى اليسار.\n\nيمكنك تغيير الخط والحجم واللون والتباعد من لوحة الخصائص على الجانب. كما يمكنك ربط إطارات النص ببعضها ليتدفق النص بين الصفحات تلقائياً.', font: 'Cairo', size: 11.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.9, name: 'المحتوى' }),
        pageNum(275, 210)
      ]
    }]
  });

  /* 4 — Worksheet */
  TEMPLATES.push({
    id: 'worksheet', name: 'ورقة عمل', nameEn: 'Worksheet', cat: 'education', accent: '#00b09b',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'ورقة عمل', bg: '#ffffff', elements: [
        S({ x: 0, y: 0, w: 210, h: 34, fill: '#00b09b', name: 'رأس' }),
        T({ x: 16, y: 8, w: 120, h: 12, text: 'ورقة عمل', font: 'Cairo', size: 20, weight: 800, color: '#ffffff', align: 'right', name: 'العنوان' }),
        T({ x: 16, y: 21, w: 120, h: 8, text: 'المادة: ..............  |  الصف: ..............', font: 'Cairo', size: 9, weight: 400, color: '#d4fff8', align: 'right', name: 'بيانات' }),
        T({ x: 140, y: 8, w: 54, h: 8, text: 'الاسم: ................', font: 'Cairo', size: 9, weight: 600, color: '#ffffff', align: 'left', name: 'الاسم' }),
        T({ x: 140, y: 19, w: 54, h: 8, text: 'التاريخ: ....../....../......', font: 'Cairo', size: 9, weight: 600, color: '#ffffff', align: 'left', name: 'التاريخ' }),
        T({ x: 16, y: 46, w: 178, h: 10, text: 'السؤال الأول: اكتب تعريفاً للمفهوم التالي', font: 'Cairo', size: 13, weight: 700, color: '#0d2b26', align: 'right', name: 'سؤال 1' }),
        S({ x: 16, y: 60, w: 178, h: 34, fill: '#f1f8f2', stroke: '#c8e6c9', strokeWidth: 0.4, radius: 2, name: 'مربع إجابة' }),
        T({ x: 16, y: 104, w: 178, h: 10, text: 'السؤال الثاني: أكمل الفراغات', font: 'Cairo', size: 13, weight: 700, color: '#0d2b26', align: 'right', name: 'سؤال 2' }),
        S({ x: 16, y: 118, w: 178, h: 34, fill: '#f1f8f2', stroke: '#c8e6c9', strokeWidth: 0.4, radius: 2, name: 'مربع إجابة' }),
        T({ x: 16, y: 162, w: 178, h: 10, text: 'السؤال الثالث: ضع علامة صح أو خطأ', font: 'Cairo', size: 13, weight: 700, color: '#0d2b26', align: 'right', name: 'سؤال 3' }),
        S({ x: 16, y: 176, w: 178, h: 34, fill: '#f1f8f2', stroke: '#c8e6c9', strokeWidth: 0.4, radius: 2, name: 'مربع إجابة' }),
        T({ x: 16, y: 222, w: 178, h: 10, text: 'السؤال الرابع: اشرح بالتفصيل', font: 'Cairo', size: 13, weight: 700, color: '#0d2b26', align: 'right', name: 'سؤال 4' }),
        S({ x: 16, y: 236, w: 178, h: 40, fill: '#f1f8f2', stroke: '#c8e6c9', strokeWidth: 0.4, radius: 2, name: 'مربع إجابة' }),
        pageNum(283, 210)
      ]
    }]
  });

  /* 5 — Magazine spread */
  TEMPLATES.push({
    id: 'magazine', name: 'صفحة مجلة', nameEn: 'Magazine page', cat: 'magazine', accent: '#ff7e5f',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'مجلة', bg: '#ffffff', elements: [
        T({ x: 16, y: 14, w: 178, h: 8, text: 'مجلة — العدد الأول', font: 'Cairo', size: 9, weight: 800, color: '#ff7e5f', align: 'right', letterSpacing: 2, name: 'ترويسة' }),
        rule(16, 24, 178, '#111318'),
        T({ x: 16, y: 32, w: 178, h: 34, text: 'عنوان المقال الرئيسي هنا', font: 'Playfair Display', size: 32, weight: 700, color: '#111318', align: 'right', lineHeight: 1.15, name: 'العنوان' }),
        T({ x: 16, y: 70, w: 178, h: 10, text: 'بقلم: اسم الكاتب  —  5 دقائق قراءة', font: 'Cairo', size: 9.5, weight: 600, color: '#7a8296', align: 'right', name: 'الكاتب' }),
        S({ x: 16, y: 84, w: 178, h: 70, fill: 'linear-gradient(135deg,#ff7e5f,#feb47b)', radius: 2, name: 'صورة رئيسية' }),
        T({ x: 16, y: 162, w: 86, h: 100, text: 'الفقرة الأولى من المقال تبدأ هنا. هذا النص يمثل المحتوى التحريري ويمكن استبداله بالكامل. تصميم المجلة يعتمد على الشبكة والتباعد بين الأعمدة لتحقيق التوازن البصري.\n\nالفقرة الثانية تكمل الفكرة وتضيف تفاصيل أكثر عن الموضوع المطروح.', font: 'Cairo', size: 10.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.85, name: 'عمود 1' }),
        T({ x: 108, y: 162, w: 86, h: 100, text: 'العمود الثاني يحتوي على بقية المقال. يمكنك إضافة صور أو اقتباسات أو إحصائيات لتكسير النص وجعل الصفحة أكثر جاذبية.\n\nاستخدم أدوات التصميم لإضافة عناصر جديدة.', font: 'Cairo', size: 10.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.85, name: 'عمود 2' }),
        pageNum(283, 210)
      ]
    }]
  });

  /* 6 — Business report */
  TEMPLATES.push({
    id: 'report', name: 'تقرير أعمال', nameEn: 'Business report', cat: 'business', accent: '#2b5876',
    page: { w: 210, h: 297 },
    pages: [{
      name: 'تقرير', bg: '#ffffff', elements: [
        S({ x: 0, y: 0, w: 210, h: 46, fill: 'linear-gradient(135deg,#2b5876,#4e4376)', name: 'رأس' }),
        T({ x: 18, y: 12, w: 174, h: 12, text: 'تقرير الأداء السنوي', font: 'Cairo', size: 22, weight: 800, color: '#ffffff', align: 'right', name: 'العنوان' }),
        T({ x: 18, y: 28, w: 174, h: 8, text: '2026 — القسم: ..............', font: 'Cairo', size: 10, weight: 400, color: '#c3d0f0', align: 'right', name: 'بيانات' }),
        T({ x: 18, y: 58, w: 174, h: 10, text: 'ملخص تنفيذي', font: 'Cairo', size: 14, weight: 700, color: '#0b1e2d', align: 'right', name: 'قسم 1' }),
        T({ x: 18, y: 70, w: 174, h: 30, text: 'يوضح هذا التقرير النتائج الرئيسية للأداء خلال العام، مع تحليل المؤشرات المالية والتشغيلية وأهم التوصيات.', font: 'Cairo', size: 10.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.8, name: 'نص' }),
        T({ x: 18, y: 106, w: 174, h: 10, text: 'المؤشرات الرئيسية', font: 'Cairo', size: 14, weight: 700, color: '#0b1e2d', align: 'right', name: 'قسم 2' }),
        E('chart', { x: 18, y: 120, w: 174, h: 70, chartType: 'bar', data: [42, 68, 55, 82, 74], labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'], chartColor: '#2b5876', name: 'رسم بياني' }),
        T({ x: 18, y: 200, w: 174, h: 10, text: 'النتائج والتوصيات', font: 'Cairo', size: 14, weight: 700, color: '#0b1e2d', align: 'right', name: 'قسم 3' }),
        T({ x: 18, y: 212, w: 174, h: 50, text: '• النتيجة الأولى مع شرح موجز.\n• النتيجة الثانية مع شرح موجز.\n• التوصية الأولى للفترة القادمة.\n• التوصية الثانية للفترة القادمة.', font: 'Cairo', size: 10.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 2, name: 'قائمة' }),
        pageNum(283, 210)
      ]
    }]
  });

  /* 7 — Presentation slide */
  TEMPLATES.push({
    id: 'slide', name: 'شريحة عرض', nameEn: 'Presentation slide', cat: 'presentation', accent: '#8e2de2',
    page: { w: 338.7, h: 190.5 },
    pages: [{
      name: 'شريحة', bg: '#0f0a1e', elements: [
        S({ x: 0, y: 0, w: 338.7, h: 190.5, fill: 'linear-gradient(135deg,#1a0b33,#0f0a1e)', name: 'خلفية' }),
        S({ x: 0, y: 0, w: 6, h: 190.5, fill: '#8e2de2', name: 'شريط جانبي' }),
        T({ x: 30, y: 40, w: 280, h: 30, text: 'عنوان الشريحة', font: 'Cairo', size: 34, weight: 800, color: '#ffffff', align: 'right', name: 'العنوان' }),
        T({ x: 30, y: 78, w: 280, h: 16, text: 'عنوان فرعي أو وصف مختصر للشريحة', font: 'Cairo', size: 14, weight: 400, color: '#c9a8ff', align: 'right', name: 'الوصف' }),
        S({ x: 30, y: 104, w: 280, h: 0.8, fill: '#8e2de2', name: 'خط' }),
        T({ x: 30, y: 116, w: 280, h: 50, text: '• النقطة الأولى\n• النقطة الثانية\n• النقطة الثالثة', font: 'Cairo', size: 13, weight: 400, color: '#e6ecff', align: 'right', lineHeight: 2, name: 'نقاط' }),
        T({ x: 30, y: 172, w: 280, h: 8, text: '{{page}}', font: 'Cairo', size: 9, weight: 600, color: '#6f5a99', align: 'left', dynamic: 'pageNumber', name: 'رقم' })
      ]
    }]
  });

  /* 8 — Notebook / notes */
  TEMPLATES.push({
    id: 'notes', name: 'دفتر ملاحظات', nameEn: 'Notebook', cat: 'education', accent: '#f6e27a',
    page: { w: 148, h: 210 },
    pages: [{
      name: 'ملاحظات', bg: '#fffdf2', elements: [
        S({ x: 0, y: 0, w: 148, h: 210, fill: '#fffdf2', name: 'خلفية' }),
        S({ x: 0, y: 0, w: 148, h: 210, fill: 'repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0 1px, transparent 1px 8mm)', name: 'أسطر' }),
        S({ x: 16, y: 0, w: 0.6, h: 210, fill: '#ee9ca7', name: 'هامش' }),
        T({ x: 22, y: 12, w: 116, h: 12, text: 'ملاحظات', font: 'Cairo', size: 18, weight: 800, color: '#3d2c0a', align: 'right', name: 'العنوان' }),
        T({ x: 22, y: 28, w: 116, h: 8, text: 'التاريخ: ....../....../......', font: 'Cairo', size: 9, weight: 400, color: '#8a6a1f', align: 'right', name: 'التاريخ' }),
        pageNum(196, 148)
      ]
    }]
  });

  /* 9 — Blank A4 */
  TEMPLATES.push({
    id: 'blank-a4', name: 'صفحة فارغة A4', nameEn: 'Blank A4', cat: 'basic', accent: '#6f7889',
    page: { w: 210, h: 297 },
    pages: [{ name: 'صفحة 1', bg: '#ffffff', elements: [] }]
  });

  /* 10 — Blank A5 */
  TEMPLATES.push({
    id: 'blank-a5', name: 'صفحة فارغة A5', nameEn: 'Blank A5', cat: 'basic', accent: '#6f7889',
    page: { w: 148, h: 210 },
    pages: [{ name: 'صفحة 1', bg: '#ffffff', elements: [] }]
  });

  /* 11 — Full book (multi-page starter) */
  TEMPLATES.push({
    id: 'full-book', name: 'كتاب كامل (4 صفحات)', nameEn: 'Full book', cat: 'books', accent: '#6c5ce7',
    page: { w: 210, h: 297 },
    pages: [
      { name: 'الغلاف', nameEn: 'Cover', bg: '#12141c', elements: [
        S({ x: 0, y: 0, w: 210, h: 297, fill: 'linear-gradient(160deg,#1b1f3a,#0d0f18)', name: 'خلفية' }),
        S({ x: 0, y: 0, w: 210, h: 8, fill: '#6c5ce7', name: 'شريط' }),
        T({ x: 24, y: 60, w: 162, h: 60, text: 'عنوان الكتاب', font: 'Reem Kufi', size: 42, weight: 700, color: '#ffffff', align: 'right', lineHeight: 1.2, name: 'العنوان' }),
        T({ x: 24, y: 128, w: 162, h: 14, text: 'عنوان فرعي للكتاب', font: 'Cairo', size: 14, weight: 400, color: '#a29bfe', align: 'right', name: 'فرعي' }),
        T({ x: 24, y: 200, w: 162, h: 12, text: 'اسم المؤلف', font: 'Cairo', size: 16, weight: 700, color: '#ffffff', align: 'right', name: 'المؤلف' })
      ]},
      { name: 'الفهرس', nameEn: 'Contents', bg: '#ffffff', elements: [
        T({ x: 20, y: 24, w: 170, h: 14, text: 'الفهرس', font: 'Cairo', size: 24, weight: 800, color: '#111318', align: 'right', name: 'العنوان' }),
        rule(20, 42, 170, '#6c5ce7'),
        T({ x: 20, y: 54, w: 170, h: 120, text: 'المقدمة ................................ 3\nالفصل الأول .......................... 4\nالفصل الثاني ......................... 5\nالخاتمة ............................... 6', font: 'Cairo', size: 12, weight: 400, color: '#333a48', align: 'right', lineHeight: 2.6, name: 'قائمة' }),
        pageNum(275, 210)
      ]},
      { name: 'المقدمة', nameEn: 'Introduction', bg: '#ffffff', elements: [
        T({ x: 20, y: 20, w: 170, h: 12, text: 'المقدمة', font: 'Cairo', size: 20, weight: 800, color: '#111318', align: 'right', name: 'العنوان' }),
        rule(20, 36, 170, '#6c5ce7'),
        T({ x: 20, y: 46, w: 170, h: 200, text: 'اكتب مقدمة الكتاب هنا. هذه المساحة مخصصة لشرح فكرة الكتاب وأهدافه وما سيجده القارئ بين الصفحات.\n\nيمكنك استبدال هذا النص بالكامل، وتغيير الخط والحجم والتباعد من لوحة الخصائص.', font: 'Cairo', size: 11.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.9, name: 'المحتوى' }),
        pageNum(275, 210)
      ]},
      { name: 'الفصل الأول', nameEn: 'Chapter One', bg: '#ffffff', elements: [
        T({ x: 20, y: 20, w: 170, h: 12, text: 'الفصل الأول', font: 'Cairo', size: 20, weight: 800, color: '#111318', align: 'right', name: 'العنوان' }),
        rule(20, 36, 170, '#6c5ce7'),
        T({ x: 20, y: 46, w: 170, h: 200, text: 'محتوى الفصل الأول. أضف فقراتك هنا وسيتكفل المحرر بالباقي.', font: 'Cairo', size: 11.5, weight: 400, color: '#333a48', align: 'right', lineHeight: 1.9, name: 'المحتوى' }),
        pageNum(275, 210)
      ]}
    ]
  });

  const Templates = {
    all() { return TEMPLATES; },
    get(id) { return TEMPLATES.find(t => t.id === id) || null; },
    cats() {
      const map = {};
      TEMPLATES.forEach(t => { (map[t.cat] = map[t.cat] || []).push(t); });
      return map;
    },
    catLabel(c) {
      const key = 'cat.' + c;
      const v = (typeof t === 'function') ? t(key, null) : null;
      if (v && v !== key) return v;
      return ({ books: 'كتب', education: 'تعليمي', magazine: 'مجلات', business: 'أعمال', presentation: 'عروض', basic: 'أساسي' })[c] || c;
    },
    /* deep clone a template into a fresh document */
    instantiate(id) {
      const t = Templates.get(id);
      if (!t) return null;
      const clone = JSON.parse(JSON.stringify(t));
      clone.pages.forEach(p => {
        p.id = U.uid('pg');
        p.elements = (p.elements || []).map(e => { e.id = U.uid(e.type); return e; });
      });
      return clone;
    },
    E, T, S, I
  };

  global.Templates = Templates;
})(window);
