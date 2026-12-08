/* ===== Eagle Notes — notes model (CRUD, filter, search, sort) ===== */
(function (global) {
  'use strict';

  function uid() {
    return 'n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function now() { return Date.now(); }

  function stripHtml(html) {
    var d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function makeNote(patch) {
    var t = now();
    return Object.assign({
      id: uid(),
      title: '',
      html: '',
      folderId: null,
      tags: [],
      color: null,
      pinned: false,
      fav: false,
      trashed: false,
      createdAt: t,
      updatedAt: t
    }, patch || {});
  }

  var Notes = {
    stripHtml: stripHtml,
    makeNote: makeNote,

    get: function (id) {
      return Store.notes.find(function (n) { return n.id === id; }) || null;
    },

    create: function (patch) {
      var n = makeNote(patch);
      Store.notes.unshift(n);
      Store.save('notes');
      return n;
    },

    update: function (id, patch, touch) {
      var n = Notes.get(id);
      if (!n) return null;
      Object.assign(n, patch);
      if (touch !== false) n.updatedAt = now();
      Store.save('notes');
      return n;
    },

    togglePin: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      n.pinned = !n.pinned;
      n.updatedAt = now();
      Store.save('notes');
    },

    toggleFav: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      n.fav = !n.fav;
      n.updatedAt = now();
      Store.save('notes');
    },

    trash: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      n.trashed = true;
      n.pinned = false;
      n.updatedAt = now();
      Store.save('notes');
    },

    restore: function (id) {
      var n = Notes.get(id);
      if (!n) return;
      n.trashed = false;
      n.updatedAt = now();
      Store.save('notes');
    },

    destroy: function (id) {
      var list = Store.notes;
      var i = list.findIndex(function (n) { return n.id === id; });
      if (i > -1) list.splice(i, 1);
      Store.save('notes');
    },

    emptyTrash: function () {
      var keep = Store.notes.filter(function (n) { return !n.trashed; });
      Store.notes.length = 0;
      keep.forEach(function (n) { Store.notes.push(n); });
      Store.save('notes');
    },

    /* ---- filtering ---- */
    matches: function (n, ui) {
      if (ui.view === 'trash') {
        if (!n.trashed) return false;
      } else if (n.trashed) {
        return false;
      }
      if (ui.view === 'pinned' && !n.pinned) return false;
      if (ui.view === 'fav' && !n.fav) return false;
      if (ui.folderId && n.folderId !== ui.folderId) return false;
      if (ui.tag && (n.tags || []).indexOf(ui.tag) === -1) return false;
      if (ui.query) {
        var q = ui.query.toLowerCase();
        var hay = ((n.title || '') + ' ' + stripHtml(n.html) + ' ' + (n.tags || []).join(' ')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    },

    list: function () {
      var ui = Store.ui;
      var sort = Store.settings.sort || 'updated';
      var out = Store.notes.filter(function (n) { return Notes.matches(n, ui); });

      out.sort(function (a, b) {
        if (ui.view !== 'trash' && a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sort === 'title') {
          return (a.title || '').localeCompare(b.title || '', 'ar');
        }
        if (sort === 'created') return b.createdAt - a.createdAt;
        return b.updatedAt - a.updatedAt;
      });
      return out;
    },

    counts: function () {
      var c = { all: 0, pinned: 0, fav: 0, trash: 0 };
      Store.notes.forEach(function (n) {
        if (n.trashed) { c.trash++; return; }
        c.all++;
        if (n.pinned) c.pinned++;
        if (n.fav) c.fav++;
      });
      return c;
    },

    /* ---- export ---- */
    toMarkdown: function (n) {
      var body = (n.html || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|h1|h2|h3|li|blockquote|pre)>/gi, '\n')
        .replace(/<li[^>]*>/gi, '- ')
        .replace(/<h1[^>]*>/gi, '# ')
        .replace(/<h2[^>]*>/gi, '## ')
        .replace(/<h3[^>]*>/gi, '### ')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      return '# ' + (n.title || 'Untitled') + '\n\n' + body + '\n';
    },

    toText: function (n) {
      return (n.title ? n.title + '\n\n' : '') + stripHtml(n.html);
    }
  };

  global.Notes = Notes;
})(window);
