export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );

const iconPaths = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  coral:
    '<path d="M12 21V8m0 8-5-5V6m5 7 5-5V3M7 11H3V7m14 1h4V5M12 8 9 5V2m3 16 7-3v-4"/>',
  ship: '<path d="m3 14 9-4 9 4-3 6H6zM8 12V6h8v6M12 6V3M2 22q2-2 4 0t4 0 4 0 4 0 4 0"/>',
  fish: '<path d="M18 12q-6-11-15 0 9 11 15 0Zm0 0 4-5v10zM8 10h.1M10 6l3-3 3 5"/>',
  camera:
    '<rect x="2" y="6" width="20" height="15" rx="2"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  wave: '<path d="M2 8q3-4 6 0t6 0 6 0M2 14q3-4 6 0t6 0 6 0M2 20q3-4 6 0t6 0 6 0"/>',
  temp: '<path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z"/><path d="M12 7v10"/><circle cx="12" cy="18" r="1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  refresh:
    '<path d="M20 7v5h-5M4 17v-5h5M19 11a7 7 0 0 0-12-6L4 8m16 8-3 3a7 7 0 0 1-12-6"/>',
};

export const icon = (name) =>
  `<svg
    viewBox="0 0 24 24"
    aria-hidden="true">
    ${iconPaths[name] || iconPaths.compass}
  </svg>`;
