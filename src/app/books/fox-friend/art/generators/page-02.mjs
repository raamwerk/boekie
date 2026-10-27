// Generator for src/app/books/fox-friend/art/page-02.svg
// Page 2: "'Wil jij mijn vriendje zijn?' vraagt Vos aan de boom. De boom zegt niks."
// Medium shot from a low angle: Vos (left third, facing right) looks hopefully up at one big beech whose low branch
// arches over him. The trunk dissolves into the haze above the branch, so the text card (y 40-250) stays calm.
// Facing page 3 (the stone): horizon at y 600, same morning key, Vos facing right; the spine side (right edge) stays quiet.
// Forest helpers copied from cover.mjs; Vos is copied from characters/vos.svg#pose-look-up at generation time.
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../page-02.svg', import.meta.url);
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

// ── page-2 helpers: the big beech's branch and leaf sprays ──
const qb = (p0, p1, p2, t) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
const qbTan = (p0, p1, p2, t) => [0, 1].map((k) => 2 * (1 - t) * (p1[k] - p0[k]) + 2 * t * (p2[k] - p1[k]));
// A tapering limb along a quadratic curve, from width w0 to w1 (outline as one closed path).
function limbD(p0, p1, p2, w0, w1, steps = 8) {
  const L = [], R = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = qb(p0, p1, p2, t), tg = qbTan(p0, p1, p2, t);
    const n = Math.hypot(tg[0], tg[1]), w = (w0 + (w1 - w0) * t) / 2;
    const nx = -tg[1] / n, ny = tg[0] / n;
    L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
  }
  const pts = [...L, ...R.reverse()];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  // smooth through the points with Catmull-Rom converted to cubic Béziers
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], e = pts[Math.min(i + 2, pts.length - 1)];
    if (i === steps) { d += ` L${f(c[0])} ${f(c[1])}`; continue; }
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}
// Beech leaf pointing along +x from the origin: a pointed oval, fuller towards the stalk, slightly asymmetric.
const beechD = (len, w) => `M0 0 C${f(len * 0.12)} ${f(-w * 0.9)} ${f(len * 0.6)} ${f(-w * 1.05)} ${f(len)} ${f(-w * 0.08)} C${f(len * 0.62)} ${f(w * 0.85)} ${f(len * 0.16)} ${f(w * 0.8)} 0 0 Z`;
// A spray: a thin twig from (x,y) along angle `ang` (degrees, 0 = right, 90 = down) with alternating leaves that
// droop under their own weight. Leaves on the lit (upper-right) side are lighter, the lower-left ones darker.
function spray(id, x, y, ang, len, seed, c = {}) {
  const r = rng(seed);
  const n = c.n ?? 7;
  const a0 = (ang * Math.PI) / 180;
  const bend = c.bend ?? 18;
  const p0 = [x, y], p2 = [x + Math.cos(a0) * len, y + Math.sin(a0) * len];
  const p1 = [(x + p2[0]) / 2 - Math.sin(a0) * bend * -1, (y + p2[1]) / 2 + Math.abs(Math.cos(a0)) * bend];
  let back = '', front = '';
  const box = [p0, p2];
  const reach = (p, a, L) => { const k = (a * Math.PI) / 180; box.push([p[0] + Math.cos(k) * L, p[1] + Math.sin(k) * L], [p[0] + Math.cos(k) * L * 0.5 - Math.sin(k) * L * 0.36, p[1] + Math.sin(k) * L * 0.5 + Math.cos(k) * L * 0.36], [p[0] + Math.cos(k) * L * 0.5 + Math.sin(k) * L * 0.36, p[1] + Math.sin(k) * L * 0.5 - Math.cos(k) * L * 0.36]); };
  for (let i = 0; i < n; i++) {
    const t = 0.18 + (i / (n - 1)) * 0.82;
    const p = qb(p0, p1, p2, t), tg = qbTan(p0, p1, p2, t);
    const ta = (Math.atan2(tg[1], tg[0]) * 180) / Math.PI;
    const side = i % 2 ? 1 : -1;
    const L = (c.leaf ?? 22) * (0.75 + r() * 0.4) * (i === n - 1 ? 0.9 : 1);
    let la = ta + side * (38 + r() * 22);
    // droop: pull the leaf angle towards straight down
    la = la + (90 - la) * (c.droop ?? 0.35);
    const ld = ((la % 360) + 360) % 360;
    const up = ld > 230 || ld < 35; // pointing up or right: towards the light
    const col = c.shade ? P.leafShade : up ? P.leafLight : ld > 100 && ld < 200 && r() < 0.65 ? P.leafShade : P.leaf;
    const path = `<path transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(la)})" d="${beechD(L, L * 0.36)}" fill="${col}"/>`;
    if (col === P.leafShade) back += path; else front += path;
    reach(p, la, L);
  }
  // last leaf at the tip, along the twig
  const tg = qbTan(p0, p1, p2, 1);
  const ta = (Math.atan2(tg[1], tg[0]) * 180) / Math.PI;
  front += `<path transform="translate(${f(p2[0])} ${f(p2[1])}) rotate(${f(ta + (90 - ta) * 0.2)})" d="${beechD((c.leaf ?? 22) * 0.95, (c.leaf ?? 22) * 0.34)}" fill="${P.leaf}"/>`;
  reach(p2, ta + (90 - ta) * 0.2, (c.leaf ?? 22) * 0.95);
  const twig = limbD(p0, p1, p2, c.w ?? 3, 1);
  // sway around the twig's base: its position inside the spray's bounding box, for transform-box: fill-box
  const xs = box.map((q) => q[0]), ys = box.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  if (y0 < 262) console.warn(`${id}: leaves reach y ${f(y0)}, above the text-zone limit`);
  const o = `${Math.round(((x - x0) / (x1 - x0)) * 100)}% ${Math.round(((y - y0) / (y1 - y0)) * 100)}%`;
  return `<g id="${id}" class="spray" style="transform-origin: ${o}">${back}<path d="${twig}" fill="${P.barkMid}"/>${front}</g>`;
}

// ── composition ──
const VOS = { x: 196, y: 734, s: 1.3 }; // feet of Vos on the forest floor
const HORIZON = 600; // shared with page 3
const TREE = { x: 452, yBase: 716, w: 118, wTop: 78, lean: -16 }; // the big beech (trunk 86-118 wide)
const BR = { p0: [422, 404], p1: [320, 326], p2: [190, 308] }; // the low branch (trunk to tip)

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shafts ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="590" cy="90" r="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.65" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.8" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="430" x2="0" y2="630" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.7" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="560" y1="0" x2="160" y2="740" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
// low angle: the far trunks lean slightly in towards the top of the page
[[30, 7, 596, 3], [128, 9, 594, 2], [262, 6, 598, 1], [340, 8, 596, -1], [530, 7, 598, -2], [584, 6, 596, -3]].forEach(([x, w, yb, lean], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 60 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade', lean }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[30, 594, 76, 26], [170, 600, 84, 24], [300, 596, 70, 22], [430, 598, 86, 28], [580, 592, 72, 30]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 120 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="430" width="600" height="200" fill="url(#horizon-haze)"/>');
bg.push('<path id="sun-shaft" d="M470 -10 L380 -10 L120 730 L250 730 Z" fill="url(#shaft)" opacity="0.75"/>');
bg.push('<path id="sun-shaft-thin" d="M600 60 L578 40 L470 640 L500 640 Z" fill="url(#shaft)" opacity="0.45"/>');

// ── midground: ground, light pool, path, mid trunks, bushes, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(${VOS.x + 10} ${VOS.y - 4}) scale(230 64)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C90 ${HORIZON - 6} 210 ${HORIZON - 4} 310 ${HORIZON} C420 ${HORIZON + 5} 520 ${HORIZON - 4} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect y="600" width="600" height="210" fill="url(#light-pool)"/>');
mid.push(`<path id="path" d="M150 812 C176 780 230 762 300 750 C350 742 352 724 318 706 C290 690 252 662 236 626 L250 626 C270 658 312 684 344 700 C384 722 376 752 322 768 C262 786 220 800 204 812 Z" fill="${P.groundLight}" opacity="0.55"/>`);
mid.push(midTree('tree-mid-left', 54, 632, 26, 9));
mid.push(midTree('tree-mid-right', 578, 628, 22, 8));
mid.push(foliage(70, 638, 80, 26, 43, { n: 30, flat: 0.9 }));
mid.push(foliage(566, 636, 60, 22, 44, { n: 26, flat: 0.9 }));
{
  let d = '';
  [[96, 706, 10, 25], [262, 680, 8, -40], [548, 700, 10, 70], [30, 744, 9, 140], [372, 776, 10, 165]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(40, 92, 676, 7)}"/><path d="${lens(120, 186, 768, 9)}"/><path d="${lens(520, 566, 664, 6)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(118, 676, 116, 656, 2, 1.6) + stem(130, 672, 134, 660, -2, 1.6) + stem(554, 690, 557, 674, 2, 1.6)}"/></g>`);
mid.push(flower(116, 654, 6.5, -8, P.rose, P.roseShade, 1));
mid.push(flower(134, 659, 5, 10, P.butter, P.butterShade, 2));
mid.push(flower(557, 673, 5.5, 6, P.rose, P.roseShade, 3));
mid.push(`<path d="${tuft(40, 700, 15, 3) + tuft(220, 652, 10, 4) + tuft(300, 690, 13, 5) + tuft(520, 688, 15, 6) + tuft(170, 640, 9, 15, 4) + tuft(80, 770, 13, 16, 4)}" fill="${P.grassLight}"/>`);

// ── subject: the big beech (behind) and Vos (front) ──
const subj = [];
defs.push(`<linearGradient id="near-fade" x1="0" y1="0" x2="0" y2="470" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.36" stop-color="${P.haze}" stop-opacity="0.97"/><stop offset="0.56" stop-color="${P.haze}" stop-opacity="0.82"/><stop offset="0.74" stop-color="${P.haze}" stop-opacity="0.35"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<radialGradient id="tree-ao" cx="0" cy="0" r="1" gradientTransform="translate(${TREE.x - 30} ${TREE.yBase + 2}) scale(150 16)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.contact}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${P.contact}" stop-opacity="0.22"/><stop offset="1" stop-color="${P.contact}" stop-opacity="0"/></radialGradient>`);
{
  const t = TREE;
  const g = [];
  // soft contact shadow under the roots, pushed a little to the left (light from the upper right)
  g.push(`<path d="${lens(t.x - 200, t.x + 150, t.yBase + 4, 18)}" fill="url(#tree-ao)"/>`);
  // the trunk: one built outline with a slight lean, two root buttresses that sink into the ground and a rounded root foot
  const L = t.x - t.w / 2, R = t.x + t.w / 2, yb = t.yBase;
  const tl = L + t.lean + (t.w - t.wTop) / 2, tr = R + t.lean - (t.w - t.wTop) / 2;
  const d = `M${f(tl)} -20 C${f(tl + 2)} 160 ${f(L - 4)} 420 ${f(L)} 600 C${f(L + 1)} 640 ${f(L - 8)} 668 ${f(L - 30)} 690 C${f(L - 54)} 700 ${f(L - 82)} 702 ${f(L - 100)} 706 C${f(L - 114)} 709 ${f(L - 112)} ${f(yb + 8)} ${f(L - 96)} ${f(yb + 8)} C${f(L - 60)} ${f(yb + 8)} ${f(L - 30)} ${f(yb + 2)} ${f(L - 4)} ${f(yb + 4)} C${f(L + 14)} ${f(yb - 6)} ${f(L + 30)} ${f(yb - 4)} ${f(t.x + 2)} ${f(yb + 6)} C${f(t.x + 26)} ${f(yb + 2)} ${f(R + 20)} ${f(yb + 4)} ${f(R + 60)} ${f(yb + 6)} C${f(R + 76)} ${f(yb + 7)} ${f(R + 80)} ${f(yb + 2)} ${f(R + 68)} ${f(yb - 4)} C${f(R + 36)} ${f(yb - 14)} ${f(R + 6)} 668 ${f(R)} 620 C${f(R - 4)} 440 ${f(tr + 4)} 180 ${f(tr)} -20 Z`;
  defs.push(`<path id="big-trunk" d="${d}"/><clipPath id="big-trunk-c"><use href="#big-trunk"/></clipPath>`);
  // bark details inside the trunk clip: shade side, beech "eyes" (old branch scars), the wrinkled collar above the
  // branch, a few lenticel marks, and ambient occlusion where the roots meet the ground
  const scar = (x, y, w, h) => `M${f(x - w)} ${f(y)} C${f(x - w * 0.5)} ${f(y - h)} ${f(x + w * 0.5)} ${f(y - h)} ${f(x + w)} ${f(y)} C${f(x + w * 0.5)} ${f(y + h * 0.7)} ${f(x - w * 0.5)} ${f(y + h * 0.7)} ${f(x - w)} ${f(y)} Z`;
  const collar = (x, y, w, k) => `M${f(x - w)} ${f(y + k)} C${f(x - w * 0.5)} ${f(y - 3)} ${f(x + w * 0.2)} ${f(y - 6)} ${f(x + w)} ${f(y - 2)} C${f(x + w * 0.2)} ${f(y - 3)} ${f(x - w * 0.5)} ${f(y)} ${f(x - w)} ${f(y + k)} Z`;
  const r = rng(77);
  let marks = '';
  for (let i = 0; i < 9; i++) {
    const y = 470 + r() * 210, x = t.x - 20 + r() * 64, l = 5 + r() * 9;
    marks += scar(x, y, l, 2.2);
  }
  defs.push(`<linearGradient id="root-ao" x1="0" y1="${yb - 50}" x2="0" y2="${yb + 8}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.shadow}" stop-opacity="0"/><stop offset="1" stop-color="${P.shadow}" stop-opacity="0.55"/></linearGradient>`);
  const inside = [
    `<use href="#big-trunk" fill="${P.barkMid}" transform="translate(${f(-t.w * 0.46)} 0)"/>`,
    `<path d="${marks}" fill="${P.barkMark}" opacity="0.5"/>`,
    `<path d="${scar(t.x + 14, 560, 16, 7)} ${scar(t.x - 30, 508, 12, 5)}" fill="${P.barkDark}" opacity="0.55"/>`,
    `<path d="${collar(BR.p0[0] + 8, BR.p0[1] - 22, 26, 6)} ${collar(BR.p0[0] + 10, BR.p0[1] - 32, 20, 5)}" fill="${P.barkDark}" opacity="0.4"/>`,
    `<rect x="${f(L - 120)}" y="${f(yb - 50)}" width="${f(t.w + 240)}" height="60" fill="url(#root-ao)" style="mix-blend-mode:multiply"/>`,
  ].join('');
  // the low branch: a tapering limb with a shade crescent on its underside. It is drawn before the trunk, so it grows
  // out of the bark instead of ending on top of it; the leaf sprays hang from it and sway gently.
  const brD = limbD(BR.p0, BR.p1, BR.p2, 32, 2.5, 10);
  defs.push(`<path id="branch-shape" d="${brD}"/><clipPath id="branch-c"><use href="#branch-shape"/></clipPath>`);
  // sprays behind the branch first (further from the viewer, in shade)
  g.push(spray('spray-back-1', 304, 346, -124, 40, 31, { n: 5, leaf: 22, droop: 0.1, shade: true }));
  g.push(spray('spray-back-2', 238, 326, -150, 30, 32, { n: 4, leaf: 21, droop: 0.1, shade: true }));
  // a side twig towards the upper left, so the branch does not end as one plain stick
  g.push(`<path d="${limbD([252, 324], [230, 312], [218, 294], 8, 2)}" fill="${P.barkMid}"/>`);
  g.push(`<g id="branch"><use href="#branch-shape" fill="${P.barkMid}"/><g clip-path="url(#branch-c)"><use href="#branch-shape" fill="${P.bark}" transform="translate(3 -7)"/></g></g>`);
  g.push(`<use href="#big-trunk" fill="${P.bark}"/><g clip-path="url(#big-trunk-c)">${inside}</g>`);
  const sp = [
    ['spray-1', 194, 310, 160, 48, 11, { n: 7, leaf: 25 }],
    ['spray-2', 218, 294, -168, 34, 12, { n: 5, leaf: 22, droop: 0.15 }],
    ['spray-3', 226, 316, 128, 22, 13, { n: 4, leaf: 21, bend: 4, droop: 0.2 }],
    ['spray-4', 272, 326, -112, 32, 14, { n: 5, leaf: 23, droop: 0.12 }],
    ['spray-5', 290, 332, 84, 28, 15, { n: 5, leaf: 24, bend: 6 }],
    ['spray-6', 336, 350, 62, 50, 16, { n: 7, leaf: 26, bend: 8 }],
    ['spray-7', 356, 362, -72, 40, 17, { n: 6, leaf: 25, droop: 0.12 }],
    ['spray-8', 382, 384, 102, 46, 18, { n: 6, leaf: 25, bend: 6 }],
  ];
  for (const [id, x, y, a, l, s, c] of sp) g.push(spray(id, x, y, a, l, s, c));
  // the trunk dissolves into the morning haze above the branch, so the text card stays calm
  g.push(`<use href="#big-trunk" fill="url(#near-fade)"/>`);
  subj.push(`<g id="big-tree">${g.join('')}</g>`);
}

// Vos, copied from the approved model sheet (pose group unchanged except for its transform)
const sheet = readFileSync(SHEET, 'utf8');
const start = sheet.indexOf('<g id="pose-look-up"');
const end = sheet.indexOf('\n', start);
if (start < 0 || end < 0) throw new Error('pose-look-up not found in characters/vos.svg');
const pose = sheet.slice(start, end).trimEnd()
  .replace(/^<g id="pose-look-up" transform="[^"]*">/, `<g id="vos" transform="translate(${VOS.x} ${VOS.y}) scale(${VOS.s})">`);
subj.push(`<!-- from characters/vos.svg#pose-look-up (placed and scaled only) -->\n    ${pose}`);

// ── foreground: darker ground band, ferns at the tree roots and bottom left, a flower ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="744" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 778 C40 770 90 778 130 792 C146 798 156 806 160 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 752 C560 752 500 766 462 786 C450 794 444 804 442 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push('<g id="fg-plants">');
fg.push(fern(-20, 810, 120, -30, 26, 21, P.grassAlt));
fg.push(fern(-10, 816, 84, -58, 16, 22, P.grass));
fg.push(`<g id="ferns-right">${fern(624, 806, 170, -150, -36, 26, P.grass)}${fern(612, 812, 128, -132, -28, 23, P.grassAlt)}${fern(560, 822, 96, -104, -16, 24, P.grassAlt)}</g>`);
fg.push(`<path d="${tuft(352, 726, 22, 31, 5) + tuft(440, 728, 18, 32, 4) + tuft(520, 727, 24, 33, 6) + tuft(586, 724, 20, 34, 4)}" fill="${P.grassAlt}"/>`);
fg.push(`<path d="${tuft(400, 806, 34, 8, 6) + tuft(60, 806, 26, 10, 5)}" fill="${P.grass}"/>`);
fg.push(`<g fill="${P.leafShade}"><path d="${stem(342, 808, 348, 756, -5, 2.4)}"/>${leaf(345, 786, 20, -30, 6)}</g>`);
fg.push(flower(348, 753, 11, 8, P.butter, P.butterShade, 5, 0.8));
fg.push('</g>');

// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 2. Light from the upper right, warm late morning. The text card (HTML) covers y 40-250. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
  <style>
    .spray { transform-box: fill-box; animation: sway 6s ease-in-out infinite alternate; }
    .spray:nth-of-type(2n) { animation-delay: -3s; }
    #ferns-right { transform-box: fill-box; transform-origin: 100% 100%; animation: sway 6s ease-in-out -3s infinite alternate; }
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
