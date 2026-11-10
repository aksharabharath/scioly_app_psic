const PIP_IMAGE = new URL("./pip-character.png", import.meta.url).href;

const STATE_LABELS = {
  idle: "Pip is here and ready.",
  listening: "Pip is listening.",
  thinking: "Pip is thinking.",
  speaking: "Pip is speaking.",
  pointing: "Pip is pointing toward the circuit."
};

const STYLES = `
  .pip-companion {
    position: relative;
    display: block;
    inline-size: 100%;
    aspect-ratio: 1.25;
    overflow: hidden;
    isolation: isolate;
    border-radius: inherit;
    color: #f5f2ff;
    background:
      radial-gradient(ellipse at 50% 38%, #57527f 0%, #3a395d 46%, #282a42 100%);
    --pip-mint: #a6ead2;
    --pip-lavender: #e0d8ff;
  }

  .pip-companion *, .pip-companion *::before, .pip-companion *::after {
    box-sizing: border-box;
  }

  .pip-companion__scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
  }

  .pip-companion__grid {
    position: absolute;
    inset: 56% 0 0;
    opacity: .2;
    background-image: radial-gradient(#c9c7e8 1px, transparent 1px);
    background-size: 14px 14px;
    mask-image: linear-gradient(to bottom, transparent, #000 45%);
  }

  .pip-companion__glow {
    position: absolute;
    z-index: 0;
    inline-size: 66%;
    aspect-ratio: 1;
    left: 17%;
    top: 10%;
    border: 1px solid #e0d8ff25;
    border-radius: 50%;
    background: radial-gradient(circle, #8ba7c61c 0%, transparent 68%);
    opacity: .55;
    transform: scale(.98);
    transition: opacity .4s ease, transform .4s ease, border-color .4s ease;
  }

  .pip-companion__glow::before,
  .pip-companion__glow::after {
    content: "";
    position: absolute;
    inset: 7%;
    border: 1px solid #e0d8ff17;
    border-radius: 50%;
  }

  .pip-companion__glow::after {
    inset: 15%;
    border-color: #a6ead21a;
  }

  .pip-companion__floor {
    position: absolute;
    z-index: 0;
    left: 28%;
    bottom: 2%;
    inline-size: 44%;
    block-size: 10%;
    border-radius: 50%;
    background: #11142155;
    filter: blur(9px);
    transform: scaleX(1);
    transition: transform .45s ease, opacity .45s ease;
  }

  .pip-companion__sprite {
    position: absolute;
    z-index: 1;
    inset: 0;
    transform-origin: 50% 82%;
    will-change: transform;
    pointer-events: none;
  }

  .pip-companion__image {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    object-position: center 8%;
    filter: drop-shadow(0 9px 12px #1114212b);
    user-select: none;
    -webkit-user-drag: none;
  }

  .pip-companion__mouth {
    position: absolute;
    inset: 8% 0 auto;
    width: 100%;
    height: auto;
    transform: translateY(-8%);
    pointer-events: none;
  }
  .pip-companion__mouth [data-shape="patch"] { display: none; }
  .pip-companion__mouth [data-shape]:not([data-shape="patch"]) {
    opacity: 0;
    transition: opacity 65ms ease-out;
  }
  .pip-companion__mouth[data-pose="closed"] [data-shape="patch"],
  .pip-companion__mouth[data-pose="wide"] [data-shape="patch"],
  .pip-companion__mouth[data-pose="open"] [data-shape="patch"],
  .pip-companion__mouth[data-pose="round"] [data-shape="patch"] { display: inline; }
  .pip-companion__mouth[data-pose="closed"] [data-shape="closed"],
  .pip-companion__mouth[data-pose="wide"] [data-shape="wide"],
  .pip-companion__mouth[data-pose="open"] [data-shape="open"],
  .pip-companion__mouth[data-pose="round"] [data-shape="round"] { opacity: 1; }

  .pip-companion__focus-ring {
    position: absolute;
    z-index: 0;
    inset: 10% 19% 4%;
    border: 1px solid #a6ead24a;
    border-radius: 48% 48% 42% 42%;
    opacity: 0;
    transform: scale(.96);
    transition: opacity .35s ease, transform .45s ease;
  }

  .pip-companion__thought {
    position: absolute;
    z-index: 2;
    top: 8%;
    right: 9%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    inline-size: 54px;
    block-size: 35px;
    border: 1px solid #ffffff25;
    border-radius: 20px;
    background: #eee9ff;
    box-shadow: 0 5px 14px #11142138;
    opacity: 0;
    transform: translateY(5px) scale(.8);
    transition: opacity .3s ease, transform .3s ease;
  }

  .pip-companion__thought::before,
  .pip-companion__thought::after {
    content: "";
    position: absolute;
    left: 12px;
    bottom: -6px;
    inline-size: 10px;
    block-size: 10px;
    border-radius: 50%;
    background: #eee9ff;
  }

  .pip-companion__thought::after {
    left: 6px;
    bottom: -12px;
    inline-size: 6px;
    block-size: 6px;
  }

  .pip-companion__thought-dot {
    inline-size: 5px;
    block-size: 5px;
    border-radius: 50%;
    background: #544f79;
  }

  .pip-companion__pointer {
    position: absolute;
    z-index: 3;
    left: 4%;
    top: 49%;
    display: grid;
    place-items: center;
    inline-size: 36px;
    block-size: 36px;
    border: 1px solid #a6ead2a8;
    border-radius: 50%;
    color: #172523;
    background: var(--pip-mint);
    box-shadow: 0 0 0 5px #a6ead225, 0 5px 16px #11142145;
    font: 700 20px/1 system-ui, sans-serif;
    opacity: 0;
    transform: translateX(7px) scale(.72);
    transition: opacity .25s ease, transform .3s cubic-bezier(.2,.8,.2,1);
  }

  .pip-companion[data-state="idle"] .pip-companion__sprite {
    animation: pip-idle 5.2s ease-in-out infinite;
  }

  .pip-companion[data-state="listening"] .pip-companion__sprite {
    animation: pip-listen 3.4s ease-in-out infinite;
  }

  .pip-companion[data-state="listening"] .pip-companion__glow {
    border-color: #a6ead26b;
    opacity: .9;
    animation: pip-listen-glow 2.4s ease-in-out infinite;
  }

  .pip-companion[data-state="listening"] .pip-companion__focus-ring {
    opacity: .72;
    transform: scale(1);
    animation: pip-focus 2.6s ease-in-out infinite;
  }

  .pip-companion[data-state="thinking"] .pip-companion__sprite {
    animation: pip-think 3.8s ease-in-out infinite;
  }

  .pip-companion[data-state="thinking"] .pip-companion__thought {
    opacity: 1;
    transform: translateY(0) scale(1);
    animation: pip-thought 2.2s ease-in-out infinite;
  }

  .pip-companion[data-state="thinking"] .pip-companion__thought-dot:nth-child(2) {
    animation: pip-dot 1.1s ease-in-out infinite .14s;
  }
  .pip-companion[data-state="thinking"] .pip-companion__thought-dot:nth-child(3) {
    animation: pip-dot 1.1s ease-in-out infinite .28s;
  }

  .pip-companion[data-state="speaking"] .pip-companion__sprite {
    animation: pip-speak .72s ease-in-out infinite alternate;
  }

  .pip-companion[data-state="pointing"] .pip-companion__sprite {
    animation: pip-point 2.6s cubic-bezier(.2,.75,.25,1) infinite;
  }

  .pip-companion[data-state="pointing"] .pip-companion__floor {
    transform: scaleX(.83);
    opacity: .7;
  }

  .pip-companion[data-state="pointing"] .pip-companion__pointer {
    opacity: 1;
    transform: translateX(0) scale(1);
    animation: pip-pointer 1.7s ease-in-out infinite;
  }

  .pip-companion__sr-only {
    position: absolute !important;
    inline-size: 1px !important;
    block-size: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0,0,0,0) !important;
    white-space: nowrap !important;
    border: 0 !important;
  }

  @keyframes pip-idle {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(-.35deg) scale(1); }
    50% { transform: translate3d(0, -1.7%, 0) rotate(.35deg) scale(1.012); }
  }
  @keyframes pip-listen {
    0%, 100% { transform: translate3d(-1.8%, -1%, 0) rotate(-.5deg) scale(1.035); }
    50% { transform: translate3d(1.4%, -1.7%, 0) rotate(.35deg) scale(1.05); }
  }
  @keyframes pip-listen-glow {
    0%, 100% { transform: scale(.96); opacity: .65; }
    50% { transform: scale(1.04); opacity: .95; }
  }
  @keyframes pip-focus {
    0%, 100% { transform: scale(.96); opacity: .35; }
    50% { transform: scale(1.02); opacity: .82; }
  }
  @keyframes pip-think {
    0%, 100% { transform: translate3d(1.4%, 0, 0) rotate(.2deg) scale(1.025); }
    50% { transform: translate3d(4.4%, -1%, 0) rotate(2deg) scale(1.015); }
  }
  @keyframes pip-thought {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-4px) scale(1.04); }
  }
  @keyframes pip-dot {
    0%, 70%, 100% { transform: translateY(0); opacity: .55; }
    35% { transform: translateY(-4px); opacity: 1; }
  }
  @keyframes pip-speak {
    from { transform: translate3d(-.8%, 0, 0) scale(1); }
    to { transform: translate3d(1%, -.55%, 0) scale(1.022); }
  }
  @keyframes pip-point {
    0%, 100% { transform: translate3d(0, 0, 0) rotate(0) scale(1); }
    38%, 72% { transform: translate3d(-5%, -1%, 0) rotate(-1.3deg) scale(1.025); }
  }
  @keyframes pip-pointer {
    0%, 100% { box-shadow: 0 0 0 4px #a6ead21d, 0 5px 16px #11142145; }
    50% { box-shadow: 0 0 0 9px #a6ead21b, 0 5px 16px #11142145; }
  }

  @media (prefers-reduced-motion: reduce) {
    .pip-companion *, .pip-companion *::before, .pip-companion *::after {
      animation: none !important;
      scroll-behavior: auto !important;
      transition-duration: .01ms !important;
    }
    .pip-companion[data-state="listening"] .pip-companion__focus-ring { opacity: .72; transform: none; }
    .pip-companion[data-state="thinking"] .pip-companion__thought { opacity: 1; transform: none; }
    .pip-companion[data-state="pointing"] .pip-companion__pointer { opacity: 1; transform: none; }
  }
`;

/** Mount Pip in a host element and return a small, stateful controller. */
export function mountCharacter(container) {
  if (!container || typeof container.append !== "function") {
    throw new TypeError("mountCharacter(container) requires a DOM element.");
  }

  const doc = container.ownerDocument || document;
  const root = doc.createElement("div");
  root.className = "pip-companion";
  root.dataset.state = "idle";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Pip, the virtual science tutor");

  const style = doc.createElement("style");
  style.textContent = STYLES;
  root.append(style);

  const scene = doc.createElement("div");
  scene.className = "pip-companion__scene";
  scene.setAttribute("aria-hidden", "true");

  const glow = doc.createElement("div");
  glow.className = "pip-companion__glow";

  const grid = doc.createElement("div");
  grid.className = "pip-companion__grid";

  const floor = doc.createElement("div");
  floor.className = "pip-companion__floor";

  const focusRing = doc.createElement("div");
  focusRing.className = "pip-companion__focus-ring";

  const sprite = doc.createElement("div");
  sprite.className = "pip-companion__sprite";
  const image = doc.createElement("img");
  image.className = "pip-companion__image";
  image.src = PIP_IMAGE;
  image.alt = "";
  image.draggable = false;
  const mouth = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  mouth.setAttribute('viewBox', '0 0 274 380');
  mouth.setAttribute('class', 'pip-companion__mouth');
  mouth.setAttribute('aria-hidden', 'true');
  mouth.dataset.pose = 'rest';
  mouth.innerHTML = `
    <defs>
      <linearGradient id="pip-mouth-skin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#87bd94"/>
        <stop offset="1" stop-color="#a0cd9a"/>
      </linearGradient>
    </defs>
    <path style="filter:blur(2px)" data-shape="patch" fill="url(#pip-mouth-skin)" d="M117 125Q144 140 171 125Q168 154 144 159Q120 155 117 125Z"/>
    <g data-shape="closed">
      <path fill="none" stroke="#416b50" stroke-width="2.4" stroke-linecap="round" d="M122 132Q143 152 166 132"/>
    </g>
    <g data-shape="wide">
      <path fill="#471d1e" d="M126 135Q144 144 162 135Q159 152 144 154Q130 152 126 135Z"/>
      <path fill="#eee4c8" d="M131 140Q144 145 157 140L155 144Q144 148 133 144Z"/>
    </g>
    <g data-shape="open">
      <path fill="#471d1e" d="M126 134Q144 144 162 134Q160 156 144 158Q128 156 126 134Z"/>
      <path fill="#d18477" d="M135 151Q144 146 153 151Q150 155 144 155Q138 155 135 151Z"/>
    </g>
    <g data-shape="round">
      <ellipse cx="144" cy="143" rx="7.2" ry="9.5" fill="#471d1e"/>
      <ellipse cx="144" cy="149" rx="4.2" ry="2.4" fill="#d18477"/>
    </g>`;
  sprite.append(image, mouth);

  const thought = doc.createElement("div");
  thought.className = "pip-companion__thought";
  for (let index = 0; index < 3; index += 1) {
    const dot = doc.createElement("i");
    dot.className = "pip-companion__thought-dot";
    thought.append(dot);
  }

  const pointer = doc.createElement("div");
  pointer.className = "pip-companion__pointer";
  pointer.textContent = "←";

  scene.append(glow, grid, floor, focusRing, sprite, thought, pointer);
  root.append(scene);

  const live = doc.createElement("span");
  live.className = "pip-companion__sr-only";
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");
  live.textContent = STATE_LABELS.idle;
  root.append(live);
  container.append(root);

  let destroyed = false;

  function setState(nextState) {
    const state = Object.hasOwn(STATE_LABELS, nextState) ? nextState : "idle";
    if (destroyed || root.dataset.state === state) return;
    root.dataset.state = state;
    live.textContent = STATE_LABELS[state];
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    root.remove();
  }

  return {
    setState,
    setMouth(pose) {
      const nextPose = ['closed', 'wide', 'open', 'round'].includes(pose) ? pose : 'rest';
      if (mouth.dataset.pose !== nextPose) mouth.dataset.pose = nextPose;
    },
    destroy,
  };
}
