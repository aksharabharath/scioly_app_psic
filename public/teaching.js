// These intentions are handled before any attempt to grade a student's answer.
export const lost = /\b(?:i (?:really |just )?(?:don['’]?t|do not) (?:know|understand|get it)|no (?:clue|idea)|i(?:['’]m| am) (?:lost|confused|stuck)|never (?:learned|studied)|start (?:from|with) the basics|teach me|help me|what is going on)\b/i;
export const asking = /\?|^(?:(?:hey |okay |ok |wait |so |but |and |pip |then |please )*)(?:what|why|how|where|who|which|when|is|are|does|do|can|could|would|explain|define|tell me|give me|remind me|help|hint)\b/i;
export const anatomyId = 'anatomy-and-physiology-b';
export const gasExchange = [
  {label:'Air sac', text:'An alveolus is a tiny air sac at the end of an airway in your lungs. The plural is alveoli. When you breathe in, air fills these sacs.'},
  {label:'Capillaries', text:'A mesh of tiny blood vessels called capillaries surrounds each alveolus. A thin wall separates the air inside the sac from the blood flowing past it.'},
  {label:'Gas exchange', text:'Oxygen moves from the air sac into the blood. Carbon dioxide moves the other way, from the blood into the sac, so you can breathe it out.'},
];

export function explainAnatomy(text) {
  if (/surround|around|capillar|blood vessel/i.test(text)) return 1;
  if (/oxygen|carbon dioxide|gas exchange|diffus/i.test(text)) return 2;
  if (/alveol|air sac/i.test(text)) return 0;
  return -1;
}

export function basicSteps(challenge) {
  return [
    {label:'Observe', text:challenge.setup},
    {label:'Focus', text:challenge.question},
    {label:'Reasoning', text:challenge.explanation},
  ];
}
