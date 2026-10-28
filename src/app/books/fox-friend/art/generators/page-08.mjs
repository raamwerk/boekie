// Generator for src/app/books/fox-friend/art/page-08.svg
// Page 8: "Vos en Haas spelen de hele dag. Nu is Vos niet meer alleen."
// Wide shot: the beech wood opens into a meadow at sunset. Vos and Haas leap towards each other among clusters of
// rose and butter flowers in the longer grass. The sun is low on the right (page 8 exception in the style guide):
// a warm amber sky, long violet shadows to the left, and a rim of warm light on the right-facing edges of both.
// The text card (HTML) covers y 40-250: only sky and faded trunk tops there.
// In the spread this page sits on the left, opposite the endpaper: the action stays away from the right edge.
// Forest helpers copied from page-05.mjs (with the trunk()/foliage() clip fix).
// Vos comes from vosPose() in vos.mjs; Haas's pose-play group is copied unchanged from characters/haas.svg.
import { readFileSync, writeFileSync } from 'node:fs';
import { vosPose } from './vos.mjs';

const OUT = process.argv[2] ?? new URL('../page-08.svg', import.meta.url);
const HAAS_SHEET = new URL('../characters/haas.svg', import.meta.url);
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

// ── palette (style guide; sunset values from the page 8 exception) ──
const P = {
  skyTop: '#f6c98a', skyLow: '#f2a56b', haze: '#f7d7a8', sun: '#fff3d4', rim: '#f6a25a',
  far: '#cdd4bb', farShade: '#bcc6b4', farTrunk: '#b9bba3', farTrunkShade: '#a9ae9d',
  midTrunk: '#b3a496', midTrunkShade: '#958590', barkMark: '#7d6b72',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkMid: '#6e5b5a', barkDark: '#433848',
  groundTop: '#bdb67e', groundLow: '#9c9a64', groundLight: '#d8cd92', groundShade: '#8e9468',
  fgTop: '#7f8a60', fgLow: '#5f7458',
  grass: '#4f6f5c', grassLight: '#7d9a6a', grassAlt: '#5d7d64',
  rose: '#e48f8a', roseShade: '#b5677a', butter: '#f1cf6e', butterShade: '#c99a5e', butterCentre: '#d98a4a',
  shadow: '#5b4f7a', contact: '#3a3350',
};

const defs = [];
let uid = 0;

// ── shared forest helpers (copied from page-05.mjs) ──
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
  g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${base}" transform="translate(${f(rx * (c.dx ?? 0.16))} ${f(-ry * (c.dy ?? 0.26))})"/>`;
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
  if (c.shade !== false) g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${c.shadeColour ?? P.barkDark}" transform="translate(${f(-wBase * (c.shadeShare ?? 0.42))} 0)"/></g>`;
  // sunset: a thin warm edge on the sun side of near trunks, clipped inside the trunk like the shade strip
  if (c.rim) g += `<g clip-path="url(#${id}-c)" opacity="${c.rim}"><path d="${d} ${shiftD(d, -wBase * 0.1)}" fill-rule="evenodd" fill="${P.rim}"/></g>`;
  if (c.fade) g += `<use href="#${id}" fill="url(#${c.fade})"/>`;
  return g;
}
// The same path moved sideways (absolute commands only, as built above).
function shiftD(d, dx) {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 === 0 ? f(+n + dx) : n));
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

// A flower cluster: a few heads of one or two colours on short stems, with two leaves, around (x,y) on the ground.
function cluster(x, y, size, seed, cols) {
  const r = rng(seed);
  const n = 4 + Math.floor(r() * 3);
  let stems = '', leaves = '', heads = '';
  for (let i = 0; i < n; i++) {
    const bx = x + (r() - 0.5) * size * 3.2, by = y + (r() - 0.5) * size * 0.8;
    const h = size * (1.6 + r() * 1.6);
    const hx = bx + (r() - 0.5) * size * 0.8, hy = by - h;
    stems += stem(bx, by, hx, hy, (r() - 0.5) * size * 0.6, Math.max(0.9, size * 0.2));
    const [col, shade] = cols[i % cols.length];
    heads += flower(hx, hy, size * (0.85 + r() * 0.35), (r() - 0.5) * 40, col, shade, seed * 10 + i, 0.7 + r() * 0.15);
  }
  leaves += leaf(x - size * 0.4, y, size * 1.8, -150 - r() * 20, size * 0.5) + leaf(x + size * 0.4, y, size * 1.7, -30 + r() * 20, size * 0.5);
  return `<g fill="${P.leafShade}"><path d="${stems}"/>${leaves}</g>${heads}`;
}

// ── composition ──
const HORIZON = 560;
const S = 0.64; // Vos and Haas share one scale (the sheets are drawn at the same base scale)
const VOS = { x: 224, y: 704 }; // Vos a little higher in his leap than Haas
const HAAS = { x: 394, y: 714 };
// long sunset shadows: a point at height h above the ground lands k*h to the left and s*h lower (the sun is low,
// on the right and slightly behind the meadow)
const CAST = { k: 1.5, s: 0.2 };
const SUN = { x: 506, y: 552, r: 32 }; // half set behind the far bushes

// ── background: sky, sun, far trunks, far bushes, haze ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.45" stop-color="${P.skyTop}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${SUN.x} ${SUN.y}) scale(330 260)"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.35" stop-color="${P.haze}" stop-opacity="0.8"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.25"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.38" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.55" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.75" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="430" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.75" stop-color="${P.haze}" stop-opacity="0.7"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push(`<circle id="sun" cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="${P.sun}"/>`);
bg.push('<g id="far-trunks">');
// the wood thins out towards the sun: far trunks mostly on the left
[[26, 6, 566], [70, 7, 564], [132, 5, 563], [188, 6, 565], [246, 5, 562], [330, 4, 561], [420, 4, 562]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 80 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[40, 562, 90, 22], [190, 564, 84, 18], [330, 562, 70, 14], [492, 568, 86, 18], [600, 566, 70, 14]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 140 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push(`<rect y="430" width="600" height="170" fill="url(#horizon-haze)"/>`);

// ── midground: meadow, long shadows, forest-edge trunks, bushes, flower clusters, grass ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="0.5" stop-color="${P.grassLight}"/><stop offset="1" stop-color="${P.grassAlt}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-pool" cx="0" cy="0" r="1" gradientTransform="translate(${SUN.x} ${HORIZON + 8}) scale(320 70)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="meadow" d="M-10 ${HORIZON + 2} C120 ${HORIZON - 4} 260 ${HORIZON} 380 ${HORIZON + 2} C470 ${HORIZON + 4} 540 ${HORIZON - 2} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push(`<rect y="${HORIZON - 4}" width="600" height="120" fill="url(#sun-pool)"/>`);
// the evening light lies across the middle of the meadow, where the two play
defs.push(`<radialGradient id="play-light" cx="0" cy="0" r="1" gradientTransform="translate(380 668) scale(400 84)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0.7"/><stop offset="0.45" stop-color="${P.groundLight}" stop-opacity="0.5"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<rect y="${HORIZON}" width="600" height="240" fill="url(#play-light)"/>`);
// the shade of the wood beyond the right edge falls over the nearest meadow; the forest edge shades the far left
mid.push(`<g id="meadow-shade" fill="${P.shadow}" style="mix-blend-mode:multiply"><path d="M610 742 C470 744 300 752 160 770 C90 778 30 776 -10 772 V810 H610 Z" opacity="0.26"/><path d="M-10 604 C60 600 150 606 230 616 C170 624 80 628 -10 630 Z" opacity="0.22"/></g>`);

// filters: a character's shape flattened to the shadow colour (the soft contact shadow inside the pose is dropped by
// the alpha threshold), and the right-facing rim of a character's shape
defs.push(`<filter id="cast-f" x="-0.1" y="-0.3" width="1.2" height="1.6" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.357  0 0 0 0 0.31  0 0 0 0 0.478  0 0 0 8 -4"/><feGaussianBlur stdDeviation="1"/></filter>`);
defs.push(`<filter id="rim-f" x="-0.05" y="-0.05" width="1.1" height="1.1" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 8 -4" result="a"/><feOffset in="a" dx="-2.2" dy="0.8" result="o"/><feComposite in="a" in2="o" operator="out" result="r"/><feFlood flood-color="${P.rim}"/><feComposite in2="r" operator="in"/></filter>`);
const castOf = (id, { x, y }) => `<g transform="translate(${x} ${y}) matrix(1 0 ${CAST.k} ${-CAST.s} 0 0) translate(${-x} ${-y})"><use href="#${id}" filter="url(#cast-f)"/></g>`;

// long shadows of the trees on the right and of the two friends, all to the left
mid.push(`<g id="long-shadows" fill="${P.shadow}" opacity="0.32" style="mix-blend-mode:multiply">`);
mid.push(castOf('vos', VOS), castOf('haas', HAAS));
mid.push('</g>');

// forest edge on the left: mid trunks fading into the haze at the top, bushes at their feet
const midTree = (id, x, yb, w, lean, seed, L = 9) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.8, seed, { lean, fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="M${f(x - w * 0.8)} ${f(yb + 1)} C${f(x - w * 3)} ${f(yb + 3)} ${f(x - w * L * 0.66)} ${f(yb + 6)} ${f(x - w * L)} ${f(yb + 9)} L${f(x - w * (L - 0.4))} ${f(yb + 3)} C${f(x - w * L * 0.55)} ${f(yb)} ${f(x - w * 2)} ${f(yb - 2)} ${f(x + w * 0.8)} ${f(yb - 1)} Z" fill="${P.shadow}" opacity="0.3"/></g>`;
mid.push(midTree('tree-mid-0', 62, 600, 15, 4, 40));
mid.push(midTree('tree-mid-1', 150, 588, 10, 3, 41));
mid.push(midTree('tree-mid-sun', 552, 594, 13, -3, 43, 4.5));
mid.push(foliage(40, 604, 92, 26, 61, { n: 30, flat: 0.9 }));
mid.push(foliage(170, 594, 44, 13, 62, { n: 22, flat: 0.9 }));

// a few distant flower specks, then clusters around the friends
{
  let d = '', e = '';
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = 20 + r() * 560, y = 584 + r() * 50;
    const s = 1.4 + (y - 584) / 40;
    (i % 2 ? (d += lens(x - s, x + s, y, s * 0.8)) : (e += lens(x - s, x + s, y, s * 0.8)));
  }
  mid.push(`<g id="flower-specks" opacity="0.8"><path d="${d}" fill="${P.rose}"/><path d="${e}" fill="${P.butter}"/></g>`);
}
{
  // longer meadow grass: tufts grow taller towards the viewer; a few catch the low sun
  const r = rng(31);
  let dark = '', mid2 = '', lit = '';
  for (let i = 0; i < 46; i++) {
    const y = 590 + Math.pow(r(), 0.8) * 170, x = -10 + r() * 620;
    const h = 5 + (y - 590) * 0.17 + r() * 6;
    const t = tuft(x, y, h, 100 + i, 3 + Math.floor(r() * 3));
    const k = r();
    if (k < 0.45) dark += t; else if (k < 0.93) mid2 += t; else lit += t;
  }
  mid.push(`<g id="grass-mid"><path d="${dark}" fill="${P.grassAlt}"/><path d="${mid2}" fill="${P.grassLight}"/><path d="${lit}" fill="${P.groundLight}" opacity="0.6"/></g>`);
}
mid.push('<g id="flower-clusters">');
{
  const RB = [[P.rose, P.roseShade], [P.butter, P.butterShade]], BR = [RB[1], RB[0]];
  [[150, 642, 3.6, 11, RB], [438, 616, 3.2, 12, [RB[1]]], [560, 632, 3.8, 13, [RB[0]]], [40, 642, 4, 14, BR],
    [312, 678, 5.8, 1, RB], [560, 694, 6, 2, [RB[1]]], [112, 692, 6.2, 3, [RB[0]]], [512, 742, 7, 4, RB],
    [26, 732, 6.8, 15, BR], [372, 742, 6.6, 16, [RB[0]]]]
    .forEach(([x, y, s, seed, cols]) => mid.push(cluster(x, y, s, seed, cols)));
}
mid.push('</g>');

// ── subject: Haas (copied unchanged from its model sheet) and Vos (vosPose) ──
const hsheet = readFileSync(HAAS_SHEET, 'utf8');
const hstart = hsheet.indexOf('<g id="pose-play"');
if (hstart < 0) throw new Error('pose-play not found in characters/haas.svg');
let depth = 0, hend = -1;
for (const m of hsheet.slice(hstart).matchAll(/<(\/?)g\b[^>]*>/g)) {
  depth += m[1] ? -1 : 1;
  if (depth === 0) { hend = hstart + m.index + m[0].length; break; }
}
const hpose = hsheet.slice(hstart, hend);
// only the sheet's defs that pose-play refers to (each def line holds a shape and its clip)
const refs = new Set([...hpose.matchAll(/(?:href="#|url\(#)([^")]+)/g)].map((m) => m[1].replace(/-c$/, '')));
const hdefs = hsheet.slice(hsheet.indexOf('<defs>'), hsheet.indexOf('</defs>')).split('\n').map((l) => l.trim())
  .filter((l) => { const m = l.match(/^<\w+ id="([^"]+)"/); return m && refs.has(m[1].replace(/-c$/, '')); });
const haas = hpose.replace(/^<g id="pose-play" transform="[^"]*">/, `<g id="haas" transform="translate(${HAAS.x} ${HAAS.y}) scale(${S})"><defs>${hdefs.join('')}</defs>`);
const vos = `<g id="vos" transform="translate(${VOS.x} ${VOS.y}) scale(${S})">${vosPose('play')}</g>`;
const subject = [
  '<!-- from characters/haas.svg#pose-play (placed and scaled only) -->',
  haas,
  '<!-- from characters/vos.svg#pose-play -->',
  vos,
  '<!-- sunset rim: the right-facing edge of each silhouette, laid over the unchanged poses -->',
  `<g id="rim" opacity="0.6"><use href="#haas" filter="url(#rim-f)"/><use href="#vos" filter="url(#rim-f)"/></g>`,
].join('\n    ');

// ── foreground: framing trunk on the left, long grass and flowers at the bottom ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="744" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 760 C90 748 200 758 300 774 C380 786 460 778 610 766 V810 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<g id="tree-near">${trunk(4, 812, -20, 42, 30, 7, { lean: 3, fill: P.bark, shadeColour: P.barkMid, shadeShare: 0.5 })}</g>`);
fg.push('<g id="long-grass">');
fg.push(`<path d="${tuft(60, 808, 70, 20, 8) + tuft(250, 810, 46, 21, 6) + tuft(410, 808, 60, 22, 7) + tuft(586, 808, 76, 23, 8)}" fill="${P.grass}"/>`);
fg.push(`<path d="${tuft(150, 810, 54, 24, 7) + tuft(330, 810, 40, 25, 6) + tuft(510, 812, 56, 26, 7)}" fill="${P.grassAlt}"/>`);
fg.push('</g>');
fg.push(`<g id="flowers-near">${cluster(200, 784, 9, 5, [[P.butter, P.butterShade], [P.rose, P.roseShade]])}${cluster(468, 792, 9.5, 6, [[P.rose, P.roseShade], [P.butter, P.butterShade]])}</g>`);

// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 8. Wide shot of a meadow at sunset, low sun from the right. The text card (HTML) covers y 40-250. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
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
