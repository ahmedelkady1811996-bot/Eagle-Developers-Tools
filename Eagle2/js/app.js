/* ===== Eagle Notes — app bootstrap & wiring ===== */
(function (global) {
  'use strict';

  var toastTimer = null;

  var App = {
    init: function () {
      Theme.init();
      Sidebar.init();
      List.init();
      Editor.init();
      App.bindGlobal();
      App.seed();

      Store.subscribe(function (reason) {
        if (reason === 'settings') {
          Sidebar.render();
          List.render();
          return;
        }
        Sidebar.render();
        List.render();
        if (reason === 'notes' || reason === 'reset') {
          if (Editor.currentId && !Notes.get(Editor.currentId)) Editor.close();
          Editor.syncFlags();
        }
      });

      App.renderAll();
    },

    renderAll: function () {
      Sidebar.render();
      List.render();
      Editor.updateMeta();
    },

    bindGlobal: function () {
      var nb = document.getElementById('btnNew');
      if (nb) nb.addEventListener('click', function () { App.newNote(); });

      var th = document.getElementById('btnTheme');
      if (th) th.addEventListener('click', function () { Theme.toggleTheme(); });

      var lg = document.getElementById('btnLang');
      if (lg) lg.addEventListener('click', function () {
        Theme.toggleLang();
        App.renderAll();
      });

      var dr = document.getElementById('btnDir');
      if (dr) dr.addEventListener('click', function () { Theme.toggleDir(); });

      var ex = document.getElementById('btnExportAll');
      if (ex) ex.addEventListener('click', function () { App.exportAll(); });

      document.addEventListener('keydown', function (e) {
        var mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        if (e.key === 'n') { e.preventDefault(); App.newNote(); }
        if (e.key === 's') { e.preventDefault(); Editor.flush(); App.toast(I18N.t('saved')); }
        if (e.key === 'f') {
          e.preventDefault();
          var s = document.getElementById('search');
          if (s) s.focus();
        }
      });

      window.addEventListener('beforeunload', function () { Editor.flush(); });

      var modal = document.getElementById('modal');
      if (modal) {
        modal.addEventListener('click', function (e) {
          if (e.target === modal) App.closeModal();
        });
      }
    },

    seed: function () {
      if (Store.notes.length) return;
      var html = '<h2>مرحبًا 👋</h2>' +
        '<p>دي نسخة أقوى من Samsung Notes — كل حاجة شغالة على جهازك بدون إنترنت.</p>' +
        '<ul><li>محرر نصوص غني (عناوين، قوائم، اقتباس، كود)</li>' +
        '<li>رسم باليد ✏️ وإدراج صور 🖼️</li>' +
        '<li>مجلدات ووسوم وبحث فوري</li>' +
        '<li>تثبيت 📌 ومفضلة ⭐ وسلة مهملات 🗑️</li>' +
        '<li>تصدير Markdown / نص / نسخة احتياطية</li>' +
        '<li>وضع ليلي ونهاري + عربي/إنجليزي + RTL/LTR</li></ul>' +
        '<p>اضغط <b>Ctrl + N</b> لملاحظة جديدة.</p>';
      Notes.create({
        title: 'ابدأ من هنا',
        html: html,
        pinned: true,
        tags: ['مهم']
      });
    },

    newNote: function () {
      var n = Notes.create({
        title: '',
        html: '',
        folderId: Store.ui.folderId || null,
        tags: Store.ui.tag ? [Store.ui.tag] : []
      });
      App.openNote(n.id);
      var t = document.getElementById('noteTitle');
      if (t) t.focus();
    },

    openNote: function (id) {
      Editor.open(id);
      List.render();
      Sidebar.render();
    },

    closeSidebar: function () {
      var app = document.getElementById('app');
      if (app) app.classList.remove('side-open');
    },

    toast: function (msg) {
      var el = document.getElementById('toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
    },

    /* ---- modal helpers ---- */
    prompt: function (title, value, cb) {
      var modal = document.getElementById('modal');
      var mt = document.getElementById('modalTitle');
      var mi = document.getElementById('modalInput');
      var ok = document.getElementById('modalOk');
      var cancel = document.getElementById('modalCancel');
      if (!modal || !mt || !mi || !ok || !cancel) return;

      mt.textContent = title;
      mi.value = value || '';
      modal.hidden = false;
      setTimeout(function () { mi.focus(); mi.select(); }, 30);

      function done(accept) {
        App.closeModal();
        ok.onclick = null;
        cancel.onclick = null;
        mi.onkeydown = null;
        if (accept) cb(mi.value.trim());
      }

      ok.onclick = function () { done(true); };
      cancel.onclick = function () { done(false); };
      mi.onkeydown = function (e) {
        if (e.key === 'Enter') done(true);
        if (e.key === 'Escape') done(false);
      };
    },

    confirm: function (title, cb) {
      var modal = document.getElementById('modal');
      var mt = document.getElementById('modalTitle');
      var mi = document.getElementById('modalInput');
      var ok = document.getElementById('modalOk');
      var cancel = document.getElementById('modalCancel');
      if (!modal || !mt || !ok || !cancel) return;

      mt.textContent = title;
      if (mi) mi.style.display = 'none';
      modal.hidden = false;

      function done(accept) {
        App.closeModal();
        ok.onclick = null;
        cancel.onclick = null;
        if (accept) cb();
      }

      ok.onclick = function () { done(true); };
      cancel.onclick = function () { done(false); };
    },

    closeModal: function () {
      var modal = document.getElementById('modal');
      var mi = document.getElementById('modalInput');
      if (modal) modal.hidden = true;
      if (mi) mi.style.display = '';
    },

    /* ---- export ---- */
    download: function (name, text, mime) {
      var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      App.toast(I18N.t('exported'));
    },

    exportNote: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      var safe = (n.title || 'note').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 60);
      App.download(safe + '.md', Notes.toMarkdown(n), 'text/markdown;charset=utf-8');
    },

    exportAll: function () {
      var live = Store.notes.filter(function (n) { return !n.trashed; });
      if (!live.length) { App.toast(I18N.t('noNotes')); return; }
      var payload = {
        app: 'Eagle Notes',
        version: 1,
        exportedAt: new Date().toISOString(),
        folders: Store.folders,
        tags: Store.tags,
        notes: live
      };
      App.download('eagle-notes-backup.json', JSON.stringify(payload, null, 2), 'application/json');
    },

    /* ---- context menu ---- */
    noteMenu: function (id, x, y) {
      var old = document.getElementById('ctxMenu');
      if (old) old.remove();
      var n = Notes.get(id);
      if (!n) return;

      var menu = document.createElement('div');
      menu.id = 'ctxMenu';
      menu.style.cssText = 'position:fixed;z-index:95;background:var(--panel);border:1px solid var(--line);' +
        'border-radius:12px;padding:6px;box-shadow:var(--shadow);min-width:170px;font-size:13px';

      var items = [
        [n.pinned ? '📌 ' + I18N.t('unpinnedMsg') : '📌 ' + I18N.t('pinnedMsg'), function () {
          Notes.togglePin(id);
        }],
        [n.fav ? '⭐ ' + I18N.t('unfavMsg') : '⭐ ' + I18N.t('favMsg'), function () {
          Notes.toggleFav(id);
        }],
        ['⬇ ' + I18N.t('exportMd'), function () { App.exportNote(id); }],
        [n.trashed ? '♻ ' + I18N.t('restore') : '🗑 ' + I18N.t('trash'), function () {
          if (n.trashed) { Notes.restore(id); App.toast(I18N.t('restored')); }
          else { Notes.trash(id); App.toast(I18N.t('deleted')); }
        }]
      ];

      items.forEach(function (it) {
        var b = document.createElement('button');
        b.textContent = it[0];
        b.style.cssText = 'display:block;width:100%;text-align:start;padding:8px 10px;border-radius:8px;color:var(--ink)';
        b.addEventListener('mouseenter', function () { b.style.background = 'var(--panel2)'; });
        b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; });
        b.addEventListener('click', function () {
          menu.remove();
          it[1]();
        });
        menu.appendChild(b);
      });

      document.body.appendChild(menu);
      var r = menu.getBoundingClientRect();
      menu.style.left = Math.min(x, window.innerWidth - r.width - 10) + 'px';
      menu.style.top = Math.min(y, window.innerHeight - r.height - 10) + 'px';

      setTimeout(function () {
        document.addEventListener('click', function close() {
          menu.remove();
          document.removeEventListener('click', close);
        }, { once: true });
      }, 0);
    }
  };

  global.App = App;

  document.addEventListener('DOMContentLoaded', function () {
    try {
      App.init();
    } catch (err) {
      console.error('Eagle Notes boot failed:', err);
    }
  });
})(window);
