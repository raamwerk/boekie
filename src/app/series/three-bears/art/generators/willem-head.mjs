// Uncle Willem's head in every view, with his expressions. His jaw, brows and muzzle are heavier than those of the
// young bears, so he does not use bear-head.mjs; the rules are the same. What he wears on his face belongs to his
// outfit (see willem.mjs), not to his head.
//
//   willemHead(b, { at: [0, -255], tilt: 3, view: 'quarter', face: 'friendly', day, wear: { front(h) { ... } } });
//
// Expressions are written once, in the coordinates of the front view: 0, 0 is the centre of the head, the eyes are at
// x -26 and 26, the nose at y 11 and the mouth around y 45.
import { place } from './ink.mjs';
import { mix, WHITE } from './palette.mjs';

const MOUTH = '#4a1f24';
const TONGUE = '#e8786a';
const BLUSH = '#d9402f';
const BROW = '#431a10';

/** How far the eyes are from the middle in the front view. */
const EYE = 26;

const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
const both = (half) => [[0, -58], ...half, ...mirror(half).reverse()];
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * `eyes`: per side of the page [x, how wide things around that eye still look]. `mouth` moves a point of the mouth to
 * the view. `back` is where the side of the head ends, for what goes around it.
 */
const HEADS = {
  front: {
    contour: both([[35, -52], [57, -31], [63, -4], [66, 16], [80, 29], [63, 33], [71, 46], [53, 46], [42, 58], [19, 66]]),
    ears: [{ x: -50, y: -49 }, { x: 50, y: -49 }],
    crown: [[-12, -57], [2, -58]],
    tufts: [[[60, 16], [52, 22]], [[56, 40], [47, 38]], [[-60, 16], [-52, 22]], [[-56, 40], [-47, 38]]],
    muzzle: [0, 27, 42, 30],
    lines: [[[-41, 27], [-35, 11], [-17, 1]], [[41, 25], [33, 48], [14, 59]]],
    eyes: { '-1': [-EYE, 1], 1: [EYE, 1] },
    nose: [[-19, 8], [-9, 3], [9, 3], [19, 8], [11, 21], [0, 26], [-11, 21]],
    shine: [6, 9],
    lip: [[0, 25], [1, 36]],
    cheeks: [-52, 52],
    mouth: ([x, y]) => [x, y],
    temples: { '-1': [-61, -30], 1: [61, -30] },
  },
  // turned to the right
  quarter: {
    contour: [[2, -58], [36, -51], [57, -30], [61, -10], [66, 5], [77, 18], [77, 38], [64, 54], [38, 65], [8, 66], [-20, 60], [-31, 50], [-52, 52], [-46, 38], [-69, 34], [-59, 15], [-59, -10], [-56, -33], [-34, -51]],
    ears: [{ x: 42, y: -47, sx: 0.78 }, { x: -39, y: -49 }],
    crown: [[-6, -58], [8, -58]],
    tufts: [[[-52, 17], [-43, 23]], [[-34, 44], [-26, 41]]],
    muzzle: [43, 29, 35, 29],
    lines: [[[5, 31], [11, 13], [25, 3]], [[14, 48], [25, 58], [38, 60]]],
    eyes: { '-1': [3, 1], 1: [45, 0.66] },
    /** The far brow ends on the edge of the head. */
    brows: { 1: [40, 0.5] },
    nose: [[33, 7], [41, 2], [57, 2], [64, 8], [58, 20], [50, 25], [40, 20]],
    shine: [53, 8],
    lip: [[50, 24], [50, 35]],
    cheeks: [-26],
    mouth: ([x, y]) => [48 + x * (x < 0 ? 0.95 : 0.62), y],
    temples: { '-1': [-46, -28] },
  },
  side: {
    contour: [[-8, -58], [22, -53], [43, -33], [49, -12], [60, -1], [78, 3], [87, 15], [86, 33], [76, 49], [52, 61], [20, 66], [-10, 63], [-27, 53], [-47, 54], [-42, 39], [-67, 34], [-57, 15], [-60, -10], [-53, -34], [-32, -51]],
    ears: [{ x: 9, y: -51, sx: 0.6, plain: true }],
    near: { x: -14, y: -46, sx: 0.86 },
    crown: [[-8, -58], [5, -57]],
    tufts: [[[-50, 17], [-41, 23]], [[-30, 47], [-22, 43]]],
    muzzle: [59, 29, 27, 27],
    lines: [[[31, 38], [33, 17], [47, 3]]],
    eyes: { '-1': [27, 0.72] },
    nose: [[63, 4], [76, 0], [88, 6], [90, 15], [82, 22], [69, 16]],
    shine: [79, 5],
    lip: [[82, 21], [80, 33]],
    cheeks: [4],
    /** Along the front of the muzzle, for the near half. */
    mouth: ([x, y], lip) => [lip(y) + Math.min(0, x) * 1.25, y],
    temples: { '-1': [-20, -27] },
  },
  back: {
    contour: both([[35, -52], [57, -31], [63, -4], [66, 16], [79, 29], [63, 34], [70, 46], [53, 47], [42, 58], [19, 65]]),
    ears: [{ x: -50, y: -49, plain: true }, { x: 50, y: -49, plain: true }],
    crown: [[-12, -57], [2, -58]],
    tufts: [[[60, 20], [51, 25]], [[-60, 20], [-51, 25]]],
  },
};

// --- expressions -----------------------------------------------------------------------------------------------------

/**
 * Every expression has `eyes(h)`, `mouth(h)`, and if need be `jaw`, how far the chin drops, and `jolt`, how far things
 * on his face are thrown out of place, in degrees.
 */
const EXPRESSIONS = {
  /** At ease and glad to see you. */
  friendly: {
    eyes: (h) => h.eye(-1, { look: [2, 1] }).eye(1, { look: [0, 1] }).brow(-1).brow(1),
    mouth: (h) => h.open([[-24, 40], [-8, 43], [8, 43], [25, 37], [15, 52], [1, 58], [-14, 53]], { tongue: [[-9, 52], [1, 47], [12, 50], [1, 56]] }),
  },
  /** Deep in something he reads: eyes down, lids half shut, a satisfied line of a mouth. */
  reading: {
    eyes: (h) => h.eye(-1, { pupil: 6, look: [1, 5], lid: 0.38 }).eye(1, { pupil: 6, look: [-1, 5], lid: 0.38 }).brow(-1, { y: 1 }).brow(1, { y: -2, lift: 7 }),
    mouth: (h) => h.line([[-15, 44], [-4, 48], [8, 47], [17, 42]], 4),
  },
  /** What was that? Eyes wide and up, brows high, a small round mouth. */
  surprised: {
    eyes: (h) => h.eye(-1, { r: 15, pupil: 6.2, look: [5, -6] }).eye(1, { r: 15, pupil: 6.2, look: [5, -6] }).brow(-1, { y: -5, lift: 8 }).brow(1, { y: -5, lift: 8 }),
    mouth: (h) => h.open([[-13, 42], [0, 39], [13, 42], [14, 52], [0, 60], [-14, 52]], { tongue: [[-8, 55], [0, 51], [8, 55], [0, 59]] }),
  },
  /** AAAAAH! */
  screaming: {
    jaw: 30,
    jolt: 7,
    eyes: (h) => h.eye(-1, { r: 16.5, pupil: 4.6, y: -16, look: [1, 1] }).eye(1, { r: 16.5, pupil: 4.6, y: -16, look: [1, 1] }).brow(-1, { y: -7, lift: 8, tilt: 5 }).brow(1, { y: -7, lift: 8, tilt: 5 }),
    mouth: (h) => h.open([[-29, 38], [-10, 33], [10, 33], [29, 38], [38, 63], [22, 85], [0, 91], [-22, 85], [-38, 63]], {
      tongue: [[-24, 75], [0, 64], [24, 75], [15, 86], [0, 89], [-15, 86]],
      teeth: [[-25, 39], [0, 34.5], [25, 39], [21, 46], [0, 42.5], [-21, 46]],
    }),
  },
  /** Between you and me: one eye shut, the near one in 3/4 view, and a crooked smile. */
  winking: {
    eyes: (h) => h.wink(-1).brow(-1, { y: 2, lift: 3 }).eye(1, { look: [1, 0] }).brow(1, { y: -4, lift: 7 }),
    mouth: (h) => h
      .open([[-30, 32], [-12, 42], [4, 45], [20, 42], [9, 54], [-8, 57], [-22, 50]], { tongue: [[-16, 50], [-6, 47], [4, 52], [-6, 55]], teeth: [[-25, 37], [-12, 43], [0, 46], [15, 43], [10, 48], [-6, 50], [-20, 43]] })
      .line([[-27, 27], [-34, 34]], 3),
  },
};
export const WILLEM_FACES = Object.keys(EXPRESSIONS);

/** The friendly face with the eyes on something: `look` is how far the pupils move, page right and down. */
export const friendlyTowards = (look) => ({
  ...EXPRESSIONS.friendly,
  eyes: (h) => h.eye(-1, { look }).eye(1, { look }).brow(-1).brow(1),
});

/** What draws on the face: `T` places points of the head, `near` points around an eye, `M` points of the mouth. */
function tools(d, { T, H, lids, lip, view, tilted }) {
  const sides = Object.keys(H.eyes).map(Number);
  const near = (side, pts, on = T, [cx, wide] = H.eyes[side]) => on(pts.map(([x, y]) => [cx + (x - side * EYE) * wide, y]));
  const M = (pts) => T(pts.map((p) => H.mouth(p, lip)));
  const h = {
    d, T, near, view, sides, tilted, H,
    eye(side, { r = 13.5, y = -12, pupil = 6.8, look = [0, 0], lid = 0 } = {}) {
      if (!H.eyes[side]) return h;
      const [x, sx] = H.eyes[side];
      const slim = 0.35 + sx * 0.65;
      const shape = T(d.oval(x, y, r * sx, r * 1.08, 8, 0.05));
      const [px, py] = [x + look[0] * sx, y + look[1]];
      d.patch(shape, WHITE).outline(shape, 3.2);
      d.blot(T(d.oval(px, py, pupil * slim, pupil * 1.12, 7)));
      d.patch(T(d.oval(px + 2.3 * slim, py - 2.5, 2.2 * slim, 2.2, 6)), WHITE);
      if (lid) {
        const at = y - r + 2 * r * lid;
        const L = (pts) => T(pts.map(([lx, ly]) => [x + lx * sx, ly]));
        d.patch(L([[-r - 1.5, at], [-r * 0.8, y - r], [0, y - r * 1.22], [r * 0.8, y - r], [r + 1.5, at], [0, at - 1]]), lids);
        d.line(L([[-r - 1.5, at + 1], [0, at - 2], [r + 1.5, at + 1]]), 3.6);
      }
      return h;
    },
    wink(side) {
      if (H.eyes[side]) d.line(near(side, [[-14, -6], [0, -17], [13, -8]].map(([x, y]) => [side * EYE - side * x, y])), 5.4);
      return h;
    },
    /** A bushy brow, a soft arch: `lift` raises its middle, `y` moves all of it, `tilt` drops the outer end. */
    brow(side, { y = 0, lift = 5, tilt = 0 } = {}) {
      if (!H.eyes[side]) return h;
      const at = -39.5 + y;
      const pts = [[11, at - tilt], [21, at - lift], [34, at - lift], [46, at + 3 + tilt], [43, at + 6 + tilt], [33, at - lift + 5.4], [22, at - lift + 5.8], [12, at + 4.5 - tilt]];
      d.patch(near(side, pts.map(([x, py]) => [side * x, py]), T, H.brows?.[side]), BROW, { line: 2 });
      return h;
    },
    line(pts, w) {
      const seen = view === 'side' ? pts.filter(([x]) => x < 1) : pts;
      if (seen.length > 1) d.line(M(seen), w);
      return h;
    },
    open(pts, { tongue, teeth } = {}) {
      d.patch(M(pts), MOUTH);
      if (tongue) d.patch(M(tongue), TONGUE);
      if (teeth) d.patch(M(teeth), WHITE);
      d.outline(M(pts), 3.8);
      return h;
    },
  };
  return h;
}

// --- the head --------------------------------------------------------------------------------------------------------

/**
 * @param b      the body from bear.mjs, for its lean and the way it faces
 * @param at     the centre of the head, before the lean
 * @param view   the view of the head: at most one step from that of the body
 * @param face   one of WILLEM_FACES, or an expression written like those in EXPRESSIONS
 * @param wear   what the outfit puts on his face: `under(h)` before the eyes, `front(h)` over the eyes and under the
 *               nose, `over(h)` last, `lids` the colour of the eyelids. `h.near(side, points)` places points around an eye in any view.
 */
export function willemHead(b, { fur, muzzle }, { at: [x, y], tilt = 0, scale = 0.72, view = b.view, face = 'friendly', day, wear = {} }) {
  const d = b.page;
  const H = HEADS[view];
  const look = typeof face === 'string' ? EXPRESSIONS[face] : face;
  if (!look) throw new Error(`Willem has no expression "${face}".`);
  const centre = b.bend([x + b.sway(y + 40) - b.sway(y), y]);
  const tilted = (extra) => place(...centre, tilt + extra, scale);
  const T = tilted(0);
  const jaw = view === 'back' ? 0 : (look.jaw ?? 0);
  const drop = (pts) => pts.map(([px, py]) => [px, py > 30 ? py + jaw * Math.min(1, (py - 30) / 30) : py]);

  const ear = ({ x: ex, y: ey, sx = 1, plain }, over) => {
    const E = (pts) => T(pts.map(([px, py]) => [ex + px * sx, ey + py]));
    if (over) {
      // Seen from the side the ear stands on the head: no line where it grows out of it.
      d.wash(E([[-20, 8], [-21, -6], [-13, -19], [3, -22], [17, -15], [21, 0], [17, 13], [0, 18]]), fur, { shade: 6, edge: 0, miss: 0 });
      d.line(E([[-19, 14], [-22, 0], [-15, -17], [2, -22], [17, -14], [21, 2], [15, 15]]), 4.6);
    } else d.part(E(d.oval(0, 0, 21, 21)), fur, { shade: 8, bloom: false });
    if (plain) return;
    d.patch(E(d.oval(0, 0, 11, 11, 7, 0.1)), muzzle.base, { opacity: 0.9 });
    d.line(E([[-8, 4], [0, -6], [8, 2]]), 2.4);
  };

  for (const e of H.ears) ear(e);
  d.part(T(drop(H.contour)), fur, {}, 5);
  for (const [cx, cy] of H.crown) d.line(T([[cx, cy], [cx + 6, cy - 15], [cx + 10, cy]]), 3);
  for (const t of H.tufts) d.line(T(drop(t)), 2.6);
  if (H.near) ear(H.near, true);
  if (view === 'back') return b;

  /** The front of the muzzle in profile, at height y. */
  const lip = (py) => {
    const front = drop(H.contour).filter(([px, qy]) => px > 40 && qy > -2);
    const i = front.findIndex((p, k) => k && front[k - 1][1] <= py && p[1] >= py);
    if (i < 0) return front.at(-1)[0];
    const [p, q] = [front[i - 1], front[i]];
    return lerp(p[0], q[0], (py - p[1]) / (q[1] - p[1] || 1));
  };
  const [mx, my, rx, ry] = H.muzzle;
  const low = view === 'side' ? 0.35 : 0.45;
  const oval = d.oval(mx, my + jaw * low, rx, ry + jaw * (low + 0.12));
  d.wash(T(view === 'side' ? oval.map(([px, py]) => [Math.min(px, lip(py) - 2), py]) : oval), muzzle, { under: false, shade: 8, edge: 0.25, miss: 1.5 });
  for (const l of H.lines) d.line(T(drop(l)), 3);

  const h = tools(d, { T, H, lids: wear.lids ?? mix(fur.base, day.paper, 0.14), lip, view, tilted: tilted(look.jolt ?? 0) });
  h.face = face;
  wear.under?.(h);
  look.eyes(h);
  wear.front?.(h);
  d.blot(T(H.nose));
  d.patch(T(d.oval(...H.shine, 5 * (view === 'front' ? 1 : 0.8), 2.8, 6)), day.paper);
  d.line(T(H.lip), 3);
  look.mouth(h);
  for (const cx of H.cheeks) d.patch(T(d.oval(cx, 17, 11, 8, 7, 0.12)), BLUSH, { opacity: 0.2 });
  wear.over?.(h);
  return b;
}
