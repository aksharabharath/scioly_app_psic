# Labeling rubric — Circuit Lab local classifier

Use these categories exactly as written. They match Pip’s deterministic `classifyLocally()` labels for Series Circuits (not Fireworks/AI coach).

**Series circuit facts (for judging):** In a single closed loop, current is the same everywhere; charge is not “used up” in the wire sense students sometimes describe; opening a switch breaks the loop so current stops (no steady flow). Near the battery alone does **not** imply higher current unless the student **claims** higher/stronger current there.

---

## Stages and prompts

| Stage | What the student sees (summary) |
|-------|----------------------------------|
| **predict** | Meters at **A** (before the 20 Ω resistor) and **B** (after). Pip asks whether current is higher at A, at B, or the **same at both**, and why. |
| **transfer** | **Fresh** series layout; meters at new A/B. Same comparison question — Pip expects **equal current** plus **why** (single path / no branches) for a committed `same-path` label on transfer. |
| **open** | Switch can open. Pip asks what happens to current at A and B when the switch opens, and why. |

---

## Categories

### `uses-current`

**Use when** the student claims current (or charge/amperage used like current) is **consumed, used up, lost, or lower after** a component because the component “takes” current — a common series-circuit misconception.

**Not enough alone:** vague “energy” without implying less current downstream.

### `near-battery`

**Use when** the student claims current is **greater/stronger/higher at or before** a point because it is **closer to the battery** or **ahead of** the resistor — without relying only on naming a location.

**Use `unclear` instead** if they only say “A is before the resistor” or “closer to the battery” **without** saying current is higher there.

### `same-path`

**Use when** the student claims current is **the same** at both points (equal amps, matching meters, one loop, current cannot split, etc.).

- On **predict**, equal-current reasoning is enough if clearly stated.
- On **transfer**, require **both** equal-current **and** series-path reasoning (one loop, no branches, cannot split, etc.). If they only say “same at both” with no path reason → `unclear`.

### `open-no-current` (open stage only)

**Use when** the student states **no current / no flow / zero amps** **and** explains the **open, broken, or incomplete** path (open switch, gap, loop interrupted, etc.).

**Use `unclear` if** only one of those is present (e.g. “no current” alone, or “switch is open” with no flow consequence).

### `unclear`

**Use when** the answer is too vague, off-topic, a bare letter choice, a question only, self-contradictory, hedged without a testable claim, or could reasonably fit multiple categories.

When two **committed** misconceptions or correct labels conflict in one answer → `unclear`.

---

## Rubric limitations

If a response is scientifically arguable or the rubric feels insufficient, note that in the **uncertainty** column. The evaluation team may refine rubric **wording** for future sets — but do not change labels post hoc to match Pip.

---

## Example illustrations (not from the evaluation packet)

| Illustration | Stage | Label |
|--------------|-------|-------|
| “Current is the same — one loop, nowhere to branch off.” | transfer | `same-path` |
| “A is closer to the battery.” (no magnitude claim) | predict | `unclear` |
| “No amps anywhere because the switch broke the loop.” | open | `open-no-current` |
| “The resistor eats current so B is lower.” | predict | `uses-current` |
| “Maybe same, maybe not.” | predict | `unclear` |