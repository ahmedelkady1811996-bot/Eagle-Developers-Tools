/* ===== Eagle Notes — i18n (Arabic / English) ===== */
(function (global) {
  'use strict';

  var dict = {
    ar: {
      brandSub: 'ملاحظات ذكية',
      newNote: 'ملاحظة جديدة',
      allNotes: 'كل الملاحظات',
      pinned: 'المثبتة',
      favorites: 'المفضلة',
      trash: 'المهملات',
      folders: 'المجلدات',
      tags: 'الوسوم',
      searchPh: 'ابحث في الملاحظات…',
      sortUpdated: 'آخر تعديل',
      sortCreated: 'تاريخ الإنشاء',
      sortTitle: 'العنوان',
      emptyList: 'لا توجد ملاحظات بعد',
      welcome: 'مرحبًا بك في Eagle Notes',
      welcomeSub: 'اختر ملاحظة أو أنشئ واحدة جديدة',
      blkP: 'نص',
      blkH1: 'عنوان 1',
      blkH2: 'عنوان 2',
      blkH3: 'عنوان 3',
      blkQuote: 'اقتباس',
      blkCode: 'كود',
      cancel: 'إلغاء',
      ok: 'موافق',
      titlePh: 'عنوان الملاحظة',
      bodyPh: 'ابدأ الكتابة…',
      saved: 'تم الحفظ',
      saving: 'جارٍ الحفظ…',
      deleted: 'تم نقل الملاحظة للمهملات',
      restored: 'تم استرجاع الملاحظة',
      destroyed: 'تم الحذف نهائيًا',
      pinnedMsg: 'تم التثبيت',
      unpinnedMsg: 'تم إلغاء التثبيت',
      favMsg: 'أضيفت للمفضلة',
      unfavMsg: 'أزيلت من المفضلة',
      newFolder: 'اسم المجلد الجديد',
      newTag: 'اسم الوسم الجديد',
      folderAdded: 'تم إنشاء المجلد',
      tagAdded: 'تم إضافة الوسم',
      confirmDelete: 'حذف الملاحظة نهائيًا؟',
      confirmEmptyTrash: 'تفريغ سلة المهملات بالكامل؟',
      emptyTrash: 'تفريغ المهملات',
      sketch: 'رسم',
      sketchTitle: 'لوحة الرسم',
      clear: 'مسح',
      insert: 'إدراج',
      close: 'إغلاق',
      size: 'الحجم',
      linkPrompt: 'أدخل الرابط',
      exported: 'تم تصدير الملف',
      noNotes: 'لا توجد ملاحظات للتصدير',
      words: 'كلمة',
      chars: 'حرف',
      updated: 'آخر تعديل',
      created: 'أُنشئت',
      untitled: 'بدون عنوان',
      note: 'ملاحظة',
      notes: 'ملاحظات',
      folder: 'مجلد',
      tag: 'وسم',
      allFolders: 'الكل',
      allTags: 'الكل',
      restore: 'استرجاع',
      deleteForever: 'حذف نهائي',
      emptyTrashBtn: 'تفريغ',
      exportMd: 'تصدير Markdown',
      exportTxt: 'تصدير نص',
      exportJson: 'نسخة احتياطية JSON',
      importJson: 'استيراد نسخة',
      themeDark: 'ليلي',
      themeLight: 'نهاري',
      langLabel: 'EN',
      dirLabel: 'LTR',
      checklist: 'قائمة مهام',
      addedImage: 'تم إدراج الصورة',
      nothingSelected: 'اختر ملاحظة أولًا'
    },
    en: {
      brandSub: 'Smart notes',
      newNote: 'New note',
      allNotes: 'All notes',
      pinned: 'Pinned',
      favorites: 'Favorites',
      trash: 'Trash',
      folders: 'Folders',
      tags: 'Tags',
      searchPh: 'Search notes…',
      sortUpdated: 'Last edited',
      sortCreated: 'Date created',
      sortTitle: 'Title',
      emptyList: 'No notes yet',
      welcome: 'Welcome to Eagle Notes',
      welcomeSub: 'Pick a note or create a new one',
      blkP: 'Text',
      blkH1: 'Heading 1',
      blkH2: 'Heading 2',
      blkH3: 'Heading 3',
      blkQuote: 'Quote',
      blkCode: 'Code',
      cancel: 'Cancel',
      ok: 'OK',
      titlePh: 'Note title',
      bodyPh: 'Start writing…',
      saved: 'Saved',
      saving: 'Saving…',
      deleted: 'Note moved to trash',
      restored: 'Note restored',
      destroyed: 'Deleted permanently',
      pinnedMsg: 'Pinned',
      unpinnedMsg: 'Unpinned',
      favMsg: 'Added to favorites',
      unfavMsg: 'Removed from favorites',
      newFolder: 'New folder name',
      newTag: 'New tag name',
      folderAdded: 'Folder created',
      tagAdded: 'Tag added',
      confirmDelete: 'Delete this note permanently?',
      confirmEmptyTrash: 'Empty the whole trash?',
      emptyTrash: 'Empty trash',
      sketch: 'Sketch',
      sketchTitle: 'Sketch pad',
      clear: 'Clear',
      insert: 'Insert',
      close: 'Close',
      size: 'Size',
      linkPrompt: 'Enter the URL',
      exported: 'File exported',
      noNotes: 'No notes to export',
      words: 'words',
      chars: 'chars',
      updated: 'Updated',
      created: 'Created',
      untitled: 'Untitled',
      note: 'note',
      notes: 'notes',
      folder: 'folder',
      tag: 'tag',
      allFolders: 'All',
      allTags: 'All',
      restore: 'Restore',
      deleteForever: 'Delete forever',
      emptyTrashBtn: 'Empty',
      exportMd: 'Export Markdown',
      exportTxt: 'Export text',
      exportJson: 'JSON backup',
      importJson: 'Import backup',
      themeDark: 'Dark',
      themeLight: 'Light',
      langLabel: 'ع',
      dirLabel: 'RTL',
      checklist: 'Checklist',
      addedImage: 'Image inserted',
      nothingSelected: 'Select a note first'
    }
  };

  var I18N = {
    lang: 'ar',

    t: function (key) {
      var d = dict[I18N.lang] || dict.ar;
      return d[key] != null ? d[key] : (dict.ar[key] != null ? dict.ar[key] : key);
    },

    setLang: function (lang) {
      I18N.lang = dict[lang] ? lang : 'ar';
      I18N.apply();
    },

    apply: function () {
      var lang = I18N.lang;
      document.documentElement.lang = lang;

      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-i18n');
        var v = I18N.t(k);
        if (v) el.textContent = v;
      });

      document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
        var k = el.getAttribute('data-i18n-ph');
        var v = I18N.t(k);
        if (v) el.setAttribute('placeholder', v);
      });

      var title = document.getElementById('noteTitle');
      if (title) title.setAttribute('placeholder', I18N.t('titlePh'));
      var ed = document.getElementById('editor');
      if (ed) ed.setAttribute('data-ph', I18N.t('bodyPh'));

      var langBtn = document.getElementById('btnLang');
      if (langBtn) langBtn.textContent = I18N.t('langLabel');
      var dirBtn = document.getElementById('btnDir');
      if (dirBtn) dirBtn.textContent = I18N.t('dirLabel');
    }
  };

  global.I18N = I18N;
})(window);
