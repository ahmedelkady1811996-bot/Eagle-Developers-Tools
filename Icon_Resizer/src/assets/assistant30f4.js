/* NasrTech Assistant — the site helper.
   Deliberately NOT an LLM: a client-side matcher over assistant-index.json
   (tools, articles, and curated product answers). Zero per-message cost, zero
   servers, nothing to rate-limit or abuse, and it only says what we wrote.
   Same architecture as the Hamli in-app assistant, for the same reasons.

   The index loads lazily on first open, so pages pay nothing until the widget
   is actually used. */
(function () {
  'use strict';
  if (window.__nasrAssistant) return;
  window.__nasrAssistant = true;

  var INDEX_URL = '/assets/assistant-index.json?v=1';
  var index = null, loading = null;

  /* ---------- matching ---------- */

  var STOP = new RegExp('^(the|a|an|to|for|of|in|on|is|are|how|do|i|my|me|can|' +
    'you|what|which|and|or|it|with|without|online|free|please|want|need|help|' +
    'من|في|على|إلى|عن|هل|ما|ماذا|كيف|ازاي|إزاي|عايز|عاوز|محتاج|ممكن|لو|انا|أنا)$');

  function tokens(s) {
    return String(s || '').toLowerCase()
      .replace(/[ً-ٟ]/g, '')            // Arabic diacritics
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه')  // normalise common variants
      .replace(/[^\w؀-ۿ]+/g, ' ')
      .split(' ')
      .filter(function (w) { return w.length > 1 && !STOP.test(w); });
  }

  function score(qt, entry) {
    if (!entry._hay) {
      entry._hay = tokens(entry.t + ' ' + (entry.k || '') + ' ' + (entry.d || ''));
      entry._title = tokens(entry.t);
    }
    var s = 0, exact = 0;
    for (var i = 0; i < qt.length; i++) {
      var w = qt[i], hit = 0;
      for (var j = 0; j < entry._hay.length; j++) {
        var h = entry._hay[j];
        if (h === w) { hit = 2; break; }
        if (hit < 1 && (h.indexOf(w) === 0 || w.indexOf(h) === 0)) hit = 1;
      }
      if (hit === 2 && entry._title.indexOf(w) !== -1) hit = 3;   // title hits count extra
      if (hit >= 2) exact++;
      s += hit;
    }
    if (entry.g === 'answer') s *= 1.35;   // curated answers outrank listings on ties
    else if (entry.g === 'tool') s *= 1.15; // do-intent: prefer the tool over the article
    return { s: s, exact: exact };
  }

  function search(q, n) {
    var qt = tokens(q);
    if (!qt.length) return [];
    // A result must EXACTLY match at least half the query's meaningful words.
    // Prefix-only matches piled up enough score that nonsense queries surfaced
    // random articles instead of the honest "I don't know" fallback.
    var needExact = Math.max(1, Math.ceil(qt.length / 2));
    var scored = [];
    for (var i = 0; i < index.entries.length; i++) {
      var r = score(qt, index.entries[i]);
      if (r.s > 1.4 && r.exact >= needExact) scored.push([r.s, index.entries[i]]);
    }
    scored.sort(function (a, b) { return b[0] - a[0]; });
    return scored.slice(0, n || 4).map(function (p) { return p[1]; });
  }

  /* ---------- UI ---------- */

  var css = '#nask-fab{position:fixed;right:18px;bottom:18px;z-index:99990;width:54px;height:54px;' +
    'border-radius:50%;border:0;cursor:pointer;background:#0f7ae5;color:#fff;font-size:24px;' +
    'box-shadow:0 8px 24px rgba(15,122,229,.4);transition:transform .15s}' +
    '#nask-fab:hover{transform:scale(1.07)}' +
    '#nask-panel{position:fixed;right:18px;bottom:84px;z-index:99991;width:min(360px,calc(100vw - 36px));' +
    'height:min(480px,calc(100vh - 120px));background:#fff;color:#1a2332;border-radius:16px;' +
    'box-shadow:0 24px 64px rgba(0,0,0,.3);display:flex;flex-direction:column;overflow:hidden;' +
    'font:14px/1.5 system-ui,sans-serif}' +
    '#nask-head{background:#0f7ae5;color:#fff;padding:12px 16px;font-weight:700;display:flex;' +
    'justify-content:space-between;align-items:center}' +
    '#nask-head button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:2px 6px}' +
    '#nask-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.nask-m{max-width:88%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;word-wrap:break-word}' +
    '.nask-bot{background:#f0f4fa;align-self:flex-start;border-bottom-left-radius:4px}' +
    '.nask-user{background:#0f7ae5;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}' +
    '.nask-m a{color:#0f7ae5;font-weight:600;text-decoration:none}' +
    '.nask-m a:hover{text-decoration:underline}' +
    '.nask-card{display:block;border:1px solid #e3e9f2;border-radius:10px;padding:8px 10px;margin-top:6px;' +
    'text-decoration:none;color:inherit}' +
    '.nask-card b{color:#0f7ae5;display:block;font-size:13px}' +
    '.nask-card span{font-size:12px;color:#5b6472}' +
    '#nask-chips{padding:0 12px 8px;display:flex;flex-wrap:wrap;gap:6px}' +
    '.nask-chip{border:1px solid #cfd9e8;background:#fff;border-radius:999px;padding:5px 11px;' +
    'font-size:12.5px;cursor:pointer;color:#33415c}' +
    '.nask-chip:hover{border-color:#0f7ae5;color:#0f7ae5}' +
    '#nask-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #e8ecf3}' +
    '#nask-in{flex:1;border:1px solid #cfd9e8;border-radius:10px;padding:9px 12px;font:inherit;outline:0}' +
    '#nask-in:focus{border-color:#0f7ae5}' +
    '#nask-send{border:0;background:#0f7ae5;color:#fff;border-radius:10px;padding:0 14px;cursor:pointer;font-weight:700}' +
    '[dir=rtl] .nask-bot{align-self:flex-end;border-radius:12px 12px 4px 12px}' +
    '[dir=rtl] .nask-user{align-self:flex-start;border-radius:12px 12px 12px 4px}';

  var open = false, panel = null, log = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isArabic(s) { return /[؀-ۿ]/.test(s); }

  function botSay(htmlContent, rtl) {
    var m = document.createElement('div');
    m.className = 'nask-m nask-bot';
    if (rtl) m.dir = 'rtl';
    m.innerHTML = htmlContent;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function userSay(text) {
    var m = document.createElement('div');
    m.className = 'nask-m nask-user';
    if (isArabic(text)) m.dir = 'rtl';
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function cards(results) {
    return results.map(function (e) {
      return '<a class="nask-card" href="' + esc(e.u) + '"><b>' + esc(e.t) + '</b>' +
             (e.d ? '<span>' + esc(e.d) + '</span>' : '') + '</a>';
    }).join('');
  }

  function answer(q) {
    var ar = isArabic(q);
    if (!index) {
      botSay(ar ? 'ثانية واحدة…' : 'One second…', ar);
      loadIndex().then(function () { respond(q, ar); });
      return;
    }
    respond(q, ar);
  }

  function respond(q, ar) {
    var results = search(q, 4);
    if (!results.length) {
      botSay(ar
        ? 'ملقيتش إجابة مباشرة لدي. جرّب كلمات تانية، أو ابعت لصاحب الموقع مباشرة: <a href="mailto:support@nasrtech.dev">support@nasrtech.dev</a> — بيرد بنفسه.'
        : 'I could not find a direct answer for that. Try different words, or email the developer directly at <a href="mailto:support@nasrtech.dev">support@nasrtech.dev</a> — real replies, usually within a day.', ar);
      return;
    }
    var top = results[0];
    if (top.g === 'answer' && top.a) {
      var rest = results.slice(1).filter(function (e) { return e.g !== 'answer'; }).slice(0, 2);
      botSay(esc(top.a) + ' <a href="' + esc(top.u) + '">' + (ar ? 'التفاصيل ←' : 'More →') + '</a>' +
             (rest.length ? cards(rest) : ''), ar);
      return;
    }
    botSay((ar ? 'ده أقرب ما عندي:' : 'Here is what I have on that:') + cards(results), ar);
  }

  function loadIndex() {
    if (loading) return loading;
    loading = fetch(INDEX_URL).then(function (r) { return r.json(); })
      .then(function (j) { index = j; })
      .catch(function () { index = { entries: [] }; });
    return loading;
  }

  var CHIPS = [
    ['🖼️ Compress an image', 'compress image to 100kb'],
    ['📄 Scan documents', 'docflow scanner app'],
    ['🎬 AnimKit for Maya', 'animkit pricing'],
    ['🧰 All free tools', '__tools__'],
    ['✉️ Contact a human', 'contact support email'],
  ];

  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'nask-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'NasrTech assistant');
    panel.innerHTML =
      '<div id="nask-head"><span>NasrTech Assistant</span><button aria-label="Close">×</button></div>' +
      '<div id="nask-log"></div>' +
      '<div id="nask-chips"></div>' +
      '<form id="nask-form"><input id="nask-in" autocomplete="off" ' +
      'placeholder="Ask anything… اسأل بالعربي أو الإنجليزي"><button id="nask-send" type="submit">➤</button></form>';
    document.body.appendChild(panel);
    log = panel.querySelector('#nask-log');

    botSay('Hi! I can point you to the right free tool, answer questions about ' +
           '<a href="/animkit">AnimKit</a> and <a href="/docflow/">DocFlow</a>, ' +
           'or find a guide. What are you looking for?\n\nأهلًا! اسأل بالعربي لو تحب.');

    var chips = panel.querySelector('#nask-chips');
    CHIPS.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'nask-chip'; b.type = 'button'; b.textContent = c[0];
      b.addEventListener('click', function () {
        if (c[1] === '__tools__') { location.href = '/tools/'; return; }
        userSay(c[0].replace(/^\S+\s/, ''));
        answer(c[1]);
      });
      chips.appendChild(b);
    });

    panel.querySelector('#nask-head button').addEventListener('click', toggle);
    panel.querySelector('#nask-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = panel.querySelector('#nask-in');
      var q = inp.value.trim();
      if (!q) return;
      inp.value = '';
      userSay(q);
      answer(q);
    });
    panel.querySelector('#nask-in').focus();
  }

  function toggle() {
    open = !open;
    if (open) {
      if (!panel) buildPanel(); else panel.style.display = 'flex';
      loadIndex();
      try { window.akTrack && akTrack('assistant_open', {}); } catch (e) {}
    } else if (panel) {
      panel.style.display = 'none';
    }
  }

  // styles go in as soon as the script runs, so the launcher is never shown unstyled
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var fab = document.createElement('button');
  fab.id = 'nask-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Open the site assistant');
  fab.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  fab.addEventListener('click', toggle);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(fab); });
  } else {
    document.body.appendChild(fab);
  }
})();
