// Generates the Strata Silica product mark: an isometric cut through the
// layer strata. Columns = artifacts, bands = layer blobs, the wide teal band
// is a blob shared (stored once) across artifacts, a ghost row behind is the
// previous version, and the blue slab is the storage foundation.
import { writeFileSync, mkdirSync } from 'node:fs';

const out = process.argv[2];
mkdirSync(`${out}/SVG`, { recursive: true });

const C = Math.cos(Math.PI / 6);
const S = 0.5;
function iso([x, y, z]) { return [(x - z) * C, (x + z) * S - y]; }

// boxes: [x0,x1], [y0,y1], [z0,z1], tone
const W = 1.0; const G = 0.08; // column width / gap
const cx = (i) => i * (W + G);
const R = cx(2) + W;
const front = [1.05, 2.45];
const back = [0, 0.85];
const boxes = [];
const add = (x0, x1, y0, y1, z, tone) => boxes.push({ min: [x0, y0, z[0]], max: [x1, y1, z[1]], tone });

// storage foundation
add(-0.2, R + 0.2, -0.5, -0.12, [-0.2, front[1] + 0.2], 'base');
// previous version behind (time axis), then the latest in front
for (const [z, ghost] of [[back, true], [front, false]]) {
  const g = ghost ? 'g' : '';
  add(0, R, 0, 0.5, z, `deep${g}`);              // blob shared by all three artifacts: one band, stored once
  add(0, cx(1) + W, 0.58, 0.9, z, `mid${g}`);    // blob shared by two
  add(cx(2), R, 0.58, 1.08, z, `own${g}`);       // own layers
  add(0, W, 0.98, ghost ? 1.3 : 1.42, z, `own${g}`);
  add(cx(1), cx(1) + W, 0.98, 1.2, z, `own${g}`);
  if (!ghost) add(cx(1), cx(1) + W, 1.28, 1.78, z, 'hi'); // the release on top
}

const PALETTES = {
  color: {
    deep: ['#5eead4', '#2dd4bf', '#14b8a6'], mid: ['#22d3ee', '#0891b2', '#0e7490'], own: ['#64748b', '#475569', '#334155'],
    hi: ['#a5b4fc', '#818cf8', '#6366f1'], base: ['#3b82f6', '#1d4ed8', '#1e3a8a'],
    deepg: ['#1f5f5a', '#18504c', '#134440'], midg: ['#1b4a57', '#163d48', '#12333d'], owng: ['#2a3546', '#232d3c', '#1d2533'],
    edge: '#0b1220', tile: '#0b1220', tileEdge: '#1e293b',
  },
};
PALETTES.gray = Object.fromEntries(Object.entries(PALETTES.color).map(([k, v]) => [k, Array.isArray(v) ? v.map(gray) : gray(v)]));
function gray(hex) {
  const n = parseInt(hex.slice(1), 16); const r = n >> 16; const g = (n >> 8) & 255; const b = n & 255;
  const l = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b).toString(16).padStart(2, '0');
  return `#${l}${l}${l}`;
}

function faces(b) {
  const [x0, y0, z0] = b.min; const [x1, y1, z1] = b.max;
  return [
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], // top
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], // +x
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], // +z (front)
  ];
}

// painter: back-to-front by depth (x+z), then bottom-up
const order = [...boxes].sort((a, b) => a.min[2] - b.min[2] || a.min[0] - b.min[0] || a.min[1] - b.min[1]);

// fit into the tile
const pts = boxes.flatMap((b) => faces(b).flat().map(iso));
const minX = Math.min(...pts.map((p) => p[0])); const maxX = Math.max(...pts.map((p) => p[0]));
const minY = Math.min(...pts.map((p) => p[1])); const maxY = Math.max(...pts.map((p) => p[1]));

function render({ pal, tile, edge, size = 96, pad }) {
  const inner = size - pad * 2;
  const k = inner / Math.max(maxX - minX, maxY - minY);
  const ox = pad + (inner - (maxX - minX) * k) / 2 - minX * k;
  const oy = pad + (inner - (maxY - minY) * k) / 2 - minY * k;
  const f = (p) => { const [x, y] = iso(p); return `${(ox + x * k).toFixed(2)},${(oy + y * k).toFixed(2)}`; };
  const sw = edge ? 1.1 : 0;
  const polys = order.map((b) => faces(b).map((face, i) => `<polygon points="${face.map(f).join(' ')}" fill="${pal[b.tone][i]}"${edge ? ` stroke="${pal.edge}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`).join('')).join('\n  ');
  const bg = tile ? `<rect x="4" y="4" width="${size - 8}" height="${size - 8}" rx="22" fill="${tile.fill}"${tile.stroke ? ` stroke="${tile.stroke}" stroke-width="2"` : ''}/>\n  ` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-labelledby="title desc">
  <title id="title">Strata Silica Icon</title>
  <desc id="desc">An isometric cut through image layer strata: artifact columns share a stored-once blob band, an older version stands behind, all on a storage foundation slab.</desc>
  ${bg}${polys}
</svg>
`;
}

const color = PALETTES.color;
const lightTile = { fill: '#f8fafc', stroke: '#e2e8f0' };
writeFileSync(`${out}/SVG/icon.svg`, render({ pal: color, tile: { fill: color.tile, stroke: color.tileEdge }, edge: true, pad: 13 }));
writeFileSync(`${out}/SVG/icon-no-edge.svg`, render({ pal: color, tile: null, edge: false, pad: 6 }));
writeFileSync(`${out}/SVG/icon-invert.svg`, render({ pal: { ...color, edge: '#f8fafc' }, tile: lightTile, edge: true, pad: 13 }));
writeFileSync(`${out}/SVG/icon-gray.svg`, render({ pal: PALETTES.gray, tile: { fill: '#111111', stroke: '#2a2a2a' }, edge: true, pad: 13 }));
console.log('ok');
