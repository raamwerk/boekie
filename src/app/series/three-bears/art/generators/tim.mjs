// Tim, the oldest of the three bears: his clothes on the shared rig, his poses, and his sheets.
//
//   const { figure, shadow } = tim('walk', { face: 'glad', facing: 'left', day: DAY.morning });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="tim-walk">, origin on the floor between his feet
//
// The pose `pull` also returns `arm`, his far arm around what he pulls: draw `arm`, then that thing, then `figure`.
//
// Run directly it writes characters/tim.svg (turnaround, sitting, paws and feet), characters/tim-poses.svg (poses and faces)
// characters/tim-surprised.svg (his own face `surprised`), characters/tim-count.svg (the pose `count`, face `counting`)
// characters/tim-chase.svg (the pose `chase`, face `alarmed`) and characters/tim-pull.svg (the pose `pull`, face `straining`).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { add, bearBody, contact, footShape, lerp, mapped, sole } from './bear.mjs';
import { bearHead } from './bear-head.mjs';
import { drawing, place } from './ink.mjs';
import { DAY } from './palette.mjs';

const FUR = { base: '#8a5030', dark: '#3d1f17' };
const MUZZLE = { base: '#e6bd88', dark: '#3d1f17' };
const CLOTH = { base: '#4a76c0', dark: '#1f2c62' };
const PENCIL = '#f0bd45';
const CREAM = '#fbeccb';
const COLORS = { fur: FUR, muzzle: MUZZLE };

const TIM = {
  neck: [21, -173], top: [43, -166], joint: [49, -147], side: [[47, -118], [43, -96], [40, -82]], base: -76,
  arm: [42, 46], r: [18, 15.5, 14.5, 16.5],
  profile: [[-173, 21, 15, 19], [-166, 41, 24, 28], [-150, 46, 32, 34], [-118, 47, 40, 35], [-96, 44, 42, 34], [-70, 45, 40, 37], [-48, 42, 32, 32]],
  hip: [23, -60], leg: [18, 15, 13], cloth: [24, 21.5, 19], foot: 20, stance: 28, pad: MUZZLE.base,
};

// --- faces -----------------------------------------------------------------------------------------------------------

/**
 * The raised brows of `surprised`, left and right. Above such large eyes there is little forehead: each view has its own,
 * so that they stay inside the outline of the head and clear of the ears.
 */
const RAISED = {
  front: [[[-34, -38.5], [-24, -43.5], [-12, -42.5]], [[12, -43], [24, -44.5], [34, -39]]],
  quarter: [[[-37, -43], [-26, -52], [-13, -50]], [[2, -41], [10.5, -44], [19, -40]]],
  side: [[[-47, -40.5], [-37, -43.5], [-27, -41]], []],
};

/** Expressions only Tim has, written like those of bear-head.mjs. */
const OWN_FACES = {
  /** Now what is that? Eyes wide on something lower down in front of him, brows up high, the mouth fallen open. */
  surprised: Object.assign(
    (f) => {
      f.eyes({ y: -16, r: 16.5, pupil: 6, look: [6, 6] });
      const [left, right] = RAISED[f.view];
      f.brow(-1, left, 4).brow(1, right, f.view === 'quarter' ? 3 : 4);
      f.nose();
      f.open([[-10, 34], [0, 31.5], [10, 34], [12, 43], [0, 51], [-12, 43]], [[-7, 47], [0, 43], [7, 47], [0, 50]]);
    },
    { jaw: 4 },
  ),

  /** Explaining his plan: eyes on his own fingers, a little lower in front of him, one brow up, the mouth talking. */
  counting(f) {
    f.eyes({ y: -15, r: 14, pupil: 6.4, look: [6, 5] });
    const far = f.view === 'quarter' ? [[4, -37], [12, -41], [21, -38]] : [[11, -38], [22, -44], [34, -39]];
    f.brow(-1, [[-36, -34], [-24, -39], [-11, -36]], 4).brow(1, far, f.view === 'quarter' ? 3.2 : 4);
    f.nose();
    f.open([[-12, 34], [0, 35], [13, 31], [11, 40], [3, 44], [-7, 41]], undefined, { line: 3.4 });
  },

  /** "Stop!": eyes wide on what gets away ahead of him, the brows up in the middle with worry, the mouth as wide as it goes. */
  alarmed: Object.assign(
    (f) => {
      const quarter = f.view === 'quarter';
      f.eyes({ y: -17.5, r: 15.5, pupil: 6, look: [6.7, -1.2] });
      f.brow(-1, [[-37, -37], [-26, -44], [-13, -48]], 4.4).brow(1, quarter ? [[2, -45.5], [9, -43.5], [15.5, -38.5]] : [[13, -48], [26, -44], [36, -37]], quarter ? 3.6 : 4.4);
      f.nose();
      f.open([[-23, 32], [-8, 30], [8, 30], [23, 31], [21, 48], [0, 61], [-21, 48]], [[-13, 52], [0, 46], [13, 52], [0, 60]], { teeth: [[-14, 31], [0, 30], [14, 31], [11, 36.5], [-11, 36.5]] });
    },
    { jaw: 11 },
  ),

  /** Heaving at something heavy without a sound: teeth clenched, brows low, eyes on what he pulls. */
  straining(f) {
    const quarter = f.view === 'quarter';
    f.eyes({ y: -14, r: 12.5, pupil: 6.2, look: [6, 3] });
    f.brow(-1, [[-37, -36], [-24, -34], [-10, -25]], 5).brow(1, quarter ? [[9, -26], [20, -33], [31, -35]] : [[10, -25], [24, -34], [37, -36]], quarter ? 4 : 5);
    f.nose();
    f.open([[-22, 32], [-8, 30], [8, 30], [22, 31], [23, 41], [8, 46], [-8, 46], [-23, 42]], undefined, { teeth: [[-19, 33], [-8, 32], [8, 32], [19, 33], [20, 40], [8, 43], [-8, 43], [-20, 40]] });
    f.line([[-20, 38], [0, 37.5], [20, 37.5]], 2.2).line([[-8, 32], [-8, 43]], 2).line([[7, 32], [7, 43]], 2);
  },
};

// --- poses -----------------------------------------------------------------------------------------------------------

const HANG = { paw: [-76, -66], bend: 1 };

/**
 * `head`: where the head is, its tilt, and its own view when it is not that of the body.
 * Hands are named as in ../../../../../.claude/skills/illustrate/references/anatomy-and-facing.md.
 */
export const POSES = {
  front: { left: HANG, right: { ...HANG, paw: [76, -66] }, head: { at: [0, -227], tilt: 0 }, face: 'calm' },
  quarter: { view: 'quarter', near: { paw: [-50, -62], bend: 1 }, far: { paw: [62, -68], bend: 1 }, head: { at: [5, -227], tilt: 0 }, face: 'calm' },
  side: { view: 'side', near: { paw: [2, -61], bend: 1 }, far: null, head: { at: [5, -227], tilt: 0 }, face: 'calm' },
  back: { view: 'back', left: HANG, right: { ...HANG, paw: [76, -66] }, head: { at: [0, -227], tilt: 0 } },

  // Front view. His left arm (page right) is up, the closed paw at the side of his head, elbow out. His right hangs.
  think: { left: HANG, right: { paw: [64, -214], elbow: [93, -176], lift: [2, -4], front: true }, head: { at: [0, -227], tilt: 3 }, face: 'thinking' },

  // Sitting on the floor, legs forward; his paws rest on the floor beside him and his lap is free.
  sit: { seated: true, left: { paw: [-80, -70], bend: 1 }, right: { paw: [80, -70], bend: 1 }, head: { at: [0, -227], tilt: -2 }, face: 'glad' },

  // Tumbled back onto his bottom: arms flung out with the palms to us, thumbs up; feet in the air.
  tumble: {
    seated: true, tip: -5, squash: 0.92, drop: 46,
    left: { paw: [-119, -194], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    right: { paw: [122, -186], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    legs: { left: { foot: [-56, -46], turn: -24 }, right: { foot: [54, -58], turn: 20 } },
    head: { at: [-2, -222], tilt: -10 }, face: 'startled',
  },

  // Walking to the right: body from the side, head 3/4. His right side is near: right leg in front, right arm swinging
  // back. His left arm, far, points ahead: forefinger out on top, the thumb over the curled fingers.
  walk: {
    view: 'side', lean: 9,
    near: { paw: [-62, -84], bend: 1 },
    far: { paw: [90, -166], elbow: [42, -160], hand: 'point', thumb: 1 },
    legs: { near: { foot: [30, 0], pitch: -14, knee: 5 }, far: { foot: [-37, -3], pitch: 30, knee: 6 } },
    head: { at: [8, -227], tilt: 2, view: 'quarter' }, face: 'glad',
  },

  // Calling to the right, 3/4. His right arm, near: elbow down and back, the paw upright beside the corner of his mouth, like a
  // screen. We see the back of a right hand, so with the fingers up its thumb is on the page left, towards his ear, and the
  // little finger is next to the mouth; `screen` draws it. His left, far, hangs a little forward.
  call: {
    view: 'quarter', lean: 12,
    near: { paw: [-13, -172], elbow: [-33, -118], front: true, screen: true },
    far: { paw: [70, -76], bend: 1 },
    legs: { near: { foot: [-24, 3] }, far: { foot: [30, -3] } },
    head: { at: [8, -227], tilt: 6 }, face: 'calling',
  },
};

/**
 * Page 3 of egg-in-the-attic. Counting his plan off on his fingers: body from the front, head 3/4 towards the paw he counts
 * on. Sides as he faces right:
 * his left arm, page right: elbow down and out, forearm up beside him; `two`, the palm to us, so the thumb is on the inside,
 *   folded over the palm; forefinger and middle finger up, the little finger curled.
 * his right arm, page left: elbow down, the forearm up across his bib; `indicate`, the back of the paw to us, thumb on
 *   top; the forefinger points at the other paw, a little apart.
 */
POSES.count = {
  left: { paw: [-6, -128], elbow: [-50, -106], front: true, hand: 'indicate', thumb: -1 },
  right: { paw: [94, -152], elbow: [72, -108], hand: 'two', thumb: 1 },
  head: { at: [-6, -229], tilt: 0, view: 'quarter' }, face: 'counting', seam: [[-36, -128], [-63, -109.3]],
};

/**
 * Page 4 of egg-in-the-attic. Running after something to the right, both arms in the air: body 3/4, leaning forward, a
 * little off the ground, head 3/4. His right leg, near, reaches ahead with a bent knee; his left, far, is kicked back, the
 * sole behind him.
 * Both hands `open`, elbows out and down, forearms up, the palms to us, so the thumbs are on the inside, towards his head.
 * `limbs`: see `runningLeg`; `crotch` is where the legs part and `fold` the upper end of the line over the near thigh.
 */
const WAVE = { bend: -1, lift: [2, -6], hand: 'open', thumb: 1, palm: true };
POSES.chase = {
  view: 'quarter', lean: 15, drop: -9,
  near: { ...WAVE, paw: [-96.7, -210] }, far: { ...WAVE, paw: [98.4, -201] },
  limbs: { near: { hip: [22, -62], thigh: 66, shin: 9, sole: -17 }, far: { hip: [-15, -61], thigh: -22, shin: -64, sole: 74 }, crotch: [3, -45], fold: [-11, -73] },
  ground: [[-46, 1, 18], [52, 3, 25]],
  head: { at: [6, -227], tilt: 4, view: 'quarter' }, face: 'alarmed',
};

/**
 * Page 5 of egg-in-the-attic. Hanging back from something large and round that he pulls towards him: body and head 3/4, the
 * trunk tipped back over the hips, both feet on the floor, a little ahead of him, heels braced. Arms, legs and trousers have the
 * measures of the other poses.
 * His right hand, near, reaches round the front of it: `open`, the back to us, so the thumb is up; elbow down. His left arm, far,
 * goes round behind it: `tim()` returns it apart, as `arm`, to be drawn first; its paw is not seen.
 * `HEAVE`: from a place on the page to that point in the trunk before it tips.
 */
const HEAVE = { tip: -30, drop: -5 };
const heave = ([x, y]) => {
  const [[px, py]] = place(0, 0, -HEAVE.tip)([[x, y - HEAVE.drop - TIM.hip[1]]]);
  return [px, py + TIM.hip[1]];
};
POSES.pull = {
  view: 'quarter', ...HEAVE, around: true,
  near: { paw: heave([10, -110]), bend: 1, hand: 'open', thumb: -1 },
  far: { paw: heave([56, -154]), bend: 1 },
  legs: { near: { foot: heave([-7, 0]), pitch: 20 }, far: { foot: heave([22, -3]), pitch: 18 } },
  ground: [[-1, 1, 25], [30, -1, 24]],
  head: { at: heave([-78, -208]), tilt: -18, view: 'quarter' }, face: 'straining',
};

// --- clothes ---------------------------------------------------------------------------------------------------------

/** A row of stitches between two points. */
function stitches(d, [ax, ay], [bx, by], n = 4) {
  for (let i = 0; i < n; i++) {
    const [s, e] = [(i + 0.15) / n, (i + 0.65) / n];
    d.line([[ax + (bx - ax) * s, ay + (by - ay) * s], [ax + (bx - ax) * e, ay + (by - ay) * e]], 1.8, 0.75);
  }
}

function button(d, x, y, r = 5.5) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line: 2.6 });
  d.blot(d.oval(x, y, 1.5, 1.5, 5));
}

/** Both trouser legs in one form, straight and neat, below the waist at the right and up to the waist at the left. */
const TROUSERS = [[45, -91], [49, -69], [46, -45], [45, -27], [40, -23], [26, -22], [10, -23], [7, -28], [5, -44], [0, -51], [-5, -44], [-7, -28], [-10, -23], [-26, -22], [-40, -23], [-45, -27], [-46, -45], [-49, -69], [-45, -91]];
/** The bib, from the left side of the waist to the right. */
const BIB = [[-35, -97], [-32, -116], [-29, -141], [-21, -143], [0, -142], [21, -143], [29, -141], [32, -116], [35, -97]];

/** The pencil, then the pocket around its end. */
function pocket(d, b, ink) {
  const W = (pts) => b.wrap(pts, 2);
  d.patch(W([[-18, -100], [-18, -133], [-6, -133], [-6, -100]]), PENCIL, { sharp: true, line: 2.6 });
  d.patch(W([[-18, -133], [-12, -147], [-6, -133]]), CREAM, { sharp: true, line: 2.6 });
  d.patch(W([[-14.8, -140.5], [-12, -147], [-9.2, -140.5]]), ink, { sharp: true });
  d.line(W([[-12, -131], [-12, -119]]), 1.6, 0.6);
  const p = W([[-23, -119], [-4, -117], [19, -119], [18, -102], [10, -95], [-13, -95], [-22, -102]]);
  d.wash(p, CLOTH, { miss: 1, shade: 5, bloom: false, opacity: 1 }).outline(p, 3);
}

// Running, his legs are those of `walk` and of the standing trousers: as wide, as short, with as little fur below the hem.
// Along the leg from the hip: the knee, the hem, the ankle; and half its width at the hip, the knee and the hem.
const LEG = { knee: 18, hem: 37, ankle: 39, wide: [23, 22, 20], fur: [14.5, 13.5] };

/**
 * One leg on the page. `thigh` and `shin` are where its halves point, in degrees from straight down, ahead positive; the
 * shin is never further ahead than the thigh. `sole` turns the foot, toes down positive.
 */
function runningLeg(b, { hip, thigh, shin, sole: turn = 0 }) {
  const down = (deg) => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const front = ([x, y]) => [y, -x];
  const [u, v, m] = [down(thigh), down(shin), front(down((thigh + shin) / 2))];
  const from = b.bend(hip);
  const knee = add(from, u, LEG.knee);
  /** A point below the knee, `out` of the middle of the leg to the front. */
  const low = (s, out = 0) => add(add(knee, v, s - LEG.knee), front(v), out);
  const [, r, end] = LEG.wide;
  const bend = Math.cos((((thigh - shin) / 2) * Math.PI) / 180);
  const shape = footShape(82);
  const F = (pts) => place(...low(LEG.ankle), turn)(pts.map(([x, y]) => [x * TIM.foot, (y + 1.3) * TIM.foot]));
  return {
    low,
    thigh: (k) => add(add(from, u, LEG.knee * 0.4), front(u), k * LEG.wide[0]),
    // Round over the knee, a shallow bend behind it, and straight on to the hem.
    front: [add(knee, m, r / bend), low(LEG.hem - 7, end + 0.8), low(LEG.hem, end)],
    back: [add(knee, m, -r * bend), low(LEG.hem, -end)],
    hem: low(LEG.hem + 2.5),
    fur: [-1, 1].map((k) => [low(LEG.hem - 3, k * LEG.fur[0]), low(LEG.ankle - 1, k * LEG.fur[1])]),
    foot: F(shape.edge.slice(1, -1)),
    toes: shape.toes.map(F),
  };
}

/** Trousers that run, in one form with the bib, and the feet that come out of them. The near leg lies over the far one. */
function running(b, { near: one, far: two, crotch: split, fold: top }, bib) {
  const g = b.page;
  const w = 4.6;
  const [near, far] = [one, two].map((spec) => runningLeg(b, spec));
  for (const leg of [far, near]) {
    const [back, front] = leg.fur;
    const area = [...back, ...leg.foot, ...[...front].reverse()];
    g.wash(area, FUR, { shade: 7, miss: 1 });
    if (leg === far) g.patch(area, FUR.dark, { opacity: 0.2 });
    g.line([...back, ...leg.foot.slice(0, 4)], w).line([...leg.foot.slice(2), ...[...front].reverse()], w);
    for (const toe of leg.toes) g.line(toe, 2.8);
  }
  // `k` is the side of the page to which the near leg goes: 1 ahead, -1 back.
  const k = one.thigh > two.thigh ? 1 : -1;
  const [ahead, behind] = k > 0 ? [near, far] : [far, near];
  const at = (side, y, ease) => b.bend(b.rim(side, y, ease));
  const belly = [at(1, -92, 1.4), at(1, -84, 1.4), ...ahead.front];
  const seat = [at(-1, -92, 1.4), at(-1, -79, 4), ...behind.back];
  const crotch = b.bend(split);
  const [inAhead, inBehind] = [[crotch, ...ahead.back.slice(1)], [crotch, ...behind.front]];
  g.wash([...bib.map(b.bend), ...belly, ahead.hem, ...[...inAhead].reverse(), ...inBehind.slice(1), behind.hem, ...[...seat].reverse()], CLOTH, { shade: 12, miss: 0.6 });
  // The near thigh ends in a fold under the hip; what is behind it is the far leg.
  const start = b.bend(top);
  const [inNear, inFar, outFar] = k > 0 ? [inAhead, inBehind, seat] : [inBehind, inAhead, belly];
  const fold = [start, add(lerp(start, crotch, 0.55), [-k * 1.5, 0]), ...inNear];
  g.patch([...outFar.slice(1), far.hem, ...[...inFar].reverse(), fold[1], start], CLOTH.dark, { opacity: 0.36, sharp: true });
  g.line(seat, w).line(belly, w).line(inFar, w * 0.9).line(fold, w * 0.9);
  for (const leg of [far, near]) {
    g.line([leg.back.at(-1), leg.hem, leg.front.at(-1)], w * 0.9);
    stitches(g, leg.low(LEG.hem - 8, -LEG.wide[2] + 3), leg.low(LEG.hem - 8, LEG.wide[2] - 3));
  }
}

function clothes(b, day) {
  const { d } = b;
  if (b.limbs) {
    const bib = b.wrap(BIB, 1);
    const waist = b.rim(-1, -92, 1.4);
    running(b, b.limbs, bib);
    d.line([...bib.slice(2), b.rim(1, -92, 1.4)], 4.4);
    d.line([bib[3], bib[2], bib[1], bib[0], waist], 4);
    d.line(b.wrap([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2), 2.6);
    d.seed(4211);
    pocket(d, b, day.ink);
    return;
  }
  if (b.turned) {
    const bib = b.wrap(BIB, 1);
    const waist = b.rim(-1, -92, 1.4);
    const hem = ({ left, right, down }, short = 3) => {
      const up = (p) => [p[0] - down[0] * 8, p[1] - down[1] * 8];
      stitches(d, up([left[2][0] + 3, left[2][1]]), up([right[2][0] - short, right[2][1]]));
    };
    const { near } = b.trousers(CLOTH, { top: [[(waist[0] + bib[0][0]) / 2, -93], ...bib], legDone: (far) => hem(far, 13) });
    d.line([...bib.slice(2), b.rim(1, -92, 1.4), b.rim(1, -86, 2)], 4.4);
    d.line([bib[3], bib[2], bib[1], bib[0], [(waist[0] + bib[0][0]) / 2, -93], waist], 4);
    hem(near);
    d.line(b.wrap([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2), 2.6);
    d.seed(4211);
    pocket(d, b, day.ink);
    return;
  }
  if (b.seated) {
    b.trousers(CLOTH, {
      top: BIB,
      over() {
        d.line([[-46, -91], ...BIB, [46, -91]], 4.4).line([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2.6);
        pocket(d, b, day.ink);
      },
    });
    return;
  }
  b.legs({ bare: false });
  if (b.view === 'back') {
    straps(b);
    d.part([[-13, -119], [0, -120], [13, -119], [19, -103], [32, -95], ...TROUSERS, [-32, -95], [-19, -103]], CLOTH, {}, 4.6);
    d.line([[-43, -90], [-20, -86], [0, -85], [20, -86], [43, -90]], 2.6);
    d.line([[0, -85], [1, -69], [0, -53]], 2.4, 0.8);
    for (const s of [-1, 1]) {
      d.line([[s * 11, -77], [s * 24, -76], [s * 38, -78]], 2.8).line([[s * 13, -76], [s * 14, -64], [s * 25, -58], [s * 35, -65], [s * 36, -76]], 2.6);
      stitches(d, [s * 43, -31], [s * 10, -31]);
    }
    return;
  }
  d.part([...BIB, ...TROUSERS], CLOTH, {}, 4.6);
  d.line([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2.6);
  d.line([[0, -86], [1, -69], [0, -53]], 2.4, 0.8);
  for (const s of [-1, 1]) stitches(d, [s * 43, -31], [s * 10, -31]);
  d.seed(4211);
  pocket(d, b, day.ink);
}

function straps(b) {
  const { d } = b;
  if (b.view === 'back') {
    // crossed on his back
    for (const s of [1, -1]) b.strap(s, CLOTH, [-s * 6, -110]);
    return;
  }
  for (const s of b.view === 'side' ? [-1] : [1, -1]) {
    const [at] = b.wrap([[b.own * s * 23.5, -135]], 1);
    b.strap(s, CLOTH, at);
    button(d, ...at);
  }
}

/**
 * The near forearm with the paw held up as a screen beside his mouth, in one form, as `arm` of the rig draws a forearm: the
 * back of a right hand, three fingers together, the thumb short and apart on the side away from the mouth. SCREEN is in the
 * frame of the wrist, like HANDS in bear.mjs, from the thumb side of the wrist around to the other side.
 */
const SCREEN = [[-2.27, 0.9], [-1.22, 0.89], [-0.5, 0.96], [-0.05, 1.2], [0.36, 1.62], [0.82, 1.92], [1.2, 1.86], [1.24, 1.54], [1, 1.22], [0.88, 0.96], [1.25, 0.92], [1.92, 0.96], [2.32, 0.8], [2.4, 0.48], [2.24, 0.28], [2.56, 0.08], [2.6, -0.22], [2.32, -0.4], [2.36, -0.62], [2.18, -0.94], [1.7, -1.06], [1, -1.1], [0.3, -1.06], [-0.4, -0.97]];
function screen(b) {
  const { d } = b;
  const { paw, elbow, along: [ux, uy], lines: [outer, upper] } = b.sleeve(-1, { to: 0.5 });
  const r = TIM.r[3];
  const on = (pts) => pts.map(([x, y]) => [paw[0] + (ux * x + uy * y) * r, paw[1] + (uy * x - ux * y) * r]);
  const hand = on(SCREEN);
  // the round of the elbow; folded this far, the forearm lies over the upper arm
  const bow = outer.slice(outer.findIndex(([x, y]) => Math.abs(Math.hypot(x - elbow[0], y - elbow[1]) - TIM.r[1]) < 0.1));
  d.line([...upper.slice(0, -1), [2 * elbow[0] - bow[0][0], 2 * elbow[1] - bow[0][1]]], 4.6);
  d.wash([...bow, ...[...hand].reverse()], FUR, { shade: 6, miss: 0, edge: 0 });
  b.heal([hand[0], bow[0]], FUR);
  d.line([...outer, ...hand.slice(16).reverse()], 4.6).line(hand.slice(0, 10), 4.6).line(hand.slice(9, 17), 4.6);
  for (const fold of [[[2.24, 0.28], [1.75, 0.26], [1.3, 0.24]], [[2.32, -0.4], [1.8, -0.38], [1.36, -0.34]]]) d.line(on(fold), 2.8);
}

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own (see bear.mjs), to try something out
 * @param face    any expression of bear-head.mjs or `surprised`; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 */
export function tim(pose, { face, facing = 'right', day = DAY.afternoon, id = `tim-${pose}`, seed = 4201 } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Tim has no pose "${pose}".`);
  const figure = drawing(id, { day, seed });
  const b = bearBody(figure, FUR, TIM, { ...spec, facing });
  b.limbs = spec.limbs;
  // An arm around what he holds: a drawing of its own, to go behind it.
  const around = spec.around && drawing(`${id}-arm`, { day, seed: seed + 40 });
  if (around) bearBody(around, FUR, TIM, { ...spec, facing }).back();
  else if (b.turned) b.back();
  b.torso();
  clothes(b, day);
  // From the side the arm is closer to us than the strap.
  const over = b.view === 'side' || spec.around;
  if (b.turned && !over) b.near();
  if (b.view !== 'back') straps(b);
  if (over) b.near();
  figure.seed(seed + 20);
  const look = face ?? spec.face;
  bearHead(b, COLORS, { ...spec.head, face: OWN_FACES[look] ?? look, day });
  if (spec.near?.screen) screen(b);
  else b.frontArms();
  // Over the hairline that is left across the elbow of an arm in front.
  if (spec.seam) b.heal(spec.seam, FUR, { r: 0.35 });
  const ground = spec.ground?.map(([x, y, rx]) => [x * b.own, y, rx]) ?? b.ground();
  return { figure, shadow: contact(drawing(`${id}-shadow`, { day, seed: seed + 7 }), ground), ...(around && { arm: around }) };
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
    const { figure, shadow, arm } = tim(pose, { id: `pose-${pose}` });
    shadows.push(shadow.svg(at(x, floor, s)));
    if (arm) subjects.push(arm.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(name in OWN_FACES ? `expression-${name}-${view}` : `expression-${name}`, { day: DAY.afternoon, seed: 4300 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  bearHead(b, COLORS, { at: [0, 0], tilt, face: OWN_FACES[name] ?? name, day: DAY.afternoon });
  return d.svg(at(x, y, s));
}

/** A forearm with a paw shape, pointing up. */
function paw(hand, x, y, s, options = {}) {
  const d = drawing(`paw-${hand}`, { day: DAY.afternoon, seed: 4400 });
  bearBody(d, FUR, TIM, { left: HANG, right: { paw: [0, -34], elbow: [-4, 0], hand, front: true, ...options } }).arm(1, { alone: true });
  return d.svg(at(x, y, s));
}

/** A standing foot that points `yaw` degrees to the right. */
function foot(name, yaw, x, y, s) {
  const d = drawing(`foot-${name}`, { day: DAY.afternoon, seed: 4500 });
  bearBody(d, FUR, TIM, { left: HANG, right: { ...HANG, paw: [76, -66] }, legs: { right: { foot: [0, 0], hip: [-23, 0], yaw } } }).leg(1);
  return d.svg(at(x, y, s));
}

function main() {
  const [shadows, subjects] = poses([['front', 182], ['quarter', 485], ['side', 780], ['back', 1118], ['sit', 1490]], 560, 1.75);
  ['rest', 'point', 'open', 'cup', 'grip'].forEach((hand, i) => subjects.push(paw(hand, 180 + i * 145, 765, 1.65, { palm: hand === 'open' })));
  [['front', 0], ['quarter', 46], ['side', 90], ['back', 180]].forEach(([name, yaw], i) => subjects.push(foot(name, yaw, 980 + i * 120, 770, 1.65)));
  const d = drawing('foot-sole', { day: DAY.afternoon, seed: 4600 });
  sole(d, COLORS, 0, -20, 20);
  subjects.push(d.svg(at(1475, 770, 1.65)));
  sheet('tim.svg', [1680, 800], shadows, subjects);

  const [shadows2, subjects2] = poses([['think', 185], ['walk', 530], ['call', 880], ['tumble', 1330]], 530, 1.65);
  const faces = [['thinking', 'front', 3], ['startled', 'front', 0], ['glad', 'quarter', 0], ['calling', 'side', -4], ['whispering', 'quarter', 4]];
  faces.forEach(([name, view, tilt], i) => subjects2.push(face(name, view, 175 + i * 310, 690, 1.35, tilt)));
  sheet('tim-poses.svg', [1590, 800], shadows2, subjects2);

  const { figure, shadow } = tim('quarter', { face: 'surprised', id: 'pose-quarter' });
  const faces3 = ['front', 'quarter', 'side'].map((view, i) => face('surprised', view, 520 + i * 270, 280, 1.6));
  sheet('tim-surprised.svg', [1220, 560], [shadow.svg(at(190, 530, 1.65))], [figure.svg(at(190, 530, 1.65)), ...faces3]);

  const [shadows4, subjects4] = poses([['count', 210]], 640, 2);
  subjects4.push(paw('two', 500, 190, 2), paw('indicate', 610, 180, 2, { paw: [27, -21], elbow: [0, 0] }), face('counting', 'quarter', 560, 480, 1.7, 4));
  sheet('tim-count.svg', [760, 690], shadows4, subjects4);

  const [shadows5, subjects5] = poses([['chase', 232]], 640, 2);
  subjects5.push(face('alarmed', 'quarter', 670, 200, 1.7, 4), face('alarmed', 'front', 670, 480, 1.7));
  sheet('tim-chase.svg', [830, 690], shadows5, subjects5);

  const [shadows6, subjects6] = poses([['pull', 340]], 640, 2);
  subjects6.push(face('straining', 'quarter', 720, 200, 1.7, -4), face('straining', 'front', 720, 480, 1.7));
  sheet('tim-pull.svg', [880, 690], shadows6, subjects6);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
