// Builds characters/sunflower.svg (the sunflower's model sheet: every growth stage) and exports sunflower() for
// page generators. Run: node src/app/books/grandpa-garden/art/generators/sunflower.mjs [out.svg]
//
//   import { sunflower } from './sunflower.mjs';
//   subj.push(`<g transform="translate(470 640)">${sunflower('bloom', { facing: 'left', c })}</g>`);
//
// Stages (origin at the stem base on the ground, except the seeds and the cut head):
//   seed, seed-soil, sprout, small, medium, large, bloom, seedhead, seedhead-cut.
// Everything is drawn facing right (the head turns or hangs to the right) with the light from the upper left.
// `facing: 'left'` mirrors the geometry before it is shaded, so shadows stay on the lower right.
// Pass the page's own Crayon as `c` to share its stroke masks (much smaller files); without it the group carries
// its own <defs>.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, tube, leaf, heartLeaf, bbox, waxFilter, paperDefs } from './crayon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/sunflower.svg', import.meta.url);

/** Apply `fn` to every x/y pair of absolute path data (M, C, Q, L, Z only; relative data only with linear maps). */
function mapD(d, fn, whole = false) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g);
  let out = '';
  let pair = [];
  const num = (n) => {
    const t = String(whole ? Math.round(n) : r(n));
    out += (t[0] !== '-' && /[\d.]$/.test(out) ? ' ' : '') + t;
  };
  for (const t of tokens) {
    if (/[A-Za-z]/.test(t)) { out += t; continue; }
    pair.push(Number(t));
    if (pair.length === 2) {
      fn(pair).forEach(num);
      pair = [];
    }
  }
  return out;
}

/** Affine map for a flower head: local circle frame -> turned (k: x squash), tilted (deg) and placed at [hx, hy]. */
const headMap = ([hx, hy], { k = 1, ky = 1, tilt = 0 } = {}) => {
  const a = (tilt * Math.PI) / 180;
  const cs = Math.cos(a), sn = Math.sin(a);
  return ([x, y]) => {
    const X = x * k, Y = y * ky;
    return [hx + X * cs - Y * sn, hy + X * sn + Y * cs];
  };
};

/** Compact seed / floret shapes (relative quadratics) at given centres: a lens pointing along `a`. */
function seedShapes(list) {
  return list
    .map(({ x, y, a, L, W }) => {
      const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const tip = [x + (ux * L) / 2, y + (uy * L) / 2];
      const c1 = [-ux * L * 0.45 + nx * W, -uy * L * 0.45 + ny * W];
      const tail = [-ux * L, -uy * L];
      const c2 = [-ux * L * 0.55 - nx * W, -uy * L * 0.55 - ny * W];
      return `M${r(tip[0])} ${r(tip[1])}q${r(c1[0])} ${r(c1[1])} ${r(tail[0])} ${r(tail[1])}q${r(c2[0] - tail[0])} ${r(c2[1] - tail[1])} ${r(-tail[0])} ${r(-tail[1])}z`;
    })
    .join('');
}
/** The pale stripe along each seed. */
const seedStripes = (list) =>
  list
    .map(({ x, y, a, L, W }) => {
      const ux = Math.cos(a), uy = Math.sin(a);
      const ox = -uy * W * 0.3, oy = ux * W * 0.3; // a little off-centre, so the seed reads as striped, not split
      return `M${r(x + ux * L * 0.28 + ox)} ${r(y + uy * L * 0.28 + oy)}l${r(-ux * L * 0.5)} ${r(-uy * L * 0.5)}`;
    })
    .join('');

/** Sunflower spiral (golden angle) of seeds in a disk of radius R, mapped by `map`. */
function spiral(R, map, { spacing, len, wid, from = 1, rim = 1 }) {
  const list = [];
  for (let i = from; ; i++) {
    const rr = spacing * Math.sqrt(i);
    if (rr > R * rim) break;
    const a = i * 2.39996;
    const lx = Math.cos(a) * rr, ly = Math.sin(a) * rr;
    const [x, y] = map([lx, ly]);
    const [ox, oy] = map([lx * 1.05 + Math.cos(a), ly * 1.05 + Math.sin(a)]);
    const s = 0.75 + 0.35 * (rr / R);
    list.push({ x, y, a: Math.atan2(oy - y, ox - x), L: len * s, W: wid * s, rr });
  }
  return list;
}

/**
 * A petal or bract: a light version of crayon.mjs's leaf() with 8 nodes instead of 12 (a head has 30-40 of them,
 * so this keeps the file within budget). Pointed tip, narrower base, bowing sideways by `bend`.
 */
function petal([x0, y0], [x1, y1], w, { bend = 0, fat = 0.45 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux;
  const at = (t, side, k) => {
    const b = Math.sin(Math.PI * t) * bend * len;
    return [x0 + ux * len * t + nx * (b + (side * w * k) / 2), y0 + uy * len * t + ny * (b + (side * w * k) / 2)];
  };
  return smooth([[x0, y0], at(0.2, 1, 0.72), at(fat, 1, 1), at(0.78, 1, 0.62), [x1 + nx * bend * 2, y1 + ny * bend * 2], at(0.78, -1, 0.62), at(fat, -1, 1), at(0.2, -1, 0.72)], { tension: 0.85 });
}

/**
 * Ring of petals around a head: placed on a circle in the head's local frame, then mapped to the page.
 * `droop` pulls each tip straight down on the page (fraction of its length): wilted petals hang.
 * `skip`: fraction of petals missing; `arc`: [from, to] angles (radians) to fill instead of the full circle.
 */
function ring(map, n, r0, len, w, phase, seed, { droop = 0, curl = 0, lenVar = 0.2, skip = 0, arc = null } = {}) {
  const rand = rng(seed);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = arc ? arc[0] + ((i + 0.5) / n) * (arc[1] - arc[0]) : phase + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.12;
    const L = len * (1 - lenVar / 2 + rand() * lenVar);
    const bend = (rand() - 0.5) * 0.16 + curl * (rand() - 0.3);
    const ww = w * (0.85 + rand() * 0.3);
    if (rand() < skip) continue;
    const base = map([Math.cos(a) * r0, Math.sin(a) * r0]);
    const tip = map([Math.cos(a) * (r0 + L), Math.sin(a) * (r0 + L)]);
    tip[1] += droop * L;
    parts.push(petal(base, tip, ww, { bend }));
  }
  return parts.join('');
}

/** Ripe seeds in a disk of radius R: dark seeds with the brown disk showing between them, each with a pale stripe. */
function ripeSeeds(R, map) {
  const seeds = spiral(R, map, { spacing: 5.1, len: 7.8, wid: 3.4, rim: 0.97 });
  return (
    `<path d="${seedShapes(seeds)}" fill="${C.seed}"/>` +
    `<path d="${seedStripes(seeds)}" fill="none" stroke="${C.seedLight}" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>`
  );
}

// ---------- styles ----------
const ST = {
  leaf: { fill: C.leaf, shade: C.leafShade, light: C.leafLight, line: C.leafLine, lw: 2.4, depth: 12 },
  stem: { fill: C.leaf, shade: C.leafShade, light: C.leafLight, line: C.leafLine, lw: 2.4, depth: 7 },
  petiole: { fill: C.leaf, shade: C.leafShade, line: C.leafLine, lw: 2, depth: 4 },
  petalBack: { fill: C.petalShade, shade: C.petalLine, line: C.petalLine, lw: 2, depth: 10, shadeOpacity: 0.4 },
  petal: { fill: C.petal, shade: C.petalShade, light: C.petalLight, line: C.petalLine, lw: 2.2, depth: 10 },
  // dry petals: golden brown with orange strokes, so the bloom stays the only bright yellow
  wilt: { fill: C.diskLight, tex: C.petalShade, texOpacity: 0.55, shade: C.diskShade, line: C.petalLine, lw: 1.8, depth: 5, shadeOpacity: 0.45 },
  disk: { fill: C.disk, shade: C.diskShade, light: C.diskLight, line: C.diskShade, lw: 2.4, depth: 14, shadeOpacity: 0.6 },
  seed: { fill: C.seed, shade: C.diskShade, light: C.diskLight, line: C.seed, lw: 1.4, depth: 4, texOpacity: 0.2 },
  soil: { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 2, depth: 9 },
};

/**
 * One leafy stem: a stem along `spine` (widths [base, top]), leaves along it. Each leaf:
 * { t: 0..1 along the spine, side: -1|1, len, w, up: degrees above level, droop, back: behind the stem }.
 */
function plant(F, L, spine, widths, leaves, { lwScale = 1 } = {}) {
  const pointAt = (t) => {
    const f = t * (spine.length - 1);
    const i = Math.min(spine.length - 2, Math.floor(f));
    const u = f - i;
    return [spine[i][0] + (spine[i + 1][0] - spine[i][0]) * u, spine[i][1] + (spine[i + 1][1] - spine[i][1]) * u];
  };
  const build = (subset) => {
    const pet = [], blades = [], veins = [];
    for (const { t, side, len, w, up = 12, droop = 0.2, petiole = 0.12 } of subset) {
      const at = pointAt(t);
      const a = (up * Math.PI) / 180;
      const pl = Math.max(4, len * petiole);
      const base = [at[0] + side * pl * Math.cos(a * 1.6), at[1] - pl * Math.sin(a * 1.6)];
      const tip = [base[0] + side * len * Math.cos(a), base[1] - len * Math.sin(a)];
      if (pl > 5) pet.push(tube([at, [(at[0] + base[0]) / 2, (at[1] + base[1]) / 2 - pl * 0.15], base], [Math.max(2.5, w * 0.08), Math.max(2, w * 0.065)]));
      blades.push(heartLeaf(base, tip, w, { droop }));
      const mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2 + droop * len * 0.25 - len * 0.04];
      const end = [base[0] + (tip[0] - base[0]) * 0.85, base[1] + (tip[1] - base[1]) * 0.85 + droop * len * 0.72];
      veins.push(`M${r(base[0])} ${r(base[1])}Q${r(mid[0])} ${r(mid[1])} ${r(end[0])} ${r(end[1])}`);
    }
    const out = [];
    if (pet.length) out.push(F(pet.join(''), { ...ST.petiole, lw: ST.petiole.lw * lwScale }));
    if (blades.length) {
      const big = Math.max(...subset.map((l) => l.w));
      out.push(F(blades.join(''), { ...ST.leaf, lw: ST.leaf.lw * lwScale, depth: Math.min(12, big * 0.2), lightDepth: Math.min(8, big * 0.15), light: big > 18 ? ST.leaf.light : null, extra: L(veins.join(''), C.leafLine, Math.max(1.2, Math.min(2, big * 0.04)), ' opacity="0.7"') }));
    }
    return out;
  };
  return {
    back: build(leaves.filter((l) => l.back)),
    stem: F(tube(spine, widths), { ...ST.stem, lw: ST.stem.lw * lwScale, depth: Math.min(7, widths[0] * 0.5), light: widths[0] > 8 ? ST.stem.light : null }),
    front: build(leaves.filter((l) => !l.back)),
  };
}

// ---------- the stages ----------
// Each returns { body, contact: [cx, cy, rx, ry] | null, bounds: [x0, y0, x1, y1] } in right-facing coordinates.
const STAGES = {
  /** The striped seed: 6 x 11 at scale 1 (size = length). Origin at its centre. Pointed end up and to the right. */
  seed(F, L, { size = 11, at = [0, 0], rot = 18 } = {}) {
    const k = size / 11;
    const map = headMap(at, { tilt: rot });
    // a teardrop: pointed top, full rounded base, one side straighter than the other
    const pts = [[0.2, -6], [1.7, -3.8], [3, -0.2], [2.7, 3.4], [0.6, 5.5], [-2, 4.9], [-3.1, 1.4], [-2.4, -2.4]].map(([x, y]) => [x * k, y * k]);
    const d = mapD(smooth(pts, { tension: 0.95 }), map);
    // pale stripes along the length: two near the edges, one short one off-centre
    const stripes = [[[0.9, -4.4], [2.1, -0.6], [1.9, 3.2]], [[-0.7, -4.2], [-2.2, 0], [-1.8, 3.7]], [[0.4, -1.6], [0.2, 1.2], [0.1, 4]]]
      .map((s) => mapD(smooth(s.map(([x, y]) => [x * k, y * k]), { closed: false }), map));
    const sw = Math.max(0.7, 0.5 * k);
    const under = `<path d="${stripes.join('')}" fill="none" stroke="${C.seedLight}" stroke-width="${r(sw)}" stroke-linecap="round"/>`;
    const small = size < 18;
    return {
      body: F(d, { ...ST.seed, lw: Math.max(1, 0.14 * size), depth: Math.max(1.5, size * 0.18), lightDepth: Math.max(1.5, size * 0.14), light: null, texOpacity: small ? 0 : 0.15, shadeOpacity: 0.4, under }),
      contact: null,
      bounds: [-4 * k, -6.5 * k, 4 * k, 6.5 * k],
    };
  },

  /** The seed in its pocket of soil, for the cut-away mound (pages 3-4). Origin at the seed's centre. */
  'seed-soil'(F, L, { size = 20, glow = false, uid, X }) {
    const k = size / 20;
    const pocket = roundForm(1 * k, 1 * k, 21 * k, 15 * k, { n: 9, wobble: 0.12, seed: 14, rotate: 0.3 });
    const cr = rng(5);
    const crumbs = [];
    for (let i = 0; i < 9; i++) {
      const a = cr() * Math.PI * 2;
      const d = (24 + cr() * 16) * k;
      crumbs.push(roundForm(Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.8, (2 + cr() * 2.5) * k, (1.5 + cr() * 1.5) * k, { n: 6, wobble: 0.2, seed: i + 3 }));
    }
    const glowG = glow
      ? `<path d="${roundForm(0, 0, 34 * k, 28 * k, { n: 8, seed: 2 })}" fill="${C.sun}" opacity="0.45" filter="url(#${uid}-glow)"/>`
      : '';
    return {
      body:
        X(glowG +
        `<path d="${pocket}" fill="${C.soilShade}" opacity="0.55"/>` +
        `<path d="${crumbs.join('')}" fill="${C.soilLine}" opacity="0.45"/>`) +
        STAGES.seed(F, L, { size }).body,
      contact: null,
      bounds: glow ? [-44 * k, -38 * k, 44 * k, 38 * k] : [-44 * k, -34 * k, 44 * k, 34 * k],
      defs: glow ? [`<filter id="${uid}-glow" filterUnits="userSpaceOnUse" x="${r(-60 * k)}" y="${r(-55 * k)}" width="${r(120 * k)}" height="${r(110 * k)}"><feGaussianBlur stdDeviation="${r(9 * k)}"/></filter>`] : [],
    };
  },

  /** About 40 tall: a hooked stem just straightening, two oval seed leaves, the seed hull still on one tip. */
  sprout(F, L) {
    const spine = [[0, 2], [1.4, -10], [3.6, -20], [2.8, -29], [0, -35]];
    const stem = F(tube(spine, [4.6, 3.6]), { ...ST.stem, lw: 2, depth: 2.5, light: null });
    const left = leaf([0, -35], [-17, -42], 10.5, { bend: 0.1, fat: 0.5, tipW: 0 });
    const right = leaf([0.5, -35], [19, -46], 11, { bend: -0.12, fat: 0.5 });
    const leaves = F(left + right, { ...ST.leaf, lw: 2, depth: 3.5, light: null, texOpacity: 0.3, extra: L('M-1 -36Q-8 -39.5 -13 -40.6M1.5 -36.5Q9 -41 15 -44', C.leafLine, 1.2, ' opacity="0.6"') });
    const hull = STAGES.seed(F, L, { size: 9, at: [-17, -42], rot: -70 }).body;
    return {
      body: stem + leaves + hull,
      contact: [1, 1, 13, 2.6],
      bounds: [-24, -52, 24, 5],
    };
  },

  /** About 90 tall: the seed leaves low down, two pairs of small heart-shaped leaves. */
  small(F, L) {
    const spine = [[0, 2], [-0.8, -26], [0.8, -56], [0, -84]];
    const p = plant(F, L, spine, [6.8, 4.4], [
      { t: 0.24, side: -1, len: 13, w: 7.5, up: 18, droop: 0.05, petiole: 0.05, back: true },
      { t: 0.26, side: 1, len: 13, w: 7.5, up: 22, droop: 0.05, petiole: 0.05 },
      { t: 0.68, side: -1, len: 27, w: 19, up: 24, droop: 0.12, back: true },
      { t: 0.54, side: 1, len: 33, w: 23, up: 6, droop: 0.2 },
      { t: 0.93, side: -1, len: 15, w: 10, up: 58, droop: 0.02, petiole: 0.06 },
      { t: 0.95, side: 1, len: 14, w: 9.5, up: 62, droop: 0.02, petiole: 0.06, back: true },
    ], { lwScale: 0.9 });
    return { body: p.back.join('') + p.stem + p.front.join(''), contact: [1, 1, 18, 3.4], bounds: [-36, -99, 38, 5] };
  },

  /** About 180 tall: a straight young stem with five heart-shaped leaves, the youngest folded upwards at the top. */
  medium(F, L) {
    const spine = [[0, 2], [-1, -50], [1.5, -110], [0, -168]];
    const p = plant(F, L, spine, [10, 5.5], [
      { t: 0.22, side: -1, len: 54, w: 38, up: 8, droop: 0.22 },
      { t: 0.36, side: 1, len: 58, w: 40, up: 10, droop: 0.22, back: true },
      { t: 0.58, side: -1, len: 46, w: 32, up: 14, droop: 0.18, back: true },
      { t: 0.7, side: 1, len: 42, w: 30, up: 18, droop: 0.16 },
      { t: 0.92, side: -1, len: 20, w: 13, up: 50, droop: 0.04, petiole: 0.06 },
      { t: 0.95, side: 1, len: 19, w: 12, up: 60, droop: 0.03, petiole: 0.06, back: true },
    ]);
    return { body: p.back.join('') + p.stem + p.front.join(''), contact: [1, 1, 24, 4], bounds: [-64, -186, 68, 5] };
  },

  /** About 300 tall: big drooping leaves and a closed green bud, nodding a little to the right. */
  large(F, L, { uid }) {
    const spine = [[0, 2], [-1.5, -80], [1.5, -170], [3, -240], [8, -268]];
    const p = plant(F, L, spine, [14, 8], [
      { t: 0.17, side: -1, len: 80, w: 56, up: 6, droop: 0.26 },
      { t: 0.3, side: 1, len: 84, w: 58, up: 8, droop: 0.26, back: true },
      { t: 0.47, side: -1, len: 70, w: 48, up: 10, droop: 0.22, back: true },
      { t: 0.6, side: 1, len: 66, w: 46, up: 12, droop: 0.22 },
      { t: 0.76, side: -1, len: 46, w: 32, up: 18, droop: 0.16 },
      { t: 0.86, side: 1, len: 34, w: 23, up: 30, droop: 0.1, back: true },
    ]);
    // the bud: a pointed green head wrapped in spiky bracts, nodding to the right
    const map = headMap([14, -286], { tilt: 24 });
    const bud = mapD(smooth([[-18, 10], [-21, -6], [-14, -20], [-4, -30], [2, -36], [8, -28], [18, -16], [21, -2], [17, 12], [6, 18], [-7, 18]], { tension: 0.9 }), map);
    const br = rng(19);
    const outer = [];
    for (let i = 0; i < 8; i++) {
      // outer bracts from around the base, fanning up and out, their tips curling away from the bud
      const x = -17 + i * 4.9 + (br() - 0.5) * 2;
      const base = map([x, 12 - Math.abs(x) * 0.2]);
      const ang = (-90 + (x / 17) * 48 + (br() - 0.5) * 10) * (Math.PI / 180);
      const len = 22 + br() * 12 - Math.abs(x) * 0.2;
      const tip = map([x + Math.cos(ang) * len, 12 + Math.sin(ang) * len]);
      outer.push(petal(base, tip, 9 + br() * 3, { bend: (x / 17) * -0.22, fat: 0.35 }));
    }
    for (const [x, y, l, a] of [[-2, -14, 22, -96], [5, -16, 20, -78]]) {
      outer.push(petal(map([x, y]), map([x + Math.cos(a * Math.PI / 180) * l, y + Math.sin(a * Math.PI / 180) * l]), 8, { bend: 0.1, fat: 0.35 }));
    }
    // two sepals curling down below the bud
    const sepals = petal(map([-12, 14]), map([-26, 24]), 8, { bend: -0.25 }) + petal(map([12, 15]), map([26, 27]), 8, { bend: 0.25 });
    const budForms =
      F(sepals, { ...ST.leaf, lw: 1.8, depth: 3, light: null, texOpacity: 0.25 }) +
      F(bud, { ...ST.leaf, light: null, depth: 16, shadeOpacity: 0.75, texOpacity: 0.5 }) +
      F(outer.join(''), { ...ST.leaf, lw: 1.8, depth: 4, lightDepth: 5, texOpacity: 0.25 });
    return {
      body: p.back.join('') + p.stem + `<g id="${uid}-head">${budForms}</g>` + p.front.join(''),
      contact: [2, 1, 30, 4.5],
      bounds: [-95, -316, 96, 5],
    };
  },

  /** The full bloom, taller than grandpa: about 505 to the top petal, head about 214 across. */
  bloom(F, L, { uid }) {
    const H = [18, -398];
    const spine = [[0, 2], [-2, -110], [1, -220], [5, -310], [12, -358], [16, -378]];
    const p = plant(F, L, spine, [19, 12], [
      { t: 0.14, side: -1, len: 112, w: 78, up: 4, droop: 0.28 },
      { t: 0.25, side: 1, len: 116, w: 80, up: 6, droop: 0.28, back: true },
      { t: 0.41, side: -1, len: 98, w: 68, up: 8, droop: 0.26, back: true },
      { t: 0.53, side: 1, len: 92, w: 64, up: 10, droop: 0.24 },
      { t: 0.68, side: -1, len: 74, w: 50, up: 12, droop: 0.2 },
      { t: 0.8, side: 1, len: 56, w: 38, up: 16, droop: 0.16, back: true },
    ]);
    // the head, turned a little to the right and tipped down towards the viewer
    const map = headMap(H, { k: 0.93, ky: 0.94, tilt: 6 });
    const calyx = ring(headMap([H[0] - 9, H[1] + 2], { k: 0.9, ky: 0.92, tilt: 6 }), 14, 38, 30, 20, 0.1, 23);
    const back = ring(map, 17, 46, 60, 27, 0.18, 3);
    const front = ring(map, 19, 44, 52, 25, 0, 5);
    const dmap = headMap([H[0] + 4, H[1] + 1], { k: 0.93, ky: 0.94, tilt: 6 });
    const disk = mapD(roundForm(0, 0, 52, 50, { n: 12, wobble: 0.025, seed: 8 }), dmap);
    const florets = spiral(52, dmap, { spacing: 4.1, len: 6.4, wid: 2.8, rim: 0.97 });
    const under =
      `<path d="${seedShapes(florets.filter((f) => f.rr < 52 * 0.78))}" fill="${C.seed}" opacity="0.75"/>` +
      `<path d="${seedShapes(florets.filter((f) => f.rr >= 52 * 0.78))}" fill="${C.diskLight}" opacity="0.8"/>`;
    const head =
      F(calyx, { ...ST.leaf, lw: 2, depth: 6, light: null }) +
      F(back, ST.petalBack) +
      F(front, ST.petal) +
      F(disk, { ...ST.disk, under });
    return {
      body: p.back.join('') + p.stem + p.front.join('') + `<g id="${uid}-head">${head}</g>`,
      contact: [2, 1, 40, 6],
      bounds: [-124, -508, 134, 6],
    };
  },

  /** Late summer: the stem bends over and the heavy, ripe head hangs to the right, about 160 across. */
  seedhead(F, L, { uid }) {
    const H = [98, -350];
    const spine = [[0, 2], [-2, -110], [0, -220], [6, -320], [18, -380], [42, -406], [68, -400], [84, -380]];
    const p = plant(F, L, spine, [19, 11], [
      { t: 0.07, side: -1, len: 100, w: 68, up: -6, droop: 0.36 },
      { t: 0.14, side: 1, len: 104, w: 70, up: -4, droop: 0.36, back: true },
      { t: 0.22, side: -1, len: 88, w: 60, up: -2, droop: 0.34, back: true },
      { t: 0.29, side: 1, len: 74, w: 52, up: 0, droop: 0.32 },
      { t: 0.37, side: -1, len: 58, w: 40, up: 2, droop: 0.3 },
    ]);
    // the heavy head hangs face down to the lower right; we look up into it from below, so the disk is a tipped
    // ellipse and the green back of the head shows above it, where the neck goes in
    const map = headMap(H, { k: 1, ky: 0.58, tilt: -38 });
    const back = mapD(roundForm(0, -24, 64, 62, { n: 12, wobble: 0.04, seed: 31 }), map);
    const bracts = ring(headMap(H, { k: 1, ky: 0.58, tilt: -38 }), 9, 50, 22, 15, 0, 53, { arc: [-Math.PI * 1.02, 0.02], droop: 0.2 });
    const wiltBack = ring(map, 14, 56, 26, 14, 0.2, 41, { droop: 0.8, curl: 0.5, lenVar: 0.6, skip: 0.2 });
    const disk = mapD(roundForm(0, 0, 60, 58, { n: 12, wobble: 0.03, seed: 9 }), map);
    const wiltFront = ring(map, 5, 56, 28, 13, 0, 43, { arc: [Math.PI * 0.15, Math.PI * 0.95], droop: 1.1, curl: 0.6, lenVar: 0.5 });
    const head =
      F(bracts, { ...ST.leaf, lw: 2, depth: 4, light: null, texOpacity: 0.3 }) +
      F(back, { ...ST.leaf, depth: 14, lightDepth: 12 }) +
      F(wiltBack, ST.wilt) +
      F(disk, { ...ST.disk, depth: 16, under: ripeSeeds(58, map) }) +
      F(wiltFront, ST.wilt);
    return {
      body: p.back.join('') + p.stem + `<g id="${uid}-head">${head}</g>` + p.front.join(''),
      contact: [2, 1, 38, 6],
      bounds: [-110, -440, 180, 6],
    };
  },

  /** The ripe head cut off, face on, with a stub of stem (page 8). Origin at the centre of the disk. */
  'seedhead-cut'(F, L) {
    const map = headMap([0, 0], { k: 1, ky: 0.96, tilt: -8 });
    const stub = F(tube([[20, 40], [36, 66], [42, 86]], [15, 12]), { ...ST.stem, depth: 6 });
    const calyx = ring(headMap([-4, 3], { k: 1, ky: 0.96, tilt: -8 }), 15, 52, 22, 16, 0.25, 51);
    const wilt = ring(map, 18, 56, 24, 13, 0.05, 41, { droop: 0.45, curl: 0.7, lenVar: 0.7, skip: 0.3 });
    const disk = mapD(roundForm(0, 0, 60, 58, { n: 12, wobble: 0.03, seed: 9 }), map);
    return {
      body: stub + F(calyx, { ...ST.leaf, lw: 2, depth: 6, light: null }) + F(wilt, ST.wilt) + F(disk, { ...ST.disk, depth: 16, under: ripeSeeds(58, map) }),
      contact: null,
      bounds: [-90, -86, 90, 96],
    };
  },
};

export const SUNFLOWER_STAGES = Object.keys(STAGES);

/**
 * A growth stage as a group, origin as documented per stage. Options:
 * - facing: 'right' (default) | 'left': the side the head turns or hangs to; mirrored before shading.
 * - id: group id and id prefix (default `sunflower-<stage>[-left]`); give each copy in one file its own.
 * - c: the page's Crayon. Defs go into it and stroke masks are shared. Without it, the group has its own <defs>.
 * - size: seed length for `seed` (default 11; about 26 for close-ups) and `seed-soil` (default 20).
 * - glow: `seed-soil` only: the warm glow of page 4.
 * - overcast: page 3: no light strokes, softer shadows.
 * The head of `large`, `bloom` and `seedhead` is the group `<id>-head` (for a nod animation).
 */
export function sunflower(stage, { facing = 'right', id, c = null, size, glow = false, overcast = false } = {}) {
  if (!STAGES[stage]) throw new Error(`Unknown sunflower stage "${stage}". Known: ${SUNFLOWER_STAGES.join(', ')}`);
  if (facing !== 'left' && facing !== 'right') throw new Error(`facing must be "left" or "right", not "${facing}"`);
  const uid = id ?? `sunflower-${stage}${facing === 'left' ? '-left' : ''}`;
  const own = !c;
  const cr = c ?? new Crayon(uid);
  const s = facing === 'left' ? -1 : 1;
  const M = (d) => (s === 1 ? d : mapD(d, ([x, y]) => [-x, y]));
  // X mirrors raw markup (every d attribute); F mirrors a form's path and its under/extra markup; L is a plain
  // line for use inside a form's extra (F mirrors it there).
  const X = (markup) => (s === 1 ? markup : markup.replace(/ d="([^"]+)"/g, (_, d) => ` d="${M(d)}"`));
  const F = (d, style) => {
    const st = { ...style, under: X(style.under ?? ''), extra: X(style.extra ?? '') };
    const [, , bw, bh] = bbox(d);
    // big forms in whole units: invisible at page scales, and a quarter less path data
    return cr.form(mapD(M(d), (p) => p, Math.max(bw, bh) > 60), overcast ? { ...st, light: null, shadeOpacity: 0.4 } : st);
  };
  const L = (d, colour, w, extra) => cr.line(d, colour, w, extra);
  const opts = { uid, X, ...(size ? { size } : {}), glow };
  const { body, contact, bounds, defs = [] } = STAGES[stage](F, L, opts);
  const [x0, y0, x1, y1] = s === 1 ? bounds : [-bounds[2], bounds[1], -bounds[0], bounds[3]];
  const m = 14;
  const fine = stage === 'seed' && (size ?? 11) < 18;
  cr.defs.push(
    waxFilter(`${uid}-wax`, { region: [Math.floor(x0 - m), Math.floor(y0 - m), Math.ceil(x1 - x0 + 2 * m), Math.ceil(y1 - y0 + 2 * m)], wobble: fine ? 0.6 : 1.6, tooth: fine ? 0.2 : 0.4, seed: 9 }),
    ...defs,
  );
  const shadow = contact ? cr.contact(contact[0] * s, contact[1], contact[2], contact[3], C.contact, overcast ? 0.3 : 0.5) : '';
  const group = `${shadow}<g filter="url(#${uid}-wax)">${body}</g>`;
  return own ? `<g id="${uid}"><defs>${cr.defs.join('')}</defs>${group}</g>` : `<g id="${uid}">${group}</g>`;
}

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1750, Hh = 900, G = 800;
  const c = new Crayon('sf');
  c.defs.push(...paperDefs('sf-paper'));
  const groups = [];
  const place = (stage, x, y, opts = {}) =>
    groups.push(sunflower(stage, { id: `pose-${opts.name ?? stage}`, c, ...opts }).replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y})">`));

  // context (background): a soil bed along the ground line, and two cut-away mounds for the seed in the soil
  // (pages 3 and 4 draw their own mound; these only show how the pocket sits in the topsoil)
  const bed = smooth([[330, G - 6], [700, G - 12], [1100, G - 4], [1770, G - 10], [1770, Hh + 20], [330, Hh + 20], [300, G + 20]], { tension: 0.5 });
  const cutaway = (y0) => {
    const top = [[30, y0 + 44], [80, y0 + 18], [150, y0], [220, y0 + 8], [280, y0 + 34], [310, y0 + 50]];
    const topsoil = smooth([...top, [310, y0 + 118], [170, y0 + 124], [30, y0 + 120]], { tension: 0.6 });
    const under = smooth([[30, y0 + 114], [170, y0 + 120], [310, y0 + 112], [310, y0 + 162], [30, y0 + 162]], { tension: 0.4 });
    const sand = smooth([[30, y0 + 156], [170, y0 + 162], [310, y0 + 152], [310, y0 + 200], [30, y0 + 200]], { tension: 0.4 });
    return (
      c.form(sand, { fill: C.sand, shade: C.sandShade, line: null, depth: 8, texOpacity: 0.3 }) +
      c.form(under, { fill: C.soilLight, shade: C.soil, line: null, depth: 8, texOpacity: 0.35 }) +
      c.form(topsoil, { ...ST.soil, depth: 10, lightDepth: 16 })
    );
  };
  const background =
    `<rect width="${W}" height="${Hh}" fill="${C.paper}"/>` +
    `<g filter="url(#sf-wax-bg)">` +
    c.form(bed, { ...ST.soil, depth: 8, lightDepth: 14, texOpacity: 0.4 }) +
    cutaway(190) +
    cutaway(470) +
    `</g>`;
  c.defs.push(waxFilter('sf-wax-bg', { region: [0, 160, W, Hh - 160] }));

  // seeds: at scale 1 and close up; the seed in its pocket in the cut-away (and with the page-4 glow)
  place('seed', 100, 100, { name: 'seed' });
  place('seed', 200, 100, { name: 'seed-close', size: 26 });
  place('seed-soil', 175, 262, { name: 'seed-soil' });
  place('seed-soil', 175, 542, { name: 'seed-soil-glow', glow: true });
  // the growth series on one ground line, all at scale 1
  place('sprout', 400, G);
  place('small', 480, G);
  place('medium', 610, G);
  place('large', 790, G);
  place('bloom', 1040, G);
  place('seedhead', 1330, G);
  place('seedhead-cut', 1640, 250);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}">
<!-- Sunflower model sheet: every growth stage at scale 1. Plants: origin at the stem base on the ground (0,0), facing right; light from the upper left. Seeds and the cut head: origin at their centre. -->
<defs>
${c.defs.join('\n')}
</defs>
<g id="background">${background}</g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture"><rect width="${W}" height="${Hh}" filter="url(#sf-paper-tooth)" opacity="0.14"/></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
