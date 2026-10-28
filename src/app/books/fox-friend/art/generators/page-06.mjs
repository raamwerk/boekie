// Generator for src/app/books/fox-friend/art/page-06.svg
// Page 6: "Vos gaat zitten. Vos is een beetje verdrietig."
// Close shot at dusk: Vos sits sadly on a wide beech stump, facing left/down (hesitating, away from the page turn).
// Dusk key (style guide, page 6 exception): sky #c9c2d6 -> #e6d9cf, lilac haze #d9d0dc, everything one value step lower,
// no sun shafts; Vos is the only warm thing. The text (HTML) covers y 40-250. Facing page 7 sits on the right of the spine.
// Forest helpers copied from page-03.mjs / cover.mjs (with the trunk()/foliage() clip fix), re-keyed for dusk.
// Vos comes from vosPose('sit-sad') in vos.mjs, placed with a transform only.
import { writeFileSync } from 'node:fs';
import { vosPose } from './vos.mjs';

const OUT = process.argv[2] ?? new URL('../page-06.svg', import.meta.url);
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

// ── palette (style guide; dusk key for page 6) ──
const P = {
  skyTop: '#c9c2d6', skyLow: '#e6d9cf', haze: '#d9d0dc',
  far: '#cdd4bb', farShade: '#bcc6b4',
  midTrunk: '#b3a496', midTrunkShade: '#958590', barkMark: '#7d6b72',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkMid: '#6e5b5a', barkDark: '#433848', stumpShade: '#564553', rings: '#c9b49a',
  groundShade: '#8e9468', fgTop: '#7f8a60', fgLow: '#5f7458',
  grass: '#4f6f5c', grassLight: '#7d9a6a', grassAlt: '#5d7d64',
  shadow: '#5b4f7a', contact: '#3a3350',
};

const defs = [];
let uid = 0;

// ── shared forest helpers (copied from page-03.mjs / cover.mjs) ──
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
const HORIZON = 612; // close shot: a little lower than pages 2-3 (600)
const STUMP = { cx: 304, cy: 660, rx: 176, ry: 30, yb: 744 };
const VOS = { x: 284, y: 668, s: 1.68 }; // feet of Vos on the stump's cut top

// ── background: dusk sky, far trunks, far bushes, lilac haze (no sun shafts) ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.35"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.38" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.45"/><stop offset="0.82" stop-color="${P.haze}" stop-opacity="0.1"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="440" x2="0" y2="650" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.72" stop-color="${P.haze}" stop-opacity="0.8"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`);
bg.push('<g id="far-trunks">');
[[18, 8, 606], [104, 6, 610], [176, 9, 608], [246, 6, 611], [338, 8, 607], [410, 6, 610], [476, 9, 606], [566, 7, 609]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 80 + i, { fill: P.midTrunkShade, shadeColour: P.barkMark, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[40, 608, 86, 24], [196, 612, 92, 22], [356, 607, 84, 26], [500, 611, 90, 24]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 140 + i, { base: P.farShade, shade: P.leafShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push(`<rect y="440" width="600" height="210" fill="url(#horizon-haze)"/>`);

// ── midground: ground, mid trunks, undergrowth ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundShade}"/><stop offset="0.55" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C100 ${HORIZON - 5} 220 ${HORIZON - 1} 320 ${HORIZON + 2} C430 ${HORIZON + 5} 530 ${HORIZON - 3} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunkShade, shadeColour: P.barkMark, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed, P.barkDark)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, w * 0.24)}" fill="${P.shadow}" opacity="0.35"/></g>`;
mid.push(midTree('tree-mid-left', 50, 650, 40, 9));
mid.push(midTree('tree-mid-back', 452, 628, 18, 12));
mid.push(midTree('tree-mid-right', 566, 642, 30, 14));
mid.push(foliage(30, 646, 84, 24, 43, { base: P.leafShade, shade: P.grassAlt, light: null, n: 30, flat: 0.9 }));
mid.push(foliage(560, 640, 80, 24, 44, { base: P.leafShade, shade: P.grassAlt, light: null, n: 30, flat: 0.9 }));
mid.push(`<path d="${tuft(150, 690, 12, 23) + tuft(540, 700, 13, 25) + tuft(440, 668, 9, 27, 4)}" fill="${P.grassAlt}"/>`);
// dusk falls over the wood floor: one value step lower, cooler towards the viewer
defs.push(`<linearGradient id="dusk-low" x1="0" y1="560" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.shadow}" stop-opacity="0"/><stop offset="1" stop-color="${P.shadow}" stop-opacity="0.36"/></linearGradient>`);
defs.push(`<linearGradient id="ground-haze" x1="0" y1="600" x2="0" y2="720" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0.7"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
mid.push(`<rect y="600" width="600" height="120" fill="url(#ground-haze)"/>`);
mid.push(`<rect y="560" width="600" height="240" fill="url(#dusk-low)" style="mix-blend-mode:multiply"/>`);

// ── subject: the stump and Vos ──
const subj = [];
{
  const { cx, cy, rx, ry, yb } = STUMP;
  const L = cx - rx, R = cx + rx;
  // body: slightly flaring sides, root flares spreading onto the ground, a curved base
  const body = `M${L + 2} ${cy} C${L - 2} ${cy + 40} ${L - 6} ${yb - 36} ${L - 18} ${yb - 12} C${L - 36} ${yb - 2} ${L - 62} ${yb + 2} ${L - 80} ${yb + 10} C${L - 48} ${yb + 16} ${L - 14} ${yb + 14} ${L + 20} ${yb + 16} C${L + 60} ${yb + 20} ${cx - 90} ${yb + 30} ${cx - 60} ${yb + 34} C${cx - 30} ${yb + 38} ${cx + 40} ${yb + 32} ${cx + 90} ${yb + 28} C${R - 50} ${yb + 24} ${R - 10} ${yb + 20} ${R + 18} ${yb + 12} C${R + 34} ${yb + 10} ${R + 50} ${yb + 8} ${R + 58} ${yb + 2} C${R + 36} ${yb - 6} ${R + 14} ${yb - 16} ${R + 8} ${yb - 34} C${R + 2} ${yb - 60} ${R + 2} ${cy + 40} ${R - 2} ${cy} Z`;
  defs.push(`<path id="stump-body" d="${body}"/><clipPath id="stump-body-c"><use href="#stump-body"/></clipPath>`);
  defs.push(`<radialGradient id="stump-cast-g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx - 50} ${yb + 26}) scale(${rx + 90} 22)"><stop offset="0" stop-color="${P.contact}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${P.contact}" stop-opacity="0.2"/><stop offset="1" stop-color="${P.contact}" stop-opacity="0"/></radialGradient>`);
  subj.push('<g id="stump">');
  // contact and cast shadow on the forest floor, falling a little to the left
  subj.push(`<path d="${lens(L - 130, R + 50, yb + 26, 16)}" fill="url(#stump-cast-g)"/>`);
  subj.push(`<use href="#stump-body" fill="${P.stumpShade}"/>`);
  subj.push('<g clip-path="url(#stump-body-c)">');
  // lit copy shifted towards the light (upper right) leaves the shade on the left and along the base
  subj.push(`<use href="#stump-body" fill="${P.bark}" transform="translate(54 -10)"/>`);
  // bark furrows: a few long tapering strips at irregular spacing, bowing outwards towards the sides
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
  // dusk cools the bark: Vos stays the only warm thing
  subj.push(`<rect x="${L - 90}" y="${cy - 10}" width="${rx * 2 + 160}" height="${yb - cy + 60}" fill="${P.shadow}" opacity="0.22" style="mix-blend-mode:multiply"/>`);
  // ambient occlusion along the base, where the stump meets the ground
  subj.push(`<path d="${lens(L - 60, R + 30, yb + 30, 12)}" fill="${P.shadow}" opacity="0.3" style="mix-blend-mode:multiply"/>`);
  subj.push('</g>');
  // cut top: bark rim, then the wood inset, with growth rings off centre and two cracks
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
    // radial cracks from the heart towards the rim
    subj.push(`<path d="M${rc[0] - 4} ${rc[1]} L${L + 30} ${cy + 8} L${rc[0] - 4} ${rc[1] + 2.4} Z M${rc[0] + 6} ${rc[1] + 1} L${cx + 60} ${cy + ry} L${rc[0] + 8} ${rc[1] - 1} Z" fill="${P.barkMid}" opacity="0.55"/>`);
    // the far half of the cut face is a touch darker: the dusk sky lights it evenly, the rim shades it
    subj.push(`<path d="${ovalD(cx + 3, cy - ry * 0.95, rx * 1.1, ry * 0.7, 9, 0.02)}" fill="${P.shadow}" opacity="0.14" style="mix-blend-mode:multiply"/>`);
    subj.push(`<use href="#stump-wood" fill="${P.shadow}" opacity="0.12" style="mix-blend-mode:multiply"/>`);
  }
  subj.push('</g>');
  subj.push('</g>');
}
subj.push(`<!-- from characters/vos.svg#pose-sit-sad (placed and scaled only) -->`);
subj.push(`<g id="vos" transform="translate(${VOS.x} ${VOS.y}) scale(${VOS.s})">${vosPose('sit-sad')}</g>`);

// ── foreground: darker corners, ferns and tufts at the stump's foot ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="740" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 760 C40 754 86 766 112 790 L118 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 770 C574 766 540 780 524 800 L520 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push(`<g id="ferns-left">${fern(-24, 814, 200, -30, 40, 31, P.grass)}${fern(-14, 820, 150, -52, 28, 32, P.grassAlt)}</g>`);
fg.push(`<g id="ferns-right">${fern(628, 810, 160, -150, -30, 33, P.grassAlt)}${fern(616, 818, 120, -128, -20, 34, P.grass)}</g>`);
fg.push(`<path d="${tuft(STUMP.cx - STUMP.rx - 40, STUMP.yb + 18, 18, 35, 5) + tuft(STUMP.cx + 40, STUMP.yb + 30, 16, 36, 4) + tuft(STUMP.cx + STUMP.rx + 50, STUMP.yb + 16, 15, 37, 4)}" fill="${P.grass}"/>`);
// dusk veil over the lower picture, Vos included: the gloom rises from the ground, so he sits in shadow-heavy light
defs.push(`<linearGradient id="dusk-veil-g" x1="0" y1="540" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.shadow}" stop-opacity="0"/><stop offset="1" stop-color="${P.shadow}" stop-opacity="0.36"/></linearGradient>`);
fg.push(`<rect id="dusk-veil" y="540" width="600" height="260" fill="url(#dusk-veil-g)" style="mix-blend-mode:multiply"/>`);
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 6. Close shot at dusk: Vos sits sadly on a tree stump, facing left. Dusk key, dim light from the upper right, no sun shafts. The text (HTML) covers y 40-250. -->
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
