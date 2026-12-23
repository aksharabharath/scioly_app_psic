# Pip — PSIC demonstration video script (v3, remediated)

**Target length:** ≤ 4:00 (ORISE). **Recording host:** [https://pipscioly.vercel.app](https://pipscioly.vercel.app) guest Series Circuits (rehearse on local `node server.mjs` only as backup).  
**Evidence commit (manuscript alignment):** `1937c8e338ecad011c16cdd7098082c4a9d2b429` — **deployed production SHA not verified** against this commit.  
**Provenance:** Remediated 2026-12-21 from `Pip_PSIC_11page_Assembly.md`, `PSIC_Private/02_Video/DEMO_STORYBOARD.md`, and forensic-audit corrections. Akshara’s full timed v3 draft was **not** in the workspace; review this file against your recording outline before filming.

**AI tools (submission disclosure):** Cursor, OpenAI Codex, ChatGPT for coding and drafting; optional DeepSeek may appear in **optional** cloud-model configuration—**not** cited for Pip artwork or raw video capture (team uncertain on any other generative art use).

---

## 0:00–0:35 — Problem and objective

**On screen:** Title card → brief face cam optional.

**Say:**

> I’m Akshara Bharath. I built **Pip**, a browser practice platform for **Division B Science Olympiad**. Multiple-choice keys tell you *what* was wrong; they often don’t tell you *which misconception* you had. Two students can pick the same letter for different reasons.
>
> On **7 December 2026** I interviewed a Science Olympiad coach—reported as a **researcher paraphrase** in my repo—and they described students who check the key, say they understand, and move on unless someone asks why the first answer was wrong. On **14 December**, one student told me in a retrospective—they’re **not** my sibling and gave permission for these quotes on **public GitHub**—*“I didn’t really go back and figure out why because I just wanted to be done.”* Later they said Pip *“actually caught the exact weird thing I was thinking.”* That’s **n=2** qualitative input—not proof Pip teaches better.
>
> **Objective:** elicit explanations, classify them with **transparent local rules**—not machine learning on this demo path—and connect feedback to an interactive circuit lab.

---

## 0:35–1:05 — Enter guest demo

**On screen:** `pipscioly.vercel.app` → guest / Circuit Lab entry → read guest notice → **Continue**.

**Say:**

> Pip’s **guest demo** needs no account. Guests can **browse** all **23** event lessons but only **Series Circuits** is fully interactive without signing in. I’m in **text-only** guest mode: no hosted voice here.
>
> Important for privacy: when I submit an explanation, the browser **POSTs my text to Pip’s server** on Vercel for classification. Readings on the ammeters are computed **in my browser**. Guest explanations are **not** saved to Pip’s **account database** for signed-in progress—but I **cannot** promise the hosting provider keeps **zero** request logs.

---

## 1:05–2:15 — Predict → explain → local classify → equal meters

**On screen:** Start Series session → **predict** phase (ammeters hidden or not yet emphasized) → select answer → type:

`A, because the resistor uses up some current.`

→ **Send**.

**Say:**

> Pip asks me to predict before I lean on meters. I’ll give a common wrong idea: current gets **used up** along the path.
>
> The server response uses **`source: local`** on today’s guest configuration—**auditable keyword and pattern rules** in `grading.mjs`, not a trained student model. Pip challenges the “used up” story and shows **both ammeters at the same reading**—**0.20 amps** with the default **6 volts** and **10 plus 20 ohms**. Those numbers come from Pip’s simulation code, not from a language model inventing physics.

---

## 2:15–2:50 — Resistor change (30 Ω → 0.15 A)

**On screen:** In compare/switch stage, set second resistor to **30 Ω** (control or command).

**Say:**

> Same single loop: when I increase total resistance to **40 ohms**, current drops to **0.15 amps** at **both** meters. That’s Ohm’s law in code—ideal series DC, not a claim about real wires and batteries in the room.

**Do not:** swap resistor positions as the “fix” for the uses-current explanation unless you start a **new** session with a **near-battery** sentence.

---

## 2:50–3:35 — Validation honesty (synthetic + tests)

**On screen:** Optional lower-third bullets or quick cut to repo diagram; no need to show code.

**Say:**

> How did I test the classifier? **Forty-four** and **sixteen** cases are **developer-written synthetic** suites in automated tests. For a harder check I wrote **thirty more synthetic** explanations and had the **same coach**—who I interviewed—lock labels on **20 December** **before** I scored them. The **first untouched pass** was **ten of thirty**, with a lot of conservative **unclear** abstentions. After documented rule work, a **re-score of the same thirty** reached **twenty-seven of thirty**—that measures iteration, **not** new students. **Thirty-five** more candidates wait for labeling—**no** accuracy yet.
>
> **`npm test`** reports **one hundred seventy** passing tests at commit **`1937c8e`** in my public repository. Playwright browser tests are separate.

---

## 3:35–4:00 — Close

**On screen:** Return to landing or Pip logo.

**Say:**

> Pip is **extra practice** between coach contact hours—not a replacement. Optional cloud AI exists behind flags, but this guest path is **rule-first** because judges and students deserve behavior I can test. I used AI assistants to help me code and draft; I’m responsible for verifying the science. Thank you.

**Do not say:** “90% accurate with real students,” “all data stays on device,” “proven learning gains,” or “production runs exactly commit 1937c8e” without deploy verification.

---

## Source cards (optional B-roll, ~3 s each)

| Theme | Citation (short on screen) |
|-------|----------------------------|
| Self-explanation | Chi et al., 1994, *Cognitive Science* |
| Misconception measurement | See `docs/research/literature_review.md` table |
| Pip scope | 23 Division B lessons; guest interactive = Series only |

---

## Pre-flight checklist

- [ ] Guest config shows `aiAvailable: false` (spot-check doc 2026-12-21).  
- [ ] uses-current sentence → `source: local` + ~**0.20 A** meters.  
- [ ] 30 Ω change → ~**0.15 A** both meters.  
- [ ] Quotes and n=2 / synthetic / re-score disclaimers spoken once.  
- [x] Public video URL on assembly title page: https://youtu.be/Ei0oKN03DNs