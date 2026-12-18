# Development timeline — Science Olympiad Lab (Pip)

Chronological record of **Science Olympiad Lab (Pip)** for PSIC Process & Learning evidence. Milestones are anchored to **Git commit history** on `main` (author dates, file diffs). Technical claims cite paths in this repository; interview results, classroom outcomes, and team roles outside Git are marked **[TEAM INPUT NEEDED]**.

**Stack:** Node.js 22.13+ HTTP server (`server.mjs`), static browser client (`public/`), SQLite accounts (`accounts.mjs`), no npm dependencies in the application tree.

**Design reference (not dated in Git):** `README.md` describes a “Jr. Explorer prototype” from a five-screen tutor storyboard (`../melania-superintelligence-award/tutor-mockups.pdf`). That PDF is **outside** this repository.

---

## Commit index (oldest → newest)

| Date | Commit | Message (subject) | Phase |
|------|--------|-------------------|--------|
| 2026-09-07 | `a6d2b18` | Add project scaffold and env template | Foundation |
| 2026-09-14 | `68d54e0` | Add SQLite accounts and request rate limits | Foundation |
| 2026-09-21 | `2268873` | Add exploration diagram specs and tests | Core learning / exploration |
| 2026-09-28 | `dc000fb` | Add Division B practice catalog and dashboard | Core learning |
| 2026-10-12 | `774303a` | Add circuit diagram renderer and tree visuals | Circuit Lab |
| 2026-10-19 | `9f628ea` | Add lesson shell HTML and base styles | Core learning |
| 2026-11-02 | `c8f3b93` | Implement Circuit Lab session client | Circuit Lab |
| 2026-11-09 | `13c42f7` | Add Pip character animation and artwork | Pip & voice |
| 2026-11-16 | `688148b` | Add voice capture, hosted playback, and mic UI | Pip & voice |
| 2026-11-23 | `16d4301` | Add explore mode, account UI, and lesson evidence | Backend & exploration |
| 2026-11-30 | `60e82e8` | Wire HTTP server, diagnose API, and Deepgram bridge | Backend & exploration |
| 2026-12-12 | `f6a7904` | Document setup, lessons, voice, and public demo | Documentation |
| 2026-12-17 | `cfe7b47` | Add PSIC objective research preparation docs | Research |
| 2026-12-17 | `8a29cad` | Improve student privacy and demo safety | Safety |
| 2026-12-17 | `3e73bba` | Add synthetic grading validation benchmark | Validation |
| 2026-12-17 | `ffcd051` | Validate and improve misconception grading | Validation |

Git author on inspected commits: **Akshara Bharath**. That records who committed; it does not prove sole authorship of every line.

---

## Phase 1 — Foundation and project setup (September 2026)

### 2026-09-07 — `a6d2b18` — Add project scaffold and env template

| Field | Detail |
|-------|--------|
| **What changed** | Added `.gitignore` (secrets, `.data/`, `.env`) and `.env.example` with optional `PORT`, Fireworks, Deepgram, and HTTPS origin placeholders. |
| **Files** | `.gitignore`, `.env.example` |
| **Why it mattered** | Established a reproducible local project boundary: keep API keys and SQLite off Git while documenting how operators configure optional AI/voice and ports. |

### 2026-09-14 — `68d54e0` — Add SQLite accounts and request rate limits

| Field | Detail |
|-------|--------|
| **What changed** | Introduced `accounts.mjs` (scrypt password hashing, sessions, lesson completion rows) and `access.mjs` (in-memory per-minute caps for login and paid provider routes). Added `access.test.mjs` with **3** Node tests. |
| **Files** | `accounts.mjs`, `access.mjs`, `access.test.mjs` |
| **Why it mattered** | Pip could persist per-user practice progress on loopback and throttle abusive login or API traffic during shared demos—without yet exposing a full lesson UI or HTTP server in this history. |

---

## Phase 2 — Core learning experience (September–October 2026)

### 2026-09-21 — `2268873` — Add exploration diagram specs and tests

| Field | Detail |
|-------|--------|
| **What changed** | Server module for exploration visuals: bounded context, shape grammar, tree/airway special cases. **4** automated tests in `exploration.test.mjs`. |
| **Files** | `exploration.mjs`, `exploration.test.mjs` |
| **Why it mattered** | Laid groundwork for “draw and explain” turns (distinct from Circuit Lab misconception labels) with machine-checkable geometry and parsing rules. |

### 2026-09-28 — `dc000fb` — Add Division B practice catalog and dashboard

| Field | Detail |
|-------|--------|
| **What changed** | Authored **25** practice lessons across **2027 Division B** event metadata in `public/olympiad.js`; dashboard navigation (`dashboard.js`, `dashboard.css`); teaching helpers (`teaching.js`, `tutorial.js`) for guided steps when students are stuck. |
| **Files** | `public/olympiad.js`, `public/dashboard.js`, `public/dashboard.css`, `public/teaching.js`, `public/tutorial.js` |
| **Why it mattered** | Pip became a Science Olympiad practice shell—not only Circuit Lab—with multiple-choice grading via `pickAnswer()` and authored explanations per event. |

### 2026-10-19 — `9f628ea` — Add lesson shell HTML and base styles

| Field | Detail |
|-------|--------|
| **What changed** | Application chrome: `index.html` layout (dashboard, session, sign-in hooks) and `style.css` for lesson and Pip surfaces. |
| **Files** | `public/index.html`, `public/style.css` |
| **Why it mattered** | Provided the host page for catalog browsing and interactive sessions before the large Circuit Lab client and server were wired in later commits. |

---

## Phase 3 — Circuit Lab development (October–November 2026)

### 2026-10-12 — `774303a` — Add circuit diagram renderer and tree visuals

| Field | Detail |
|-------|--------|
| **What changed** | `public/diagram.js` for series circuits, meters, probes, and component layout; `public/tree.js` for exploration tree diagrams. |
| **Files** | `public/diagram.js`, `public/tree.js` |
| **Why it mattered** | Circuit Lab tutoring depends on accurate, interactive diagrams and readouts tied to Ohm’s law and series-circuit rules documented later in `README.md`. |

### 2026-11-02 — `c8f3b93` — Implement Circuit Lab session client

| Field | Detail |
|-------|--------|
| **What changed** | Primary lesson controller: stages (`predict`, `transfer`, `open`, `explore`), speech/answer handling, circuit mutations, review cards, integration points for diagnose/coach APIs (~1,150 lines). |
| **Files** | `public/app.js` |
| **Why it mattered** | Delivered the core interactive misconception tutor flow (e.g., equal current vs “uses up current,” open-switch reasoning) that the server and local classifier later interpret. |

---

## Phase 4 — Pip and voice integration (November 2026)

### 2026-11-09 — `13c42f7` — Add Pip character animation and artwork

| Field | Detail |
|-------|--------|
| **What changed** | `public/character.js` lip-sync and pose logic; `public/pip-character.png` artwork. |
| **Files** | `public/character.js`, `public/pip-character.png` |
| **Why it mattered** | Gave the tutor a consistent visual identity aligned with the storyboard-inspired “Pip” character in user-facing docs. |

### 2026-11-16 — `688148b` — Add voice capture, hosted playback, and mic UI

| Field | Detail |
|-------|--------|
| **What changed** | Browser recording pipeline (`recorder.js`), Web Audio playback and browser TTS fallback (`voice.js`), server-streamed PCM (`hosted-voice.js`), mic status frames (`mic-frames.js`). |
| **Files** | `public/voice.js`, `public/recorder.js`, `public/hosted-voice.js`, `public/mic-frames.js` |
| **Why it mattered** | Enabled hands-free practice: capture utterances, show transcripts, pause the mic during playback—prerequisites for Deepgram integration on the server. |

---

## Phase 5 — Backend and exploration integration (November 2026)

### 2026-11-23 — `16d4301` — Add explore mode, account UI, and lesson evidence

| Field | Detail |
|-------|--------|
| **What changed** | Client explore flow (`explore.js`), sign-in UI (`account.js`), lesson evidence helpers (`lesson-evidence.js`). |
| **Files** | `public/explore.js`, `public/account.js`, `public/lesson-evidence.js` |
| **Why it mattered** | Connected exploration visuals to the lesson shell and let students register, sign in, and attach evidence-style review without blocking on the HTTP server commit that followed. |

### 2026-11-30 — `60e82e8` — Wire HTTP server, diagnose API, and Deepgram bridge

| Field | Detail |
|-------|--------|
| **What changed** | `server.mjs`: static file service, `/api/diagnose`, `/api/coach`, accounts routes, Fireworks/DeepSeek JSON parsing, **`classifyLocally()` inline** (later extracted to `grading.mjs`), exploration endpoints. `transcribe.mjs` forwards clips to Deepgram when configured. |
| **Files** | `server.mjs`, `transcribe.mjs` |
| **Why it mattered** | Turned the client modules into a runnable end-to-end tutor: optional cloud classification with deterministic local fallback, plus Division B coach grading with server-side validation of model `choice` indices. |

---

## Phase 6 — Documentation (December 2026)

### 2026-12-12 — `f6a7904` — Document setup, lessons, voice, and public demo

| Field | Detail |
|-------|--------|
| **What changed** | Full `README.md`: run instructions, Division B scope, Circuit Lab walkthrough, guided help, exploration, Fireworks/Deepgram setup, account data flows, **cloudflared** demo steps, access boundaries. At this point README described **open registration by default** on public HTTPS demos (revised on 2026-12-17). |
| **Files** | `README.md` |
| **Why it mattered** | Made the integrated prototype operable by judges, coaches, and teammates; recorded Deepgram pricing checked **December 12, 2026** (commercial reference, not a learning outcome). |

---

## Phase 7 — Research, safety, and validation (December 2026)

*This phase is mostly **documentation, policy, and synthetic evaluation** layered on the working application—not greenfield feature work.*

### 2026-12-17 — `cfe7b47` — Add PSIC objective research preparation docs

| Field | Detail |
|-------|--------|
| **What changed** | PSIC Objective framing (`docs/research/objective/`), student/coach **interview protocols** and note templates (`docs/research/interviews/`), `PRIVATE_RESEARCH_GUIDE.md`, `.gitignore` entry for `docs/research/private/`. |
| **Files** | `docs/research/**`, `.gitignore` |
| **Why it mattered** | Supported Objective Definition & Relevance with structured inquiry—without storing participant data in Git. |
| **Evidence limit** | **No** completed interviews, transcripts, or findings in the repository. **[TEAM INPUT NEEDED]** for offline execution. |

### 2026-12-17 — `8a29cad` — Improve student privacy and demo safety

| Field | Detail |
|-------|--------|
| **What changed** | In-app **Privacy & Safety** (`public/privacy.js`, `public/privacy-gate.mjs`, `index.html`, `app.js`); `docs/safety/PRIVACY_AND_SAFETY.md`; `resolveRegistrationOpen()` and **closed-by-default signup** on public HTTPS origins; `privacy.test.mjs` (**3** tests); extended `access.test.mjs`. |
| **Files** | `.env.example`, `README.md`, `access.mjs`, `access.test.mjs`, `docs/safety/PRIVACY_AND_SAFETY.md`, `privacy.test.mjs`, `public/privacy.js`, `public/privacy-gate.mjs`, `public/app.js`, `public/index.html`, `public/style.css`, `server.mjs` |
| **Why it mattered** | Reduced demo risk (stranger signups, undisclosed mic/third-party flows) and gave students an explicit disclosure before the first **Start session** per visit (acknowledgement in memory only—not stored consent). |

### 2026-12-17 — `3e73bba` — Add synthetic grading validation benchmark

| Field | Detail |
|-------|--------|
| **What changed** | Extracted `classifyLocally()` to **`grading.mjs`**; **44-case** development benchmark (`grading-benchmark-cases.mjs`, `grading-benchmark.mjs`); `grading.test.mjs`; `docs/validation/GRADING_BENCHMARK.md` documenting architecture and **pre-tuning** metrics. |
| **Files** | `grading.mjs`, `grading-benchmark-*.mjs`, `grading.test.mjs`, `docs/validation/GRADING_BENCHMARK.md`, `server.mjs` (imports `grading.mjs`) |
| **Why it mattered** | Made Circuit Lab misconception grading **testable without API keys** and measurable on developer-written utterances before further rule edits. |
| **Baseline (synthetic, local classifier only)** | **84.1%** accuracy (**37/44**); **2** false positives when expected `unclear` (cases P14, P15). Documented in `GRADING_BENCHMARK.md`; reproducible on the parent commit’s `grading.mjs`. |

### 2026-12-17 — `ffcd051` — Validate and improve misconception grading

| Field | Detail |
|-------|--------|
| **What changed** | Rule updates in `grading.mjs` (near-battery, paraphrase, open-circuit phrasing); expanded `grading.test.mjs`; **16-case held-out** synthetic suite (`grading-holdout-cases.mjs`, `grading-holdout-benchmark.mjs`); updated metrics in `GRADING_BENCHMARK.md`. |
| **Files** | `grading.mjs`, `grading.test.mjs`, `grading-holdout-*.mjs`, `docs/validation/GRADING_BENCHMARK.md` |
| **Why it mattered** | Closed gaps found on the development suite while adding an **independent-style** synthetic check the team did not tune to 100%. |

#### Grading metrics (synthetic only — not real students)

| Suite | Cases | Result | Interpretation |
|-------|-------|--------|----------------|
| **Development benchmark** | 44 | **100%** (**44/44**) after `ffcd051` | Same cases used to guide rule changes—not independent validation of real speech. |
| **Held-out benchmark** | 16 | **62.5%** (**10/16**) | Fresh phrasing; **0** false positives when expected `unclear`; **6** false negatives (predicted `unclear` vs expected label). |

Both benchmarks use **synthetic strings** in `grading-benchmark-cases.mjs` and `grading-holdout-cases.mjs`. They do **not** measure DeepSeek/Fireworks accuracy or classroom learning.

**[TEAM INPUT NEEDED]:** Policy for further classifier changes before PSIC submission; manual browser QA logs.

---

## Implementation vs validation (summary)

| Kind of work | Commits | Examples |
|--------------|---------|----------|
| **Application implementation** | `a6d2b18` … `60e82e8` | Lessons, Circuit Lab, Pip, voice, server APIs |
| **Operator / user documentation** | `f6a7904` | `README.md` |
| **Research protocols** | `cfe7b47` | Interview guides (no results in repo) |
| **Safety & policy** | `8a29cad` | Privacy gate, registration defaults |
| **Synthetic validation** | `3e73bba`, `ffcd051` | Benchmarks, `grading.test.mjs` |

---

## Automated testing timeline (repository-evidenced)

| When introduced | File | Count | Commit |
|-----------------|------|-------|--------|
| 2026-09-14 | `access.test.mjs` | 3 | `68d54e0` (extended `8a29cad`) |
| 2026-09-21 | `exploration.test.mjs` | 4 | `2268873` |
| 2026-12-17 | `privacy.test.mjs` | 3 | `8a29cad` |
| 2026-12-17 | `grading.test.mjs` | 13 | `3e73bba`, `ffcd051` |

**Total:** 23 `node:test` cases. See `docs/process/TESTING_AND_ITERATION.md`.

---

## Current feature map (introduced by commit)

| Area | Paths | First commit |
|------|-------|--------------|
| Config | `.gitignore`, `.env.example` | `a6d2b18` |
| Accounts / access | `accounts.mjs`, `access.mjs` | `68d54e0`; policy `8a29cad` |
| Exploration logic | `exploration.mjs` | `2268873` |
| Division B catalog | `public/olympiad.js`, `public/dashboard.js` | `dc000fb` |
| Circuit visuals | `public/diagram.js` | `774303a` |
| Session UI shell | `public/index.html`, `public/style.css` | `9f628ea` |
| Circuit Lab client | `public/app.js` | `c8f3b93` |
| Pip | `public/character.js`, `pip-character.png` | `13c42f7` |
| Voice | `public/voice.js`, `recorder.js`, `hosted-voice.js` | `688148b` |
| Explore + account UI | `public/explore.js`, `account.js` | `16d4301` |
| Server / STT bridge | `server.mjs`, `transcribe.mjs` | `60e82e8` |
| Local grading module | `grading.mjs` | `3e73bba` |
| Privacy UI | `public/privacy.js`, `privacy-gate.mjs` | `8a29cad` |
| PSIC docs | `docs/research/**`, `docs/safety/**`, `docs/validation/**` | `cfe7b47`, `8a29cad`, `3e73bba` |
| Process templates | `docs/process/**` | **[Not in Git at documentation time]** — commit separately when ready |

---

## Items still needing team or developer confirmation

- Full team roster and workstream owners (**[TEAM INPUT NEEDED]**).
- Whether Division B / coach interviews were conducted; private notes location per `PRIVATE_RESEARCH_GUIDE.md`.
- Real student or coach sessions with Pip (artifacts not in repo).
- External storyboard PDF dates and authorship (`tutor-mockups.pdf`).
- `startSession` / `requestingMic` concurrency after privacy gate (**inspect `public/app.js`**).

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial timeline from git and repo inspection |
| 2026-12-17 | Pre-import vs post-import split (superseded) |
| 2026-12-17 | Rewritten to match 16-commit history (2026-09-07 through 2026-12-17) |
| 2026-12-17 | Doc revision dates aligned with Git (2026-12-17) |