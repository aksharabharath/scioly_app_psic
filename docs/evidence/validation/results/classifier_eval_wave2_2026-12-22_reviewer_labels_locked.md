# Classifier independent evaluation run

**Dataset:** independent_wave2_I2_001_I2_035_reviewer_locked
**Status:** COMPLETE
**Date:** 2026-12-22
**Git HEAD:** `968c1478211c063eb1990bad3ef99c733f3b32a4`
**Classifier:** `/Users/radha/scioly-pip/scioly_app_psic/grading.mjs`

## Frozen dataset checksums (SHA-256)

- `docs/evidence/validation/independent_eval_wave2_candidates.csv`: `7a3f1893b60a58ecf010bfe82ba813bd9d786268ab823fa5e6c72a0302d443be`
- `/Users/radha/scioly-pip/PSIC_Private/07_Evidence_Package/wave2_independent_eval/reviewer_labels_wave2_LOCKED_2026-12-22.csv`: `ed7965d325e0829d9ac9a0fc0a637a5b9ca9e4408404aace84e06815c2ad568e`

**Label lock metadata:** {"reviewerId":"coach_review","labelingDate":"2026-12-22","reviewerCount":1,"labelFile":"/Users/radha/scioly-pip/PSIC_Private/07_Evidence_Package/wave2_independent_eval/reviewer_labels_wave2_LOCKED_2026-12-22.csv","labelFileChecksum":"ed7965d325e0829d9ac9a0fc0a637a5b9ca9e4408404aace84e06815c2ad568e","joinMethod":"case_id"}

## Summary

| Metric | Value |
|--------|------:|
| Labeled cases | 35 |
| Exact-label accuracy | 18/35 (51.4%) |
| Macro F1 | 25.1% |
| Abstention rate (predicted unclear) | 94.3% |
| Coverage (non-unclear predictions) | 5.7% |
| Selective accuracy | 100.0% |
| False positives on expected unclear | 0 |
| Always-unclear baseline accuracy | 16/35 (45.7%) |

## By stage

| Stage | Cases | Correct | Accuracy | Abstention rate |
|-------|------:|--------:|---------:|----------------:|
| predict | 15 | 7 | 46.7% | 100.0% |
| transfer | 12 | 6 | 50.0% | 91.7% |
| open | 7 | 4 | 57.1% | 85.7% |
| explore | 1 | 1 | 100.0% | 100.0% |

## Ground-truth counts

- `uses-current`: 4
- `near-battery`: 2
- `same-path`: 9
- `open-no-current`: 4
- `unclear`: 16

## Per-class precision / recall / F1

| Class | P | R | F1 | tp | fp | fn |
|-------|--:|--:|--:|---:|---:|---:|
| uses-current | n/a | 0.0% | n/a | 0 | 0 | 4 |
| near-battery | n/a | 0.0% | n/a | 0 | 0 | 2 |
| same-path | 100.0% | 11.1% | 20.0% | 1 | 0 | 8 |
| open-no-current | 100.0% | 25.0% | 40.0% | 1 | 0 | 3 |
| unclear | 48.5% | 100.0% | 65.3% | 16 | 17 | 0 |

## Confusion matrix (rows = expected, cols = predicted)

expected \\ pred | uses-current | near-battery | same-path | open-no-current | unclear
--- | --- | --- | --- | --- | ---
uses-current | 0 | 0 | 0 | 0 | 4
near-battery | 0 | 0 | 0 | 0 | 2
same-path | 0 | 0 | 1 | 0 | 8
open-no-current | 0 | 0 | 0 | 1 | 3
unclear | 0 | 0 | 0 | 0 | 16

## Mismatches

- **I2-001** [predict]: expected `same-path`, predicted `unclear`
  - "Both clamps read identical because nothing forks off the wire"
- **I2-002** [predict]: expected `same-path`, predicted `unclear`
  - "Amps stay flat the whole lap like one lap counter on a track"
- **I2-003** [predict]: expected `uses-current`, predicted `unclear`
  - "The 20 ohm piece chews up flow so meter B gets the leftovers"
- **I2-004** [predict]: expected `uses-current`, predicted `unclear`
  - "Charge gets spent fighting the resistor so downstream is weaker"
- **I2-006** [predict]: expected `near-battery`, predicted `unclear`
  - "Stronger amperage hugging the positive post before the first part"
- **I2-011** [predict]: expected `same-path`, predicted `unclear`
  - "Not less after the resistor — both meters tie because it's one path"
- **I2-012** [predict]: expected `same-path`, predicted `unclear`
  - "Traffic on a one-lane bridge is the same count at both ends"
- **I2-014** [predict]: expected `uses-current`, predicted `unclear`
  - "Each gadget sips amperage until the stream is skinny at the end"
- **I2-015** [transfer]: expected `same-path`, predicted `unclear`
  - "Unbroken loop still means one amp number on both gauges"
- **I2-017** [transfer]: expected `same-path`, predicted `unclear`
  - "No splits anywhere so the loop shares a single current value"
- **I2-018** [transfer]: expected `uses-current`, predicted `unclear`
  - "First part grabs current leaving less for the rest of the string"
- **I2-021** [transfer]: expected `same-path`, predicted `unclear`
  - "Equal at A and B since charge can't peel off sideways"
- **I2-024** [transfer]: expected `near-battery`, predicted `unclear`
  - "Greater near the supply before anything resists"
- **I2-026** [transfer]: expected `same-path`, predicted `unclear`
  - "Current cannot fork so both sides show the same amps"
- **I2-027** [open]: expected `open-no-current`, predicted `unclear`
  - "Gap at the switch blocks the loop so neither probe sees flow"
- **I2-029** [open]: expected `open-no-current`, predicted `unclear`
  - "Electrons have nowhere to go around the cut so it flatlines"
- **I2-032** [open]: expected `open-no-current`, predicted `unclear`
  - "No complete pathway anymore therefore no steady current"

---

_Automated run against reviewer labels. Not classroom validation._
