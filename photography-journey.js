const scenes = {
  reef: {
    image: 'reef-hero.jpg',
    alt: 'A diver above a colourful coral garden, an illustrative reef photograph',
    mood: 'A small world, in full colour.',
    depth: '0–15 m',
    title: 'Look closer.',
    story:
      'I would begin with a sunlit reef and take my time. Coral branches and crevices ' +
      'give fish places to shelter, turning a small patch of reef into a scene full ' +
      'of life.',
    subjects:
      'Moray eels, pufferfish, triggerfish and reef-fish portraits, where present.',
    approach:
      'Colour, textures and small subjects. Watch from a respectful distance and let the scene unfold.',
    light:
      'Shallow water can offer more ambient light. Water clarity, time of day and ' +
      'camera lighting still change the colours you capture.',
    context:
      '15 m is my creative chapter boundary. Reefs extend deeper, and diversity varies by place and habitat.',
    discover: 'Explore reef photography',
  },
  blue: {
    image: 'manta.jpg',
    alt: 'A manta ray in blue water, an illustrative wildlife photograph',
    mood: 'Leave room for the unexpected.',
    depth: 'Beyond 15 m',
    title: 'Make room for scale.',
    story:
      'For a different photograph, I’m drawn to quieter blue light: the outline of a ' +
      'manta, the presence of a larger fish, or a wreck framed by open water. I would ' +
      'leave more space in the image and let the silhouette tell the story.',
    subjects:
      'Manta silhouettes and larger marine life; ocean sunfish are a location-dependent, seasonal interest.',
    approach:
      'Wide views, negative space and the contrast between a subject and the surrounding blue.',
    light:
      'Less ambient light changes the mood. Wrecks can shelter fish among their ' +
      'structures, offering another way to photograph life around a refuge.',
    context:
      'Mantas also visit shallow reefs. Ocean sunfish move between depths; wrecks ' +
      'occur at many depths. This is an image-making theme, not a rule about where ' +
      'animals live.',
    discover: 'Explore manta destinations',
  },
};

function fishSVG(kind = 0) {
  const round = `<path
      d="M25 27C30 8 59 8 72 26 59 47 31 44 25 27Z"
      fill="currentColor"/><path
      d="m42 15 5-11 12 12m-17 23 10 10 7-12"
      fill="currentColor"
      opacity=".8"/>`;
  const angel = `<path
      d="M29 27 46 2 65 19 74 27 65 34 47 53Z"
      fill="currentColor"/><path
      d="m46 7 2 39m10-32 1 27"
      stroke="#153548"
      stroke-width="4"
      opacity=".65"/>`;
  const striped = `<path
      d="M25 27C34 7 62 11 73 27 59 44 34 47 25 27Z"
      fill="currentColor"/><path
      d="m40 17-1 21m12-23-1 24m12-20-1 15"
      stroke="#20344b"
      stroke-width="5"
      opacity=".8"/>`;
  return `<svg
    viewBox="0 0 90 55"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true">
    <g class="encounter-fish-tail">
      <path
        d="m28 27-20-14 1 27Z"
        fill="currentColor"/>
      <path
        d="m12 19 11 8-10 8"
        stroke="#fff"
        opacity=".25"
        stroke-width="1.3"/>
    </g>
    ${[round, angel, striped][kind % 3]}
    <path
      d="m46 28 10-6-2 12Z"
      fill="#fff"
      opacity=".32"/>
    <circle
      cx="65"
      cy="24"
      r="3.2"
      fill="#ecf5ee"/>
    <circle
      cx="66"
      cy="24"
      r="1.6"
      fill="#122939"/>
    <path
      d="m72 29 4-1"
      stroke="#1f4558"
      stroke-width="1.2"/>
  </svg>`;
}

function mantaSVG(id) {
  return `<svg
    viewBox="0 0 330 220"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true">
    <defs>
      <linearGradient
        id="${id}"
        x1="0"
        y1="0"
        x2=".7"
        y2="1">
        <stop stop-color="#264b62" />
        <stop
          offset=".55"
          stop-color="#769fae"/>
        <stop
          offset="1"
          stop-color="#d1e3e5"/>
      </linearGradient>
    </defs>
    <g class="encounter-manta-tail">
      <path
        d="M166 113C104 122 60 144 5 151"
        fill="none"
        stroke="#86adba"
        stroke-width="3"
        stroke-linecap="round"/>
    </g>
    <g class="encounter-manta-wing encounter-manta-wing--top">
      <path
        d="M204 94C173 56 124 20 77 10 96 55 114 98 159 114L213 116Z"
        fill="url(#${id})"
        stroke="#8ab4c2"
        stroke-width="1.3"/>
      <path
        d="M91 23c35 20 64 45 84 74"
        fill="none"
        stroke="#b5d8df"
        opacity=".18"
        stroke-width="2"/>
    </g>
    <g class="encounter-manta-wing encounter-manta-wing--bottom">
      <path
        d="M208 122c-38 39-84 73-131 89 21-51 42-88 83-102l52-4Z"
        fill="url(#${id})"
        stroke="#8ab4c2"
        stroke-width="1.3"/>
    </g>
    <path
      d="M151 107c24-27 69-32 99-9 16 12 16 17 0 30-29 23-73 15-99-10Z"
      fill="url(#${id})"
      stroke="#91bac6"
      stroke-width="1.4"/>
    <path
      d="M245 100q25-24 31-11l-12 18m-18 14q27 24 31 11l-13-19"
      fill="#9ac0cb"
      stroke="#a3ccd5"
      stroke-width="1.5"/>
    <path
      d="m214 99-7 8m16-4-7 8m16-3-6 8m-13 5-7-4m16 1-7 7"
      stroke="#365e74"
      stroke-width="2"
      opacity=".8"/>
    <ellipse
      cx="245"
      cy="99"
      rx="3"
      ry="2"
      fill="#092333"/>
    <ellipse
      cx="247"
      cy="126"
      rx="3"
      ry="2"
      fill="#092333"/>
  </svg>`;
}

export function initPhotographyJourney({
  onDiscover,
  onSceneChange = () => {},
  onMeetLife = () => {},
}) {
  const section = document.querySelector('#immersion');
  const panel = document.querySelector('#photo-panel');
  const tabs = [...section.querySelectorAll('[data-photo-mode]')];
  const toggle = document.querySelector('#photo-motion-toggle');
  const status = document.querySelector('#photo-encounter-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.id = 'wildlife-encounter';
  layer.className = 'wildlife-encounter';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  const supportsPopover = 'showPopover' in HTMLElement.prototype;
  if (supportsPopover) layer.setAttribute('popover', 'manual');
  else layer.hidden = true;
  document.body.append(layer);
  let current = 'reef';
  let enabled = true;
  let cleanupTimer;
  let serial = 0;

  function clear() {
    clearTimeout(cleanupTimer);
    layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    layer.replaceChildren();
    layer.removeAttribute('data-encounter');
    if (supportsPopover) {
      if (layer.matches(':popover-open')) layer.hidePopover();
    } else layer.hidden = true;
  }
  function syncMotion() {
    section.dataset.motionReduced = String(motion.matches || !enabled);
    toggle.disabled = motion.matches;
    toggle.setAttribute('aria-pressed', String(enabled && !motion.matches));
    toggle.textContent = motion.matches
      ? 'Reduced motion'
      : `Wildlife motion ${enabled ? 'on' : 'off'}`;
    if (motion.matches || !enabled) clear();
  }
  function play(mode) {
    if (!scenes[mode]) return;
    clear();
    if (!enabled || motion.matches || document.hidden) {
      const scene = mode === 'reef' ? 'Sunlit reef' : 'Blue-water scene';
      status.textContent = `${scene} selected. Wildlife shown without motion.`;
      return;
    }
    layer.hidden = false;
    if (supportsPopover) layer.showPopover();
    layer.dataset.encounter = mode;
    const width = innerWidth,
      height = innerHeight;
    if (mode === 'reef') {
      const colours = [
        '#ffd269',
        '#ff946e',
        '#76d9e7',
        '#acb1ff',
        '#4eb1e0',
        '#f7b5cd',
      ];
      const count = width < 600 ? 10 : 17;
      for (let i = 0; i < count; i++) {
        const fish = document.createElement('span');
        fish.className = 'encounter-fish';
        const size = (width < 600 ? 37 : 49) + (i % 4) * 9;
        fish.style.width = `${size}px`;
        fish.style.color = colours[i % colours.length];
        fish.style.opacity = String(0.65 + (i % 3) * 0.15);
        fish.innerHTML = fishSVG(i);
        layer.append(fish);
        const y = height * (0.22 + ((i * 37) % 57) / 100);
        fish.animate(
          [
            {
              transform: `translate3d(${width * 0.05 - size + (i % 4) * 25}px,${y}px,0) rotate(-3deg)`,
            },
            {
              transform: `translate3d(${width * 0.48}px,${y - 32 - (i % 3) * 8}px,0) rotate(-1deg)`,
              offset: 0.5,
            },
            { transform: `translate3d(${width + 85}px,${y + 12}px,0) rotate(2deg)` },
          ],
          {
            duration: 4200 + (i % 3) * 220,
            delay: i * 75,
            easing: 'linear',
            fill: 'both',
          },
        );
      }
      status.textContent =
        'A reef school swims past. Look for colour and little details.';
      cleanupTimer = setTimeout(clear, 6100);
    } else {
      const manta = document.createElement('span');
      manta.className = 'encounter-manta';
      const size = Math.min(460, Math.max(240, width * 0.36));
      manta.style.width = `${size}px`;
      manta.innerHTML = mantaSVG(`manta-flight-${++serial}`);
      layer.append(manta);
      manta.animate(
        [
          {
            transform: `translate3d(${-size * 0.1}px,${height * 0.45}px,0) rotate(-8deg)`,
          },
          {
            transform: `translate3d(${width * 0.44 - size / 2}px,${height * 0.27}px,0) rotate(-2deg)`,
            offset: 0.5,
          },
          {
            transform: `translate3d(${width + 50}px,${height * 0.38}px,0) rotate(5deg)`,
          },
        ],
        { duration: 7600, easing: 'linear', fill: 'both' },
      );
      status.textContent = 'A manta glides through the blue. Leave room in the frame.';
      cleanupTimer = setTimeout(clear, 7800);
    }
  }
  function select(mode, animate = true) {
    const scene = scenes[mode];
    if (!scene) return;
    current = mode;
    panel.dataset.mode = mode;
    panel.setAttribute('aria-labelledby', `photo-tab-${mode}`);
    tabs.forEach((tab) => {
      const active = tab.dataset.photoMode === mode;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    const image = document.querySelector('#photo-scene');
    image.src = `./assets/${scene.image}`;
    image.alt = scene.alt;
    for (const [id, key] of [
      ['photo-scene-mood', 'mood'],
      ['photo-scene-depth', 'depth'],
      ['photo-story-title', 'title'],
      ['photo-story', 'story'],
      ['photo-subjects', 'subjects'],
      ['photo-approach', 'approach'],
      ['photo-light', 'light'],
      ['photo-context', 'context'],
      ['photo-discover', 'discover'],
    ])
      document.getElementById(id).textContent = scene[key];
    document.querySelector('#photo-wrecks').hidden = mode !== 'blue';
    document.querySelector('#photo-meet-life').textContent =
      mode === 'reef' ? 'Meet reef life' : 'Meet blue-water life';
    if (animate) onSceneChange(mode);
    document.querySelector('#photo-still-creature').innerHTML =
      mode === 'reef' ? fishSVG(1) : mantaSVG(`manta-still-${++serial}`);
    if (animate) play(mode);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.photoMode));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft')
        next = (index + 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        tabs[next].focus();
        select(tabs[next].dataset.photoMode);
      }
    });
  });
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    syncMotion();
    if (enabled) play(current);
    else
      status.textContent = 'Wildlife motion off. Your photography notes stay in view.';
  });
  document
    .querySelector('#photo-meet-life')
    .addEventListener('click', () => onMeetLife(current));
  document
    .querySelector('#photo-discover')
    .addEventListener('click', () => onDiscover(current));
  document
    .querySelector('#photo-wrecks')
    .addEventListener('click', () => onDiscover('wrecks'));
  motion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
  });
  window.addEventListener('resize', clear);
  window.addEventListener('pagehide', clear);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') clear();
  });
  select('reef', false);
  syncMotion();
  return { play };
}
