/* ============================================================
   formatter.js — number -> display string
   Exposes: CalcFormatter.format(n), .formatGrouped(n), .preview(n)
   ============================================================ */
(function (global) {
  'use strict';

  var MAX_SIG = 12;

  function isFiniteNumber(n) {
    return typeof n === 'number' && isFinite(n);
  }

  /* strip float noise: 0.30000000000000004 -> 0.3 */
  function clean(n) {
    if (!isFiniteNumber(n)) return n;
    if (n === 0) return 0;
    var rounded = Number(n.toPrecision(MAX_SIG));
    return rounded;
  }

  function toExponential(n) {
    var s = n.toExponential(9);
    var parts = s.split('e');
    var mantissa = parts[0].replace(/\.?0+$/, '');
    var exp = String(Number(parts[1]));
    return mantissa + 'e' + (Number(exp) >= 0 ? '+' : '') + exp;
  }

  function format(n) {
    if (typeof n !== 'number' || Number.isNaN(n)) return 'Error';
    if (!isFinite(n)) return n > 0 ? '∞' : '-∞';

    var v = clean(n);
    var abs = Math.abs(v);

    if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
      return toExponential(v);
    }

    if (Number.isInteger(v) && abs < 1e15) {
      return String(v);
    }

    var s = String(v);
    if (s.indexOf('e') >= 0) return toExponential(v);
    return s;
  }

  /* 1234567 -> 1,234,567 (integer part only) */
  function group(str) {
    if (typeof str !== 'string') return str;
    if (str.indexOf('e') >= 0) return str;

    var neg = str.charAt(0) === '-';
    if (neg) str = str.slice(1);

    var dot = str.indexOf('.');
    var intPart = dot >= 0 ? str.slice(0, dot) : str;
    var fracPart = dot >= 0 ? str.slice(dot) : '';

    if (intPart.length > 3) {
      intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    return (neg ? '-' : '') + intPart + fracPart;
  }

  function formatGrouped(n) {
    return group(format(n));
  }

  /* short form used for the live preview line */
  function preview(n) {
    if (typeof n !== 'number' || Number.isNaN(n)) return '';
    if (!isFinite(n)) return n > 0 ? '∞' : '-∞';
    var v = clean(n);
    var abs = Math.abs(v);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) return toExponential(v);
    if (Number.isInteger(v)) return group(String(v));
    return group(String(v));
  }

  global.CalcFormatter = {
    format: format,
    formatGrouped: formatGrouped,
    preview: preview,
    group: group,
    clean: clean
  };
})(typeof window !== 'undefined' ? window : globalThis);
