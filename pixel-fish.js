export const pixelSpecies = [
  'giant-moray',
  'blackspotted-puffer',
  'titan-triggerfish',
  'clownfish',
  'copperband-butterflyfish',
  'emperor-angelfish',
  'bumphead-parrotfish',
  'mandarinfish',
  'queen-angelfish',
  'stoplight-parrotfish',
  'queen-triggerfish',
  'reef-manta',
  'bumphead-sunfish',
];

const palettes = {
  'blackspotted-puffer': ['#b4c9bf', '#7a9e9d', '#dcdfc4'],
  'titan-triggerfish': ['#b5ac68', '#6b795b', '#e4c876'],
  clownfish: ['#f79843', '#e26a38', '#ffd184'],
  'copperband-butterflyfish': ['#ece8c5', '#a8c6bb', '#d9aa59'],
  'emperor-angelfish': ['#5a9bbe', '#2d6291', '#f2d06c'],
  'bumphead-parrotfish': ['#74bbb0', '#3d878f', '#a5d3b2'],
  mandarinfish: ['#4eafbb', '#396ca9', '#f4984f'],
  'queen-angelfish': ['#549ad0', '#335e98', '#edce64'],
  'stoplight-parrotfish': ['#67b9a7', '#367e89', '#edb0a8'],
  'queen-triggerfish': ['#9294b7', '#626a9b', '#c6b8b7'],
};

const drawings = new Map();

function insidePolygon(x, y, points) {
  let inside = false;
  let [lastX, lastY] = points[points.length - 1];

  for (const [nextX, nextY] of points) {
    if ((nextY > y) !== (lastY > y)) {
      const fraction = (y - nextY) / (lastY - nextY);
      const crossing = nextX + (lastX - nextX) * fraction;
      if (x < crossing) inside = !inside;
    }
    lastX = nextX;
    lastY = nextY;
  }
  return inside;
}

function createCanvas() {
  const cells = Array.from({ length: 24 }, () => Array(36).fill(null));

  function put(x, y, colour) {
    if (x < 0 || x >= 36 || y < 0 || y >= 24) return;
    cells[y][x] = typeof colour === 'function' ? colour(x, y) : colour;
  }

  function rect(x, y, width, height, colour) {
    for (let row = y; row < y + height; row++) {
      for (let col = x; col < x + width; col++) {
        put(col, row, colour);
      }
    }
  }

  function polygon(points, colour) {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 36; x++) {
        if (insidePolygon(x + 0.5, y + 0.5, points)) put(x, y, colour);
      }
    }
  }

  function ellipse(cx, cy, rx, ry, colour) {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 36; x++) {
        const distance = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (distance <= 1) put(x, y, colour);
      }
    }
  }

  function eye(x, y) {
    rect(x, y, 2, 2, '#101c35');
    put(x + 1, y, '#fff2d5');
  }

  return { cells, put, rect, polygon, ellipse, eye };
}

function drawMoray({ polygon, rect, eye }) {
  const outline = [
    [1, 16], [4, 13], [9, 13], [13, 11], [18, 11],
    [22, 8], [29, 8], [33, 10], [34, 14], [29, 16],
    [22, 15], [18, 17], [12, 17], [8, 19], [3, 19],
  ];

  polygon(outline, (x, y) => {
    if ((x * 7 + y * 3) % 9 < 3) return '#524e48';
    return y > 14 ? '#8d8266' : '#b3a07a';
  });
  rect(28, 13, 6, 1, '#303b40');
  rect(30, 14, 3, 1, '#e5d3a5');
  eye(28, 10);
  rect(13, 10, 7, 1, '#c9af75');
}

function drawManta({ polygon, rect, put }) {
  const wings = [
    [17, 6], [12, 8], [3, 3], [0, 4], [5, 11], [12, 17],
    [16, 16], [17, 21], [18, 24], [19, 24], [19, 16],
    [23, 17], [30, 11], [35, 4], [33, 3], [24, 8], [20, 6],
  ];
  const belly = [[17, 8], [15, 12], [17, 16], [20, 16], [22, 12], [20, 8]];

  polygon(wings, (x, y) => {
    if (y < 9) return '#709cae';
    return y < 13 ? '#427387' : '#264b65';
  });
  polygon(belly, '#a3c7cd');
  rect(16, 5, 2, 4, '#92b8c4');
  rect(20, 5, 2, 4, '#92b8c4');
  put(16, 9, '#142c45');
  put(21, 9, '#142c45');
  rect(17, 13, 1, 2, '#426579');
  rect(20, 13, 1, 2, '#426579');
}

function drawSunfish({ polygon, ellipse, rect, eye }) {
  polygon([[15, 7], [18, 0], [21, 1], [22, 8]], '#8aaab3');
  polygon([[15, 16], [20, 23], [22, 22], [22, 15]], '#6d919e');
  ellipse(20, 12, 10, 8, (x, y) => {
    if (x > 24) return '#b9ced0';
    if (y > 14) return '#7194a2';
    return (x + y) % 7 === 0 ? '#9bb9bf' : '#a1bfc6';
  });
  rect(10, 9, 2, 7, '#557e91');
  rect(28, 9, 3, 2, '#bbcfcf');
  rect(29, 14, 2, 1, '#4d7187');
  eye(25, 9);
  polygon([[19, 12], [22, 13], [18, 16]], '#658d9e');
}

function bodyColour(id, x, y) {
  const [base, shade, accent] = palettes[id];
  const background = y > 14 ? shade : base;

  switch (id) {
    case 'clownfish':
      if ([12, 13, 20, 21, 27].includes(x)) return '#f8eacb';
      return y > 14 ? '#db663d' : base;
    case 'blackspotted-puffer':
      if ((x * 3 + y * 7) % 19 < 3) return '#293d43';
      if (y < 10) return '#a9bab1';
      return y > 14 ? '#e2e1c8' : base;
    case 'copperband-butterflyfish':
      return [12, 13, 20, 21, 27].includes(x) ? accent : base;
    case 'emperor-angelfish':
      return y % 3 === 0 ? '#f6d46d' : background;
    case 'mandarinfish':
      if ((x + 2 * y) % 7 < 2) return '#f7a455';
      return (x * 2 - y) % 9 < 3 ? '#66cfaa' : background;
    case 'queen-angelfish':
      if ((x + y) % 6 === 0) return '#82c1ce';
      return x < 12 ? accent : background;
    case 'stoplight-parrotfish':
      if ((x + y) % 5 === 0) return accent;
      return y > 15 ? shade : base;
    case 'titan-triggerfish':
      if (x > 23) return '#6e6651';
      return (x + y) % 5 === 0 ? '#ccc68b' : background;
    case 'queen-triggerfish':
      return (x - y) % 6 === 0 ? '#79bccc' : background;
    default:
      return background;
  }
}

function drawReefFish(id, { polygon, ellipse, rect, put, eye }) {
  const [, shade, accent] = palettes[id];
  const yellowTails = ['queen-angelfish', 'emperor-angelfish', 'copperband-butterflyfish'];
  const tailColour = yellowTails.includes(id) ? '#eac760' : shade;
  const radiusX = id === 'blackspotted-puffer' ? 10 : 11;
  const radiusY = id === 'clownfish' || id === 'mandarinfish' ? 5 : 7;

  polygon([[10, 11], [2, 6], [2, 18], [10, 14]], tailColour);
  polygon([[13, 7], [19, 2], [25, 7]], accent);
  polygon([[12, 17], [21, 22], [25, 17]], shade);
  ellipse(19, 12, radiusX, radiusY, (x, y) => bodyColour(id, x, y));

  if (id === 'copperband-butterflyfish') {
    rect(27, 12, 7, 2, '#d9aa59');
    rect(16, 7, 2, 2, '#213b48');
  }
  if (id === 'bumphead-parrotfish') {
    rect(23, 5, 5, 5, '#91c9b3');
    rect(29, 12, 2, 2, '#d5d9b7');
  }
  if (id === 'queen-angelfish') {
    rect(24, 5, 3, 2, '#83d4d5');
    put(25, 5, '#2d5f96');
  }
  if (id === 'stoplight-parrotfish') {
    rect(22, 10, 2, 3, '#f3d36e');
  }
  if (id === 'titan-triggerfish') {
    polygon([[23, 10], [27, 8], [28, 12], [24, 13]], '#3d4c48');
    rect(28, 13, 3, 1, '#e4d2a1');
  }
  if (id === 'queen-triggerfish') {
    rect(23, 10, 6, 1, '#7bced6');
    rect(26, 14, 4, 1, '#7bced6');
  }
  polygon([[17, 12], [22, 13], [19, 16]], shade);
  eye(id === 'clownfish' ? 26 : 27, 10);
}

export function pixelFishSVG(id) {
  if (!pixelSpecies.includes(id)) return '';
  if (drawings.has(id)) return drawings.get(id);

  const canvas = createCanvas();
  if (id === 'giant-moray') drawMoray(canvas);
  else if (id === 'reef-manta') drawManta(canvas);
  else if (id === 'bumphead-sunfish') drawSunfish(canvas);
  else drawReefFish(id, canvas);

  const pixels = [];
  canvas.cells.forEach((row, y) => {
    row.forEach((colour, x) => {
      if (!colour) return;
      pixels.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${colour}" />`);
    });
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24"
    shape-rendering="crispEdges" aria-hidden="true" focusable="false">
    ${pixels.join('')}
  </svg>`;
  drawings.set(id, svg);
  return svg;
}
