/* ===== Eagle Notes — sidebar (views, folders, tags) ===== */
(function (global) {
  'use strict';

  var Sidebar = {
    init: function () {
      var nav = document.getElementById('navViews');
      if (nav) {
        nav.addEventListener('click', function (e) {
          var btn = e.target.closest('.nav-item');
          if (!btn) return;
          Store.setUI({ view: btn.dataset.view, folderId: null, tag: null }, 'view');
          App.closeSidebar();
        });
      }

      var addFolder = document.getElementById('btnAddFolder');
      if (addFolder) {
        addFolder.addEventListener('click', function () {
          App.prompt(I18N.t('newFolder'), '', function (name) {
            if (!name) return;
            var colors = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#2dd4bf'];
            var c = colors[Store.folders.length % colors.length];
            Store.addFolder(name, c);
            App.toast(I18N.t('folderAdded'));
          });
        });
      }

      var addTag = document.getElementById('btnAddTag');
      if (addTag) {
        addTag.addEventListener('click', function () {
          App.prompt(I18N.t('newTag'), '', function (name) {
            if (!name) return;
            Store.addTag(name);
            App.toast(I18N.t('tagAdded'));
          });
        });
      }

      var closeBtn = document.getElementById('btnCloseSidebar');
      if (closeBtn) closeBtn.addEventListener('click', App.closeSidebar);

      var openBtn = document.getElementById('btnOpenSidebar');
      if (openBtn) {
        openBtn.addEventListener('click', function () {
          document.getElementById('app').classList.add('side-open');
        });
      }

      Sidebar.render();
    },

    render: function () {
      var ui = Store.ui;
      var counts = Notes.counts();

      document.querySelectorAll('.nav-item').forEach(function (b) {
        b.classList.toggle('active', b.dataset.view === ui.view && !ui.folderId && !ui.tag);
      });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        var k = el.getAttribute('data-count');
        el.textContent = counts[k] != null ? counts[k] : 0;
      });

      Sidebar.renderFolders();
      Sidebar.renderTags();
    },

    renderFolders: function () {
      var box = document.getElementById('folderList');
      if (!box) return;
      var ui = Store.ui;
      box.innerHTML = '';

      var all = document.createElement('button');
      all.className = 'chip' + (!ui.folderId ? ' active' : '');
      all.textContent = I18N.t('allFolders');
      all.addEventListener('click', function () {
        Store.setUI({ folderId: null, view: 'all' }, 'folder');
      });
      box.appendChild(all);

      Store.folders.forEach(function (f) {
        var chip = document.createElement('button');
        chip.className = 'chip' + (ui.folderId === f.id ? ' active' : '');
        chip.innerHTML = '<span class="dot" style="background:' + f.color + '"></span>' +
          '<span class="nm"></span><span class="x">✕</span>';
        chip.querySelector('.nm').textContent = f.name;
        chip.addEventListener('click', function (e) {
          if (e.target.classList.contains('x')) {
            Store.removeFolder(f.id);
            return;
          }
          Store.setUI({ folderId: f.id, view: 'all', tag: null }, 'folder');
        });
        box.appendChild(chip);
      });
    },

    renderTags: function () {
      var box = document.getElementById('tagList');
      if (!box) return;
      var ui = Store.ui;
      box.innerHTML = '';

      var all = document.createElement('button');
      all.className = 'chip' + (!ui.tag ? ' active' : '');
      all.textContent = I18N.t('allTags');
      all.addEventListener('click', function () {
        Store.setUI({ tag: null }, 'tag');
      });
      box.appendChild(all);

      Store.tags.forEach(function (t) {
        var chip = document.createElement('button');
        chip.className = 'chip' + (ui.tag === t ? ' active' : '');
        chip.innerHTML = '<span class="nm"></span><span class="x">✕</span>';
        chip.querySelector('.nm').textContent = '#' + t;
        chip.addEventListener('click', function (e) {
          if (e.target.classList.contains('x')) {
            Store.removeTag(t);
            return;
          }
          Store.setUI({ tag: t, view: 'all', folderId: null }, 'tag');
        });
        box.appendChild(chip);
      });
    }
  };

  global.Sidebar = Sidebar;
})(window);
