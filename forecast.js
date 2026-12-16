import { esc, icon } from './ui.js';

const forecastCache = new Map();
const forecastRequests = new Map();

export function marineURL(d) {
  const url = new URL('https://marine-api.open-meteo.com/v1/marine');
  url.search = new URLSearchParams({
    latitude: d.lat,
    longitude: d.lon,
    current: 'wave_height,wave_period,sea_surface_temperature',
    daily: 'wave_height_max',
    forecast_days: '5',
    timezone: 'auto',
    cell_selection: 'sea',
  });
  return url;
}

const formatValue = (value, digits = 1) =>
  typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) : '—';
const dayLabel = (date, options = { weekday: 'short' }) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );

export async function renderForecast(targetId, d, refresh = false) {
  const target = document.getElementById(targetId);
  if (!target) return;
  forecastRequests.get(targetId)?.abort();
  const controller = new AbortController();
  forecastRequests.set(targetId, controller);
  target.innerHTML = `
    <div class="forecast-loading">
      <span class="loader" aria-hidden="true"></span>
      <span>Listening to the ocean…</span>
    </div>`;
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    let entry = forecastCache.get(d.id);
    if (refresh || !entry || Date.now() - entry.fetched > 20 * 60 * 1000) {
      const response = await fetch(marineURL(d), { signal: controller.signal });
      if (!response.ok) throw new Error('Forecast request failed');
      const data = await response.json();
      if (
        data.error ||
        typeof data.current?.time !== 'string' ||
        !Array.isArray(data.daily?.time) ||
        data.daily.time.length < 5 ||
        !Array.isArray(data.daily.wave_height_max) ||
        data.daily.wave_height_max.length < 5
      ) {
        throw new Error('Forecast data incomplete');
      }
      entry = { data, fetched: Date.now() };
      forecastCache.set(d.id, entry);
    }
    if (forecastRequests.get(targetId) !== controller || !target.isConnected) return;
    const data = entry.data,
      c = data.current;
    const units = data.current_units || {};
    target.innerHTML = `<div class="forecast-head">
        <div><h3>${esc(d.name)}</h3></div>
        <button
          class="icon-button"
          data-action="forecast-refresh"
          data-target="${targetId}"
          data-id="${d.id}"
          aria-label="Refresh ${esc(d.name)} ocean forecast">
          ${icon('refresh')}
        </button>
      </div>
      <p class="forecast-status">
        ${esc(c.time.replace('T', ' · '))}
        ${esc(data.timezone_abbreviation || data.timezone)}<br>Regional model forecast
        · ${formatValue(data.latitude, 2)}°, ${formatValue(data.longitude, 2)}°
      </p>
      <div class="forecast-metrics">
        <div class="forecast-metric">
          ${icon('temp')}
          <span class="forecast-value">
            ${formatValue(c.sea_surface_temperature)}
            <small>${esc(units.sea_surface_temperature || '°C')}</small>
          </span>
          <span class="metric-label">Surface temperature</span>
        </div>
        <div class="forecast-metric">
          ${icon('wave')}
          <span class="forecast-value">
            ${formatValue(c.wave_height)}<small>${esc(units.wave_height || 'm')}</small>
          </span>
          <span class="metric-label">Wave height</span>
        </div>
        <div class="forecast-metric">
          ${icon('clock')}
          <span class="forecast-value">
            ${formatValue(c.wave_period)}<small>${esc(units.wave_period || 's')}</small>
          </span>
          <span class="metric-label">Wave period</span>
        </div>
      </div>
      <p class="forecast-daily-label">Five-day forecast · Maximum wave height</p>
      <div
        class="forecast-days"
        role="group"
        aria-label="Daily maximum wave forecast">
        ${data.daily.time
          .slice(0, 5)
          .map(
            (date, i) =>
              `<button
                class="forecast-day"
                data-action="forecast-day"
                data-date="${date}"
                data-value="${formatValue(data.daily.wave_height_max[i])}"
                aria-pressed="${i === 0}"
                aria-label="${dayLabel(date, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}: maximum wave height ${formatValue(
                  data.daily.wave_height_max[i],
                )} metres">
                <b>${i === 0 ? 'Today' : dayLabel(date)}</b>
                ${icon('wave')}
                <span>${formatValue(data.daily.wave_height_max[i])} m</span>
              </button>`,
          )
          .join('')}
      </div>
      <p class="forecast-day-note">
        ${dayLabel(data.daily.time[0], { month: 'short', day: 'numeric' })}: daily
        maximum ${formatValue(data.daily.wave_height_max[0])} m · not a dive safety
        rating.
      </p>
      <p class="forecast-attribution">
        Forecast:
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer">Open-Meteo</a>
        ·
        <a
          href="https://open-meteo.com/en/docs/marine-weather-api#license"
          target="_blank"
          rel="noopener noreferrer">Model providers & licences</a>
        · Regional surface data; not an on-site report.
      </p>`;
  } catch (error) {
    if (forecastRequests.get(targetId) !== controller || !target.isConnected) return;
    target.innerHTML = `<div class="forecast-error">
      ${icon('wave')}
      <h3>The ocean is out of reach.</h3>
      <p>
        We couldn’t load this forecast right now.<br>Check your connection or try
        again in a moment.
      </p>
      <button
        class="button button-dark"
        data-action="forecast-refresh"
        data-target="${targetId}"
        data-id="${d.id}">
        Try again
      </button>
      <p class="source-note">
        <a
          href="${marineURL(d)}"
          target="_blank"
          rel="noopener noreferrer">View the Open-Meteo data source</a>
      </p>
    </div>`;
  } finally {
    clearTimeout(timeout);
    if (forecastRequests.get(targetId) === controller) {
      forecastRequests.delete(targetId);
    }
  }
}

export function selectForecastDay(button) {
  const panel = button.closest('.forecast-panel');
  for (const day of panel.querySelectorAll('.forecast-day')) {
    day.setAttribute('aria-pressed', String(day === button));
  }

  const date = dayLabel(button.dataset.date, { month: 'short', day: 'numeric' });
  panel.querySelector('.forecast-day-note').textContent =
    `${date}: daily maximum ${button.dataset.value} m · not a dive safety rating.`;
}
