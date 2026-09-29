// The model supplies plain labels and explanations. SVG and controls stay local.
function alveolus(focus) {
  return `<svg class="alveolus" viewBox="0 0 480 216" role="img" aria-label="An air sac with a capillary wrapping around its thin wall. Oxygen travels into the blood and carbon dioxide travels into the air sac.">
    <defs>
      <linearGradient id="blood-flow"><stop stop-color="#769cf9"/><stop offset="1" stop-color="#ff818d"/></linearGradient>
      <radialGradient id="sac"><stop stop-color="#294956"/><stop offset="1" stop-color="#3d7881"/></radialGradient>
    </defs>
    <g opacity="${focus===1 ? 0.65 : 1}">
      <path d="M176 6v33C65 69 112 173 200 173S335 69 224 39V6" stroke="#a6ead2" stroke-width="6" fill="url(#sac)"/>
      <text x="200" y="87" text-anchor="middle" fill="#dcfff4">Air sac</text>
      <path d="M200 9v46m-8-9 8 9 8-9" fill="none" stroke="#dcfff4" stroke-width="3"/>
    </g>
    <g opacity="${focus===0 ? 0.45 : 1}">
      <path d="M66 50C79 242 319 242 334 50" fill="none" stroke="url(#blood-flow)" stroke-width="24" stroke-linecap="round"/>
      <path d="M66 50C79 242 319 242 334 50" fill="none" stroke="#371d43" stroke-width="9" stroke-dasharray="7 22" stroke-linecap="round" opacity=".46"/>
      <path d="M344 68h27" stroke="#ffc4bf" stroke-width="2"/>
      <text x="351" y="55" fill="#ffc4bf">Capillary</text>
    </g>
    <g opacity="${focus===2 ? 1 : 0}">
      <path d="M168 125v55m-9-10 9 10 9-10" stroke="#fff097" stroke-width="5" fill="none"/>
      <text x="168" y="116" text-anchor="middle" fill="#fff097">O₂</text>
      <path d="M230 180v-55m-9 10 9-10 9 10" stroke="#fff" stroke-width="5" fill="none"/>
      <text x="230" y="116" text-anchor="middle" fill="white">CO₂</text>
      <text x="335" y="147" fill="#fff097">O₂ into blood</text>
      <text x="322" y="175" fill="white">CO₂ into air sac</text>
    </g>
  </svg>`;
}

export function showSteps(root, steps, index, anatomy, select, finish) {
  root.hidden = false;
  root.replaceChildren();
  if (anatomy) root.innerHTML = alveolus(index);
  const rail = document.createElement('div');
  rail.className = 'step-rail';
  steps.forEach(({label}, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = (i + 1) + ' · ' + label;
    tab.setAttribute('aria-current', i === index ? 'step' : 'false');
    tab.onclick = () => select(i);
    rail.append(tab);
  });
  const detail = document.createElement('p');
  detail.textContent = steps[index].text;
  const next = document.createElement('button');
  next.className = 'primary';
  next.type = 'button';
  next.textContent = index === steps.length - 1 ? 'Back to the question' : 'Next step →';
  next.onclick = () => index === steps.length - 1 ? finish() : select(index + 1);
  root.append(rail, detail, next);
  if (anatomy) {
    const source = document.createElement('a');
    source.href = 'https://www.nhlbi.nih.gov/health/lungs/respiratory-system';
    source.textContent = 'NIH · How the lungs work ↗';
    source.target = '_blank';
    source.rel = 'noreferrer';
    root.append(source);
  }
}
