import { eventGroups } from './olympiad.js';

const scenes = {
  'anatomy-and-physiology-b': '<path d="M160 25v26m0 0-19 19m19-19 19 19"/><path d="M151 54c-20-16-44-3-49 24-5 25 7 42 28 35 15-5 23-23 24-43m15-16c20-16 44-3 49 24 5 25-7 42-28 35-15-5-23-23-24-43" fill="#7cc8b7"/><path d="m143 62-14 14 15 11-13 17m46-42 14 14-15 11 13 17" stroke="#f2ad88"/><circle cx="119" cy="94" r="3" fill="#f4d381"/><circle cx="204" cy="91" r="3" fill="#f4d381"/>',
  'botany-b': '<path d="M160 126V66m0 31C129 94 111 73 111 47c31 2 50 19 49 50Zm0-25c4-30 26-48 55-51 1 27-16 48-55 51Z" fill="#78bd83"/><path d="M117 52c16 9 29 21 43 45m50-41c-17 9-34 24-50 45m-1 25-22 12m22-12 22 12m-22-12v15" stroke="#dbedbd"/><circle cx="250" cy="35" r="12" fill="#f4d381"/>',
  'disease-detectives-b': '<rect x="98" y="42" width="25" height="73" rx="5" fill="#3c7180"/><rect x="131" y="65" width="25" height="50" rx="5" fill="#75baad"/><rect x="164" y="80" width="25" height="35" rx="5" fill="#f0bd73"/><rect x="197" y="94" width="25" height="21" rx="5" fill="#f18f76"/><path d="M91 116h143M108 38V28m33 33V51m33 25V68m33 22V83" stroke="#f1e9d2"/><circle cx="233" cy="43" r="18" fill="none" stroke="#f4d381" stroke-width="6"/><path d="m246 57 18 18" stroke="#f4d381" stroke-width="7"/>',
  'heredity-b': '<path d="M130 26c0 33 60 39 60 108m0-108c0 33-60 39-60 108" stroke="#8cc8c0" stroke-width="6"/><path d="M135 38h50m-42 17h34m-34 21h34m-42 18h50m-50 21h50" stroke="#f1c47a" stroke-width="4"/><rect x="215" y="42" width="48" height="48" rx="4" fill="#234855" stroke="#d9e8d5"/><path d="M239 42v48M215 66h48" stroke="#d9e8d5"/><text x="222" y="59" fill="#f3efda" stroke="none" font-size="12" font-weight="700">A</text><text x="246" y="59" fill="#f3efda" stroke="none" font-size="12" font-weight="700">a</text><text x="222" y="83" fill="#f3efda" stroke="none" font-size="12" font-weight="700">a</text><text x="246" y="83" fill="#f3efda" stroke="none" font-size="12" font-weight="700">a</text>',
  'water-quality-b': '<path d="M155 24c-17 26-33 43-33 64a38 38 0 0 0 76 0c0-21-16-38-33-64Z" fill="#4a9cb1"/><path d="M134 91c11-13 23 12 37-1 8-8 16-7 23-2" stroke="#d8f0d5" stroke-width="4"/><circle cx="148" cy="68" r="4" fill="#fff1b7"/><circle cx="174" cy="57" r="3" fill="#fff1b7"/><rect x="220" y="42" width="36" height="57" rx="8" fill="#284d58" stroke="#d9e8d5"/><rect x="226" y="52" width="24" height="22" rx="3" fill="#a9dfbd"/><path d="M238 99v18m-10 0h20" stroke="#d9e8d5"/><text x="229" y="67" fill="#284d58" stroke="none" font-size="10" font-weight="700">O₂</text>',
  'dynamic-planet-b': '<path d="m82 92 43-53 27 31 30-42 57 64H82Z" fill="#8eaa84"/><path d="m124 39 12 24-11 7 14 17m43-59-10 26 12 5-12 21" fill="#e6e2c7" stroke="#e6e2c7"/><path d="M88 105c29-16 45 9 67-3 20-11 31 11 66-2m-126 17c29-16 45 9 67-3 20-11 31 11 66-2" stroke="#69c4cd" stroke-width="5"/><path d="M159 26v101" stroke="#efbb70" stroke-dasharray="4 5"/>',
  'meteorology-b': '<path d="M103 88c-16 0-20-25-1-31 5-24 38-28 50-8 19-9 36 6 34 22 22 2 20 31-2 31h-80Z" fill="#dce9df"/><path d="M119 111v17m25-17v17m25-17v17" stroke="#62b4c4" stroke-width="5"/><path d="M164 77V39m-8 9 8-10 8 10" stroke="#f1ad73" stroke-width="4"/><circle cx="163" cy="30" r="11" fill="#f1ad73"/>',
  'remote-sensing-b': '<path d="m140 38 20-16 20 16-20 17-20-17Zm0 0-24-8v48l24-8m40-32 24-8v48l-24-8" fill="#6d9dd0" stroke="#d9e9e1"/><path d="M160 55v22m-9-9 9 9 9-9" stroke="#f4d381"/><path d="m96 122 28-22 28 22m-9 0 24-32 23 32m-7 0 27-18 26 18" fill="#68a974"/><path d="M105 115h105" stroke="#e3e9c9" stroke-dasharray="3 5"/>',
  'rocks-and-minerals-b': '<path d="m104 105 9-54 47-31 45 28 15 55-38 22-48-5Z" fill="#cf9869"/><path d="m113 51 48 17 44-20m-44 20-19 53m19-53 40 50m-40-50-48 17" stroke="#f3d49a" stroke-width="4"/><path d="m151 30 9-10 9 10-9 10z" fill="#eef0d5"/><path d="M87 128h148" stroke="#dce8d8" stroke-width="4"/><path d="m87 121 7 7-7 7m148-14-7 7 7 7" stroke="#dce8d8"/>',
  'solar-system-b': '<circle cx="160" cy="82" r="25" fill="#edb66b"/><ellipse cx="160" cy="82" rx="83" ry="34" transform="rotate(-20 160 82)" fill="none" stroke="#b8d9df" stroke-width="2"/><circle cx="230" cy="54" r="10" fill="#75b6be"/><circle cx="93" cy="105" r="6" fill="#f1d68f"/><circle cx="115" cy="55" r="4" fill="#e4e9dc"/><path d="M161 29a53 53 0 0 1 49 35" fill="none" stroke="#f2d486" stroke-dasharray="4 5"/><circle cx="237" cy="106" r="4" fill="#fff"/>',
  'series': '<path d="M101 116V43h30m58 0h30v73h-30m-28 0h-60m60 0v19m14-14v10"/><path d="M131 34h58v18h-58zM131 69h58v18h-58z" fill="#64b5b0"/><path d="M112 77h19m58 0h30M160 87v29" stroke="#efbd70" stroke-width="4"/><path d="M101 55h14v16h-14z" fill="#e9c475"/><circle cx="231" cy="49" r="5" fill="#f4d381"/>',
  'switches': '<path d="M93 116V45h28m50 0h36v71h-38m-20 0H93m56 0v19m13-14v10"/><path d="M121 38h50v15h-50z" fill="#6cb3a1"/><circle cx="121" cy="45" r="5" fill="#f4d381"/><circle cx="171" cy="45" r="5" fill="#f4d381"/><path d="m124 43 34-14" stroke="#f2a57b" stroke-width="5"/><path d="M95 75h26m50 0h36" stroke="#dbe8dc"/><circle cx="213" cy="75" r="8" fill="#efbd70"/>',
  'circuit-lab-b': '<path d="M94 114V43h29m74 0h29v71h-33m-26 0H94m73 0v20m13-15v10"/><path d="M123 35h74v16h-74zM123 67h74v16h-74z" fill="#4f9ea8"/><path d="M94 79h29m74 0h29m-66 4v31" stroke="#f1bd70" stroke-width="4"/><circle cx="145" cy="59" r="7" fill="#f7db8d"/><circle cx="175" cy="59" r="7" fill="#f7db8d"/>',
  'crime-busters-b': '<rect x="96" y="35" width="60" height="87" rx="4" fill="#f0e7cb"/><path d="M109 45v66m16-66v66m16-66v66" stroke="#d0c4a7" stroke-width="2"/><path d="M106 80h11m16-26h11m-38 36h11m16 7h11" stroke="#d46d5c" stroke-width="5"/><path d="M189 40h36v82h-36z" fill="#e5ddbf"/><path d="M194 47h26m-26 7h26m-26 7h26m-26 7h26m-26 7h26m-26 7h26m-26 7h26m-26 7h26m-26 7h26" stroke="#7ca8a1" stroke-width="2"/><path d="M190 88h34" stroke="#d46d5c" stroke-width="5"/>',
  'food-science-b': '<path d="M111 45h95l-10 77h-75z" fill="#d4e1c4"/><path d="M116 65h85l-7 57h-71z" fill="#e9ca83"/><circle cx="132" cy="85" r="6" fill="#fbf0c9"/><circle cx="166" cy="76" r="7" fill="#fbf0c9"/><circle cx="184" cy="101" r="5" fill="#fbf0c9"/><circle cx="145" cy="108" r="4" fill="#fbf0c9"/><path d="M105 42h107v14H105z" fill="#87a894"/><path d="M218 48h19m-10-9v18" stroke="#f3cf83" stroke-width="3"/>',
  'hovercraft-b': '<path d="M87 95h146l-12-31h-33l-14-28h-39l-13 28H99z" fill="#d88b65"/><path d="M104 64h104m-76-28h37" stroke="#f5deb0" stroke-width="4"/><path d="M98 107h127" stroke="#d9e8de" stroke-width="3"/><path d="M116 116v11m40-11v11m41-11v11" stroke="#69c2ce" stroke-width="4"/><path d="M108 119h-14m115 0h14" stroke="#69c2ce" stroke-width="3"/><circle cx="152" cy="56" r="7" fill="#f2c379"/>',
  'thermodynamics-b': '<path d="M111 45v54a23 23 0 1 0 37 18V45a18 18 0 0 0-37 0Z" fill="#d9e8df"/><path d="M129 59v51" stroke="#e97867" stroke-width="8"/><circle cx="129" cy="115" r="12" fill="#e97867"/><path d="M135 65h12m-12 14h9m-9 14h12" stroke="#55747a" stroke-width="3"/><path d="M178 55c15 13 21 31 25 61m-25-61 4 11m-4-11-8 8" fill="none" stroke="#e9bd73" stroke-width="4"/><path d="M175 120h58" stroke="#d9e8df" stroke-width="3"/>',
  'boomilever-b': '<path d="M104 28v101m0-79h122v75"/><path d="m104 111 122-61m-61-1v40m61-40v61" stroke="#dfbd80" stroke-width="5"/><path d="M96 48h16m-16 12h16m-16 12h16m-16 12h16m-16 12h16" stroke="#e88469" stroke-width="3"/><path d="M210 121h30m-30-7v14m30-14v14" stroke="#e0e6d6" stroke-width="3"/><circle cx="226" cy="48" r="7" fill="#f1ca7c"/>',
  'elastic-launched-glider-b': '<path d="m91 83 139-39-34 67-32-22-33 24 7-33z" fill="#dce8da"/><path d="m98 82 93-16-28 18-33 20 7-25" fill="#75b7bd"/><path d="M94 124c35-21 57 9 92-9" stroke="#efbd70" stroke-width="4"/><path d="M98 112v24m-10-12h20" stroke="#e68b6b" stroke-width="3"/><circle cx="232" cy="37" r="5" fill="#f3d184"/>',
  'roller-coaster-b': '<path d="M85 54c50 0 31 74 85 74 34 0 22-49 58-49" fill="none" stroke="#e2c27d" stroke-width="7"/><path d="M85 60c50 0 31 74 85 74 34 0 22-49 58-49" fill="none" stroke="#d98a68" stroke-width="3"/><circle cx="108" cy="62" r="9" fill="#f3e9cb"/><path d="M99 56v-9m18 13v-9m44 61v17m19-6v17m24-52v16" stroke="#dce8da" stroke-width="3"/><path d="M91 139h149" stroke="#dce8da" stroke-width="3"/>',
  'scrambler-b-0': '<path d="M90 91V69l24-16h25l18-27h40l18 27 20 16v22H90Z" fill="#df9566"/><path d="M139 53h58m-101 25h141" stroke="#f4dfb5" stroke-width="4"/><circle cx="125" cy="94" r="14" fill="#d7e2d2"/><circle cx="213" cy="94" r="14" fill="#d7e2d2"/><circle cx="125" cy="94" r="6" fill="#3b5860"/><circle cx="213" cy="94" r="6" fill="#3b5860"/><path d="M91 119h143" stroke="#d9e8de" stroke-width="4"/><path d="M182 29v16" stroke="#efc773" stroke-width="4"/>',
  'codebusters-b': '<circle cx="160" cy="82" r="49" fill="#284c58" stroke="#d9e8de" stroke-width="3"/><circle cx="160" cy="82" r="31" fill="#365e68" stroke="#f0c879" stroke-width="3"/><circle cx="160" cy="82" r="12" fill="#f1bb73"/><path d="M160 30v15m52 37h-15m-37 52v-15m-52-37h15m74-37-11 11m-63 63-11 11m0-85 11 11m63 63 11 11" stroke="#e2e8d8" stroke-width="3"/><text x="151" y="87" fill="#334d58" stroke="none" font-size="13" font-weight="700">A</text><text x="204" y="57" fill="#f3efda" stroke="none" font-size="12" font-weight="700">C</text><text x="107" y="114" fill="#f3efda" stroke="none" font-size="12" font-weight="700">Z</text>',
  'experimental-design-b': '<path d="M105 35h74v91h-86V35h12" fill="#284955" stroke="#dce7d7" stroke-width="3"/><path d="M119 33h32v12h-32z" fill="#efbd70"/><path d="m112 67 7 7 12-15m-19 34 7 7 12-15m12-18h27m-27 26h27" stroke="#83c7ae" stroke-width="4"/><path d="M206 111c22-19 37-39 44-68" stroke="#e8c47d" stroke-width="4"/><circle cx="247" cy="39" r="8" fill="#e8c47d"/><path d="M206 118h52" stroke="#dce7d7" stroke-width="3"/>',
  'ping-pong-parachute-b': '<path d="M101 69a59 39 0 0 1 118 0h-118Z" fill="#6ea9bd" stroke="#dce9df" stroke-width="3"/><path d="m101 69 51 47m67-47-52 47m-7-47v46m-32-36 17 15m47-15-17 15" stroke="#f0d080" stroke-width="3"/><circle cx="152" cy="123" r="10" fill="#e89a6d"/><path d="M91 131h18m-25-11h18" stroke="#dce9df" stroke-width="3"/>',
  'write-it-do-it-b': '<path d="m95 78 57-26 58 26-58 27z" fill="#779cb8"/><path d="M95 78v38l57 28 58-28V78" fill="#486d88"/><path d="M152 105v39m-57-66 57 27 58-27" stroke="#d8e5d8" stroke-width="3"/><circle cx="152" cy="72" r="16" fill="#d87561" stroke="#f4d795" stroke-width="4"/><path d="M229 59v-19m-7 7 7-7 7 7" stroke="#f0c978" stroke-width="4"/>',
};

export const dashboardGroups = eventGroups.map(({ group, lessons }) => ({
  group,
  lessons: lessons.flatMap(lesson => lesson.id === 'circuit-lab-b'
    ? [
      { ...lesson, id: 'series', title: 'Series circuits', setup: 'Compare current before and after a resistor.' },
      { ...lesson, id: 'switches', title: 'Open and closed circuits', setup: 'See what happens to current when a switch opens.' },
      lesson,
    ]
    : [lesson]),
}));

const allLessons = dashboardGroups.flatMap(({ lessons }) => lessons);
const eventCount = new Set(allLessons.map(({ event }) => event)).size;
const palettes = [
  ['#17443f', '#2c796d'], ['#173f58', '#2f7697'], ['#493a2c', '#a06b43'],
  ['#4a3440', '#9f5c58'], ['#353353', '#6864a4'],
];

function art(lesson, groupIndex, lessonIndex) {
  const [base, accent] = palettes[groupIndex];
  const scene = scenes[lesson.id] || '<circle cx="160" cy="80" r="34" fill="#79c4ba"/><path d="M105 80h110m-55-38v76" stroke="#f2cf83" stroke-width="4"/>';
  const key = `${lesson.id}-${groupIndex}-${lessonIndex}`;
  return `<svg class="lesson-art" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${key}-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${base}"/><stop offset="1" stop-color="#172a39"/></linearGradient><pattern id="${key}-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#e8f0e6" stroke-opacity=".09" stroke-width="1"/></pattern></defs>
    <rect width="320" height="160" fill="url(#${key}-bg)"/><rect width="320" height="160" fill="url(#${key}-grid)"/>
    <circle cx="265" cy="19" r="66" fill="${accent}" opacity=".22"/><circle cx="268" cy="20" r="3" fill="#f7e0a6"/><circle cx="57" cy="120" r="2" fill="#e7f0e1"/><path d="M0 138c55-25 94 8 147-8s107-9 173-36v66H0Z" fill="${accent}" opacity=".12"/>
    <g stroke="#e6eee1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${scene}</g>
    <path d="M18 18h24M18 18v10M302 142h-24m24 0v-10" fill="none" stroke="#f0d38d" stroke-opacity=".75" stroke-width="2"/>
  </svg>`;
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined && text !== null) element.textContent = String(text);
  if (className) element.className = className;
  return element;
}

function progressOverview(completedCount, practicedCount, nextLesson) {
  const head = node('header', '', 'progress-overview');
  const copy = node('div', '', 'progress-copy');
  const eyebrow = node('div', 'SCIENCE OLYMPIAD · FIELD NOTEBOOK', 'progress-eyebrow');
  const title = node('h2', 'Your learning trail', 'progress-title');
  const summary = node('p', 'Build confidence one investigation at a time.', 'progress-intro');
  const stats = node('div', '', 'progress-stats');
  const lessonsStat = node('div', '', 'progress-stat');
  const lessonValue = node('strong', completedCount, 'progress-value');
  lessonsStat.append(lessonValue, node('span', `of ${allLessons.length} lessons complete`));
  const eventsStat = node('div', '', 'progress-stat');
  eventsStat.append(node('strong', practicedCount, 'progress-value'), node('span', `of ${eventCount} events explored`));
  stats.append(lessonsStat, eventsStat);

  const meter = node('progress', '', 'lesson-meter');
  meter.max = allLessons.length;
  meter.value = completedCount;
  meter.setAttribute('aria-label', 'Lessons completed');
  meter.setAttribute('aria-valuetext', `${completedCount} of ${allLessons.length} lessons completed`);
  copy.append(eyebrow, title, summary, stats, meter);

  const next = node('div', '', 'next-lesson');
  if (nextLesson) {
    next.append(node('span', 'NEXT UP', 'next-label'));
    const action = node('button', '', 'resume-lesson');
    action.type = 'button';
    action.setAttribute('aria-label', `Open ${nextLesson.event}: ${nextLesson.title}`);
    action.append(node('span', `${nextLesson.event} · ${nextLesson.title}`, 'resume-title'), node('span', '→', 'resume-arrow'));
    action.addEventListener('click', () => { void nextLesson.open(nextLesson.id, nextLesson); });
    next.append(action);
  } else {
    next.append(node('span', 'ALL LESSONS COMPLETE', 'next-label'), node('strong', 'A full notebook. Nicely done.', 'all-done'));
  }
  head.append(copy, next);
  return head;
}

export const BUILD_EVENT_LESSON_IDS = new Set([
  'boomilever-b',
  'elastic-launched-glider-b',
  'roller-coaster-b',
  'scrambler-b-0',
]);

export function isBuildEventLessonId(lessonId) {
  return BUILD_EVENT_LESSON_IDS.has(lessonId);
}

const BUILD_EVENT_PUBLIC_FOOTNOTE =
  'Build-specific construction and design simulations are not currently implemented.';

export function lessonAvailabilityMeta(lessonId) {
  if (lessonId === 'series') {
    return {
      badge: 'Guest Interactive Demo',
      statusClass: 'lesson-availability is-guest-demo',
      featured: true,
      footnote: 'Pip\u2019s most developed interactive experience.',
    };
  }
  if (lessonId === 'switches') {
    return {
      badge: 'Interactive Lab · Sign-in Required',
      statusClass: 'lesson-availability is-interactive-lab',
      featured: false,
      footnote: '',
    };
  }
  const footnote = lessonId === 'circuit-lab-b'
    ? 'Illustrated parallel practice — not a live circuit simulation.'
    : '';
  return {
    badge: 'Guided Practice · Sign-in Required',
    statusClass: 'lesson-availability is-guided-practice',
    featured: false,
    footnote,
  };
}

function appendCatalogSections(container, { mode, progress, openLesson, onGuestCircuit, onSignInLesson, onBuildEventUnavailable } = {}) {
  const done = mode === 'authenticated'
    ? new Set([
      ...(progress?.completedLessons || []),
      ...(progress?.seriesApplied ? ['series'] : []),
      ...(progress?.switchApplied ? ['switches'] : []),
    ])
    : new Set();

  dashboardGroups.forEach(({ group, lessons }, groupIndex) => {
    const section = node('section', '', 'event-section');
    section.setAttribute('aria-labelledby', `event-group-${groupIndex}-title`);
    const heading = node('div', '', 'event-heading');
    const headingText = node('h2', group);
    headingText.id = `event-group-${groupIndex}-title`;
    heading.append(headingText, node('span', `${lessons.length} ${lessons.length === 1 ? 'lesson' : 'lessons'}`, 'event-count'));
    const cards = node('div', '', 'lesson-grid');
    lessons.forEach((lesson, lessonIndex) => {
      const complete = done.has(lesson.id);
      const availability = lessonAvailabilityMeta(lesson.id);
      const cardClasses = ['lesson-card'];
      if (complete) cardClasses.push('is-complete');
      if (availability.featured) cardClasses.push('is-guest-featured');
      const publicBuildBlocked = mode === 'public' && isBuildEventLessonId(lesson.id);
      const publicBrowseOnly = mode === 'public' && lesson.id !== 'series' && !publicBuildBlocked;
      if (publicBrowseOnly) cardClasses.push('is-catalog-browse-only');
      if (publicBuildBlocked) cardClasses.push('is-build-unavailable');
      const card = node('button', '', cardClasses.join(' '));
      card.type = 'button';
      card.dataset.lessonId = lesson.id;
      if (publicBuildBlocked) {
        card.setAttribute(
          'aria-label',
          `${lesson.event}: ${lesson.title}. Build event \u2014 simulations unavailable. ${BUILD_EVENT_PUBLIC_FOOTNOTE}`,
        );
      } else if (publicBrowseOnly) {
        card.setAttribute(
          'aria-label',
          `${lesson.event}: ${lesson.title}. Sign-in to access — open Series Circuits guest demo or sign in on the full server to practice.`,
        );
      }
      const cover = node('span', '', 'lesson-cover');
      if (availability.featured && mode === 'public') {
        const chip = node('span', 'Guest demo', 'catalog-feature-chip');
        cover.append(chip);
      }
      cover.insertAdjacentHTML('beforeend', art(lesson, groupIndex, lessonIndex));
      const content = node('span', '', 'lesson-content');
      content.append(
        node('span', lesson.event, 'lesson-event'),
        node('strong', lesson.title, 'lesson-title'),
        node('span', lesson.setup, 'lesson-summary'),
      );
      if (availability.footnote) {
        content.append(node('span', availability.footnote, 'lesson-footnote'));
      }
      if (publicBuildBlocked) {
        content.append(node('span', BUILD_EVENT_PUBLIC_FOOTNOTE, 'lesson-footnote'));
      }
      const status = node('span', availability.badge, availability.statusClass);
      if (mode === 'authenticated') {
        status.textContent = complete ? 'Completed' : 'Explore lesson';
        status.className = complete ? 'lesson-status is-done' : 'lesson-status';
      } else if (publicBuildBlocked) {
        status.textContent = 'Build event \u00b7 Simulations unavailable';
        status.className = 'lesson-status is-build-unavailable';
      } else if (publicBrowseOnly) {
        status.textContent = 'Sign-in to access';
        status.className = 'lesson-status is-catalog-browse-only';
      }
      content.append(status);
      card.append(cover, content);
      card.addEventListener('click', () => {
        const illustration = () => art(lesson, groupIndex, 'preview');
        if (mode === 'public') {
          if (lesson.id === 'series') onGuestCircuit?.();
          else if (publicBuildBlocked) onBuildEventUnavailable?.(lesson);
          else onSignInLesson?.(lesson, illustration);
          return;
        }
        openLesson(lesson.id, lesson, illustration);
      });
      cards.append(card);
    });
    section.append(heading, cards);
    container.append(section);
  });
}

import {
  landingHeroIntroHtml,
  hostNoticeText,
  landingNoteText,
  publicCatalogIntro,
} from './guest-copy.mjs';

export { publicCatalogIntro };

/** Public homepage: hero + browse-only catalog (no Field Notebook or progress). */
export function drawSignedOutHome(container, handlers = {}) {
  const template = document.getElementById('landing-signed-out');
  if (!template) {
    container.replaceChildren();
    return;
  }
  const guestOnlyHost = Boolean(handlers.guestOnlyHost);
  const registrationOpen = handlers.registrationOpen !== false;
  const registrationMode = handlers.registrationMode ?? 'closed';
  const root = node('div', '', 'public-home');
  const welcome = template.content.firstElementChild.cloneNode(true);
  welcome.querySelector('[data-action="guest-circuit"]')?.addEventListener('click', () => handlers.onGuestCircuit?.());
  const signIn = welcome.querySelector('[data-action="sign-in"]');
  const createAccount = welcome.querySelector('[data-action="create-account"]');
  if (guestOnlyHost) {
    signIn?.setAttribute('hidden', '');
    createAccount?.setAttribute('hidden', '');
  } else {
    signIn?.addEventListener('click', () => handlers.onSignIn?.());
    if (registrationOpen) {
      createAccount?.addEventListener('click', () => handlers.onCreateAccount?.());
    } else {
      createAccount?.setAttribute('hidden', '');
    }
  }
  const intro = welcome.querySelector('.landing-hero-intro');
  if (intro) intro.innerHTML = landingHeroIntroHtml(guestOnlyHost, registrationOpen, registrationMode);
  const hostNotice = welcome.querySelector('.landing-host-notice');
  if (hostNotice) {
    hostNotice.hidden = !guestOnlyHost;
    if (guestOnlyHost) hostNotice.textContent = hostNoticeText(true);
  }
  const landingNote = welcome.querySelector('.landing-note');
  if (landingNote) landingNote.textContent = landingNoteText(guestOnlyHost, registrationOpen, registrationMode);
  welcome.querySelector('[data-action="privacy"]')?.addEventListener('click', () => handlers.onPrivacy?.());

  const catalog = node('section', '', 'public-catalog');
  catalog.setAttribute('aria-labelledby', 'public-catalog-title');
  const catalogHead = node('header', '', 'public-catalog-head');
  const catalogTitle = node('h2', 'Explore Division B events', 'public-catalog-title');
  catalogTitle.id = 'public-catalog-title';
  catalogHead.append(
    catalogTitle,
    node('p', publicCatalogIntro(guestOnlyHost), 'public-catalog-intro'),
  );
  catalog.append(catalogHead);
  root.append(welcome, catalog);
  container.replaceChildren(root);
  appendCatalogSections(catalog, {
    mode: 'public',
    onGuestCircuit: handlers.onGuestCircuit,
    onSignInLesson: handlers.onSignInLesson,
  });
}

function signedInWelcome(username) {
  const section = node('section', '', 'dashboard-welcome');
  section.setAttribute('aria-label', 'Signed-in welcome');
  const eyebrow = node('p', 'YOUR NOTEBOOK', 'dashboard-welcome-eyebrow');
  const heading = node('h2', `Welcome back, ${username}!`, 'dashboard-welcome-title');
  const intro = node(
    'p',
    'Pick a lesson below. Circuit Lab includes Pip\u2019s hands-on simulations; other events use guided multiple-choice and transfer practice.',
    'dashboard-welcome-intro',
  );
  section.append(eyebrow, heading, intro);
  return section;
}

export function drawDashboard(container, progress, openLesson, username) {
  const done = new Set(progress?.completedLessons || []);
  if (progress?.seriesApplied) done.add('series');
  if (progress?.switchApplied) done.add('switches');
  const completed = allLessons.filter(({ id }) => done.has(id));
  const practiced = new Set(completed.map(({ event }) => event)).size;
  const next = allLessons.find(({ id }) => !done.has(id));
  const overview = progressOverview(completed.length, practiced, next ? { ...next, open: openLesson } : null);
  const children = [];
  if (username) children.push(signedInWelcome(username));
  children.push(overview);
  container.replaceChildren(...children);
  appendCatalogSections(container, { mode: 'authenticated', progress, openLesson });
}
