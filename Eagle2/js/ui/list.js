/* ===== Eagle Notes — notes list rendering ===== */
(function (global) {
  'use strict';

  function fmtDate(ts) {
    var d = new Date(ts);
    var now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    if (sameDay) return hh + ':' + mm;
    var diff = (now - d) / 86400000;
    if (diff < 7) {
      var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      if (I18N.lang === 'en') {
        days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      }
      return days[d.getDay()];
    }
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2);
  }

  var List = {
    init: function () {
      var search = document.getElementById('search');
      if (search) {
        var timer = null;
        search.addEventListener('input', function () {
          clearTimeout(timer);
          var v = search.value;
          timer = setTimeout(function () {
            Store.setUI({ query: v.trim() }, 'query');
          }, 140);
        });
      }

      var clear = document.getElementById('btnClearSearch');
      if (clear) {
        clear.addEventListener('click', function () {
          if (search) search.value = '';
          Store.setUI({ query: '' }, 'query');
        });
      }

      var sort = document.getElementById('sortBy');
      if (sort) {
        sort.value = Store.settings.sort || 'updated';
        sort.addEventListener('change', function () {
          Store.setSetting('sort', sort.value);
        });
      }

      var vm = document.getElementById('btnViewMode');
      if (vm) {
        vm.addEventListener('click', function () {
          var next = Store.settings.viewMode === 'grid' ? 'list' : 'grid';
          Store.setSetting('viewMode', next);
          List.render();
        });
      }

      var back = document.getElementById('btnBackList');
      if (back) {
        back.addEventListener('click', function () {
          document.getElementById('app').classList.remove('show-editor');
        });
      }

      List.render();
    },

    render: function () {
      var box = document.getElementById('notesList');
      var empty = document.getElementById('listEmpty');
      if (!box) return;

      var items = Notes.list();
      var ui = Store.ui;
      box.innerHTML = '';
      box.classList.toggle('grid', Store.settings.viewMode === 'grid');

      if (empty) empty.hidden = items.length > 0;

      items.forEach(function (n) {
        box.appendChild(List.card(n, ui.activeId === n.id));
      });
    },

    card: function (n, active) {
      var el = document.createElement('div');
      el.className = 'note-card' + (active ? ' active' : '');
      el.dataset.id = n.id;

      var folder = Store.folders.find(function (f) { return f.id === n.folderId; });
      var color = n.color || (folder ? folder.color : null);
      if (color) {
        var bar = document.createElement('span');
        bar.className = 'nc-color';
        bar.style.background = color;
        el.appendChild(bar);
      }

      var top = document.createElement('div');
      top.className = 'nc-top';

      var title = document.createElement('div');
      title.className = 'nc-title';
      title.textContent = n.title || I18N.t('untitled');
      top.appendChild(title);

      var flags = document.createElement('div');
      flags.className = 'nc-flags';
      if (n.pinned) flags.textContent += '📌';
      if (n.fav) flags.textContent += '⭐';
      top.appendChild(flags);
      el.appendChild(top);

      var prev = document.createElement('div');
      prev.className = 'nc-prev';
      var text = Notes.stripHtml(n.html);
      prev.textContent = text || '—';
      el.appendChild(prev);

      var foot = document.createElement('div');
      foot.className = 'nc-foot';

      if (n.tags && n.tags.length) {
        var tg = document.createElement('span');
        tg.className = 'nc-tag';
        tg.textContent = '#' + n.tags[0] + (n.tags.length > 1 ? ' +' + (n.tags.length - 1) : '');
        foot.appendChild(tg);
      }

      var date = document.createElement('span');
      date.className = 'nc-date';
      date.textContent = fmtDate(n.updatedAt);
      foot.appendChild(date);
      el.appendChild(foot);

      el.addEventListener('click', function () {
        App.openNote(n.id);
      });

      el.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        App.noteMenu(n.id, e.clientX, e.clientY);
      });

      return el;
    },

    fmtDate: fmtDate
  };

  global.List = List;
})(window);
