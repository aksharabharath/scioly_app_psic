/**
 * Independent evaluation cases — reviewer gold labels locked 2026-12-20.
 * Synthetic student responses; not real student data.
 * Do NOT tune grading.mjs against this file.
 */
export const INDEPENDENT_REVIEW = {
  completedDate: '2026-12-20',
  graderCommitsEvaluated: ['01bd6279afdd2a22cb0e391c69b753f2d6398041', '57606f8daa68b6b8c5bc6be7c000618d28227c6f'],
  labelSource: 'Independent coach/science educator review (de-identified); see reviewer_labels_final_2026-12-20.csv',
};

export const INDEPENDENT_CASES = [
  {id: 'N001', stage: 'predict', answer: 'its the same bc theres only one loop nothing branches off', expected: 'same-path'},
  {id: 'N002', stage: 'predict', answer: 'Think of one garden hose — the flow you measure at both ends matches if nothing leaks out sideways', expected: 'same-path'},
  {id: 'N003', stage: 'predict', answer: 'curent is equel at A nd B srry for spelling', expected: 'same-path'},
  {id: 'N004', stage: 'predict', answer: 'The lamp soaks up some amperage so the second meter has to show less', expected: 'uses-current'},
  {id: 'N005', stage: 'predict', answer: "I'd pick A — right after the cell the current hasn't been reduced yet", expected: 'near-battery'},
  {id: 'N006', stage: 'predict', answer: 'batteries push', expected: 'unclear'},
  {id: 'N007', stage: 'predict', answer: 'We soldered the joint with rosin flux in class last week', expected: 'unclear'},
  {id: 'N008', stage: 'predict', answer: 'Readings match everywhere but the resistor still nibbles charge along the way', expected: 'unclear'},
  {id: 'N009', stage: 'predict', answer: 'Ammeter right next to the source should read hotter than after the load', expected: 'near-battery'},
  {id: 'N010', stage: 'predict', answer: 'Each part grabs a slice so the stream thins out down the line', expected: 'uses-current'},
  {id: 'N011', stage: 'transfer', answer: 'Still one string of components so the amperage lines up on both gauges', expected: 'same-path'},
  {id: 'N012', stage: 'transfer', answer: "it's series wiring", expected: 'unclear'},
  {id: 'N013', stage: 'transfer', answer: 'First resistor hogs current so downstream is weaker', expected: 'uses-current'},
  {id: 'N014', stage: 'transfer', answer: 'No junctions anywhere so charge cant peel off — stays even', expected: 'same-path'},
  {id: 'N015', stage: 'transfer', answer: 'Upstream side ought to show more amps than right after the first resistor', expected: 'near-battery'},
  {id: 'N016', stage: 'transfer', answer: 'depends how the coach wired it', expected: 'unclear'},
  {id: 'N017', stage: 'transfer', answer: 'One path so flow should match but I still feel like A wins', expected: 'unclear'},
  {id: 'N018', stage: 'transfer', answer: 'same amps one route', expected: 'same-path'},
  {id: 'N019', stage: 'open', answer: 'Both ammeters flatline because the gap in the switch stops charges from circulating', expected: 'open-no-current'},
  {id: 'N020', stage: 'open', answer: 'With the loop cut nothing circulates past either probe anymore', expected: 'open-no-current'},
  {id: 'N021', stage: 'open', answer: 'The battery might still push voltage', expected: 'unclear'},
  {id: 'N022', stage: 'open', answer: 'No movement of charge since the pathway isnt complete anymore', expected: 'open-no-current'},
  {id: 'N023', stage: 'open', answer: 'flip switch up = off', expected: 'unclear'},
  {id: 'N024', stage: 'open', answer: 'Zero amps I guess though electrons might still drift through the metal', expected: 'unclear'},
  {id: 'N025', stage: 'predict', answer: 'In series the loop shares one current value everywhere — thats the rule we learned', expected: 'same-path'},
  {id: 'N026', stage: 'predict', answer: 'probably the same but i didnt actually measure', expected: 'unclear'},
  {id: 'N027', stage: 'predict', answer: 'The load burns energy so the reading past it drops', expected: 'uses-current'},
  {id: 'N028', stage: 'predict', answer: 'Since A sits ahead of the resistor it must have the bigger value', expected: 'near-battery'},
  {id: 'N029', stage: 'open', answer: 'broken loop means no flow hits either test point', expected: 'open-no-current'},
  {id: 'N030', stage: 'predict', answer: 'not stronger at A not stronger at B evenly spread', expected: 'same-path'},
];