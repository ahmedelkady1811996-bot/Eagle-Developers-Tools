/* ============================================================
   evaluator.js — AST -> number
   Exposes: CalcEvaluator.evaluate(node, ctx)
   ctx = { angleMode: 'DEG'|'RAD'|'GRAD', ans: number }
   Throws MathError for domain / division-by-zero problems.
   ============================================================ */
(function (global) {
  'use strict';

  function mathError(message) {
    var err = new Error(message);
    err.name = 'MathError';
    return err;
  }

  var CONSTANT_VALUES = {
    pi: Math.PI,
    e: Math.E,
    phi: (1 + Math.sqrt(5)) / 2,
    tau: Math.PI * 2
  };

  /* ---------- angle helpers ---------- */
  function toRad(x, mode) {
    if (mode === 'DEG') return x * Math.PI / 180;
    if (mode === 'GRAD') return x * Math.PI / 200;
    return x;
  }

  function fromRad(x, mode) {
    if (mode === 'DEG') return x * 180 / Math.PI;
    if (mode === 'GRAD') return x * 200 / Math.PI;
    return x;
  }

  /* kill floating noise like sin(180) = 1.2e-16 */
  function snap(x) {
    if (!isFinite(x)) return x;
    if (Math.abs(x) < 1e-12) return 0;
    var r = Math.round(x);
    if (Math.abs(x - r) < 1e-12) return r;
    /* kill float noise: sin(30) -> 0.5, not 0.49999999999999994 */
    return Number(x.toPrecision(12));
  }

  /* ---------- gamma (Lanczos) for non-integer factorial ---------- */
  var G = 7;
  var C = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ];

  function gamma(z) {
    if (z < 0.5) {
      return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    }
    z -= 1;
    var x = C[0];
    for (var i = 1; i < G + 2; i++) x += C[i] / (z + i);
    var t = z + G + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }

  function factorial(n) {
    if (n < 0 && Number.isInteger(n)) throw mathError('Factorial of a negative integer');
    if (Number.isInteger(n)) {
      if (n > 170) throw mathError('Factorial too large');
      var r = 1;
      for (var i = 2; i <= n; i++) r *= i;
      return r;
    }
    return gamma(n + 1);
  }

  function nCr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r)) throw mathError('nCr needs integers');
    if (r < 0 || n < 0 || r > n) throw mathError('nCr: r must be between 0 and n');
    r = Math.min(r, n - r);
    var out = 1;
    for (var i = 1; i <= r; i++) out = out * (n - r + i) / i;
    return Math.round(out);
  }

  function nPr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r)) throw mathError('nPr needs integers');
    if (r < 0 || n < 0 || r > n) throw mathError('nPr: r must be between 0 and n');
    var out = 1;
    for (var i = 0; i < r; i++) out *= (n - i);
    return out;
  }

  /* ---------- function table ---------- */
  function buildFunctions(mode) {
    return {
      sin: function (x) { return snap(Math.sin(toRad(x, mode))); },
      cos: function (x) { return snap(Math.cos(toRad(x, mode))); },
      tan: function (x) {
        var v = Math.tan(toRad(x, mode));
        if (!isFinite(v) || Math.abs(v) > 1e15) throw mathError('tan is undefined here');
        return snap(v);
      },
      asin: function (x) {
        if (x < -1 || x > 1) throw mathError('asin needs a value in [-1, 1]');
        return fromRad(Math.asin(x), mode);
      },
      acos: function (x) {
        if (x < -1 || x > 1) throw mathError('acos needs a value in [-1, 1]');
        return fromRad(Math.acos(x), mode);
      },
      atan: function (x) { return fromRad(Math.atan(x), mode); },
      sinh: function (x) { return Math.sinh(x); },
      cosh: function (x) { return Math.cosh(x); },
      tanh: function (x) { return Math.tanh(x); },
      ln: function (x) {
        if (x <= 0) throw mathError('ln needs a positive value');
        return Math.log(x);
      },
      log: function (x) {
        if (x <= 0) throw mathError('log needs a positive value');
        return Math.log10(x);
      },
      log2: function (x) {
        if (x <= 0) throw mathError('log2 needs a positive value');
        return Math.log2(x);
      },
      logn: function (base, x) {
        if (base <= 0 || base === 1) throw mathError('log base must be positive and not 1');
        if (x <= 0) throw mathError('log needs a positive value');
        return Math.log(x) / Math.log(base);
      },
      sqrt: function (x) {
        if (x < 0) throw mathError('Square root of a negative number');
        return Math.sqrt(x);
      },
      cbrt: function (x) { return Math.cbrt(x); },
      nroot: function (n, x) {
        if (n === 0) throw mathError('Root index cannot be 0');
        if (x < 0 && Math.abs(n % 2) === 1) return -Math.pow(-x, 1 / n);
        if (x < 0) throw mathError('Even root of a negative number');
        return Math.pow(x, 1 / n);
      },
      abs: function (x) { return Math.abs(x); },
      exp: function (x) { return Math.exp(x); },
      pow: function (a, b) { return Math.pow(a, b); },
      round: function (x) { return Math.round(x); },
      floor: function (x) { return Math.floor(x); },
      ceil: function (x) { return Math.ceil(x); }
    };
  }

  /* ---------- walk ---------- */
  function evaluate(node, ctx) {
    var mode = (ctx && ctx.angleMode) || 'DEG';
    var ans = (ctx && typeof ctx.ans === 'number') ? ctx.ans : 0;
    var fns = buildFunctions(mode);

    function walk(n) {
      switch (n.type) {
        case 'number':
          return n.value;

        case 'constant':
          if (n.name === 'ans') return ans;
          if (Object.prototype.hasOwnProperty.call(CONSTANT_VALUES, n.name)) {
            return CONSTANT_VALUES[n.name];
          }
          throw mathError('Unknown constant "' + n.name + '"');

        case 'unary': {
          var v = walk(n.arg);
          return n.op === '-' ? -v : v;
        }

        case 'factorial':
          return factorial(walk(n.arg));

        case 'percent':
          return walk(n.arg) / 100;

        case 'call': {
          var fn = fns[n.name];
          if (!fn) throw mathError('Unknown function "' + n.name + '"');
          var args = n.args.map(walk);
          var out = fn.apply(null, args);
          if (typeof out !== 'number' || Number.isNaN(out)) {
            throw mathError('"' + n.name + '" is undefined for that input');
          }
          return out;
        }

        case 'binary': {
          var a = walk(n.left);
          var b = walk(n.right);
          switch (n.op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/':
              if (b === 0) throw mathError('Division by zero');
              return a / b;
            case '%':
              if (b === 0) throw mathError('Modulo by zero');
              return a % b;
            case '^': {
              var p = Math.pow(a, b);
              if (Number.isNaN(p)) throw mathError('Power is undefined (negative base, fractional exponent)');
              return p;
            }
            case 'nCr':
            case 'C': return nCr(a, b);
            case 'nPr':
            case 'P': return nPr(a, b);
            default:
              throw mathError('Unknown operator "' + n.op + '"');
          }
        }

        default:
          throw mathError('Cannot evaluate node "' + n.type + '"');
      }
    }

    var result = walk(node);
    if (typeof result !== 'number' || Number.isNaN(result)) {
      throw mathError('Result is not a number');
    }
    return result;
  }

  global.CalcEvaluator = {
    evaluate: evaluate,
    factorial: factorial,
    gamma: gamma,
    toRad: toRad,
    fromRad: fromRad
  };
})(typeof window !== 'undefined' ? window : globalThis);
