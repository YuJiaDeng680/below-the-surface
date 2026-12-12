import { species } from './species.js?v=0.5.1';
import { destinations } from './destinations.js?v=0.5.1';

export function initMarineAtlas({ root, onSelectSpecies }) {
  const $ = (s) => root.querySelector(s);
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const link = (fish) => `./index.html?species=${encodeURIComponent(fish.id)}#explore`;
  let chapter = 'all',
    query = '',
    destinationId = null,
    expanded = false;
  const external = (url, label) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  function render() {
    const search = query.trim().toLowerCase();
    const found = species.filter(
      (s) =>
        (chapter === 'all' || s.chapter === chapter) &&
        (!destinationId || s.destinations.includes(destinationId)) &&
        (!search ||
          `${s.name} ${s.scientific} ${s.intro} ${s.habitat} ${s.detail}`
            .toLowerCase()
            .includes(search)),
    );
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
                Field notes: ${external(s.source, s.sourceName)}.<br />Photo:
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
    $('#atlas-count').textContent =
      `${visible.length === found.length ? found.length : visible.length + ' of ' + found.length} species to look for`;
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
    $('#atlas-empty').hidden = found.length > 0;
    $('#atlas-reset').hidden = chapter === 'all' && !search && !destinationId;
    root
      .querySelectorAll('[data-chapter]')
      .forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.chapter === chapter)),
      );
  }
  function reset() {
    chapter = 'all';
    query = '';
    destinationId = null;
    expanded = false;
    $('#atlas-search').value = '';
    render();
    $('#atlas-search').focus({ preventScroll: true });
  }
  root.addEventListener('click', (e) => {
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
      chapter = mode;
      query = '';
      destinationId = null;
      expanded = false;
      $('#atlas-search').value = '';
      render();
      if (scroll) focusSection();
    },
    showDestination(id) {
      destinationId = id;
      chapter = 'all';
      query = '';
      expanded = false;
      $('#atlas-search').value = '';
      render();
      focusSection();
    },
    reveal(id) {
      if (!species.some((s) => s.id === id)) return;
      chapter = 'all';
      query = '';
      destinationId = null;
      expanded = true;
      $('#atlas-search').value = '';
      render();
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
