// Uncle Willem: his body and poses on the shared rig, his clothes, the things he holds, and his sheets.
//
//   const { figure, shadow } = willem('step', { face: 'surprised', facing: 'left', day: DAY.evening });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="willem-step">, origin on the floor between his feet
//
// Body and clothes are separate. The body is the frame, the poses, the arms, the lower body and the head; an outfit
// (see OUTFITS) only says what covers it, so every outfit fits every pose.
//
// He is drawn in the size of the shared rig, about 300 high, and then made larger by SIZE, with the lines as heavy as
// those of the young bears. Coordinates in this file are before SIZE.
//
// Run directly it writes characters/willem.svg (turnaround), characters/willem-poses.svg (poses),
// characters/willem-faces.svg (faces, the newspaper, the pan and the pose with it), characters/willem-thumb.svg
// (thumb up) and characters/willem-pancake.svg (tossing a pancake).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { bearBody, contact, footShape, mapped } from './bear.mjs';
import { drawing, place } from './ink.mjs';
import { DAY, WHITE } from './palette.mjs';
import { tim } from './tim.mjs';
import { friendlyTowards, willemHead } from './willem-head.mjs';

const FUR = { base: '#934023', dark: '#3b140d' };
const MUZZLE = { base: '#ecc491', dark: '#5e2414' };
const COLORS = { fur: FUR, muzzle: MUZZLE };
const CREAM = '#fbeccb';

/** How much larger than the shared rig: one and a half times Tim, floor to ears. */
export const SIZE = 1.47;
const LINE = 5;

const WILLEM = {
  neck: [30, -218], top: [67, -216], joint: [76, -196], side: [[66, -166], [65, -148], [64, -127], [65, -107]], base: -101,
  arm: [58, 60], r: [20, 18, 14.5, 17.5],
  profile: [[-218, 30, 21, 21], [-212, 66, 27, 29], [-196, 69, 42, 42], [-166, 66, 54, 46], [-140, 65, 60, 43], [-113, 67, 61, 45], [-92, 71, 57, 50], [-60, 70, 46, 46]],
  hip: [35, -70], leg: [22, 19, 17], cloth: [33, 30, 28], foot: 26, stance: 42, pad: MUZZLE.base,
  // From the side: under the ear, halfway the depth of the chest, below the collar.
  aside: { joint: [3, -184], top: [4, -205] },
};
const WAIST = -113;
const RAD = Math.PI / 180;

// --- geometry --------------------------------------------------------------------------------------------------------

const add = (p, q, t = 1) => [p[0] + q[0] * t, p[1] + q[1] * t];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
/** Square to a limb: the front of one that points down and walks to the right. */
const across = (u) => [u[1], -u[0]];
const flip = (side) => (side < 0 ? (pts) => pts.map(([x, y]) => [-x, y]) : (pts) => pts);
/** Points in a frame at `p` with x along `u`. */
const on = (p, u) => (pts) => pts.map(([a, s]) => [p[0] + u[0] * a - u[1] * s, p[1] + u[1] * a + u[0] * s]);

/** The smooth closed curve through `p`, as ink.mjs draws it. */
function smooth(p, n = 5) {
  const at = (k) => p[(k + p.length) % p.length];
  return p.flatMap((b, i) => {
    const [a, c, e] = [at(i - 1), at(i + 1), at(i + 2)];
    return Array.from({ length: n }, (_, k) => {
      const [t, s] = [k / n, 1 - k / n];
      return [0, 1].map((j) => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (e[j] - b[j]) / 6) + t ** 3 * c[j]);
    });
  });
}

/** What of a form lies inside a convex quad. */
function cut(form, quad) {
  const turn = quad.reduce((sum, [x, y], i) => sum + x * quad[(i + 1) % 4][1] - quad[(i + 1) % 4][0] * y, 0) > 0 ? 1 : -1;
  let out = form;
  quad.forEach((a, i) => {
    const b = quad[(i + 1) % 4];
    const inside = (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * turn;
    out = out.flatMap((p, k) => {
      const q = out[(k + 1) % out.length];
      const [s, e] = [inside(p), inside(q)];
      return [...(s >= 0 ? [p] : []), ...(s >= 0 !== e >= 0 ? [lerp(p, q, s / (s - e))] : [])];
    });
  });
  return out;
}

// --- poses -----------------------------------------------------------------------------------------------------------

/** An arm that hangs on the left of the page. */
const HANG = { paw: [-110, -85], bend: 1, view: 'back', thumbTo: 'right' };
const HEAD = { at: [0, -255], tilt: 0 };

/**
 * As in tim.mjs, with three extras: `hold` is what he holds, `limbs` are legs in action and `chair` puts him on a
 * seat. Every arm also says from which side we see the paw, `view` ('back' or 'palm'), and where that puts its thumb
 * on the page when he faces right, `thumbTo`. The side of the thumb is worked out from his own left or right, the view
 * and the forearm (`handed`), and drawing stops if it is not where `thumbTo` says. The rules are in
 * ../../../../../.claude/skills/illustrate/references/anatomy-and-facing.md.
 */
export const POSES = {
  // Hanging: from the front and the back the thumbs are on the inside, from the side and in 3/4 they point ahead.
  front: { left: HANG, right: { ...HANG, paw: [110, -85], thumbTo: 'left' }, head: { ...HEAD, tilt: 3 }, face: 'friendly' },
  quarter: { view: 'quarter', near: { paw: [-82, -85], bend: 1, view: 'back', thumbTo: 'right' }, far: { paw: [92, -88], bend: 1, view: 'palm', thumbTo: 'right' }, head: { ...HEAD, at: [7, -255] }, face: 'friendly' },
  side: { view: 'side', near: { paw: [12, -72], bend: 1, view: 'back', thumbTo: 'right' }, far: null, head: { ...HEAD, at: [4, -261] }, face: 'friendly' },
  back: { view: 'back', left: { ...HANG, view: 'palm' }, right: { ...HANG, paw: [110, -85], view: 'palm', thumbTo: 'left' }, head: HEAD },

  // Front view, on a chair that is not drawn: his seat at y -46, knees to us, feet flat on the floor. He holds the
  // open paper by its sides, elbows out. Both hands: back view, fingers pointing inwards, wrapped around the edge on
  // our side of the paper; the thumb up, just outside the edge, its tip behind the paper.
  read: {
    chair: true, drop: 20,
    left: { paw: [-98, -152], elbow: [-128, -148], front: true, view: 'back', thumbTo: 'up' },
    right: { paw: [98, -152], elbow: [128, -148], front: true, view: 'back', thumbTo: 'up' },
    hold: 'news', ground: [[-47, 8, 31], [47, 8, 31]],
    head: { at: [0, -260], tilt: 3 }, face: 'reading',
  },

  // Climbing to the right, body and head in 3/4 view, leaning in a little: he looks up. His right leg, near, is on the
  // next step, 20 higher; the left pushes off behind him, heel up. Right hand, near: the arm hangs from the shoulder and
  // swings back a little, elbow slightly bent, back view, thumb ahead. Left hand, far: elbow down, the forearm reaches
  // ahead and up, as if to a banister; we see the palm, thumb up.
  step: {
    view: 'quarter', lean: 12, drop: -16,
    near: { paw: [-100, -94], bend: 1, view: 'back', thumbTo: 'right' }, far: { paw: [130, -186], bend: -1, view: 'palm', pad: true, thumbTo: 'up' },
    limbs: { near: { hip: [4, -86], ankle: [54, -54], yaw: 66 }, far: { hip: [2, -84], ankle: [-40, -46], pitch: 30, yaw: 66 } },
    ground: [[-37, 0, 22], [66, -20, 36]],
    head: { at: [10, -259], tilt: -12 }, face: 'surprised',
  },

  // 3/4, a fright: both arms straight up, open hands. Both: palm view, thumb on the side of his head.
  scream: {
    view: 'quarter',
    near: { paw: [-108, -286], bend: -1, lift: [3, -6], hand: 'open', view: 'palm', thumbTo: 'right' },
    far: { paw: [118, -286], bend: -1, lift: [3, -6], hand: 'open', view: 'palm', thumbTo: 'left' },
    head: { at: [7, -257], tilt: -4 }, face: 'screaming',
  },

  // The same from the side, for nose to nose. Arms flung out and up, so both palms are turned away from his body: of
  // the right hand, near, up behind his head, we see the palm; of the left, far, up in front of his forehead, the
  // back. Both thumbs point ahead.
  'scream-side': {
    view: 'side',
    near: { paw: [-78, -262], bend: -1, lift: [2, -6], hand: 'open', view: 'palm', thumbTo: 'right' },
    far: { paw: [86, -268], bend: -1, lift: [2, -8], hand: 'open', view: 'back', thumbTo: 'right' },
    head: { at: [2, -272], tilt: -5 }, face: 'screaming',
  },

  // 3/4, the cook. Left hand, far: the arm hangs a little away from him, elbow back, forearm down. It grips the pan:
  // the handle is level on the page and runs across the palm, square to the forearm, with the pan on the right. Palm
  // view: the fingers come up around the handle on our side, the thumb closes over it from above, on the side of the
  // pan. Right hand, near: closed on his hip, back view, thumb up.
  pan: {
    view: 'quarter',
    near: { paw: [-66, -108], elbow: [-112, -140], front: true, view: 'back', thumbTo: 'up' },
    far: { paw: [116, -103], bend: 1, hand: 'hold', view: 'palm', thumbTo: 'right', holds: 'pan', axis: -5 },
    head: { at: [8, -255], tilt: 5 }, face: 'winking',
  },

  // Front view, as `front`, with a thumb up for whoever looks at him; weight on both feet, eyes on us. His right arm (page
  // left) hangs: back view, thumb on the inside. His left arm (page right), empty: the elbow down and a little out, the
  // forearm out and slightly up beside his chest; `thumb`, palm side to us, so we see the three curled fingers, the thumb up.
  thumb: {
    left: HANG,
    right: { paw: [159, -162], elbow: [102, -144], hand: 'thumb', view: 'palm', thumbTo: 'up' },
    head: { ...HEAD, tilt: 3 }, face: 'friendly',
  },
};
// The cook at work: exactly `pan`, both paws included, with a pancake he has just tossed in the air above it. The
// friendly face, eyes on the pancake.
POSES.pancake = { ...POSES.pan, face: friendlyTowards([5, 3.5]), toss: { at: [209, -180], turn: -13 } };

// --- things he holds -------------------------------------------------------------------------------------------------

const NEWS = { base: '#dbe0d4', dark: '#59707a' };
const IRON = { base: '#5b6770', dark: '#1f2c3a' };
const WOOD = { base: '#b07a48', dark: '#4a2413' };

/**
 * An open newspaper seen from outside, 188 wide and 132 high; x, y is the middle of the fold. The lines are only
 * lines: nothing to read. A paw goes over each side edge, at `x - 94` and `x + 94`.
 */
export function newspaper(d, x, y, { turn = 0, scale = 1 } = {}) {
  const P = (pts) => place(x, y, turn, scale)(pts);
  const m = (pts, s) => P(pts.map(([px, py]) => [s * px, py]));
  const sheet = [[-92, -60], [-46, -70], [0, -56], [46, -70], [92, -60], [95, 0], [93, 62], [46, 54], [0, 68], [-46, 54], [-93, 62], [-95, 0]];
  // A few more points at the corners, so the wash is as square as the lines.
  const corners = [[-92, -56], [-92, -60], [-87, -61], [-46, -70], [0, -56], [46, -70], [87, -61], [92, -60], [92, -56], [95, 0], [93, 58], [93, 62], [88, 61], [46, 54], [0, 68], [-46, 54], [-88, 61], [-93, 62], [-93, 58], [-95, 0]];
  d.wash(P(corners), NEWS, { shade: 10, miss: 1, opacity: 1, bloom: false });
  d.line(P(sheet.slice(0, 5)), 4.6).line(P(sheet.slice(4, 7)), 4.6).line(P(sheet.slice(6, 11)), 4.6).line(P([...sheet.slice(10), sheet[0]]), 4.6);
  d.line(P([[0, -56], [1, 4], [0, 68]]), 3.8);
  for (const s of [-1, 1]) {
    d.line(m([[11, -46], [44, -56], [80, -49]], s), 6.5, 0.8);
    d.patch(m([[11, -31], [40, -39], [40, -8], [11, -1]], s), '#a9bcb8', { sharp: true, line: 2 });
    for (const py of [10, 21, 32, 43]) d.line(m([[11, py + 3], [26, py - 1], [40, py - 3]], s), 2.5, 0.6);
    for (const py of [-36, -25, -14, -3, 8, 19, 30, 41]) d.line(m([[50, py - 2], [64, py - 3], [80, py]], s), 2.5, 0.6);
  }
  return d;
}

/**
 * A frying pan, held level and seen a little from above. x, y is where a paw closes around the handle; the pan is to
 * the right of it, its middle at x + 94; the end of the handle sticks out on the left. `flipped` puts it on the left.
 */
export function fryingPan(d, x, y, { turn = 0, scale = 1, flipped = false } = {}) {
  const P = (pts) => place(x, y, turn, scale)(pts.map(([px, py]) => [flipped ? -px : px, py]));
  /** Points of an ellipse. */
  const ring = (cx, cy, rx, ry, from = 0, to = 360, n = 12) =>
    Array.from({ length: n + (to - from < 360 ? 1 : 0) }, (_, i) => {
      const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    });
  d.part(P([[-28, -5], [0, -5], [44, -3.5], [45, 4], [0, 5], [-28, 5.5], [-33, 0]]), WOOD, { shade: 4, miss: 0.6, bloom: false }, 4);
  d.part(P([[40, -4], [58, -4], [58, 5], [40, 4.5]]), IRON, { shade: 3, miss: 0.5, bloom: false }, 3.6);
  // the side below the rim, then the inside
  d.wash(P([[52, -1], [54, 9], [62, 20], [78, 26], [94, 27.5], [110, 26], [126, 20], [134, 9], [136, -1], [94, -8]]), IRON, { shade: 7, miss: 0.6, bloom: false });
  d.line(P([[52, 1], [61, 19], [77, 26], [94, 27.5], [111, 26], [127, 19], [136, 1]]), 4.6);
  d.wash(P(ring(94, -1, 42, 16)), IRON, { shade: 0, miss: 0.5, bloom: false }).outline(P(ring(94, -1, 42, 16)), 4.4);
  d.patch(P(ring(94, 2, 32, 10.5, 0, 360, 9)), IRON.dark, { opacity: 0.4 });
  d.line(P([[106, -6], [118, -4], [124, 1]]), 2.6, 0.85, WHITE);
  return d;
}

const BATTER = { base: '#f2b845', dark: '#a04e16' };
const BAKED = '#b8641f';

/**
 * A pancake in the air, 82 wide and a little narrower than the pan; x, y is its middle. We look at the baked side from
 * a little above. It is thin and limp: the ends hang down a little. `turn` tilts it.
 */
export function pancake(d, x, y, { turn = 0, scale = 1 } = {}) {
  /** Lays points of the flat pancake over its curve. */
  const P = (pts) => place(x, y, turn, scale)(pts.map(([px, py]) => [px, py - 2 + 5.5 * (px / 41) ** 2]));
  const ring = (rx, ry, dy = 0) => Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6) * rx, Math.sin((i * Math.PI) / 6) * ry + dy]);
  // the thin edge shows below the baked side
  d.wash(P(ring(41, 23.5, 1.5)), { base: '#fbdc8c', dark: BATTER.dark }, { shade: 0, miss: 0, edge: 0, bloom: false });
  d.wash(P(ring(40.5, 22.5, -0.8)), BATTER, { shade: 0, miss: 0, opacity: 1, edge: 0.2, bloom: false });
  // baked brown all over but for a golden rim, darkest in a few loose spots
  d.patch(P([[-33, 2], [-29, -10], [-15, -14], [-3, -17], [11, -14], [25, -12], [32, -2], [28, 9], [15, 12], [4, 17], [-9, 13], [-24, 13]]), BAKED, { opacity: 0.42 });
  for (const [px, py, rx, ry] of [[-20, -4, 7, 4.6], [-3, -10, 5, 2.8], [14, -5, 9, 5], [-7, 6, 9, 4.4], [15, 7, 4.5, 2.4], [-24, 6, 3, 2]]) d.patch(P(d.oval(px, py, rx, ry, 7, 0.16)), BAKED, { opacity: 0.85 });
  d.outline(P(ring(41, 23.5, 1.5)), 4.6);
  return d;
}

/** What a paw can hold by a handle: drawn from the fist, along `turn`. */
const HELD = { pan: (d, x, y, options) => fryingPan(d, x, y, options) };

// --- hands -----------------------------------------------------------------------------------------------------------

const PAGE = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
/** A quarter turn on the page, clockwise or back. */
const quarterTurn = ([x, y], clockwise) => (clockwise ? [-y, x] : [y, -x]);

/**
 * The arms of a pose with their hands worked out. With the fingers up, the thumb of a right hand is on the right of
 * the page when we see the palm and on the left when we see the back; for a left hand the other way round.
 */
function handed(spec) {
  const arm = (name) => {
    const given = spec[name];
    if (!given) return given;
    const page = name === 'near' || name === 'left' ? -1 : 1;
    const right = (page < 0) !== (spec.view === 'back');
    const clockwise = right === (given.view === 'palm');
    const hand = given.hand ?? 'relax';
    return { ...given, hand, clockwise, thumb: clockwise === page < 0 ? 1 : -1, palm: given.view === 'palm' && (hand === 'open' || given.pad) };
  };
  return Object.fromEntries(['left', 'right', 'near', 'far'].filter((name) => name in spec).map((name) => [name, arm(name)]));
}

/** Stops when a thumb is not where the pose says it is on the page. */
function checkThumbs(b) {
  for (const side of [-1, 1]) {
    const given = b.arms[side];
    if (!given) continue;
    const { along } = b.sleeve(side);
    const [x, y] = quarterTurn(along, given.clockwise);
    const [px, py] = PAGE[given.thumbTo];
    if (x * px + y * py < 0.3) throw new Error(`The thumb of the arm on side ${side} points to ${x.toFixed(2)}, ${y.toFixed(2)}, not ${given.thumbTo}.`);
  }
}

/** One finger in the frame `F`: `at` across the fingers, from its root to its tip. */
function finger(d, F, at, root, tip, color, { r = 5 } = {}) {
  const way = Math.sign(tip - root);
  const middle = (root + tip) / 2;
  const edge = [[at - r, root], [at - r * 1.08, middle], [at - r * 0.85, tip - way * 3], [at, tip + way], [at + r * 0.85, tip - way * 3], [at + r * 1.08, middle], [at + r, root]];
  d.part(F([...edge, [at, root - way * 3.5]]), color, { shade: 3, miss: 0.3, bloom: false }, 3.8);
}

/**
 * A hand closed around a handle that lies over its palm. `axis` is the way the handle runs on the page, in degrees,
 * towards the side of the thumb. The fingers come from the far side of the hand and curl over the handle, the thumb
 * closes over it from the wrist, next to them.
 */
function closeAround(d, { paw, along }, axis, color) {
  const h = [Math.cos(axis * RAD), Math.sin(axis * RAD)];
  const n = quarterTurn(h, true);
  const back = n[0] * along[0] + n[1] * along[1] > 0 ? -1 : 1;
  const F = (pts) => pts.map(([a, t]) => add(add(paw, h, a), n, back * t));
  for (const [at, tip] of [[-14, 8], [-4, 10], [6, 9]]) finger(d, F, at, -18, tip, color, { r: 5.3 });
  const thumb = [[10, 19], [14, 10], [15, 0], [15.5, -7], [19.5, -10.5], [24.5, -6], [26, 5], [22, 14], [16, 19]];
  d.wash(F(thumb), color, { shade: 3, miss: 0, edge: 0, bloom: false }).line(F(thumb), 3.8);
}

/** The fingers of a hand that holds a sheet by its edge, over the sheet: three of them, pointing inwards. */
function fingersOver(d, { paw, along }, color) {
  const n = quarterTurn(along, true);
  const F = (pts) => pts.map(([a, t]) => add(add(paw, along, t), n, a));
  for (const [at, tip] of [[-10.8, 25], [0, 28], [10.8, 25]]) finger(d, F, at, 3, tip, color, { r: 5.4 });
}

// --- the body --------------------------------------------------------------------------------------------------------

/** The arm of one side in this outfit: the bare part first, then the sleeve over it. */
const armOf = (b, side, outfit) => b.sleeve(side, { to: outfit.sleeveTo });

/** The forearm with its paw, and around the handle of what it holds. */
function forearm(b, side, arm, outfit) {
  const { d } = b;
  d.wash(arm.fore, outfit.hands ?? FUR, { shade: 6, miss: 0.6, edge: 0.2, bloom: false });
  if (b.turned && side > 0) d.patch(arm.fore, FUR.dark, { opacity: 0.12 });
  for (const l of arm.foreLines) d.line(l, LINE * 0.94);
  b.claws(side);
  const { holds, axis = 0 } = b.arms[side];
  if (!holds) return;
  HELD[holds](d, ...arm.paw, { turn: axis });
  closeAround(d, arm, axis, outfit.hands ?? FUR);
}

/** The edges of a sleeve as pen strokes; the one over the shoulder starts at the neck. */
function sleeveLines(b, arm, neck) {
  for (const l of arm.lines) b.d.line(l[0][0] === arm.top[0] && l[0][1] === arm.top[1] && neck ? [neck, ...l] : l, LINE);
}

/** Where a sleeve is set into the shirt, from the armpit up to the top of the shoulder. */
const rootOf = ({ pit, shoulder, top }, side) => {
  const u = unit(pit, shoulder);
  return [add(lerp(pit, shoulder, 0.5), [-side * 4, 0]), add(add(shoulder, u, 2), [-side * 14, 0]), add(top, [-side * 13, 5])];
};
/** A sleeve and its `tail` through the body as one form, with a sharp corner in the armpit. */
const sleeveArea = ({ sleeve, pit }, tail) => [...sleeve.slice(0, -1), lerp(sleeve.at(-2), pit, 0.85), pit, lerp(pit, tail[0], 0.15), ...tail];
/** Where the shoulder comes out from under the head in 3/4 view. */
const neckOf = (b, side) => [(b.rim(-1, -218)[0] + b.rim(1, -218)[0]) / 2 + side * WILLEM.neck[0] * Math.cos(b.yaw), WILLEM.neck[1]];

/** Torso, shoulders and sleeves. In front and back view one form; in turned views the arms are drawn apart. */
function torso(b, outfit) {
  const { d } = b;
  if (!b.turned) {
    const arms = [1, -1].map((side) => armOf(b, side, outfit));
    [1, -1].forEach((side, i) => b.arms[side].front || forearm(b, side, arms[i], outfit));
    const flank = (side, arm) => flip(side)(WILLEM.side).filter(([, y]) => y > arm.pit[1] + 6);
    const half = (side, arm) => [...flip(side)([WILLEM.neck]), ...arm.sleeve, ...flank(side, arm), ...flip(side)([[56, WILLEM.base]])];
    d.wash([...half(1, arms[0]), [0, WILLEM.base], ...half(-1, arms[1]).reverse(), [0, WILLEM.neck[1] + 2]], outfit.cloth, { shade: 12, miss: 1 });
    outfit.pattern?.body(b);
    [1, -1].forEach((side, i) => outfit.pattern?.sleeve(b, arms[i], side));
    [1, -1].forEach((side, i) => {
      const arm = arms[i];
      sleeveLines(b, arm, flip(side)([WILLEM.neck])[0]);
      d.line([arm.pit, ...flank(side, arm)], LINE * 0.94);
      if (!b.arms[side].front) outfit.cuff?.(b, arm, side);
    });
    return;
  }
  const ys = [-216, -196, -166, -140, -113];
  const area = [[...b.rim(1, -218)], ...ys.map((y) => b.rim(1, y)), b.rim(1, WILLEM.base, -6), b.rim(-1, WILLEM.base, -6), ...[...ys].reverse().map((y) => b.rim(-1, y)), b.rim(-1, -218)];
  d.wash(area, outfit.cloth, { shade: 12, miss: 1 });
  outfit.pattern?.body(b);
  if (b.view === 'quarter') d.line([neckOf(b, 1), armOf(b, 1, outfit).top], LINE);
  d.line([-218, -214, -196, -166, -140, -110].map((y) => b.rim(1, y)), LINE);
  // In 3/4 view the near arm grows out of this side: the outline starts at its armpit.
  const from = b.view === 'quarter' ? armOf(b, -1, outfit).pit[1] - 6 : -220;
  d.line([-218, -214, -196, -166, -140, -110].filter((y) => y > from).map((y) => b.rim(-1, y)), LINE);
}

/** Turned views: the arm on the far side, before the torso, a little darker. */
function farArm(b, outfit) {
  if (!b.arms[1]) return;
  const { d } = b;
  const arm = armOf(b, 1, outfit);
  forearm(b, 1, arm, outfit);
  const area = sleeveArea(arm, [add(arm.shoulder, [-12, 0])]);
  d.wash(area, outfit.cloth, { shade: 6, miss: 0.8, bloom: false });
  outfit.pattern?.sleeve(b, arm, 1);
  d.patch(area, outfit.cloth.dark, { opacity: 0.14 });
  sleeveLines(b, arm);
  outfit.cuff?.(b, arm, 1);
}

/** Turned views: the arm on our side. Its wash runs on into the shoulder without an edge; below, a seam. */
function nearArm(b, outfit) {
  const { d } = b;
  const arm = armOf(b, -1, outfit);
  const { front } = b.arms[-1];
  if (!front) forearm(b, -1, arm, outfit);
  const area = sleeveArea(arm, rootOf(arm, -1));
  d.wash(area, outfit.cloth, { shade: 6, miss: 0, edge: 0, bloom: false });
  b.heal([arm.sleeve.at(-2), arm.pit, ...rootOf(arm, -1), arm.sleeve[0], arm.sleeve[1]], outfit.cloth);
  outfit.pattern?.sleeve(b, arm, -1, area);
  sleeveLines(b, arm);
  if (b.view === 'quarter') d.line([neckOf(b, -1), lerp(neckOf(b, -1), arm.top, 0.5), arm.top], LINE);
  if (!front) outfit.cuff?.(b, arm, -1);
}

/** Arms that cross the body or something he holds: the forearm, and the end of the sleeve over it. */
function frontArms(b, outfit) {
  for (const side of [1, -1]) {
    if (!b.arms[side]?.front) continue;
    const arm = armOf(b, side, outfit);
    forearm(b, side, arm, outfit);
    outfit.cuff?.(b, arm, side);
  }
}

// --- the lower body --------------------------------------------------------------------------------------------------

/** Both legs in front view, from the right side of the waist around to the left; `hem` is where they end. */
const LEGS = (hem) => {
  const half = [[67, WAIST], [72, -81], [69, -48], [66, hem], [41, hem + 3], [15, hem], [9, -45]];
  const until = half.filter(([, y], i) => i > 2 || y < hem - 6);
  return [...until, [0, -56], ...flip(-1)(until).reverse()];
};

/**
 * Trousers from the waist down, with the feet that come out of them, in every pose. `to` is where the legs end: 1 is
 * just above the feet, 0.5 the knee. For two layers call it twice, the second time with `feet: false`. Returns the legs as { side, left, right, down, middle }: their edges from the
 * hip to the hem, for stitches, turn-ups and folds. `side` is -1 for the near leg, or the left one on the page.
 */
export function lowerBody(b, cloth, { to = 1, feet = true } = {}) {
  const { d } = b;
  if (b.spec.chair) return onChair(b, cloth, { to, feet });
  if (b.spec.limbs) return stride(b, cloth, { to, feet });
  const waist = [-1, -0.6, 0, 0.6, 1].map((k) => {
    const [l, r] = [b.rim(-1, WAIST, 1.4), b.rim(1, WAIST, 1.4)];
    return [lerp(l, r, (k + 1) / 2)[0], WAIST + 5 * (1 - k * k)];
  });
  if (b.turned) {
    // The rig draws the feet along with the trousers; a second layer goes without.
    const { leg } = b;
    if (!feet) b.leg = () => b;
    const legs = b.trousers(cloth, { top: waist.slice(1, -1), waist: WAIST, to: to * 1.22, ease: 1.5, bare: to < 0.8 });
    b.leg = leg;
    d.line(waist, LINE);
    return [[-1, legs.near], [1, legs.far]].map(([side, l]) => ({ side, left: l.left, right: l.right, down: l.down }));
  }
  const hem = -56 + 35 * to;
  if (feet) b.legs({ bare: to < 0.8 });
  const area = [...LEGS(hem), ...waist.slice(1, -1)];
  d.part(area, cloth, { shade: 12, miss: 1.2 }, LINE);
  return [-1, 1].map((side) => {
    const [inner, outer] = [[[8, -50], [12, -38], [15, hem]], [[71, -81], [69, -48], [66, hem]]].map(flip(side));
    return { side, left: side < 0 ? outer : inner, right: side < 0 ? inner : outer, down: [0, 1] };
  });
}

const [THIGH, SHIN] = [35, 34];
/** Half the width of a trouser leg at the hip, the knee and the hem. */
const TUBE = [30, 26, 24];

/** One leg on the page, its knee bent forward: joints, the edges of the trouser leg and the foot in line with it. */
export function limbOf({ hip, ankle, pitch = 0, yaw = 80 }, to) {
  const u0 = unit(hip, ankle);
  const far = Math.hypot(ankle[0] - hip[0], ankle[1] - hip[1]);
  if (far > THIGH + SHIN + 1) throw new Error(`A leg of ${THIGH + SHIN} cannot reach an ankle at ${Math.round(far)}.`);
  const along = (THIGH ** 2 - SHIN ** 2 + far ** 2) / (2 * far);
  const knee = add(add(hip, u0, along), across(u0), Math.sqrt(Math.max(0, THIGH ** 2 - along ** 2)));
  const end = to > 0.5 ? lerp(knee, ankle, (to - 0.5) * 2.05) : lerp(hip, knee, to * 2);
  const [u, v] = [unit(hip, knee), unit(knee, ankle)];
  const mid = unit([0, 0], add(u, v));
  const edge = (k) => [add(hip, across(u), k * TUBE[0]), add(knee, across(mid), k * TUBE[1]), add(end, across(v), k * TUBE[2])];
  const back = edge(-1);
  // Behind a knee that is well bent the hem meets the thigh: no room for a corner.
  if (u[0] * v[0] + u[1] * v[1] < 0.8) {
    back[0] = add(hip, across(u), -20);
    back[1] = lerp(back[0], back[2], 0.6);
  }
  const shape = footShape(yaw);
  const F = (pts) => place(...ankle, pitch)(pts.map(([x, y]) => [x * WILLEM.foot, (y + 1.3) * WILLEM.foot]));
  const calf = (k) => add(lerp(knee, ankle, 0.6), across(v), k * WILLEM.leg[2]);
  return { hip, knee, end, left: back, right: edge(1), down: v, calf, foot: F(shape.edge.slice(1, -1)), toes: shape.toes.map(F) };
}

export function footOf(g, leg, far) {
  const area = [leg.calf(-1), ...leg.foot, leg.calf(1)];
  g.wash(area, FUR, { shade: 7, miss: 1 });
  if (far) g.patch(area, FUR.dark, { opacity: 0.12 });
  g.line([leg.calf(-1), ...leg.foot.slice(0, 4)], LINE).line([...leg.foot.slice(2), leg.calf(1)], LINE);
  for (const toe of leg.toes) g.line(toe, 2.8);
}

/** Two legs that climb or walk, each in its own trouser leg, and the seat between them. */
function stride(b, cloth, { to, feet }) {
  const g = b.page;
  const [near, far] = [limbOf(b.spec.limbs.near, to), limbOf(b.spec.limbs.far, to)];
  const bow = (leg) => add(leg.end, leg.down, 4);
  if (feet) footOf(g, far, true);
  const farArea = [...far.left, bow(far), ...[...far.right].reverse()];
  g.wash(farArea, cloth, { shade: 7, miss: 0, bloom: false }).patch(farArea, cloth.dark, { opacity: 0.16 });
  g.line(far.left, LINE).line(far.right, LINE).line([far.left[2], bow(far), far.right[2]], LINE * 0.9);
  if (feet) footOf(g, near, false);
  // The seat and the near leg are one form with one outline; the far leg comes out from behind it.
  const at = (side, y, ease) => b.bend(b.rim(side, y, ease));
  const [u, v] = [unit(near.hip, near.knee), near.down];
  const waist = [at(-1, WAIST, 1.4), b.bend([b.rim(1, WAIST)[0] * 0.3, WAIST + 5]), at(1, WAIST, 1.4)];
  const seat = [at(-1, WAIST + 12, 3), at(-1, WAIST + 34, 2), add(near.hip, across(u), -TUBE[0]), near.left[2]];
  const tummy = at(1, WAIST + 14, 1);
  const knee = [add(near.knee, across(u), TUBE[1] * 0.96), add(near.knee, across(v), TUBE[1]), near.right[2]];
  g.wash([...waist.slice(0, 2), lerp(waist[1], waist[2], 0.85), add(waist[2], [-1, 3]), add(tummy, [-3, 0]), ...knee, bow(near), ...[...seat].reverse()], cloth, { shade: 12, miss: 0.5 });
  g.line([waist[0], ...seat], LINE).line([near.left[2], bow(near), near.right[2]], LINE * 0.9);
  // the thigh lifts in front of the tummy
  g.line([waist[2], lerp(waist[2], tummy, 0.5), tummy], LINE);
  g.line([add(add(near.hip, u, 8), across(u), TUBE[0] - 9), ...knee], LINE);
  g.line(waist, LINE);
  return [{ side: -1, ...near }, { side: 1, ...far }];
}

/** Sitting on a chair, front view: the seat behind, the thighs towards us, the shins down, the feet on the floor. */
function onChair(b, cloth, { to, feet }) {
  const g = b.page;
  const legs = [1, -1].map((side) => {
    const F = flip(side);
    if (feet) {
      const { edge, toes } = footShape(10);
      const P = (pts) => F(pts.map(([x, y]) => [47 + x * 28, 8 + y * 28]));
      g.part(P(edge), FUR, { shade: 8 }, LINE);
      for (const t of toes) g.line(P(t), 2.8);
    }
    return { side, F };
  });
  const seat = [[-70, -94], [0, -90], [70, -94], [77, -66], [70, -44], [0, -40], [-70, -44], [-77, -66]];
  g.part(seat, cloth, { shade: 12, miss: 1 }, LINE);
  return legs.map(({ side, F }) => {
    const hem = -52 + 38 * to;
    // the knee, round and close to us, with the shin straight below it
    const shape = [[14, -66], [28, -84], [50, -88], [71, -80], [79, -60], [75, -40], [71, hem], [46, hem + 4], [21, hem], [17, -40]];
    g.wash(F(shape), cloth, { shade: 10, miss: 0.8 });
    g.line(F([[8, -72], [28, -84], [50, -88], [71, -80], [79, -60], [75, -40], [71, hem]]), LINE);
    g.line(F([[14, -68], [17, -40], [21, hem]]), LINE).line(F([[21, hem], [46, hem + 4], [71, hem]]), LINE * 0.9);
    const [inner, outer] = [[[14, -66], [17, -40], [21, hem]], [[79, -60], [75, -40], [71, hem]]].map(F);
    return { side, left: side < 0 ? outer : inner, right: side < 0 ? inner : outer, down: [0, 1] };
  });
}

// --- his working clothes ---------------------------------------------------------------------------------------------

const SHIRT = { base: '#3f7d4c', dark: '#12352a' };
const CUFF = { base: '#78ab70', dark: '#12352a' };
const TROUSERS = { base: '#d6ae66', dark: '#6e4320' };
const BRACE = { base: '#6d4128', dark: '#2e1810' };
const CHECK = { dark: '#163f30', light: '#e3b04b' };

const checks = {
  /** Stripes down and around the trunk: they turn with it and close up towards its edges. */
  body(b) {
    const { d } = b;
    const at = (deg, y) => {
      const wide = Math.max(y, -200);
      const [l, r] = [b.rim(-1, wide)[0], b.rim(1, wide)[0]];
      const x = (l + r) / 2 + ((r - l) / 2) * Math.sin(deg * RAD + b.yaw);
      return [b.turned ? Math.max(b.rim(-1, y)[0] + 2, Math.min(b.rim(1, y)[0] - 2, x)) : x, y];
    };
    const ys = [-215, -190, -165, -140, -104];
    const stripe = (deg, half, color, opacity) => {
      if (Math.cos(deg * RAD + b.yaw) < 0.1) return;
      d.patch([...ys.map((y) => at(deg - half, y)), ...[...ys].reverse().map((y) => at(deg + half, y))], color, { sharp: true, opacity });
    };
    for (let deg = -165; deg < 180; deg += 30) {
      stripe(deg, 3.8, CHECK.dark, 0.34);
      if (deg !== -15) stripe(deg + 15, 0.9, CHECK.light, 0.55);
    }
    const ring = (y, half, color, opacity) => d.patch([b.rim(-1, y - half, -1.5), b.rim(1, y - half, -1.5), b.rim(1, y + half, -1.5), b.rim(-1, y + half, -1.5)], color, { sharp: true, opacity });
    for (const y of [-199, -168, -137]) ring(y, 4, CHECK.dark, 0.34);
    for (const y of [-183.5, -152.5, -121.5]) ring(y, 1, CHECK.light, 0.55);
  },

  /** The same along and around the upper arm. */
  sleeve(b, arm, side, area) {
    const { d } = b;
    const u = unit(arm.shoulder, arm.elbow);
    const F = on(arm.shoulder, u);
    const form = smooth(area ?? [...arm.sleeve, ...rootOf(arm, side)]);
    const band = (quad, color, opacity) => {
      const p = cut(form, F(quad));
      if (p.length > 2) d.patch(p, color, { sharp: true, opacity });
    };
    for (const [s, half, color, opacity] of [[-11, 3.6, CHECK.dark, 0.34], [9, 3.6, CHECK.dark, 0.34], [-1, 1, CHECK.light, 0.55]]) band([[-40, s - half], [90, s - half], [90, s + half], [-40, s + half]], color, opacity);
    for (const a of [-2, 26, 54]) {
      band([[a - 4, -60], [a + 4, -60], [a + 4, 60], [a - 4, 60]], CHECK.dark, 0.34);
      band([[a + 13, -60], [a + 15, -60], [a + 15, 60], [a + 13, 60]], CHECK.light, 0.55);
    }
    // the seam of the sleeve, from the armpit up, never as far as the shoulder
    const near = b.turned && side < 0;
    if (b.turned && !near) return;
    const [half] = rootOf(arm, side);
    d.line([arm.pit, half, lerp(half, add(arm.shoulder, [-side * 6, 0]), 0.7)], 2.6, 0.8);
  },
};

function button(d, x, y, r = 5) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line: 2.6 });
  d.blot(d.oval(x, y, 1.4, 1.4, 5));
}

/** Sand-coloured work trousers: a waistband, a fly, slanted pockets, folds in the knees and a row of stitches. */
function workTrousers(b) {
  const { d } = b;
  const legs = lowerBody(b, TROUSERS);
  const W = (pts) => b.wrap(pts, 1.5);
  if (!b.spec.chair) {
    const [l, r] = [b.rim(-1, WAIST + 12, 1), b.rim(1, WAIST + 12, 1)];
    d.line([l, add(lerp(l, r, 0.25), [0, 3.6]), add(lerp(l, r, 0.5), [0, 5]), add(lerp(l, r, 0.75), [0, 3.6]), r], 2.6);
  }
  if (b.view === 'back') {
    d.line([[0, WAIST + 17], [1, -76], [0, -59]], 2.6, 0.85);
    for (const s of [-1, 1]) {
      const F = flip(s);
      d.line(F([[15, -88], [33, -87], [52, -89]]), 3).line(F([[16, -88], [17, -69], [34, -61], [50, -70], [51, -88]]), 2.6);
    }
  } else if (!b.spec.chair && !b.spec.limbs) {
    if (b.view === 'front') {
      d.line([[0, WAIST + 17], [1, -76], [0, -60]], 2.6, 0.85);
      for (const s of [-1, 1]) d.line([[s * 65, -94], [s * 53, -82], [s * 69, -70]], 2.6);
    } else {
      // one pocket, on the near side
      if (b.view === 'quarter') d.line(W([[0, WAIST + 17], [0, -86], [-5 * b.own, -76]]), 2.6, 0.85);
      d.line(W([[-54, WAIST + 15], [-59, -87], [-70, -80]].map(([x, y]) => [b.own * x, y])), 2.6);
    }
  }
  const g = b.spec.chair || b.spec.limbs ? b.page : d;
  for (const { side, left, right, down } of legs) {
    // From the side the near leg covers most of the other one.
    if (b.view === 'side' && !b.spec.limbs && side > 0) continue;
    const up = (p, t) => add(p, down, -t);
    const [l, r] = [up(left[2], 8), up(right[2], 8)];
    g.line([lerp(l, r, 0.06), add(lerp(l, r, 0.5), down, 3), lerp(l, r, 0.94)], 2.4, 0.85);
    if (b.view === 'back') continue;
    const [kl, kr] = [lerp(left[1], left[2], 0.25), lerp(right[1], right[2], 0.25)];
    g.line([lerp(kl, kr, 0.36), add(lerp(kl, kr, 0.5), down, 2.5)], 2.2, 0.7).line([add(lerp(kl, kr, 0.4), down, 7), add(lerp(kl, kr, 0.58), down, 7.5)], 2.2, 0.7);
  }
}

/** Leather braces: over the top of each shoulder, down to a tab with a button on the waistband. */
function braces(b) {
  const { d } = b;
  const w = 6.4;
  /** The rounded tab at the end, on the waistband. */
  const end = (at, turn = 0) => d.part(place(...at, turn)([[-w, -8], [w, -8], [w, 2], [w * 0.6, 6.5], [-w * 0.6, 6.5], [-w, 2]]), BRACE, { shade: 3, miss: 0.3, bloom: false }, 3.2);
  if (b.view === 'back') {
    for (const s of [1, -1]) {
      const at = [-s * 30, WAIST + 9];
      b.strap(s, BRACE, at, { w });
      end(at, s * 30);
    }
    return;
  }
  if (b.view === 'side') {
    // Over his chest, up to the top of the near shoulder and no further: the back is out of sight behind the arm.
    const [at] = b.wrap([[-43 * b.own, WAIST + 9]], 2);
    const [tx, ty] = b.sleeve(-1).top;
    const path = [at, add(lerp(at, [tx + 12, ty + 12], 0.5), [5, 0]), [tx + 11, ty + 13], [tx + 6, ty + 2]];
    b.ribbon(path, BRACE, { w });
    d.line([[tx - 0.5, ty + 0.5], [tx + 12, ty + 4]], 3.6);
    end(at, -8);
    button(d, at[0], at[1] - 2, 4.8);
    return;
  }
  for (const s of [1, -1]) {
    // Behind the newspaper they end out of sight.
    const [at] = b.wrap([[b.own * s * 43, b.spec.chair ? -140 : WAIST + 9]], 2);
    b.strap(s, BRACE, at, { w });
    if (b.spec.chair) continue;
    end(at, b.view === 'front' ? s * 4 : s < 0 ? -14 : -4);
    button(d, at[0], at[1] - 2, 4.8);
  }
}

/** The collar, two flaps from the back of the neck to the front. */
function collar(b) {
  const { d } = b;
  if (b.view === 'back') {
    d.part([[-36, -217], [0, -213], [36, -217], [38, -203], [0, -196], [-38, -203]], CUFF, { shade: 4, miss: 0.5, bloom: false }, 4);
    return;
  }
  if (b.view === 'front') {
    for (const s of [1, -1]) d.part(flip(s)([[8, -211], [41, -216], [34, -192], [20, -199]]), CUFF, { shade: 4, miss: 0.5, bloom: false }, 4);
  } else if (b.view === 'quarter') {
    d.part([[32, -212], [52, -214], [54, -196], [42, -199]], CUFF, { shade: 4, miss: 0.5, bloom: false }, 4);
    d.part([[27, -211], [-12, -217], [-6, -194], [16, -199]], CUFF, { shade: 4, miss: 0.5, bloom: false }, 4);
  } else d.part([[34, -218], [-20, -222], [-27, -207], [-8, -198], [14, -194], [28, -189], [37, -202]], CUFF, { shade: 4, miss: 0.5, bloom: false }, 4);
}

/** The buttons of the shirt. */
function placket(b) {
  if (b.view === 'back' || b.view === 'side') return;
  const { d } = b;
  d.line(b.wrap([[0, -194], [0, -155], [1, WAIST]]), 2.6);
  for (const [x, y] of b.wrap([[b.own * 7, -174], [b.own * 7, -144]])) d.patch(d.oval(x, y, 3.4, 3.4, 7), CREAM, { line: 2.4 });
}

/** Sturdy square glasses. They hang askew when he is badly startled. The glass lies under the eyes, which stay clear. */
function glasses(h, layer) {
  const { d, sides, view, H } = h;
  const wide = h.face === 'screaming' || h.face === 'surprised';
  const [w, t, y] = [22, wide ? 21.5 : 20, wide ? -14 : -12];
  const G = (side, pts) => h.near(side, pts.map(([x, py]) => [side * 26 + x, y + py]), h.tilted);
  const thick = 5;
  for (const side of [...sides].reverse()) {
    const lens = [[-w, -t + 6], [-w + 5, -t], [0, -t - 1], [w - 5, -t], [w, -t + 6], [w - 1, t - 7], [w - 7, t], [0, t + 0.5], [-w + 7, t], [-w + 1, t - 7]];
    if (layer === 'glass') {
      d.patch(G(side, lens), WHITE, { opacity: 0.24 });
      continue;
    }
    d.line(G(side, [...lens, lens[0], lens[1]]), thick);
    d.line(G(side, [[w * 0.3, -t + 5], [w - 5, -t + 12]]), 3, 0.9, WHITE);
    const [far] = G(side, [[(view === 'front' ? side : -1) * w, -t + 8]]);
    if (H.temples[side]) d.line([far, h.tilted([H.temples[side]])[0]], 4.2);
  }
  if (layer === 'glass') return;
  const bridge = view === 'side' ? [G(-1, [[w, -5]])[0], h.tilted([[46, y - 7]])[0]] : [G(-1, [[w - 1, -6]])[0], h.tilted([[(H.eyes[-1][0] + H.eyes[1][0]) / 2 + (view === 'quarter' ? 3 : 0), y - 10]])[0], G(1, [[-w + 1, -6]])[0]];
  d.line(bridge, 4.4);
}

/**
 * What covers the body. Every function gets the body `b` and tests its `view`, so an outfit is right in all poses.
 *   cloth      the colour of the torso and the sleeves
 *   sleeveTo   how far down the forearm the sleeves come: 0.2 is just past the elbow, 0.8 the wrist
 *   hands      the colour of the paws, when they are covered; `pad` that of the pad in an open one
 *   pattern    `body(b)` and `sleeve(b, arm, side, area)`: what is on the cloth, under the ink
 *   cuff       (b, arm, side): the end of a sleeve
 *   behind     (b): what hangs behind him, before everything else
 *   chest      (b): on the torso, under the trousers
 *   lower      (b): from the waist down; draws with `lowerBody`, which also draws his feet
 *   over       (b): over the torso, the trousers and the shoulders
 *   neck       (b): around the neck; over the rest, but from the side below the shoulder that is close to us
 *   last       (b): over all of that and the arms, just under the head
 *   face       what he wears on his head: { under(h), front(h), over(h) }, see willem-head.mjs
 */
export const OUTFITS = {
  work: {
    cloth: SHIRT,
    sleeveTo: 0.2,
    pattern: checks,
    /** A sleeve rolled up to just past the elbow. */
    cuff(b, { cut: at, along, half }) {
      const w = half + 4;
      b.d.part(on(at, along)([[-7, w], [-9, 0], [-7, -w], [8, -w - 1.5], [11, 0], [8, w + 1.5]]), CUFF, { shade: 5, miss: 0.7, bloom: false }, 4.2);
    },
    chest: placket,
    lower: workTrousers,
    over: braces,
    neck: collar,
    face: { under: (h) => glasses(h, 'glass'), front: (h) => glasses(h, 'frame') },
  },
};

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own, to try something out
 * @param face    one of WILLEM_FACES, or an expression of its own; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 * @param outfit  a name from OUTFITS, or an outfit
 */
export function willem(pose, { face, facing = 'right', day = DAY.afternoon, id = `willem-${pose}`, seed = 6201, outfit = 'work' } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Willem has no pose "${pose}".`);
  const wear = typeof outfit === 'string' ? OUTFITS[outfit] : outfit;
  const arms = handed(spec);
  const grow = ([x, y]) => [x * SIZE, y * SIZE];
  const figure = drawing(id, { day, seed });
  const b = bearBody(mapped(figure, grow), FUR, { ...WILLEM, pad: wear.pad ?? WILLEM.pad }, { ...spec, ...arms, facing }, { weight: LINE });
  b.spec = spec;
  b.arms = { '-1': arms.near ?? arms.left, 1: arms.far ?? arms.right };
  checkThumbs(b);

  wear.behind?.(b);
  if (b.turned) farArm(b, wear);
  torso(b, wear);
  wear.chest?.(b);
  figure.seed(seed + 10);
  wear.lower(b);
  // From the side the shoulder is closer to us than the neck. An arm that reaches forward covers what lies on the chest.
  if (b.view === 'side') wear.neck?.(b);
  if (b.reaches) wear.over?.(b);
  if (b.turned) nearArm(b, wear);
  if (!b.reaches) wear.over?.(b);
  if (b.view !== 'side') wear.neck?.(b);
  wear.last?.(b);
  figure.seed(seed + 20);
  willemHead(b, COLORS, { ...spec.head, face: face ?? spec.face, day, wear: wear.face });
  frontArms(b, wear);
  if (spec.hold === 'news') {
    newspaper(b.d, 0, -157, { scale: 0.9 });
    for (const side of [1, -1]) fingersOver(b.d, armOf(b, side, wear), wear.hands ?? FUR);
  }
  if (spec.toss) pancake(b.d.seed(seed + 37), ...spec.toss.at, { turn: spec.toss.turn });

  const shadow = drawing(`${id}-shadow`, { day, seed: seed + 7 });
  const ground = spec.ground?.map(([x, y, rx]) => [x * b.own, y, rx]) ?? b.ground();
  // On two levels each foot has a shadow of its own.
  const apart = new Set(ground.map(([, y]) => y)).size > 1 && spec.limbs;
  for (const feet of apart ? ground.map((g) => [g]) : [ground]) contact(mapped(shadow, grow), feet);
  return { figure, shadow };
}

// --- the sheets ------------------------------------------------------------------------------------------------------

const at = (x, y, s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });

function sheet(file, [w, h], shadows, subjects) {
  const day = DAY.afternoon;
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

function poses(list, floor, s) {
  const [shadows, subjects] = [[], []];
  for (const [pose, x] of list) {
    const { figure, shadow } = willem(pose, { id: `pose-${pose}` });
    shadows.push(shadow.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(`expression-${name}`, { day: DAY.afternoon, seed: 6300 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  willemHead(b, COLORS, { at: [0, 0], tilt, scale: 0.72 * SIZE, face: name, day: DAY.afternoon, wear: OUTFITS.work.face });
  return d.svg(at(x, y, s));
}

function main() {
  const S = 1.25;
  const [shadows, subjects] = poses([['front', 260], ['quarter', 1000], ['side', 1360], ['back', 1755]], 620, S);
  const small = tim('quarter', { facing: 'left', id: 'tim-for-scale' });
  shadows.push(small.shadow.svg(at(610, 620, S)));
  subjects.push(small.figure.svg(at(610, 620, S)));
  sheet('willem.svg', [2015, 680], shadows, subjects);

  const [shadows2, subjects2] = poses([['read', 275], ['step', 750], ['scream', 1295], ['scream-side', 1750]], 620, 1.2);
  sheet('willem-poses.svg', [2000, 680], shadows2, subjects2);

  const faces = [['reading', 'front', 3], ['surprised', 'quarter', -8], ['screaming', 'side', 0], ['winking', 'front', -7], ['friendly', 'quarter', 2]];
  const props = [newspaper(drawing('newspaper', { day: DAY.afternoon, seed: 6400 }), 0, 0), fryingPan(drawing('frying-pan', { day: DAY.afternoon, seed: 6500 }), 0, 0)];
  const [shadows3, subjects3] = poses([['pan', 1240]], 960, 1.2);
  sheet('willem-faces.svg', [1700, 1020], shadows3, [
    ...subjects3,
    ...faces.map(([name, view, tilt], i) => face(name, view, 200 + i * 325, 190, 1.7, tilt)),
    props[0].svg(at(330, 690, 1.76)),
    props[1].svg(at(610, 690, 1.76)),
  ]);

  const [shadows4, subjects4] = poses([['thumb', 330]], 660, 1.35);
  sheet('willem-thumb.svg', [720, 720], shadows4, subjects4);

  const [shadows5, subjects5] = poses([['pancake', 280]], 660, 1.35);
  sheet('willem-pancake.svg', [840, 720], shadows5, subjects5);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
