// Generator for fox-friend style sample. Writes the SVG into the book's art folder.
import { writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../characters/style-sample.svg', import.meta.url);
const f = (n) => (Math.round(n * 10) / 10).toString();

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── palette ──
const P = {
  skyTop: '#f5ead0', skyLow: '#e6e2c4', sun: '#fff3d4',
  far: '#cdd4bb', farShade: '#bcc6b4', farTrunk: '#bdbfa6',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkShade: '#5c4a58', barkDark: '#433848',
  ground: '#b3ad74', groundShade: '#8e9468', groundLight: '#d8cd92',
  grass: '#4f6f5c', grassLight: '#7d9a6a',
  fox: '#e2702c', foxShade: '#b0493c', foxLight: '#f6a25a',
  cream: '#f6e8d2', creamShade: '#cdb9bf',
  foxDark: '#3d2b35', dark: '#2e2a38', light: '#fbf4e6',
  rose: '#e48f8a', roseShade: '#b5677a', butter: '#f1cf6e', butterShade: '#c99a5e',
  shadow: '#5b4f7a',
};

const defs = [];
let uid = 0;

// Leafy clump: irregular lobed mass. Returns path d.
function clumpD(cx, cy, rx, ry, n, seed, flat = 0.5) {
  const r = rng(seed);
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + (r() - 0.5) * (Math.PI / n) * 0.8;
    const s = 0.84 + r() * 0.1;
    let y = Math.sin(a) * ry * s;
    if (y > 0) y *= 1 - flat * 0.35;
    pts.push([cx + Math.cos(a) * rx * s, cy + y, a]);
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

// A foliage mass with shadow crescent (lower left) and light clusters (upper right).
function foliage(cx, cy, rx, ry, seed, c = {}) {
  const base = c.base ?? P.leaf, shade = c.shade ?? P.leafShade, light = c.light ?? P.leafLight;
  const id = `fol-${++uid}`;
  const d = clumpD(cx, cy, rx, ry, c.n ?? Math.round(10 + (rx + ry) / 9), seed, c.flat ?? 0.5);
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  const sx = rx * 0.16, sy = ry * 0.26;
  let g = `<use href="#${id}" fill="${shade}"/>`;
  g += `<use href="#${id}" fill="${base}" transform="translate(${f(sx)} ${f(-sy)})" clip-path="url(#${id}-c)"/>`;
  if (light) {
    g += `<path d="${clumpD(cx + rx * 0.32, cy - ry * 0.4, rx * 0.34, ry * 0.3, 11, seed + 7, 0.6)}" fill="${light}" clip-path="url(#${id}-c)"/>`;
  }
  return g;
}

// Tapered trunk with root flare; light from the right, shade strip on the left.
function trunk(x, yBase, yTop, wBase, wTop, seed, c = {}) {
  const r = rng(seed);
  const lean = (r() - 0.5) * 10;
  const xl = x - wBase / 2, xr = x + wBase / 2;
  const tl = x + lean - wTop / 2, tr = x + lean + wTop / 2;
  const flare = wBase * 0.45;
  const d = `M${f(xl - flare)} ${f(yBase)} C${f(xl - 2)} ${f(yBase - 8)} ${f(xl)} ${f(yBase - 30)} ${f(xl + 1)} ${f(yBase - 60)} C${f(xl + 3)} ${f((yBase + yTop) / 2)} ${f(tl)} ${f(yTop + 60)} ${f(tl)} ${f(yTop)} L${f(tr)} ${f(yTop)} C${f(tr)} ${f(yTop + 60)} ${f(xr - 3)} ${f((yBase + yTop) / 2)} ${f(xr - 1)} ${f(yBase - 60)} C${f(xr)} ${f(yBase - 30)} ${f(xr + 2)} ${f(yBase - 8)} ${f(xr + flare)} ${f(yBase)} Z`;
  const id = `trunk-${++uid}`;
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  let g = `<use href="#${id}" fill="${c.fill ?? P.bark}"/>`;
  if (c.shade !== false) {
    g += `<use href="#${id}" fill="${c.shadeColour ?? P.barkShade}" transform="translate(${f(-wBase * 0.42)} 0)" clip-path="url(#${id}-c)"/>`;
  }
  if (c.fade) g += `<use href="#${id}" fill="url(#${c.fade})"/>`;
  return g;
}

// Tapered grass blade from (x,y), height h, lean dx.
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

// Five-petal flower head at (x,y), radius rad, tilt (vertical squash for perspective).
function flower(x, y, rad, rot, col, shade, seed, squash = 0.75) {
  const r = rng(seed);
  let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(1 ${squash})">`;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 360 + r() * 12;
    const L = rad * (0.9 + r() * 0.2), W = rad * 0.55;
    const d = `M0 0 C${f(W * 0.9)} ${f(-L * 0.2)} ${f(W)} ${f(-L * 0.85)} 0 ${f(-L)} C${f(-W)} ${f(-L * 0.85)} ${f(-W * 0.9)} ${f(-L * 0.2)} 0 0 Z`;
    // petals pointing down-left (away from light) take the shade colour
    const ang = ((a % 360) + 360) % 360;
    const fill = ang > 150 && ang < 290 ? shade : col;
    g += `<path transform="rotate(${f(a)})" d="${d}" fill="${fill}"/>`;
  }
  g += `<path d="M${f(-rad * 0.28)} 0 C${f(-rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} 0 C${f(rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} 0 Z" fill="${col === P.butter ? '#d98a4a' : P.butter}"/>`;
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
  let d = `M-2 0 Q${f(len * 0.5)} ${f(-curl)} ${f(len)} ${f(-curl * 0.4)} Q${f(len * 0.5)} ${f(-curl + 3)} 2 0 Z`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = len * t, py = -curl * (2 * t * (1 - t)) * 2 * 0.5 - curl * 0.4 * t * t; // approx along curve
    const l = len * 0.26 * (1 - t * 0.8) * (0.9 + r() * 0.2);
    for (const side of [-1, 1]) {
      const a = side * (62 - t * 20);
      d += ` M${f(px)} ${f(py)} l0 0`;
      g += `<path transform="translate(${f(px)} ${f(py)}) rotate(${f(-a)})" d="M0 -2 C${f(l * 0.3)} -5 ${f(l * 0.8)} -3 ${f(l)} 0 C${f(l * 0.8)} 3 ${f(l * 0.3)} 5 0 2 Z"/>`;
    }
  }
  return g + `<path d="${d}"/></g>`;
}

// translate absolute path data (M/C/L/Z with coordinate pairs only)
function shift(d, dx, dy) {
  return d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${f(+x + dx)} ${f(+y + dy)}`);
}
const SHAPES = {};
function shape(id, d) {
  SHAPES[id] = d;
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-clip"><use href="#${id}"/></clipPath>`);
}
// A lit form: light rim on the upper right, base, shadow crescent on the lower left (hue-shifted colour).
function form(id, base, shade, light, sh = [4, -9], li = [-2.5, 3]) {
  const d = SHAPES[id];
  return `<use href="#${id}" fill="${light}"/>` +
    `<use href="#${id}" fill="${base}" transform="translate(${li[0]} ${li[1]})" clip-path="url(#${id}-clip)"/>` +
    `<path d="${d} ${shift(d, sh[0], sh[1])}" fill-rule="evenodd" fill="${shade}" clip-path="url(#${id}-clip)"/>`;
}
const mul = (d, o = 0.4) => `<path d="${d}" fill="${P.shadow}" opacity="${o}" style="mix-blend-mode:multiply"/>`;

// ── Fox ──
// crescent = the part of a shape not covered by itself shifted towards the light (lower-left side)
const crescent = (id, dx, dy) => `${SHAPES[id]} ${shift(SHAPES[id], dx, dy)}`;
function fox() {
  shape('fox-tail', 'M-62 -96 C-90 -106 -120 -104 -140 -122 C-152 -132 -158 -146 -164 -158 C-166 -162 -168 -165 -171 -168 C-182 -150 -184 -124 -172 -100 C-158 -74 -120 -58 -90 -60 C-78 -60 -68 -64 -62 -70 Z');
  shape('fox-body', 'M54 -136 C64 -120 66 -96 60 -64 C56 -50 46 -42 32 -42 C16 -44 0 -50 -16 -46 C-32 -42 -54 -46 -62 -60 C-68 -72 -66 -94 -50 -104 C-38 -110 -20 -108 -4 -110 C8 -112 14 -118 20 -130 C28 -144 46 -146 54 -136 Z');
  shape('fox-legs', 'M22 -70 C34 -64 40 -46 38 -22 C37 -12 39 -6 43 -4 C49 -2 51 3 44 4 L29 4 C23 4 22 0 23 -6 C25 -22 20 -44 8 -60 Z M-50 -80 C-38 -66 -34 -48 -36 -30 C-36 -18 -35 -8 -31 -3 C-27 1 -27 4 -34 4 L-48 4 C-52 4 -53 -2 -51 -8 C-49 -18 -50 -34 -52 -50 C-53 -62 -52 -72 -50 -80 Z');
  shape('fox-head', 'M50 -197 C70 -198 88 -190 98 -174 C106 -166 120 -162 129 -157 C135 -154 135 -146 128 -144 C120 -142 110 -140 102 -136 C96 -130 88 -125 80 -123 C78 -124 76 -125 74 -126 C68 -120 58 -118 50 -119 C48 -121 46 -122 44 -123 C32 -124 20 -132 16 -146 C11 -162 18 -180 30 -190 C36 -195 43 -197 50 -197 Z');
  shape('fox-mask', 'M131 -157 C118 -159 104 -158 94 -154 C84 -150 76 -146 66 -142 C54 -138 40 -136 24 -139 L10 -110 L140 -110 L140 -160 Z');
  shape('fox-ear', 'M24 -178 C18 -200 20 -222 30 -242 C44 -228 56 -210 62 -192 Z');
  const sock = 'M-90 -26 C-40 -32 40 -32 130 -24 V10 H-90 Z';
  return `
      <g id="fox-far-legs" transform="translate(16 -5)">
        <use href="#fox-legs" fill="${P.foxShade}"/>
        <path d="${sock}" fill="${P.dark}" clip-path="url(#fox-legs-clip)"/>
      </g>
      <g id="fox-legs-near">
        <use href="#fox-legs" fill="${P.fox}"/>
        <g clip-path="url(#fox-legs-clip)">
          <path d="${crescent('fox-legs', 5, -1)}" fill-rule="evenodd" fill="${P.foxShade}"/>
          <path d="${sock}" fill="${P.foxDark}"/>
        </g>
      </g>
      <g id="fox-tail-group" transform="translate(10 0)">
        <use href="#fox-tail" fill="${P.fox}"/>
        <g clip-path="url(#fox-tail-clip)">
          <path d="${crescent('fox-tail', 5, -11)}" fill-rule="evenodd" fill="${P.foxShade}"/>
          <path d="M-62 -98 C-90 -108 -118 -108 -138 -124 C-118 -110 -92 -102 -62 -92 Z" fill="${P.foxLight}"/>
          <path d="M-150 -136 C-154 -132 -156 -130 -160 -129 C-164 -130 -168 -128 -171 -125 C-175 -125 -179 -124 -183 -122 L-200 -122 L-200 -200 L-140 -200 Z" fill="${P.cream}"/>
          <path d="M-183 -122 C-179 -124 -175 -125 -171 -125 L-175 -117 C-178 -117 -181 -116 -184 -115 Z" fill="${P.creamShade}"/>
        </g>
      </g>
      <g id="fox-body-group">
        <use href="#fox-body" fill="${P.fox}"/>
        <g clip-path="url(#fox-body-clip)">
          <path d="${crescent('fox-body', 3, -8)}" fill-rule="evenodd" fill="${P.foxShade}"/>
          <path d="M-34 -102 C-14 -90 -10 -66 -22 -46 C-17 -66 -20 -86 -34 -102 Z" fill="${P.foxShade}" opacity="0.8"/>
          <path d="M40 -140 C58 -130 66 -100 60 -70 C50 -76 40 -88 34 -100 C30 -110 30 -130 40 -140 Z" fill="${P.cream}"/>
        </g>
      </g>
      <g id="fox-ear-far">
        <path d="M76 -192 C84 -208 96 -224 108 -234 C112 -216 110 -198 100 -182 Z" fill="${P.foxShade}"/>
        <path d="M84 -194 C90 -206 98 -218 106 -228 C106 -212 104 -200 98 -186 Z" fill="${P.foxDark}" opacity="0.55"/>
        <path d="M96 -220 C100 -226 104 -230 108 -234 C110 -226 110 -218 108 -212 Z" fill="${P.foxDark}"/>
      </g>
      <g id="fox-ear-near">
        <use href="#fox-ear" fill="${P.fox}"/>
        <g clip-path="url(#fox-ear-clip)">
          <path d="M10 -226 C22 -230 34 -230 46 -224 L46 -250 L10 -250 Z" fill="${P.foxDark}"/>
        </g>
        <path d="M29 -182 C26 -198 27 -214 33 -226 C41 -216 47 -204 51 -192 Z" fill="${P.foxDark}"/>
        <path d="M32 -184 C31 -198 32 -208 35 -216 C40 -208 44 -200 46 -192 Z" fill="${P.creamShade}"/>
      </g>
      <g id="fox-head-group">
        <use href="#fox-head" fill="${P.fox}"/>
        <g clip-path="url(#fox-head-clip)">
          <path d="M54 -196 C74 -197 90 -188 99 -173 C86 -183 72 -190 54 -196 Z" fill="${P.foxLight}"/>
          <path d="${crescent('fox-head', 4, -7)}" fill-rule="evenodd" fill="${P.foxShade}"/>
          <use href="#fox-mask" fill="${P.cream}"/>
          <path d="${crescent('fox-head', 2, -3)}" fill-rule="evenodd" fill="${P.creamShade}" clip-path="url(#fox-mask-clip)"/>
        </g>
        <path id="fox-nose" d="M126 -160 C131 -162 137 -160 137 -155 C137 -151 133 -150 129 -151 C125 -152 124 -158 126 -160 Z" fill="${P.dark}"/>
        <path d="M112 -146 C115 -143 119 -143 122 -145" fill="none" stroke="${P.foxDark}" stroke-width="1.6" stroke-linecap="round"/>
        <path id="fox-eye-near" d="M70 -168 C70 -175 78 -178 82 -172 C85 -167 82 -159 76 -159 C72 -159 70 -163 70 -168 Z" fill="${P.dark}"/>
        <path id="fox-eye-far" d="M104 -172 C104 -177 109 -178 110 -173 C111 -169 109 -165 106 -165 C104 -165 103 -169 104 -172 Z" fill="${P.dark}"/>
        <path d="M76 -171 C77 -173 80 -173 80 -170 C80 -168 77 -168 76 -171 Z" fill="${P.light}"/>
        <path d="M106.5 -173 C107 -174.5 109 -174.5 109 -172.5 C109 -171 107 -171 106.5 -173 Z" fill="${P.light}"/>
        <path d="M66 -183 C70 -187 78 -188 84 -185" fill="none" stroke="${P.foxShade}" stroke-width="2" stroke-linecap="round"/>
        <path d="M62 -151 C66 -148 72 -148 76 -150" fill="none" stroke="${P.rose}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      </g>`;
}

// ── scene ──
const bg = [], mid = [], fg = [];
const HAZE = '#f3e8cc';

defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="#f2e7ca"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="560" cy="140" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${HAZE}"/><stop offset="0.45" stop-color="${HAZE}" stop-opacity="0.85"/><stop offset="1" stop-color="${HAZE}" stop-opacity="0.15"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${HAZE}"/><stop offset="0.35" stop-color="${HAZE}" stop-opacity="0.88"/><stop offset="0.7" stop-color="${HAZE}" stop-opacity="0.35"/><stop offset="1" stop-color="${HAZE}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="430" x2="0" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${HAZE}" stop-opacity="0"/><stop offset="0.7" stop-color="${HAZE}" stop-opacity="0.75"/><stop offset="1" stop-color="${HAZE}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="560" y1="0" x2="300" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.7"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/><rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[24, 10, 572], [92, 7, 566], [212, 6, 570], [286, 9, 574], [352, 6, 568], [418, 8, 572], [508, 7, 566], [588, 10, 574]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 50 + i, { fill: '#b9bba3', shadeColour: '#a9ae9d', fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[30, 566, 70, 30], [150, 572, 90, 30], [300, 570, 80, 26], [440, 568, 96, 32], [580, 564, 70, 34]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 100 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="420" width="600" height="200" fill="url(#horizon-haze)"/>');
bg.push(`<path d="M600 -10 L470 -10 L230 640 L330 640 Z" fill="url(#shaft)"/>`);
bg.push(`<path d="M600 60 L560 40 L400 640 L440 640 Z" fill="url(#shaft)" opacity="0.6"/>`);

defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(320 680) scale(260 80)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="ground-g" x1="0" y1="590" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bdb67e"/><stop offset="1" stop-color="#9c9a64"/></linearGradient>`);
mid.push(`<path id="ground" d="M-10 596 C90 586 200 590 300 594 C420 600 520 590 610 594 V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect x="0" y="590" width="600" height="220" fill="url(#light-pool)"/>');
mid.push(`<path id="path" d="M380 812 C360 760 330 730 300 712 C250 690 200 670 210 640 C214 622 236 606 262 598 L276 598 C258 608 246 622 250 636 C258 660 320 680 380 704 C440 730 480 770 492 812 Z" fill="${P.groundLight}" opacity="0.75"/>`);

function barkMarks(x, yb, w, seed) {
  const r = rng(seed + 300);
  let d = '';
  for (let i = 0; i < 4; i++) {
    const y = yb - 40 - r() * 170, cx = x + (r() - 0.3) * w * 0.5, l = w * (0.25 + r() * 0.2);
    d += `M${f(cx - l)} ${f(y)} C${f(cx - l / 2)} ${f(y - 2.5)} ${f(cx + l / 2)} ${f(y - 2.5)} ${f(cx + l)} ${f(y)} C${f(cx + l / 2)} ${f(y + 1.5)} ${f(cx - l / 2)} ${f(y + 1.5)} ${f(cx - l)} ${f(y)} Z`;
  }
  return `<path d="${d}" fill="#7d6b72" opacity="0.55"/>`;
}
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: '#b3a496', shadeColour: '#958590', fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="M${f(x - w * 1.2)} ${f(yb + 2)} C${f(x - w * 0.5)} ${f(yb - 6)} ${f(x + w * 0.5)} ${f(yb - 6)} ${f(x + w * 1.3)} ${f(yb + 2)} C${f(x + w * 0.5)} ${f(yb + 8)} ${f(x - w * 0.5)} ${f(yb + 8)} ${f(x - w * 1.2)} ${f(yb + 2)} Z" fill="${P.shadow}" opacity="0.3"/></g>`;
mid.push(midTree('tree-mid-left', 150, 612, 26, 9));
mid.push(midTree('tree-mid-right', 470, 616, 20, 7));
mid.push(midTree('tree-mid-far-right', 560, 606, 30, 8));
mid.push(foliage(110, 616, 70, 26, 41, { n: 30, flat: 0.9 }));
mid.push(foliage(540, 614, 80, 30, 42, { n: 30, flat: 0.9 }));

let spray = `<g id="leaf-spray"><path d="M612 318 C566 316 526 326 474 352 C470 354 468 352 472 349 C522 320 562 310 612 310 Z" fill="#8a7466"/>`;
{
  const r = rng(77);
  let back = '', front = '', lit = '';
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const x = 606 - t * 132, y = 314 + t * 36 + t * t * 4;
    const side = i % 2 ? 1 : -1;
    const ang = side > 0 ? 70 + r() * 50 + t * 20 : 120 + r() * 50 + t * 20;
    const len = 30 - t * 10 + r() * 8;
    const L = leaf(x, y, len, ang, 7 + r() * 3);
    if (side > 0) back += L; else if (r() > 0.6) lit += L; else front += L;
  }
  spray += `<g fill="${P.leafShade}">${back}</g><g fill="${P.leaf}">${front}</g><g fill="${P.leafLight}">${lit}</g></g>`;
}
mid.push(spray);
{
  let d = '';
  [[120, 700, 10, 20], [380, 676, 9, -30], [520, 700, 11, 60], [240, 660, 8, 110], [460, 742, 10, 160]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="#c9a76a">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8">
      <path d="M90 662 C104 656 128 658 132 664 C126 670 98 670 90 662 Z"/>
      <path d="M470 664 C486 658 512 660 516 666 C508 672 480 672 470 664 Z"/>
      <path d="M150 740 C170 732 206 734 212 742 C200 750 162 750 150 740 Z"/>
    </g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(434, 656, 432, 634, 3, 1.6) + stem(446, 652, 450, 638, -2, 1.6) + stem(92, 640, 96, 622, 2, 1.6)}"/></g>`);
mid.push(flower(432, 632, 7, -8, P.rose, P.roseShade, 1));
mid.push(flower(450, 637, 5.5, 10, P.butter, P.butterShade, 2));
mid.push(flower(96, 621, 6, 6, P.rose, P.roseShade, 3));
mid.push(`<path d="${tuft(60, 650, 18, 3) + tuft(250, 610, 12, 4) + tuft(410, 650, 16, 5) + tuft(570, 640, 20, 6) + tuft(330, 640, 10, 15, 4) + tuft(200, 690, 12, 16, 4)}" fill="${P.grassLight}"/>`);

defs.push(`<radialGradient id="contact" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(268 708) scale(170 16)"><stop offset="0" stop-color="#3a3350" stop-opacity="0.55"/><stop offset="0.55" stop-color="#3a3350" stop-opacity="0.22"/><stop offset="1" stop-color="#3a3350" stop-opacity="0"/></radialGradient>`);
const subject = `<path id="fox-contact-shadow" d="M98 708 C98 697 438 697 438 708 C438 719 98 719 98 708 Z" fill="url(#contact)"/>
    <g id="fox" transform="translate(292 706) scale(1.22)">${fox()}
    </g>`;

defs.push(`<linearGradient id="fg-ground" x1="0" y1="730" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7f8a60"/><stop offset="1" stop-color="#5f7458"/></linearGradient>`);
fg.push(`<path d="M-10 740 C70 724 160 744 240 772 C280 786 330 798 360 810 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 748 C560 744 520 760 500 780 C490 790 486 800 486 810 H610 Z" fill="url(#fg-ground)"/>`);
fg.push('<g id="fg-trunk">');
defs.push('<linearGradient id="fg-bark" x1="-30" y1="0" x2="44" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#433848"/><stop offset="0.7" stop-color="#6e5b5a"/><stop offset="1" stop-color="#8a7466"/></linearGradient>');
fg.push(trunk(4, 830, -20, 70, 54, 77, { fill: 'url(#fg-bark)', shade: false }));
fg.push('<path d="M14 120 C18 170 14 230 18 280 M24 380 C28 430 24 470 28 520 M8 560 C12 600 10 640 14 680" fill="none" stroke="#433848" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>');
fg.push('</g>');
fg.push(`<g id="fg-plants">`);
fg.push(fern(-14, 812, 160, -36, 34, 11, P.grass));
fg.push(fern(30, 816, 120, -64, 22, 12, '#5d7d64'));
fg.push(fern(616, 812, 150, -146, -34, 13, P.grass));
fg.push(fern(590, 820, 110, -118, -20, 14, '#5d7d64'));
fg.push(`<path d="${tuft(420, 806, 46, 8, 6) + tuft(150, 806, 40, 10, 5)}" fill="${P.grass}"/>`);
fg.push(`<g fill="${P.leafShade}"><path d="${stem(200, 806, 192, 724, 6, 2.6) + stem(226, 810, 234, 748, -6, 2.6)}"/>${leaf(196, 772, 26, -150, 7)}${leaf(229, 784, 22, -30, 6)}</g>`);
fg.push(flower(192, 720, 15, -10, P.rose, P.roseShade, 4, 0.8));
fg.push(flower(234, 744, 12, 14, P.butter, P.butterShade, 5, 0.8));
fg.push('</g>');

defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: style sample. Light from the upper right, warm late morning. -->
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
    <rect id="paper-grain" width="600" height="800" fill="url(#grain)" opacity="0.22" style="mix-blend-mode:multiply"/>
  </g>

</svg>
`;
writeFileSync(OUT, svg);
console.log('bytes', svg.length);
