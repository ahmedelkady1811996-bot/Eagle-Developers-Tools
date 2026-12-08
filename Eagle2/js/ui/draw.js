/* ===== Eagle Notes — sketch pad (canvas drawing) ===== */
(function (global) {
  'use strict';

  var COLORS = ['#111827', '#ef4444', '#0ea5e9', '#22c55e', '#f59e0b', '#a855f7'];
  var overlay = null;
  var canvas = null;
  var ctx = null;
  var drawing = false;
  var color = COLORS[0];
  var size = 3;
  var onDone = null;

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'sketch';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="sketch-card">' +
        '<div class="sketch-head">' +
          '<strong></strong>' +
          '<div class="swatches" style="display:flex;gap:6px"></div>' +
        '</div>' +
        '<div class="sketch-body"><canvas></canvas></div>' +
        '<div class="sketch-foot">' +
          '<label class="size-lbl" style="font-size:12px;color:var(--mut)"></label>' +
          '<input class="range" type="range" min="1" max="24" value="3">' +
          '<span class="spacer"></span>' +
          '<button class="btn-ghost btn-clear"></button>' +
          '<button class="btn-primary btn-insert"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    var sw = overlay.querySelector('.swatches');
    COLORS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.className = 'swatch' + (i === 0 ? ' active' : '');
      b.style.background = c;
      b.addEventListener('click', function () {
        color = c;
        sw.querySelectorAll('.swatch').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
      sw.appendChild(b);
    });

    canvas = overlay.querySelector('canvas');
    ctx = canvas.getContext('2d');

    overlay.querySelector('.range').addEventListener('input', function (e) {
      size = Number(e.target.value) || 3;
    });

    overlay.querySelector('.btn-clear').addEventListener('click', clear);
    overlay.querySelector('.btn-insert').addEventListener('click', function () {
      var url = canvas.toDataURL('image/png');
      close();
      if (onDone) onDone(url);
    });

    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointerleave', end);
    window.addEventListener('resize', function () {
      if (overlay && !overlay.hidden) fit();
    });
  }

  function fit() {
    if (!canvas) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    var prev = canvas.width ? canvas.toDataURL() : null;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);
    if (prev) {
      var img = new Image();
      img.onload = function () {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = prev;
    }
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function start(e) {
    drawing = true;
    var p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    canvas.setPointerCapture(e.pointerId);
  }

  function move(e) {
    if (!drawing) return;
    var p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function end() {
    drawing = false;
  }

  function clear() {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, r.width, r.height);
  }

  function close() {
    if (overlay) overlay.hidden = true;
  }

  var Draw = {
    open: function (cb) {
      build();
      onDone = cb;
      overlay.querySelector('strong').textContent = I18N.t('sketchTitle');
      overlay.querySelector('.size-lbl').textContent = I18N.t('size');
      overlay.querySelector('.btn-clear').textContent = I18N.t('clear');
      overlay.querySelector('.btn-insert').textContent = I18N.t('insert');
      overlay.hidden = false;
      requestAnimationFrame(function () {
        fit();
        clear();
      });
    },
    close: close
  };

  global.Draw = Draw;
})(window);
