import { species } from './species.js?v=1.0.0';
import { pixelFishSVG } from './pixel-fish.js?v=1.0.0';

export const MARINE_LIKES_KEY = 'below-the-surface-marine-likes-v1';

const fishById = new Map(species.map((fish) => [fish.id, fish]));

export function parseMarineLikes(raw) {
  try {
    const ids = JSON.parse(raw);
    if (!Array.isArray(ids)) return [];

    const knownIds = ids.filter((id) => fishById.has(id));
    return [...new Set(knownIds)];
  } catch {
    return [];
  }
}

function getSwimSpeed(id) {
  if (id === 'reef-manta') {
    return 12;
  }

  if (id === 'clownfish') {
    return 30;
  }

  return 20;
}

function createSwimmer(id, index) {
  const node = document.createElement('span');
  node.classList.add('pixel-swimmer');
  if (id === 'reef-manta') node.classList.add('pixel-ray');
  if (id === 'giant-moray') node.classList.add('pixel-eel');

  node.dataset.pixelSpecies = id;
  node.innerHTML = `<span class="pixel-body">${pixelFishSVG(id)}</span>`;

  const speciesIndex = species.indexOf(fishById.get(id));
  return {
    node,
    body: node.firstElementChild,
    position: (speciesIndex * 0.373 + 0.18) % 1,
    phase: index * 1.6,
    direction: index % 2 ? -1 : 1,
    speed: getSwimSpeed(id),
  };
}

function rosterItem(id) {
  const fish = fishById.get(id);
  return `
    <li>
      <span class="pixel-roster-fish">${pixelFishSVG(id)}</span>
      <button type="button" class="pixel-find" data-find-fish="${id}"
        aria-label="View ${fish.name} card">
        ${fish.name}
      </button>
      <button type="button" class="pixel-remove" data-remove-fish="${id}"
        aria-label="Remove ${fish.name} from pixel reef">
        <span aria-hidden="true">×</span>
      </button>
    </li>`;
}

export function initPixelAquarium({ root, announce = () => {} }) {
  const water = root.querySelector('.pixel-water');
  const swimmers = root.querySelector('#pixel-swimmers');
  const roster = root.querySelector('#pixel-roster');
  const pauseButton = root.querySelector('#pixel-pause');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new Set();
  const activeFish = new Map();

  let likes = [];
  let storageAvailable = true;
  let inView = !('IntersectionObserver' in window);
  let paused = false;
  let frame = 0;
  let lastTime = 0;

  try {
    likes = parseMarineLikes(localStorage.getItem(MARINE_LIKES_KEY));
  } catch {
    storageAvailable = false;
  }

  function saveLikes() {
    try {
      localStorage.setItem(MARINE_LIKES_KEY, JSON.stringify(likes));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
  }

  function place(fish) {
    const x = fish.left + fish.position * fish.range;
    const drift = reducedMotion.matches ? 0 : Math.sin(fish.phase) * 7;
    const y = fish.depth + drift;

    fish.node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    fish.body.style.transform = `scaleX(${fish.direction})`;
  }

  function fitTank() {
    if (!likes.length) return;

    const width = water.clientWidth - 16;
    const height = water.clientHeight - 80;
    const rows = Math.min(likes.length, width < 500 ? 5 : 4);
    const rowHeight = height / rows;

    likes.forEach((id, index) => {
      const fish = activeFish.get(id);
      const row = index % rows;
      const column = Math.floor(index / rows);
      const fishInRow = Math.ceil((likes.length - row) / rows);
      const laneWidth = width / fishInRow;

      fish.left = 8 + column * laneWidth;
      fish.range = Math.max(1, laneWidth - fish.node.offsetWidth);
      fish.depth = 20 + rowHeight * (row + 0.5) - fish.node.offsetHeight / 2;
      place(fish);
    });
  }

  function swim(now) {
    const seconds = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;

    for (const fish of activeFish.values()) {
      fish.position += fish.direction * fish.speed * seconds / fish.range;
      fish.phase += seconds * 0.9;

      if (fish.position >= 1) {
        fish.position = 1;
        fish.direction = -1;
      } else if (fish.position <= 0) {
        fish.position = 0;
        fish.direction = 1;
      }

      place(fish);
    }
    frame = requestAnimationFrame(swim);
  }

  function stopSwimming() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    root.classList.add('tank-resting');
  }

  function syncMotion() {
    pauseButton.disabled = reducedMotion.matches || !likes.length;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.textContent = paused ? 'Resume swimming' : 'Pause swimming';

    if (reducedMotion.matches) {
      pauseButton.textContent = 'Still water · reduced motion';
      activeFish.forEach(place);
    }

    if (pauseButton.disabled || paused || !inView || document.hidden) {
      stopSwimming();
    } else if (!frame) {
      root.classList.remove('tank-resting');
      frame = requestAnimationFrame(swim);
    }
  }

  function updateFish() {
    for (const [id, fish] of activeFish) {
      if (!likes.includes(id)) {
        fish.node.remove();
        activeFish.delete(id);
      }
    }

    likes.forEach((id, index) => {
      if (activeFish.has(id)) return;
      const fish = createSwimmer(id, index);
      activeFish.set(id, fish);
      swimmers.append(fish.node);
    });

    swimmers.classList.toggle('crowded', likes.length > 4);
    fitTank();
    syncMotion();
  }

  function render() {
    const count = likes.length;
    const label = count === 1 ? 'favourite' : 'favourites';
    root.querySelector('#pixel-population').textContent =
      count ? `${count} ${label} in your reef` : 'Your reef is empty.';
    root.querySelector('#pixel-count').textContent = `${count} / ${species.length}`;
    root.querySelector('#pixel-empty').hidden = count > 0;
    root.querySelector('#pixel-roster-wrap').hidden = count === 0;
    root.querySelector('#pixel-storage-note').hidden = storageAvailable;
    root.querySelector('#pixel-save-status').textContent =
      storageAvailable ? 'Saved in this browser' : 'This visit only';

    for (const counter of document.querySelectorAll('[data-pixel-count]')) {
      counter.textContent = String(count);
    }

    roster.innerHTML = likes.map(rosterItem).join('');
    updateFish();
    listeners.forEach((notify) => notify([...likes]));
  }

  function toggle(id) {
    const fish = fishById.get(id);
    if (!fish) return;

    const removing = likes.includes(id);
    likes = removing ? likes.filter((item) => item !== id) : [...likes, id];
    saveLikes();
    render();

    const action = removing ? 'left' : 'joined';
    const warning = storageAvailable ? '' : ' Saved for this visit only.';
    announce(`${fish.name} ${action} your pixel reef.${warning}`);
  }

  roster.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-fish]');
    if (!button) return;

    const id = button.dataset.removeFish;
    const index = likes.indexOf(id);
    toggle(id);

    const buttons = roster.querySelectorAll('[data-remove-fish]');
    const next =
      buttons[index] || buttons[index - 1] || root.querySelector('#pixel-title');
    next.focus({ preventScroll: true });
  });

  pauseButton.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== MARINE_LIKES_KEY && event.key !== null) return;
    likes = parseMarineLikes(event.newValue);
    render();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(water);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(fitTank).observe(water);
  } else {
    window.addEventListener('resize', fitTank);
  }

  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  window.addEventListener('pagehide', stopSwimming);
  window.addEventListener('pageshow', syncMotion);
  render();

  return {
    has: (id) => likes.includes(id),
    toggle,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
