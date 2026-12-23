# Content-Change Report — `Pip_PSIC_11page_Assembly.md`

**Date:** December 22, 2026  
**Scope:** Markdown content only. No PDF regeneration, no scripts/CSS/diagrams/evaluation evidence/code changes.

---

## What Changed

### §1 Summary
- Replaced “Understanding responsible SI use” with **Responsible use of AI and hosted services** (accessible wording; hosted checking disclosure retained).
- Removed jargon (“POST to the deployment API,” “on-device-only,” “synthetic suites”).
- Shortened summary by removing the closing paragraph that repeated limitation themes.
- Clarified optional cloud services vs. documented **guest lesson** (authored rules).

### §2 Objective and Problem
- “In a coach interview, the coach described…” → **One coach described…**
- “These activities helped me choose…” → **These interviews helped me define…**

### §3 Solution
- Figure 2 caption: **twenty-three-event** catalog (not “lesson”); no claim of 23 full interactives.
- Circuit table and science text unchanged (6 V, 10+20 Ω → 0.20 A; 10+30 Ω → 0.15 A).

### §3.1 System Architecture
- Rule-system explanation rewritten for clarity (contradictory statements, ask to clarify).
- DeepSeek/Fireworks: described as **optional server-side classification** when operators enable it and the client requests it; distinguished from authored-rule guest lesson and in-browser meter math.
- “Guest demonstration” → **guest lesson** where relevant.

### §3.2 Demonstration
- “stages learning as predict → compare → switch” → **three steps: predict, compare, and switch**.
- Figure 6 caption: **after submitting an explanation** (matches guest flow: explain → classify → feedback → meters).

### §3.3 Testing and Evaluation
- Heading: **Testing and Evaluation** (not “Validation”).
- Table numbers unchanged (44/44, 16/16, 10/30, 27/30, 18/35, 19/45, 18/45 with percentages).
- Added explicit paragraphs for development/diagnostic sets, Wave 1 initial vs. re-score, Wave 2 exploratory-label disclosure, and Wave 3 single-reviewer / synthetic limitations (wording aligned to frozen records).

### §4 Safety and Limitations
- “Pip uses” → **Pip is designed to use** non-shaming feedback.
- Cloud AI: qualified with **December 2026 guest configuration spot-check** (off); not stated as universal production truth beyond that evidence.
- Limitations: reviewer-assigned labels; **one reviewer on Wave 3** called out.

### §5 Reflection
- Tied hose/battery/energy cases to **remaining Wave 1** disagreements.
- Clarified assistants did **not** conduct interviews or run evaluation records.

### §6 Next Steps
- Regional presentation sentence replaced with future **demonstration + structured feedback** wording (future tense).

### §7 References
- Reference **[5]** expanded per specification (all waves, December 2026, limitations).
- Reference **[11]** linked to PSIC requirements URL.
- **Tools and assistance** / **Acknowledgements** restored with accurate roles (Caroline as Team Leader, not developer/interviewer).

---

## Technical Statements Verified Against Implementation / Evidence

| Statement | Verification |
|-----------|----------------|
| Guest explanations sent to hosted service for checking | `POST /api/guest/diagnose`; guest-handlers → `buildDiagnosePayload` |
| Guest path does not write to account-progress DB | `handleGuestDiagnose` has no DB write; `guest_data_flow.md`, `privacy_claims_matrix.md` |
| Meter readings calculated in browser | `public/diagram.js` `calculateCurrent`; spot-check UI line |
| Documented guest lesson uses local authored rules | Spot-check `aiAvailable: false`, `source: "local"` |
| Optional Fireworks/DeepSeek classifies when `useAi` + env allow | `lib/diagnose.mjs` `classifyWithDeepSeek` |
| Circuit values 0.20 A / 0.15 A | 6/(10+20), 6/(10+30) |
| Evaluation table numbers | `EVALUATION_ARTIFACTS_CANONICAL.md`, wave JSON/md results |

---

## Statements Not Fully Verified Locally (Disclosed in Text)

| Topic | Status |
|-------|--------|
| **Live production** storage/logging beyond spot-check | Report states **not independently confirmed** |
| **Deployed Git SHA** on Vercel vs. repository | Spot-check notes SHA **not verified**; not claimed in assembly |
| **Wave 1–2 reviewer count** in limitations | Wave 3 **one reviewer** explicit; Waves 1–2 also single reviewer in records but not repeated in every paragraph |

---

## Unresolved Factual Questions (None Blocking)

1. **Demonstration video URL** — title page links to [https://youtu.be/Ei0oKN03DNs](https://youtu.be/Ei0oKN03DNs) (re-export PDF/HTML if binaries predate this update).
2. **Coach interview date** — not restated in body (December 14, 2026 retained for student only); reference [2] still generic paraphrase.

---

## Confirmation

- **No** evaluation datasets, frozen evaluation code, or historical result files modified.
- **No** application functionality modified.
- **No** PDF, CSS, export scripts, diagrams, or screenshots modified.
- **No** commit, push, or deploy performed.