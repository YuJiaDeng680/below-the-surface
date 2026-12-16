import { destinations } from './destinations.js?v=1.0.0';
import { species } from './species.js?v=1.0.0';
import { esc } from './ui.js';

export function subjectsAt(place, favourites) {
  return species.filter((fish) =>
    favourites.has(fish.id) && fish.destinations.includes(place.id)
  );
}

export function rankPlaces(favourites) {
  return destinations
    .map((place) => ({ place, subjects: subjectsAt(place, favourites) }))
    .filter((match) => match.subjects.length > 0)
    .sort((a, b) => b.subjects.length - a.subjects.length);
}

function placeRow({ place, subjects }) {
  const names = subjects.map((fish) => fish.name).join(' · ');
  const count = subjects.length === 1 ? '1 match' : `${subjects.length} matches`;

  return `
    <li>
      <button type="button" data-action="profile" data-id="${place.id}">
        <img src="./assets/${place.image}" alt="" width="112" height="76" loading="lazy">
        <span class="match-location">
          <strong>${esc(place.name)}</strong>
          <span>${esc(place.name === place.country ? place.region : place.country)}</span>
        </span>
        <span class="match-subjects">${esc(names)}</span>
        <span class="match-count">${count}</span>
        <span class="match-arrow" aria-hidden="true">↗</span>
      </button>
    </li>`;
}

export function initPhotoMatches(root, favourites) {
  const list = root.querySelector('#matched-places');

  function update() {
    const matches = rankPlaces(favourites);
    list.innerHTML = matches.map(placeRow).join('');
    root.hidden = matches.length === 0;
  }

  favourites.subscribe(update);
  update();
}
