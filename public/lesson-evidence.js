function drawParallel(container, branchOpen) {
  container.innerHTML = `<svg class="parallel-circuit" viewBox="0 0 480 225" role="img" aria-label="Two 12 ohm branches across a 6 volt battery. Branch B is ${branchOpen ? 'open' : 'closed'}.">
    <g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
      <path d="M65 177V43M416 43V177H260M216 177H65M235 155V198M245 166V187"/>
      <path d="M216 177H235M245 177H260M65 108H205M275 108H416"/>
      <path d="M65 43H205M275 43H416"/>
      <rect x="205" y="31" width="70" height="24" rx="5" fill="#282a41"/>
      <rect x="205" y="96" width="70" height="24" rx="5" fill="#282a41"/>
    </g>
    <g fill="currentColor" font-size="16" font-weight="650" text-anchor="middle">
      <text x="240" y="22">A · 12 Ω</text><text x="240" y="87">B · 12 Ω</text>
      <text x="240" y="218">6 V</text>
    </g>
    ${branchOpen ? '<g stroke-linecap="round" stroke-width="4"><path d="M317 108H351" stroke="#212236"/><path d="M318 108L349 90" stroke="#f5bd72"/></g>' : ''}
  </svg>`;
}

const illnessBars = `<svg class="parallel-circuit" viewBox="0 0 480 225" role="img" aria-label="Of 30 people who ate salad, 18 became ill. Of 30 who skipped salad, 6 became ill.">
  <g fill="#777895" font-size="12" text-anchor="middle">
    <text x="133" y="191">0</text><text x="222" y="191">10</text><text x="311" y="191">20</text><text x="400" y="191">30</text>
  </g>
  <g fill="none" stroke="#4c5068"><path d="M133 158H400M133 152v13m89-13v13m89-13v13m89-13v13"/></g>
  <g fill="#c4c7df" font-size="15" text-anchor="end"><text x="117" y="64">Ate salad</text><text x="117" y="122">Skipped it</text></g>
  <g fill="#34364f"><rect x="133" y="45" width="267" height="25" rx="6"/><rect x="133" y="103" width="267" height="25" rx="6"/></g>
  <g fill="#a6ead2"><rect x="133" y="45" width="160" height="25" rx="6"/><rect x="133" y="103" width="53" height="25" rx="6"/></g>
  <g fill="#efedf7" font-size="15"><text x="306" y="64">18</text><text x="198" y="122">6</text></g>
  <text x="267" y="217" fill="#c4c7df" text-anchor="middle" font-size="14">People who became ill</text>
</svg>`;

const coolingChart = `<svg class="parallel-circuit" viewBox="0 0 480 225" role="img" aria-label="Both cups start at 70 degrees Celsius. After five minutes cup A is 60 degrees and cup B is 50 degrees.">
  <g fill="none" stroke="#4c5068"><path d="M70 26V168h315M70 42h315M70 84h315M70 126h315"/></g>
  <g fill="#c4c7df" font-size="14" text-anchor="end"><text x="63" y="46">70 °C</text><text x="63" y="88">60 °C</text><text x="63" y="130">50 °C</text></g>
  <path d="m70 42 315 42" fill="none" stroke="#a6ead2" stroke-width="3"/>
  <path d="m70 42 315 84" fill="none" stroke="#f5bd72" stroke-width="3" stroke-dasharray="8 5"/>
  <g fill="#a6ead2"><circle cx="385" cy="84" r="4"/><text x="398" y="89" font-size="15">Cup A</text></g>
  <g fill="#f5bd72"><circle cx="385" cy="126" r="4"/><text x="398" y="131" font-size="15">Cup B</text></g>
  <g fill="#c4c7df" font-size="14" text-anchor="middle"><text x="70" y="192">0 min</text><text x="385" y="192">5 min</text></g>
</svg>`;

export function drawEvidence(container, id, branchOpen) {
  if (id === 'circuit-lab-b') drawParallel(container, branchOpen);
  else if (id === 'disease-detectives-b') container.innerHTML = illnessBars;
  else if (id === 'thermodynamics-b') container.innerHTML = coolingChart;
  else return false;
  return true;
}
