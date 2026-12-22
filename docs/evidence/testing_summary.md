# Testing summary — automated and deployment verification

**Document status:** Published on `origin/main` — first reconciled in Batch A (**`007115b`**, 2026-12-22); clarified in Batch A.1 (**`75fa8e1922a43a25fad3e2b0dfdc145a97e27325`**); current repository tip **`1e7a035547f1609c56bf6e4443d5135bd94f83c1`**.
**Verified test run:** `npm test` @ commit `1937c8e338ecad011c16cdd7098082c4a9d2b429` on **2026-12-21** (reproducibility reference for the **170** automated tests below).

> **Historical note:** The version of this file **at git commit `1937c8e` only** reported **155** tests (2026-12-20). The **current** public document reports **170** (`node --test tests/` per `package.json`). **170** counts **automated engineering tests**, not student learning outcomes.

This summarizes **software testing evidenced in the repo**. It does **not** claim classroom validation, representative usability proof, or learning gains.

## Quick reproduction

```sh
cd scioly_app_psic
npm test
npm run benchmark
npm run benchmark:holdout
node docs/validation/independent_evaluation/run_independent_evaluation.mjs
node --check server.mjs grading.mjs
```

Optional browser E2E (local server required):

```sh
npm ci
npm run test:guest-nav
npm run test:circuit-lab-ui
```

No Fireworks or Deepgram API keys are required for the Node test and benchmark commands above.

## Automated unit / integration tests

| File | Focus |
|------|--------|
| `grading.test.mjs` | Local Circuit Lab classifier; **44 dev** + **16 diagnostic** + reviewed regression cases |
| `practice-grading.test.mjs` | MC matching, coach payload interpretation |
| `guest-vercel.test.mjs` | Guest API handlers |
| Other `*.test.mjs` | Guest flows, session privacy, exploration, access policy |

### Current verified suite (170 on `origin/main`; repro @ `1937c8e`, 2026-12-21)

| Field | Value |
|-------|--------|
| Command | `npm test` → `node --test tests/` (`package.json`) |
| Tests | **170** |
| Passed | **170** |
| Failed | **0** |
| Skipped | **0** |
| Playwright E2E | **Separate** — `npm run test:guest-nav`, `npm run test:circuit-lab-ui` (not in 170) |

> Use `node --test` for the current count; [TESTING_AND_ITERATION.md](../process/TESTING_AND_ITERATION.md) may list older per-file totals.

## Synthetic grading benchmarks

| Suite | Cases | Role |
|-------|-------|------|
| Development | 44 | Regression (`grading-benchmark-cases.mjs`) |
| Diagnostic | 16 | Held-out synthetic regression (`grading-holdout-cases.mjs`) |
| Reviewed regression | 30 patterns | Failure-pattern subset (`grading-reviewed-regression-cases.mjs`) |
| Reviewer-labeled 30-case synthetic set | 30 | Frozen reviewer gold; **diagnostic re-score** via independent evaluation runner (**not** fresh independent validation) |

Details: [accuracy_benchmark.md](accuracy_benchmark.md) and [GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md).

**Labeling:** Benchmark answers are **developer-written synthetic text** or **synthetic reviewer scenarios**, not real student submissions. **`npm run benchmark`** (**44/44**) and **`npm run benchmark:holdout`** (**16/16**) score the classifier on those **synthetic** suites only—not real student work.

## Playwright (browser)

| Script | Purpose |
|--------|---------|
| `tests/browser/guest-navigation.playwright.mjs` | Guest navigation, privacy entry points |
| `circuit-lab-ui.playwright.mjs` | Circuit Lab UI + grading paths |

Playwright is **not** wired into `node --test`; run explicitly when validating UI.

## Deployment verification

| Environment | What is verified |
|-------------|------------------|
| **Local** | Full `server.mjs`: SQLite, coach, transcribe |
| **Vercel (guest)** | Static UI + guest APIs — [VERCEL_GUEST_DEPLOY.md](../process/VERCEL_GUEST_DEPLOY.md) |

## What is **not** covered

- Live Fireworks/Deepgram quality
- Full signed-in CI without secrets
- Quantitative learning outcomes
- Qualitative usability studies (withheld — team-held ``interview_inventory.md``, **gitignored**; not linkable from a public GitHub clone)
