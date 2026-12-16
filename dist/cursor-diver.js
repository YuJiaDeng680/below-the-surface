export function initDiverCursor() {
  if (!('showPopover' in HTMLElement.prototype)) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div');
  layer.className = 'dive-cursor';
  layer.id = 'dive-cursor';
  layer.setAttribute('popover', 'manual');
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.innerHTML = `
    <span class="dive-cursor__point"></span>
    <span class="dive-cursor__diver">
      <span class="dive-cursor__facing">
        <svg
          class="dive-cursor__art"
          viewBox="0 0 120 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true">
          <g class="dive-cursor__leg dive-cursor__leg--far">
            <path
              d="M53 34 35 27 22 30"
              stroke="#829daa"
              stroke-width="7"/>
            <path
              d="m24 27-15-3-6 6 19 4Z"
              fill="#719ba9"
              stroke="#162c3c"
              stroke-width="1.6"/>
          </g>
          <path
            d="m72 33 14 8 14-3"
            stroke="#8da7b4"
            stroke-width="6"/>
          <g class="dive-cursor__leg dive-cursor__leg--near">
            <path
              d="M53 35 35 42 21 38"
              stroke="#d1e2e8"
              stroke-width="7"/>
            <path
              d="m23 35-16-1-5 7 20 1Z"
              fill="#a9dce7"
              stroke="#162c3c"
              stroke-width="1.6"/>
            <path
              d="m8 38 10 1"
              stroke="#5d899e"
              stroke-width="1.5"/>
          </g>
          <path
            d="M48 27q13-7 27-3l10 8-9 10-27-3Z"
            fill="#d6e4e9"
            stroke="#173448"
            stroke-width="2"/>
          <path
            d="m56 24-2 15m17-16-1 17"
            stroke="#527184"
            stroke-width="3"/>
          <path
            d="m49 35 27 3"
            stroke="#9bb9c7"
            stroke-width="2"/>
          <rect
            x="51"
            y="14"
            width="29"
            height="12"
            rx="6"
            fill="#c9b78c"
            stroke="#173448"
            stroke-width="2"
            transform="rotate(6 51 14)"/>
          <path
            d="m60 16-1 10m13-8-1 10"
            stroke="#677b82"
            stroke-width="2"/>
          <path
            d="m78 22 5 1"
            stroke="#b9d1dc"
            stroke-width="3"/>
          <circle
            cx="89"
            cy="26"
            r="10"
            fill="#c6d9e2"
            stroke="#173448"
            stroke-width="2"/>
          <path
            d="M83 18q9-5 15 4"
            stroke="#537286"
            stroke-width="3"/>
          <path
            d="m91 21 11 1-1 7-11-1Z"
            fill="#7ed4eb"
            stroke="#173448"
            stroke-width="1.8"/>
          <path
            d="m94 23 4 1"
            stroke="#e2faff"
            stroke-width="1.3"/>
          <path
            d="M101 30c13 13-24 14-24-6"
            stroke="#21465d"
            stroke-width="2.5"/>
          <path
            d="M71 34 85 39 99 33"
            stroke="#d9e7eb"
            stroke-width="6"/>
          <path
            d="m98 33 6-2"
            stroke="#a6cddc"
            stroke-width="4"/>
          <g
            class="dive-cursor__bubbles"
            stroke="#b3e5f2"
            stroke-width="1.2">
            <circle
              cx="107"
              cy="27"
              r="1.8"/>
            <circle
              cx="110"
              cy="19"
              r="1.3"/>
            <circle
              cx="107"
              cy="12"
              r=".8"/>
          </g>
        </svg>
      </span>
    </span>`;
  document.body.append(layer);

  const point = layer.querySelector('.dive-cursor__point');
  const diver = layer.querySelector('.dive-cursor__diver');
  const facing = layer.querySelector('.dive-cursor__facing');
  const target = { x: 0, y: 0 };
  const swimmer = { x: 0, y: 0, angle: 0 };
  const trailingDistance = 36;
  let active = false;
  let frame = 0;
  let previousTime = 0;
  let currentDialog = null;

  function enabled() {
    return finePointer.matches && !reducedMotion.matches && !document.hidden;
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    active = false;
    document.documentElement.classList.remove('has-dive-cursor');
    layer.classList.remove('is-pressing', 'is-swimming');
    if (layer.matches(':popover-open')) layer.hidePopover();
  }

  function draw() {
    diver.style.transform = `translate3d(${swimmer.x}px, ${swimmer.y}px, 0) rotate(${swimmer.angle}rad)`;
    facing.style.transform = `scaleY(${Math.cos(swimmer.angle) < 0 ? -1 : 1})`;
  }

  function swim(time) {
    frame = 0;
    if (!active || !enabled()) {
      hide();
      return;
    }
    const elapsed = previousTime ? Math.min(time - previousTime, 40) : 16;
    previousTime = time;
    const dx = target.x - swimmer.x;
    const dy = target.y - swimmer.y;
    const distance = Math.hypot(dx, dy);
    const travel = Math.max(0, distance - trailingDistance);
    const ease = 1 - Math.exp(-elapsed / 145);
    if (distance > 0) {
      swimmer.x += (dx / distance) * travel * ease;
      swimmer.y += (dy / distance) * travel * ease;
    }
    const desiredAngle = Math.atan2(dy, dx);
    const turn = Math.atan2(
      Math.sin(desiredAngle - swimmer.angle),
      Math.cos(desiredAngle - swimmer.angle),
    );
    swimmer.angle += turn * (1 - Math.exp(-elapsed / 105));
    layer.classList.toggle('is-swimming', travel > 7);
    draw();
    if (travel > 0.15 || Math.abs(turn) > 0.003) frame = requestAnimationFrame(swim);
    else previousTime = 0;
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !enabled()) {
        hide();
        return;
      }
      target.x = event.clientX;
      target.y = event.clientY;
      if (!active) {
        swimmer.x = target.x < 75 ? target.x + 52 : target.x - 52;
        swimmer.y = target.y + (target.y < window.innerHeight - 50 ? 15 : -15);
        swimmer.angle = Math.atan2(target.y - swimmer.y, target.x - swimmer.x);
        draw();
      }

      const dialog = document.querySelector('dialog[open]');
      if (!layer.matches(':popover-open') || dialog !== currentDialog) {
        if (layer.matches(':popover-open')) layer.hidePopover();
        layer.showPopover();
        currentDialog = dialog;
      }
      point.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      layer.classList.toggle(
        'is-link',
        Boolean(
          event.target.closest(
            'a, button, select, input, textarea, label, summary, [role="tab"]',
          ),
        ),
      );
      document.documentElement.classList.add('has-dive-cursor');
      active = true;
      if (!frame) frame = requestAnimationFrame(swim);
    },
    { passive: true },
  );

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'mouse') hide();
      else if (active) layer.classList.add('is-pressing');
    },
    { passive: true },
  );
  document.addEventListener('pointerup', () => layer.classList.remove('is-pressing'), {
    passive: true,
  });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('pointercancel', hide);
  document.addEventListener('keydown', (event) => {
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) hide();
  });
  document.addEventListener('visibilitychange', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('resize', hide);
  finePointer.addEventListener('change', hide);
  reducedMotion.addEventListener('change', hide);
  window.addEventListener('pagehide', hide);
}
