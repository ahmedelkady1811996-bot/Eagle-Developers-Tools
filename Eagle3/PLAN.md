# Scientific Calculator — Build Plan

Target: a real scientific calculator in **pure HTML + CSS + JS** (no libraries, no build step),
**~2,300–2,600 lines** total, split into small modules (the Write tool refuses any single
code file over 300 lines, so the app is modular by design — not one giant file).

Location: `/calculator/` inside the Hodory project (keeps the Salary app untouched).

---

## 1. Feature scope

### Input & display
- Expression line (what you type) + live result preview underneath
- Cursor-aware editing: backspace, clear-entry (CE), all-clear (AC)
- Long expressions scroll horizontally, never wrap
- Copy result to clipboard

### Arithmetic & precedence
- `+ - × ÷ ^ %`, unary minus, implicit multiplication (`2π`, `3(4+1)`)
- Correct precedence + right-associative `^`
- Parentheses with auto-balance on `=`

### Scientific functions
- Trig: `sin cos tan` + inverse `asin acos atan` (+ hyperbolic `sinh cosh tanh`)
- Angle modes: **DEG / RAD / GRAD** (affects trig + inverse trig)
- Logs: `log` (base 10), `ln`, `log₂`, arbitrary `logₙ(x)`
- Powers/roots: `x²`, `x³`, `xʸ`, `√`, `∛`, `ⁿ√x`, `eˣ`, `10ˣ`
- `1/x`, `|x|`, `n!` (factorial, integer + gamma for non-integer optional)
- Combinatorics: `nCr`, `nPr`
- Constants: `π`, `e`, `φ`
- `%` as percent-of and as modulo (context-sensitive)
- `ANS` (last result), `EXP` (×10ⁿ entry)

### Memory & history
- `MC MR M+ M- MS` with a visible memory indicator
- History list (last 50), click an entry to reuse it, clear history
- Persisted in `localStorage` (history, memory, angle mode, theme)

### UX
- Light / dark theme toggle (persisted, respects `prefers-color-scheme`)
- Full physical-keyboard support (digits, operators, Enter, Esc, Backspace, `s`/`c`/`t` shortcuts)
- Responsive: 4-column keypad on mobile, 6-column on desktop
- Accessible: real `<button>`s, `aria-label`s, focus rings, `aria-live` on the result
- Error states: divide by zero, domain error (`√-1`, `log 0`), syntax error — shown inline, never a crash

---

## 2. File layout & line budget

```
/calculator/
├── index.html                 ~170   shell: display, keypad grid, history drawer, theme btn
├── css/
│   ├── base.css               ~200   reset, CSS variables (light/dark), typography, layout
│   ├── keypad.css             ~230   button grid, key variants (num/op/fn/eq), press states
│   └── panels.css             ~200   history drawer, memory bar, responsive breakpoints
└── js/
    ├── core/
    │   ├── tokenizer.js       ~180   string → tokens (numbers, idents, operators, parens)
    │   ├── parser.js          ~240   tokens → AST (recursive descent, precedence, unary)
    │   ├── evaluator.js       ~230   AST → number (functions, constants, DEG/RAD, errors)
    │   └── formatter.js       ~130   number → display string (precision, sci notation, grouping)
    ├── state/
    │   ├── store.js           ~150   single state object + subscribe/emit
    │   ├── memory.js          ~90    M+/M-/MR/MC/MS logic
    │   └── history.js         ~130   push/read/clear + localStorage persistence
    ├── ui/
    │   ├── display.js         ~160   expression line, live preview, error rendering
    │   ├── keypad.js          ~190   build/wire buttons, insert tokens at cursor
    │   ├── historyPanel.js    ~140   render list, click-to-reuse, clear
    │   ├── keyboard.js        ~130   physical key → same action as on-screen key
    │   └── theme.js           ~90    toggle + persist + system preference
    └── app.js                 ~120   bootstrap: load state, mount modules, first render
```

**Total ≈ 2,580 lines.** Every file stays under 250 lines → no chunking, no cut files.

---

## 3. Architecture (contracts)

**Data flow:** `keypad/keyboard → store.dispatch(action) → store emits → display + history re-render`

- `store.js` — `{ expression, cursor, result, error, angleMode, memory, history, theme }`
  with `getState()`, `set(patch)`, `subscribe(fn)`.
- `tokenizer.js` — `tokenize(str) → Token[]` (`{type:'num'|'ident'|'op'|'lparen'|'rparen', value}`)
- `parser.js` — `parse(tokens) → Node` (AST), throws `SyntaxError` with position.
- `evaluator.js` — `evaluate(node, {angleMode}) → number`, throws `MathError` (domain/div0).
- `formatter.js` — `format(n) → string` (12 significant digits, strips float noise like `0.30000000000000004`).
- UI modules only read state and call `store.dispatch` — no math logic in the UI layer.

---

## 4. Build phases (each one verified before the next)

| # | Phase | Deliverable | Verify |
|---|-------|-------------|--------|
| 1 | Skeleton | `index.html` + `base.css` + empty module files + `app.js` bootstrap | Open in Browser → shell UI visible, console clean |
| 2 | Keypad UI | `keypad.css` + `keypad.js` → all buttons render & insert text | Click keys, expression line updates |
| 3 | Math engine | `tokenizer` → `parser` → `evaluator` → `formatter` | Node `--check` + a test script with ~40 cases (`2+3*4`, `sin(30)` in DEG, `2^3^2`, `5!`, `log(100)`) |
| 4 | Display & errors | `display.js` live preview + error messages | Type invalid input → inline error, no crash |
| 5 | Memory & history | `memory.js`, `history.js`, `historyPanel.js` | M+ then MR returns value; reload keeps history |
| 6 | Keyboard & theme | `keyboard.js`, `theme.js` | Type on physical keyboard; toggle theme, reload persists |
| 7 | Polish | responsive breakpoints, a11y labels, copy button, animations | Browser screenshots at desktop + mobile widths, console clean |

---

## 5. Test cases for the engine (phase 3)

```
2+3*4            = 14
(2+3)*4          = 20
2^3^2            = 512        (right-assoc)
-3^2             = -9         (unary binds looser than ^)
sin(30) DEG      = 0.5
sin(π/2) RAD     = 1
log(100)         = 2
ln(e)            = 1
5!               = 120
√(16)            = 4
1/0              → MathError
√(-1)            → MathError
2π               = 6.283185307
3(4+1)           = 15         (implicit multiply)
50%              = 0.5
5C2              = 10
5P2              = 20
```

---

## 6. Definition of done

- All 7 phases verified in the Browser tool (screenshot + clean console).
- Engine test script passes every case above.
- No file over 250 lines, no external dependencies, works offline by opening `index.html`.
- Final report: files created, line counts, test output, what was not tested.
