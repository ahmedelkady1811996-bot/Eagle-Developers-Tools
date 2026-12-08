/* ============================================================
   engine.test.js — headless test of tokenizer/parser/evaluator
   Run:  node calculator/test/engine.test.js
   ============================================================ */
'use strict';

const path = require('path');
const base = path.join(__dirname, '..', 'js');

require(path.join(base, 'core', 'tokenizer.js'));
require(path.join(base, 'core', 'parser.js'));
require(path.join(base, 'core', 'evaluator.js'));
require(path.join(base, 'core', 'formatter.js'));

const { CalcParser, CalcEvaluator, CalcFormatter } = globalThis;

let pass = 0;
let fail = 0;
const failures = [];

function calc(src, angleMode = 'DEG', ans = 0) {
  const ast = CalcParser.parse(src);
  return CalcEvaluator.evaluate(ast, { angleMode, ans });
}

function eq(src, expected, opts = {}) {
  const mode = opts.mode || 'DEG';
  const ans = opts.ans || 0;
  try {
    const got = calc(src, mode, ans);
    const ok = Math.abs(got - expected) < 1e-9;
    if (ok) { pass++; }
    else {
      fail++;
      failures.push(`${src}  [${mode}]  expected ${expected}, got ${got}`);
    }
  } catch (err) {
    fail++;
    failures.push(`${src}  [${mode}]  threw ${err.name}: ${err.message}`);
  }
}

function throws(src, opts = {}) {
  const mode = opts.mode || 'DEG';
  try {
    const got = calc(src, mode, 0);
    fail++;
    failures.push(`${src}  expected an error, got ${got}`);
  } catch (err) {
    pass++;
  }
}

/* ---------- arithmetic & precedence ---------- */
eq('2+3*4', 14);
eq('(2+3)*4', 20);
eq('2^3^2', 512);
eq('-3^2', -9);
eq('(-3)^2', 9);
eq('10-2-3', 5);
eq('100/4/5', 5);
eq('2+3*4-6/2', 11);
eq('7%3', 1);

/* ---------- implicit multiplication ---------- */
eq('2pi', 2 * Math.PI);
eq('3(4+1)', 15);
eq('2sin(30)', 1, { mode: 'DEG' });

/* ---------- trig, angle modes ---------- */
eq('sin(30)', 0.5, { mode: 'DEG' });
eq('cos(60)', 0.5, { mode: 'DEG' });
eq('tan(45)', 1, { mode: 'DEG' });
eq('sin(180)', 0, { mode: 'DEG' });
eq('cos(90)', 0, { mode: 'DEG' });
eq('sin(pi/2)', 1, { mode: 'RAD' });
eq('cos(0)', 1, { mode: 'RAD' });
eq('asin(0.5)', 30, { mode: 'DEG' });
eq('acos(0.5)', 60, { mode: 'DEG' });
eq('atan(1)', 45, { mode: 'DEG' });
eq('sin(100)', 1, { mode: 'GRAD' });

/* ---------- logs & roots ---------- */
eq('log(100)', 2);
eq('log(1000)', 3);
eq('ln(e)', 1);
eq('log2(8)', 3);
eq('sqrt(16)', 4);
eq('sqrt(2)^2', 2);
eq('cbrt(27)', 3);
eq('abs(-5)', 5);
eq('exp(0)', 1);

/* ---------- factorial & combinatorics ---------- */
eq('5!', 120);
eq('0!', 1);
eq('3!+2', 8);
eq('5C2', 10);
eq('5P2', 20);
eq('10C3', 120);

/* ---------- constants ---------- */
eq('pi', Math.PI);
eq('e', Math.E);
eq('phi', (1 + Math.sqrt(5)) / 2);

/* ---------- display glyphs ---------- */
eq('2×3', 6);
eq('10÷4', 2.5);
eq('5−8', -3);
eq('√(9)', 3);
eq('∛(8)', 2);
eq('3²', 9);
eq('2³', 8);
eq('4⁻¹', 0.25);
eq('2×10^3', 2000);

/* ---------- ANS ---------- */
eq('ans+1', 42, { ans: 41 });

/* ---------- errors ---------- */
throws('1/0');
throws('sqrt(-1)');
throws('log(0)');
throws('ln(-1)');
throws('asin(2)');
throws('5C9');
throws('2+');
throws('(2+3');
throws('sin');
throws('foo(2)');
throws('');

/* ---------- formatter ---------- */
function fmtCheck(n, expected) {
  const got = CalcFormatter.format(n);
  if (got === expected) pass++;
  else { fail++; failures.push(`format(${n}) expected "${expected}", got "${got}"`); }
}

fmtCheck(0.1 + 0.2, '0.3');
fmtCheck(14, '14');
fmtCheck(-9, '-9');
fmtCheck(1 / 3, '0.333333333333');
fmtCheck(1e13, '1e+13');

/* ---------- report ---------- */
console.log('');
console.log('=========================================');
console.log(`  PASS: ${pass}    FAIL: ${fail}`);
console.log('=========================================');
if (failures.length) {
  console.log('');
  failures.forEach((f) => console.log('  ✗ ' + f));
  console.log('');
  process.exit(1);
}
console.log('  All engine tests passed.');
console.log('');
