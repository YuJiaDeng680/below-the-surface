import { esc } from './ui.js';
import { species } from './species.js?v=1.0.0';
import { destinations } from './destinations.js?v=1.0.0';

export function initMarineAtlas({ root, onSelectSpecies, favourites }) {
  const $ = (s) => root.querySelector(s);
  const link = (fish) => `./index.html?species=${encodeURIComponent(fish.id)}#explore`;
  let chapter = 'all';
  let query = '';
  let destinationId = null;
  let expanded = false;
  const external = (url, label) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;

  function likeButton(fish) {
    const liked = favourites.has(fish.id);
    const action = liked ? 'Unlike' : 'Like';

    return `
      <button class="species-like" type="button" data-like-species="${fish.id}"
        aria-pressed="${liked}" aria-controls="pixel-reef"
        aria-label="${action} ${esc(fish.name)}">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 2h4v2h4V2h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h2Z" />
        </svg>
        <span>${liked ? 'Liked' : 'Like'}</span>
      </button>`;
  }

  function syncLikes() {
    if (chapter === 'liked') {
      const grid = $('#species-grid');
      const active = document.activeElement.closest('.species-card');
      const position = [...grid.children].indexOf(active);
      render();

      if (position >= 0) {
        const next = grid.children[position] || grid.lastElementChild;
        const button = next?.querySelector('.species-like') || $('#atlas-empty button');
        button.focus({ preventScroll: true });
      }
      return;
    }

    for (const button of root.querySelectorAll('[data-like-species]')) {
      const id = button.dataset.likeSpecies;
      const fish = species.find((item) => item.id === id);
      const liked = favourites.has(id);
      const action = liked ? 'Unlike' : 'Like';

      button.setAttribute('aria-pressed', String(liked));
      button.setAttribute('aria-label', `${action} ${fish.name}`);
      button.querySelector('span').textContent = liked ? 'Liked' : 'Like';
    }
  }

  favourites.subscribe(syncLikes);

  function matchesFilters(fish, search) {
    if (destinationId && !fish.destinations.includes(destinationId)) return false;

    if (chapter === 'liked') {
      if (!favourites.has(fish.id)) return false;
    } else if (chapter !== 'all' && chapter !== fish.chapter) {
      return false;
    }

    const fields = [fish.name, fish.scientific, fish.intro, fish.habitat, fish.detail];
    return !search || fields.join(' ').toLowerCase().includes(search);
  }

  function render() {
    const search = query.trim().toLowerCase();
    const found = species.filter((fish) => matchesFilters(fish, search));
    const visible = expanded ? found : found.slice(0, 6);
    $('#species-grid').innerHTML = visible
      .map((s, i) => {
        const places = s.destinations
          .map((id) => destinations.find((d) => d.id === id))
          .filter(Boolean);
        return `<article class="species-card" id="fish-${s.id}"
          aria-label="${esc(s.name)}">
          <div class="species-turner">
            <div class="species-face species-front">
              ${likeButton(s)}
              <a class="species-photo-link" href="${link(s)}"
                data-select-species="${s.id}"
                aria-label="Find possible dive destinations for ${esc(s.name)}">
                <img src="./assets/species/${s.photo.file}"
                  alt="${esc(s.name)} — ${esc(s.scientific)}"
                  width="800" height="600" loading="${i < 3 ? 'eager' : 'lazy'}" />
                <span class="species-photo-cta">Follow this fish </span>
              </a>
              <div class="species-copy">
                <h3>
                  <a href="${link(s)}" data-select-species="${s.id}">
                    ${esc(s.name)}
                  </a>
                </h3>
                <p class="species-latin"><i>${esc(s.scientific)}</i></p>
                <p class="species-intro">${esc(s.intro)}</p>
                <div class="species-card-actions">
                  <a class="text-link" href="${link(s)}" data-select-species="${s.id}">
                    ${places.length} possible
                    ${places.length === 1 ? 'destination' : 'destinations'}
                  </a>
                  <button class="species-flip" data-flip="back"
                    aria-label="Flip ${esc(s.name)} card for details"
                    aria-controls="details-${s.id}">
                    Flip card
                  </button>
                </div>
              </div>
            </div>
            <div id="details-${s.id}" class="species-face species-back"
              aria-hidden="true" inert>
              ${likeButton(s)}
              <div class="species-back-title">
                <h3>${esc(s.name)}</h3>
                <p class="species-latin"><i>${esc(s.scientific)}</i></p>
              </div>
              <dl>
                <div>
                  <dt>Where it lives</dt>
                  <dd>${esc(s.habitat)}</dd>
                </div>
                <div>
                  <dt>Look a little closer</dt>
                  <dd>${esc(s.detail)}</dd>
                </div>
                <div>
                  <dt>Through my viewfinder</dt>
                  <dd>${esc(s.photoTip)}</dd>
                </div>
              </dl>
              <p class="species-places">
                Research in: ${places.map((d) => esc(d.name)).join(' · ')}
              </p>
              <a class="text-link" href="${link(s)}" data-select-species="${s.id}">
                Explore possible destinations
              </a>
              <p class="species-source">
                Field notes: ${external(s.source, s.sourceName)}.<br>Photo:
                ${external(s.photo.source, s.photo.author)} ·
                ${external(s.photo.licenseUrl, s.photo.license)}.
                ${esc(s.photo.context)}
              </p>
              <button class="species-flip species-unflip" data-flip="front"
                aria-label="Turn ${esc(s.name)} card back to photo">
                Back to photo
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');
    const count = visible.length === found.length
      ? found.length
      : `${visible.length} of ${found.length}`;

    $('#atlas-count').textContent = `${count} species to look for`;
    $('#atlas-more').hidden = found.length <= 6;
    $('#atlas-more').textContent = expanded
      ? 'Show fewer species'
      : `View all ${found.length} species`;
    const place = destinations.find((d) => d.id === destinationId);
    $('#atlas-context').hidden = !place;
    $('#atlas-context').innerHTML = place
      ? `<p>
            Marine life to research around <strong>${esc(place.name)}</strong>.
          </p>
          <button type="button" class="text-link" data-atlas-reset>
            Browse all destinations’ wildlife
          </button>`
      : '';
    const empty = $('#atlas-empty');
    empty.hidden = found.length > 0;
    if (!found.length) {
      const noLikes = chapter === 'liked' && !species.some((fish) => favourites.has(fish.id));
      empty.querySelector('h3').textContent = noLikes ? 'No favourites yet.' : 'No fish in this frame.';
      empty.querySelector('p').textContent = noLikes
        ? 'Like a fish to save its photo here and add it to your pixel reef.'
        : 'Try a different search or clear the filters to see every fish.';
    }
    $('#atlas-reset').hidden = chapter === 'all' && !search && !destinationId;
    root
      .querySelectorAll('[data-chapter]')
      .forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.chapter === chapter)),
      );
  }
  function showChapter(mode, place = null, showAll = false) {
    chapter = mode;
    query = '';
    destinationId = place;
    expanded = showAll;
    $('#atlas-search').value = '';
    render();
  }

  function reset() {
    showChapter('all');
    $('#atlas-search').focus({ preventScroll: true });
  }
  root.addEventListener('click', (e) => {
    const likeButton = e.target.closest('[data-like-species]');
    if (likeButton) {
      favourites.toggle(likeButton.dataset.likeSpecies);
      return;
    }

    const choice = e.target.closest('[data-select-species]');
    if (choice && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onSelectSpecies(choice.dataset.selectSpecies);
      return;
    }
    if (e.target.closest('#atlas-more')) {
      expanded = !expanded;
      render();
    }
    const filter = e.target.closest('[data-chapter]');
    if (filter) {
      chapter = filter.dataset.chapter;
      expanded = false;
      render();
    }
    if (e.target.closest('#atlas-reset,[data-atlas-reset]')) reset();
    const button = e.target.closest('[data-flip]');
    if (!button) return;
    const card = button.closest('.species-card'),
      back = button.dataset.flip === 'back';
    const frontFace = card.querySelector('.species-front'),
      backFace = card.querySelector('.species-back');
    card.classList.toggle('is-flipped', back);
    const incoming = back ? backFace : frontFace,
      outgoing = back ? frontFace : backFace;
    incoming.inert = false;
    incoming.removeAttribute('aria-hidden');
    incoming
      .querySelector(back ? '[data-flip]' : '.species-flip')
      .focus({ preventScroll: true });
    outgoing.inert = true;
    outgoing.setAttribute('aria-hidden', 'true');
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const card = e.target.closest('.species-card.is-flipped');
      if (card) {
        e.preventDefault();
        card.querySelector('[data-flip="front"]').click();
      }
    }
  });
  $('#atlas-search').addEventListener('input', (e) => {
    query = e.target.value;
    expanded = false;
    render();
  });
  $('#atlas-credit-list').innerHTML = species
    .map(
      (s) =>
        `<li>
        <strong>${esc(s.name)}</strong> — ${external(s.photo.source, s.photo.author)}.
        ${external(s.photo.licenseUrl, s.photo.license)}. ${esc(s.photo.changes)}
        ${esc(s.photo.context)}
        <span class="species-credit-research">Species: ${external(s.source, s.sourceName)}.</span>
      </li>`,
    )
    .join('');
  render();
  function focusSection() {
    root.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
    $('#atlas-title').focus({ preventScroll: true });
  }
  return {
    setChapter(mode, { scroll = false } = {}) {
      showChapter(mode);
      if (scroll) focusSection();
    },
    showDestination(id) {
      showChapter('all', id);
      focusSection();
    },
    reveal(id) {
      if (!species.some((s) => s.id === id)) return;
      showChapter('all', null, true);
      const card = root.querySelector(`#fish-${id}`);
      card.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
        block: 'start',
      });
      card.querySelector('.species-front h3 a').focus({ preventScroll: true });
    },
  };
}
