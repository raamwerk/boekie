// Generator for src/app/books/fox-friend/art/page-03.svg
// Page 3: "'Wil jij mijn vriendje zijn?' vraagt Vos aan de steen. De steen zegt óók niks."
// Medium shot: Vos (left of centre, facing right) talks to a big grey stone on the right. The text (HTML) sits over y 40-250.
// Forest helpers copied from cover.mjs (with the trunk()/foliage() clip fix); Vos is copied from characters/vos.svg#pose-stand.
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../page-03.svg', import.meta.url);
const SHEET = new URL('../characters/vos.svg', import.meta.url);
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
  stone: '#a9a9a3', stoneShade: '#7e7a8c',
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
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, 7)}" fill="${P.shadow}" opacity="0.3"/></g>`;

// ── composition ──
const VOS = { x: 244, y: 730, s: 1.16 }; // feet of Vos on the forest floor
const HORIZON = 600; // shared with page 2 (facing page)
const STONE = { x0: 372, x1: 578, yb: 716, tall: 1.18 };

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shaft ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="580" cy="110" r="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.65" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.8" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="430" x2="0" y2="630" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.7" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="600" y1="0" x2="300" y2="720" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[24, 7, 596], [118, 9, 594], [262, 7, 598], [348, 9, 596], [432, 6, 598], [528, 8, 594]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 60 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[30, 594, 84, 26], [190, 598, 90, 24], [340, 594, 80, 26], [480, 598, 86, 28], [598, 592, 72, 30]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 110 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="430" width="600" height="200" fill="url(#horizon-haze)"/>');
bg.push('<path id="sun-shaft" d="M600 -10 L512 -10 L300 720 L452 720 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M600 150 L580 130 L520 700 L560 700 Z" fill="url(#shaft)" opacity="0.5"/>');

// ── midground: ground, light pool, path, mid trunks, bushes, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(330 ${VOS.y - 4}) scale(260 70)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C90 ${HORIZON - 6} 200 ${HORIZON - 2} 300 ${HORIZON + 2} C420 ${HORIZON + 6} 520 ${HORIZON - 4} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect y="600" width="600" height="210" fill="url(#light-pool)"/>');
// the worn path comes in from the spine side (page 2) and bends past the stone into the wood
mid.push(`<path id="path" d="M-10 690 C40 676 110 668 170 664 C240 660 300 652 336 636 C362 624 392 614 420 608 L440 608 C412 618 386 632 368 646 C330 674 260 690 180 698 C110 704 40 712 -10 724 Z" fill="${P.groundLight}" opacity="0.55"/>`);
mid.push(midTree('tree-mid-left', 34, 636, 30, 9));
mid.push(midTree('tree-mid-back', 116, 622, 18, 12));
mid.push(foliage(96, 640, 70, 24, 43, { n: 28, flat: 0.9 }));
mid.push(foliage(470, 628, 82, 24, 44, { n: 30, flat: 0.9 }));
{
  let d = '';
  [[96, 712, 10, 20], [330, 690, 9, -30], [470, 752, 11, 60], [20, 760, 9, 140], [300, 776, 10, 160]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(250, 300, 668, 6)}"/><path d="${lens(360, 420, 760, 8)}"/><path d="${lens(60, 116, 736, 7)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(60, 676, 62, 656, 2, 1.6) + stem(72, 680, 76, 666, -2, 1.6)}"/></g>`);
mid.push(flower(62, 654, 6.5, -8, P.rose, P.roseShade, 21));
mid.push(flower(76, 665, 5, 10, P.butter, P.butterShade, 22));
mid.push(`<path d="${tuft(40, 700, 14, 23) + tuft(250, 646, 10, 24) + tuft(360, 700, 13, 25) + tuft(178, 760, 12, 26, 4) + tuft(316, 618, 9, 27, 4)}" fill="${P.grassLight}"/>`);

// ── subject: the stone (built boulder) and Vos ──
const subj = [];
{
  const { x0, x1, yb } = STONE;
  // a heavy boulder: flat base, low sloping left shoulder, high round dome on the upper right
  const d = `M${x0} ${yb} C${x0 - 8} ${yb - 32} ${x0 - 2} ${yb - 74} ${x0 + 24} ${yb - 104} C${x0 + 48} ${yb - 132} ${x0 + 84} ${yb - 156} ${x0 + 124} ${yb - 172} C${x0 + 170} ${yb - 190} ${x1 - 4} ${yb - 182} ${x1 + 3} ${yb - 132} C${x1 + 7} ${yb - 100} ${x1 + 5} ${yb - 66} ${x1} ${yb - 44} C${x1 - 4} ${yb - 18} ${x1 - 10} ${yb - 4} ${x1 - 28} ${yb + 1} C${x1 - 94} ${yb + 6} ${x0 + 60} ${yb + 6} ${x0} ${yb} Z`;
  defs.push(`<path id="stone-shape" d="${d}"/><clipPath id="stone-c"><use href="#stone-shape"/></clipPath>`);
  defs.push(`<radialGradient id="stone-cast-g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${x0 + 30} ${yb + 2}) scale(150 18)"><stop offset="0" stop-color="${P.contact}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${P.contact}" stop-opacity="0.2"/><stop offset="1" stop-color="${P.contact}" stop-opacity="0"/></radialGradient>`);
  // drawn at its base size, then stretched upwards from the ground line so it stands about as tall as Vos
  subj.push(`<g id="stone" transform="translate(0 ${f(-yb * (STONE.tall - 1))}) scale(1 ${STONE.tall})">`);
  // cast shadow falls to the lower left (light from the upper right)
  subj.push(`<path d="M${x0 - 110} ${yb + 6} C${x0 - 70} ${yb - 12} ${x1 - 90} ${yb - 16} ${x1 - 10} ${yb - 2} C${x1 - 60} ${yb + 16} ${x0 - 50} ${yb + 22} ${x0 - 110} ${yb + 6} Z" fill="url(#stone-cast-g)"/>`);
  subj.push(`<use href="#stone-shape" fill="${P.stoneShade}"/>`);
  subj.push('<g clip-path="url(#stone-c)">');
  // lit copy shifted towards the light leaves a shadow crescent on the lower left
  subj.push(`<use href="#stone-shape" fill="${P.stone}" transform="translate(44 -11)"/>`);
  // the dome turns towards the sun: one built light plane on the upper right
  subj.push(`<path d="M${x0 + 96} ${yb - 200} L${x1 + 20} ${yb - 200} L${x1 + 20} ${yb - 64} C${x1 - 40} ${yb - 66} ${x0 + 150} ${yb - 108} ${x0 + 124} ${yb - 150} C${x0 + 116} ${yb - 160} ${x0 + 106} ${yb - 166} ${x0 + 96} ${yb - 168} Z" fill="${P.sun}" opacity="0.34"/>`);
  // one crack on the lit face, and a few pits
  subj.push(`<path d="M${x0 + 168} ${yb - 128} C${x0 + 160} ${yb - 108} ${x0 + 172} ${yb - 96} ${x0 + 164} ${yb - 74} C${x0 + 176} ${yb - 96} ${x0 + 164} ${yb - 110} ${x0 + 171} ${yb - 128} Z" fill="${P.stoneShade}" opacity="0.8"/>`);
  subj.push(`<g fill="${P.stoneShade}" opacity="0.45"><path d="${lens(x0 + 186, x0 + 196, yb - 60, 2.6)}"/><path d="${lens(x0 + 120, x0 + 128, yb - 112, 2.2)}"/><path d="${lens(x0 + 140, x0 + 152, yb - 34, 2.6)}"/></g>`);
  // ambient occlusion where the stone meets the ground
  subj.push(`<path d="${lens(x0 - 6, x1 - 10, yb + 2, 9)}" fill="${P.shadow}" opacity="0.3" style="mix-blend-mode:multiply"/>`);
  // moss on the dome, clipped to the stone so the silhouette stays a stone
  subj.push(foliage(x0 + 170, yb - 176, 50, 22, 71, { n: 14, flat: 0.1 }));
  subj.push(foliage(x0 + 104, yb - 160, 22, 9, 72, { n: 8, flat: 0.1, light: null }));
  subj.push('</g>');
  subj.push('</g>');
}
const sheet = readFileSync(SHEET, 'utf8');
const start = sheet.indexOf('<g id="pose-stand"');
const end = sheet.indexOf('\n', start);
if (start < 0 || end < 0) throw new Error('pose-stand not found in characters/vos.svg');
const pose = sheet.slice(start, end).trimEnd()
  .replace(/^<g id="pose-stand" transform="[^"]*">/, `<g id="vos" transform="translate(${VOS.x} ${VOS.y}) scale(${VOS.s})">`);
subj.push(`<!-- from characters/vos.svg#pose-stand (placed and scaled only) -->\n    ${pose}`);

// ── foreground: darker ground band, ferns, a flower, grass at the stone's foot ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="740" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 772 C50 762 120 772 180 790 C200 796 214 804 222 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 752 C560 750 512 766 486 788 C478 796 474 806 474 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push('<g id="fg-plants">');
fg.push(fern(-20, 812, 130, -36, 30, 31, P.grassAlt));
fg.push(fern(-10, 816, 96, -64, 18, 32, P.grass));
fg.push(`<g id="ferns-right">${fern(624, 806, 170, -150, -36, 33, P.grass)}${fern(612, 812, 128, -132, -28, 34, P.grassAlt)}</g>`);
fg.push(`<path d="${tuft(STONE.x0 + 8, STONE.yb + 6, 20, 35, 5) + tuft(STONE.x0 + 120, STONE.yb + 4, 14, 36, 4) + tuft(150, 806, 30, 37, 5) + tuft(396, 806, 26, 38, 5)}" fill="${P.grass}"/>`);
fg.push(`<g fill="${P.leafShade}"><path d="${stem(538, 790, 534, 742, 4, 2.2)}"/>${leaf(536, 770, 18, -30, 5)}</g>`);
fg.push(flower(534, 740, 10, 8, P.butter, P.butterShade, 39, 0.8));
fg.push('</g>');
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 3. Vos asks a big grey stone to be his friend. Light from the upper right, warm late morning. The text (HTML) covers y 40-250. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
  <style>
    #ferns-right { transform-box: fill-box; transform-origin: 100% 100%; animation: sway 6s ease-in-out infinite alternate; }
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
