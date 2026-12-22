# Circuit Lab physics accuracy review (automated)

**Validation date:** 2026-12-21
**Git HEAD inspected:** `1937c8e338ecad011c16cdd7098082c4a9d2b429` (historical repository HEAD for the **2026-12-21** validation run documented here—not the current `origin/main` tip)
**Scope:** Ideal DC series circuit math and meter display path in Pip’s interactive Circuit Lab (`lessonId: series` / guest circuit).

This document records **automated verification** against stated invariants. It does **not** constitute an independent expert physics review.

## Implementation inspected

| Area | Location | Role |
|------|----------|------|
| Loop current | `public/diagram.js` — `calculateCurrent` | `I = V / (R₁ + R₂)`; open switch → `0` |
| Meter labels | `public/diagram.js` — `draw` / `formatCurrent` | Single `current` value formatted for **METER A** and **METER B** |
| UI state | `public/app.js` — `scene`, `readout`, `swapResistors`, `updateCircuitReading` | Resistor swap permutes display order only; sum unchanged |
| Grading | `grading.mjs` — `classifyLocally` | Misconception labels only; **no** current values from server |
| Existing tests | `tests/guest-circuit.test.mjs`, Playwright `circuit-lab-ui.playwright.mjs` | Spot checks on demo values |

## Circuit model and assumptions

- **Idealized steady-state DC** single-loop series circuit.
- **Not modeled:** battery internal resistance, wire resistance, meter burden, temperature effects, transients, parallel branches.
- **Switch mode:** open switch breaks the path → **0 A** (no leakage).
- **Input handling:** `finiteNumber` + `Math.max(0, …)` clamp negative or missing *non-finite* numeric fields; `Number(null) === 0` is treated as **0 Ω** (UI normally supplies positive integers from controls).

## Physics invariants tested

| Invariant | Method | Test file |
|-----------|--------|-----------|
| A. Ohm’s law `I = V/(R₁+R₂)` | Numeric cases incl. 6 V/10+20 Ω and 6 V/10+30 Ω | `tests/circuit-physics.test.mjs` |
| B. Equal current at both probes | Single `calculateCurrent` for both notional meters; probe layout does not enter formula | `tests/circuit-physics.test.mjs` |
| C. Resistor-order invariance | Swap `first`/`second`; total R and I unchanged | `tests/circuit-physics.test.mjs` |
| D. R↑ → I↓; double R → half I | Comparative assertions at fixed V | `tests/circuit-physics.test.mjs` |
| E. Double V → double I | At fixed R₁+R₂ | `tests/circuit-physics.test.mjs` |
| F. General combinations | Multiple V and R triples incl. transfer defaults | `tests/circuit-physics.test.mjs` |
| Open switch | `mode: switch`, `switchOpen: true` → 0 | `tests/circuit-physics.test.mjs` |

**Floating-point tolerance:** `1e-12` A (strict equality on IEEE doubles for these rational inputs).

**Display rounding (not unit-tested here):** UI `readout()` uses `.toFixed(2)`; SVG `formatCurrent` uses 2–3 decimal places. This is presentation only; underlying math is full double precision.

## Test commands and results

```sh
cd scioly_app_psic
npm test
```

**Result (2026-12-21 @ `1937c8e`):** **170** tests, **0** failures (includes `circuit-physics.test.mjs` and later suite growth).
**Historical:** **157** @ `0fbf9a7` and **165** mid-suite counts appear in earlier pass audits only—not current submission count.

Playwright UI tests were **not** re-run (require local server + browser); Node tests exercise `calculateCurrent` directly.

## Edge cases investigated

| Input | Behavior | Classification |
|-------|----------|----------------|
| Negative V, R | Clamped to 0 | Intentional idealization / guard |
| Both R = 0 | `resistance <= 0` → I = 0 | Avoids divide-by-zero |
| V = 0 | I = 0 | Consistent with ideal source |
| Non-finite strings | Fallback defaults per mode | Input normalization |
| `first: null` | Treated as 0 Ω | **Input quirk** (JS `Number(null)`); unlikely from UI buttons |
| Invalid `mode` | Treated as `series` | Safe default |

## Issues and status

| Item | Status |
|------|--------|
| Series Ohm’s law for demo and transfer defaults | **Correct** — verified |
| Equal readings at A and B | **Correct** — one computed loop current |
| Swap resistors | **Correct** — commutative sum in `calculateCurrent`; `app.js` only swaps display |
| `null` as 0 Ω in `finiteNumber` | **Documented quirk** — not a UI path; no production change |
| Negative resistance accepted after clamp to 0 | **Intentional** — not full physical validator |

**Production code changes:** None.

## Remaining limitations

- Automated tests target **`calculateCurrent`**, not full SVG/DOM meter rendering (covered in part by Playwright when run manually).
- No validation of student-facing copy in `app.js` review cards beyond inspection.
- Parallel or multi-loop circuits are out of scope for this lab.

## Files added for this validation

- `tests/circuit-physics.test.mjs` — invariant and edge-case tests
- `docs/evidence/validation/physics_accuracy_review.md` — this report