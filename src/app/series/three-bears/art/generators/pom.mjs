// Pom, the youngest and smallest of the three bears: her clothes on the shared rig, her poses, her apple, and her sheets.
//
//   const { figure, shadow } = pom('walk', { face: 'delighted', facing: 'left', day: DAY.morning });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="pom-walk">, origin on the floor between her feet
//   apple(d, x, y)          // her green apple, with a bite out of it
//
// `pom('cuddle')` also returns `arm`, her arm around Jimmy, to draw over him.
//
// Run directly it writes characters/pom.svg (turnaround, sitting, tumbled), characters/pom-poses.svg (poses, faces,
// paws, apple), characters/pom-cuddle.svg (with Jimmy on her lap), characters/pom-listen.svg
// (against something round) and characters/pom-watching.svg (eating, with her face `watching`).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { add, bearBody, contact, footShape, lerp, mapped } from './bear.mjs';
import { bearHead } from './bear-head.mjs';
import { drawing, place } from './ink.mjs';
import { jimmy } from './jimmy.mjs';
import { DAY } from './palette.mjs';

const FUR = { base: '#d8a05c', dark: '#8a5228' };
const MUZZLE = { base: '#fbe6bd', dark: '#8a5228' };
const CLOTH = { base: '#a87fce', dark: '#40215f' };
/** The paler inside of the cloth: the pocket and the bands under her knees. */
const INSIDE = { base: '#dcc6ee', dark: '#40215f' };
const CLOVER = { base: '#6aa844', dark: '#1f4a22' };
const APPLE = { base: '#9cc63e', dark: '#3a6a1e' };
const FLESH = { base: '#fff3c8', dark: '#c9a25a' };
const CREAM = '#fbeccb';
const COLORS = { fur: FUR, muzzle: MUZZLE };

const POM = {
  neck: [17, -145], top: [34, -140], joint: [39, -125.5], side: [[31, -104], [32, -92], [31, -82]], flank: false, base: -76,
  arm: [32, 36], r: [14, 12.5, 11.5, 13],
  profile: [[-145, 17, 12, 15], [-140, 32, 19, 22], [-126, 36, 26, 27], [-104, 33, 30, 26], [-86, 34, 33, 28], [-66, 38, 34, 32], [-54, 36, 30, 30]],
  hip: [19, -62], leg: [6, 11.5, 10], cloth: [23, 24, 15], foot: 17, stance: 22, pad: MUZZLE.base,
};
/** Her head, next to that of the shared rig. */
const HEAD = 0.94;
/** Where her bloomers end, just above the knee. */
const HEM = 0.44;

// --- faces -----------------------------------------------------------------------------------------------------------

/**
 * Her own faces, for bearHead. Whatever she feels, her eyes are big with a second glint and her cheeks blush.
 * `dreaming` is in bear-head.mjs.
 */
const FACES = {
  /** At ease, looking ahead. */
  calm(f) {
    f.eyes({ y: -15, r: 15, pupil: 9, look: [2, 0], shine: true });
    f.brow(-1, [[-35, -38], [-24, -44], [-12, -41]], 3).brow(1, [[12, -42], [24, -45], [35, -39]], 3);
    f.cheeks().nose();
    f.line([[-11, 34], [-2, 38], [7, 37], [13, 32]], 3.6);
  },

  /** Something small down there: eyes down, brows up, the mouth a little open. */
  curious(f) {
    f.eyes({ y: -14, r: 15.5, pupil: 9, look: [5, 6], shine: true });
    f.brow(-1, [[-36, -40], [-25, -47], [-12, -45]], 3).brow(1, [[12, -46], [25, -48], [36, -41]], 3);
    f.cheeks().nose();
    f.open([[-7, 35], [2, 37], [12, 33], [9, 41], [3, 43], [-4, 41]], undefined, { line: 3 });
  },

  /** She saw it first: the whole face open with joy. */
  delighted: Object.assign(
    (f) => {
      f.eyes({ y: -16, r: 16.5, pupil: 10, look: [2, -1], shine: true });
      f.brow(-1, [[-37, -41], [-26, -50], [-13, -49]], 3.4).brow(1, [[13, -50], [26, -51], [37, -42]], 3.4);
      f.cheeks().nose();
      f.open([[-22, 30], [-8, 34], [8, 34], [22, 29], [16, 46], [0, 54], [-16, 46]], [[-10, 47], [0, 42], [11, 46], [0, 53]]);
    },
    { jaw: 4 },
  ),

  /** A fright: eyes at their widest, pupils small, a small round mouth. */
  startled: Object.assign(
    (f) => {
      f.eyes({ y: -16, r: 17.5, pupil: 6, look: [1, 1] });
      f.brow(-1, [[-37, -43], [-27, -52], [-14, -52]], 3.4).brow(1, [[14, -53], [27, -54], [37, -45]], 3.4);
      f.cheeks().nose();
      f.open([[-10, 34], [0, 31], [10, 34], [12, 44], [0, 52], [-12, 44]], [[-7, 47], [0, 44], [7, 47], [0, 51]]);
    },
    { jaw: 4 },
  ),

  /** A secret, or a soft "ssh": eyes aside, a small pursed mouth. */
  whispering(f) {
    f.eyes({ y: -15, r: 15.5, pupil: 8.8, look: [5, 0], shine: true });
    f.brow(-1, [[-35, -42], [-23, -48], [-11, -43]], 3).brow(1, [[11, -44], [24, -49], [35, -43]], 3);
    f.cheeks().nose();
    f.open([[-11, 36], [0, 32], [11, 36], [10, 42], [0, 46], [-10, 42]], undefined, { line: 3.4 });
  },

  /** Someone dear on her lap: big soft eyes on him, brows up, a warm smile. */
  loving(f) {
    f.eyes({ y: -15, r: 15.5, pupil: 9.8, look: [5, -4], shine: true });
    f.brow(-1, [[-35, -38], [-24, -46], [-12, -45]], 3).brow(1, [[12, -46], [24, -47], [35, -40]], 3);
    f.cheeks().nose();
    f.line([[-19, 29], [-12, 36], [0, 39], [11, 36], [18, 29]], 3.8);
  },

  /** Listening hard: quite still, eyes on what she listens to, brows up, the mouth small and shut. */
  listening(f) {
    f.eyes({ y: -15, r: 15.5, pupil: 9, look: [5, -4], shine: true });
    f.brow(-1, [[-35, -41], [-24, -48], [-12, -45]], 3).brow(1, [[8, -42], [18, -44.5], [28, -40]], 3);
    f.cheeks().nose();
    f.line([[-9, 33.5], [-1, 36], [8, 34]], 3.6);
  },

  /** Eating: eyes shut with pleasure, both cheeks full. */
  munching(f) {
    f.shut();
    chew(f);
  },

  /** Eating while something happens beside her: the same full cheeks, eyes open and aside on it, quite calm. */
  watching(f) {
    f.eyes({ y: -17, r: 14.5, pupil: 8.6, look: [6.5, 0], shine: true });
    f.brow(-1, [[-35, -39], [-24, -44], [-12, -41]], 3).brow(1, [[12, -42], [24, -45], [35, -40]], 3);
    chew(f);
  },
};

/** Both cheeks full, the nose, and a mouth that chews. */
function chew(f) {
  for (const s of [-1, 1]) {
    f.patch([[23, 5], [37, 4], [51, 7], [60, 22], [51, 37], [36, 42], [22, 37], [16, 23]].map(([x, y]) => [s * x, y]), '#f0c688');
    f.patch([[28, 14], [38, 9], [50, 12], [55, 20], [48, 29], [36, 30], [26, 24]].map(([x, y]) => [s * x, y]), '#e6965c');
    f.line([[s * 53, 5], [s * 63, 22], [s * 50, 38], [s * 31, 42]], 3.6);
  }
  f.nose();
  f.line([[-13, 33], [-6, 38], [0, 33], [7, 38], [14, 32]], 3.6);
}

// --- poses -----------------------------------------------------------------------------------------------------------

const HANG = { paw: [-60, -64], bend: 1 };
const HANG_RIGHT = { ...HANG, paw: [60, -64] };

/**
 * As in tim.mjs. `head` is where her head is, its tilt, and its own view when it is not that of the body; `holds` draws
 * what is in her paws, under the forearms in front; `after` what lies on them; `seed` the hand's variation that keeps the armpits open.
 * `over` is the side of an arm that also comes as a drawing of its own, `arm`, to lay over what she holds, and `fold`
 * the inside of that arm down to the elbow. Sitting,
 * `hem` is where her bloomers end along the legs and `ground` where she touches the floor, [x, y, half the width].
 */
export const POSES = {
  front: { left: HANG, right: HANG_RIGHT, head: { at: [0, -200], tilt: 0 }, face: 'calm' },
  quarter: { view: 'quarter', near: { paw: [-38, -60], bend: 1 }, far: { paw: [48, -64], bend: 1 }, legs: { near: { foot: [-24, 3] }, far: { foot: [25, -3] } }, head: { at: [4, -200], tilt: 0 }, face: 'calm' },
  side: { view: 'side', near: { paw: [2, -60], bend: 1 }, far: null, legs: { near: { foot: [-9, 0], hip: [-4, 0] }, far: { foot: [14, -4], hip: [5, 0] } }, head: { at: [4, -200], tilt: 0 }, face: 'calm' },
  back: { view: 'back', left: HANG, right: HANG_RIGHT, head: { at: [0, -200], tilt: 0 } },

  // Sitting on the floor, legs forward; her paws rest on the floor beside her and her lap is free.
  sit: { seated: true, left: { paw: [-64, -67], bend: 1 }, right: { paw: [64, -67], bend: 1 }, legs: { left: { foot: [-53, -17], turn: -14 }, right: { foot: [53, -17], turn: 14 } }, head: { at: [0, -200], tilt: 3 }, face: 'delighted' },

  // Front view, far away in her thoughts: head back, eyes up, both paws together low in front of her, elbows out. Backs
  // of the paws to us, her left (page right) over her right.
  dream: {
    left: { paw: [-8, -64], elbow: [-59, -89], front: true, claws: false },
    right: { paw: [3, -65], elbow: [59, -89], front: true },
    head: { at: [0, -200], tilt: -9 }, face: 'dreaming',
  },

  // Front view, eating. Her left arm (page right) holds the apple beside her mouth: elbow down and out, the back of the
  // paw to us, its fingers around the front of the apple; the thumb is behind it. Her right arm hangs.
  eat: {
    left: HANG, right: { paw: [58, -128], elbow: [66, -97], front: true, hand: 'grip', thumb: -1 },
    holds: (d) => apple(d, 42, -145, { turn: -14, scale: 1.12 }),
    head: { at: [-3, -200], tilt: 4 }, face: 'munching', seed: 6402,
  },

  // Front view, "ssh". Her left arm (page right), elbow down and out, forefinger up before her mouth. We see the back of
  // the paw: the forefinger on the page right, the curled fingers on the page left, the thumb behind them.
  hush: {
    left: HANG, right: { paw: [2, -141], elbow: [50, -107], front: true, claws: false },
    after: (d, { right: { paw: [x, y] } }) => ssh(d, x, y),
    head: { at: [3, -200], tilt: -8 }, face: 'whispering',
  },

  // Walking to the right and looking down at something small on the floor ahead: body from the side, head 3/4 and bent
  // forward. Her right side is near: right leg in front, right arm swinging back. Her left arm, far, swings forward, its elbow back.
  walk: {
    view: 'side', lean: 10,
    near: { paw: [-42, -76], bend: 1 },
    far: { paw: [58, -84], bend: -1 },
    legs: { near: { foot: [27, 0], pitch: -12, knee: 4, hip: [16, 0] }, far: { foot: [-33, -3], pitch: 28, knee: 4, hip: [-16, 0] } },
    head: { at: [8, -197], tilt: 13, view: 'quarter' }, face: 'curious',
  },

  // Tumbled back onto her bottom: arms flung out with the palms to us, thumbs up; feet in the air.
  tumble: {
    seated: true, tip: 5, squash: 0.92, drop: 46,
    left: { paw: [-100, -144], bend: -1, lift: [2, -4], hand: 'open', thumb: 1, palm: true },
    right: { paw: [98, -150], bend: -1, lift: [2, -4], hand: 'open', thumb: 1, palm: true },
    legs: { left: { foot: [-58, -52], turn: -26 }, right: { foot: [61, -40], turn: 28 } },
    head: { at: [2, -196], tilt: 10 }, face: 'startled',
  },

  // Page 9 of egg-in-the-attic. Sitting on the floor with Jimmy on her lap, who faces her. Body from the front, leaning
  // to the page left, away from him; the head 3/4, turned to him. Her right arm (page left) goes around the front of
  // him: elbow low, the back of the paw to us, fingers to the page right, thumb up. It is a drawing of its own, `arm`,
  // that goes over him. Her left arm is behind him, out of sight.
  cuddle: {
    seated: true, tip: -16, drop: 34, hem: 0.62, over: -1, fold: [[-32, -135], [-25, -126], [-15, -120.5]],
    left: { paw: [31, -109], elbow: [-7, -105.5], front: true, hand: 'relax', thumb: -1 },
    right: { paw: [84, -84], bend: 1 },
    legs: { left: { foot: [-75, -7], turn: -16 }, right: { foot: [85, -5], turn: 18 } }, ground: [[0, 0, 40], [-75, 9, 20], [85, 11, 20]],
    head: { at: [-26, -201], tilt: 0, view: 'quarter' }, face: 'loving', seed: 6430,
  },
};

/**
 * Page 2 of egg-in-the-attic. Listening to something large and round to the right, taller than her shoulders. Body 3/4,
 * leaning to it; the head from the front and tilted until her left ear and that side of her head lie against it. Her
 * left arm, far (page right), elbow down, has the paw flat on it: the back of the paw to us, fingers up and to the page
 * right, thumb on the page right, below. Her right arm, near, hangs. Both feet stand on the floor and point ahead.
 *
 * `press` is the edge of what she listens to, a circle [x, y, radius] on the page: the ear is flattened against it.
 * `next` is the hand's variation after the far arm, so that a change to that arm leaves the rest of her as it is.
 */
POSES.listen = {
  view: 'quarter', lean: 14,
  near: { paw: [-40, -62], bend: 1 }, far: { paw: [76, -124], elbow: [54, -101], lift: [2, -9], hand: 'open', thumb: -1 },
  legs: { near: { foot: [-24, 3] }, far: { foot: [25, -3] } },
  head: { at: [-3, -195], tilt: 24, view: 'front' }, face: 'listening',
  press: [222, -133, 168], next: 7312833,
};

/**
 * Page 4 of egg-in-the-attic. Running after the others to the right, happy: body 3/4, leaning forward, off the ground,
 * head 3/4. Her right leg, near, reaches ahead, about to land on its heel; her left, far, is kicked back, the sole behind
 * her. The arms swing against the legs, bent: right, near, elbow back; left, far, paw ahead. No thumbs in sight.
 * `limbs`: see `shortLeg`; `crotch` is where the legs part and `fold` the upper end of the line over the near thigh;
 * `wide` is how far the bloomers puff out behind and in front.
 */
POSES.run = {
  view: 'quarter', lean: 13, drop: -9,
  near: { paw: [-30, -107], elbow: [-56, -96], front: true }, far: { paw: [70, -122], elbow: [51, -98] },
  limbs: {
    near: { hip: [15, -69], turn: 30, shin: 17, sole: -20 }, far: { hip: [-12, -69], turn: -38, shin: -67, sole: 78 },
    crotch: [2, -52.5], fold: [-13, -77], wide: [-45, 48],
  },
  ground: [[-46, 1, 14], [47, 3, 21]],
  head: { at: [2, -197], tilt: 4, view: 'quarter' }, face: 'delighted',
};

/** Where Jimmy's `lap`, facing right, sits on her `cuddle`, facing left: from her origin to his, at scale 1. */
export const CUDDLE = [-58, -17];

// --- her things ------------------------------------------------------------------------------------------------------

/**
 * Her green apple, about 46 wide, with x, y its middle. The bite is out of the upper left, towards her mouth when she
 * holds it on the page right. Draw with `b.d` and it turns along when she faces left.
 */
export function apple(d, x, y, { turn = 0, scale = 1, bitten = true } = {}) {
  const P = (pts) => place(x, y, turn, scale)(pts.map(([px, py]) => [-px, py]));
  const skin = bitten
    ? [[-1, -17], [8, -21], [9, -16], [15, -15], [15, -9], [22, -7], [22, 6], [16, 18], [7, 22], [0, 19], [-8, 22], [-18, 15], [-24, 0], [-21, -15], [-10, -22]]
    : [[-1, -17], [10, -22], [21, -15], [24, 0], [18, 15], [8, 22], [0, 19], [-8, 22], [-18, 15], [-24, 0], [-21, -15], [-10, -22]];
  d.part(P(skin), APPLE, { shade: 8, miss: 1, opacity: 1 }, 4.2);
  if (bitten) d.part(P([[8, -21], [9, -16], [15, -15], [15, -9], [22, -7], [17, -1], [9, -4], [4, -10], [2, -18]]), FLESH, { shade: 0, edge: 0, bloom: false, opacity: 1, miss: 0 }, 2.2);
  d.line(P([[-2, -16], [-4, -24], [-9, -29]]), 3.6);
  return d;
}

/**
 * The forefinger of a closed paw on the page right, straight up over her lips, and the folds of the curled fingers
 * beside it. x, y is the middle of the paw.
 */
function ssh(d, x, y) {
  const at = place(x, y);
  const finger = [[1, -2], [0.5, -14], [1, -27], [2, -34], [6.5, -37], [11, -34], [12, -27], [12.5, -14], [13, -2]];
  d.wash(at(finger), FUR, { shade: 4, miss: 0, edge: 0, bloom: false });
  d.line(at([[0.5, -6], ...finger.slice(1, 6)]), 3.6).line(at(finger.slice(4)), 3.8);
  d.line(at([[-10, -7], [-7, -3], [-6.5, 1]]), 2.4).line(at([[-4.5, -10], [-2, -5.5], [-1.5, -1]]), 2.4);
}

/** A clover leaf on a short stem: three hearts. `W` puts its points on the body. */
function clover(d, W, x, y, turn = 0, s = 1.12) {
  const C = (pts) => W(place(x, y, turn, s)(pts));
  d.line(C([[-3, 16], [-2, 8], [0, 0]]), 3.4, 1, CLOVER.dark);
  for (const a of [-92, 22, 158]) {
    const P = (p) => C(place(0, 0, a)(p));
    d.patch(P([[0, 0], [6, -5.5], [12, -8], [15, -4], [11.5, 0], [15, 4], [12, 8], [6, 5.5]]), CLOVER.base, { line: 2 });
    d.line(P([[2, 0], [9, 0]]), 1.8, 0.8, CLOVER.dark);
  }
}

// --- clothes ---------------------------------------------------------------------------------------------------------

function button(d, x, y, r = 4.6) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line: 2.4 });
  d.blot(d.oval(x, y, 1.3, 1.3, 5));
}

/** The bib, from the left side of the waist to the right. */
const BIB = [[-33, -86], [-29, -103], [-25, -121], [-12, -124], [0, -125], [12, -124], [25, -121], [29, -103], [33, -86]];
/** Both puffed legs, from the right side of the waist to the left. */
const BLOOMERS = [[34, -86], [47, -76], [50, -63], [44, -52], [35, -48], [22, -47], [10, -48], [5, -55], [0, -64], [-5, -55], [-10, -48], [-22, -47], [-35, -48], [-44, -52], [-50, -63], [-47, -76], [-34, -86]];

/** The big pocket, with the clover in it. */
function pocket(d, b) {
  const W = (pts) => b.wrap(pts, 2.5);
  // From the side it sticks out in front of her, narrower.
  clover(d, b.view === 'side' ? (pts) => pts.map(([x, y]) => [b.rim(1, -114)[0] + x * 0.62, y]) : W, 0, -115, 6);
  const p = W([[-23, -107], [-8, -104], [7, -104], [23, -107], [22, -94], [12, -86], [-13, -86], [-22, -94]]);
  d.wash(p, INSIDE, { miss: 1, shade: 4, bloom: false, opacity: 1 }).outline(p, 3);
}

/** The band around the end of a bloomer leg, between l and r, and the gathers above it. */
function band(d, l, r, [dx, dy] = [0, 1], round = 0, miss = 0.8) {
  const at = (t, down) => [l[0] + (r[0] - l[0]) * t + dx * down, l[1] + (r[1] - l[1]) * t + dy * down];
  d.part([at(0.02, -2), at(0.5, round), at(0.98, -2), at(0.93, 7), at(0.5, 9 + round), at(0.07, 7)], INSIDE, { shade: 4, bloom: false, miss }, 3.4);
  for (const [t, u] of [[0.2, 0.12], [0.5, 0.52], [0.78, 0.88]]) d.line([at(t, -3), at((t + u) / 2, -7), at(u, -11)], 2.3);
}

/** Her bloomers in a turned view, in one form with the bib: round and full, gathered at the hems of the legs. */
function puffs(b, { near, far }, bib) {
  const { d } = b;
  const ink = 4.4;
  /** The outside of a puff on side k of the page, from the waist to the hem. */
  const full = (k, leg) => {
    const hem = leg[k < 0 ? 'left' : 'right'][2];
    const out = k * Math.max(k * b.rim(k, -66)[0] + 7, k * hem[0] + 9);
    return [b.rim(k, -84, 1), [out - k * 4, -77], [out, -64], [(out * 2 + hem[0]) / 3, -52], [hem[0], hem[1] - 1]];
  };
  const [l, r] = near.hem[0] < far.hem[0] ? [near, far] : [far, near];
  const [p, q] = [l.right[2], r.left[2]];
  if (b.view === 'side' && q[0] - p[0] > 2) {
    // Walking, from the side, as `trousers` of the rig: the near leg is one round form with the seat, and the far leg
    // comes out from behind it.
    const k = near.hem[0] < far.hem[0] ? -1 : 1;
    const [toFar, away] = k < 0 ? ['right', 'left'] : ['left', 'right'];
    const back = full(-k, far);
    const inner = near[toFar][2];
    const under = [[(back[2][0] + inner[0]) / 2, -72], [(back[2][0] + inner[0] * 2) / 3 - k, -63], [inner[0] - k * 4, -54], inner];
    const front = full(k, near);
    const split = [far[away][2][0] + k * 2, far[away][2][1] - 4];
    const around = [...front, near.hem, inner, split, far.hem, ...[...back].reverse()];
    d.wash([...bib, ...(k > 0 ? around : around.reverse())], CLOTH, { shade: 11, miss: 1 });
    d.patch([under[0], ...back.slice(2), far.hem, split, ...under.slice(1).reverse()], CLOTH.dark, { opacity: 0.18, sharp: true });
    d.line(back, ink).line(front, ink).line(under, ink * 0.9);
  } else if (q[0] - p[0] > 2) {
    // The legs apart: a split between them, from the hems up.
    const crotch = [(p[0] + q[0]) / 2, -62];
    const split = [q, [crotch[0] + 4.5, -53], crotch, [crotch[0] - 4.5, -53], p];
    d.wash([...bib, ...full(1, r), r.hem, ...split, l.hem, ...full(-1, l).reverse()], CLOTH, { shade: 11, miss: 1.2 });
    d.line(full(1, r), ink).line(full(-1, l), ink).line(split.slice(0, 3), 3.4).line(split.slice(2).reverse(), 3.4);
    d.line([[crotch[0], -80], [crotch[0] + 1, -71], crotch], 2.4, 0.8);
  } else {
    // Standing, from the side: the near leg over the far one, which shows on side k.
    const k = far.hem[0] > near.hem[0] ? 1 : -1;
    const [front, back] = [far[k < 0 ? 'left' : 'right'][2], far[k < 0 ? 'right' : 'left'][2]];
    const behind = [...full(k, far), far.hem, back, [near.hem[0], -70]];
    d.wash(behind, CLOTH, { shade: 6, miss: 1 }).patch(behind, CLOTH.dark, { opacity: 0.14 });
    d.line(full(k, far), ink).line([front, far.hem, back], ink * 0.9);
    const inner = near[k < 0 ? 'left' : 'right'][2];
    const top = full(k, far);
    const over = [top[0], [top[1][0] - k * 2, top[1][1]], [Math.max(k * inner[0] + 11, k * top[2][0] - 9) * k, -63], [inner[0] + k * 6, -52], inner];
    const around = [...over, near.hem, ...full(-k, near).reverse()];
    d.wash([...bib, ...(k > 0 ? around : around.reverse())], CLOTH, { shade: 11, miss: 1 });
    d.line(full(-k, near), ink).line(over.slice(1), ink * 0.9);
  }
  const [a, c] = [b.rim(-1, -86.5, 2), b.rim(1, -86.5, 2)];
  d.line([a, [a[0] + (c[0] - a[0]) * 0.3, -84], [a[0] + (c[0] - a[0]) * 0.7, -83.5], c], 3);
}

// Running, each leg is short and sturdy, as in `walk`: a round puff that hides thigh and knee, the band square to it, and
// out of the band a stub of bare leg with the foot. Measured along the leg from the hip: the puff, the band, the ankle.
const RUN = { puff: 28, band: 9, ankle: 51, cuff: 12.5, bare: [11, 10.5] };

/** One leg on the page: `turn` is where the puff points and `shin` the bare leg, in degrees from straight down, ahead positive; `sole` turns the foot, toes down positive. */
function shortLeg(b, { hip, turn, shin = turn, sole = 0 }) {
  const down = (deg) => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const [u, v] = [down(turn), down(shin)];
  const from = b.bend(hip);
  /** `s` along the leg and `out` of its axis, to the front. */
  const on = (s, out = 0) => add(add(from, u, s), [u[1], -u[0]], out);
  const hem = on(RUN.puff + 3);
  const low = (s, out) => add(add(hem, v, s - RUN.puff - 3), [v[1], -v[0]], out);
  const edge = (k) => [on(12, k * 20), on(21, k * 19), on(RUN.puff, k * RUN.cuff)];
  const shape = footShape(86);
  const F = (pts) => place(...low(RUN.ankle), sole)(pts.map(([x, y]) => [x * POM.foot, (y + 1.3) * POM.foot]));
  const bare = (k) => [low(RUN.puff + 6, k * RUN.bare[0]), low(RUN.ankle - 4, k * RUN.bare[1])];
  return { u, on, front: edge(1), back: edge(-1), end: on(RUN.puff + 4), shin: [bare(-1), bare(1)], foot: F(shape.edge.slice(1, -1)), toes: shape.toes.map(F) };
}

/** Her bloomers and bare legs when she runs, in one form with the bib; the near leg, ahead, lies over the far one. */
function running(b, spec, bib) {
  const g = b.page;
  const w = 4.4;
  const [near, far] = [spec.limbs.near, spec.limbs.far].map((limb) => shortLeg(b, limb));
  for (const [leg, dark] of [[far, 0.12], [near, 0]]) {
    const [back, front] = leg.shin;
    const area = [...back, ...leg.foot, ...[...front].reverse()];
    g.wash(area, FUR, { shade: 7, miss: 1 });
    if (dark) g.patch(area, FUR.dark, { opacity: dark });
    g.line([...back, ...leg.foot.slice(0, 4)], w).line([...leg.foot.slice(2), ...[...front].reverse()], w);
    for (const toe of leg.toes) g.line(toe, 2.8);
  }
  const at = (side, y, ease) => b.bend(b.rim(side, y, ease));
  /** The outside of a puff on side k of the page, from the waist to the band: as round as in `walk`. */
  const full = (k, out, [x, y]) => {
    const [side, top] = at(k, -85, 1);
    return [[side, top], [out - k * 4, top + 6], [out, top + 16], [out - k * 1.5, y - 5], [x, y]];
  };
  const seat = full(-1, spec.limbs.wide[0], far.back.at(-1));
  const belly = full(1, spec.limbs.wide[1], near.front.at(-1));
  const crotch = b.bend(spec.limbs.crotch);
  const inner = [crotch, ...near.back.slice(1)];
  const outer = [crotch, ...far.front.slice(1)];
  g.wash([...bib.map(b.bend), ...belly, near.end, ...[...inner].reverse(), ...outer.slice(1), far.end, ...[...seat].reverse()], CLOTH, { shade: 11, miss: 1 });
  // The near thigh ends in a fold under the hip; what is behind it is the far leg.
  const fold = [b.bend(spec.limbs.fold), lerp(b.bend(spec.limbs.fold), crotch, 0.55), ...inner];
  g.patch([...seat.slice(1), far.end, ...[...outer].reverse(), fold[1], fold[0]], CLOTH.dark, { opacity: 0.24, sharp: true });
  g.line(seat, w).line(belly, w).line(outer, w * 0.9).line(fold, w * 0.9);
  for (const leg of [far, near]) band(g, leg.back.at(-1), leg.front.at(-1), leg.u, 0, 0);
}

function clothes(b, spec) {
  const { d } = b;
  if (spec.limbs) {
    const bib = b.wrap(BIB, 1);
    running(b, spec, bib);
    d.line(bib, 4.2);
    const [a, c] = [b.rim(-1, -86.5, 2), b.rim(1, -86.5, 2)];
    d.line([a, lerp(a, c, 0.3), lerp(a, c, 0.7), lerp(a, c, 0.95)].map(([x, y], i) => [x, y + (i % 3 ? 3 : 0)]), 3);
    d.seed(4211);
    pocket(d, b);
    return;
  }
  if (b.turned) {
    const bib = b.wrap(BIB, 1);
    // The rig knows where the hems are: its own trousers go to a drawing that is thrown away.
    const legs = bearBody(drawing('hems', { day: DAY.afternoon }), FUR, POM, spec).trousers(CLOTH, { to: HEM, w: [17, 15, 11.5], bare: true });
    b.legs();
    puffs(b, legs, bib);
    d.line(bib, 4.2);
    if (b.view === 'side') d.line([-120, -104, -87].map((y) => b.rim(1, y, 1)), 4.2);
    for (const leg of [legs.far, legs.near]) band(d, leg.left[2], leg.right[2], leg.down);
    d.seed(4211);
    pocket(d, b);
    return;
  }
  if (b.seated) {
    const legs = b.trousers(CLOTH, {
      top: BIB, to: spec.hem ?? 0.4, bare: true,
      over() {
        d.line(BIB, 4.2);
        pocket(d, b);
      },
    });
    for (const leg of [legs.left, legs.right]) band(b.page, leg.left[2], leg.right[2], leg.down, 4, spec.over ? 0 : undefined);
    return;
  }
  b.legs();
  const back = b.view === 'back';
  if (back) straps(b);
  const top = back ? [[-33, -86], [-22, -96], [-9, -103], [0, -104], [9, -103], [22, -96], [33, -86]] : BIB;
  d.part([...top, ...BLOOMERS], CLOTH, { shade: 11, miss: 1.6 }, 4.4);
  d.line([[-33, -84], [-14, -79], [0, -78.5], [15, -79], [33, -84]], 2.6);
  d.line([[0, -79], [1, -72], [0, -64]], 2.4, 0.8);
  for (const s of [-1, 1]) band(d, ...[[s * 9, -48], [s * 36, -48]].sort((p, q) => p[0] - q[0]));
  if (back) return;
  d.seed(4211);
  pocket(d, b);
}

function straps(b) {
  const { d } = b;
  if (b.view === 'back') {
    // crossed on her back
    for (const s of [1, -1]) b.strap(s, CLOTH, [-s * 5, -97], { w: 5 });
    return;
  }
  for (const s of b.view === 'side' ? [-1] : [1, -1]) {
    const [at] = b.wrap([[b.own * s * 21, -116]], 1);
    b.strap(s, CLOTH, at, { w: 5, line: 3.2 });
    button(d, ...at);
  }
}

/**
 * A whole arm in front, from the shoulder to the paw, as a drawing that goes over what she holds. It covers the same
 * upper arm of the figure, so nothing shows where the two meet. `b` is her body on that drawing. `fold` is the inside
 * of the arm from the shoulder to the bend of the elbow: the arm lies over her clothes, so it is not the armpit.
 */
function armOver(b, side, fold) {
  const a = b.sleeve(side, { to: 0.5 });
  const [one, two] = a.foreLines;
  const n = a.sleeve.length;
  const cut = a.sleeve.findIndex((p, i) => i && Math.hypot(p[0] - a.cut[0], p[1] - a.cut[1]) < a.half + 1);
  const edges = [[...a.sleeve.slice(0, cut + 1), ...one.slice(2)], [...fold, ...a.sleeve.slice(cut + 1, n - 1).reverse(), ...two.slice(2)]];
  b.d.wash([...edges[0], ...edges[1].slice(0, -1).reverse()], FUR, { shade: 6, miss: 0, edge: 0 });
  // The inside in two strokes, that meet in the bend.
  b.d.line(edges[0], 4.4).line(fold, 3).line(edges[1].slice(fold.length - 1), 4.4);
  b.claws(side);
}

/** Moves points that would be inside a circle to its edge, for an ear that lies against something. */
const pressed = ([cx, cy, r]) => ([x, y]) => {
  const far = Math.hypot(x - cx, y - cy);
  return far < r ? [cx + ((x - cx) * r) / far, cy + ((y - cy) * r) / far] : [x, y];
};

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own (see bear.mjs), to try something out
 * @param face    a name from FACES or any expression of bear-head.mjs; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 */
export function pom(pose, { face, facing = 'right', day = DAY.afternoon, id = `pom-${pose}`, seed } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Pom has no pose "${pose}".`);
  seed ??= spec.seed ?? 6401;
  const figure = drawing(id, { day, seed });
  const b = bearBody(figure, FUR, POM, { ...spec, facing }, { weight: 4.4 });
  if (b.turned) b.back();
  if (spec.next) figure.seed(spec.next);
  b.torso();
  clothes(b, { ...spec, facing });
  // From the side the arm is closer to us than the strap.
  const over = b.view === 'side';
  if (b.turned && !over) b.near();
  if (b.view !== 'back') straps(b);
  if (over) b.near();
  figure.seed(seed + 30);
  const name = face ?? spec.face;
  bearHead(spec.press ? { ...b, page: mapped(b.page, pressed(spec.press)) } : b, COLORS, { scale: HEAD, ...spec.head, face: FACES[name] ?? name, day });
  spec.holds?.(b.d);
  b.frontArms();
  // Over the hairline that is left across the elbow of an arm in front.
  if (spec.seam) b.heal(spec.seam, FUR, { r: 0.35 });
  spec.after?.(b.d, spec);
  const ground = spec.ground?.map(([x, y, r]) => [b.own * x, y, r]) ?? b.ground();
  const parts = { figure, shadow: contact(drawing(`${id}-shadow`, { day, seed: seed + 7 }), ground) };
  if (spec.over) {
    parts.arm = drawing(`${id}-arm`, { day, seed: 6451 });
    armOver(bearBody(parts.arm, FUR, POM, { ...spec, facing }, { weight: 4.4 }), spec.over, spec.fold);
  }
  return parts;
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
    const { figure, shadow } = pom(pose, { id: `pose-${pose}` });
    shadows.push(shadow.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(`expression-${name}`, { day: DAY.afternoon, seed: 6500 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  bearHead(b, COLORS, { at: [0, 0], tilt, face: FACES[name] ?? name, day: DAY.afternoon });
  return d.svg(at(x, y, s));
}

/** A forearm with a paw shape, pointing up. `holds` and `after` as in a pose. */
function paw(name, x, y, s, { holds, after, ...arm }) {
  const d = drawing(`paw-${name}`, { day: DAY.afternoon, seed: 6600 });
  const spec = { left: HANG, right: { paw: [0, -34], elbow: [6, 0], front: true, ...arm } };
  holds?.(d);
  bearBody(d, FUR, POM, spec, { weight: 4.4 }).arm(1, { alone: true });
  after?.(d, spec);
  return d.svg(at(x, y, s));
}

function main() {
  const [shadows, subjects] = poses([['front', 165], ['quarter', 440], ['side', 705], ['back', 1035], ['sit', 1370], ['tumble', 1780]], 545, 1.95);
  sheet('pom.svg', [2060, 600], shadows, subjects);

  const [shadows2, subjects2] = poses([['dream', 165], ['eat', 455], ['walk', 755], ['hush', 1055]], 510, 1.8);
  const faces = [['dreaming', 'front', -6], ['delighted', 'quarter', 0], ['startled', 'front', 0], ['whispering', 'side', 0]];
  faces.forEach(([name, view, tilt], i) => subjects2.push(face(name, view, 210 + i * 390, 685, 1.4, tilt)));
  const { eat, hush } = POSES;
  const show = ({ hand, thumb, claws }) => ({ hand, thumb, claws });
  subjects2.push(paw('grip', 1290, 230, 1.8, { ...show(eat.right), holds: (d) => apple(d, -11, -50, { turn: -14 }) }));
  subjects2.push(paw('hush', 1470, 230, 1.8, { ...show(hush.right), after: hush.after }));
  subjects2.push(apple(drawing('apple', { day: DAY.afternoon, seed: 6700 }), 0, 0).svg(at(1295, 395, 1.8)));
  subjects2.push(apple(drawing('apple-whole', { day: DAY.afternoon, seed: 6701 }), 0, 0, { bitten: false }).svg(at(1460, 395, 1.8)));
  sheet('pom-poses.svg', [1590, 800], shadows2, subjects2);

  // On her own, and with Jimmy on her lap as on the page: she, he, her arm.
  const [alone, pair] = [[310, 640, 2.2], [1050, 640, 2.2]];
  const her = (id) => pom('cuddle', { facing: 'left', id });
  const [one, two] = [her('pose-cuddle'), her('with-jimmy')];
  const him = jimmy('lap', { id: 'jimmy-lap' });
  const [x, y, s] = pair;
  const lap = at(x + CUDDLE[0] * s, y + CUDDLE[1] * s, s);
  sheet('pom-cuddle.svg', [1430, 720], [one.shadow.svg(at(...alone)), him.shadow.svg(at(x + CUDDLE[0] * s, y, s)), two.shadow.svg(at(...pair))], [
    one.figure.svg(at(...alone)), one.arm.svg(at(...alone)),
    two.figure.svg(at(...pair)), him.figure.svg(lap), two.arm.svg(at(...pair)),
  ]);

  // Against something round, with its edge where the pose wants it.
  const [shadows4, subjects4] = poses([['listen', 230]], 690, 2.2);
  const [cx, cy, r] = POSES.listen.press;
  const round = drawing('round', { day: DAY.afternoon, seed: 6800 });
  round.part(Array.from({ length: 12 }, (_, i) => [cx + Math.cos((i * Math.PI) / 6) * r, cy + Math.sin((i * Math.PI) / 6) * r]), { base: '#e7bd72', dark: '#7a4a22' }, { shade: 20 });
  subjects4.unshift(round.svg(at(230, 690, 2.2)));
  subjects4.push(face('listening', 'front', 1280, 340, 1.8));
  sheet('pom-listen.svg', [1440, 790], shadows4, subjects4);

  const [shadows5, subjects5] = poses([['run', 210]], 620, 2.1);
  sheet('pom-run.svg', [470, 670], shadows5, subjects5);

  const eats = pom('eat', { face: 'watching', id: 'pose-eat' });
  const where = at(180, 560, 1.95);
  sheet('pom-watching.svg', [640, 610], [eats.shadow.svg(where)], [eats.figure.svg(where), face('watching', 'front', 490, 300, 1.6)]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
