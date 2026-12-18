# Learning reflection — structured prompts (PSIC Process & Learning)

**Instructions:** Complete this document as a team using **your own words**. Do not ask an AI to invent personal experiences, feelings, or classroom outcomes. Mark any section you cannot yet answer as **[TEAM INPUT NEEDED]**.

**Repository context (factual, not reflection):** Science Olympiad Lab (Pip) is a Node.js + browser tutor for Division B practice, with optional Fireworks/Deepgram integrations, SQLite accounts, privacy/safety work, and synthetic grading benchmarks documented under `docs/validation/` and `docs/safety/`.

---

## 1. Technical concepts learned

*Prompt: What did you learn while building or validating Pip? Tie answers to specific files or features when possible.*

- **Circuit pedagogy and misconceptions:** Series current, “uses current,” near-battery reasoning, open switch — as implemented in `grading.mjs` and Circuit Lab stages in `public/app.js`.

  **Your notes:** [TEAM INPUT NEEDED]

- **Server-side security patterns:** Password hashing (scrypt), session cookies, origin checks — `accounts.mjs`, `server.mjs`.

  **Your notes:** [TEAM INPUT NEEDED]

- **Access control for demos:** `resolveRegistrationOpen()`, rate limits — `access.mjs`.

  **Your notes:** [TEAM INPUT NEEDED]

- **Client privacy UX:** In-memory disclosure gate — `public/privacy.js`, `public/privacy-gate.mjs`.

  **Your notes:** [TEAM INPUT NEEDED]

- **Qualitative research design (protocols only in repo):** Interview guides under `docs/research/interviews/`.

  **Your notes:** [TEAM INPUT NEEDED]

- **Evaluation design:** Development vs held-out synthetic benchmarks — `docs/validation/GRADING_BENCHMARK.md`.

  **Your notes:** [TEAM INPUT NEEDED]

---

## 2. Difficult problems encountered

*Prompt: Describe problems that were actually hard for the team. Avoid claiming difficulty you did not experience.*

| Problem area | What made it difficult? | What repo artifact relates? | Resolution status |
|--------------|-------------------------|-----------------------------|-------------------|
| Example: False-positive near-battery labels | Position phrases vs misconception claims | `grading.mjs`, P14/P15 in benchmark | Addressed in `ffcd051`; held-out still shows gaps |
| | [TEAM INPUT NEEDED] | | |
| | [TEAM INPUT NEEDED] | | |

---

## 3. Failed approaches and what changed

*Prompt: Document approaches you tried and abandoned. Do not fabricate failures.*

- **Approach tried:** [TEAM INPUT NEEDED]

  **Why it failed or was rejected:** [TEAM INPUT NEEDED]

  **What changed instead (evidence):** [TEAM INPUT NEEDED — commit hash or file]

- **Classifier tuning on the same 44 cases:** Team recognized that 100% on the development suite is not independent validation (documented in `GRADING_BENCHMARK.md`). **Follow-up:** held-out 16-case suite at 62.5%.

  **Your team’s interpretation:** [TEAM INPUT NEEDED]

---

## 4. How the project changed based on testing

*Prompt: Link changes to specific tests or benchmark results. Do not claim improved real-student outcomes unless you have data.*

| Trigger | Test or metric | Change made (if any) | Evidence |
|---------|----------------|----------------------|----------|
| Privacy gate race | `privacy.test.mjs` | Concurrent gate waiters | `public/privacy-gate.mjs` (commit `8a29cad`) |
| Registration defaults | `access.test.mjs` | `resolveRegistrationOpen()` | `access.mjs` (`8a29cad`) |
| 84.1% dev benchmark | `grading-benchmark.mjs` | Rule updates in `grading.mjs` | Commit `ffcd051` (100% on same 44 synthetic cases) |
| 62.5% held-out | `grading-holdout-benchmark.mjs` | **[TEAM INPUT NEEDED — change policy?]** | No classifier change after holdout (by design) |
| Diagram validation | `exploration.test.mjs` | **[TEAM INPUT NEEDED]** | |

**Did automated testing replace user testing?** [TEAM INPUT NEEDED]

---

## 5. What the team would do differently

*Prompt: Forward-looking, honest planning — not graded as promises.*

- **Research:** [TEAM INPUT NEEDED — e.g., conduct interviews before more classifier tuning?]

- **Evaluation:** [TEAM INPUT NEEDED — e.g., expand held-out cases before next rule change?]

- **Privacy:** [TEAM INPUT NEEDED — e.g., account deletion, parental flows?]

- **Engineering:** [TEAM INPUT NEEDED — e.g., fix `startSession` lock noted in code review?]

- **Scope:** [TEAM INPUT NEEDED]

---

## 6. New understanding of safe and responsible SI development

*Prompt: Connect to your project’s safety docs and privacy UI. Do not claim legal compliance unless counsel confirms.*

Reference materials in repo:

- `docs/safety/PRIVACY_AND_SAFETY.md`
- In-app Privacy & Safety dialog (`public/index.html`)
- `docs/research/PRIVATE_RESEARCH_GUIDE.md`

**Prompts to answer:**

1. What student data does Pip store vs send to third parties? [TEAM INPUT NEEDED]

2. Why is closed registration the default on public HTTPS demos? [TEAM INPUT NEEDED]

3. What is the difference between rate limits and API spending caps? [TEAM INPUT NEEDED]

4. Why are synthetic benchmarks insufficient for claiming real-world grading accuracy? [TEAM INPUT NEEDED]

5. How should minors use Pip with coach/parent involvement? [TEAM INPUT NEEDED]

---

## Submission checklist

- [ ] Every `[TEAM INPUT NEEDED]` section reviewed by at least one human author.
- [ ] No invented quotes from students, coaches, or judges.
- [ ] No claimed percentage improvement in real learning outcomes without data.
- [ ] Optional: link to demo recording or screenshots **[TEAM INPUT NEEDED]**.

---

## Revision history

| Date | Change |
|------|--------|
| 2026-12-17 | Initial prompt template only (no team reflections filled in) |
| 2026-12-17 | Commit references updated to current `main` history |
| 2026-12-17 | Referenced doc revision dates aligned to 2026-12-17 |