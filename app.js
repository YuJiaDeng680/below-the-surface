import { esc, icon } from './ui.js';
import { initPhotoMatches, subjectsAt } from './photo-matches.js?v=1.0.0';
import { renderForecast, selectForecastDay } from './forecast.js?v=1.0.0';
import { initPixelAquarium } from './pixel-aquarium.js?v=1.0.0';
import { initMarineAtlas } from './atlas.js?v=1.0.0';
import { species } from './species.js?v=1.0.0';
import { destinations, interests } from './destinations.js?v=1.0.0';
import { initDiverCursor } from './cursor-diver.js?v=1.0.0';
import { initOceanAudio } from './ocean-audio.js';
import { initPhotographyJourney } from './photography-journey.js?v=1.0.0';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = (id) => destinations.find((d) => d.id === id);

const closeButton = () =>
  `<div class="dialog-tools">
    ${oceanAudio.controlMarkup()}
    <button
      class="icon-button"
      data-action="close"
      aria-label="Close dialog"
      autofocus>
      ${icon('close')}
    </button>
  </div>`;

const STORAGE_KEY = 'below-the-surface-journal-v1';
let storageAvailable = true;

function readJournal() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(
      Object.entries(raw)
        .filter(([id, value]) => byId(id) && value && typeof value === 'object')
        .map(([id, value]) => [
          id,
          {
            note: typeof value.note === 'string' ? value.note.slice(0, 3000) : '',
            savedAt:
              typeof value.savedAt === 'string'
                ? value.savedAt
                : new Date().toISOString(),
          },
        ]),
    );
  } catch {
    storageAvailable = false;
    return {};
  }
}

let journal = readJournal();

const state = {
  interest: 'all',
  query: '',
  region: 'all',
  sort: 'journal',
  species:
    species.find((s) => s.id === new URLSearchParams(location.search).get('species'))
      ?.id || null,
  compare: [],
  profile: null,
  profileTab: 'overview',
};

let toastTimer;

function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3200);
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(journal));
    storageAvailable = true;
    return true;
  } catch {
    storageAvailable = false;
    toast('Browser storage is unavailable. Export your wishlist to keep it.');
    return false;
  }
}

function tags(d) {
  return d.tags
    .map(
      (id) =>
        `<span data-interest="${id}">${interests.find((i) => i.id === id).label}</span>`,
    )
    .join('');
}

function saveButton(d, full = false) {
  const saved = Boolean(journal[d.id]);
  return `<button
    class="${full ? 'button button-dark' : 'save-button'}"
    data-action="save"
    data-id="${d.id}"
    aria-pressed="${saved}"
    aria-label="${
      saved
        ? 'Remove ' + esc(d.name) + ' from wishlist'
        : 'Save ' + esc(d.name) + ' to wishlist'
    }">
    ${icon('bookmark')}${full ? (saved ? 'Saved to wishlist' : 'Save to wishlist') : ''}
  </button>`;
}

function renderFilters() {
  $('#interests').innerHTML = interests
    .map(
      (i) =>
        `<button
          class="interest-filter"
          data-action="interest"
          data-id="${i.id}"
          aria-pressed="${state.interest === i.id}">
          ${icon(i.icon)}${i.label}
        </button>`,
    )
    .join('');
}

function matchesSearch(place, query) {
  if (!query) return true;

  const tags = interests.filter((tag) => place.tags.includes(tag.id));
  const wildlife = species.filter((fish) => fish.destinations.includes(place.id));
  const fields = [
    place.name, place.country, place.region, place.water, place.line,
    place.signature, place.habitat, place.style, place.lens,
    ...tags.map((tag) => tag.label),
    ...wildlife.flatMap((fish) => [fish.name, fish.scientific]),
  ];
  return fields.some((field) => field.toLowerCase().includes(query));
}

function renderDestinations() {
  const query = state.query.toLowerCase().trim();
  const fish = species.find((item) => item.id === state.species);
  const filtered = destinations.filter((place) => {
    if (fish && !fish.destinations.includes(place.id)) return false;
    if (state.interest !== 'all' && !place.tags.includes(state.interest)) return false;
    if (state.region !== 'all' && place.region !== state.region) return false;
    return matchesSearch(place, query);
  });

  if (state.sort !== 'journal') {
    const direction = state.sort === 'az' ? 1 : -1;
    filtered.sort((a, b) => direction * a.name.localeCompare(b.name));
  }

  $('#destination-grid').innerHTML = filtered
    .map(
      (d) =>
        `<article class="destination-card">
          <div class="card-photo">
            <button data-action="profile" data-id="${d.id}"
              aria-label="Explore ${esc(d.name)}">
              <img src="./assets/${d.image}" alt="${esc(d.imageAlt)}"
                width="800" height="540" loading="lazy">
            </button>
            ${saveButton(d)}
          </div>
          <div class="card-content">
            <h3>
              <button class="card-title-button" data-action="profile" data-id="${d.id}">
                ${esc(d.name)}
              </button>
            </h3>
            <p class="card-location">${esc(d.country)} · ${esc(d.region)}</p>
            <p class="card-description">${esc(d.line)}</p>
            <div class="card-tags">${tags(d)}</div>
          </div>
          <div class="card-footer">
            <button class="text-button" data-action="profile" data-id="${d.id}">
              Open field notes
            </button>
            <label class="compare-select">
              <input type="checkbox" data-compare="${d.id}"
                ${state.compare.includes(d.id) ? 'checked' : ''}
                aria-label="Compare ${esc(d.name)}">
              Compare
            </label>
          </div>
        </article>`,
    )
    .join('');
  $('#results-count').textContent =
    filtered.length === destinations.length
      ? `${destinations.length} places to get wonderfully lost`
      : `${filtered.length} ${filtered.length === 1 ? 'destination' : 'destinations'} found`;
  $('#no-results').hidden = filtered.length !== 0;
  $('#reset-filters').hidden = !(
    state.interest !== 'all' ||
    query ||
    state.region !== 'all' ||
    state.species
  );
  $('#species-match').hidden = !fish;
  $('#species-match').innerHTML = fish
    ? `<h3>Places to look for ${esc(fish.name.toLowerCase())}.</h3>
        <p>
          These destinations match its regional range and habitat. Research specific
          sites and seasons with a local guide; encounters are not guaranteed.
        </p>
        <div class="species-match-links">
          <a class="text-link" href="#fish-${fish.id}"
            data-action="species-return" data-id="${fish.id}">
            Back to the ${esc(fish.name.toLowerCase())} card
          </a>
          <button data-action="species-clear">Clear species selection</button>
        </div>`
    : '';
  $('#wishlist-count').textContent = Object.keys(journal).length;
}

function clearSpeciesURL() {
  const url = new URL(location.href);
  url.searchParams.delete('species');
  history.replaceState(null, '', url);
}

function chooseSpecies(id) {
  const fish = species.find((s) => s.id === id);
  if (!fish) return;
  Object.assign(state, {
    species: id,
    interest: 'all',
    query: '',
    region: 'all',
    sort: 'journal',
  });
  $('#search').value = '';
  $('#region').value = 'all';
  $('#sort').value = 'journal';
  const url = new URL(location.href);
  url.searchParams.set('species', id);
  url.hash = 'explore';
  history.pushState(null, '', url);
  renderFilters();
  renderDestinations();
  $('#explore').scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  });
  $('#explore-title').focus({ preventScroll: true });
}

function destinationLife(d) {
  const matches = species.filter((s) => s.destinations.includes(d.id));
  if (!matches.length) return '';
  const picks = subjectsAt(d, pixelAquarium);
  const featured = picks.length ? picks : matches.slice(0, 3);
  const heading = picks.length ? 'From my pixel reef' : 'Marine life to look for';
  return `<section class="profile-life"
    aria-label="Marine life to research around ${esc(d.name)}">
    <h3 class="profile-detail-heading">${heading}</h3>
    <p>
      Regional habitat matches to research around ${esc(d.name)}. Sightings vary by site
      and season.
    </p>
    <div class="profile-life-grid">
      ${featured
        .map(
          (s) =>
            `<button type="button" data-action="species-reveal" data-id="${s.id}">
              <img src="./assets/species/${s.photo.file}" alt=""
                width="240" height="160" loading="lazy">
              <span>${esc(s.name)}</span>
            </button>`,
        )
        .join('')}
    </div>
    <button class="text-button text-link" data-action="destination-life" data-id="${d.id}">
      Explore ${matches.length} related species
    </button>
  </section>`;
}

function goToAtlas(id, kind = 'species') {
  lastDialogFocus = null;
  $$('dialog[open]').forEach((dialog) => dialog.close());
  requestAnimationFrame(() => {
    if (kind === 'destination') marineAtlas.showDestination(id);
    else marineAtlas.reveal(id);
    const url = new URL(location.href);
    url.hash = kind === 'destination' ? 'marine-life' : `fish-${id}`;
    history.pushState(null, '', url);
  });
}

function resetFilters() {
  Object.assign(state, {
    interest: 'all',
    query: '',
    region: 'all',
    sort: 'journal',
    species: null,
  });
  clearSpeciesURL();
  $('#search').value = '';
  $('#region').value = 'all';
  $('#sort').value = 'journal';
  renderFilters();
  renderDestinations();
  $('#search').focus({ preventScroll: true });
}

function updateSavedButtons() {
  $$('[data-action="save"]').forEach((button) => {
    const d = byId(button.dataset.id),
      saved = Boolean(journal[d.id]);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute(
      'aria-label',
      `${saved ? 'Remove' : 'Save'} ${d.name} ${saved ? 'from' : 'to'} wishlist`,
    );
    if (button.classList.contains('button'))
      button.innerHTML =
        icon('bookmark') + (saved ? 'Saved to wishlist' : 'Save to wishlist');
  });
  $('#wishlist-count').textContent = Object.keys(journal).length;
}

function toggleSave(id) {
  const d = byId(id);
  if (!d) return;
  if (journal[id]) {
    delete journal[id];
    toast(`${d.name} removed from your wishlist.`);
  } else {
    journal[id] = { note: '', savedAt: new Date().toISOString() };
    toast(`${d.name} added to your wishlist.`);
  }
  persist();
  updateSavedButtons();
  if ($('#wishlist-dialog').open) renderWishlist();
  if ($('#profile-dialog').open && state.profile === id && state.profileTab === 'notes')
    renderProfileTab();
}

function changeCompare(id, checked) {
  if (!byId(id)) return;
  if (checked && !state.compare.includes(id)) {
    if (state.compare.length === 3) {
      toast('Your comparison has 3 places. Remove one to add another.');
      $$(`[data-compare="${id}"]`).forEach((i) => (i.checked = false));
      return;
    }
    state.compare.push(id);
  } else if (!checked) state.compare = state.compare.filter((x) => x !== id);
  renderCompareTray();
  $$('[data-compare]').forEach(
    (i) => (i.checked = state.compare.includes(i.dataset.compare)),
  );
  $$('[data-action="profile-compare"]').forEach((b) => {
    const active = state.compare.includes(b.dataset.id);
    b.textContent = active ? 'Remove comparison' : 'Add to compare';
    b.setAttribute('aria-pressed', String(active));
  });
}

function renderCompareTray() {
  const count = state.compare.length;
  $('#compare-tray').hidden = count === 0;
  $('#compare-count').textContent = count;
  $('#compare-chips').innerHTML = state.compare
    .map((id) => {
      const d = byId(id);
      return `<div class="compare-chip">
        <img src="./assets/${d.image}" alt="">
        <span>${esc(d.name)}</span>
        <button data-action="compare-remove" data-id="${id}"
          aria-label="Remove ${esc(d.name)} from comparison">
          ${icon('close')}
        </button>
      </div>`;
    })
    .join('');
  $('#tray-compare').textContent =
    count < 2 ? 'Choose one more place' : `Compare ${count} destinations`;
  $('#tray-compare').disabled = count < 2;
}

let lastDialogFocus;

function openDialog(id) {
  if (!$$('dialog[open]').length) lastDialogFocus = document.activeElement;
  $$('dialog[open]').forEach((dialog) => dialog.close());

  const dialog = $(id);
  const heading = dialog.querySelector('h2');
  if (heading?.id) dialog.setAttribute('aria-labelledby', heading.id);

  dialog.showModal();
  oceanAudio.syncControls();
}
$$('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    if (!$$('dialog[open]').length && lastDialogFocus?.isConnected)
      lastDialogFocus.focus({ preventScroll: true });
  });
});

function openProfile(id) {
  const d = byId(id);
  if (!d) return;
  state.profile = id;
  state.profileTab = 'overview';
  $('#profile-dialog').innerHTML = `<div class="profile-cover">
      <img src="./assets/${d.image}" alt="${esc(d.imageAlt)}">
      <span class="profile-coordinates">${d.coordinates} · Regional reference</span>
      ${closeButton()}
    </div>
    <div class="profile-top">
      <div>
        <h2 id="profile-title">${esc(d.name)}</h2>
        <p class="card-location">${esc(d.country)} · ${esc(d.water)}</p>
      </div>
      <div class="profile-actions">
        ${saveButton(d, true)}
        <button class="button button-outline" data-action="profile-compare" data-id="${id}"
          aria-pressed="${state.compare.includes(id)}">
          ${state.compare.includes(id) ? 'Remove comparison' : 'Add to compare'}
        </button>
      </div>
    </div>
    <div class="profile-tabs" role="tablist" aria-label="Destination information">
      ${[
        ['overview', 'Field notes'],
        ['forecast', 'Ocean forecast'],
        ['notes', 'My notes'],
      ]
        .map(
          ([tab, label]) =>
            `<button id="tab-${tab}" class="profile-tab" role="tab"
              data-action="profile-tab" data-id="${tab}"
              aria-selected="${tab === 'overview'}"
              aria-controls="profile-panel"
              tabindex="${tab === 'overview' ? 0 : -1}">
              ${label}
            </button>`,
        )
        .join('')}
    </div>
    <div id="profile-panel" class="profile-tab-content" role="tabpanel"
      aria-labelledby="tab-overview" tabindex="0"></div>`;
  renderProfileTab();
  openDialog('#profile-dialog');
  $('#profile-dialog').scrollTop = 0;
}

function renderProfileTab() {
  const d = byId(state.profile);
  if (!d) return;
  const tab = state.profileTab,
    panel = $('#profile-panel');
  $$('.profile-tab').forEach((b) => {
    const selected = b.dataset.id === tab;
    b.setAttribute('aria-selected', String(selected));
    b.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', `tab-${tab}`);
  if (tab === 'overview')
    panel.innerHTML = `<p class="profile-story">${esc(d.story)}</p>
      <dl class="profile-facts">
        <div>
          <dt>Underwater landscape</dt>
          <dd>${esc(d.habitat)}</dd>
        </div>
        <div>
          <dt>Look for</dt>
          <dd>${esc(d.signature)}</dd>
        </div>
        <div>
          <dt>Through the lens</dt>
          <dd>${esc(d.lens)}</dd>
        </div>
        <div>
          <dt>The journal mood</dt>
          <dd>${esc(d.style)}</dd>
        </div>
      </dl>
      <div class="photographer-note">
        <h3 class="profile-detail-heading">Through my viewfinder</h3>
        <p>${esc(d.photoNote)}</p>
      </div>
      ${destinationLife(d)}
      <h3 class="profile-detail-heading">Worth pausing for</h3>
      <ul class="observations">
        ${d.observations.map((o) => `<li>${esc(o)}</li>`).join('')}
      </ul>
      <p class="profile-note">${esc(d.planning)}</p>
      <p class="source-note">
        Read more:
        <a href="${d.source}" target="_blank" rel="noopener noreferrer">
          ${d.sourceName}
        </a>. Wildlife sightings vary.<br>
        Photography is illustrative of the experience
        and may have been taken elsewhere.
      </p>`;
  if (tab === 'forecast') {
    panel.innerHTML =
      '<div id="profile-forecast" class="forecast-panel" aria-live="polite"></div>';
    renderForecast('profile-forecast', d);
  }
  if (tab === 'notes') {
    if (!journal[d.id])
      panel.innerHTML = `<h3 class="profile-detail-heading">A little note for “one day.”</h3>
        <p class="save-note-intro">
          Save ${esc(d.name)} to your wishlist to start a personal journal entry.
        </p>
        ${saveButton(d, true)}`;
    else
      panel.innerHTML = `<label class="profile-note-label" for="personal-note">
          ${esc(d.prompt)}
        </label>
        <textarea id="personal-note" data-note="${d.id}" maxlength="3000"
          placeholder="What draws you here? A creature to look for, a photo to make, a question to ask…">
${esc(journal[d.id].note)}</textarea>
        <p class="note-status">
          ${
            storageAvailable
              ? 'Saved automatically in this browser.'
              : 'Storage unavailable. Export your wishlist to keep your notes.'
          }
          ${journal[d.id].note.length}/3000
        </p>`;
  }
}

function renderWishlist() {
  const items = destinations.filter((d) => journal[d.id]);
  const placeLabel = items.length === 1 ? 'place' : 'places';
  $('#wishlist-dialog').innerHTML = `<div class="dialog-header">
      <div>
        <h2 id="wishlist-title">A collection of “one day.”</h2>
        <p>
          ${
            items.length
              ? `${items.length} ${placeLabel} on your wishlist.`
              : 'Every adventure begins with a place you can’t stop thinking about.'
          }
        </p>
      </div>
      ${closeButton()}
    </div>
    <div class="dialog-body">
      ${
        items.length
          ? `<div class="wishlist-items">
              ${items
                .map(
                  (d) =>
                    `<article class="wishlist-item">
                      <img src="./assets/${d.image}" alt="${esc(d.imageAlt)}">
                      <div>
                        <div class="wishlist-item-top">
                          <div>
                            <p class="card-location">${esc(d.country)}</p>
                            <h3>${esc(d.name)}</h3>
                          </div>
                          <button class="remove-wish" data-action="save" data-id="${d.id}"
                            aria-label="Remove ${esc(d.name)} from wishlist">
                            ${icon('close')}
                          </button>
                        </div>
                        <button class="text-button" data-action="profile" data-id="${d.id}">
                          Read field notes
                        </button>
                        <label class="sr-only" for="wish-note-${d.id}">
                          Personal notes for ${esc(d.name)}
                        </label>
                        <textarea id="wish-note-${d.id}" data-note="${d.id}" maxlength="3000"
                          placeholder="A reason to go. A creature to meet. A note to your future self…">
${esc(journal[d.id].note)}</textarea>
                        <p class="note-status">
                          ${
                            storageAvailable
                              ? 'Saved in this browser'
                              : 'Stored for this visit only'
                          }
                          · ${journal[d.id].note.length}/3000
                        </p>
                      </div>
                    </article>`,
                )
                .join('')}
            </div>
            <div class="wishlist-bottom">
              <p>
                Your wishlist stays in this browser. Export your notes and the fish
                from your pixel reef that you could photograph at each place.
              </p>
              <button
                class="button button-dark"
                data-action="wishlist-export">
                Export my journal
              </button>
            </div>`
          : `<div class="empty-state">
            <span
              class="empty-symbol"
              aria-hidden="true">✳</span>
            <h3>Your next chapter is unwritten.</h3>
            <p>
              Tap the bookmark on any destination to save it here.<br>No account
              needed. Just a little curiosity.
            </p>
            <button
              class="button button-dark"
              data-action="browse">
              Explore destinations
            </button>
          </div>`
      }
    </div>`;
}

function openComparison() {
  if (state.compare.length < 2) {
    toast('Select the Compare boxes on at least two destinations.');
    $('#explore').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const places = state.compare.map(byId);
  const rows = [
    ['Underwater landscape', 'habitat'],
    ['What draws you in', 'signature'],
    ['Through the lens', 'lens'],
    ['My photographic approach', 'photoNote'],
    ['Exploration style', 'style'],
    ['Region', 'region'],
  ];
  $('#compare-dialog').innerHTML = `<div class="dialog-header">
      <div>
        <h2 id="comparison-title">Where will you go deeper?</h2>
        <p>Compare the character of each place, then follow your curiosity.</p>
      </div>
      ${closeButton()}
    </div>
    <div class="dialog-body">
      <div
        class="comparison-scroll"
        role="region"
        aria-label="Destination comparison, scroll horizontally on small screens"
        tabindex="0">
        <table class="comparison-table">
          <caption class="sr-only">
            Comparison of ${places.map((d) => d.name).join(', ')}
          </caption>
          <thead>
            <tr>
              <th scope="col">Your next chapter</th>
              ${places
                .map(
                  (d) =>
                    `<th scope="col">
                      <img
                        src="./assets/${d.image}"
                        alt="">
                      <h3>${esc(d.name)}</h3>
                      <p class="card-location">${esc(d.country)}</p>
                    </th>`,
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ([label, key]) =>
                  `<tr>
                    <th scope="row">${label}</th>
                    ${places.map((d) => `<td>${esc(d[key])}</td>`).join('')}
                  </tr>`,
              )
              .join('')}
            <tr>
              <th scope="row">Keep exploring</th>
              ${places
                .map(
                  (d) =>
                    `<td>
                      <button
                        class="button button-dark"
                        data-action="profile"
                        data-id="${d.id}">
                        Open field notes
                      </button>
                    </td>`,
                )
                .join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <p class="comparison-note">
        Profiles are discovery guides. Site suitability depends on training, experience,
        and local conditions.
      </p>
    </div>`;
  openDialog('#compare-dialog');
}

function journalEntry(place) {
  const lines = [
    `${place.name.toUpperCase()} · ${place.country}`,
    place.lens,
    '',
    'MY NOTES',
    journal[place.id].note || '(No notes yet.)',
  ];

  const subjects = subjectsAt(place, pixelAquarium);
  if (subjects.length) {
    lines.push('', 'POSSIBLE PHOTO SUBJECTS');
    for (const fish of subjects) {
      lines.push(`• ${fish.name} — ${fish.photoTip}`);
    }
  }

  lines.push('', `Destination source: ${place.source}`, '');
  return lines.join('\n');
}

function exportJournal() {
  const entries = destinations.filter((place) => journal[place.id]).map(journalEntry);
  const date = new Date().toLocaleDateString('en-US');
  const text = `BELOW THE SURFACE\nMy dive wishlist · Exported ${date}\n\n` +
    entries.join('\n' + '—'.repeat(45) + '\n\n');
  const url = URL.createObjectURL(
    new Blob([text], { type: 'text/plain;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'below-the-surface-my-journal.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Your journal has been exported.');
}

function showInfo(type) {
  let title, content;
  if (type === 'about') {
    title = 'Why I start with the light.';
    content = `<p>
        When I think about a dive, I picture the photo I want to bring back.
        In the first 15 metres, I look for colour in the gaps between corals.
        A moray’s eye or the markings on a triggerfish can fill a frame.
      </p>
      <p>
        For a manta, I’d do the opposite. I’d leave most of the frame blue so you
        can feel the scale of its wings. That choice between a close portrait and
        a wide silhouette is how I organised this journal.
      </p>
      <h3>Photographing wildlife</h3>
      <p>
        The ocean is a living place. Observe without disturbing, respect local guidance,
        and leave wildlife and historical objects where they belong.
      </p>
      <h3>About the information</h3>
      <p>
        Destination notes summarise the linked PADI guides. Photographs illustrate the
        experience and do not all depict the named site. Ocean conditions come from the
        Open-Meteo Marine API and represent regional surface forecasts.
      </p>
      <p>
        Your wishlist, notes and pixel reef are saved in this browser.
      </p>`;
  } else {
    title = 'From the underwater archive.';
    content = `<p>
        Thank you to the photographers and ocean-data providers who make this journal
        possible.
      </p>
      <h3>Photography</h3>
      <p>
        The original six destination images are from
        <a
          href="https://unsplash.com/license"
          target="_blank"
          rel="noopener noreferrer">Unsplash</a>.
        Some photographs illustrate similar habitats in other locations.
      </p>
      <ul class="credits-list">
        ${destinations
          .map(
            (d) =>
              `<li>
                ${esc(d.name)}${d.id === 'palau' ? ' & editorial image' : ''}:
                <a
                  href="${d.photoSource}"
                  target="_blank"
                  rel="noopener noreferrer">original photograph & photographer credit</a>${
                    d.photoCredit
                      ? ` — ${esc(d.photoCredit)} ·
                        <a href="${d.photoLicenseURL}" target="_blank" rel="noopener noreferrer">
                          ${d.photoLicense}
                        </a>. Web-sized copy; cropped in layout.
                        Image adaptations retain this licence.`
                      : ''
                  }
              </li>`,
          )
          .join('')}
      </ul>
      <p>
        The marine life atlas uses separately licensed Wikimedia Commons photographs.
        <a
          class="text-link"
          href="#atlas-credits"
          data-action="atlas-credits">View all atlas photo credits and species sources</a>.
      </p>
      <h3>Background film</h3>
      <p>
        “Corals And Fishes Underwater” by
        <a
          href="https://www.pexels.com/video/corals-and-fishes-underwater-5548082/"
          target="_blank"
          rel="noopener noreferrer">Taryn Elliott / Pexels</a>. Used under the
        <a
          href="https://www.pexels.com/license/"
          target="_blank"
          rel="noopener noreferrer">Pexels licence</a>.
        The film is illustrative and is not a recording of a specific destination in
        this journal.
      </p>
      <h3>Destination research</h3>
      <ul class="credits-list">
        ${destinations
          .map(
            (d) =>
              `<li>
                <a
                  href="${d.source}"
                  target="_blank"
                  rel="noopener noreferrer">${d.sourceName}</a>
              </li>`,
          )
          .join('')}
      </ul>
      <h3>Marine forecasts</h3>
      <p>
        <a
          href="https://open-meteo.com/en/docs/marine-weather-api"
          target="_blank"
          rel="noopener noreferrer">Open-Meteo Marine Weather API</a>,
        using its default model selection. Providers include MeteoFrance (generated
        using E.U. Copernicus Marine Service information), ECMWF, NOAA NCEP, and DWD.
        See the
        <a
          href="https://open-meteo.com/en/docs/marine-weather-api#license"
          target="_blank"
          rel="noopener noreferrer">provider acknowledgements and data licences</a>. Data is attributed under
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer">CC BY 4.0</a>.
      </p>
      <h3>Typography</h3>
      <p>
        Fraunces and DM Sans via Google Fonts, licensed under the SIL Open Font License.
        Font licence files are included with the project source.
      </p>`;
  }
  $('#info-dialog').innerHTML = `<div class="dialog-header">
      <div><h2 id="info-title">${title}</h2></div>
      ${closeButton()}
    </div>
    <div class="dialog-body">${content}</div>`;
  openDialog('#info-dialog');
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'interest') {
    state.interest = id;
    renderFilters();
    renderDestinations();
    $(`[data-action="interest"][data-id="${id}"]`).focus({ preventScroll: true });
    if (id === 'coral') photoJourney.play('reef');
  }
  if (action === 'reset') resetFilters();
  if (action === 'species-return' || action === 'species-reveal') {
    event.preventDefault();
    goToAtlas(id);
  }
  if (action === 'destination-life') goToAtlas(id, 'destination');
  if (action === 'atlas-credits') {
    event.preventDefault();
    lastDialogFocus = null;
    $$('dialog[open]').forEach((dialog) => dialog.close());
    $('#marine-life .atlas-research').open = true;
    requestAnimationFrame(() => {
      $('#atlas-credits').scrollIntoView({
        behavior: motionPreference.matches ? 'instant' : 'smooth',
      });
      $('#atlas-credit-heading').focus({ preventScroll: true });
    });
  }
  if (action === 'species-clear') {
    state.species = null;
    clearSpeciesURL();
    renderDestinations();
    document
      .querySelector('[data-action="interest"][aria-pressed="true"]')
      .focus({ preventScroll: true });
  }
  if (action === 'save') toggleSave(id);
  if (action === 'profile') openProfile(id);
  if (action === 'profile-compare') changeCompare(id, !state.compare.includes(id));
  if (action === 'profile-tab') {
    state.profileTab = id;
    renderProfileTab();
  }
  if (action === 'close') button.closest('dialog').close();
  if (action === 'wishlist-open') {
    renderWishlist();
    openDialog('#wishlist-dialog');
  }
  if (action === 'browse') {
    button.closest('dialog').close();
    $('#explore').scrollIntoView({ behavior: 'smooth' });
  }
  if (action === 'wishlist-export') exportJournal();
  if (action === 'compare-open') openComparison();
  if (action === 'compare-remove') changeCompare(id, false);
  if (action === 'compare-clear') {
    [...state.compare].forEach((id) => changeCompare(id, false));
  }
  if (action === 'forecast-refresh')
    renderForecast(button.dataset.target, byId(id), true);
  if (action === 'forecast-day') selectForecastDay(button);
  if (action === 'about-open') showInfo('about');
  if (action === 'credits-open') showInfo('credits');
  if (action === 'film-toggle') toggleFilmPlayback();
});
$('#search').addEventListener('input', (event) => {
  state.query = event.target.value;
  renderDestinations();
});
$('#region').addEventListener('change', (event) => {
  state.region = event.target.value;
  renderDestinations();
});
$('#sort').addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderDestinations();
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-compare]'))
    changeCompare(event.target.dataset.compare, event.target.checked);
});

document.addEventListener('input', (event) => {
  const textarea = event.target.closest('[data-note]');
  if (!textarea || !journal[textarea.dataset.note]) return;
  journal[textarea.dataset.note].note = textarea.value.slice(0, 3000);
  const saved = persist();
  const status = textarea.parentElement.querySelector('.note-status');
  if (status) {
    const message = saved ? 'Saved in this browser' : 'Stored for this visit only';
    status.textContent = `${message} · ${textarea.value.length}/3000`;
  }
});

document.addEventListener('keydown', (event) => {
  if (!event.target.matches('.profile-tab')) return;
  const tabs = $$('.profile-tab'),
    index = tabs.indexOf(event.target);
  let next;
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next !== undefined) {
    event.preventDefault();
    state.profileTab = tabs[next].dataset.id;
    renderProfileTab();
    tabs[next].focus();
  }
});
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    journal = readJournal();
    updateSavedButtons();
    if ($('#wishlist-dialog').open) renderWishlist();
    if ($('#profile-dialog').open && state.profileTab === 'notes') renderProfileTab();
  }
});
$('#ocean-destination').innerHTML = destinations
  .map(
    (d) =>
      `<option value="${d.id}">
        ${esc(d.name)}${d.name === d.country ? '' : ', ' + esc(d.country)}
      </option>`,
  )
  .join('');
$('#ocean-destination').addEventListener('change', (event) =>
  renderForecast('main-forecast', byId(event.target.value)),
);
renderFilters();
renderDestinations();
renderCompareTray();
renderForecast('main-forecast', destinations[0]);

const film = $('#ocean-film');
const filmToggle = $('#film-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let filmUserIntent = null;
let filmInView = true;
let filmFailed = false;

function updateFilmControl() {
  const playing = !film.paused && !film.ended;
  filmToggle.classList.toggle('is-playing', playing);
  filmToggle.setAttribute('aria-pressed', String(playing));
  filmToggle.setAttribute(
    'aria-label',
    playing ? 'Pause background film' : 'Play background film',
  );
  $('.film-toggle-label', filmToggle).textContent = playing
    ? 'Pause film'
    : 'Play film';
}
async function syncFilmPlayback() {
  const wantsPlayback =
    filmUserIntent === true || (filmUserIntent !== false && !motionPreference.matches);
  if (!wantsPlayback || !filmInView || document.hidden || filmFailed) {
    film.pause();
    updateFilmControl();
    return false;
  }
  if (!film.hasAttribute('src')) {
    film.muted = true;
    film.src = film.dataset.src;
  }
  try {
    await film.play();
    return true;
  } catch {
    updateFilmControl();
    return false;
  }
}
async function toggleFilmPlayback() {
  if (!film.paused) {
    filmUserIntent = false;
    film.pause();
  } else {
    filmUserIntent = true;
    if (filmFailed) {
      filmFailed = false;
      film.load();
    }
    if (!(await syncFilmPlayback()))
      toast('The film is unavailable right now. The still image remains visible.');
  }
  updateFilmControl();
}
film.addEventListener('loadeddata', () => film.classList.add('is-loaded'));
film.addEventListener('playing', updateFilmControl);
film.addEventListener('pause', updateFilmControl);
film.addEventListener('error', () => {
  filmFailed = true;
  film.classList.remove('is-loaded');
  updateFilmControl();
});

document.addEventListener('visibilitychange', syncFilmPlayback);
motionPreference.addEventListener('change', () => {
  filmUserIntent = null;
  syncFilmPlayback();
});
if ('IntersectionObserver' in window) {
  const filmObserver = new IntersectionObserver(
    (entries) => {
      filmInView = entries[0].isIntersecting;
      syncFilmPlayback();
    },
    { threshold: 0.05 },
  );
  filmObserver.observe($('.hero'));
  if (!motionPreference.matches) {
    const revealObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            revealObserver.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    $$('.reveal').forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight)
        element.classList.add('reveal-pending');
      revealObserver.observe(element);
    });
  }
} else syncFilmPlayback();

initDiverCursor();
const oceanAudio = initOceanAudio({ announce: toast });
const pixelAquarium = initPixelAquarium({
  root: $('#pixel-reef'),
  announce: toast,
});

const marineAtlas = initMarineAtlas({
  root: $('#marine-life'),
  onSelectSpecies: chooseSpecies,
  favourites: pixelAquarium,
});

initPhotoMatches($('.photo-matches'), pixelAquarium);

for (const link of $$('#pixel-reef a[href="#marine-life"]')) {
  link.addEventListener('click', () => {
    marineAtlas.setChapter('all');
    $('#atlas-title').focus({ preventScroll: true });
  });
}

$('#pixel-roster').addEventListener('click', (event) => {
  const button = event.target.closest('[data-find-fish]');
  if (!button) return;

  const id = button.dataset.findFish;
  marineAtlas.reveal(id);
  history.pushState(null, '', `#fish-${id}`);
});

const photoJourney = initPhotographyJourney({
  onSceneChange(mode) {
    marineAtlas.setChapter(mode);
  },
  onMeetLife(mode) {
    marineAtlas.setChapter(mode, { scroll: true });
  },
  onDiscover(mode) {
    const interest =
      mode === 'reef' ? 'coral' : mode === 'wrecks' ? 'wrecks' : 'wildlife';
    Object.assign(state, {
      interest,
      query: mode === 'blue' ? 'manta' : '',
      region: 'all',
      sort: 'journal',
      species: null,
    });
    clearSpeciesURL();
    $('#search').value = state.query;
    $('#region').value = 'all';
    $('#sort').value = 'journal';
    renderFilters();
    renderDestinations();
    $('#explore').scrollIntoView({
      behavior: motionPreference.matches ? 'instant' : 'smooth',
    });
    $(`[data-action="interest"][data-id="${interest}"]`).focus({ preventScroll: true });
    if (mode !== 'wrecks') photoJourney.play(mode);
  },
});

window.addEventListener('popstate', () => {
  state.species =
    species.find((s) => s.id === new URLSearchParams(location.search).get('species'))
      ?.id || null;
  renderDestinations();
});

function revealLinkedLife() {
  const id = location.hash.startsWith('#fish-') ? location.hash.slice(6) : null;
  if (id && species.some((s) => s.id === id)) marineAtlas.reveal(id);
  if (location.hash === '#atlas-credits') $('#marine-life .atlas-research').open = true;
}
window.addEventListener('hashchange', revealLinkedLife);
revealLinkedLife();
