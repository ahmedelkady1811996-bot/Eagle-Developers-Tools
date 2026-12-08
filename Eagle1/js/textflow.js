/* ============================================================
   Books Maker — textflow.js
   Overflow detection + linked text frames (flow between boxes)
   ============================================================ */
(function (global) {
  'use strict';

  const TF = {};

  /* measure how much text fits in a box, return {fits, overflow, chars} */
  TF.measure = function (el) {
    const node = document.querySelector('.el[data-id="' + el.id + '"] .txt-inner');
    if (!node) return { fits: true, overflow: 0, chars: (el.text || '').length };
    const over = node.scrollHeight - node.clientHeight;
    return {
      fits: over <= 1,
      overflow: Math.max(0, over),
      chars: (el.text || '').length,
      scrollH: node.scrollHeight,
      clientH: node.clientHeight
    };
  };

  /* find all text elements on the current page that overflow */
  TF.overflowing = function () {
    const page = State.page();
    if (!page) return [];
    return (page.elements || [])
      .filter(el => el.type === 'text' && !el.hidden)
      .map(el => ({ el, m: TF.measure(el) }))
      .filter(x => !x.m.fits);
  };

  /* split text so that the first part fits in `el`, return remainder */
  TF.split = function (el) {
    const node = document.querySelector('.el[data-id="' + el.id + '"] .txt-inner');
    if (!node) return '';
    const full = el.text || '';
    if (node.scrollHeight <= node.clientHeight + 1) return '';

    /* binary search on character count that fits */
    const words = full.split(/(\s+)/);
    let lo = 0, hi = words.length, best = 0;
    const probe = document.createElement('div');
    probe.className = node.className;
    probe.style.cssText = node.style.cssText;
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.width = node.clientWidth + 'px';
    probe.style.height = 'auto';
    node.parentNode.appendChild(probe);

    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      probe.textContent = words.slice(0, mid).join('');
      if (probe.scrollHeight <= node.clientHeight + 1) { best = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    probe.remove();

    const head = words.slice(0, best).join('');
    const tail = words.slice(best).join('');
    return { head, tail };
  };

  /* flow text from one frame into the next linked frame */
  TF.flowTo = function (fromEl, toEl) {
    const res = TF.split(fromEl);
    if (!res || !res.tail) return false;
    State.updateElement(fromEl.id, { text: res.head }, true);
    State.updateElement(toEl.id, { text: (toEl.text || '') + res.tail }, true);
    State.pushHistory('text flow');
    Render.renderPage(Render.host);
    return true;
  };

  /* auto-flow across a chain of linked frames (el.next = id) */
  TF.autoFlow = function (startId) {
    let cur = State.findEl(startId);
    let guard = 0;
    while (cur && cur.next && guard++ < 50) {
      const next = State.findEl(cur.next);
      if (!next) break;
      Render.renderPage(Render.host);
      const res = TF.split(cur);
      if (!res || !res.tail) break;
      State.updateElement(cur.id, { text: res.head }, true);
      State.updateElement(next.id, { text: res.tail }, true);
      cur = next;
    }
    State.pushHistory('auto flow');
    Render.renderPage(Render.host);
  };

  /* mark overflowing elements visually */
  TF.markOverflow = function () {
    document.querySelectorAll('.el-text').forEach(n => n.classList.remove('overflowing'));
    TF.overflowing().forEach(x => {
      const n = document.querySelector('.el[data-id="' + x.el.id + '"]');
      if (n) n.classList.add('overflowing');
    });
  };

  global.TextFlow = TF;
})(window);
