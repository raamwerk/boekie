// Generator for src/app/books/fox-friend/art/page-05.svg
// Page 5: "Daar is Vogel! Maar Vogel vliegt weg, hoog in de lucht."
// Wide, vertical shot: Vos stands small at the lower left, looking up; Vogel flies away up and to the right, high in
// the open, sunlit haze just below the text card (HTML, y 40-250). Morning light from the upper right (pages 1-5 key).
// Forest helpers copied from page-01.mjs / cover.mjs (with the trunk()/foliage() clip fix).
// Vos comes from vosPose() in vos.mjs; Vogel's pose-fly group is copied unchanged from characters/vogel.svg.
import { readFileSync, writeFileSync } from 'node:fs';
import { vosPose } from './vos.mjs';

const OUT = process.argv[2] ?? new URL('../page-05.svg', import.meta.url);
const VOGEL_SHEET = new URL('../characters/vogel.svg', import.meta.url);
const f = (n) => {
  const v = Math.round(n * 10) / 10;
  return (Object.is(v, -0) ? 0 : v).toString();
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── palette (style guide) ──
const P = {
  skyTop: '#f5ead0', skyMid: '#f2e7ca', skyLow: '#e6e2c4', sun: '#fff3d4', haze: '#f3e8cc',
  far: '#cdd4bb', farShade: '#bcc6b4', farTrunk: '#b9bba3', farTrunkShade: '#a9ae9d',
  midTrunk: '#b3a496', midTrunkShade: '#958590', barkMark: '#7d6b72',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkMid: '#6e5b5a', barkDark: '#433848',
  groundTop: '#bdb67e', groundLow: '#9c9a64', groundLight: '#d8cd92', groundShade: '#8e9468',
  fgTop: '#7f8a60', fgLow: '#5f7458', fallen: '#c9a76a',
  grass: '#4f6f5c', grassLight: '#7d9a6a', grassAlt: '#5d7d64',
  rose: '#e48f8a', roseShade: '#b5677a', butter: '#f1cf6e', butterShade: '#c99a5e', butterCentre: '#d98a4a',
  shadow: '#5b4f7a', contact: '#3a3350',
};

const defs = [];
let uid = 0;

// ── shared forest helpers (copied from cover.mjs) ──
function clumpD(cx, cy, rx, ry, n, seed, flat = 0.5) {
  const r = rng(seed);
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + (r() - 0.5) * (Math.PI / n) * 0.8;
    const s = 0.84 + r() * 0.1;
    let y = Math.sin(a) * ry * s;
    if (y > 0) y *= 1 - flat * 0.35;
    pts.push([cx + Math.cos(a) * rx * s, cy + y]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 0; k < n; k++) {
    const p = pts[k], q = pts[(k + 1) % n];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const a = Math.atan2(m[1] - cy, m[0] - cx);
    const down = Math.sin(a) > 0.2 ? 1 - flat : 1;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const bulge = len * (0.32 + r() * 0.3) * down;
    const o = [Math.cos(a) * bulge, Math.sin(a) * bulge];
    d += ` C${f(p[0] + o[0] * 1.3)} ${f(p[1] + o[1] * 1.3)} ${f(q[0] + o[0] * 1.3)} ${f(q[1] + o[1] * 1.3)} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}

// A foliage mass with a shadow crescent (lower left) and a light cluster (upper right).
function foliage(cx, cy, rx, ry, seed, c = {}) {
  const base = c.base ?? P.leaf, shade = c.shade ?? P.leafShade, light = c.light === undefined ? P.leafLight : c.light;
  const id = `fol-${++uid}`;
  const d = clumpD(cx, cy, rx, ry, c.n ?? Math.round(10 + (rx + ry) / 9), seed, c.flat ?? 0.5);
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  let g = `<use href="#${id}" fill="${shade}"/>`;
  // the clip sits on a wrapping group, so it stays put while the lit copy shifts towards the light
  g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${base}" transform="translate(${f(rx * 0.16)} ${f(-ry * 0.26)})"/>`;
  if (light) g += `<path d="${clumpD(cx + rx * 0.32, cy - ry * 0.4, rx * 0.34, ry * 0.3, 11, seed + 7, 0.6)}" fill="${light}" clip-path="url(#${id}-c)"/>`;
  return g + '</g>';
}

// Tapered trunk with a root flare; light from the right, shade strip on the left.
function trunk(x, yBase, yTop, wBase, wTop, seed, c = {}) {
  const r = rng(seed);
  const lean = c.lean ?? (r() - 0.5) * 10;
  const xl = x - wBase / 2, xr = x + wBase / 2;
  const tl = x + lean - wTop / 2, tr = x + lean + wTop / 2;
  const flare = wBase * 0.45;
  const d = `M${f(xl - flare)} ${f(yBase)} C${f(xl - 2)} ${f(yBase - 8)} ${f(xl)} ${f(yBase - 30)} ${f(xl + 1)} ${f(yBase - 60)} C${f(xl + 3)} ${f((yBase + yTop) / 2)} ${f(tl)} ${f(yTop + 60)} ${f(tl)} ${f(yTop)} L${f(tr)} ${f(yTop)} C${f(tr)} ${f(yTop + 60)} ${f(xr - 3)} ${f((yBase + yTop) / 2)} ${f(xr - 1)} ${f(yBase - 60)} C${f(xr)} ${f(yBase - 30)} ${f(xr + 2)} ${f(yBase - 8)} ${f(xr + flare)} ${f(yBase)} Z`;
  const id = `trunk-${++uid}`;
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  let g = `<use href="#${id}" fill="${c.fill ?? P.bark}"/>`;
  // shade strip inside the trunk on the left (the clip sits on a wrapping group, so it does not move with the copy)
  if (c.shade !== false) g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${c.shadeColour ?? P.barkDark}" transform="translate(${f(-wBase * 0.42)} 0)"/></g>`;
  if (c.fade) g += `<use href="#${id}" fill="url(#${c.fade})"/>`;
  return g;
}

function blade(x, y, h, dx, w) {
  return `M${f(x - w)} ${f(y)} C${f(x - w * 0.6)} ${f(y - h * 0.5)} ${f(x + dx * 0.4)} ${f(y - h * 0.85)} ${f(x + dx)} ${f(y - h)} C${f(x + dx * 0.3)} ${f(y - h * 0.75)} ${f(x + w * 0.5)} ${f(y - h * 0.4)} ${f(x + w)} ${f(y)} Z`;
}
function tuft(x, y, h, seed, n = 5) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    d += blade(x + t * h * 0.5, y, h * (0.6 + r() * 0.5) * (1 - Math.abs(t) * 0.6), t * h * 0.9 + (r() - 0.5) * 10, 2.5 + r() * 2);
  }
  return d;
}

// Five-petal flower head at (x,y); petals facing away from the light take the shade colour.
function flower(x, y, rad, rot, col, shade, seed, squash = 0.75) {
  const r = rng(seed);
  let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(1 ${squash})">`;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 360 + r() * 12;
    const L = rad * (0.9 + r() * 0.2), W = rad * 0.55;
    const d = `M0 0 C${f(W * 0.9)} ${f(-L * 0.2)} ${f(W)} ${f(-L * 0.85)} 0 ${f(-L)} C${f(-W)} ${f(-L * 0.85)} ${f(-W * 0.9)} ${f(-L * 0.2)} 0 0 Z`;
    const ang = ((a % 360) + 360) % 360;
    g += `<path transform="rotate(${f(a)})" d="${d}" fill="${ang > 150 && ang < 290 ? shade : col}"/>`;
  }
  g += `<path d="M${f(-rad * 0.28)} 0 C${f(-rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} 0 C${f(rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} 0 Z" fill="${col === P.butter ? P.butterCentre : P.butter}"/>`;
  return g + '</g>';
}
function stem(x0, y0, x1, y1, bend, w = 2.2) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
  return `M${f(x0 - w)} ${f(y0)} Q${f(mx - w * 0.5)} ${f(my)} ${f(x1 - 0.6)} ${f(y1)} L${f(x1 + 0.6)} ${f(y1)} Q${f(mx + w * 0.5)} ${f(my)} ${f(x0 + w)} ${f(y0)} Z`;
}
function leaf(x, y, len, ang, w) {
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" d="M0 0 C${f(len * 0.3)} ${f(-w)} ${f(len * 0.75)} ${f(-w * 0.8)} ${f(len)} 0 C${f(len * 0.7)} ${f(w * 0.6)} ${f(len * 0.3)} ${f(w * 0.7)} 0 0 Z"/>`;
}
// Fern frond: curved rachis with tapering leaflets.
function fern(x, y, len, ang, curl, seed, fill) {
  const r = rng(seed);
  let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" fill="${fill}">`;
  const n = 11;
  const d = `M-2 0 Q${f(len * 0.5)} ${f(-curl)} ${f(len)} ${f(-curl * 0.4)} Q${f(len * 0.5)} ${f(-curl + 3)} 2 0 Z`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = len * t, py = -curl * (2 * t * (1 - t)) * 2 * 0.5 - curl * 0.4 * t * t;
    const l = len * 0.26 * (1 - t * 0.8) * (0.9 + r() * 0.2);
    for (const side of [-1, 1]) {
      const a = side * (62 - t * 20);
      g += `<path transform="translate(${f(px)} ${f(py)}) rotate(${f(-a)})" d="M0 -2 C${f(l * 0.3)} -5 ${f(l * 0.8)} -3 ${f(l)} 0 C${f(l * 0.8)} 3 ${f(l * 0.3)} 5 0 2 Z"/>`;
    }
  }
  return g + `<path d="${d}"/></g>`;
}
function barkMarks(x, yb, w, seed) {
  const r = rng(seed + 300);
  let d = '';
  for (let i = 0; i < 4; i++) {
    const y = yb - 40 - r() * 170, cx = x + (r() - 0.3) * w * 0.5, l = w * (0.25 + r() * 0.2);
    d += `M${f(cx - l)} ${f(y)} C${f(cx - l / 2)} ${f(y - 2.5)} ${f(cx + l / 2)} ${f(y - 2.5)} ${f(cx + l)} ${f(y)} C${f(cx + l / 2)} ${f(y + 1.5)} ${f(cx - l / 2)} ${f(y + 1.5)} ${f(cx - l)} ${f(y)} Z`;
  }
  return `<path d="${d}" fill="${P.barkMark}" opacity="0.55"/>`;
}
const lens = (x0, x1, y, h) => `M${f(x0)} ${f(y)} C${f(x0 + (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1 - (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1)} ${f(y)} C${f(x1 - (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0 + (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0)} ${f(y)} Z`;


// ── composition ──
// Vos stands small at the lower left, looking up along one long diagonal of
// sunlight to Vogel, who flies up and to the right in the open haze below the text card, towards the page edge.
const HORIZON = 604; // matches page 4 opposite (about 600), so the 4|5 spread shares one horizon
const VOS = { x: 160, y: 706, s: 0.5, expression: 'sad' };
const VOGEL = { x: 492, y: 336, s: 0.5 }; // origin at the centre of Vogel's body

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shafts ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="600" cy="70" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.36" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.55"/><stop offset="0.7" stop-color="${P.haze}" stop-opacity="0.15"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="452" x2="0" y2="642" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.72" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="800" y1="-10" x2="170" y2="712" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="1"/><stop offset="0.55" stop-color="${P.sun}" stop-opacity="0.7"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[40, 6, 610], [118, 7, 612], [196, 5, 608], [300, 7, 611], [404, 5, 609], [486, 6, 611], [540, 8, 612]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 80 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[60, 608, 74, 20], [214, 611, 70, 18], [356, 609, 84, 22], [520, 607, 90, 24]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 140 + i, { base: P.far, shade: P.farShade, light: null, n: 24, flat: 0.9 }));
});
bg.push('</g>');
bg.push(`<rect y="452" width="600" height="190" fill="url(#horizon-haze)"/>`);
// one long shaft of morning light from the upper right: it runs past Vogel and lands where Vos stands
bg.push('<path id="sun-shaft" d="M880 -10 L730 -10 L84 712 L256 712 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M640 210 L620 196 L424 660 L454 660 Z" fill="url(#shaft)" opacity="0.5"/>');

// ── midground: ground, light pool, mid trunks, bushes, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(${VOS.x + 20} ${VOS.y - 6}) scale(180 50)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C110 ${HORIZON - 5} 230 ${HORIZON - 1} 330 ${HORIZON + 2} C440 ${HORIZON + 5} 530 ${HORIZON - 3} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push(`<rect y="${HORIZON}" width="600" height="${800 - HORIZON}" fill="url(#light-pool)"/>`);
// tall mid trunks lean in a little towards the top (seen from below), so the verticals carry the eye up
const midTree = (id, x, yb, w, lean, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.8, seed, { lean, fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, w * 0.24)}" fill="${P.shadow}" opacity="0.3"/></g>`;
// a faded mid-plane trunk crossing the spine-side edge: it echoes page 4's faded trunk at its right edge, so the
// spread has no dark bar at the spine
mid.push(midTree('tree-mid-edge', 4, 642, 28, 4, 39));
mid.push(midTree('tree-mid-0', 78, 626, 10, 6, 40));
mid.push(midTree('tree-mid-1', 262, 624, 12, 5, 41));
mid.push(midTree('tree-mid-2', 352, 634, 17, -2, 42));
mid.push(midTree('tree-mid-3', 590, 656, 28, -12, 43));
mid.push(foliage(520, 650, 74, 21, 61, { n: 30, flat: 0.9 }));
mid.push(foliage(70, 640, 52, 16, 62, { n: 24, flat: 0.9 }));
{
  let d = '';
  [[286, 690, 8, 20], [96, 724, 9, -40], [420, 700, 8, 70], [330, 752, 9, 150], [540, 730, 9, 110]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(400, 446, 680, 6)}"/><path d="${lens(500, 556, 712, 7)}"/><path d="${lens(40, 86, 700, 6)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(268, 704, 266, 688, 2, 1.3) + stem(278, 702, 281, 692, -2, 1.3)}"/></g>`);
mid.push(flower(266, 687, 4.6, -8, P.butter, P.butterShade, 1));
mid.push(flower(281, 691, 3.8, 10, P.rose, P.roseShade, 2));
mid.push(`<path d="${tuft(76, 680, 12, 3) + tuft(236, 650, 8, 4, 4) + tuft(400, 664, 10, 5) + tuft(516, 694, 14, 6) + tuft(318, 716, 9, 15, 4)}" fill="${P.grassLight}"/>`);

// ── subject: Vogel (copied unchanged from its model sheet) and Vos (vosPose) ──
const vsheet = readFileSync(VOGEL_SHEET, 'utf8');
// only the sheet's own <defs> block: pose-fly itself also contains a path with an fl- id (fl-beak)
const vdefs = vsheet.slice(vsheet.indexOf('<defs>'), vsheet.indexOf('</defs>')).split('\n').map((l) => l.trim()).filter((l) => /^<(path|clipPath) id="(fth|fth-e|fl-[^"]*)"/.test(l));
const vstart = vsheet.indexOf('<g id="pose-fly"');
if (vstart < 0) throw new Error('pose-fly not found in characters/vogel.svg');
let depth = 0, vend = -1;
for (const m of vsheet.slice(vstart).matchAll(/<(\/?)g\b[^>]*>/g)) {
  depth += m[1] ? -1 : 1;
  if (depth === 0) { vend = vstart + m.index + m[0].length; break; }
}
const vogel = vsheet.slice(vstart, vend)
  .replace(/^<g id="pose-fly" transform="[^"]*">/, `<g id="vogel" transform="translate(${VOGEL.x} ${VOGEL.y}) scale(${VOGEL.s})"><defs>${vdefs.join('')}</defs>`);
const vos = `<g id="vos" transform="translate(${VOS.x} ${VOS.y}) scale(${VOS.s})">${vosPose('look-up', { expression: VOS.expression })}</g>`;
const subject = [
  '<!-- from characters/vogel.svg#pose-fly (placed and scaled only) -->',
  vogel,
  `<!-- from characters/vos.svg#pose-look-up + expression-${VOS.expression} -->`,
  vos,
].join('\n    ');

// ── foreground: darker ground, ferns ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="744" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 756 C80 746 160 760 220 784 C240 792 252 802 258 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 762 C566 758 530 774 508 796 L500 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push(`<g id="ferns-right">${fern(628, 812, 118, -142, -26, 26, P.grassAlt)}${fern(612, 818, 84, -118, -16, 24, P.grass)}</g>`);
fg.push('<g id="fg-plants">');
fg.push(`<g id="ferns-left">${fern(-20, 812, 168, -32, 36, 25, P.grass)}${fern(-8, 816, 122, -52, 26, 21, P.grassAlt)}</g>`);
fg.push(`<path d="${tuft(190, 808, 28, 20, 5) + tuft(450, 810, 24, 18, 5)}" fill="${P.grass}"/>`);
fg.push('</g>');
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 5. Wide vertical shot, light from the upper right, warm late morning. The text card (HTML) covers y 40-250. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
  <style>
    #ferns-left { transform-box: fill-box; transform-origin: 0% 100%; animation: sway 6s ease-in-out infinite alternate; }
    @keyframes sway { from { transform: rotate(-1.5deg); } to { transform: rotate(1.5deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g id="background">
    ${bg.join('\n    ')}
  </g>
  <g id="midground">
    ${mid.join('\n    ')}
  </g>
  <g id="subject">
    ${subject}
  </g>
  <g id="foreground">
    ${fg.join('\n    ')}
  </g>
  <g id="texture">
    <rect id="paper-grain" width="600" height="800" fill="url(#grain)" opacity="0.22" style="mix-blend-mode:multiply"/>
  </g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT instanceof URL ? OUT.pathname : OUT}: ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
