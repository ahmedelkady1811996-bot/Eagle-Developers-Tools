/* ===== Eagle Notes — persistence + app state ===== */
(function (global) {
  'use strict';

  var KEY = 'eagle.notes.v1';
  var SETTINGS_KEY = 'eagle.notes.settings.v1';

  var defaults = {
    notes: [],
    folders: [
      { id: 'f-work', name: 'عمل', color: '#0ea5e9' },
      { id: 'f-personal', name: 'شخصي', color: '#22c55e' },
      { id: 'f-ideas', name: 'أفكار', color: '#f59e0b' }
    ],
    tags: ['مهم', 'اجتماع', 'تسوق', 'فكرة']
  };

  var settingsDefaults = {
    theme: 'dark',
    lang: 'ar',
    dir: 'rtl',
    sort: 'updated',
    viewMode: 'list'
  };

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      var v = JSON.parse(raw);
      return v && typeof v === 'object' ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function read(key, fallback) {
    try { return safeParse(localStorage.getItem(key), fallback); }
    catch (e) { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  var data = read(KEY, null);
  if (!data) {
    data = JSON.parse(JSON.stringify(defaults));
    write(KEY, data);
  }
  if (!Array.isArray(data.notes)) data.notes = [];
  if (!Array.isArray(data.folders)) data.folders = defaults.folders.slice();
  if (!Array.isArray(data.tags)) data.tags = defaults.tags.slice();

  var settings = Object.assign({}, settingsDefaults, read(SETTINGS_KEY, {}));

  /* ---- runtime UI state (not persisted) ---- */
  var ui = {
    view: 'all',          // all | pinned | fav | trash
    folderId: null,
    tag: null,
    query: '',
    activeId: null
  };

  var listeners = [];

  function emit(reason) {
    listeners.forEach(function (fn) {
      try { fn(reason); } catch (e) { console.error(e); }
    });
  }

  var Store = {
    /* ---- data access ---- */
    get notes() { return data.notes; },
    get folders() { return data.folders; },
    get tags() { return data.tags; },
    get settings() { return settings; },
    get ui() { return ui; },

    subscribe: function (fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (f) { return f !== fn; });
      };
    },

    save: function (reason) {
      write(KEY, data);
      emit(reason || 'save');
    },

    saveSettings: function () {
      write(SETTINGS_KEY, settings);
      emit('settings');
    },

    setSetting: function (k, v) {
      settings[k] = v;
      Store.saveSettings();
    },

    setUI: function (patch, reason) {
      Object.assign(ui, patch);
      emit(reason || 'ui');
    },

    /* ---- folders / tags ---- */
    addFolder: function (name, color) {
      var f = {
        id: 'f-' + Date.now().toString(36),
        name: name,
        color: color || '#0ea5e9'
      };
      data.folders.push(f);
      Store.save('folders');
      return f;
    },

    removeFolder: function (id) {
      data.folders = data.folders.filter(function (f) { return f.id !== id; });
      data.notes.forEach(function (n) {
        if (n.folderId === id) n.folderId = null;
      });
      if (ui.folderId === id) ui.folderId = null;
      Store.save('folders');
    },

    addTag: function (name) {
      name = String(name || '').trim();
      if (!name) return null;
      if (data.tags.indexOf(name) === -1) data.tags.push(name);
      Store.save('tags');
      return name;
    },

    removeTag: function (name) {
      data.tags = data.tags.filter(function (t) { return t !== name; });
      data.notes.forEach(function (n) {
        if (Array.isArray(n.tags)) {
          n.tags = n.tags.filter(function (t) { return t !== name; });
        }
      });
      if (ui.tag === name) ui.tag = null;
      Store.save('tags');
    },

    /* ---- reset ---- */
    resetAll: function () {
      data = JSON.parse(JSON.stringify(defaults));
      Store.save('reset');
    }
  };

  global.Store = Store;
})(window);
