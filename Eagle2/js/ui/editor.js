/* ===== Eagle Notes — editor (rich text, autosave, actions) ===== */
(function (global) {
  'use strict';

  var COLORS = ['#e8eef7', '#2dd4bf', '#0ea5e9', '#f59e0b', '#ef4444', '#a855f7', '#22c55e'];
  var colorIdx = 0;

  var Editor = {
    currentId: null,
    timer: null,

    init: function () {
      var title = document.getElementById('noteTitle');
      var body = document.getElementById('editor');

      if (title) {
        title.addEventListener('input', function () {
          Editor.scheduleSave();
          Editor.updateMeta();
        });
      }

      if (body) {
        body.addEventListener('input', function () {
          Editor.scheduleSave();
          Editor.updateMeta();
        });
        body.addEventListener('click', function (e) {
          var box = e.target.closest('.chk input');
          if (box) {
            var row = box.closest('.chk');
            if (row) row.classList.toggle('done', box.checked);
            Editor.scheduleSave();
          }
        });
        body.addEventListener('keydown', function (e) {
          if (e.key === 'Tab') {
            e.preventDefault();
            document.execCommand('insertText', false, '    ');
          }
        });
      }

      var toolbar = document.getElementById('toolbar');
      if (toolbar) {
        toolbar.addEventListener('mousedown', function (e) {
          if (e.target.closest('.tb')) e.preventDefault();
        });
        toolbar.addEventListener('click', function (e) {
          var btn = e.target.closest('.tb');
          if (!btn) return;
          Editor.command(btn.dataset.cmd);
        });
      }

      var block = document.getElementById('blockSelect');
      if (block) {
        block.addEventListener('change', function () {
          Editor.focus();
          document.execCommand('formatBlock', false, block.value);
          Editor.scheduleSave();
        });
      }

      var pin = document.getElementById('btnPin');
      if (pin) pin.addEventListener('click', function () {
        if (!Editor.currentId) return;
        Notes.togglePin(Editor.currentId);
        var n = Notes.get(Editor.currentId);
        App.toast(n && n.pinned ? I18N.t('pinnedMsg') : I18N.t('unpinnedMsg'));
        Editor.syncFlags();
      });

      var fav = document.getElementById('btnFav');
      if (fav) fav.addEventListener('click', function () {
        if (!Editor.currentId) return;
        Notes.toggleFav(Editor.currentId);
        var n = Notes.get(Editor.currentId);
        App.toast(n && n.fav ? I18N.t('favMsg') : I18N.t('unfavMsg'));
        Editor.syncFlags();
      });

      var del = document.getElementById('btnDelete');
      if (del) del.addEventListener('click', function () {
        if (!Editor.currentId) return;
        var n = Notes.get(Editor.currentId);
        if (!n) return;
        if (n.trashed) {
          App.confirm(I18N.t('confirmDelete'), function () {
            Notes.destroy(n.id);
            Editor.close();
            App.toast(I18N.t('destroyed'));
          });
        } else {
          Notes.trash(n.id);
          Editor.close();
          App.toast(I18N.t('deleted'));
        }
      });

      var exp = document.getElementById('btnExport');
      if (exp) exp.addEventListener('click', function () {
        if (!Editor.currentId) return;
        App.exportNote(Editor.currentId);
      });

      var img = document.getElementById('btnImage');
      var file = document.getElementById('fileImage');
      if (img && file) {
        img.addEventListener('click', function () { file.click(); });
        file.addEventListener('change', function () {
          var f = file.files && file.files[0];
          if (!f) return;
          var reader = new FileReader();
          reader.onload = function () {
            Editor.focus();
            document.execCommand('insertHTML', false,
              '<img src="' + reader.result + '" alt="">');
            Editor.scheduleSave();
            App.toast(I18N.t('addedImage'));
          };
          reader.readAsDataURL(f);
          file.value = '';
        });
      }

      var sketch = document.getElementById('btnSketch');
      if (sketch) sketch.addEventListener('click', function () {
        if (!Editor.currentId) return;
        Draw.open(function (dataUrl) {
          Editor.focus();
          document.execCommand('insertHTML', false,
            '<img src="' + dataUrl + '" alt="sketch">');
          Editor.scheduleSave();
        });
      });

      var newBtn = document.getElementById('btnNew2');
      if (newBtn) newBtn.addEventListener('click', function () { App.newNote(); });
    },

    focus: function () {
      var body = document.getElementById('editor');
      if (body) body.focus();
    },

    command: function (cmd) {
      Editor.focus();
      switch (cmd) {
        case 'hilite':
          document.execCommand('hiliteColor', false, 'rgba(245,158,11,.45)');
          break;
        case 'foreColor':
          colorIdx = (colorIdx + 1) % COLORS.length;
          document.execCommand('foreColor', false, COLORS[colorIdx]);
          break;
        case 'checklist':
          document.execCommand('insertHTML', false,
            '<div class="chk"><input type="checkbox"><span>مهمة جديدة</span></div><p><br></p>');
          break;
        case 'hr':
          document.execCommand('insertHorizontalRule');
          break;
        case 'createLink':
          App.prompt(I18N.t('linkPrompt'), 'https://', function (url) {
            if (url) document.execCommand('createLink', false, url);
          });
          return;
        default:
          document.execCommand(cmd, false, null);
      }
      Editor.scheduleSave();
      Editor.syncToolbar();
    },

    syncToolbar: function () {
      ['bold', 'italic', 'underline', 'strikeThrough',
        'insertUnorderedList', 'insertOrderedList'].forEach(function (c) {
        var btn = document.querySelector('.tb[data-cmd="' + c + '"]');
        if (!btn) return;
        var on = false;
        try { on = document.queryCommandState(c); } catch (e) { on = false; }
        btn.classList.toggle('active', !!on);
      });
    },

    syncFlags: function () {
      var n = Editor.currentId ? Notes.get(Editor.currentId) : null;
      var pin = document.getElementById('btnPin');
      var fav = document.getElementById('btnFav');
      if (pin) pin.classList.toggle('on', !!(n && n.pinned));
      if (fav) fav.classList.toggle('on', !!(n && n.fav));
    },

    open: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      Editor.flush();
      Editor.currentId = id;
      Store.setUI({ activeId: id }, 'active');

      var wrap = document.getElementById('editorWrap');
      var empty = document.getElementById('editorEmpty');
      if (wrap) wrap.hidden = false;
      if (empty) empty.hidden = true;

      var title = document.getElementById('noteTitle');
      var body = document.getElementById('editor');
      if (title) title.value = n.title || '';
      if (body) body.innerHTML = n.html || '';

      Editor.syncFlags();
      Editor.updateMeta();
      Editor.setSaveState('saved');

      var app = document.getElementById('app');
      if (app) app.classList.add('show-editor');
      if (window.innerWidth > 760) Editor.focus();
    },

    close: function () {
      Editor.flush();
      Editor.currentId = null;
      Store.setUI({ activeId: null }, 'active');
      var wrap = document.getElementById('editorWrap');
      var empty = document.getElementById('editorEmpty');
      if (wrap) wrap.hidden = true;
      if (empty) empty.hidden = false;
      var app = document.getElementById('app');
      if (app) app.classList.remove('show-editor');
    },

    scheduleSave: function () {
      if (!Editor.currentId) return;
      Editor.setSaveState('saving');
      clearTimeout(Editor.timer);
      Editor.timer = setTimeout(function () { Editor.flush(); }, 420);
    },

    flush: function () {
      if (!Editor.currentId) return;
      var n = Notes.get(Editor.currentId);
      if (!n) return;
      var title = document.getElementById('noteTitle');
      var body = document.getElementById('editor');
      var t = title ? title.value : '';
      var h = body ? body.innerHTML : '';
      if (n.title === t && n.html === h) {
        Editor.setSaveState('saved');
        return;
      }
      Notes.update(Editor.currentId, { title: t, html: h });
      Editor.setSaveState('saved');
    },

    setSaveState: function (state) {
      var el = document.getElementById('saveState');
      if (!el) return;
      el.classList.toggle('saving', state === 'saving');
      el.textContent = state === 'saving' ? '…' : '✓';
      el.title = state === 'saving' ? I18N.t('saving') : I18N.t('saved');
    },

    updateMeta: function () {
      var el = document.getElementById('noteMeta');
      if (!el) return;
      var n = Editor.currentId ? Notes.get(Editor.currentId) : null;
      var body = document.getElementById('editor');
      var text = body ? (body.textContent || '').trim() : '';
      var words = text ? text.split(/\s+/).length : 0;
      var chars = text.length;
      var parts = [words + ' ' + I18N.t('words'), chars + ' ' + I18N.t('chars')];
      if (n) parts.push(I18N.t('updated') + ': ' + List.fmtDate(n.updatedAt));
      el.textContent = parts.join(' · ');
    }
  };

  global.Editor = Editor;
})(window);
