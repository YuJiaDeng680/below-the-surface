const AUDIO_KEY = 'below-the-surface-audio-v1';
const soundIcon = `<svg
  viewBox="0 0 24 24"
  aria-hidden="true">
  <path d="m4 10 5-4v12l-5-4H2v-4Z" />
  <path
    class="sound-wave"
    d="M13 9q3 3 0 6m3-9q6 6 0 12"/>
  <path
    class="sound-slash"
    d="m3 3 18 18"/>
</svg>`;

export function createOceanSoundscape(context) {
  const mix = context.createGain();
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -20;
  limiter.knee.value = 18;
  limiter.ratio.value = 5;
  limiter.attack.value = 0.008;
  limiter.release.value = 0.2;
  const master = context.createGain();
  master.gain.value = 0;
  mix.connect(limiter).connect(master).connect(context.destination);

  const buffer = context.createBuffer(
    1,
    Math.floor(context.sampleRate * 16),
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < samples.length; i++) {
    brown = (brown + (Math.random() * 2 - 1) * 0.025) / 1.025;
    samples[i] = brown * 3.5;
  }
  const seam = samples[samples.length - 1] - samples[0];
  for (let i = 0; i < samples.length; i++)
    samples[i] -= (seam * i) / (samples.length - 1);
  const water = context.createBufferSource();
  water.buffer = buffer;
  water.loop = true;
  const highpass = context.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 42;
  const lowpass = context.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 460;
  lowpass.Q.value = 0.45;
  const tide = context.createGain();
  tide.gain.value = 0.24;
  water.connect(highpass).connect(lowpass).connect(tide).connect(mix);

  const swell = context.createOscillator();
  swell.frequency.value = 0.075;
  const swellDepth = context.createGain();
  swellDepth.gain.value = 0.045;
  swell.connect(swellDepth).connect(tide.gain);

  const sources = [water, swell];
  for (const [frequency, level] of [
    [61.5, 0.016],
    [92.3, 0.009],
    [184.7, 0.003],
  ]) {
    const tone = context.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = frequency;
    const levelNode = context.createGain();
    levelNode.gain.value = level;
    tone.connect(levelNode).connect(mix);
    sources.push(tone);
  }
  sources.forEach((source) => source.start());
  return { master, effects: mix, level: 0.32 };
}

export function playBubble(context, output, when = context.currentTime) {
  const variation = 0.9 + Math.random() * 0.2;
  for (let i = 0; i < 2; i++) {
    const start = when + i * 0.045;
    const pitch = variation * (i ? 1.35 : 1);
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(420 * pitch, start);
    oscillator.frequency.exponentialRampToValueAtTime(720 * pitch, start + 0.012);
    oscillator.frequency.exponentialRampToValueAtTime(180 * pitch, start + 0.14);
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(i ? 0.065 : 0.135, start + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(start + 0.18);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }
}

export function initOceanAudio({ announce = () => {} } = {}) {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let enabled = true;
  try {
    enabled = localStorage.getItem(AUDIO_KEY) !== 'off';
  } catch {}
  let unlocked = false;
  let context;
  let graph;
  let starting;
  let suspendTimer;
  let lastBubble = -Infinity;
  let failed = false;
  let pageAway = false;

  function wantsSound() {
    return enabled && unlocked && !document.hidden && !pageAway;
  }
  function isPlaying() {
    return wantsSound() && context?.state === 'running';
  }
  function state() {
    if (!AudioEngine || failed) return 'unavailable';
    if (isPlaying()) return 'on';
    if (!enabled) return 'off';
    return 'ready';
  }
  function syncControls() {
    const status = state();
    const playing = status === 'on';
    document.querySelectorAll('[data-sound-toggle]').forEach((button) => {
      button.dataset.soundState = status;
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', playing ? 'Turn sound off' : 'Turn sound on');
      button.title = playing
        ? 'Mute deep-sea ambience and bubble sounds'
        : 'Enable deep-sea ambience and bubble sounds';
      button.querySelector('.sound-label').textContent = playing
        ? 'Sound on'
        : enabled
          ? 'Enable sound'
          : 'Sound off';
      button.disabled = !AudioEngine;
      button.hidden = !AudioEngine;
    });
  }
  function controlMarkup() {
    if (!AudioEngine) return '';
    return `<button
      class="sound-toggle sound-toggle--compact"
      type="button"
      data-sound-toggle
      aria-label="Turn sound on"
      aria-pressed="false">
      ${soundIcon}<span class="sound-label sr-only">Enable sound</span>
    </button>`;
  }
  function remember() {
    try {
      localStorage.setItem(AUDIO_KEY, enabled ? 'on' : 'off');
    } catch {}
  }
  function fadeIn() {
    const now = context.currentTime;
    graph.master.gain.cancelScheduledValues(now);
    graph.master.gain.setTargetAtTime(graph.level, now, 0.28);
  }
  function silence(immediate = false) {
    clearTimeout(suspendTimer);
    if (context && graph) {
      const now = context.currentTime;
      graph.master.gain.cancelScheduledValues(now);
      if (immediate) graph.master.gain.setValueAtTime(0, now);
      else graph.master.gain.setTargetAtTime(0, now, 0.055);
      const suspend = () => {
        if (!wantsSound()) context.suspend().catch(() => {});
      };
      if (immediate) suspend();
      else suspendTimer = setTimeout(suspend, 320);
    }
    syncControls();
  }
  function activate() {
    if (!AudioEngine || !wantsSound()) return Promise.resolve(false);
    clearTimeout(suspendTimer);
    try {
      if (!context || context.state === 'closed') {
        context = new AudioEngine();
        graph = createOceanSoundscape(context);
        context.addEventListener('statechange', syncControls);
      }
      if (context.state === 'running') {
        failed = false;
        fadeIn();
        syncControls();
        return Promise.resolve(true);
      }
      if (!starting) {
        starting = context
          .resume()
          .then(() => {
            failed = false;
            if (!wantsSound()) {
              silence(true);
              return false;
            }
            fadeIn();
            return context.state === 'running';
          })
          .catch(() => {
            failed = true;
            return false;
          })
          .finally(() => {
            starting = undefined;
            syncControls();
          });
      }
      return starting;
    } catch {
      failed = true;
      syncControls();
      return Promise.resolve(false);
    }
  }
  function unlock(event) {
    if (!event.isTrusted || !enabled || event.target.closest('[data-sound-toggle]'))
      return;
    unlocked = true;
    if (!isPlaying()) activate();
  }
  async function click(event) {
    if (!event.isTrusted) return;
    const soundButton = event.target.closest('[data-sound-toggle]');
    if (soundButton) {
      if (isPlaying() || starting) {
        enabled = false;
        remember();
        silence();
      } else {
        enabled = true;
        unlocked = true;
        remember();
        if (await activate()) playBubble(context, graph.effects);
        else announce('Sound could not start. Try the sound button again.');
      }
      return;
    }
    const button = event.target.closest(
      'button, [role="button"], [role="tab"], a.button',
    );
    if (
      !button ||
      button.disabled ||
      button.getAttribute('aria-disabled') === 'true' ||
      !enabled
    )
      return;
    unlocked = true;
    const clickedAt = performance.now();
    if (clickedAt - lastBubble < 100) return;
    lastBubble = clickedAt;
    if ((await activate()) && performance.now() - clickedAt < 400)
      playBubble(context, graph.effects);
  }

  const mainButton = document.querySelector('#sound-toggle');
  if (mainButton)
    mainButton.innerHTML = `${soundIcon}<span class="sound-label">Enable sound</span>`;
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('click', click, { capture: true });
  document.addEventListener(
    'keydown',
    (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) unlock(event);
    },
    { capture: true },
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence(true);
    else if (wantsSound()) activate();
  });
  window.addEventListener('pagehide', () => {
    pageAway = true;
    silence(true);
  });
  window.addEventListener('pageshow', () => {
    pageAway = false;
    if (wantsSound()) activate();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== AUDIO_KEY) return;
    enabled = event.newValue !== 'off';
    if (wantsSound()) activate();
    else silence();
    syncControls();
  });
  syncControls();
  return { controlMarkup, syncControls };
}
