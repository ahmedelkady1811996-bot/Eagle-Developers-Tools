/* ============================================================
   tokenizer.js — display string  ->  token stream
   Exposes: CalcTokenizer.tokenize(src), .normalize(src)
   ============================================================ */
(function (global) {
  'use strict';

  /* Display glyphs -> ASCII the parser understands.
     Order matters: longer sequences first. */
  var REPLACEMENTS = [
    ['×10^', '*10^'],
    ['×', '*'],
    ['÷', '/'],
    ['−', '-'],
    ['–', '-'],
    ['—', '-'],
    ['π', 'pi'],
    ['φ', 'phi'],
    ['τ', 'tau'],
    ['√(', 'sqrt('],
    ['∛(', 'cbrt('],
    ['²', '^2'],
    ['³', '^3'],
    ['⁻¹', '^-1'],
    ['log₂(', 'log2('],
    ['ANS', 'ans']
  ];

  var OPS = '+-*/^%';

  function normalize(src) {
    var out = String(src == null ? '' : src);
    for (var i = 0; i < REPLACEMENTS.length; i++) {
      out = out.split(REPLACEMENTS[i][0]).join(REPLACEMENTS[i][1]);
    }
    return out;
  }

  function syntaxError(message, pos) {
    var err = new Error(message);
    err.name = 'SyntaxError';
    err.pos = pos;
    return err;
  }

  function isDigit(c) { return c >= '0' && c <= '9'; }
  function isAlpha(c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_'; }
  function isAlnum(c) { return isAlpha(c) || isDigit(c); }

  function tokenize(src) {
    var s = normalize(src);
    var tokens = [];
    var i = 0;

    while (i < s.length) {
      var c = s[i];

      if (c === ' ' || c === '\t' || c === '\n' || c === '\u00a0') { i++; continue; }

      /* ---- number ---- */
      if (isDigit(c) || (c === '.' && isDigit(s[i + 1]))) {
        var start = i;
        while (i < s.length && (isDigit(s[i]) || s[i] === '.')) i++;

        /* scientific notation: 2e3, 1.5e-4 */
        if ((s[i] === 'e' || s[i] === 'E')) {
          var j = i + 1;
          if (s[j] === '+' || s[j] === '-') j++;
          if (isDigit(s[j])) {
            j++;
            while (j < s.length && isDigit(s[j])) j++;
            i = j;
          }
        }

        var raw = s.slice(start, i);
        if ((raw.match(/\./g) || []).length > 1) {
          throw syntaxError('Malformed number "' + raw + '"', start);
        }
        tokens.push({ type: 'num', value: parseFloat(raw), raw: raw, pos: start });
        continue;
      }

      /* ---- identifier (function or constant) ---- */
      if (isAlpha(c)) {
        var st = i;
        while (i < s.length && isAlnum(s[i])) i++;
        var word = s.slice(st, i);

        /* combinatorics shorthand: 5C2 / 5P2 -> 5 nCr 2 / 5 nPr 2 */
        if (word.length > 1 && (word[0] === 'C' || word[0] === 'P') &&
            /^[0-9]+$/.test(word.slice(1))) {
          i = st + 1;
          word = word[0];
        }

        tokens.push({ type: 'ident', value: word, pos: st });
        continue;
      }

      /* ---- punctuation ---- */
      if (c === '(') { tokens.push({ type: 'lparen', value: '(', pos: i }); i++; continue; }
      if (c === ')') { tokens.push({ type: 'rparen', value: ')', pos: i }); i++; continue; }
      if (c === ',') { tokens.push({ type: 'comma', value: ',', pos: i }); i++; continue; }
      if (c === '!') { tokens.push({ type: 'bang', value: '!', pos: i }); i++; continue; }

      /* ---- operator ---- */
      if (OPS.indexOf(c) >= 0) {
        tokens.push({ type: 'op', value: c, pos: i });
        i++;
        continue;
      }

      throw syntaxError('Unexpected character "' + c + '"', i);
    }

    tokens.push({ type: 'eof', value: '', pos: s.length });
    return tokens;
  }

  global.CalcTokenizer = {
    tokenize: tokenize,
    normalize: normalize,
    syntaxError: syntaxError
  };
})(typeof window !== 'undefined' ? window : globalThis);
