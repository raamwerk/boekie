// Generator for src/app/books/fox-friend/art/page-07.svg
// Page 7: "'Hoi,' zegt een stem. Het is Haas. 'Mag ik naast je zitten?'"
// Medium shot, the warm return after page 6's dusk: Vos still sits on the same stump (left of centre) and turns
// towards Haas, hopeful; Haas has come in from the right (the outer edge) and waves, facing left. Morning key of
// pages 1-5 with a fresh sun shaft from the upper right falling on Haas. The text (HTML) covers y 40-250.
// Facing page 6 sits to the left of the spine: same stump, same horizon (about 606-612).
// Forest helpers copied from page-06.mjs / page-05.mjs (with the trunk()/foliage() clip fix).
// Vos comes from vosPose('sit-sad', { expression: 'hopeful' }) in vos.mjs, built facing right (vosPose's facing option,
// shaded after the flip) so he faces Haas, and placed with a transform only. Haas's pose-greet group (and the defs it uses) is copied unchanged from characters/haas.svg.
import { readFileSync, writeFileSync } from 'node:fs';
import { vosPose } from './vos.mjs';

const OUT = process.argv[2] ?? new URL('../page-07.svg', import.meta.url);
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

// ── palette (style guide; morning key, as pages 1-5) ──
const P = {
  skyTop: '#f5ead0', skyMid: '#f2e7ca', skyLow: '#e6e2c4', sun: '#fff3d4', haze: '#f3e8cc', duskHaze: '#d9d0dc',
  far: '#cdd4bb', farShade: '#bcc6b4', farTrunk: '#b9bba3', farTrunkShade: '#a9ae9d',
  midTrunk: '#b3a496', midTrunkShade: '#958590', barkMark: '#7d6b72',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkMid: '#6e5b5a', barkDark: '#433848', stumpShade: '#564553', rings: '#c9b49a',
  groundTop: '#bdb67e', groundLow: '#9c9a64', groundLight: '#d8cd92', groundShade: '#8e9468',
  fgTop: '#7f8a60', fgLow: '#5f7458', fallen: '#c9a76a',
  grass: '#4f6f5c', grassLight: '#7d9a6a', grassAlt: '#5d7d64',
  rose: '#e48f8a', roseShade: '#b5677a', butter: '#f1cf6e', butterShade: '#c99a5e', butterCentre: '#d98a4a',
  shadow: '#5b4f7a', contact: '#3a3350',
};

const defs = [];
let uid = 0;

// ── shared forest helpers (copied from page-06.mjs / page-05.mjs) ──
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

// A foliage mass with a shadow crescent (lower left) and an optional light cluster (upper right).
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
function barkMarks(x, yb, w, seed, fill = P.barkMark) {
  const r = rng(seed + 300);
  let d = '';
  for (let i = 0; i < 4; i++) {
    const y = yb - 40 - r() * 170, cx = x + (r() - 0.3) * w * 0.5, l = w * (0.25 + r() * 0.2);
    d += `M${f(cx - l)} ${f(y)} C${f(cx - l / 2)} ${f(y - 2.5)} ${f(cx + l / 2)} ${f(y - 2.5)} ${f(cx + l)} ${f(y)} C${f(cx + l / 2)} ${f(y + 1.5)} ${f(cx - l / 2)} ${f(y + 1.5)} ${f(cx - l)} ${f(y)} Z`;
  }
  return `<path d="${d}" fill="${fill}" opacity="0.55"/>`;
}
const lens = (x0, x1, y, h) => `M${f(x0)} ${f(y)} C${f(x0 + (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1 - (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1)} ${f(y)} C${f(x1 - (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0 + (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0)} ${f(y)} Z`;
// A closed, slightly irregular oval (cut surfaces, rings), built from four cubic arcs.
function ovalD(cx, cy, rx, ry, seed, wob = 0.04) {
  const r = rng(seed);
  const k = 0.552;
  const j = () => 1 + (r() - 0.5) * wob * 2;
  const pts = [[cx + rx * j(), cy], [cx, cy + ry * j()], [cx - rx * j(), cy], [cx, cy - ry * j()]];
  const tan = [[0, ry], [-rx, 0], [0, -ry], [rx, 0]];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < 4; i++) {
    const p = pts[i], q = pts[(i + 1) % 4], tp = tan[i], tq = tan[(i + 1) % 4];
    d += ` C${f(p[0] + tp[0] * k * j())} ${f(p[1] + tp[1] * k * j())} ${f(q[0] - tq[0] * k * j())} ${f(q[1] - tq[1] * k * j())} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}

// ── composition ──
const HORIZON = 608; // between page 6 (612) and pages 2-5 (600-604), so the 6|7 spread shares one horizon
const S = 1.12; // medium shot: one scale for Vos and Haas (their sheets share a base scale)
// The stump is page 6's stump, drawn in page 6's own coordinates and placed with one transform (K = S / 1.68, the
// ratio of Vos's scale here to page 6), so it is the same stump seen from a step further back.
const STUMP6 = { cx: 304, cy: 660, rx: 176, ry: 30, yb: 744 };
const K = S / 1.68;
const STUMP_AT = { x: -44, y: 214 }; // page position of page 6's origin
const st = (x, y) => [STUMP_AT.x + x * K, STUMP_AT.y + y * K];
// Vos sits where he sat on page 6, mirrored about the stump's centre so he faces Haas (page 6: 20 left of centre)
const [VOS_X, VOS_Y] = st(STUMP6.cx + 20, 668);
const VOS = { x: VOS_X, y: VOS_Y };
const HAAS = { x: 462, y: 718 }; // feet of Haas on the forest floor, in the sun shaft

// ── background: sky, sun glow, the last of the dusk at the spine, far trunks, far bushes, haze, sun shafts ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="600" cy="70" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
// a breath of page 6's lilac haze lingers at the spine side: the light is only just coming back
defs.push(`<linearGradient id="dusk-left" x1="0" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.duskHaze}" stop-opacity="0.55"/><stop offset="1" stop-color="${P.duskHaze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.38" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.55" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.78" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="452" x2="0" y2="648" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.72" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="660" y1="-10" x2="400" y2="740" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.5"/><stop offset="0.35" stop-color="${P.sun}" stop-opacity="0.95"/><stop offset="0.8" stop-color="${P.sun}" stop-opacity="0.7"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push(`<rect width="600" height="${HORIZON + 20}" fill="url(#dusk-left)"/>`);
bg.push('<g id="far-trunks">');
[[22, 7, 609], [128, 6, 611], [214, 5, 608], [306, 7, 610], [372, 5, 607], [436, 6, 610], [548, 8, 611]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 80 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[60, 610, 80, 22], [236, 612, 74, 20], [390, 608, 86, 24], [548, 611, 84, 22]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 150 + i, { base: P.far, shade: P.farShade, light: null, n: 24, flat: 0.9 }));
});
bg.push('</g>');
bg.push(`<rect y="452" width="600" height="196" fill="url(#horizon-haze)"/>`);
// a fresh shaft of morning light from the upper right: it comes in beside the text card and lands on Haas
bg.push('<path id="sun-shaft-halo" d="M740 -10 L520 -10 L312 732 L590 732 Z" fill="url(#shaft)" opacity="0.5"/>');
bg.push('<path id="sun-shaft" d="M700 -10 L566 -10 L372 728 L540 728 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M640 160 L618 150 L250 700 L280 700 Z" fill="url(#shaft)" opacity="0.45"/>');

// ── midground: ground, light pool, worn path, mid trunks, bushes, leaves, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(${HAAS.x - 30} ${HAAS.y - 4}) scale(190 54)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C110 ${HORIZON - 5} 230 ${HORIZON - 1} 330 ${HORIZON + 2} C440 ${HORIZON + 5} 530 ${HORIZON - 3} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
// the worn path Haas came along, from the right edge towards the stump
mid.push(`<path id="path" d="M610 690 C560 684 500 690 440 700 C380 710 320 716 280 722 C320 730 400 732 470 738 C530 742 580 748 610 752 Z" fill="${P.groundLight}" opacity="0.85"/>`);
mid.push(`<rect y="${HORIZON}" width="600" height="${800 - HORIZON}" fill="url(#light-pool)"/>`);
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, w * 0.24)}" fill="${P.shadow}" opacity="0.3"/></g>`;
mid.push(midTree('tree-mid-left', 34, 646, 30, 9));
mid.push(midTree('tree-mid-right', 576, 640, 24, 14));
mid.push(foliage(40, 648, 76, 22, 63, { n: 28, flat: 0.9 }));
mid.push(foliage(560, 642, 70, 20, 64, { n: 28, flat: 0.9 }));
{
  let d = '';
  [[300, 676, 8, 20], [86, 742, 9, -40], [520, 700, 8, 70], [372, 760, 9, 150], [560, 736, 9, 110]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(64, 110, 690, 6)}"/><path d="${lens(250, 290, 672, 5)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(536, 724, 534, 706, 2, 1.4) + stem(548, 722, 551, 711, -2, 1.4)}"/></g>`);
mid.push(flower(534, 705, 5, -8, P.butter, P.butterShade, 1));
mid.push(flower(551, 710, 4.2, 10, P.rose, P.roseShade, 2));
mid.push(`<path d="${tuft(118, 690, 12, 3) + tuft(300, 660, 8, 4, 4) + tuft(410, 676, 10, 5) + tuft(574, 700, 13, 6)}" fill="${P.grassLight}"/>`);

// ── subject: the stump (page 6's stump, morning-lit), Vos (vosPose) and Haas (copied from its sheet) ──
const subj = [];
{
  const { cx, cy, rx, ry, yb } = STUMP6;
  const L = cx - rx, R = cx + rx;
  // body: slightly flaring sides, root flares spreading onto the ground, a curved base (as page 6)
  const body = `M${L + 2} ${cy} C${L - 2} ${cy + 40} ${L - 6} ${yb - 36} ${L - 18} ${yb - 12} C${L - 36} ${yb - 2} ${L - 62} ${yb + 2} ${L - 80} ${yb + 10} C${L - 48} ${yb + 16} ${L - 14} ${yb + 14} ${L + 20} ${yb + 16} C${L + 60} ${yb + 20} ${cx - 90} ${yb + 30} ${cx - 60} ${yb + 34} C${cx - 30} ${yb + 38} ${cx + 40} ${yb + 32} ${cx + 90} ${yb + 28} C${R - 50} ${yb + 24} ${R - 10} ${yb + 20} ${R + 18} ${yb + 12} C${R + 34} ${yb + 10} ${R + 50} ${yb + 8} ${R + 58} ${yb + 2} C${R + 36} ${yb - 6} ${R + 14} ${yb - 16} ${R + 8} ${yb - 34} C${R + 2} ${yb - 60} ${R + 2} ${cy + 40} ${R - 2} ${cy} Z`;
  defs.push(`<path id="stump-body" d="${body}"/><clipPath id="stump-body-c"><use href="#stump-body"/></clipPath>`);
  defs.push(`<radialGradient id="stump-cast-g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx - 50} ${yb + 26}) scale(${rx + 90} 22)"><stop offset="0" stop-color="${P.contact}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${P.contact}" stop-opacity="0.2"/><stop offset="1" stop-color="${P.contact}" stop-opacity="0"/></radialGradient>`);
  subj.push(`<g id="stump" transform="translate(${f(STUMP_AT.x)} ${f(STUMP_AT.y)}) scale(${f(K * 1000) / 1000})">`);
  subj.push(`<path d="${lens(L - 130, R + 50, yb + 26, 16)}" fill="url(#stump-cast-g)"/>`);
  subj.push(`<use href="#stump-body" fill="${P.stumpShade}"/>`);
  subj.push('<g clip-path="url(#stump-body-c)">');
  subj.push(`<use href="#stump-body" fill="${P.bark}" transform="translate(54 -10)"/>`);
  {
    const r = rng(61);
    let d = '';
    [[0.08, 4, 1], [0.21, 26, 0.7], [0.36, 8, 0.85], [0.55, 34, 0.6], [0.69, 12, 0.9], [0.86, 2, 1]].forEach(([t, drop, reach]) => {
      const x = L + t * rx * 2 + (r() - 0.5) * 8;
      const bow = (x - cx) / rx;
      const y0 = cy + ry * Math.sqrt(Math.max(0, 1 - bow * bow)) + drop;
      const y1 = y0 + (yb + 14 + 14 * (1 - bow * bow) - y0) * reach - r() * 6;
      const w = 1.6 + r() * 2.6;
      const bx = bow * 12;
      d += `M${f(x - w * 0.4)} ${f(y0)} C${f(x - w + bx * 0.4)} ${f(y0 + (y1 - y0) * 0.4)} ${f(x - w * 0.8 + bx)} ${f(y1 - (y1 - y0) * 0.3)} ${f(x + bx)} ${f(y1)} C${f(x + w * 0.8 + bx)} ${f(y1 - (y1 - y0) * 0.3)} ${f(x + w + bx * 0.4)} ${f(y0 + (y1 - y0) * 0.4)} ${f(x + w * 0.4)} ${f(y0)} Z`;
    });
    subj.push(`<path d="${d}" fill="${P.barkDark}" opacity="0.42"/>`);
  }
  subj.push(`<path d="${lens(L - 60, R + 30, yb + 30, 12)}" fill="${P.shadow}" opacity="0.3" style="mix-blend-mode:multiply"/>`);
  subj.push('</g>');
  const top = ovalD(cx, cy, rx, ry, 5, 0.02);
  const wood = ovalD(cx + 3, cy - 1, rx - 11, ry - 5, 6, 0.02);
  defs.push(`<path id="stump-wood" d="${wood}"/><clipPath id="stump-wood-c"><use href="#stump-wood"/></clipPath>`);
  subj.push(`<path d="${top}" fill="${P.barkMid}"/>`);
  subj.push(`<use href="#stump-wood" fill="${P.rings}"/>`);
  subj.push('<g clip-path="url(#stump-wood-c)">');
  {
    let d = '';
    const rc = [cx - 26, cy + 2];
    [0.16, 0.3, 0.45, 0.6, 0.74, 0.88].forEach((k, i) => {
      const a = rx * k, b = ry * k;
      d += ovalD(rc[0] + k * 14, rc[1] - k * 2, a, b, 20 + i, 0.05) + ovalD(rc[0] + k * 14, rc[1] - k * 2, a - 2.2, b - 0.9, 20 + i, 0.05);
    });
    subj.push(`<path d="${d}" fill="${P.bark}" fill-rule="evenodd" opacity="0.4"/>`);
    subj.push(`<path d="M${rc[0] - 4} ${rc[1]} L${L + 30} ${cy + 8} L${rc[0] - 4} ${rc[1] + 2.4} Z M${rc[0] + 6} ${rc[1] + 1} L${cx + 60} ${cy + ry} L${rc[0] + 8} ${rc[1] - 1} Z" fill="${P.barkMid}" opacity="0.55"/>`);
    // morning sun warms the right half of the cut face
    subj.push(`<path d="${ovalD(cx + rx * 0.7, cy - 2, rx * 0.6, ry * 1.1, 9, 0.02)}" fill="${P.sun}" opacity="0.35"/>`);
  }
  subj.push('</g>');
  subj.push('</g>');
}
subj.push('<!-- from characters/vos.svg#pose-sit-sad + expression-hopeful, facing right -->');
subj.push(`<g id="vos" transform="translate(${f(VOS.x)} ${f(VOS.y)}) scale(${S})">${vosPose('sit-sad', { expression: 'hopeful', facing: 'right' })}</g>`);

// Haas: the pose-greet group and the defs it refers to, copied unchanged from the approved sheet
const hsheet = readFileSync(HAAS_SHEET, 'utf8');
const hlines = hsheet.slice(hsheet.indexOf('<defs>') + 6, hsheet.indexOf('</defs>')).split('\n').map((l) => l.trim()).filter(Boolean);
const greet = hsheet.split('\n').find((l) => l.startsWith('<g id="pose-greet"'));
if (!greet) throw new Error('pose-greet not found in characters/haas.svg');
const byId = new Map();
for (const l of hlines) for (const m of l.matchAll(/ id="([^"]+)"/g)) byId.set(m[1], l);
const need = new Set();
const walk = (s) => {
  for (const m of s.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) {
    const l = byId.get(m[1]);
    if (!l) throw new Error(`haas.svg: #${m[1]} not found in the sheet's defs`);
    if (!need.has(l)) { need.add(l); walk(l); }
  }
};
walk(greet);
const hdefs = hlines.filter((l) => need.has(l));
subj.push('<!-- from characters/haas.svg#pose-greet (placed and scaled only) -->');
subj.push(greet.replace(/^<g id="pose-greet" transform="[^"]*">/, `<g id="pose-greet" transform="translate(${HAAS.x} ${HAAS.y}) scale(${S})"><defs>${hdefs.join('')}</defs>`));

// ── foreground: darker ground corners, ferns, tufts ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="744" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 762 C60 752 130 764 180 788 C192 796 200 804 204 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 766 C570 762 536 776 516 798 L510 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push(`<g id="ferns-left">${fern(-22, 814, 176, -34, 36, 31, P.grass)}${fern(-10, 820, 128, -54, 26, 32, P.grassAlt)}</g>`);
fg.push(`<g id="ferns-right">${fern(628, 812, 128, -146, -26, 33, P.grassAlt)}${fern(614, 818, 92, -120, -16, 34, P.grass)}</g>`);
fg.push(`<path d="${tuft(250, 806, 22, 35, 5) + tuft(420, 808, 20, 36, 4)}" fill="${P.grass}"/>`);
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 7. Medium shot, the warm return: morning light from the upper right, a sun shaft on Haas. Vos on the stump turns to Haas, who waves. The text (HTML) covers y 40-250. -->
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
    ${subj.join('\n    ')}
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
