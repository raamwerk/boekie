// The head all bears share, in every view, with the expressions.
//
//   bearHead(b, { fur, muzzle }, { at: [0, -227], tilt: 3, view: 'quarter', face: 'thinking', day });
//
// Expressions are written once, in the coordinates of the front view: 0, 0 is the centre of the head, the eyes are at
// x -22 and 22, the nose at y 11 and the mouth around y 35. A view moves the eyes, the brows and the muzzle to where
// they are when the head turns. Seen from the side only the near half shows, seen from behind nothing.
import { place } from './ink.mjs';
import { WHITE } from './palette.mjs';

const MOUTH = '#4a1f24';
const TONGUE = '#e8786a';
const BLUSH = '#d9402f';

const lerp = (a, b, t) => a + (b - a) * t;

const HEADS = {
  front: {
    contour: [[0, -57], [34, -49], [56, -20], [61, 10], [72, 26], [52, 30], [42, 46], [16, 57], [-16, 57], [-42, 46], [-52, 30], [-72, 26], [-61, 10], [-56, -20], [-34, -49]],
    ears: [{ x: -45, y: -45, sx: 1 }, { x: 45, y: -45, sx: 1 }],
    fur: [[-10, -57], [2, -58], [13, -56], [-64, 20], [66, 17]],
    muzzle: [0, 24, 32, 25],
    lines: [[[-31, 27], [-25, 9], [-10, 1]], [[31, 23], [24, 43], [8, 49]]],
    eyes: { '-1': [-22, 1.08, 1.06], 1: [22, 0.94, 0.95] },
    cheeks: [[-42, 14, 12], [42, 14, 12]],
    mouth: ([x, y]) => [x, y],
  },
  // turned to the right: the muzzle stands out over the far cheek
  quarter: {
    contour: [[2, -57], [34, -49], [54, -26], [58, -8], [63, 5], [70, 18], [68, 34], [56, 48], [32, 57], [2, 58], [-28, 50], [-41, 35], [-64, 31], [-55, 12], [-56, -18], [-34, -48]],
    ears: [{ x: 41, y: -45, sx: 0.78 }, { x: -37, y: -47, sx: 1 }],
    fur: [[-4, -57], [8, -58], [18, -55], [-57, 23]],
    muzzle: [40, 25, 28, 24],
    lines: [[[8, 30], [14, 11], [28, 2]], [[13, 41], [22, 49], [34, 51]]],
    eyes: { '-1': [4, 1.02, 1.05], 1: [40, 0.7, 0.96] },
    cheeks: [[-18, 17, 12]],
    mouth: ([x, y]) => [44 + x * (x < 0 ? 0.92 : 0.66), y],
  },
  side: {
    contour: [[-8, -57], [22, -52], [42, -32], [48, -10], [58, 0], [74, 4], [80, 15], [77, 29], [66, 42], [46, 52], [18, 58], [-14, 56], [-36, 46], [-44, 35], [-65, 32], [-55, 14], [-58, -8], [-51, -32], [-32, -50]],
    ears: [{ x: 8, y: -49, sx: 0.6, plain: true }],
    near: { x: -14, y: -44, sx: 0.86 },
    fur: [[-10, -57], [0, -58], [10, -56], [-57, 23]],
    muzzle: [56, 25, 22, 22],
    lines: [[[34, 34], [36, 14], [48, 3]]],
    eyes: { '-1': [27, 0.74, 1.05] },
    cheeks: [[8, 18, 11]],
    /** Along the front of the muzzle, for the near half; the jaw keeps its thickness under an open mouth. */
    mouth: ([x, y], lip) => {
      const low = y > 34 ? 34 + (y - 34) * 0.62 : y;
      return [lip(low) + Math.min(0, x) * 1.2, low];
    },
  },
  back: {
    contour: [[0, -57], [34, -49], [56, -20], [61, 10], [70, 27], [52, 31], [42, 46], [16, 56], [-16, 56], [-42, 46], [-52, 31], [-70, 27], [-61, 10], [-56, -20], [-34, -49]],
    ears: [{ x: -45, y: -45, sx: 1, plain: true }, { x: 45, y: -45, sx: 1, plain: true }],
    fur: [[-12, -56], [1, -58], [12, -56], [-62, 20], [64, 17]],
    muzzle: undefined,
  },
};

// --- expressions -----------------------------------------------------------------------------------------------------

/** Every expression draws with `f`: eyes, brow, cheeks, nose and mouth; `jaw` drops the chin for a wide open mouth. */
const EXPRESSIONS = {
  /** At ease, looking ahead. */
  calm(f) {
    f.eyes({ y: -15, r: 14, pupil: 6.6, look: [2, 0] });
    f.brow(-1, [[-35, -36], [-24, -41], [-12, -37]], 4).brow(1, [[12, -38], [23, -43], [35, -38]], 4);
    f.nose();
    f.line([[-15, 33], [-4, 38], [8, 37], [17, 31]], 3.8);
  },

  /** Working something out: eyes up and aside, one brow high, a smile in one corner. */
  thinking(f) {
    f.eyes({ y: -15, r: 14, pupil: 6.4, look: [5, -5] });
    f.brow(-1, [[-36, -34], [-24, -37], [-11, -34]], 4).brow(1, [[11, -40], [23, -50], [37, -43]], 4);
    f.nose();
    f.line([[-12, 36], [2, 39], [16, 34], [22, 29]], 3.8).line([[19, 26], [25, 32]], 2.8);
  },

  /** Glad, talking: eyes and an open mouth towards where he points. */
  glad(f) {
    f.eyes({ y: -15, r: 14, pupil: 6.8, look: [6, 0] });
    f.brow(-1, [[-36, -36], [-24, -42], [-11, -38]], 4).brow(1, [[11, -40], [23, -46], [37, -40]], 4);
    f.nose();
    f.open([[-20, 30], [0, 34], [21, 29], [17, 42], [4, 49], [-10, 44]], [[-7, 44], [4, 39], [13, 42], [4, 48]]);
  },

  /** A fright: eyes wide, small pupils, brows up high, a small round mouth. */
  startled: Object.assign(
    (f) => {
      f.eyes({ y: -16, r: 17, pupil: 4.6, look: [1, 1] });
      f.brow(-1, [[-37, -42], [-27, -51], [-14, -51]], 4).brow(1, [[14, -52], [27, -53], [37, -44]], 4);
      f.nose();
      f.open([[-12, 34], [0, 31], [12, 34], [14, 46], [0, 55], [-14, 46]], [[-8, 50], [0, 46], [8, 50], [0, 54]]);
    },
    { jaw: 5 },
  ),

  /** Calling to someone far off: eyes squeezed a little, the mouth as wide as it goes. */
  calling: Object.assign(
    (f) => {
      f.eyes({ y: -17, r: 12.5, pupil: 6.2, look: [4, 1] });
      f.brow(-1, [[-37, -34], [-25, -39], [-12, -33]], 4.6).brow(1, [[12, -34], [24, -41], [37, -36]], 4.6);
      f.nose();
      f.open([[-24, 32], [-8, 30], [8, 30], [24, 31], [22, 48], [0, 62], [-22, 48]], [[-14, 53], [0, 46], [14, 53], [0, 61]], { teeth: [[-15, 31], [0, 30], [15, 31], [12, 37], [-12, 37]] });
    },
    { jaw: 11 },
  ),

  /** A whisper: eyes aside, brows up, a small pursed mouth. */
  whispering(f) {
    f.eyes({ y: -15, r: 14.5, pupil: 6.4, look: [7, 1] });
    f.brow(-1, [[-35, -42], [-23, -46], [-11, -39]], 4).brow(1, [[11, -40], [23, -48], [35, -43]], 4);
    f.nose();
    f.open([[-11, 34], [0, 31], [11, 33], [13, 41], [0, 47], [-13, 42]], undefined, { teeth: [[-8, 34], [0, 32.5], [8, 33.5], [8, 37], [-8, 37.5]], line: 3.4 });
    f.line([[-21, 32], [-24, 38], [-20, 45]], 2.6);
  },

  /** Raring to go: a wide toothy grin under low, eager brows. */
  grinning(f) {
    f.eyes({ y: -14, r: 14, pupil: 7.4, look: [1, 1] });
    f.brow(-1, [[-37, -37], [-24, -37], [-11, -31]], 4.6).brow(1, [[11, -32], [23, -39], [37, -39]], 4.6);
    f.cheeks();
    f.nose();
    f.open([[-27, 29], [-9, 33], [9, 33], [27, 28], [19, 44], [0, 50], [-19, 44]], undefined, { teeth: [[-22, 31], [-8, 33.5], [8, 33.5], [22, 30], [17, 38], [0, 40], [-17, 38]] });
    f.line([[0, 34], [0, 39]], 2);
  },

  /** Laughing out loud, eyes shut. */
  laughing(f) {
    f.shut();
    f.cheeks();
    f.nose();
    f.open([[-27, 30], [-8, 34], [8, 34], [27, 29], [19, 49], [0, 57], [-19, 49]], [[-13, 48], [0, 43], [13, 47], [0, 55]]);
    f.patch([[-18, 32], [-4, 34.5], [-6, 41], [-16, 39]], WHITE).patch([[4, 34.5], [18, 32], [15, 39], [6, 41]], WHITE);
  },

  /** Somewhere else: big shining eyes on something high up, a small soft smile. */
  dreaming(f) {
    f.eyes({ y: -15, r: 15.5, pupil: 9.6, look: [4, -5], shine: true });
    f.brow(-1, [[-36, -36], [-25, -44], [-12, -44]], 3).brow(1, [[12, -45], [25, -46], [36, -38]], 3);
    f.cheeks();
    f.nose();
    f.open([[-10, 34], [0, 36], [10, 33], [6, 41], [0, 43], [-6, 41]], undefined, { line: 3 });
  },
};
export const FACES = Object.keys(EXPRESSIONS);

function features(d, T, H, day, lip) {
  const { eyes, cheeks } = H;
  const mouth = (p) => H.mouth(p, lip);
  const sides = Object.keys(eyes).map(Number);
  /** Points around an eye in the front view. */
  const near = (side, pts) => T(pts.map(([x, y]) => [eyes[side][0] + (x - side * 22) * (H === HEADS.front ? 1 : eyes[side][1]), y]));
  const M = (pts) => T(pts.map(mouth));
  const f = {
    /** The view of the head, for an expression that has to differ per view. */
    view: Object.keys(HEADS).find((name) => HEADS[name] === H),
    eyes({ y = -15, r = 14, pupil = 6, look = [0, 0], shine = false }) {
      for (const side of sides) {
        const [x, sx, sy] = eyes[side];
        const eye = T(d.oval(x, y, r * sx, r * 1.12 * sy, 8, 0.05));
        const slim = Math.min(1, 0.35 + sx * 0.65);
        const [px, py] = [x + look[0] * Math.min(1, sx), y + look[1]];
        d.patch(eye, WHITE).outline(eye, 3.6);
        d.blot(T(d.oval(px, py, pupil * slim, pupil * 1.15, 7)));
        d.patch(T(d.oval(px + 2.4 * slim, py - 2.6, 2.2, 2.2, 6)), WHITE);
        if (shine) d.patch(T(d.oval(px - 4, py + 5, 3, 3, 6)), WHITE);
      }
      return f;
    },
    /** Eyes shut with pleasure. */
    shut() {
      const lids = { '-1': [[-35, -9], [-22, -24], [-9, -11]], 1: [[9, -12], [22, -26], [36, -12]] };
      const brows = { '-1': [[-33, -31], [-22, -38], [-11, -34]], 1: [[11, -35], [22, -41], [34, -34]] };
      for (const side of sides) d.line(near(side, lids[side]), 5).line(near(side, brows[side]), 3);
      return f;
    },
    brow(side, pts, w) {
      if (eyes[side]) d.line(near(side, pts), w);
      return f;
    },
    cheeks() {
      for (const [x, y, r] of cheeks) d.patch(T(d.oval(x, y, r, 8, 7, 0.12)), BLUSH, { opacity: 0.24 });
      return f;
    },
    nose() {
      if (H === HEADS.side) {
        d.blot(T([[62, 4], [74, 1], [83, 7], [84, 14], [77, 19], [67, 14]]));
        d.patch(T(d.oval(75, 6, 3.4, 2.2, 6)), day.paper);
        d.line(T([[77, 18], [75, 27]]), 2.8);
        return f;
      }
      const N = ([x, y]) => [mouth([x, y])[0] + (H === HEADS.quarter ? 3 : 0), y];
      d.blot(T([[-13, 7], [0, 4], [13, 7], [7, 17], [0, 20], [-7, 17]].map(N)));
      d.patch(T(d.oval(...N([4, 9]), 4, 2.4, 6)), day.paper);
      d.line(T([N([0, 19]), mouth([1, 27])]), 2.8);
      return f;
    },
    line(pts, w) {
      if (H !== HEADS.side) return d.line(M(pts), w), f;
      // From the side the far half of the mouth lies behind the muzzle: the line stops at the middle.
      const seen = pts.filter(([x]) => x < 0);
      const next = pts[seen.length];
      if (!seen.length || (next && seen.at(-1) !== pts[seen.length - 1])) return f;
      const from = seen.at(-1);
      if (next) seen.push([0, lerp(from[1], next[1], -from[0] / (next[0] - from[0]))]);
      if (seen.length > 1) d.line(M(seen), w);
      return f;
    },
    patch: (pts, color) => (d.patch(M(pts), color), f),
    open(pts, tongue, { teeth, line = 3.6 } = {}) {
      d.patch(M(pts), MOUTH);
      if (tongue) d.patch(M(tongue), TONGUE);
      if (teeth) d.patch(M(teeth), WHITE);
      d.outline(M(pts), line);
      return f;
    },
  };
  return f;
}

// --- the head --------------------------------------------------------------------------------------------------------

/**
 * @param b     the body from bear.mjs, for its lean and the way it faces
 * @param c     the colours, { fur, muzzle }
 * @param at    the centre of the head, before the lean
 * @param view  the view of the head: at most one step from that of the body
 * @param face  one of FACES, or a function that draws with `f`
 */
export function bearHead(b, c, { at: [x, y], tilt = 0, scale = 1, view = b.view, face = 'calm', day }) {
  const d = b.page;
  const H = HEADS[view];
  // The head leans with the neck, not with the crown.
  const T = place(...b.bend([x + b.sway(y + 40) - b.sway(y), y]), tilt, scale);
  const draw = typeof face === 'function' ? face : EXPRESSIONS[face];
  if (!draw) throw new Error(`No expression "${face}".`);
  const jaw = view === 'back' ? 0 : (draw.jaw ?? 0);
  const drop = ([px, py]) => [px, py > 32 ? py + (jaw * (py - 32)) / 25 : py];

  const ear = ({ x: ex, y: ey, sx, plain }, over) => {
    const shape = T(d.oval(ex, ey, 21 * sx, 21));
    if (over) {
      // Seen from the side the ear stands on the head: no line where it grows out of it.
      d.wash(T([[ex - 20 * sx, ey + 8], [ex - 21 * sx, ey - 6], [ex - 13 * sx, ey - 19], [ex + 3 * sx, ey - 22], [ex + 17 * sx, ey - 15], [ex + 21 * sx, ey], [ex + 17 * sx, ey + 13], [ex, ey + 18]]), c.fur, { shade: 6, edge: 0, miss: 0 });
      d.line(T([[ex - 19 * sx, ey + 14], [ex - 22 * sx, ey], [ex - 15 * sx, ey - 17], [ex + 2 * sx, ey - 22], [ex + 17 * sx, ey - 14], [ex + 21 * sx, ey + 2], [ex + 15 * sx, ey + 15]]), 4.5);
    } else d.part(shape, c.fur, { shade: 8 });
    if (plain) return;
    d.patch(T(d.oval(ex, ey + 1, 11 * sx, 11, 7, 0.1)), c.muzzle.base, { opacity: 0.9 });
    d.line(T([[ex - 8 * sx, ey + 5], [ex, ey - 5], [ex + 8 * sx, ey + 3]]), 2.4);
  };

  for (const e of H.ears) ear(e);
  d.part(T(H.contour.map(drop)), c.fur, {}, 5);
  d.fur(T([[0, 0]])[0], T(H.fur), 13);
  if (H.near) ear(H.near, true);
  if (!H.muzzle) return b;
  const [mx, my, rx, ry] = H.muzzle;
  /** The front of the muzzle in profile, at height y. */
  const lip = (y) => {
    const front = H.contour.map(drop).filter(([px]) => px > 40);
    const i = front.findIndex((p, k) => k && front[k - 1][1] <= y && p[1] >= y);
    if (i < 0) return y < front[0][1] ? front[0][0] : front.at(-1)[0];
    const [p, q] = [front[i - 1], front[i]];
    return lerp(p[0], q[0], (y - p[1]) / (q[1] - p[1] || 1));
  };
  const muzzle = d.oval(mx, my + jaw * (view === 'side' ? 0.1 : 0.4), rx, ry + jaw * (view === 'side' ? 0.1 : 0.6));
  d.wash(T(view === 'side' ? muzzle.map(([px, py]) => [Math.min(px, lip(py) - 2), py]) : muzzle), c.muzzle, { under: false, shade: 8, edge: 0.2, miss: view === 'front' ? 4 : 2 });
  for (const l of H.lines) d.line(T(l.map(drop)), 2.6);
  draw(features(d, T, H, day, lip));
  return b;
}
