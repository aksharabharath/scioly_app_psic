# Testing summary — automated and deployment verification

**As of:** 2026-12-20 (publish branch verification)

This summarizes **software testing evidenced in the repo**. It does **not** claim classroom validation, representative usability proof, or learning gains.

## Quick reproduction

```sh
cd scioly_app_psic
node --test
node grading-benchmark.mjs
node grading-holdout-benchmark.mjs
node docs/validation/independent_evaluation/run_independent_evaluation.mjs
node --check server.mjs grading.mjs
```

Optional browser E2E (local server required):

```sh
npm ci
npx playwright test guest-navigation.playwright.mjs
npx playwright test circuit-lab-ui.playwright.mjs
```

No Fireworks or Deepgram API keys are required for the Node test and benchmark commands above.

## Automated unit / integration tests

| File | Focus |
|------|--------|
| `grading.test.mjs` | Local Circuit Lab classifier; **44 dev** + **16 diagnostic** + reviewed regression cases |
| `practice-grading.test.mjs` | MC matching, coach payload interpretation |
| `guest-vercel.test.mjs` | Guest API handlers |
| Other `*.test.mjs` | Guest flows, session privacy, exploration, access policy |

**Grading release verification:** **155** tests, **0** failures (`node --test`, verified 2026-12-20).

> Use `node --test` for the current count; [TESTING_AND_ITERATION.md](../process/TESTING_AND_ITERATION.md) may list older per-file totals.

## Synthetic grading benchmarks

| Suite | Cases | Role |
|-------|-------|------|
| Development | 44 | Regression (`grading-benchmark-cases.mjs`) |
| Diagnostic | 16 | Held-out synthetic regression (`grading-holdout-cases.mjs`) |
| Reviewed regression | 30 patterns | Failure-pattern subset (`grading-reviewed-regression-cases.mjs`) |
| Reviewed 30-case labels | 30 | Reviewer gold on synthetic text — independent evaluation runner |

Details: [accuracy_benchmark.md](accuracy_benchmark.md) and [GRADING_BENCHMARK.md](../validation/GRADING_BENCHMARK.md).

**Labeling:** Benchmark answers are **developer-written synthetic text** or **synthetic reviewer scenarios**, not real student submissions.

## Playwright (browser)

| Script | Purpose |
|--------|---------|
| `guest-navigation.playwright.mjs` | Guest navigation, privacy entry points |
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
- Qualitative usability studies (withheld — [interview_inventory.md](interview_inventory.md))
