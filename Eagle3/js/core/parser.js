/* ============================================================
   parser.js — token stream -> AST (recursive descent)
   Exposes: CalcParser.parse(src) -> Node
   Node shapes:
     {type:'number', value}
     {type:'constant', name}
     {type:'unary', op, arg}
     {type:'binary', op, left, right}
     {type:'factorial', arg}
     {type:'call', name, args:[...]}
   ============================================================ */
(function (global) {
  'use strict';

  var T = global.CalcTokenizer;

  var CONSTANTS = { pi: true, e: true, phi: true, tau: true, ans: true };

  var FUNCTIONS = {
    sin: 1, cos: 1, tan: 1,
    asin: 1, acos: 1, atan: 1,
    sinh: 1, cosh: 1, tanh: 1,
    ln: 1, log: 1, log2: 1,
    sqrt: 1, cbrt: 1, abs: 1, exp: 1,
    round: 1, floor: 1, ceil: 1,
    nroot: 2, logn: 2, pow: 2
  };

  var INFIX_FUNCS = { nCr: true, nPr: true, C: true, P: true };

  function Parser(tokens) {
    this.tokens = tokens;
    this.i = 0;
  }

  Parser.prototype.peek = function (offset) {
    return this.tokens[this.i + (offset || 0)] || this.tokens[this.tokens.length - 1];
  };

  Parser.prototype.next = function () {
    var t = this.tokens[this.i];
    if (this.i < this.tokens.length - 1) this.i++;
    return t;
  };

  Parser.prototype.isOp = function (value) {
    var t = this.peek();
    return t.type === 'op' && t.value === value;
  };

  /* can this token begin an operand? (used to tell 50% from 50%3) */
  Parser.prototype.startsOperand = function (t) {
    if (!t) return false;
    if (t.type === 'num' || t.type === 'lparen' || t.type === 'ident') return true;
    if (t.type === 'op' && (t.value === '-' || t.value === '+')) return true;
    return false;
  };

  Parser.prototype.fail = function (message) {
    var t = this.peek();
    throw T.syntaxError(message, t.pos);
  };

  /* ---------- entry ---------- */
  Parser.prototype.parse = function () {
    if (this.peek().type === 'eof') {
      throw T.syntaxError('Empty expression', 0);
    }
    var node = this.parseAdditive();
    if (this.peek().type !== 'eof') {
      this.fail('Unexpected "' + this.peek().value + '"');
    }
    return node;
  };

  /* ---------- + - ---------- */
  Parser.prototype.parseAdditive = function () {
    var left = this.parseMultiplicative();
    while (this.isOp('+') || this.isOp('-')) {
      var op = this.next().value;
      var right = this.parseMultiplicative();
      left = { type: 'binary', op: op, left: left, right: right };
    }
    return left;
  };

  /* ---------- * / % nCr nPr and implicit multiply ---------- */
  Parser.prototype.parseMultiplicative = function () {
    var left = this.parseUnary();

    for (;;) {
      var t = this.peek();

      if (t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) {
        /* a trailing "%" with no right operand means percent: 50% -> 0.5 */
        if (t.value === '%' && !this.startsOperand(this.peek(1))) {
          this.next();
          left = { type: 'percent', arg: left };
          continue;
        }
        this.next();
        left = { type: 'binary', op: t.value, left: left, right: this.parseUnary() };
        continue;
      }

      if (t.type === 'ident' && INFIX_FUNCS[t.value]) {
        this.next();
        left = { type: 'binary', op: t.value, left: left, right: this.parseUnary() };
        continue;
      }

      /* implicit multiplication: 2pi, 3(4+1), 2sin(30) */
      if (t.type === 'num' || t.type === 'lparen' ||
          (t.type === 'ident' && (CONSTANTS[t.value] || FUNCTIONS[t.value]))) {
        left = { type: 'binary', op: '*', left: left, right: this.parseUnary() };
        continue;
      }

      break;
    }

    return left;
  };

  /* ---------- unary + - ---------- */
  Parser.prototype.parseUnary = function () {
    if (this.isOp('-')) {
      this.next();
      return { type: 'unary', op: '-', arg: this.parseUnary() };
    }
    if (this.isOp('+')) {
      this.next();
      return this.parseUnary();
    }
    return this.parsePower();
  };

  /* ---------- ^ (right associative) ---------- */
  Parser.prototype.parsePower = function () {
    var base = this.parsePostfix();
    if (this.isOp('^')) {
      this.next();
      return { type: 'binary', op: '^', left: base, right: this.parseUnary() };
    }
    return base;
  };

  /* ---------- postfix ! ---------- */
  Parser.prototype.parsePostfix = function () {
    var node = this.parsePrimary();
    while (this.peek().type === 'bang') {
      this.next();
      node = { type: 'factorial', arg: node };
    }
    return node;
  };

  /* ---------- primary ---------- */
  Parser.prototype.parsePrimary = function () {
    var t = this.peek();

    if (t.type === 'num') {
      this.next();
      return { type: 'number', value: t.value };
    }

    if (t.type === 'lparen') {
      this.next();
      var inner = this.parseAdditive();
      if (this.peek().type !== 'rparen') this.fail('Missing closing ")"');
      this.next();
      return inner;
    }

    if (t.type === 'ident') {
      var name = t.value;

      if (FUNCTIONS[name]) {
        this.next();
        if (this.peek().type !== 'lparen') {
          this.fail('"' + name + '" needs parentheses');
        }
        this.next();
        var args = [];
        if (this.peek().type !== 'rparen') {
          args.push(this.parseAdditive());
          while (this.peek().type === 'comma') {
            this.next();
            args.push(this.parseAdditive());
          }
        }
        if (this.peek().type !== 'rparen') this.fail('Missing closing ")"');
        this.next();
        if (args.length !== FUNCTIONS[name]) {
          this.fail('"' + name + '" takes ' + FUNCTIONS[name] + ' argument(s)');
        }
        return { type: 'call', name: name, args: args };
      }

      if (CONSTANTS[name]) {
        this.next();
        return { type: 'constant', name: name };
      }

      this.fail('Unknown name "' + name + '"');
    }

    if (t.type === 'eof') this.fail('Expression is incomplete');
    this.fail('Unexpected "' + t.value + '"');
  };

  function parse(src) {
    var tokens = T.tokenize(src);
    return new Parser(tokens).parse();
  }

  global.CalcParser = {
    parse: parse,
    CONSTANTS: CONSTANTS,
    FUNCTIONS: FUNCTIONS
  };
})(typeof window !== 'undefined' ? window : globalThis);
