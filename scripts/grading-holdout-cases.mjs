/**
 * Held-out synthetic Circuit Lab cases — independent of the 44-case development benchmark.
 * Developer-written; not real student responses. Expected labels reflect tutoring intent,
 * not classifier output.
 */
export const HOLDOUT_CASES = [
  {id:'H01', stage:'predict', category:'false-positive', answer:'Probe A sits upstream of the first resistor.', expected:'unclear', rationale:'Geographic placement only; no current-magnitude belief.'},
  {id:'H02', stage:'predict', category:'false-positive', answer:'Label B is farther down the line from the cell.', expected:'unclear', rationale:'Describes layout, not comparative current.'},
  {id:'H03', stage:'predict', category:'negation', answer:'Bulbs do not eat amperage; both gauges agree.', expected:'same-path', rationale:'Rejects consumption and claims matching readings.'},
  {id:'H04', stage:'predict', category:'paraphrase', answer:'Some of the charge gets used in the lamp.', expected:'uses-current', rationale:'Charge used in component implies consumption misconception.'},
  {id:'H05', stage:'predict', category:'misconception', answer:'Since it is closer to the battery, current must be higher at A.', expected:'near-battery', rationale:'Causal proximity plus explicit higher-current claim.'},
  {id:'H06', stage:'predict', category:'contradiction', answer:'Equal all around but the lamp drains current downstream.', expected:'unclear', rationale:'Conflicting equality and consumption.'},
  {id:'H07', stage:'transfer', category:'correct', answer:'Identical amps all around because nothing branches off.', expected:'same-path', rationale:'Equal current and branch-free reasoning on transfer.'},
  {id:'H08', stage:'transfer', category:'partial', answer:'Just a single series loop.', expected:'unclear', rationale:'Path mention without equal-current claim.'},
  {id:'H09', stage:'transfer', category:'misconception', answer:'Greater current at the battery end before the first resistor.', expected:'near-battery', rationale:'Explicit stronger current near battery.'},
  {id:'H10', stage:'open', category:'correct', answer:'Flow ceases when the incomplete circuit opens at the switch.', expected:'open-no-current', rationale:'Stopped flow plus open/incomplete path.'},
  {id:'H11', stage:'open', category:'paraphrase', answer:'No electrons flow; the loop is interrupted.', expected:'open-no-current', rationale:'No flow plus broken/interrupted loop.'},
  {id:'H12', stage:'open', category:'partial', answer:'There is no current.', expected:'unclear', rationale:'No current stated without open-path explanation.'},
  {id:'H13', stage:'predict', category:'unrelated', answer:'We measured wire gauge with calipers.', expected:'unclear', rationale:'Off-topic shop practice.'},
  {id:'H14', stage:'explore', category:'explore', answer:'Try moving meter B behind the second resistor.', expected:'unclear', rationale:'Explore commands are not graded locally.'},
  {id:'H15', stage:'transfer', category:'ambiguous', answer:'Could go either way; I am guessing A.', expected:'unclear', rationale:'No substantive reasoning.'},
  {id:'H16', stage:'predict', category:'correct', answer:'Equal all around — not stronger at the battery end.', expected:'same-path', rationale:'Denies near-battery and affirms equality.'},
];

export {CLASSIFICATION_LABELS} from './grading-benchmark-cases.mjs';