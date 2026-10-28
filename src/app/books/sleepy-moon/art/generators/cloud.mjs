// Builds characters/cloud.svg: the little cloud (poses carry, float, asleep; expressions friendly, caring, asleep)
// and the grey blanket it brings (states carried, tucked).
// Run: node src/app/books/sleepy-moon/art/generators/cloud.mjs [out.svg]
//
// Page generators import cloudPose() and blanket(); the sheet is only written when this file is run directly.
// All geometry is drawn facing right with the light from the right; `facing: 'left'` mirrors the path data
// before shading, and `light` sets the lit side independently (default: the side the cloud faces).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { r, rng, smooth, mark, washFilter, softFilter, paperDefs, paper, verticalGradient, glowGradient } from './paint.mjs';
import { moon } from './moon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/cloud.svg', import.meta.url);

// Palette (style guide: sleepy key for the cloud and blanket, dawn key for page 8's clouds).
const KEYS = {
  sleepy: { light: '#c9cbe8', base: '#a3a8d6', shadow: '#7b7cb4' },
  dawn: { light: '#f2c9cf', base: null, shadow: '#a38bbd' },
};
const BL = { grey: '#a9a8c4', shadow: '#7f7ca6', stitch: '#d8d6ea' };
const F = {
  cheek: '#f29a8c', eye: '#33224d', brow: '#b27265', mouth: '#7c3b55', glint: '#fdf3d8',
  warm: '#fff1c1', moonShadow: '#a58bc0',
};

// ─── geometry helpers ────────────────────────────────────────────────────────

/** A slightly irregular ellipse (same construction as paint.roundForm, kept here so mirroring is exact). */
function lump(cx, cy, rx, ry, seed, n = 10) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rand() * 2 - 1) * 0.035;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

/** A stubby arm from `root` (inside the body) to a rounded `tip`, `w` thick. */
function nub([x0, y0], [x1, y1], w) {
  // an egg along root → tip, fatter at the tip end: a mitten-like nub with no corners
  const len = Math.hypot(x1 - x0, y1 - y0);
  const [dx, dy] = [(x1 - x0) / len, (y1 - y0) / len];
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const u = Math.cos(a) * (len / 2 + w * 0.45);
    const v = Math.sin(a) * w * 0.5 * (1 + 0.12 * Math.cos(a));
    pts.push([mx + dx * u - dy * v, my + dy * u + dx * v]);
  }
  return smooth(pts);
}

/** Points on a quadratic curve a → b with control c. */
function quad(a, c, b, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return pts;
}

/**
 * Scalloped edge through `pts` (the current point must be pts[0]): one soft bulge per segment, `depth` deep,
 * on the left-hand side of the direction of travel (outward when a shape is traced clockwise on screen).
 */
function scallops(pts, depth) {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
    d += `Q${r((a[0] + b[0]) / 2 + nx * depth * 2)} ${r((a[1] + b[1]) / 2 + ny * depth * 2)} ${r(b[0])} ${r(b[1])}`;
  }
  return d;
}

/** The C-segments of a smooth open curve through `pts`, without its leading M (to continue a path). */
const through = (pts) => smooth(pts, { closed: false }).replace(/^M[^C]*/, '');

/** Mirror absolute path data (M, L, C, Q, Z only) in x. */
const mirrorPath = (d) =>
  d.replace(/([MLCQ])([^MLCQZ]*)/g, (m, c, args) => {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    return c + n.map((v, i) => (i % 2 ? v : r(-v) || 0)).join(' ');
  });

// ─── the cloud ───────────────────────────────────────────────────────────────
// Lumps are [cx, cy, rx, ry, seed]; `base` is the flat-ish bottom; face is [x, y, tilt]; arms are [root, tip, w].
// Origin at the bottom centre of the cloud; drawn facing right.

const POSES = {
  carry: {
    expression: 'caring',
    back: [[-2, -82, 46, 39, 11], [-56, -58, 35, 31, 12], [50, -66, 30, 27, 13]],
    front: [[-64, -28, 30, 26, 14], [8, -40, 52, 40, 15], [64, -27, 24, 22, 16]],
    base: [[-84, -13], [-52, -1], [8, 2], [62, 0], [82, -12], [64, -36], [-70, -36]],
    face: [12, -40, -4],
    armsBehind: [],
    arms: [],
    // the near arm holds the drape from the front; the far arm is hidden under it
    armsFront: [[[26, -12], [90, -24], 19]],
    blanket: true,
  },
  float: {
    expression: 'friendly',
    back: [[6, -82, 46, 40, 21], [-50, -58, 36, 31, 22], [58, -62, 30, 27, 23]],
    front: [[-62, -27, 30, 26, 24], [14, -38, 52, 40, 25], [72, -25, 23, 21, 26]],
    base: [[-84, -11], [-50, -1], [10, 2], [66, 0], [88, -11], [70, -34], [-70, -34]],
    face: [20, -36, 3],
    armsBehind: [[[-70, -24], [-92, -22], 20]],
    arms: [[[76, -28], [94, -36], 24]],
  },
  asleep: {
    expression: 'asleep',
    back: [[-12, -60, 48, 33, 31], [-62, -38, 31, 25, 32], [44, -50, 33, 26, 33]],
    front: [[-68, -18, 25, 19, 34], [6, -28, 50, 31, 35], [68, -18, 24, 18, 36]],
    base: [[-90, -8], [-50, 0], [10, 2], [66, 0], [90, -8], [70, -26], [-74, -26]],
    face: [6, -27, 9],
    armsBehind: [],
    arms: [[[50, -4], [28, -8], 16]],
  },
};

const EXPRESSIONS = ['friendly', 'caring', 'asleep'];

/** Face features in face-local units (facing right), lit from `ll` (+1 right, -1 left, in the unmirrored frame). */
function face(expression, ll, p) {
  const out = [
    `<path d="${lump(-23, 6, 9, 5.8, 41, 8)}" fill="url(#${p}-cheek)"${expression === 'caring' ? '' : ' opacity="0.85"'}/>`,
    `<path d="${lump(20, 6, 7.6, 5.2, 42, 8)}" fill="url(#${p}-cheek)"${expression === 'caring' ? '' : ' opacity="0.85"'}/>`,
  ];
  const eye = (x, y, rx, ry) =>
    `<path d="${lump(x, y, rx, ry, 43, 8)}" fill="${F.eye}"/>` +
    `<path d="${lump(x + rx * 0.32 * ll, y - ry * 0.38, rx * 0.38, rx * 0.38, 44, 6)}" fill="${F.glint}"/>` +
    `<path d="${lump(x - rx * 0.3 * ll, y + ry * 0.4, rx * 0.17, rx * 0.17, 45, 5)}" fill="${F.glint}" opacity="0.8"/>`;
  if (expression === 'friendly') {
    out.push(
      eye(-13, -6, 4.6, 6),
      eye(11, -6, 4.2, 5.7),
      `<path d="${mark([-19, -16.5], [-9, -18], -1, 1.3)}" fill="${F.brow}"/>`,
      `<path d="${mark([6, -18], [15, -16.5], -1, 1.2)}" fill="${F.brow}"/>`,
      `<path d="${mark([-6, 6], [5, 6], 2.2, 1.8)}" fill="${F.mouth}"/>`,
    );
  } else if (expression === 'caring') {
    out.push(
      // smiling closed eyes (arches), tender brows raised at the inner ends
      `<path d="${mark([-18, -4], [-8, -4.5], -2.4, 1.9)}" fill="${F.eye}"/>`,
      `<path d="${mark([6.5, -4.5], [15.5, -4], -2.2, 1.8)}" fill="${F.eye}"/>`,
      `<path d="${mark([-20, -14], [-10, -16.5], -0.8, 1.3)}" fill="${F.brow}"/>`,
      `<path d="${mark([5, -16.5], [14, -14.5], -0.8, 1.2)}" fill="${F.brow}"/>`,
      `<path d="${mark([-8, 5], [7, 5], 3.2, 2.3)}" fill="${F.mouth}"/>`,
    );
  } else {
    out.push(
      // closed lids curving down, a lash flick at each outer corner, a small relaxed mouth
      `<path d="${mark([-18, -5], [-8, -4], 1.9, 1.6)}" fill="${F.eye}"/>`,
      `<path d="${mark([6.5, -4], [15.5, -5], 1.8, 1.5)}" fill="${F.eye}"/>`,
      `<path d="${mark([-18, -5], [-22, -2], 0.4, 1)}" fill="${F.eye}"/>`,
      `<path d="${mark([15.5, -5], [19, -2], -0.4, 0.9)}" fill="${F.eye}"/>`,
      `<path d="${lump(-1, 7, 2.4, 2, 46, 6)}" fill="${F.mouth}"/>`,
    );
  }
  return out.join('');
}

function cloudParts(name, { expression, facing = 'right', light, key = 'sleepy', p }) {
  const P = POSES[name];
  if (!P) throw new Error(`Unknown cloud pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  const expr = expression ?? P.expression;
  if (!EXPRESSIONS.includes(expr)) throw new Error(`Unknown cloud expression "${expr}". Known: ${EXPRESSIONS.join(', ')}`);
  const K = KEYS[key];
  if (!K) throw new Error(`Unknown colour key "${key}". Known: ${Object.keys(KEYS).join(', ')}`);
  const m = facing === 'left' ? -1 : 1;
  const lx = (light ?? facing) === 'left' ? -1 : 1; // lit side on the page
  const ll = lx * m; // lit side in the unmirrored drawing frame

  const shapes = [...P.back, ...P.front].map(([x, y, rx, ry, s]) => lump(x, y, rx, ry, s));
  const baseD = smooth(P.base);
  const lumpStops = K.base
    ? `<stop offset="0" stop-color="${K.light}"/><stop offset="0.55" stop-color="${K.base}"/><stop offset="1" stop-color="${K.shadow}"/>`
    : `<stop offset="0" stop-color="${K.light}"/><stop offset="1" stop-color="${K.shadow}"/>`;
  const defs = [
    `<radialGradient id="${p}-lump" cx="${r(0.5 + 0.2 * lx)}" cy="0.26" r="0.8">${lumpStops}</radialGradient>`,
    `<radialGradient id="${p}-rim" cx="${r(0.5 - 0.14 * lx)}" cy="0.62" r="0.62"><stop offset="0.8" stop-color="${F.warm}" stop-opacity="0"/><stop offset="0.95" stop-color="${F.warm}" stop-opacity="0.5"/><stop offset="1" stop-color="${F.warm}" stop-opacity="0.2"/></radialGradient>`,
    `<radialGradient id="${p}-pool"><stop offset="0.84" stop-color="${K.shadow}" stop-opacity="0"/><stop offset="0.96" stop-color="${K.shadow}" stop-opacity="0.4"/><stop offset="1" stop-color="${K.shadow}" stop-opacity="0.15"/></radialGradient>`,
    `<linearGradient id="${p}-shade" x1="${70 * lx}" y1="-120" x2="${-60 * lx}" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0.45" stop-color="${K.shadow}" stop-opacity="0"/><stop offset="1" stop-color="${K.shadow}" stop-opacity="0.55"/></linearGradient>`,
    `<radialGradient id="${p}-cheek"><stop offset="0" stop-color="${F.cheek}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${F.cheek}" stop-opacity="0.5"/><stop offset="1" stop-color="${F.cheek}" stop-opacity="0"/></radialGradient>`,
    `<clipPath id="${p}-clip">${[...shapes, baseD].map((d) => `<path d="${d}"/>`).join('')}</clipPath>`,
    washFilter(`${p}-wash`, { scale: 2.5, blur: 0.4, seed: 8, region: [-150, -170, 300, 240] }),
    softFilter(`${p}-soft`, 4),
  ];
  const arm = ([a, b, w]) => { const d = nub(a, b, w); return `<path d="${d}" fill="url(#${p}-lump)"/>`; };
  const painted = (d) => `<path d="${d}" fill="url(#${p}-lump)"/><path d="${d}" fill="url(#${p}-rim)"/><path d="${d}" fill="url(#${p}-pool)"/>`;
  const nb = P.back.length;
  const body = [
    ...P.armsBehind.map(arm),
    ...shapes.slice(0, nb).map(painted),
    `<path d="${baseD}" fill="url(#${p}-lump)"/>`,
    // occlusion: each front lump darkens what is behind it
    `<g clip-path="url(#${p}-clip)">${P.front
      .map(([x, y, rx, ry, s]) => `<path d="${lump(x - 3 * ll, y - 2, rx * 1.1, ry * 1.12, s)}" fill="${K.shadow}" opacity="0.5" filter="url(#${p}-soft)"/>`)
      .join('')}</g>`,
    ...shapes.slice(nb).map(painted),
    `<path d="${baseD}" fill="url(#${p}-pool)" opacity="0.6"/>`,
    `<g clip-path="url(#${p}-clip)"><path d="M-160 -180L160 -180L160 80L-160 80Z" fill="url(#${p}-shade)"/></g>`,
    ...P.arms.map(arm),
  ];
  const [fx, fy, tilt] = P.face;
  let out =
    `<g filter="url(#${p}-wash)">${body.join('')}</g>` +
    `<g transform="translate(${fx * m} ${fy}) rotate(${tilt * m})">${face(expr, ll, p)}</g>`;
  // the carried blanket hangs over the near arm: its back end behind the arm, the fold and front end over it
  let over = '';
  if (P.blanket) {
    const b = blanketParts('carried', { light: lx < 0 ? 'left' : 'right', p: `${p}-blanket`, m, clip: `${p}-clip` });
    defs.push(...b.defs);
    out += b.under;
    over = b.over;
  }
  if (P.armsFront?.length) out += `<g filter="url(#${p}-wash)">${P.armsFront.map(arm).join('')}</g>`;
  out += over;
  if (m < 0) out = out.replace(/ d="([^"]+)"/g, (s, d) => ` d="${mirrorPath(d)}"`);
  // defs hold clip paths: mirror those too
  const defsOut = m < 0 ? defs.map((l) => l.replace(/ d="([^"]+)"/g, (s, d) => ` d="${mirrorPath(d)}"`)) : defs;
  return { defs: defsOut, body: out };
}

// ─── the blanket ─────────────────────────────────────────────────────────────

/** Points every `step` units along the polyline `pts` (keeps the corners), for evenly sized scallops. */
function along(pts, step) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

/**
 * `carried`: folded and hung over the cloud's near arm, in the carry pose's coordinates (origin at the cloud's
 * bottom centre). Returned in two parts so the arm can go between them: `under` (its shadow on the cloud and the
 * back end, behind the arm) and `over` (the fold over the arm and the front end).
 * `tucked`: a wide duvet across the lower part of the moon's disc; origin at the disc's centre, sized for radius 118.
 * `top` (tucked only) is the y of the middle of its top edge, under the moon's chin; the whole duvet moves with it.
 * All path data is drawn facing right and mirrored by the caller when m = -1; gradients are set in the final frame.
 */
function blanketParts(state, { light = 'right', p, m = 1, top = 88, clip }) {
  const lx = light === 'left' ? -1 : 1; // lit side on the page
  const ll = lx * m; // lit side in the drawing frame
  const X = (x) => r(x * m); // drawing frame → final frame, for gradients
  const stitch = (d, w = 1.5, o = 0.9) =>
    `<path d="${d}" fill="none" stroke="${BL.stitch}" stroke-width="${w}" stroke-dasharray="4 3.4" stroke-linecap="round" opacity="${o}"/>`;
  const fold = ([a, b, bend, w], o = 0.5) =>
    `<path d="${mark(a, b, bend, w)}" fill="${BL.shadow}" opacity="${o}"/>` +
    `<path d="${mark([a[0] + 5 * ll, a[1]], [b[0] + 5 * ll, b[1]], bend, w * 0.55)}" fill="${BL.stitch}" opacity="0.2"/>`;
  const line = (pts) => smooth(pts, { closed: false });

  if (state === 'carried') {
    // the fold lies over the forearm; the front end hangs to a low corner on the body side,
    // the back end shows below it on the outside, hanging the other way
    const frontHem = along([[80, 31], [52, 43], [20, 59]], 11);
    const front =
      `M75 -25` + through([[75, -25], [79, -4], [81, 15], [80, 31]]) + scallops(frontHem, 3) +
      through([[20, 59], [15, 34], [19, 4], [26, -15]]) + through([[26, -15], [39, -30], [57, -37], [71, -35], [75, -25]]) + 'Z';
    const backHem = along([[96, 62], [72, 52], [48, 42]], 11);
    const back =
      `M58 -14` + through([[58, -14], [84, -14], [92, 14], [97, 40], [96, 62]]) + scallops(backHem, 3) + through([[48, 42], [44, 10], [58, -14]]) + 'Z';
    const roll = smooth([[25, -14], [36, -29], [56, -38.5], [73, -36], [78, -25], [69, -20], [53, -24], [37, -16]]);
    const defs = [
      `<linearGradient id="${p}-fill" x1="${X(50) + 25 * lx}" y1="-30" x2="${X(50) - 25 * lx}" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BL.grey}"/><stop offset="0.5" stop-color="${BL.grey}"/><stop offset="1" stop-color="${BL.shadow}"/></linearGradient>`,
      `<linearGradient id="${p}-roll" x1="0" y1="-38" x2="0" y2="-18" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${F.warm}" stop-opacity="0.5"/><stop offset="0.55" stop-color="${BL.grey}" stop-opacity="0"/><stop offset="1" stop-color="${BL.shadow}" stop-opacity="0.45"/></linearGradient>`,
      `<clipPath id="${p}-back"><path d="${back}"/></clipPath>`,
      washFilter(`${p}-wash`, { scale: 2.5, blur: 0.4, seed: 9, region: [-140, -60, 280, 140] }),
      softFilter(`${p}-soft`, 3),
    ];
    const under =
      // the drape's soft shadow on the cloud behind it (only when it is carried)
      (clip ? `<g clip-path="url(#${clip})"><path d="${smooth([[20, -24], [82, -30], [98, 8], [66, 22], [18, 16]])}" fill="${KEYS.sleepy.shadow}" opacity="0.5" filter="url(#${p}-soft)"/></g>` : '') +
      `<g filter="url(#${p}-wash)"><path d="${back}" fill="${BL.shadow}"/>` +
      `<path d="${mark([66, -8], [74, 48], -1.5, 3)}" fill="${BL.grey}" opacity="0.35"/>` +
      `<g clip-path="url(#${p}-back)"><path d="${front}" transform="translate(${-2 * lx} 5)" fill="${BL.shadow}" opacity="0.8" filter="url(#${p}-soft)"/></g></g>` +
      stitch(line(along([[94, 55], [72, 46], [52, 37]], 10)), 1.2, 0.55);
    const over =
      // the fold's soft shadow on the hand sticking out of it (only when it is carried)
      (clip ? `<path d="${mark([78, -31], [80, -12], -1, 4)}" fill="${KEYS.sleepy.shadow}" opacity="0.6" filter="url(#${p}-soft)"/>` : '') +
      `<g filter="url(#${p}-wash)">` +
      `<path d="${front}" fill="url(#${p}-fill)"/>` +
      [
        [[35, -16], [25, 51], 1.6, 3.8],
        [[51, -20], [47, 42], 0.8, 3.2],
        [[65, -20], [70, 32], -0.8, 2.8],
      ].map((f) => fold(f, 0.55)).join('') +
      `<path d="${roll}" fill="${BL.grey}"/><path d="${roll}" fill="url(#${p}-roll)"/>` +
      `</g>` +
      stitch(line(along([[78, 25], [52, 36], [24, 51]], 10)), 1.2, 0.7);
    return { defs, under, over, body: under + over };
  }

  if (state === 'tucked') {
    const dy = top - 88; // designed for top = 88; the duvet moves down or up with `top`
    const Y = ([x, y]) => [x, y + dy];
    const E = (x) => 88 + 50 * (x / 200) ** 2 + dy; // its top edge: highest under her chin, mounding down to the sides
    const edge = (k = 0, x0 = -170, x1 = 170, n = 12) =>
      Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, E(x) + k]; });
    // the outline: top edge, a rounded shoulder falling into the right side, the scalloped hem with drooping
    // corners, the left side
    const hem = along([[208, 282], [180, 251], [140, 261], [96, 243], [50, 255], [0, 243], [-50, 254], [-96, 242], [-140, 257], [-180, 247], [-207, 272]].map(Y), 15);
    const d =
      `M-170 ${r(E(-170))}` + through(edge()) +
      through([[170, E(170)], ...[[186, 140], [197, 168], [205, 205], [213, 248], [208, 282]].map(Y)]) +
      scallops(hem, 3.2) +
      through([...[[-207, 272], [-212, 240], [-205, 205], [-197, 168], [-186, 140]].map(Y), [-170, E(-170)]]) + 'Z';
    // the folded-over band along the top, its scalloped lower edge stitched
    const bandLow = along([Y([194, 152]), ...edge(24, 165, -165, 10), Y([-194, 152])], 17);
    const band =
      `M-170 ${r(E(-170))}` + through(edge()) + through([[170, E(170)], Y([186, 140]), bandLow[0]]) +
      scallops(bandLow, 2.6) + through([bandLow.at(-1), Y([-186, 140]), [-170, E(-170)]]) + 'Z';
    const disc = smooth(Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2) * 118, Math.sin((i / 16) * Math.PI * 2) * 116]));
    const defs = [
      `<radialGradient id="${p}-fill" cx="${20 * lx}" cy="${150 + dy}" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${BL.grey}"/><stop offset="0.38" stop-color="${BL.grey}"/><stop offset="1" stop-color="${BL.shadow}"/></radialGradient>`,
      `<linearGradient id="${p}-glow" x1="0" y1="${top - 4}" x2="0" y2="${top + 34}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${F.warm}" stop-opacity="0.6"/><stop offset="1" stop-color="${F.warm}" stop-opacity="0"/></linearGradient>`,
      `<clipPath id="${p}-disc"><path d="${disc}"/></clipPath>`,
      `<clipPath id="${p}-cloth"><path d="${d}"/></clipPath>`,
      washFilter(`${p}-wash`, { scale: 2.5, blur: 0.4, seed: 9, region: [-235, 40 + dy, 470, 260] }),
      softFilter(`${p}-soft`, 4),
      softFilter(`${p}-blur`, 14),
    ];
    const folds = [
      // where the duvet falls over her sides, the pull towards the drooping corners, soft drapes to the hem
      [[180, 152], [200, 262], -2.5, 6],
      [[-180, 152], [-198, 254], 2.5, 6],
      [[138, 172], [190, 268], -3, 4.5],
      [[-136, 174], [-188, 258], 3, 4.5],
      [[92, 192], [96, 238], -1, 3.4],
      [[-90, 190], [-96, 238], 1, 3.4],
      [[28, 204], [22, 236], 1, 2.6],
    ].map(([a, b, bend, w]) => [Y(a), Y(b), bend, w]);
    const body =
      // the duvet's soft shadow on the moon, just above its top edge
      `<g clip-path="url(#${p}-disc)"><path d="${line(edge(-9, -200, 200, 8))}L200 280L-200 280Z" fill="${F.moonShadow}" opacity="0.55" filter="url(#${p}-soft)"/></g>` +
      `<g filter="url(#${p}-wash)">` +
      `<path d="${d}" fill="url(#${p}-fill)"/>` +
      // the mound of her body under it, lit from her side
      `<g clip-path="url(#${p}-cloth)"><path d="${lump(24 * ll, 182 + dy, 120, 52, 51)}" fill="${BL.stitch}" opacity="0.3" filter="url(#${p}-blur)"/></g>` +
      folds.map((f, i) => fold(f, i < 4 ? 0.65 : 0.5)).join('') +
      // the band's shadow on the duvet below it, then the band, lit along its fold
      `<g clip-path="url(#${p}-cloth)"><path d="${line(edge(17, -220, 220, 8))}${through(edge(31, 220, -220, 8))}Z" fill="${BL.shadow}" opacity="0.8" filter="url(#${p}-soft)"/></g>` +
      `<path d="${band}" fill="${BL.grey}"/><path d="${band}" fill="url(#${p}-glow)"/>` +
      `</g>` +
      stitch(line(edge(17, -176, 176, 10)));
    return { defs, body };
  }
  throw new Error(`Unknown blanket state "${state}". Known: carried, tucked`);
}

// ─── exports for page generators ─────────────────────────────────────────────

/**
 * The little cloud as a self-contained group (origin at the bottom centre of the cloud), e.g.
 * cloudPose('carry'), cloudPose('float', { expression: 'caring', facing: 'left' }), cloudPose('asleep', { key: 'dawn' }).
 * `light` is the side the light comes from (default: the side it faces). Ids are prefixed with `id`.
 * `carry` includes the carried blanket.
 */
export function cloudPose(name, { expression, facing = 'right', light, key = 'sleepy', id } = {}) {
  id ??= `cloud-${name}${expression ? `-${expression}` : ''}${facing === 'left' ? '-left' : ''}${key !== 'sleepy' ? `-${key}` : ''}`;
  const { defs, body } = cloudParts(name, { expression, facing, light, key, p: id });
  return `<g id="${id}"><defs>${defs.join('')}</defs>${body}</g>`;
}

/**
 * The blanket on its own. `carried`: origin at the carrying cloud's bottom centre (same frame as cloudPose('carry')),
 * folded as if over its near arm. `tucked`: a wide duvet; origin at the centre of the moon's disc, sized for a moon
 * of radius 118; place it with the moon's own translate and scale, in front of the moon. `top` is the y of the middle
 * of its top edge (default 88, just under the yawn's mouth); the whole duvet moves with it.
 * `light` is the lit side; it defaults to the left for `tucked` (the moon is brightest at her upper left).
 */
export function blanket(state, { light = state === 'tucked' ? 'left' : 'right', facing = 'right', top = 88, id = `blanket-${state}` } = {}) {
  const m = facing === 'left' ? -1 : 1;
  let { defs, body } = blanketParts(state, { light, p: id, m, top });
  if (m < 0) {
    const flip = (s) => s.replace(/ d="([^"]+)"/g, (x, d) => ` d="${mirrorPath(d)}"`);
    body = flip(body);
    defs = defs.map(flip);
  }
  return `<g id="${id}"><defs>${defs.join('')}</defs>${body}</g>`;
}

// ─── the model sheet (only when run directly) ────────────────────────────────
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1500;
  const H = 800;
  const place = (g, id, transform) => g.replace(/^<g id="[^"]*">/, `<g id="${id}" transform="${transform}">`);
  // the tucked blanket over the moon in the moods it is used with (page 7 yawn, page 8 asleep), at scale TS
  const TS = 0.68;
  const tucked = [['pose-blanket-tucked', 'yawn', 1022], ['pose-blanket-tucked-asleep', 'asleep', 1336]];
  const groups = [
    place(cloudPose('carry', { id: 'c-carry' }), 'pose-carry', 'translate(175 330)'),
    place(cloudPose('float', { id: 'c-float' }), 'pose-float', 'translate(440 330)'),
    place(cloudPose('asleep', { id: 'c-asleep' }), 'pose-asleep', 'translate(690 330)'),
    ...tucked.map(([gid, mood, x], i) =>
      `<g id="${gid}" transform="translate(${x} 215) scale(${TS})">${moon(mood, { id: `m-${mood}` })}${blanket('tucked', { id: `b-tucked-${i}` })}</g>`),
    place(cloudPose('float', { expression: 'friendly', id: 'e-friendly' }), 'expression-friendly', 'translate(180 760) scale(1.5)'),
    place(cloudPose('float', { expression: 'caring', id: 'e-caring' }), 'expression-caring', 'translate(470 760) scale(1.5)'),
    place(cloudPose('asleep', { id: 'e-asleep' }), 'expression-asleep', 'translate(760 760) scale(1.5)'),
    place(blanket('carried', { id: 'b-carried' }), 'pose-blanket-carried', 'translate(1110 680) scale(1.6)'),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- The little cloud and the blanket. Cloud poses: origin at the bottom centre of the cloud, facing right, light from the right.
     pose-blanket-tucked(-asleep): the moon (yawn, asleep) with the tucked blanket, both at her disc centre, scale ${TS}. pose-blanket-carried: cloud carry-pose frame, scale 1.6. -->
<defs>
${verticalGradient('sheet-sky', 0, H, [[0, '#0c1438'], [0.5, '#2a2766'], [1, '#4a3f86']])}
${paperDefs('paper').join('\n')}
${tucked.map(([gid, , x]) => glowGradient(`${gid}-glow`, x, 215, 118 * TS * 1.8, '#fff1c1', 0.45)).join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="url(#sheet-sky)"/>${tucked.map(([gid]) => `<rect width="${W}" height="${H}" fill="url(#${gid}-glow)"/>`).join('')}</g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture">${paper('paper')}<g transform="translate(600 0)">${paper('paper')}</g><g transform="translate(1200 0)">${paper('paper')}</g></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
