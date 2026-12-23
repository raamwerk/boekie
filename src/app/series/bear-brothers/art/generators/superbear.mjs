// Superbear: the body, the head and the arms of willem.mjs in another outfit. Until the reveal nothing on a page may
// link the two; read the warning in ../characters/manifest.md first.
//
//   const { figure, shadow } = superbear('proud', { face: 'determined', facing: 'left', day: DAY.evening });
//   figure.svg({ attrs })   // <g id="superbear-proud">, origin on the floor between his feet
//
//   capeCorner(d, x, y, { turn, scale, flipped });   // a loose tip of his cape, sticking out of something
//
// The cape is an old curtain: bright red outside, deep red inside, straight, with a wide hem at the bottom and big
// stitches. Along the sides and the bottom the bright cloth is turned over to the inside. From the clasp at his throat
// one narrow edge runs straight to the middle of the top of each shoulder and goes over it; from there the cape falls
// behind him. Nothing of it lies on the caps of his shoulders, his sleeves or his chest.
//
// Coordinates are before SIZE, as in willem.mjs. Run directly it writes characters/superbear.svg (turnaround) and
// characters/superbear-poses.svg (poses) and characters/superbear-details.svg (faces, the clasp, the corner of the cape).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { mapped } from './bear.mjs';
import { drawing, place } from './ink.mjs';
import { DAY, WHITE } from './palette.mjs';
import { footOf, limbOf, lowerBody, POSES as BODY, SIZE, willem } from './willem.mjs';
import { willemHead } from './willem-head.mjs';

const RED = { base: '#d9402f', dark: '#6e1720' };
const DEEP_RED = { base: '#94202c', dark: '#470d1c' };
const GOLD = { base: '#efb83c', dark: '#7a4a12' };
const TEAL = { base: '#2f8199', dark: '#103850' };
const OCHRE = { base: '#d99a38', dark: '#6e4010' };
const GLOVE = { base: '#f1cf46', dark: '#8a5c10' };
const MASK = '#1a2146';
const CREAM = '#fbeccb';
const COLORS = { fur: { base: '#934023', dark: '#3b140d' }, muzzle: { base: '#ecc491', dark: '#5e2414' } };

const LINE = 5;
const WAIST = -113;

// --- geometry --------------------------------------------------------------------------------------------------------

const add = (p, q, t = 1) => [p[0] + q[0] * t, p[1] + q[1] * t];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
const across = (u) => [u[1], -u[0]];
const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
const flip = (side) => (side < 0 ? mirror : (pts) => pts);
/** From `p` towards `q`, `by` units. */
const towards = (p, q, by) => add(p, unit(p, q), by);

/** Every point moved `by` units to the left of the way the line runs. */
const beside = (pts, by) => pts.map((p, i) => add(p, across(unit(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)])), by));

/** One closed form out of edges that meet in crisp corners: each edge starts where the last one ended. */
const joined = (...edges) => edges.flatMap((e) => [e[0], towards(e[0], e[1], 2), ...e.slice(1, -1), towards(e.at(-1), e.at(-2), 2)]);

/** Points along the smooth curve through `p`, as ink.mjs draws a line. */
function flow(p, n = 8) {
  const at = (k) => p[Math.max(0, Math.min(p.length - 1, k))];
  return [...p.slice(0, -1).flatMap((b, i) => {
    const [a, c, e] = [at(i - 1), at(i + 1), at(i + 2)];
    return Array.from({ length: n }, (_, k) => {
      const [t, s] = [k / n, 1 - k / n];
      return [0, 1].map((j) => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (e[j] - b[j]) / 6) + t ** 3 * c[j]);
    });
  }), p.at(-1)];
}

/** The point at `y` on an edge that runs down. */
function atY(edge, y) {
  const i = Math.max(1, edge.findIndex((p) => p[1] >= y));
  const [p, q] = edge[i] && edge.at(-1)[1] >= y ? [edge[i - 1], edge[i]] : edge.slice(-2);
  return lerp(p, q, (y - p[1]) / (q[1] - p[1] || 1));
}

// --- poses -----------------------------------------------------------------------------------------------------------

const HANG = { ...BODY.front.left, paw: [-122, -94] };
const HEAD = BODY.front.head;
/** On his hip, elbow out: closed, back view, the thumb up. */
const ON_HIP = { paw: [-73, -106], elbow: [-116, -152], front: true, view: 'back', thumbTo: 'up' };

/** As in willem.mjs; with `cape`, how it hangs: 'stream' for flight, or how far the wind takes the hem, in units. */
export const SUPERBEAR_POSES = {
  // His arms a little away from him, so the cape and the gloves stay clear of each other.
  front: { ...BODY.front, left: HANG, right: { ...HANG, paw: [122, -94], thumbTo: 'left' }, head: { ...HEAD, tilt: 0 }, face: 'proud' },
  quarter: { ...BODY.quarter, near: { ...BODY.quarter.near, paw: [-96, -92] }, far: { ...BODY.quarter.far, paw: [98, -92] }, face: 'proud' },
  side: { ...BODY.side, near: { ...BODY.side.near, paw: [14, -67.5] }, face: 'proud' },
  back: { ...BODY.back, left: { ...HANG, view: 'palm' }, right: { ...HANG, paw: [122, -94], view: 'palm', thumbTo: 'left' } },

  // Front. His right paw (page left) on his hip. His left arm (page right): elbow down, forearm out and up; a fist with
  // the palm side to us, so we see the curled fingers, the thumb straight up.
  thumb: {
    left: ON_HIP,
    right: { paw: [153, -174], elbow: [105, -146], hand: 'thumb', view: 'palm', thumbTo: 'up' },
    head: { ...HEAD, tilt: 5 }, face: 'proud',
  },

  // 3/4. Both paws on his hips, elbows out: back view, thumbs up. The wind has the cape.
  proud: {
    view: 'quarter', cape: -26,
    near: { ...ON_HIP, paw: [-60, -106], elbow: [-104, -150] },
    far: { ...ON_HIP, paw: [60, -108], elbow: [96, -152] },
    head: { at: [8, -257], tilt: -4 }, face: 'proud',
  },

  // Front, holding up something heavy that is not drawn: both paws bent back under it, palms up, thumbs to his head.
  lift: {
    left: { paw: [-112, -310], elbow: [-112, -250], lift: [2, -6], hand: 'carry', view: 'palm', pad: true, thumbTo: 'right' },
    right: { paw: [112, -310], elbow: [112, -250], lift: [2, -6], hand: 'carry', view: 'palm', pad: true, thumbTo: 'left' },
    head: { ...HEAD, at: [0, -250] }, face: 'determined',
  },

  // Flying to the right: body from the side, tipped forward, head 3/4 and held up. Paws and `thumbTo` are those of the
  // standing figure: its right is down on the page, its top is ahead, its left is up. Right arm, near: stretched ahead
  // from the shoulder, below his chin and clear of his face; a fist, back of the hand to us, thumb on top. The left arm,
  // far, lies along the other side of his body, out of sight. The legs, on the page: the right one, near, runs on from his
  // back and tummy; the left one is bent a little more. The cape goes over his shoulder on the inside of the raised arm.
  fly: {
    view: 'side', tip: 66, cape: 'stream',
    near: { paw: [65, -299], bend: 1, lift: [0, -16], hand: 'fist', view: 'back', thumbTo: 'left' }, far: null,
    limbs: { near: { hip: [4, -64], ankle: [-61, -47], pitch: 104, yaw: 82 }, far: { hip: [18, -46], ankle: [-27, -10], pitch: 84, yaw: 82 } },
    ground: [[20, 0, 80]],
    head: { at: [-38, -260], tilt: -8, view: 'quarter' }, face: 'determined',
  },
};

// --- the cape --------------------------------------------------------------------------------------------------------

/** The hem at the bottom, the cloth turned over along the sides, and the stitches. Worn or loose, always these. */
const HEM = 15;
const TURNED = 6.5;
const STITCH = { long: 8.5, gap: 6.5, weight: 3.8 };

/** Big hand-made stitches along a line. */
function stitches(d, line) {
  const pts = flow(line);
  const lengths = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  const total = lengths.reduce((sum, l) => sum + l, 0);
  const at = (run) => {
    let i = 1;
    while (i < pts.length - 1 && run > lengths[i]) run -= lengths[i++];
    return lerp(pts[i - 1], pts[i], run / (lengths[i] || 1));
  };
  const n = Math.max(1, Math.round((total - STITCH.gap) / (STITCH.long + STITCH.gap)));
  const step = total / n;
  for (let k = 0; k < n; k++) {
    const from = (k + 0.5) * step - STITCH.long / 2;
    d.line([at(from), at(from + STITCH.long)], STITCH.weight, 1, CREAM);
  }
}

/** The seam above the hem, and the stitches in it, from one side to the other. The sides run down to the hem. */
function hemOf(d, { left, hem, right }) {
  /** Where a side is `by` away from the hem, which ends in the direction of `next`. */
  const onSide = (side, next, by) => {
    const up = flow(side).reverse();
    const n = across(unit(up[0], next));
    return up.find((p) => Math.abs((p[0] - up[0][0]) * n[0] + (p[1] - up[0][1]) * n[1]) >= by) ?? up.at(-1);
  };
  const line = (by) => [onSide(left, hem[1], by), ...beside(hem, by).slice(1, -1), onSide(right, hem.at(-2), by)];
  d.line(line(HEM), 2.8);
  stitches(d, line(HEM / 2));
}

/**
 * A piece of the cape. `left` and `right` are its sides from the top down, `hem` its bottom from left to right and
 * `top` what lies between the two at the top, from right to left. `inside` shows the lining. `folds` are ink lines.
 */
function cloth(d, { left, hem, right, top = [] }, { inside = false, folds = [], shade = 12, open = [] } = {}) {
  const area = [...joined(left, hem, [...right].reverse()), right[0], ...top];
  d.wash(area, RED, { shade: inside ? 0 : shade, miss: 0.8 });
  if (inside) {
    const [l, h, r] = [beside(left, TURNED), beside(hem, HEM), beside(right, -TURNED)];
    const [a, b] = [add(h[0], [TURNED, 0]), add(h.at(-1), [-TURNED, 0])];
    d.wash([...joined([...l.slice(0, -1), a], [a, ...h.slice(1, -1), b], [b, ...r.slice(0, -1).reverse()]), r[0], ...top], DEEP_RED, { under: false, shade: 10, miss: 0.4, opacity: 1, edge: 0.2 });
  }
  for (const f of folds) d.line(f, 2.8, 0.85);
  hemOf(d, { left, hem, right });
  if (!open.includes('left')) d.line(left, LINE);
  if (!open.includes('right')) d.line(right, LINE);
  d.line(hem, LINE * 0.94);
}

/** Behind him, for the front and 3/4 view: we look at the inside. */
function capeBehind(b) {
  const { cape: wind = 0 } = b.spec;
  if (wind === 'stream' || b.view === 'back' || b.view === 'side') return;
  const { d } = b;
  const quarter = b.view === 'quarter';
  const [l0, r0] = [-1, 1].map((side) => overShoulder(b, side).middle);
  const [l1, r1] = quarter ? [-118 + wind, 66 + wind * 0.6] : [-114 + wind, 114 + wind];
  const y = -37 + Math.abs(wind) * -0.25;
  const side = (from, x, bow) => [add(from, [0, 3]), [from[0] + (x - from[0]) * 0.3 + bow, -160], [from[0] + (x - from[0]) * 0.66 + bow, -98], [x, y]];
  const X = (t) => l1 + (r1 - l1) * t;
  const hem = [[l1, y], [X(0.17), y + 6], [X(0.34), y - 2], [X(0.52), y + 5], [X(0.7), y - 3], [X(0.86), y + 5], [r1, y - 1]];
  const fold = (t, from) => [[X(t) * 0.72, from], [X(t) * 0.88, -104], [X(t), y - HEM - 5]];
  cloth(d, { left: side(l0, l1, wind * 0.15), hem, right: side(r0, r1, wind * 0.15) }, { inside: true, folds: quarter ? [fold(0.13, -150), fold(0.26, -120)] : [fold(0.1, -150), fold(0.9, -150)] });
}

/** Where an edge of the cape goes over a shoulder: its two sides on the shoulder line, and the middle between them. */
function overShoulder(b, side) {
  const neck = [(b.rim(-1, -218)[0] + b.rim(1, -218)[0]) / 2 + side * 30 * Math.cos(b.yaw), -218];
  const { top } = b.sleeve(side);
  const [near, far] = [lerp(neck, top, 0.56), lerp(neck, top, 1.1)];
  return { near, far, middle: lerp(near, far, 0.5) };
}

/** His whole cape from behind: straight down from the middle of his shoulders. */
function capeFromBehind(b) {
  const { d } = b;
  const { far } = overShoulder(b, 1);
  const right = [far, [76, -170], [92, -104], [110, -38]];
  const hem = [[-110, -38], [-80, -31], [-48, -39], [-14, -32], [22, -40], [58, -32], [84, -38], [110, -36]];
  cloth(d, { left: mirror(right), hem, right: [...right.slice(0, -1), hem.at(-1)], top: [[40, -221], [0, -222], [-40, -221]] }, {
    shade: 14,
    folds: [[[-34, -204], [-50, -140], [-66, -62]], [[-12, -196], [-18, -130], [-20, -66]], [[20, -200], [28, -150], [34, -92]], [[42, -204], [62, -140], [78, -60]]],
  });
  d.line([...mirror([far]), [-40, -221]], LINE).line([[40, -221], far], LINE);
}

/** From the side: over the back of the near shoulder and down behind him, under the arm. */
function capeFromSide(b) {
  const { d } = b;
  const left = [[-20, -219], [-46, -202], [-64, -162], [-80, -100], [-98, -40]];
  const right = [[4, -207], [-14, -188], [-28, -150], [-40, -98], [-50, -38]];
  const hem = [left.at(-1), [-75, -34], right.at(-1)];
  cloth(d, { left, hem, right }, { shade: 8, folds: [[[-30, -190], [-50, -140], [-64, -70]], [[-22, -168], [-40, -112], [-50, -76]]] });
}

/** In flight, on the page: where the cape goes over the near shoulder, between neck and arm, and the clasp. */
const FLIGHT = { shoulder: [[97, -146], [113, -143]], clasp: [128, -89] };

/** In flight, on the page: from his shoulders back over his legs, in one long wave. */
function capeStream(b) {
  const g = b.page;
  const upper = [FLIGHT.shoulder[1], [101, -166], [70, -186], [18, -199], [-34, -222], [-88, -232], [-138, -214], [-186, -232]];
  const hem = [[-186, -232], [-176, -202], [-188, -170], [-172, -138]];
  const lower = [FLIGHT.shoulder[0], [62, -155], [22, -156], [-28, -162], [-76, -172], [-122, -146], [-172, -138]];
  cloth(g, { left: upper, hem, right: lower }, {
    shade: 14,
    folds: [[[76, -172], [10, -178], [-48, -196], [-96, -204]], [[-60, -186], [-104, -180], [-150, -188]]],
  });
}

/**
 * In flight, on the page: the small piece of neck that shows between his jaw and his shoulder. The near arm, the cape
 * and the head are drawn over it. It leaves the rest of the drawing exactly as it was.
 */
function neckInFlight(b) {
  const g = b.page;
  const state = g.state();
  const throat = [[179, -140], [174, -132], [169, -122]];
  g.wash([[110, -152], [140, -160], ...throat, [140, -122], [110, -136]], COLORS.fur, { shade: 0, miss: 0, bloom: false });
  g.patch([[110, -152], [140, -160], [180, -140], [175, -134], [150, -134], [110, -140]], COLORS.fur.dark, { opacity: 0.3 });
  g.line(throat, LINE);
  g.seed(state);
}

/** The round golden clasp with a paw print; `wide` is narrower when it turns away. */
export function clasp(d, x, y, r = 17, { wide = 1, turn = 0 } = {}) {
  const P = (pts) => place(x, y, turn)(pts.map(([px, py]) => [px * r * wide, py * r]));
  const oval = (cx, cy, rx, ry, n = 7, rough = 0.03) => P(d.oval(cx, cy, rx, ry, n, rough));
  const disc = oval(0, 0, 1, 1, 10, 0.015);
  d.wash(disc, GOLD, { shade: 3, miss: 0.3, bloom: false, opacity: 1 }).outline(disc, 4.4);
  d.patch(oval(0, 0.3, 0.42, 0.34, 8, 0.05), GOLD.dark);
  for (const [px, py] of [[-0.55, -0.12], [-0.2, -0.46], [0.22, -0.46], [0.57, -0.12]]) d.patch(oval(px, py, 0.155, 0.19), GOLD.dark);
  d.line(P([[0.5, -0.68], [0.7, -0.48], [0.82, -0.2]]), 2.6, 1, CREAM);
  return d;
}

/** From the clasp to each shoulder: one narrow, straight edge of the cape that goes over the top of it. */
function capeFront(b) {
  const { d } = b;
  if (b.view === 'back') return capeFromBehind(b);
  if (b.spec.cape === 'stream') {
    // The same straight edge, from the clasp up over the shoulder; the arm starts in front of it.
    const g = b.page;
    const { shoulder: [back, front], clasp: [x, y] } = FLIGHT;
    const [low, high] = [[back, [109, -119], [x - 5, y - 2]], [front, [123, -119], [x + 6, y - 6]]];
    g.wash(joined(high, [high[2], low[2]], [...low].reverse(), [back, add(lerp(back, front, 0.5), [-2, -4]), front]), RED, { shade: 0, miss: 0, edge: 0.2, bloom: false });
    g.line(low, 4.2).line(high, 4).line([lerp(back, front, 0.5), lerp(low[1], high[1], 0.5), [x, y - 12]], 2.4, 0.8);
    clasp(g, x, y, 15, { wide: 0.6, turn: 50 });
    return;
  }
  const [throat] = b.wrap([[0, -193]]);
  if (b.view === 'side') {
    // Over the shoulder and on into the cape behind it.
    const at = [throat[0] - 5, -199];
    const [upper, lower] = [[at, [22, -215], [-4, -221], [-22, -219]], [[at[0] + 1, -190], [22, -199], [7, -205], [-8, -200], [-18, -190]]];
    d.wash([...upper, [-26, -200], ...[...lower].reverse()], RED, { shade: 0, miss: 0, edge: 0, bloom: false });
    b.heal([[-4, -221], [-22, -219], [-26, -200], [-18, -190], [-8, -200]], RED);
    d.line(lower, 4.2).line([[at[0] - 4, -200], [16, -210], [-6, -213], [-22, -206]], 2.4, 0.8);
    clasp(d, at[0] + 2, at[1] + 4, 15, { wide: 0.5, turn: -14 });
    return;
  }
  for (const side of [1, -1]) {
    const { near, far } = overShoulder(b, side);
    const from = [add(throat, [side * 4, -7]), add(throat, [side * 6, 8])];
    const upper = [from[0], lerp(from[0], near, 0.5), near];
    const lower = [from[1], add(lerp(from[1], far, 0.5), [0, 1]), far];
    const over = [near, add(lerp(near, far, 0.5), [0, -2]), far];
    d.wash(joined(upper, over, [...lower].reverse(), [from[1], from[0]]), RED, { shade: 4, miss: 0.3, bloom: false });
    d.line(upper, 4).line(lower, 4.2).line(over, LINE);
    d.line([lerp(from[0], from[1], 0.5), lerp(lerp(upper[1], lower[1], 0.55), lerp(near, far, 0.5), 0.6)], 2.4, 0.8);
  }
  clasp(d, ...throat, 17, { wide: b.view === 'quarter' ? 0.88 : 1 });
}

/**
 * The tip of his cape, for something it sticks out of, such as an old chest. It hangs down from a slit at x, y, the
 * middle of a level line 92 × SIZE wide: draw the lid over that line. One side is the hem with its stitches, the other
 * the side of the cape; there it turns over and shows the deep red inside. At `scale` 1 it is exactly as large as the
 * worn cape at the same scale.
 */
export function capeCorner(d, x, y, { turn = 0, scale = 1, flipped = false } = {}) {
  const move = place(x, y, turn, scale * SIZE);
  const c = mapped(d, ([px, py]) => move([[flipped ? -px : px, py]])[0]);
  const tip = [-6, 92];
  const left = [[-46, -4], [-40, 24], [-26, 56], tip];
  const hem = [tip, [14, 66], [36, 40], [46, -4]];
  cloth(c, { left, hem, right: [[8, -7], [46, -4]], top: [[-14, -3]] }, { open: ['right'], shade: 9, folds: [[[-20, 4], [-14, 24], [-8, 44]], [[8, 2], [9, 16], [7, 28]]] });
  // its side, folded over to us: the lining, and along the edge the strip of bright cloth
  const edge = [[-20, -8], [-5, 14], [-7, 38], [-24, 60]];
  const fold = [[-24, 60], [-40, 26], [-46, -4], [-20, -8]];
  const inner = [[-20 - TURNED, -7], ...beside(edge, -TURNED).slice(1, -1), [-27, 52]];
  c.wash(joined(edge, fold), RED, { shade: 0, miss: 0.3, bloom: false });
  c.wash(joined(inner, [inner.at(-1), [-39, 26], [-44, -4], inner[0]]), DEEP_RED, { under: false, shade: 5, miss: 0.3, bloom: false, opacity: 1, edge: 0.2 });
  c.line(edge, 4.2).line([[-46, -4], [-40, 24], [-26, 56], tip], LINE);
  return d;
}

// --- his clothes -----------------------------------------------------------------------------------------------------

/** The buttons of the shirt, down the middle. */
function placket(b) {
  if (b.view === 'back' || b.view === 'side') return;
  const { d } = b;
  d.line(b.wrap([[0, -176], [0, -150], [1, WAIST]]), 2.6);
  for (const [x, y] of b.wrap([[b.own * 7, -164], [b.own * 7, -146], [b.own * 7, -128]])) d.patch(d.oval(x, y, 3.8, 3.8, 7), CREAM, { line: 2.4 });
}

/** The knitted end of a leg of the long johns. */
function rib(g, l, r, down) {
  const up = (p, t) => add(p, down, -t);
  g.line([up(lerp(l, r, 0.05), 7), add(up(lerp(l, r, 0.5), 7), down, 3), up(lerp(l, r, 0.95), 7)], 2.8);
  for (const t of [0.2, 0.36, 0.52, 0.68, 0.84]) {
    const p = add(lerp(l, r, t), down, 2.5);
    g.line([up(p, 6), up(p, 0.5)], 2.2, 0.8);
  }
}

/** The string in the waistband, tied in a bow. */
function drawstring(b) {
  if (b.view === 'back' || b.view === 'side') return;
  const { d } = b;
  const at = (pts) => b.wrap(pts.map(([x, y]) => [b.own * x, y]), 3);
  d.line(at([[0, -103], [-11, -98], [-14, -91], [-3, -100], [11, -96], [14, -89], [2, -101]]), 3.2, 1, CREAM);
  d.line(at([[-1, -101], [-6, -88], [-10, -79]]), 3.2, 1, CREAM).line(at([[1, -101], [8, -88], [8, -77]]), 3.2, 1, CREAM);
}

const SHORT = -49;

/** Ochre shorts over the long johns: a seat with two short, straight legs. `legs` are those of the long johns. */
function shorts(b, legs) {
  const { d } = b;
  const waist = [-1, -0.6, 0, 0.6, 1].map((k) => [lerp(b.rim(-1, WAIST, 2.5), b.rim(1, WAIST, 2.5), (k + 1) / 2)[0], WAIST + 5 * (1 - k * k)]);
  const hems = [];
  const hem = (l, r) => {
    hems.push([l, r]);
    return [l, add(lerp(l, r, 0.5), [0, 3.5]), r];
  };
  if (!b.turned) {
    const leg = (side) => flip(side)([[70, WAIST + 1], [75, -84], [74, SHORT]]);
    const inner = (side) => flip(side)([[13, SHORT], [9, -59], [0, -67]]);
    const [hl, hr] = [hem([-74, SHORT], [-13, SHORT]), hem([13, SHORT], [74, SHORT])];
    d.wash([...waist.slice(1, -1), ...joined(leg(1), [...hr].reverse(), inner(1)), ...joined([...inner(-1)].reverse(), [...hl].reverse(), [...leg(-1)].reverse())], OCHRE, { shade: 10, miss: 0.8 });
    d.line(leg(1), LINE).line(leg(-1), LINE).line(hl, LINE * 0.9).line(hr, LINE * 0.9);
    d.line([...inner(-1), ...inner(1).reverse().slice(1)], LINE * 0.9);
  } else {
    const [near, far] = legs;
    const [nl, nr, fl, fr] = [near.left, near.right, far.left, far.right].map((e, i) => add(atY(e, SHORT + (i > 1 ? -2 : 0)), [i % 2 ? 3 : -3, 0]));
    if (b.view === 'side') {
      // Loose legs, wide enough to fall straight from the tummy; of the far one only a strip shows.
      nr[0] += 8;
      fr[0] = Math.max(fr[0], nr[0] + 20);
    } else {
      const middle = (nr[0] + fl[0]) / 2;
      [nr[0], fl[0]] = [middle - 5, middle + 5];
    }
    const outside = (side, end) => [b.rim(side, WAIST, 2.5), b.rim(side, -90, 4.5), lerp(b.rim(side, -90, 4.5), end, 0.6), end];
    const [l, r] = [outside(-1, nl), outside(1, fr)];
    const gap = fl[0] - nr[0];
    const crotch = [(nr[0] + fl[0]) / 2 + (gap > 4 ? 0 : 2), -66];
    const [start, end] = gap > 4 ? [nr, fl] : [nr, [nr[0], fl[1]]];
    const [hn, hf] = [hem(nl, start), hem(end, fr)];
    d.wash([...waist.slice(1, -1), ...joined(r, [...hf].reverse(), [end, lerp(end, crotch, 0.5), crotch], [crotch, lerp(crotch, start, 0.5), start], [...hn].reverse(), [...l].reverse())], OCHRE, { shade: 10, miss: 0.8 });
    d.line(l, LINE).line(r, LINE).line(hn, LINE * 0.9).line(hf, LINE * 0.9);
    d.line([start, lerp(start, crotch, 0.5), crotch], LINE * 0.9);
    if (gap > 4) d.line([crotch, lerp(crotch, end, 0.5), end], LINE * 0.9);
  }
  d.line(waist, LINE);
  d.line(waist.map(([x, y], i) => [x * [1.02, 1, 1, 1, 1.02][i], y + 11]), 2.6);
  for (const [l, r] of hems) d.line([add(lerp(l, r, 0.06), [0, -6]), add(lerp(l, r, 0.5), [0, -3]), add(lerp(l, r, 0.94), [0, -6])], 2.4, 0.85);
  if (b.view === 'back') d.line([[0, WAIST + 17], [1, -80], [0, -69]], 2.6, 0.85);
  drawstring(b);
}

/** Legs in the air: thigh, knee and shin in long johns, and the shorts over both thighs. */
function legsInFlight(b) {
  const g = b.page;
  const [near, far] = [limbOf(b.spec.limbs.near, 1), limbOf(b.spec.limbs.far, 1)];
  const W = 32;
  /** The short leg around a thigh. */
  const short = (leg) => {
    const u = unit(leg.hip, leg.knee);
    const end = add(leg.hip, u, 27);
    const e = (k) => [add(leg.hip, across(u), k * W), add(end, across(u), k * W)];
    return { u, back: e(-1), front: e(1), bow: add(end, u, 4) };
  };
  const johns = (leg, dim) => {
    footOf(g, leg, dim);
    const bow = add(leg.end, leg.down, 4);
    const area = [...leg.left, bow, ...[...leg.right].reverse()];
    g.wash(area, TEAL, { shade: 7, miss: 0.4, bloom: false });
    if (dim) g.patch(area, TEAL.dark, { opacity: 0.16 });
    g.line(leg.left, LINE).line(leg.right, LINE).line([leg.left[2], bow, leg.right[2]], LINE * 0.9);
    rib(g, leg.left[2], leg.right[2], leg.down);
  };
  const stitch = ({ back, front, u }) => g.line([add(lerp(back[1], front[1], 0.06), u, -6), add(lerp(back[1], front[1], 0.5), u, -3), add(lerp(back[1], front[1], 0.94), u, -6)], 2.4, 0.85);

  johns(far, true);
  const f = short(far);
  const farArea = joined(f.back, [f.back[1], f.bow, f.front[1]], [...f.front].reverse(), [f.front[0], f.back[0]]);
  g.wash(farArea, OCHRE, { shade: 7, miss: 0.4, bloom: false }).patch(farArea, OCHRE.dark, { opacity: 0.16 });
  g.line(f.back, LINE).line(f.front, LINE).line([f.back[1], f.bow, f.front[1]], LINE * 0.9);
  stitch(f);
  johns(near, false);
  const n = short(near);
  const at = (side, y, ease) => b.bend(b.rim(side, y, ease));
  const waist = [at(-1, WAIST, 2.5), b.bend([b.rim(1, WAIST)[0] * 0.3, WAIST + 5]), at(1, WAIST, 0.5)];
  // The seat and the tummy, rounded, down to the thigh.
  const down = (side, from, to) => [from, at(side, -99, 3.5), add(lerp(at(side, -99, 3.5), to[0], 0.6), across(n.u), side * 4), to[1]];
  const [back, front] = [down(-1, waist[0], n.back), down(1, waist[2], n.front)];
  g.wash([...joined(front, [n.front[1], n.bow, n.back[1]], [...back].reverse()), towards(waist[0], waist[1], 2), waist[1], towards(waist[2], waist[1], 2)], OCHRE, { shade: 10, miss: 0.6 });
  g.line(back, LINE).line(front, LINE).line([n.back[1], n.bow, n.front[1]], LINE * 0.9).line(waist, LINE);
  g.line([at(-1, WAIST + 11, 2), b.bend([b.rim(1, WAIST)[0] * 0.3, WAIST + 16]), at(1, WAIST + 11, 2)], 2.6);
  stitch(n);
}

function lower(b) {
  if (b.spec.limbs) return legsInFlight(b);
  const legs = lowerBody(b, TEAL);
  for (const { side, left, right, down } of legs) if (b.view !== 'side' || side < 0) rib(b.d, left[2], right[2], down);
  shorts(b, legs);
}

/** A dark mask around both eyes, up to the sides of the head. */
const MASKS = {
  front: [[-61, -33], [-40, -38], [-16, -33], [0, -27], [16, -33], [40, -38], [61, -33], [62, -22], [54, -5], [36, 7], [15, 4], [0, -9], [-15, 4], [-36, 7], [-54, -5], [-62, -22]],
  quarter: [[-46, -31], [-22, -38], [8, -34], [27, -27], [39, -33], [51, -36], [57, -30], [61, -14], [58, 0], [47, 6], [35, 2], [27, -9], [15, 4], [-8, 7], [-28, -4], [-42, -19]],
  side: [[-20, -31], [4, -38], [28, -38], [42, -34], [48, -16], [52, -8], [42, 1], [22, 8], [2, 3], [-12, -12]],
};
function mask(h) {
  const pts = h.T(MASKS[h.view]);
  h.d.patch(pts, MASK).outline(pts, 3.6);
}

const OUTFIT = {
  cloth: TEAL,
  sleeveTo: 0.36,
  hands: GLOVE,
  pad: '#dba92c',
  behind: capeBehind,
  chest: placket,
  lower,
  /** The wide end of a long washing-up glove, over the sleeve. */
  cuff(b, { cut, along, half }) {
    const F = (pts) => pts.map(([a, s]) => [cut[0] + along[0] * a - along[1] * s, cut[1] + along[1] * a + along[0] * s]);
    const w = half + 7;
    b.d.part(F([[-9, w], [-11, 0], [-9, -w], [3, -w + 2], [14, -half + 0.5], [16, 0], [14, half - 0.5], [3, w - 2]]), GLOVE, { shade: 5, miss: 0.5, bloom: false }, 4.2);
    b.d.line(F([[-2, w - 2], [-4, 0], [-2, -w + 2]]), 2.4);
  },
  neck(b) {
    if (b.view !== 'side') return;
    if (b.spec.cape !== 'stream') return capeFromSide(b);
    capeStream(b);
    neckInFlight(b);
  },
  last: capeFront,
  face: { under: mask, lids: '#2b3462' },
};

// --- his faces -------------------------------------------------------------------------------------------------------

/** What is left of a wide mouth from the side: the near half, up to the front of the muzzle. */
const seen = (h, pts) => (h.view === 'side' ? pts.filter(([x]) => x < 12) : pts);

/** Written as in willem-head.mjs. */
const FACES = {
  /** At your service: all his teeth. */
  proud: {
    eyes: (h) => h.eye(-1, { look: [1, -3] }).eye(1, { look: [1, -3] }).brow(-1, { y: -5, lift: 7 }).brow(1, { y: -5, lift: 7 }),
    mouth: (h) => h.open(seen(h, [[-29, 36], [-10, 41], [10, 41], [29, 36], [20, 52], [0, 59], [-20, 52]]), { teeth: seen(h, [[-24, 39], [-9, 43], [9, 43], [24, 39], [18, 48], [0, 52], [-18, 48]]) }),
  },
  /** Nothing can stop him: brows down in the middle, lids low, jaw set. */
  determined: {
    eyes: (h) => h.eye(-1, { pupil: 6.4, look: [3, 1], lid: 0.27 }).eye(1, { pupil: 6.4, look: [3, 1], lid: 0.27 }).brow(-1, { y: 1, lift: 3, tilt: -5 }).brow(1, { y: 1, lift: 3, tilt: -5 }),
    mouth: (h) => h.line([[-20, 43], [-7, 47], [8, 46], [23, 37]], 4.6).line([[20, 32], [28, 40]], 3).line([[-7, 55], [2, 57], [9, 54]], 2.6),
  },
  /** Oh dear: eyes wide, brows up, teeth clenched in a crooked mouth. */
  startled: {
    eyes: (h) => h.eye(-1, { r: 16, pupil: 4.6, y: -14 }).eye(1, { r: 16, pupil: 4.6, y: -14 }).brow(-1, { y: -10, lift: 7, tilt: 5 }).brow(1, { y: -10, lift: 7, tilt: 5 }),
    mouth: (h) => h.open(seen(h, [[-22, 43], [-10, 39], [4, 42], [18, 38], [25, 47], [15, 57], [1, 54], [-13, 58], [-26, 52]]), { teeth: seen(h, [[-19, 45], [-9, 42], [4, 45], [18, 42], [21, 47], [14, 53], [1, 51], [-12, 54], [-22, 50]]) }).line([[-20, 49], [-6, 47], [6, 48], [20, 46]], 2.4),
  },
};
export const SUPERBEAR_FACES = Object.keys(FACES);

/** In flight, on the page: where paper shows along his jaw, and the fur in shadow that belongs there. */
const JAW_SLIVERS = [
  [[126.5, -139.6], [130.5, -142.4], [134.5, -144.3], [138, -144.8], [142, -143.6], [138.5, -143], [134.5, -141.9], [131, -140.2]],
  [[161, -135.4], [168, -135.1], [175.5, -135.6], [174, -134.5], [168, -133.9], [163, -134.4]],
];
const JAW = '#7a3c24';

/** @param pose, options  as for `willem()`; `face` is one of SUPERBEAR_FACES */
export function superbear(pose, { face, id = `superbear-${pose}`, seed = pose === 'fly' ? 6811 : 6801, ...options } = {}) {
  const spec = typeof pose === 'string' ? SUPERBEAR_POSES[pose] : pose;
  if (!spec) throw new Error(`Superbear has no pose "${pose}".`);
  const look = FACES[face ?? spec.face ?? 'proud'];
  if (!look) throw new Error(`Superbear has no expression "${face}".`);
  const drawn = willem(spec, { ...options, id, seed, face: look, outfit: OUTFIT });
  if (spec.cape === 'stream') {
    // The loose wash leaves two slivers of paper along his jaw, which would look like a gap between head and neck.
    const flip = options.facing === 'left' ? -1 : 1;
    for (const sliver of JAW_SLIVERS) drawn.figure.patch(sliver.map(([x, y]) => [flip * x * SIZE, y * SIZE]), JAW);
  }
  return drawn;
}

// --- the sheets ------------------------------------------------------------------------------------------------------

const at = (x, y, s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });
const day = DAY.afternoon;

function sheet(file, [w, h], shadows, subjects) {
  const paper = drawing('paper', { day, seed: 11 }).patch([[0, 0], [w, 0], [w, h], [0, h]], day.paper, { sharp: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<g id="background">${paper.svg()}</g>
<g id="midground">
${shadows.join('\n')}
</g>
<g id="subject">
${subjects.join('\n')}
</g>
</svg>
`;
  const out = process.argv[2] ? `${process.argv[2]}/${file}` : new URL(`../characters/${file}`, import.meta.url);
  writeFileSync(out, svg);
  console.log(`${file} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
}

/** `up` lifts a pose off the floor; its shadow stays there. */
function poses(list, floor, s) {
  const drawn = list.map(([pose, x, up = 0]) => ({ x, up, ...superbear(pose, { id: `pose-${pose}` }) }));
  return [drawn.map(({ shadow, x }) => shadow.svg(at(x, floor, s))), drawn.map(({ figure, x, up }) => figure.svg(at(x, floor - up, s)))];
}

function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(`expression-${name}`, { day, seed: 6900 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  willemHead(b, COLORS, { at: [0, 0], tilt, scale: 0.72 * SIZE, face: FACES[name], day, wear: OUTFIT.face });
  return d.svg(at(x, y, s));
}

function main() {
  sheet('superbear.svg', [1960, 680], ...poses([['front', 270], ['quarter', 770], ['side', 1240], ['back', 1680]], 620, 1.25));

  sheet('superbear-poses.svg', [2330, 740], ...poses([['thumb', 260], ['proud', 770], ['lift', 1230], ['fly', 1835, 170]], 690, 1.15));

  const details = [
    clasp(drawing('clasp', { day, seed: 6950 }), 0, 0, 17 * SIZE),
    capeCorner(drawing('cape-corner', { day, seed: 6960 }), 0, 0),
  ];
  sheet('superbear-details.svg', [1800, 400], [], [
    ...[['proud', 'front', -4], ['determined', 'quarter', 0], ['startled', 'front', 5]].map(([name, view, tilt], i) => face(name, view, 200 + i * 350, 215, 1.8, tilt)),
    details[0].svg(at(1230, 210, 2.6)),
    details[1].svg(at(1580, 60, 2)),
  ]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
