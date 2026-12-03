// Generates dummy Tanjore-style SVG "paintings" for every product and deity.
// Run: node scripts/gen-images.js   (output: public/img/...)
// These are placeholders. Replace with real photos (same file names, or set `image` in data.js).

const fs = require('fs');
const path = require('path');

global.window = {};
require(path.join(__dirname, '..', 'public', 'js', 'data.js'));
const { products, deities } = window.TG;

const OUT = path.join(__dirname, '..', 'public', 'img');
fs.mkdirSync(path.join(OUT, 'products'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'deities'), { recursive: true });

const GOLD = 'url(#gold)';
const GEMS = ['#C8102E', '#1E7B3A', '#C8102E', '#2456A6'];
const SKIN = { blue: '#3E6FB8', warm: '#E8B07C', grey: '#9AA4AE' };

// Per-deity look: skin tone, extra attribute, number of figures
const LOOK = {
  krishna: { skin: 'blue', attr: 'feather', robe: '#E6A020' },
  ganesha: { skin: 'grey', attr: 'trunk', robe: '#C8102E' },
  lakshmi: { skin: 'warm', attr: 'lotus', robe: '#C8102E' },
  balaji: { skin: 'blue', attr: 'namam', robe: '#E6A020' },
  murugan: { skin: 'warm', attr: 'vel', robe: '#E6A020' },
  'shiva-parvati': { skin: 'blue', attr: 'crescent', robe: '#C8102E', pair: true },
  'ram-darbar': { skin: 'blue', attr: 'bow', robe: '#E6A020', trio: true },
  devi: { skin: 'warm', attr: 'pot', robe: '#1E7B3A' },
};
const PAIR_SLUGS = ['radha-krishna-rasleela', 'murugan-valli-deivanai'];

const gems = (cx, cy, r, n, size = 4) => Array.from({ length: n }, (_, i) => {
  const a = (Math.PI * 2 * i) / n;
  return `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${size}" fill="${GEMS[i % GEMS.length]}" stroke="#F6E08A" stroke-width="1"/>`;
}).join('');

function figure(cx, top, scale, look, isMain = true) {
  const s = scale;
  const skin = SKIN[look.skin];
  const g = [];
  // halo
  if (isMain) g.push(`<circle cx="${cx}" cy="${top + 38 * s}" r="${44 * s}" fill="${GOLD}" opacity=".95"/>`, gems(cx, top + 38 * s, 40 * s, 14, 2.6 * s));
  // crown
  g.push(`<path d="M${cx - 20 * s},${top + 26 * s} L${cx - 16 * s},${top} L${cx - 7 * s},${top + 12 * s} L${cx},${top - 10 * s} L${cx + 7 * s},${top + 12 * s} L${cx + 16 * s},${top} L${cx + 20 * s},${top + 26 * s} Z" fill="${GOLD}" stroke="#8A5A12" stroke-width="${1.2 * s}"/>`);
  g.push(`<circle cx="${cx}" cy="${top + 12 * s}" r="${3.4 * s}" fill="#C8102E"/>`);
  // head
  if (look.attr === 'trunk') {
    g.push(`<ellipse cx="${cx - 22 * s}" cy="${top + 44 * s}" rx="${12 * s}" ry="${16 * s}" fill="${skin}"/><ellipse cx="${cx + 22 * s}" cy="${top + 44 * s}" rx="${12 * s}" ry="${16 * s}" fill="${skin}"/>`);
    g.push(`<circle cx="${cx}" cy="${top + 42 * s}" r="${17 * s}" fill="${skin}"/>`);

  } else {
    g.push(`<circle cx="${cx}" cy="${top + 42 * s}" r="${15 * s}" fill="${skin}"/>`);
    g.push(`<circle cx="${cx - 5 * s}" cy="${top + 40 * s}" r="${1.6 * s}" fill="#1a1a1a"/><circle cx="${cx + 5 * s}" cy="${top + 40 * s}" r="${1.6 * s}" fill="#1a1a1a"/>`);
    g.push(`<path d="M${cx - 4 * s},${top + 49 * s} Q${cx},${top + 52 * s} ${cx + 4 * s},${top + 49 * s}" stroke="#7a2a1a" stroke-width="${1.4 * s}" fill="none"/>`);
  }
  if (look.attr === 'namam') g.push(`<path d="M${cx - 4 * s},${top + 30 * s} L${cx},${top + 40 * s} L${cx + 4 * s},${top + 30 * s}" stroke="#fff" stroke-width="${2 * s}" fill="none"/><line x1="${cx}" y1="${top + 30 * s}" x2="${cx}" y2="${top + 38 * s}" stroke="#C8102E" stroke-width="${1.6 * s}"/>`);
  if (look.attr === 'feather') g.push(`<ellipse cx="${cx + 14 * s}" cy="${top - 4 * s}" rx="${5 * s}" ry="${12 * s}" fill="#1E7B3A" transform="rotate(25 ${cx + 14 * s} ${top - 4 * s})"/><circle cx="${cx + 15 * s}" cy="${top - 6 * s}" r="${3 * s}" fill="#2456A6"/>`);
  if (look.attr === 'crescent') g.push(`<path d="M${cx + 8 * s},${top - 2 * s} a${7 * s},${7 * s} 0 1,0 ${8 * s},${10 * s} a${5 * s},${5 * s} 0 1,1 -${8 * s},-${10 * s}" fill="#F6F0DA"/>`);
  // body / robe
  g.push(`<path d="M${cx - 26 * s},${top + 62 * s} Q${cx},${top + 54 * s} ${cx + 26 * s},${top + 62 * s} L${cx + 36 * s},${top + 140 * s} L${cx - 36 * s},${top + 140 * s} Z" fill="${look.robe}"/>`);
  g.push(`<path d="M${cx - 22 * s},${top + 62 * s} L${cx - 14 * s},${top + 100 * s} L${cx + 14 * s},${top + 100 * s} L${cx + 22 * s},${top + 62 * s} Q${cx},${top + 56 * s} ${cx - 22 * s},${top + 62 * s}" fill="${skin}"/>`);
  // arms
  g.push(`<path d="M${cx - 24 * s},${top + 66 * s} Q${cx - 44 * s},${top + 86 * s} ${cx - 30 * s},${top + 104 * s}" stroke="${skin}" stroke-width="${9 * s}" fill="none" stroke-linecap="round"/>`);
  g.push(`<path d="M${cx + 24 * s},${top + 66 * s} Q${cx + 44 * s},${top + 86 * s} ${cx + 30 * s},${top + 104 * s}" stroke="${skin}" stroke-width="${9 * s}" fill="none" stroke-linecap="round"/>`);
  // necklaces (gold foil) with gems
  g.push(`<path d="M${cx - 18 * s},${top + 64 * s} Q${cx},${top + 86 * s} ${cx + 18 * s},${top + 64 * s}" stroke="${GOLD}" stroke-width="${4 * s}" fill="none"/>`);
  g.push(`<path d="M${cx - 20 * s},${top + 66 * s} Q${cx},${top + 102 * s} ${cx + 20 * s},${top + 66 * s}" stroke="${GOLD}" stroke-width="${3 * s}" fill="none"/>`);
  g.push(`<circle cx="${cx}" cy="${top + 80 * s}" r="${3.6 * s}" fill="#C8102E" stroke="#F6E08A"/><circle cx="${cx}" cy="${top + 95 * s}" r="${3 * s}" fill="#1E7B3A" stroke="#F6E08A"/>`);
  // waist belt
  g.push(`<rect x="${cx - 30 * s}" y="${top + 104 * s}" width="${60 * s}" height="${7 * s}" fill="${GOLD}"/>`);
  g.push(gems(cx, top + 107.5 * s, 0.01, 1, 3 * s));
  // attribute held
  if (look.attr === 'lotus') g.push(lotus(cx - 32 * s, top + 100 * s, 0.5 * s), lotus(cx + 32 * s, top + 100 * s, 0.5 * s));
  if (look.attr === 'vel') g.push(`<line x1="${cx + 32 * s}" y1="${top + 140 * s}" x2="${cx + 32 * s}" y2="${top + 10 * s}" stroke="${GOLD}" stroke-width="${3 * s}"/><path d="M${cx + 32 * s},${top - 6 * s} l${-7 * s},${16 * s} l${7 * s},${6 * s} l${7 * s},${-6 * s} Z" fill="${GOLD}"/>`);
  if (look.attr === 'bow') g.push(`<path d="M${cx - 38 * s},${top + 40 * s} Q${cx - 60 * s},${top + 90 * s} ${cx - 38 * s},${top + 140 * s}" stroke="${GOLD}" stroke-width="${3 * s}" fill="none"/><line x1="${cx - 38 * s}" y1="${top + 40 * s}" x2="${cx - 38 * s}" y2="${top + 140 * s}" stroke="#F6F0DA" stroke-width="${1 * s}"/>`);
  if (look.attr === 'pot' || look.attr === 'feather') g.push(`<ellipse cx="${cx + 32 * s}" cy="${top + 108 * s}" rx="${9 * s}" ry="${8 * s}" fill="${GOLD}" stroke="#8A5A12"/><rect x="${cx + 26 * s}" y="${top + 98 * s}" width="${12 * s}" height="${4 * s}" fill="#F6F0DA"/>`);
  if (look.attr === 'trunk') g.push(`<path d="M${cx - 3 * s},${top + 50 * s} Q${cx - 8 * s},${top + 74 * s} ${cx + 10 * s},${top + 78 * s}" stroke="${skin}" stroke-width="${8 * s}" fill="none" stroke-linecap="round"/>`);
  return g.join('');
}

function lotus(cx, cy, s = 1) {
  const petals = [-50, -25, 0, 25, 50].map((a) => `<ellipse cx="${cx}" cy="${cy - 14 * s}" rx="${7 * s}" ry="${16 * s}" fill="#F2A0B5" stroke="#C8577A" stroke-width="${1 * s}" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
  return petals + `<ellipse cx="${cx}" cy="${cy}" rx="${14 * s}" ry="${4 * s}" fill="${GOLD}"/>`;
}

function defs() {
  return `<defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8E39A"/><stop offset=".45" stop-color="#D9A93A"/><stop offset=".7" stop-color="#F3D27A"/><stop offset="1" stop-color="#B07A1E"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></radialGradient>
    <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.2" fill="#F6E08A" opacity=".35"/></pattern>
  </defs>`;
}

function painting({ bg, deity, slug }) {
  const look = LOOK[deity] || LOOK.krishna;
  const W = 300, H = 400;
  const parts = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#dots)"/>`);
  // arch (prabhavali) with gold border + gems
  parts.push(`<path d="M28,392 V160 A122,122 0 0 1 272,160 V392" fill="none" stroke="${GOLD}" stroke-width="14"/>`);
  parts.push(`<path d="M44,392 V162 A106,106 0 0 1 256,162 V392" fill="none" stroke="#C8102E" stroke-width="3"/>`);
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (Math.PI * i) / 12;
    parts.push(`<circle cx="${(150 + 122 * Math.cos(a)).toFixed(1)}" cy="${(160 + 122 * Math.sin(a)).toFixed(1)}" r="4" fill="${GEMS[i % 4]}" stroke="#F6E08A"/>`);
  }
  [60, 120, 180, 240, 300, 360].forEach((y, i) => parts.push(`<circle cx="28" cy="${y + 20}" r="4" fill="${GEMS[i % 4]}" stroke="#F6E08A"/><circle cx="272" cy="${y + 20}" r="4" fill="${GEMS[(i + 1) % 4]}" stroke="#F6E08A"/>`));
  // canopy curtains
  parts.push(`<path d="M44,180 Q70,200 60,240 L44,240 Z" fill="${GOLD}" opacity=".85"/><path d="M256,180 Q230,200 240,240 L256,240 Z" fill="${GOLD}" opacity=".85"/>`);
  // figures
  if (look.trio) {
    parts.push(figure(150, 120, 1.05, look), figure(84, 210, 0.6, { ...look, skin: 'warm', robe: '#C8102E', attr: 'none' }, false), figure(216, 210, 0.6, { ...look, attr: 'bow' }, false));
  } else if (look.pair || PAIR_SLUGS.includes(slug)) {
    parts.push(figure(104, 170, 0.88, look), figure(196, 170, 0.88, { ...look, skin: 'warm', robe: '#C8102E', attr: 'lotus' }));
  } else {
    parts.push(figure(150, 118, 1.25, look));
  }
  // pedestal: lotus base
  parts.push(`<rect x="60" y="300" width="180" height="16" rx="3" fill="${GOLD}"/>`, gems(150, 308, 0.01, 1, 4));
  for (let i = 0; i < 9; i++) parts.push(`<ellipse cx="${72 + i * 19.5}" cy="330" rx="10" ry="16" fill="#F2A0B5" stroke="#C8577A"/>`);
  parts.push(`<rect x="44" y="346" width="212" height="46" fill="${GOLD}"/>`);
  for (let i = 0; i < 8; i++) parts.push(`<circle cx="${62 + i * 25}" cy="369" r="5" fill="${GEMS[i % 4]}" stroke="#8A5A12"/>`);
  parts.push(`<rect width="${W}" height="${H}" fill="url(#glow)"/>`);
  parts.push(`<text x="150" y="386" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" letter-spacing="3" fill="#5a3a08" opacity=".55">SAMPLE IMAGE</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs()}${parts.join('')}</svg>`;
}

function circle(d) {
  const look = LOOK[d.slug] || LOOK.krishna;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${defs()}
    <rect width="200" height="200" fill="${d.color}"/><rect width="200" height="200" fill="url(#dots)"/>
    ${figure(100, 40, 0.95, look)}
    <rect width="200" height="200" fill="url(#glow)"/></svg>`;
}

let n = 0;
for (const p of products) {
  fs.writeFileSync(path.join(OUT, 'products', p.slug + '.svg'), painting({ bg: p.color, deity: p.deity, slug: p.slug }));
  n++;
}
for (const d of deities) {
  fs.writeFileSync(path.join(OUT, 'deities', d.slug + '.svg'), circle(d));
  n++;
}
console.log(`Wrote ${n} images to public/img/`);
