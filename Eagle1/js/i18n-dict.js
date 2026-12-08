/* Books Maker — i18n-dict.js : Arabic + English dictionaries (only 2 languages) */
(function (global) {
  'use strict';

  const ar = {
    /* ---------- top bar / menus ---------- */
    'menu.file': 'ملف', 'menu.edit': 'تحرير', 'menu.view': 'عرض', 'menu.insert': 'إدراج', 'menu.page': 'صفحة',
    'menu.newProject': 'مشروع جديد', 'menu.openProject': 'فتح مشروع (JSON)', 'menu.saveProject': 'حفظ المشروع',
    'menu.savedProjects': 'المشاريع المحفوظة', 'menu.export': 'تصدير...', 'menu.print': 'طباعة',
    'menu.undo': 'تراجع', 'menu.redo': 'إعادة', 'menu.copy': 'نسخ', 'menu.paste': 'لصق',
    'menu.duplicate': 'تكرار', 'menu.selectAll': 'تحديد الكل', 'menu.delete': 'حذف',
    'menu.zoomIn': 'تكبير', 'menu.zoomOut': 'تصغير', 'menu.fitScreen': 'ملاءمة الشاشة',
    'menu.grid': 'الشبكة', 'menu.rulers': 'المساطر', 'menu.snap': 'المحاذاة الذكية',
    'menu.margins': 'الهوامش', 'menu.preview': 'معاينة',
    'menu.text': 'نص', 'menu.heading': 'عنوان', 'menu.rect': 'مستطيل', 'menu.circle': 'دائرة',
    'menu.line': 'خط', 'menu.table': 'جدول', 'menu.chart': 'رسم بياني', 'menu.image': 'صورة',
    'menu.addPage': 'إضافة صفحة', 'menu.dupPage': 'تكرار الصفحة', 'menu.delPage': 'حذف الصفحة',
    'menu.prevPage': 'الصفحة السابقة', 'menu.nextPage': 'الصفحة التالية', 'menu.managePages': 'إدارة الصفحات',

    /* ---------- toolbar ---------- */
    'btn.export': 'تصدير', 'btn.preview': 'معاينة', 'btn.save': 'حفظ', 'btn.new': 'جديد',
    'btn.open': 'فتح', 'btn.theme': 'المظهر', 'btn.lang': 'اللغة', 'btn.search': 'بحث...',

    /* ---------- rail / panels ---------- */
    'rail.templates': 'قوالب', 'rail.elements': 'عناصر', 'rail.text': 'نص', 'rail.uploads': 'رفع',
    'rail.brand': 'هوية', 'rail.pages': 'صفحات', 'rail.ai': 'AI',
    'panel.templates': 'القوالب', 'panel.elements': 'العناصر', 'panel.text': 'النصوص',
    'panel.uploads': 'الوسائط', 'panel.brand': 'الهوية', 'panel.pages': 'الصفحات', 'panel.ai': 'المساعد الذكي',

    /* ---------- properties ---------- */
    'props.page': 'خصائص الصفحة', 'props.element': 'خصائص العنصر', 'props.multi': 'تحديد متعدد',
    'props.none': 'لا يوجد تحديد',
    'sec.page': 'الصفحة', 'sec.margins': 'الهوامش والطباعة', 'sec.guides': 'إرشادات',
    'sec.bgPresets': 'خلفيات جاهزة', 'sec.patterns': 'أنماط', 'sec.position': 'الموضع والحجم',
    'sec.typography': 'الخط', 'sec.content': 'المحتوى', 'sec.shape': 'الشكل',
    'sec.gradients': 'تعبئات جاهزة', 'sec.image': 'الصورة', 'sec.effects': 'التأثيرات',
    'sec.table': 'الجدول', 'sec.chart': 'الرسم البياني', 'sec.arrange': 'الترتيب',
    'sec.color': 'اللون', 'sec.multi': 'تحديد متعدد', 'sec.layout': 'التخطيط',
    'sec.spacing': 'التباعد', 'sec.border': 'الحدود',

    /* ---------- fields ---------- */
    'f.pageSize': 'مقاس الصفحة', 'f.orientation': 'الاتجاه', 'f.width': 'العرض', 'f.height': 'الارتفاع',
    'f.background': 'الخلفية', 'f.margin': 'الهوامش', 'f.bleed': 'الحدود القصوى',
    'f.x': 'س', 'f.y': 'ص', 'f.rotation': 'الدوران', 'f.opacity': 'الشفافية',
    'f.font': 'الخط', 'f.size': 'الحجم', 'f.weight': 'السماكة', 'f.color': 'اللون',
    'f.align': 'المحاذاة', 'f.direction': 'الاتجاه', 'f.lineHeight': 'ارتفاع السطر',
    'f.letterSpacing': 'تباعد الحروف', 'f.padding': 'الحشو', 'f.columns': 'الأعمدة',
    'f.fill': 'التعبئة', 'f.stroke': 'الحدود', 'f.strokeWidth': 'سماكة الحدود', 'f.radius': 'الاستدارة',
    'f.fit': 'الملاءمة', 'f.rows': 'الصفوف', 'f.cols': 'الأعمدة', 'f.cellSize': 'حجم الخط',
    'f.textColor': 'لون النص', 'f.borderColor': 'لون الحدود', 'f.headerFill': 'خلفية الرأس',
    'f.chartType': 'النوع', 'f.data': 'البيانات', 'f.shadow': 'الظل', 'f.blur': 'الضبابية',
    'f.brightness': 'السطوع', 'f.contrast': 'التباين', 'f.saturation': 'التشبع', 'f.grayscale': 'تدرج رمادي',

    /* ---------- values ---------- */
    'val.portrait': 'طولي', 'val.landscape': 'عرضي',
    'val.right': 'يمين', 'val.center': 'وسط', 'val.left': 'يسار', 'val.justify': 'ضبط',
    'val.cover': 'تغطية', 'val.contain': 'احتواء',
    'val.bar': 'أعمدة', 'val.line': 'خط', 'val.pie': 'دائري',
    'val.italic': 'مائل', 'val.underline': 'تحته خط', 'val.textShadow': 'ظل النص',
    'val.shadow': 'ظل', 'val.arabic': 'عربي', 'val.latin': 'لاتيني',

    /* ---------- buttons ---------- */
    'btn.addPage': 'إضافة صفحة', 'btn.duplicate': 'تكرار', 'btn.delete': 'حذف',
    'btn.lock': 'قفل', 'btn.unlock': 'فتح القفل', 'btn.copy': 'نسخ', 'btn.paste': 'لصق',
    'btn.replace': 'استبدال', 'btn.reset': 'إعادة تعيين', 'btn.apply': 'تطبيق',
    'btn.cancel': 'إلغاء', 'btn.close': 'إغلاق', 'btn.save': 'حفظ',
    'btn.collapse': 'طي الشريط',
    'btn.forward': 'للأمام', 'btn.backward': 'للخلف', 'btn.front': 'الأعلى', 'btn.back': 'الأدنى',
    'btn.editInPage': 'تحرير في الصفحة', 'btn.bold': 'عريض', 'btn.italic': 'مائل',
    'btn.align': 'محاذاة', 'btn.addColor': 'إضافة لون', 'btn.addBrandFont': 'إضافة خط الهوية',
    'btn.insertLogo': 'إدراج الشعار', 'btn.changeLogo': 'تغيير الشعار', 'btn.uploadLogo': 'رفع شعار',
    'btn.importFont': 'استيراد خط مخصص', 'btn.clearLibrary': 'مسح المكتبة',
    'btn.addHeading': 'عنوان', 'btn.addBody': 'نص',

    /* ---------- messages ---------- */
    'msg.saved': 'تم الحفظ', 'msg.saving': 'جارٍ الحفظ...', 'msg.unsaved': 'تغييرات غير محفوظة',
    'msg.copied': 'تم النسخ', 'msg.pasted': 'تم اللصق', 'msg.deleted': 'تم الحذف',
    'msg.exported': 'تم التصدير بنجاح', 'msg.templateApplied': 'تم تطبيق القالب',
    'msg.cannotDeleteLastPage': 'لا يمكن حذف الصفحة الأخيرة',
    'msg.confirmDeletePage': 'هل تريد حذف هذه الصفحة؟',
    'msg.confirmNew': 'هل تريد بدء مشروع جديد؟ سيتم فقدان التغييرات غير المحفوظة.',
    'msg.fontImported': 'تم استيراد الخط: ',
    'msg.fontImportFailed': 'فشل استيراد الخط',
    'msg.pickTextFirst': 'اختر عنصر نص أولاً',

    /* ---------- export ---------- */
    'export.title': 'تصدير المستند', 'export.pdf': 'PDF (جاهز للطباعة)', 'export.png': 'PNG (صورة)',
    'export.jpg': 'JPG (صورة)', 'export.svg': 'SVG (متجهات)', 'export.json': 'JSON (مشروع)',
    'export.allPages': 'كل الصفحات', 'export.currentPage': 'الصفحة الحالية',
    'export.scale': 'الدقة', 'export.quality': 'الجودة', 'export.transparent': 'خلفية شفافة',
    'export.progress': 'جارٍ التصدير...',

    /* ---------- ai ---------- */
    'ai.title': 'المساعد الذكي', 'ai.placeholder': 'اطلب تصميماً... مثال: صمم كتاباً عن التاريخ الإسلامي',
    'ai.send': 'إرسال', 'ai.thinking': 'يفكر...',

    /* ---------- theme / lang ---------- */
    'theme.dark': 'داكن', 'theme.light': 'فاتح', 'theme.midnight': 'منتصف الليل', 'theme.oled': 'OLED',
    'theme.accent': 'اللون المميز', 'theme.title': 'المظهر', 'lang.title': 'اللغة',

    /* ---------- panels ---------- */
    'panel.searchTemplates': 'ابحث في القوالب...', 'panel.searchFonts': 'ابحث عن خط...',
    'panel.shapes': 'أشكال', 'panel.lines': 'خطوط', 'panel.icons': 'أيقونات', 'panel.frames': 'إطارات',
    'panel.data': 'بيانات', 'panel.stickers': 'زخارف', 'panel.textPresets': 'أنماط نصية جاهزة',
    'panel.addText': 'إضافة نص', 'panel.fontLibrary': 'مكتبة الخطوط',
    'panel.dropImages': 'اسحب الصور هنا أو اضغط للرفع', 'panel.savedMedia': 'الوسائط المحفوظة',
    'panel.brandColors': 'ألوان الهوية', 'panel.palettes': 'لوحات ألوان جاهزة',
    'panel.brandFonts': 'خطوط الهوية', 'panel.logo': 'الشعار',
    'panel.noBrandFonts': 'اختر نصاً ثم اضغط "إضافة خط الهوية"',
    'panel.pagesCount': 'ص',
    'rail.images': 'صور', 'rail.stickers': 'استيكر',
    'panel.images': 'الصور', 'panel.masks': 'أقنعة وأشكال الصورة',
    'panel.imagePresets': 'أنماط صورة جاهزة', 'panel.searchStickers': 'ابحث في الاستيكرات...',
    'panel.all': 'الكل', 'panel.noResults': 'لا توجد نتائج',
    'panel.imageHint': 'اختر صورة على الصفحة لتظهر لك كل أدوات التحكم (قص، أقنعة، حدود، ظل، فلاتر).',
    'btn.addFromDevice': 'إضافة صورة من الجهاز', 'btn.flipH': 'قلب أفقي', 'btn.flipV': 'قلب رأسي',
    'btn.centerCrop': 'توسيط القص',
    'f.mask': 'القناع', 'f.borderWidth': 'سماكة الإطار', 'f.zoom': 'تكبير القص',
    'f.posX': 'موضع أفقي', 'f.posY': 'موضع رأسي',
    'sec.crop': 'القص والموضع', 'val.fill': 'تمديد',
    'preset.circle': 'دائرية', 'preset.arch': 'قوس', 'preset.frame': 'بإطار', 'preset.soft': 'ناعمة',
    'msg.uploadFirst': 'ارفع صورة أولاً من زر "إضافة صورة من الجهاز"',

    /* ---------- status bar ---------- */
    'status.page': 'صفحة', 'status.of': 'من', 'status.noSelection': 'لا يوجد تحديد',
    'status.saved': 'تم الحفظ', 'status.saving': 'جارٍ الحفظ...',

    /* ---------- context menu ---------- */
    'ctx.editText': 'تحرير النص', 'ctx.copy': 'نسخ', 'ctx.duplicate': 'تكرار', 'ctx.paste': 'لصق',
    'ctx.bringFront': 'إحضار للأمام', 'ctx.sendBack': 'إرسال للخلف', 'ctx.lock': 'قفل العنصر',
    'ctx.unlock': 'فتح القفل', 'ctx.hide': 'إخفاء', 'ctx.delete': 'حذف',
    'ctx.selectAll': 'تحديد الكل', 'ctx.addPage': 'إضافة صفحة', 'ctx.fitScreen': 'ملاءمة الشاشة',
    'ctx.replaceImage': 'استبدال الصورة', 'ctx.flipH': 'قلب أفقي', 'ctx.flipV': 'قلب رأسي',
    'ctx.centerCrop': 'توسيط القص', 'ctx.clearMask': 'إزالة القناع', 'ctx.maskCircle': 'قناع دائري',

    /* ---------- checkboxes / hints ---------- */
    'chk.showMargins': 'إظهار الهوامش', 'chk.showSafe': 'إظهار منطقة الأمان',
    'chk.showBleed': 'إظهار خط القص', 'chk.showGrid': 'إظهار الشبكة',
    'msg.multiSelected': 'تم تحديد', 'msg.elements': 'عناصر',
    'msg.multiHint': 'يمكنك تحريكها أو تغيير اللون أو الحذف.',
    'f.chartDataPh': 'قيم مفصولة بفاصلة: 30, 55, 40',

    /* ---------- units ---------- */
    'unit.mm': 'مم', 'unit.px': 'بكسل', 'unit.pt': 'نقطة', 'unit.element': 'عنصر',

    /* ---------- panels (extra) ---------- */
    'panel.lineTitle': 'خط', 'panel.chartTitle': 'رسم', 'panel.tableTitle': 'جدول',
    'panel.imageTitle': 'صورة', 'panel.elementCount': 'عنصر',
    'hint.dblclick': 'دبل كليك',
    'btn.dupCurrentPage': 'تكرار الصفحة الحالية',

    /* ---------- app messages ---------- */
    'msg.textAdded': 'تمت إضافة نص', 'msg.imageUploadFailed': 'فشل رفع الصورة',
    'msg.exportFailed': 'فشل التصدير', 'msg.newProject': 'مشروع جديد',
    'msg.projectOpened': 'تم فتح المشروع', 'msg.invalidFile': 'ملف غير صالح',
    'msg.noSavedProjects': 'لا توجد مشاريع محفوظة بعد.',
    'msg.previewMode': 'وضع المعاينة — اضغط Esc للخروج',
    'msg.designGenerated': 'تم توليد التصميم',
    'msg.exportedProject': 'تم تصدير المشروع', 'msg.exportedSvg': 'تم تصدير SVG',
    'msg.exportedPdf': 'تم تصدير PDF', 'msg.exportedImages': 'تم تصدير الصور',
    'msg.exportFailedDetail': 'فشل التصدير: ',
    'status.elementSelected': 'عنصر محدد', 'status.elementsSelected': 'عناصر محددة',

    /* ---------- export dialog ---------- */
    'export.format': 'الصيغة', 'export.formatHint': 'اختر صيغة الملف النهائي',
    'export.scope': 'النطاق', 'export.scopeHint': 'كل الصفحات أو الحالية فقط',
    'export.qualityHint': 'بكسل لكل مم — أعلى = أوضح وأثقل',
    'export.qNormal': 'عادية (2x)', 'export.qHigh': 'عالية (3x)',
    'export.qPrint': 'طباعة (4x)', 'export.qUltra': 'فائقة (6x)',
    'export.pdfDesc': 'PDF — جاهز للطباعة', 'export.pngDesc': 'PNG — صورة',
    'export.jpgDesc': 'JPG — صورة', 'export.svgDesc': 'SVG — متجهات',
    'export.jsonDesc': 'JSON — مشروع',

    /* ---------- app / element names ---------- */
    'menu.fitWidth': 'ملاءمة العرض', 'app.confirm': 'تأكيد',
    'app.newHeading': 'عنوان جديد', 'app.typeHere': 'اكتب النص هنا...',
    'app.heading': 'عنوان', 'app.text': 'نص', 'app.shape': 'شكل', 'app.line': 'خط',
    'app.icon': 'أيقونة', 'app.frame': 'إطار', 'app.table': 'جدول',
    'app.chart': 'رسم بياني', 'app.sticker': 'زخرفة', 'app.image': 'صورة',
    'app.col1': 'العنوان 1', 'app.col2': 'العنوان 2', 'app.col3': 'العنوان 3',
    'app.chartLabels': 'أ,ب,ج,د,هـ', 'app.pagesSuffix': 'صفحة',
    'app.open': 'فتح', 'app.delete': 'حذف',

    /* ---------- ai panel ---------- */
    'ai.hello': 'مرحباً 👋 أنا مساعد التصميم.<br>اكتب طلبك وسأبني لك الصفحة: <strong>كتاب</strong>، <strong>ورقة عمل</strong>، <strong>مجلة</strong>، <strong>تقرير</strong> أو <strong>عرض</strong>.',
    'ai.suggest1': 'صمم غلاف كتاب', 'ai.suggest2': 'ورقة عمل تعليمية',
    'ai.suggest3': 'صفحة مجلة', 'ai.suggest4': 'تقرير أعمال',
    'ai.suggest5': 'لوحة ألوان دافئة',
    'ai.paletteReply': 'إليك لوحة ألوان مقترحة:',
    'ai.done': 'تم إنشاء التصميم على الصفحة الحالية ✅<br>يمكنك تعديل أي عنصر أو طلب تعديل آخر.',
    'theme.primary': 'اللون الأساسي',

    /* ---------- ai generated content ---------- */
    'ai.newDesign': 'تصميم جديد',
    'ai.genContent': 'هذا المحتوى تم توليده تلقائياً بناءً على طلبك. يمكنك تعديل النص أو استبداله بالكامل من لوحة الخصائص.\n\nاستخدم العناصر والقوالب لإضافة المزيد من التفاصيل.',
    'ai.genNote': 'ملاحظة: يمكنك سحب أي عنصر وتغيير حجمه ولونه.',
    'el.bg': 'خلفية', 'el.bar': 'شريط', 'el.title': 'العنوان', 'el.line': 'خط',
    'el.content': 'المحتوى', 'el.card': 'بطاقة', 'el.note': 'ملاحظة',

    /* ---------- template categories + app title ---------- */
    'cat.books': 'كتب', 'cat.education': 'تعليمي', 'cat.magazine': 'مجلات',
    'cat.business': 'أعمال', 'cat.presentation': 'عروض', 'cat.basic': 'أساسي',
    'app.title': 'Books Maker — استوديو التصميم',

    /* ---------- page sizes / document ---------- */
    'size.square': 'مربع (210×210)', 'size.slide': 'عرض 16:9', 'size.custom': 'مخصص',
    'app.page': 'صفحة', 'app.untitled': 'مستند بدون عنوان', 'app.copySuffix': ' (نسخة)',

    /* ---------- categories / page sizes / misc ---------- */
    'cat.books': 'كتب', 'cat.education': 'تعليمي', 'cat.magazine': 'مجلات',
    'cat.business': 'أعمال', 'cat.presentation': 'عروض', 'cat.basic': 'أساسي',
    'size.a4': 'A4 (210×297)', 'size.a5': 'A5 (148×210)', 'size.letter': 'Letter (216×279)',
    'size.square': 'مربع (210×210)', 'size.slide': 'عرض 16:9', 'size.custom': 'مخصص',
    'page.untitled': 'مستند بدون عنوان', 'page.default': 'صفحة', 'page.copy': '(نسخة)',
    'val.custom': 'مخصص', 'app.title': 'Books Maker — استوديو التصميم',
    'app.colN': 'عنوان '
  };

  const en = {
    /* ---------- menus ---------- */
    'menu.file': 'File', 'menu.edit': 'Edit', 'menu.view': 'View', 'menu.insert': 'Insert', 'menu.page': 'Page',
    'menu.newProject': 'New project', 'menu.openProject': 'Open project (JSON)', 'menu.saveProject': 'Save project',
    'menu.savedProjects': 'Saved projects', 'menu.export': 'Export...', 'menu.print': 'Print',
    'menu.undo': 'Undo', 'menu.redo': 'Redo', 'menu.copy': 'Copy', 'menu.paste': 'Paste',
    'menu.duplicate': 'Duplicate', 'menu.selectAll': 'Select all', 'menu.delete': 'Delete',
    'menu.zoomIn': 'Zoom in', 'menu.zoomOut': 'Zoom out', 'menu.fitScreen': 'Fit to screen',
    'menu.grid': 'Grid', 'menu.rulers': 'Rulers', 'menu.snap': 'Smart guides',
    'menu.margins': 'Margins', 'menu.preview': 'Preview',
    'menu.text': 'Text', 'menu.heading': 'Heading', 'menu.rect': 'Rectangle', 'menu.circle': 'Circle',
    'menu.line': 'Line', 'menu.table': 'Table', 'menu.chart': 'Chart', 'menu.image': 'Image',
    'menu.addPage': 'Add page', 'menu.dupPage': 'Duplicate page', 'menu.delPage': 'Delete page',
    'menu.prevPage': 'Previous page', 'menu.nextPage': 'Next page', 'menu.managePages': 'Manage pages',

    /* ---------- toolbar ---------- */
    'btn.export': 'Export', 'btn.preview': 'Preview', 'btn.save': 'Save', 'btn.new': 'New',
    'btn.open': 'Open', 'btn.theme': 'Theme', 'btn.lang': 'Language', 'btn.search': 'Search...',

    /* ---------- rail / panels ---------- */
    'rail.templates': 'Templates', 'rail.elements': 'Elements', 'rail.text': 'Text', 'rail.uploads': 'Uploads',
    'rail.brand': 'Brand', 'rail.pages': 'Pages', 'rail.ai': 'AI',
    'panel.templates': 'Templates', 'panel.elements': 'Elements', 'panel.text': 'Text styles',
    'panel.uploads': 'Media', 'panel.brand': 'Brand kit', 'panel.pages': 'Pages', 'panel.ai': 'AI assistant',

    /* ---------- properties ---------- */
    'props.page': 'Page properties', 'props.element': 'Element properties', 'props.multi': 'Multiple selection',
    'props.none': 'Nothing selected',
    'sec.page': 'Page', 'sec.margins': 'Margins & print', 'sec.guides': 'Guides',
    'sec.bgPresets': 'Background presets', 'sec.patterns': 'Patterns', 'sec.position': 'Position & size',
    'sec.typography': 'Typography', 'sec.content': 'Content', 'sec.shape': 'Shape',
    'sec.gradients': 'Fill presets', 'sec.image': 'Image', 'sec.effects': 'Effects',
    'sec.table': 'Table', 'sec.chart': 'Chart', 'sec.arrange': 'Arrange',
    'sec.color': 'Color', 'sec.multi': 'Multiple selection', 'sec.layout': 'Layout',
    'sec.spacing': 'Spacing', 'sec.border': 'Border',

    /* ---------- fields ---------- */
    'f.pageSize': 'Page size', 'f.orientation': 'Orientation', 'f.width': 'Width', 'f.height': 'Height',
    'f.background': 'Background', 'f.margin': 'Margins', 'f.bleed': 'Bleed',
    'f.x': 'X', 'f.y': 'Y', 'f.rotation': 'Rotation', 'f.opacity': 'Opacity',
    'f.font': 'Font', 'f.size': 'Size', 'f.weight': 'Weight', 'f.color': 'Color',
    'f.align': 'Alignment', 'f.direction': 'Direction', 'f.lineHeight': 'Line height',
    'f.letterSpacing': 'Letter spacing', 'f.padding': 'Padding', 'f.columns': 'Columns',
    'f.fill': 'Fill', 'f.stroke': 'Stroke', 'f.strokeWidth': 'Stroke width', 'f.radius': 'Radius',
    'f.fit': 'Fit', 'f.rows': 'Rows', 'f.cols': 'Columns', 'f.cellSize': 'Font size',
    'f.textColor': 'Text color', 'f.borderColor': 'Border color', 'f.headerFill': 'Header fill',
    'f.chartType': 'Type', 'f.data': 'Data', 'f.shadow': 'Shadow', 'f.blur': 'Blur',
    'f.brightness': 'Brightness', 'f.contrast': 'Contrast', 'f.saturation': 'Saturation', 'f.grayscale': 'Grayscale',

    /* ---------- values ---------- */
    'val.portrait': 'Portrait', 'val.landscape': 'Landscape',
    'val.right': 'Right', 'val.center': 'Center', 'val.left': 'Left', 'val.justify': 'Justify',
    'val.cover': 'Cover', 'val.contain': 'Contain',
    'val.bar': 'Bar', 'val.line': 'Line', 'val.pie': 'Pie',
    'val.italic': 'Italic', 'val.underline': 'Underline', 'val.textShadow': 'Text shadow',
    'val.shadow': 'Shadow', 'val.arabic': 'Arabic', 'val.latin': 'Latin',

    /* ---------- buttons ---------- */
    'btn.addPage': 'Add page', 'btn.duplicate': 'Duplicate', 'btn.delete': 'Delete',
    'btn.lock': 'Lock', 'btn.unlock': 'Unlock', 'btn.copy': 'Copy', 'btn.paste': 'Paste',
    'btn.replace': 'Replace', 'btn.reset': 'Reset', 'btn.apply': 'Apply',
    'btn.cancel': 'Cancel', 'btn.close': 'Close', 'btn.save': 'Save',
    'btn.collapse': 'Collapse rail',
    'btn.forward': 'Forward', 'btn.backward': 'Backward', 'btn.front': 'To front', 'btn.back': 'To back',
    'btn.editInPage': 'Edit on page', 'btn.bold': 'Bold', 'btn.italic': 'Italic',
    'btn.align': 'Align', 'btn.addColor': 'Add color', 'btn.addBrandFont': 'Add brand font',
    'btn.insertLogo': 'Insert logo', 'btn.changeLogo': 'Change logo', 'btn.uploadLogo': 'Upload logo',
    'btn.importFont': 'Import custom font', 'btn.clearLibrary': 'Clear library',
    'btn.addHeading': 'Heading', 'btn.addBody': 'Text',

    /* ---------- messages ---------- */
    'msg.saved': 'Saved', 'msg.saving': 'Saving...', 'msg.unsaved': 'Unsaved changes',
    'msg.copied': 'Copied', 'msg.pasted': 'Pasted', 'msg.deleted': 'Deleted',
    'msg.exported': 'Exported successfully', 'msg.templateApplied': 'Template applied',
    'msg.cannotDeleteLastPage': 'Cannot delete the last page',
    'msg.confirmDeletePage': 'Delete this page?',
    'msg.confirmNew': 'Start a new project? Unsaved changes will be lost.',
    'msg.fontImported': 'Font imported: ',
    'msg.fontImportFailed': 'Font import failed',
    'msg.pickTextFirst': 'Select a text element first',

    /* ---------- export ---------- */
    'export.title': 'Export document', 'export.pdf': 'PDF (print ready)', 'export.png': 'PNG (image)',
    'export.jpg': 'JPG (image)', 'export.svg': 'SVG (vector)', 'export.json': 'JSON (project)',
    'export.allPages': 'All pages', 'export.currentPage': 'Current page',
    'export.scale': 'Scale', 'export.quality': 'Quality', 'export.transparent': 'Transparent background',
    'export.progress': 'Exporting...',

    /* ---------- ai ---------- */
    'ai.title': 'AI assistant', 'ai.placeholder': 'Describe a design... e.g. design a book about Islamic history',
    'ai.send': 'Send', 'ai.thinking': 'Thinking...',

    /* ---------- theme / lang ---------- */
    'theme.dark': 'Dark', 'theme.light': 'Light', 'theme.midnight': 'Midnight', 'theme.oled': 'OLED',
    'theme.accent': 'Accent color', 'theme.title': 'Appearance', 'lang.title': 'Language',

    /* ---------- panels ---------- */
    'panel.searchTemplates': 'Search templates...', 'panel.searchFonts': 'Search fonts...',
    'panel.shapes': 'Shapes', 'panel.lines': 'Lines', 'panel.icons': 'Icons', 'panel.frames': 'Frames',
    'panel.data': 'Data', 'panel.stickers': 'Stickers', 'panel.textPresets': 'Text presets',
    'panel.addText': 'Add text', 'panel.fontLibrary': 'Font library',
    'panel.dropImages': 'Drop images here or click to upload', 'panel.savedMedia': 'Saved media',
    'panel.brandColors': 'Brand colors', 'panel.palettes': 'Color palettes',
    'panel.brandFonts': 'Brand fonts', 'panel.logo': 'Logo',
    'panel.noBrandFonts': 'Select a text element, then click "Add brand font"',
    'panel.pagesCount': 'p',
    'rail.images': 'Images', 'rail.stickers': 'Stickers',
    'panel.images': 'Images', 'panel.masks': 'Image masks',
    'panel.imagePresets': 'Image presets', 'panel.searchStickers': 'Search stickers...',
    'panel.all': 'All', 'panel.noResults': 'No results',
    'panel.imageHint': 'Select an image on the page to see all controls (crop, masks, border, shadow, filters).',
    'btn.addFromDevice': 'Add image from device', 'btn.flipH': 'Flip H', 'btn.flipV': 'Flip V',
    'btn.centerCrop': 'Center crop',
    'f.mask': 'Mask', 'f.borderWidth': 'Border width', 'f.zoom': 'Crop zoom',
    'f.posX': 'Position X', 'f.posY': 'Position Y',
    'sec.crop': 'Crop & position', 'val.fill': 'Stretch',
    'preset.circle': 'Circle', 'preset.arch': 'Arch', 'preset.frame': 'Framed', 'preset.soft': 'Soft',
    'msg.uploadFirst': 'Upload an image first with "Add image from device"',

    /* ---------- status bar ---------- */
    'status.page': 'Page', 'status.of': 'of', 'status.noSelection': 'Nothing selected',
    'status.saved': 'Saved', 'status.saving': 'Saving...',

    /* ---------- context menu ---------- */
    'ctx.editText': 'Edit text', 'ctx.copy': 'Copy', 'ctx.duplicate': 'Duplicate', 'ctx.paste': 'Paste',
    'ctx.bringFront': 'Bring to front', 'ctx.sendBack': 'Send to back', 'ctx.lock': 'Lock element',
    'ctx.unlock': 'Unlock', 'ctx.hide': 'Hide', 'ctx.delete': 'Delete',
    'ctx.selectAll': 'Select all', 'ctx.addPage': 'Add page', 'ctx.fitScreen': 'Fit to screen',
    'ctx.replaceImage': 'Replace image', 'ctx.flipH': 'Flip horizontal', 'ctx.flipV': 'Flip vertical',
    'ctx.centerCrop': 'Center crop', 'ctx.clearMask': 'Clear mask', 'ctx.maskCircle': 'Circle mask',

    /* ---------- checkboxes / hints ---------- */
    'chk.showMargins': 'Show margins', 'chk.showSafe': 'Show safe area',
    'chk.showBleed': 'Show bleed line', 'chk.showGrid': 'Show grid',
    'msg.multiSelected': 'Selected', 'msg.elements': 'elements',
    'msg.multiHint': 'You can move them, change color or delete.',
    'f.chartDataPh': 'Comma separated values: 30, 55, 40',

    /* ---------- units ---------- */
    'unit.mm': 'mm', 'unit.px': 'px', 'unit.pt': 'pt', 'unit.element': 'element',

    /* ---------- panels (extra) ---------- */
    'panel.lineTitle': 'Line', 'panel.chartTitle': 'Chart', 'panel.tableTitle': 'Table',
    'panel.imageTitle': 'Image', 'panel.elementCount': 'element',
    'hint.dblclick': 'Double click',
    'btn.dupCurrentPage': 'Duplicate current page',

    /* ---------- app messages ---------- */
    'msg.textAdded': 'Text added', 'msg.imageUploadFailed': 'Image upload failed',
    'msg.exportFailed': 'Export failed', 'msg.newProject': 'New project',
    'msg.projectOpened': 'Project opened', 'msg.invalidFile': 'Invalid file',
    'msg.noSavedProjects': 'No saved projects yet.',
    'msg.previewMode': 'Preview mode — press Esc to exit',
    'msg.designGenerated': 'Design generated',
    'msg.exportedProject': 'Project exported', 'msg.exportedSvg': 'SVG exported',
    'msg.exportedPdf': 'PDF exported', 'msg.exportedImages': 'Images exported',
    'msg.exportFailedDetail': 'Export failed: ',
    'status.elementSelected': 'element selected', 'status.elementsSelected': 'elements selected',

    /* ---------- export dialog ---------- */
    'export.format': 'Format', 'export.formatHint': 'Choose the final file format',
    'export.scope': 'Scope', 'export.scopeHint': 'All pages or current page only',
    'export.qualityHint': 'Pixels per mm — higher = sharper and heavier',
    'export.qNormal': 'Normal (2x)', 'export.qHigh': 'High (3x)',
    'export.qPrint': 'Print (4x)', 'export.qUltra': 'Ultra (6x)',
    'export.pdfDesc': 'PDF — print ready', 'export.pngDesc': 'PNG — image',
    'export.jpgDesc': 'JPG — image', 'export.svgDesc': 'SVG — vector',
    'export.jsonDesc': 'JSON — project',

    /* ---------- app / element names ---------- */
    'menu.fitWidth': 'Fit width', 'app.confirm': 'Confirm',
    'app.newHeading': 'New heading', 'app.typeHere': 'Type your text here...',
    'app.heading': 'Heading', 'app.text': 'Text', 'app.shape': 'Shape', 'app.line': 'Line',
    'app.icon': 'Icon', 'app.frame': 'Frame', 'app.table': 'Table',
    'app.chart': 'Chart', 'app.sticker': 'Sticker', 'app.image': 'Image',
    'app.col1': 'Title 1', 'app.col2': 'Title 2', 'app.col3': 'Title 3',
    'app.chartLabels': 'A,B,C,D,E', 'app.pagesSuffix': 'page',
    'app.open': 'Open', 'app.delete': 'Delete',

    /* ---------- ai panel ---------- */
    'ai.hello': 'Hi 👋 I am the design assistant.<br>Type your request and I will build the page: <strong>book</strong>, <strong>worksheet</strong>, <strong>magazine</strong>, <strong>report</strong> or <strong>slide</strong>.',
    'ai.suggest1': 'Design a book cover', 'ai.suggest2': 'Educational worksheet',
    'ai.suggest3': 'Magazine page', 'ai.suggest4': 'Business report',
    'ai.suggest5': 'Warm color palette',
    'ai.paletteReply': 'Here is a suggested color palette:',
    'ai.done': 'Design created on the current page ✅<br>You can edit any element or ask for another change.',
    'theme.primary': 'Primary color',

    /* ---------- ai generated content ---------- */
    'ai.newDesign': 'New design',
    'ai.genContent': 'This content was generated automatically from your request. You can edit or replace the text completely from the properties panel.\n\nUse the elements and templates to add more details.',
    'ai.genNote': 'Tip: you can drag any element and change its size and color.',
    'el.bg': 'Background', 'el.bar': 'Bar', 'el.title': 'Title', 'el.line': 'Line',
    'el.content': 'Content', 'el.card': 'Card', 'el.note': 'Note',

    /* ---------- template categories + app title ---------- */
    'cat.books': 'Books', 'cat.education': 'Education', 'cat.magazine': 'Magazines',
    'cat.business': 'Business', 'cat.presentation': 'Presentations', 'cat.basic': 'Basic',
    'app.title': 'Books Maker — Design Studio',

    /* ---------- page sizes / document ---------- */
    'size.square': 'Square (210×210)', 'size.slide': 'Slide 16:9', 'size.custom': 'Custom',
    'app.page': 'Page', 'app.untitled': 'Untitled document', 'app.copySuffix': ' (copy)',

    /* ---------- categories / page sizes / misc ---------- */
    'cat.books': 'Books', 'cat.education': 'Education', 'cat.magazine': 'Magazines',
    'cat.business': 'Business', 'cat.presentation': 'Presentations', 'cat.basic': 'Basic',
    'size.a4': 'A4 (210×297)', 'size.a5': 'A5 (148×210)', 'size.letter': 'Letter (216×279)',
    'size.square': 'Square (210×210)', 'size.slide': 'Slide 16:9', 'size.custom': 'Custom',
    'page.untitled': 'Untitled document', 'page.default': 'Page', 'page.copy': '(copy)',
    'val.custom': 'Custom', 'app.title': 'Books Maker — Design Studio',
    'app.colN': 'Column '
  };

  global.I18N_DICT = { ar: ar, en: en };
})(window);
