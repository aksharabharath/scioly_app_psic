# Pass 1 — Source and evidence verification (Pip PSIC)

**Audit date:** 2026-12-21  
**Required commit (historical Pass 1 snapshot):** `0fbf9a72adec13b9a88ffc46cce92bc471d2428d`  
**PSIC submission commit (current packet):** `1937c8e338ecad011c16cdd7098082c4a9d2b429` — targeted re-verification only; see [pass_1_supplement_submission_1937c8e.md](./pass_1_supplement_submission_1937c8e.md). That supplement is **not** a formal Pass 1 or Pass 3 rerun.  
**Historical snapshot:** Test and scope counts in sections below (e.g. **157** `npm test`) apply only to `0fbf9a7`—not updated inline in this file.  
**Repository:** `scioly_app_psic` (local: `/Users/radha/scioly-pip/scioly_app_psic`)  
**Private evidence workspace:** `/Users/radha/scioly-pip/PSIC_Private/` (not on public GitHub)

---

## 1. Commit and working-tree status

| Check | Result |
|-------|--------|
| Required commit exists locally | **Yes** (`git cat-file -t` → `commit`) |
| `HEAD` equals required commit | **Yes** — `0fbf9a72adec13b9a88ffc46cce92bc471d2428d` |
| Uncommitted changes | **None** (`git status` clean, `main...origin/main`) |
| Diff vs required commit | **Empty** |

**Deployment alignment:** **[PARTIAL — PROD spot-check only]** `GET https://pipscioly.vercel.app/api/guest/config` (2026-12-21) returned `aiAvailable: false`, `transcriptionAvailable: false`, `ttsAvailable: false`, `browserSpeechRecognitionAvailable: false`, matching `guestConfigPayload()` at HEAD. **Exact Vercel deployment Git SHA was not verified** (no dashboard/API access in this audit). Older doc `docs/safety/DEPLOYMENT_MISMATCH_INVESTIGATION.md` references commit `a74170e` and may be **stale** relative to current `main`.

---

## 2. Repository architecture overview (HEAD)

| Layer | Paths | Role |
|-------|-------|------|
| Static client | `public/app.js`, `public/dashboard.js`, `public/diagram.js`, `public/olympiad.js`, `public/privacy.js`, `public/guest-demo.mjs`, `public/guest-copy.mjs`, `public/host-capability.mjs` | UI, guest flow, circuit SVG + `calculateCurrent`, Division B catalog |
| Local server | `server.mjs` | Full app: accounts, coach, diagnose, static files |
| Shared logic | `grading.mjs`, `lib/diagnose.mjs`, `lib/guest-handlers.mjs`, `lib/privacy-features.mjs`, `lib/origin.mjs`, `accounts.mjs`, `access.mjs` | Classification, API payloads, feature gates |
| Vercel serverless | `api/guest/config.mjs`, `api/guest/diagnose.mjs`, `api/account/*`, `api/diagnose.mjs`, `api/coach.mjs`, `vercel.json` | Guest APIs + optional account APIs |
| Validation | `scripts/grading-benchmark*.mjs`, `scripts/grading-holdout*.mjs`, `docs/validation/independent_evaluation/*` | Synthetic benchmarks + independent 30-case set |
| Automated tests | `tests/**/*.mjs` (28 files); `npm test` runs `node --test tests/` only | Unit/integration tests (**excludes** Playwright by default) |
| Browser E2E | `tests/browser/guest-navigation.playwright.mjs`, `tests/browser/circuit-lab-ui.playwright.mjs` | Separate npm scripts; require running server |

**Account persistence:** Turso/libSQL on Vercel when configured (`@libsql/client`, `docs/process/VERCEL_PRODUCTION_ACCOUNTS.md`); local SQLite (`.data/`). **Not Supabase.**

---

## 3. Claim-verification matrix

Status codes: **V-impl** verified implementation · **V-config** verified config/deployment check · **V-doc** documented only · **U** unverified · **X** inaccurate/outdated

| Claim | Verified value | Evidence | Function / lines | Status | Suggested PDF wording |
|-------|----------------|----------|------------------|--------|------------------------|
| 23 Division B events in catalog | **23** lesson entries, 23 event names | `public/olympiad.js` `groups` arrays | `practiceLessons` Map ~L50 | V-impl | “23 event-aligned practice lessons covering all 23 Division B events in the catalog.” |
| “25 lessons” | **23** event lessons + **2** interactives in README (remediated 2026-12-21) | `public/olympiad.js`; `README.md` | — | **OK** if wording kept | Do **not** claim 25 separate event slots |
| Guest catalog browse-only | Non-series cards gate sign-in / guest-only dialog | `public/dashboard.js` `appendCatalogSections`; `public/app.js` `showGuestOnlyLessonGate` ~L721–741 | V-impl | “Guests can browse the catalog; only Series Circuits runs interactively without an account.” |
| Guest interactive path | `seriesId` = `'series'` | `public/app.js` ~L72–74, `beginGuestCircuitDemo` ~L865–887 | V-impl | As stated |
| Guest auto-start | No Start click; `startGuestSessionBody` sets `active=true` | `public/app.js` ~L821–842, ~L630–646 | V-impl | “After acknowledgment, the guest lab session starts automatically.” |
| Guest text-only | `.guest-text-only` hides mic/captions; guest config disables voice | `public/style.css` ~L146+; `applyGuestTextInputMode` ~L610–627 | V-impl | As stated |
| Guest diagnosis API | `POST /api/guest/diagnose` | `api/guest/diagnose.mjs` → `handleGuestDiagnose` | `lib/guest-handlers.mjs` ~L55–79 | V-impl + **V-config** PROD returns JSON |
| Response includes `source` | `"local"` or `"deepseek"` | `lib/diagnose.mjs` `buildDiagnosePayload` ~L175–193 | V-config PROD `local` for consumption test | “Responses label whether interpretation used local rules or optional cloud AI.” |
| Classifier is rule-based | Regex patterns, no ML weights | `grading.mjs` `classifyLocally` ~L139–165 | V-impl | “Deterministic keyword-and-pattern rules—not a trained ML model.” |
| Categories predict/transfer | `uses-current`, `near-battery`, `same-path`, `unclear` | `grading.mjs` `allowedClassifications` ~L167–170 | V-impl | List categories |
| Open stage | `open-no-current`, `unclear` | `grading.mjs` ~L143–147 | V-impl | Guest demo uses `series` only (predict path) |
| Abstention / unclear | Empty text, explore, multi-label conflict → `unclear` | `grading.mjs` ~L141, ~L157–164 | V-impl | “Abstains when evidence is conflicting or insufficient.” |
| Negation handling | `NEGATION_BEFORE_CLAIM` in `matchesAny` | `grading.mjs` ~L103–118 | V-impl | Mention conservative negation |
| Feedback for uses-current | Fixed `say()` string | `public/app.js` ~L1519 | V-impl | Quote or paraphrase UI line |
| Near-battery auto-swap | `swapped = classification === 'near-battery'` | `public/app.js` ~L1515–1518 | V-impl | “May swap resistor positions to test the idea.” |
| Circuit I = V/(R1+R2) | `calculateCurrent` | `public/diagram.js` ~L37–44 | V-impl | State formula + ideal series |
| Default 6 V, 10 Ω, 20 Ω | `startSession` reset | `public/app.js` ~L1274–1276 | V-impl | Initial demo values |
| 0.20 A / 0.15 A | Tests assert | `tests/guest-circuit.test.mjs`; `tests/browser/circuit-lab-ui.playwright.mjs` | V-impl | As stated |
| Meters after first grade | `showMeters` only `compare`/`switch` | `public/app.js` ~L1125–1127; `updateCircuitReading` ~L116–130 | V-impl | “Meters appear after the first graded explanation.” |
| External AI off by default | `externalAiProcessingAllowed` false unless `PIP_EXTERNAL_AI=enabled` | `lib/privacy-features.mjs` ~L16–20 | V-impl | As stated |
| Fireworks gate | Needs flag + `FIREWORKS_API_KEY` | `lib/privacy-features.mjs` ~L30–32 | V-impl | As stated |
| Guest `aiAvailable` on production | **false** (spot-check) | PROD `/api/guest/config` | `guestConfigPayload` ~L18–26 | V-config | “Public guest deployment had cloud AI disabled at audit.” |
| Guest DB persistence of answers | Handler returns JSON only; no DB write in guest path | `lib/guest-handlers.mjs` | V-impl | “Guest answers are not stored in Pip’s account database.” |
| Data leaves device | Explanation JSON POST to Vercel | Client `fetch` `public/app.js` ~diagnose path | — | V-impl | Do **not** claim all data stays on device |
| CDN/server logs | Mentioned as external risk | `docs/safety/SAFETY_SECURITY_AUDIT.md` A15 | V-doc | Qualify retention |
| Automated test count | **157** pass (`npm test`) | `package.json` scripts; run 2026-12-21 | V-impl | “157 automated tests in `npm test` (excludes Playwright E2E).” |
| Playwright in 157 | **No** — separate scripts | `package.json` `test:guest-nav`, `test:circuit-lab-ui` | V-impl | Distinguish E2E |
| Dev benchmark 44/44 | **44/44** at HEAD run | `scripts/grading-benchmark-cases.mjs` (44 cases); `npm run benchmark` | V-impl | Synthetic development suite |
| Holdout 16/16 | **16/16**; same cases in `grading.test.mjs` regression | `scripts/grading-holdout-cases.mjs` | V-impl | Diagnostic/regression suite |
| Independent 30 first score | **10/30**, 100% abstention on `01bd627` snapshot | `docs/validation/independent_evaluation/evaluation_results.md` §5 | V-doc | First independent pass |
| Re-score 27/30 | **27/30** at HEAD on **same** labels | `run_independent_evaluation.mjs` run 2026-12-21 | V-impl | “Development re-score; not independent holdout.” |
| N002/N005/N027 | All predict **`unclear`** at HEAD | `independent_cases_reviewed.mjs`; `grading.mjs` | V-impl | Document mismatches |

---

## 4. Interview evidence audit (private workspace)

**Primary records (not on GitHub):**

| Record | Path | Date | Format | Public use |
|--------|------|------|--------|------------|
| Coach | `PSIC_Private/03_Research_Primary/interviews/evidence.from_repo_20261221/science_olympiad_coach_interview.md` | **Not documented** on record | Researcher **paraphrase** Q1–Q9; no verbatim transcript in repo | Permission claimed; no consent form in tree |
| Student | `.../student_post_use_interview_2026-12-14.md` | **2026-12-14** | **Verbatim** quotes; post-use retrospective | Guardian permission claimed; not think-aloud |

**Quote verification (student file):**

- “It actually caught the exact weird thing I was thinking.” — **Present** (Part 3 Q1, ~L64).
- “I didn't really go back and figure out why because I just wanted to be done.” — **Present** (Part 1 Q3, ~L28).
- Vocabulary too advanced — **Present** (~L56: “like it forgot I'm not in 8th grade”).
- Request visual / moving diagram — **Present** (~L56–57).

**Fourth-grade informal use:** **No separate participant record** found in `PSIC_Private/` search (no “fourth grade” / “4th grade” hits). Student file does not establish a second distinct usability participant—only reference is reading level (“not in 8th grade”).

**Principal / think-aloud:** Explicitly **excluded** per `PSIC_Private/07_Evidence_Package/interview_record_index.md`.

**Coach sample:** Do not quote as direct speech; use “coach-reported” / paraphrase framing.

---

## 5. Benchmark provenance

| Dataset | Size | Origin | Used for tuning? | Result (HEAD / documented) | Valid interpretation |
|---------|------|--------|------------------|----------------------------|----------------------|
| Development | 44 | Developer-authored synthetic; `grading-benchmark-cases.mjs` | Yes (iterative pattern work) | **44/44** exact match | Regression on known phrasing families |
| Diagnostic holdout | 16 | `grading-holdout-cases.mjs` | Yes (documented in `accuracy_progress.md` §4) | **16/16**; also in `grading.test.mjs` | **Regression**, not independent generalization |
| Independent reviewed | 30 | `independent_cases_reviewed.mjs`; labels `reviewer_labels_final_2026-12-20.csv` | **Labels fixed before scoring**; **re-score after tuning uses same 30** | First pass **10/30** (`01bd627` snapshot); re-score **27/30** (HEAD) | First pass: independent; **27/30 is diagnostic re-score only** |

### N002, N005, N027 (HEAD classifier)

| ID | Reviewer label | Student answer (abbrev.) | Pip at HEAD | Why |
|----|----------------|--------------------------|-------------|-----|
| N002 | `same-path` | Garden-hose flow analogy | `unclear` | No analogy→current mapping (`grading-reviewed-regression-cases.mjs` ID-B6 note) |
| N005 | `near-battery` | “right after the cell … hasn't been reduced” | `unclear` | Patterns require explicit comparative “stronger/higher near battery” (`grading.mjs` NEAR_BATTERY_PATTERNS) |
| N027 | `uses-current` | “burns energy … reading … drops” | `unclear` | Energy-only wording intentionally not mapped (`ID-A4` negative case) |

---

## 6. Circuit scientific-accuracy audit

| Item | Finding | Evidence |
|------|---------|----------|
| Topology | Single series loop, two resistors, one ideal battery | `public/diagram.js` `draw()` series mode |
| Formula | I = V / (R1 + R2); open switch → 0 | `calculateCurrent` ~L37–44 |
| Initial | 6 V, 10 Ω + 20 Ω → **0.20 A** | Default `app.js` ~L1274–1276; tests |
| Modified | 6 V, 10 Ω + 30 Ω → **0.15 A** | `changeResistance`; tests |
| Meter A/B | Same computed current when shown | `diagram.js` meters ~L168–170 |
| Probe positions | A between resistors; B after second (default) | `diagram.js` ~L121–133 |
| Swap order | `swapped` exchanges first/second; total R unchanged if values unchanged | `public/app.js` `scene()` ~L1077–1080, `swapResistors` |
| Assumptions | Ideal DC, no wire resistance, no component tolerance stated in UI | Implicit in code |

---

## 7. Privacy and data-flow findings

- **Guest (Vercel):** No account DB; diagnosis POST; optional AI only if enabled server-side; `sessionStorage` for notice ack (`public/guest-demo.mjs`).
- **Signed-in:** Turso/SQLite for username, password hash, session hash, progress (`docs/safety/PRIVACY_AND_SAFETY.md`); coach/diagnose answer text **not** described as persisted in DB.
- **Do not claim:** COPPA/FERPA compliance; universal non-retention; on-device-only processing.

---

## 8. Automated testing findings

| Suite | Command | Count at HEAD | Scope |
|-------|---------|---------------|--------|
| Unit/integration | `npm test` | **157 passed** | `tests/` (access, grading, guest, privacy, auth, etc.) |
| Playwright guest nav | `npm run test:guest-nav` | 13 tests (not in 157) | Requires local server |
| Playwright circuit UI | `npm run test:circuit-lab-ui` | 24 tests (not in 157) | Requires local server |

No measured **student learning gains** or **usability study** beyond n=1 post-use interview.

---

## 9. Unsupported, outdated, or conflicting claims

| Issue | Resolution for PDF |
|-------|-------------------|
| README “25 lessons” | Use **23** or explain 23 + 2 full-server circuit modes |
| `DEPLOYMENT_MISMATCH_INVESTIGATION.md` commit `a74170e` | Do not cite as current prod SHA without verification |
| Coach interview date | State **not recorded** |
| Caroline Jeyadoss Team Leader | **User-provided**; **not** in repository—OK in acknowledgements per student; do not invent TL guidance |
| “Independent validation” for 27/30 | **Reject** — re-score label |
| Supabase | **Reject** — use Turso/SQLite |

---

## 10. Prioritized blockers before submission

1. **Screenshots** from production (not fabricated)—see Pass 3 checklist.  
2. **Verify Vercel deploy commit** matches `0fbf9a7` or document delta.  
3. **Fix competition naming** consistently (PSIC Standard Track per registration).  
4. **PDF render pipeline** (pandoc not installed locally).  
5. ORISE demonstration video URL (public, no password): **https://youtu.be/Ei0oKN03DNs**.  
6. Confirm **Team Leader** spelling/role only from registration (repo unverified).

---

*End Pass 1.*