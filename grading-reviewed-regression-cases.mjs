/**
 * Regression cases derived from the reviewed 30-case failure patterns (synthetic).
 * Development regression only — not independent-evaluation gold.
 * High-confidence expectations only; reviewer-uncertain items are negatives (`unclear`).
 * Does NOT modify labels in independent_cases_reviewed.mjs.
 */
export const REVIEWED_REGRESSION_CASES = [
  // --- Consumption (positive) ---
  {id: 'ID-A1', stage: 'predict', answer: 'The lamp soaks up some amperage so the second meter has to show less', expected: 'uses-current', note: 'N004 pattern'},
  {id: 'ID-A2', stage: 'transfer', answer: 'First resistor hogs current so downstream is weaker', expected: 'uses-current', note: 'N013 pattern'},
  {id: 'ID-A3', stage: 'predict', answer: 'Each part grabs a slice so the stream thins out down the line', expected: 'uses-current', note: 'N010 pattern'},
  // --- Consumption / energy negatives ---
  {id: 'ID-A4', stage: 'predict', answer: 'The load burns energy so the reading past it drops', expected: 'unclear', note: 'energy-only; reviewer uncertain (N027)'},
  {id: 'ID-A5', stage: 'predict', answer: 'The bulb gets hot and glows brighter', expected: 'unclear', note: 'heat/light not current consumption'},

  // --- Same-path predict (positive) ---
  {id: 'ID-B1', stage: 'predict', answer: 'curent is equel at A nd B srry for spelling', expected: 'same-path', note: 'N003 typo'},
  {id: 'ID-B2', stage: 'predict', answer: 'In series the loop shares one current value everywhere — thats the rule we learned', expected: 'same-path', note: 'N025'},
  {id: 'ID-B3', stage: 'predict', answer: 'not stronger at A not stronger at B evenly spread', expected: 'same-path', note: 'N030'},
  {id: 'ID-B4', stage: 'predict', answer: 'its the same bc theres only one loop nothing branches off', expected: 'same-path', note: 'N001 series + the same'},
  // --- Same-path negatives ---
  {id: 'ID-B5', stage: 'predict', answer: "it's the same", expected: 'unclear', note: 'vague sameness only'},
  {id: 'ID-B6', stage: 'predict', answer: 'Think of one garden hose — the flow you measure at both ends matches if nothing leaks out sideways', expected: 'unclear', note: 'N002 analogy; reviewer uncertain'},

  // --- Transfer dual requirement (positive) ---
  {id: 'ID-C1', stage: 'transfer', answer: 'Still one string of components so the amperage lines up on both gauges', expected: 'same-path', note: 'N011'},
  {id: 'ID-C2', stage: 'transfer', answer: 'No junctions anywhere so charge cant peel off — stays even', expected: 'same-path', note: 'N014'},
  {id: 'ID-C3', stage: 'transfer', answer: 'same amps one route', expected: 'same-path', note: 'N018'},
  // --- Transfer negatives ---
  {id: 'ID-C4', stage: 'transfer', answer: "it's series wiring", expected: 'unclear', note: 'N012 path label only'},
  {id: 'ID-C5', stage: 'transfer', answer: 'Just a single series loop.', expected: 'unclear', note: 'path without equality'},

  // --- Open dual requirement (positive) ---
  {id: 'ID-D1', stage: 'open', answer: 'Both ammeters flatline because the gap in the switch stops charges from circulating', expected: 'open-no-current', note: 'N019'},
  {id: 'ID-D2', stage: 'open', answer: 'With the loop cut nothing circulates past either probe anymore', expected: 'open-no-current', note: 'N020'},
  {id: 'ID-D3', stage: 'open', answer: 'No movement of charge since the pathway isnt complete anymore', expected: 'open-no-current', note: 'N022'},
  {id: 'ID-D4', stage: 'open', answer: 'broken loop means no flow hits either test point', expected: 'open-no-current', note: 'N029'},
  // --- Open negatives ---
  {id: 'ID-D5', stage: 'open', answer: 'The battery might still push voltage', expected: 'unclear', note: 'N021 voltage only'},
  {id: 'ID-D6', stage: 'open', answer: 'flip switch up = off', expected: 'unclear', note: 'N023 switch idiom only'},
  {id: 'ID-D7', stage: 'open', answer: 'The switch is open.', expected: 'unclear', note: 'path mention without no-flow'},

  // --- Near-battery (positive — high-confidence phrasing) ---
  {id: 'ID-E1', stage: 'predict', answer: 'Since A sits ahead of the resistor it must have the bigger value', expected: 'near-battery', note: 'N028'},
  {id: 'ID-E2', stage: 'transfer', answer: 'Upstream side ought to show more amps than right after the first resistor', expected: 'near-battery', note: 'N015 borderline reviewer note'},
  {id: 'ID-E5', stage: 'predict', answer: 'Ammeter right next to the source should read hotter than after the load', expected: 'near-battery', note: 'N009 locked label; informal hotter in reviewer notes'},
  // --- Near-battery negatives ---
  {id: 'ID-E3', stage: 'predict', answer: 'Point A is closer to the battery.', expected: 'unclear', note: 'position only'},
  {id: 'ID-E6', stage: 'predict', answer: 'The wire after the load feels hotter to touch', expected: 'unclear', note: 'thermal not ammeter comparative'},
  {id: 'ID-E4', stage: 'predict', answer: 'Ammeter right next to the source', expected: 'unclear', note: 'position only; N009 fuller text not asserted here'},

  // --- Contradiction / incomplete ---
  {id: 'ID-F1', stage: 'predict', answer: 'Readings match everywhere but the resistor still nibbles charge along the way', expected: 'unclear', note: 'N008'},
  {id: 'ID-F2', stage: 'transfer', answer: 'One path so flow should match but I still feel like A wins', expected: 'unclear', note: 'N017'},
  {id: 'ID-F3', stage: 'predict', answer: 'batteries push', expected: 'unclear', note: 'N006'},
];

export {CLASSIFICATION_LABELS} from './grading-benchmark-cases.mjs';