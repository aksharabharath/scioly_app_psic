# PSIC judge-facing validation overview

**SI Validation (rubric)** — what Pip has measured, using **separate evidence types**. This is not a single “accuracy score.”

## 1. Automated software tests

| Item | Value | Evidence |
|------|------:|----------|
| Suite | **`npm test`** | [`docs/evidence/testing_summary.md`](evidence/testing_summary.md) |
| Count | **170** passing @ reproducibility commit `1937c8e` (2026-12-21 record) | See [testing_summary.md](evidence/testing_summary.md); **`origin/main` @ `ec7ad221`** reports **175** passing with the same `npm test` command after `029b000` / `91e9d5c` test additions |
| Covers | Classifier regression cases, circuit physics, guest APIs, privacy gates, catalog (23 events) | `tests/*.test.mjs` |

**Establishes:** Regressions are caught; ideal series math and guest handlers behave as coded.

**Does not establish:** Student learning, classroom classifier accuracy, or production deploy SHA.

Playwright E2E (`npm run test:guest-nav`, `test:circuit-lab-ui`) is **optional** and excluded from the 170 count.

## 2. Synthetic classifier evaluation

Full table: [`docs/evidence/validation/classifier_evaluation.md`](evidence/validation/classifier_evaluation.md)

Canonical file index (2026-12-22 vs. 2026-12-23): `docs/evidence/validation/EVALUATION_ARTIFACTS_CANONICAL.md` (validation evidence commit)

| Stage | Dataset | Result (canonical) | Limitation |
|-------|---------|-------------------|------------|
| Development | 44 synthetic | 44/44 | Authored during rule writing |
| Diagnostic | 16 synthetic | 16/16 | Used while fixing patterns |
| V2 fixture | 16 paraphrase | 16/16 | Not independent |
| Wave 1 first pass | 30 synthetic, labels locked | **10/30**, 100% abstain | Real generalization failure mode |
| Wave 1 re-score | **Same 30** | **27/30** | **Not** holdout |
| Wave 2 frozen **V1** | 35 synthetic | **18/35** @ `968c147` | One reviewer; not V2 |
| Wave 3 frozen **V2** | 45 synthetic | **19/45** matched, **26** mismatches @ `91e9d5c`; **44/45** predicted `unclear` (97.8%); reviewer `unclear` **18/45** → **40%** always-`unclear` baseline | One reviewer; agreement mostly abstention matches—see `CLASSIFIER_EVALUATION_TIMELINE.md` |

**Do not** report Wave 2 **24/35** (`2026-12-23_reviewer_labels_locked`, supplementary rescore at `gitHead` **`ec7ad221`**) as the official Wave 2 independent result (**18/35** V1 @ `968c147`).

## 3. Human qualitative feedback

| Source | n | Evidence |
|--------|---|----------|
| Coach interview summary | 1 | [`COACH_INTERVIEW_METHODOLOGY.md`](research/COACH_INTERVIEW_METHODOLOGY.md), [`COACH_INTERVIEW_FINDINGS.md`](research/COACH_INTERVIEW_FINDINGS.md) (December 7, 2026; paraphrase; no public transcript) |
| Student post-use interviews — Circuit Lab cohort | 7 | [`STUDENT_INTERVIEW_METHODOLOGY.md`](research/STUDENT_INTERVIEW_METHODOLOGY.md), [`STUDENT_INTERVIEW_FINDINGS.md`](research/STUDENT_INTERVIEW_FINDINGS.md) (**S01–S07** only; paraphrase; AI-edited source not quoted verbatim) |
| Student post-use interview — separate | 1 | [`Pip_PSIC_11page_Assembly.md`](psic_submission/Pip_PSIC_11page_Assembly.md) reference [3] (**December 14, 2026**; themes only; **not** one of S01–S07) |

**Student interviews total: 8** (7 + 1). Do **not** merge the December 14 record with S01–S07 or treat them as one validation activity.

**Influenced:** Explain-first flow, misconception families, conservative `unclear`, interactive series UI, UX priorities (visuals, vocabulary, input formats).

**Did not measure:** Learning gains, transfer, or **classifier accuracy** on real student writing. These rows are **usability/perception** input, not technical validation of rules across Division B.

## 4. Production spot-check (guest)

[`docs/evidence/validation/production_spotcheck_2026-12-21.md`](evidence/validation/production_spotcheck_2026-12-21.md) — configuration and one diagnosis on pipscioly.vercel.app. **Not** full QA; **deploy commit unverified**.

## Diagram

[`docs/psic_submission/assets/fig_13_benchmark_results.mmd`](psic_submission/assets/fig_13_benchmark_results.mmd) — summary flow (render on GitHub).