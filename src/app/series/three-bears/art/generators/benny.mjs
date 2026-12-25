// Benny, the middle bear: his clothes on the shared rig, his poses, and his sheets. Built like tim.mjs.
//
//   const { figure, shadow } = benny('push', { face: 'grinning', facing: 'left', day: DAY.morning });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="benny-push">, origin on the floor between his feet
//
// Run directly it writes characters/benny.svg (turnaround and sitting), characters/benny-poses.svg (poses and faces),
// characters/benny-lean.svg (the pose `lean`), characters/benny-rock.svg (the pose `rock`) and
// characters/benny-pushing.svg (`lean` with his face `pushing`).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { bearBody, contact, footShape, mapped, sole } from './bear.mjs';
import { bearHead } from './bear-head.mjs';
import { drawing, place } from './ink.mjs';
import { DAY } from './palette.mjs';

const FUR = { base: '#b8662e', dark: '#62301a' };
const MUZZLE = { base: '#f3d29e', dark: '#62301a' };
const CLOTH = { base: '#7c9e3a', dark: '#2f461a' };
/** The inside of the cloth, in the turn-ups and the flopped corner of the bib. */
const INSIDE = { base: '#c8da8c', dark: '#2f461a' };
const OCHRE = '#e3b04b';
const CREAM = '#fbeccb';
const COLORS = { fur: FUR, muzzle: MUZZLE };

const BENNY = {
  neck: [22, -157], top: [48, -149], joint: [56, -130], side: [[50, -102], [48, -88], [46, -80]], base: -72,
  arm: [44, 47], r: [19, 16.5, 15.5, 17.5],
  profile: [[-157, 22, 16, 20], [-149, 46, 27, 30], [-134, 52, 36, 36], [-104, 53, 45, 37], [-90, 52, 47, 36], [-66, 54, 46, 40], [-46, 50, 38, 36]],
  hip: [33, -62], leg: [18, 13, 14], cloth: [25, 24, 22.5], foot: 22, stance: 42, pad: MUZZLE.base,
};

// --- faces -----------------------------------------------------------------------------------------------------------

/** Expressions only Benny has, written like those of bear-head.mjs. */
const OWN_FACES = {
  /** Getting the blame: brows down hard, eyes aside to who said it, the mouth open with its corners down. */
  indignant(f) {
    f.eyes({ y: -14, r: 14.5, pupil: 6, look: [5, -1] });
    f.brow(-1, [[-39, -41], [-25, -37], [-9, -26]], 5).brow(1, [[9, -27], [24, -39], [38, -45]], 5);
    f.cheeks();
    f.nose();
    f.open([[-19, 45], [-12, 35], [0, 31], [12, 34], [20, 43], [10, 45], [0, 44], [-9, 46]], undefined, { teeth: [[-9, 34.5], [0, 32.5], [9, 34], [9, 37.5], [0, 37], [-9, 38.5]] });
    f.line([[-8, 52], [0, 50], [9, 52]], 2.4);
  },

  /** `grinning` with his eyes on what he pushes. In 3/4 the far brow stays above its own eye, clear of the ear. */
  pushing(f) {
    const quarter = f.view === 'quarter';
    f.eyes({ y: -14, r: 14, pupil: 7.4, look: [6, 1] });
    f.brow(-1, [[-37, -37], [-24, -37], [-11, -31]], 4.6).brow(1, quarter ? [[5, -31], [14, -36.5], [23, -37]] : [[11, -32], [23, -39], [37, -39]], quarter ? 3.8 : 4.6);
    f.cheeks();
    f.nose();
    f.open([[-27, 29], [-9, 33], [9, 33], [27, 28], [19, 44], [0, 50], [-19, 44]], undefined, { teeth: [[-22, 31], [-8, 33.5], [8, 33.5], [22, 30], [17, 38], [0, 40], [-17, 38]] });
    f.line([[0, 34], [0, 39]], 2);
  },
};
export const BENNY_FACES = ['grinning', 'laughing', 'startled', ...Object.keys(OWN_FACES)];

// --- poses -----------------------------------------------------------------------------------------------------------

const HANG = { paw: [-88, -57], bend: 1 };
/** In a trunk that leans, is tipped over its hips and moves up or down: where a point on the page is in the standing figure. */
const inTrunk = ({ lean = 0, tip = 0, drop = 0 }) => ([x, y]) => {
  const [[px, py]] = place(0, 0, -tip)([[x, y - drop + 62]]);
  return [px - lean * Math.max(0, (7 - py) / 118), py - 62];
};
const PUSH = inTrunk({ lean: 52, drop: 4 });
const CHEER = inTrunk({ tip: 10, drop: -14 });

const HEAD = { at: [2, -210], tilt: 0, scale: 1.02 };

/**
 * See tim.mjs. A pose with `limbs` has legs of its own, drawn below under "legs in action"; `ground` are the places
 * where he touches the floor. Hands are named as in ../../../../../.claude/skills/illustrate/references/anatomy-and-facing.md.
 */
export const POSES = {
  front: { left: HANG, right: { ...HANG, paw: [88, -57] }, head: { ...HEAD, tilt: 2 }, face: 'grinning' },
  quarter: { view: 'quarter', near: { paw: [-70, -57], bend: 1 }, far: { paw: [74, -60], bend: 1 }, legs: { near: { knee: 0 }, far: { knee: 2 } }, head: { ...HEAD, at: [6, -210] }, face: 'grinning' },
  side: { view: 'side', near: { paw: [2, -48], bend: 1 }, far: null, head: { ...HEAD, at: [6, -210] }, face: 'grinning' },
  back: { view: 'back', left: HANG, right: { ...HANG, paw: [88, -57] }, head: { ...HEAD, at: [0, -210] } },

  // Sitting on the floor, legs wide; his paws rest on the floor beside him and his lap is free.
  sit: {
    seated: true, drop: 42, left: { paw: [-112, -60], bend: 1 }, right: { paw: [112, -60], bend: 1 },
    limbs: { left: { hip: [-26, -30], foot: [-88, -13], turn: -14 }, right: { hip: [26, -30], foot: [89, -14], turn: 12, patch: true } },
    ground: [[0, 0, 60], [-88, 10, 25], [89, 9, 25]],
    head: { ...HEAD, tilt: 3 }, face: 'laughing',
  },

  // Front view, paws on his hips, elbows out: ready to go. Backs of both paws to us, closed.
  hips: {
    left: { paw: [-61, -80], elbow: [-105, -107], front: true }, right: { paw: [61, -80], elbow: [105, -107], front: true },
    head: { ...HEAD, tilt: -3 }, face: 'grinning',
  },

  // Pushing something heavy to the right, body from the side, leaning in: both arms stretched ahead with closed paws
  // against it, the far one a little higher. His right leg, near, pushes off behind him; the left is bent in front.
  push: {
    view: 'side', lean: 52, drop: 4,
    near: { paw: PUSH([114, -115]), bend: 1 },
    far: { paw: PUSH([129, -141]), bend: 1 },
    limbs: { near: { hip: [-4, -58], ankle: [-54, -43], pitch: 42, yaw: 80 }, far: { hip: [13, -56], ankle: [53, -30], yaw: 80 } },
    ground: [[-50, 0, 16], [63, 0, 32]],
    head: { at: PUSH([32, -186]), tilt: 11, scale: 1.02, view: 'quarter' }, face: 'grinning',
  },

  // Running to the right and cheering, 3/4: both arms up, open paws with the palms to us, thumbs towards his head.
  // His left leg, far, is ahead; the right comes off the floor behind him.
  cheer: {
    view: 'quarter', tip: 10, drop: -14,
    near: { paw: CHEER([-78, -236]), bend: -1, lift: [2, -7], hand: 'open', thumb: 1, palm: true },
    far: { paw: CHEER([122, -206]), bend: -1, lift: [2, -7], hand: 'open', thumb: 1, palm: true },
    limbs: { near: { hip: [-17, -73], ankle: [-57, -42], pitch: 42, yaw: 66 }, far: { hip: [25, -70], ankle: [58, -43], pitch: -8, yaw: 60 } },
    ground: [[-52, 0, 16], [64, 1, 20]],
    head: { ...HEAD, at: CHEER([34, -224]), tilt: 6 }, face: 'laughing',
  },

  // Tumbled back onto his bottom: arms flung out with the palms to us, thumbs up; feet in the air.
  tumble: {
    seated: true, tip: 7, squash: 0.92, drop: 44,
    left: { paw: [-106, -206], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    right: { paw: [112, -198], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    limbs: { seam: true, left: { hip: [-27, -27], foot: [-108, -66], turn: -40 }, right: { hip: [27, -27], foot: [113, -47], turn: 46 } },
    ground: [[0, 0, 52]],
    head: { ...HEAD, at: [2, -206], tilt: 11 }, face: 'startled',
  },
};

/**
 * Leaning on something large and round to the right: `push` with other arms, and nothing else. The near arm hangs from a
 * shoulder that shows behind his jaw, over the elbow to a paw flat on what he leans on; the far paw lies higher.
 * `arms` are drawn as they are on the page, without the lean of the trunk, which would slant the paws; `shoulder` is
 * the near one. Both paws have their backs to us: the thumb of the near one is up, that of the far one down.
 */
POSES.lean = {
  ...POSES.push,
  arms: {
    shoulder: { joint: [16, -118], top: [14, -137] },
    near: { elbow: [51, -101], paw: [92, -117], hand: 'relax', thumb: -1 },
    far: { elbow: [60, -138], paw: [106, -157], hand: 'relax', thumb: -1 },
  },
};

/**
 * Page 2 of egg-in-the-attic: `hips` on top of something large and round, such as the egg. Only his feet differ: they
 * stand closer together, so that both soles are on it.
 */
POSES.rock = { ...POSES.hips, legs: { left: { foot: [-32, 0], hip: [3, 0] }, right: { foot: [32, 0], hip: [-3, 0] } } };

// --- clothes ---------------------------------------------------------------------------------------------------------

/** How far the trouser legs come, both alike: a turn-up around the middle of the shin. */
const HEM = 0.5;

/** The bib in front view, from his own right (page left), where its corner has flopped down, to his left. */
const BIB = [[-45, -95], [-36, -101], [-31, -114], [-14, -117], [3, -124], [21, -130], [31, -128], [34, -112], [38, -98], [46, -95]];
const FLAP = [[-32, -115], [-14, -117.5], [3, -124], [-7, -105], [-21, -95]];
/** The part of the trousers that comes up his back. */
const BACK = [[-40, -95], [-22, -101], [-15, -114], [0, -115], [15, -114], [22, -101], [40, -95]];

const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** The page side (-1 or 1, facing right) of his own right half, where the strap is loose. */
const ownRight = (b) => (b.view === 'back' ? b.own : -b.own);

/** A turn-up around the end of a trouser leg. */
function rollUp(g, leg, { h = 13, out = 3, shift = 0 } = {}) {
  const [l, r] = [leg.left[2], leg.right[2]];
  const wide = Math.hypot(r[0] - l[0], r[1] - l[1]);
  const n = [(r[0] - l[0]) / wide, (r[1] - l[1]) / wide];
  const at = (p, a, down) => [p[0] + n[0] * a + leg.down[0] * (down + shift), p[1] + n[1] * a + leg.down[1] * (down + shift)];
  const mid = lerp(l, r, 0.5);
  g.part([at(l, -out, -h * 0.5), at(mid, 0, -h * 0.5 + 3), at(r, out, -h * 0.5), at(r, out + 2.5, 0), at(r, out, h * 0.5), at(mid, 0, h * 0.5 + 3.5), at(l, -out, h * 0.5), at(l, -out - 2.5, 0)], INSIDE, { shade: 6, miss: 1, bloom: false }, 4);
}

/** The ochre patch on his own left knee, with a few big stitches. `squeeze` makes it narrower, seen aslant. */
function kneePatch(g, x, y, turn, { squeeze = 1, size = 1 } = {}) {
  const P = (pts) => place(x, y, turn, size)(pts.map(([px, py]) => [px * squeeze, py]));
  g.seed(5313);
  g.patch(P([[-13, -11], [13, -12], [14, 11], [-12, 13]]), OCHRE, { sharp: true, line: 2.8 });
  for (const pts of [[[-8, -16], [-6, -8]], [[6, -16], [7, -8]], [[9, -2], [18, -1]], [[-17, 4], [-8, 3]], [[-2, 9], [-3, 17]]]) g.line(P(pts), 2);
}

/** Trousers with the bib or the back in one form, the turn-ups and the patch. */
function clothes(b, probe) {
  const { d } = b;
  const right = ownRight(b);
  const back = b.view === 'back';
  // From the side the half beyond the middle is out of sight.
  const seen = b.view !== 'side' ? BIB : BIB.filter(([x, y]) => x * right > -4 || y > -113);
  const bib = back ? BACK : b.wrap(seen, 1);
  if (b.own < 0 && !back) bib.reverse();
  const options = { top: bib, to: HEM, bare: true };

  const front = () => {
    const [wl, wr] = [b.rim(-1, -92, 1.4), b.rim(1, -92, 1.4)];
    // Two strokes that overlap a little along the top; from the side they meet at the front corner.
    const corner = b.own < 0 ? 5 : 4;
    const [from, until] = b.view === 'side' ? [corner, corner + 1] : [4, 6];
    d.line([...bib.slice(from), wr], 4.2).line([...bib.slice(0, until).reverse(), wl], 4.2);
    if (back) {
      d.line([[-49, -91], [-22, -86], [0, -85], [22, -86], [49, -91]], 2.6).line([[0, -85], [1, -74], [0, -64]], 2.4, 0.8);
      // one back pocket, on his own right
      const pocket = [[11, -80], [25, -79], [39, -81], [38, -68], [26, -61], [13, -67]].map(([x, y]) => [x * right, y]);
      d.line(pocket.slice(0, 3), 2.8).line([pocket[0], pocket[5], pocket[4], pocket[3], pocket[2]], 2.6);
      return;
    }
    d.line(b.wrap([[-50, -91], [-22, -86], [0, -85], [24, -87], [50, -91]], 2), 2.6);
    if (!b.turned && !b.limbs) d.line(b.wrap([[1, -85], [0, -76], [1, -67]], 2), 2.4, 0.8);
    if (b.view === 'side' && right > 0) return;
    const flap = b.wrap(b.view === 'side' ? FLAP.map(([x, y]) => (x > 0 ? [-3, -119] : [x, y])) : FLAP, 2);
    d.wash(flap, INSIDE, { miss: 1, shade: 5, bloom: false, opacity: 0.95 }).outline(flap, 3.2);
  };

  if (b.limbs) {
    if (b.seated) seat(b, bib);
    else stride(b, bib);
    front();
    return;
  }
  if (b.view === 'side') {
    // The far leg with its turn-up goes behind the near shin, which `trousers` draws first.
    const { far } = probe(options);
    const { leg } = b;
    b.leg = (side, o) => {
      if (side < 0) {
        const half = { ...far, left: far.left.map((p, i) => lerp(p, far.right[i], 0.45)) };
        d.wash([...half.left, far.hem, ...[...far.right].reverse()], CLOTH, { shade: 6, miss: 0, bloom: false });
        rollUp(d, half, { shift: 1 });
      }
      return leg(side, o);
    };
  }
  const legs = b.trousers(CLOTH, { ...options, over: front });
  const leg = { '-1': legs.near, 1: legs.far };
  front();
  if (b.view === 'side') d.seed(5277);
  for (const side of b.view === 'side' ? [-1] : [1, -1]) rollUp(d, leg[side]);

  if (!back && !(b.view === 'side' && right < 0)) patchOn(b, d, leg[-right]);
}

function patchOn(b, g, own) {
  const [l, r] = [own.left[1], own.right[1]];
  const turn = (Math.atan2(-own.down[0], own.down[1]) * 180) / Math.PI;
  const [x, y] = lerp(l, r, b.view === 'side' ? 0.8 : b.limbs ? 0.7 : b.turned ? 0.6 : 0.5);
  const up = !b.limbs ? 4 : b.view === 'side' ? 6 : 0;
  kneePatch(g, x - own.down[0] * up, y - own.down[1] * up, turn - 6, { squeeze: b.view === 'side' ? 0.55 : b.turned ? 0.85 : 1, size: b.limbs ? 0.76 : 0.88 });
}

// --- legs in action ----------------------------------------------------------------------------------------------------

const [THIGH, SHIN] = [31, 29];
/** Half the width of a trouser leg at the hip, the knee and the hem, and of the shin. */
const TUBE = [24, 20.5, 19.5];
const CALF = 12.5;

const add = (p, q, t = 1) => [p[0] + q[0] * t, p[1] + q[1] * t];
const unit = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
/** Square to a leg: the front of one that points down and walks to the right. */
const across = (u) => [u[1], -u[0]];

/** The knee, bent forward, of a leg with this hip and ankle: thigh and shin are always as long. */
function kneeOf(hip, ankle) {
  const u = unit(hip, ankle);
  const far = Math.hypot(ankle[0] - hip[0], ankle[1] - hip[1]);
  if (far > THIGH + SHIN + 1) throw new Error(`A leg of ${THIGH + SHIN} cannot reach an ankle at ${Math.round(far)}.`);
  const along = (THIGH ** 2 - SHIN ** 2 + far ** 2) / (2 * far);
  return add(add(hip, u, along), across(u), Math.sqrt(Math.max(0, THIGH ** 2 - along ** 2)));
}

/** One leg on the page: joints, the trouser leg around them (`back` and `front` edge) and the foot in line with it. */
function limbOf({ hip, ankle, pitch = 0, yaw = 80 }) {
  const knee = kneeOf(hip, ankle);
  const end = lerp(knee, ankle, 0.42);
  const [u, v] = [unit(hip, knee), unit(knee, ankle)];
  const m = unit([0, 0], add(u, v));
  const edge = (k) => [add(hip, across(u), k * TUBE[0]), add(knee, across(m), k * TUBE[1]), add(end, across(v), k * TUBE[2])];
  // Behind a knee that is well bent the hem meets the thigh: no room for a corner.
  const back = edge(-1);
  if (u[0] * v[0] + u[1] * v[1] < 0.8) {
    back[0] = add(hip, across(u), -13);
    back[1] = lerp(back[0], back[2], 0.6);
  }
  const calf = (k) => [add(lerp(knee, ankle, 0.35), across(v), k * CALF), add(lerp(knee, ankle, 0.72), across(v), k * CALF)];
  const shape = footShape(yaw);
  const F = (pts) => place(...ankle, pitch)(pts.map(([x, y]) => [x * BENNY.foot, (y + 1.3) * BENNY.foot]));
  return { hip, knee, end, left: back, right: edge(1), down: v, calf, foot: F(shape.edge.slice(1, -1)), toes: shape.toes.map(F) };
}

/** The shin and the foot in one outline. */
function shinAndFoot(g, leg, far) {
  const [back, front] = [leg.calf(-1), leg.calf(1)];
  const area = [...back, ...leg.foot, ...[...front].reverse()];
  g.wash(area, FUR, { shade: 7, miss: 1 });
  if (far) g.patch(area, FUR.dark, { opacity: 0.12 });
  g.line([...back, ...leg.foot.slice(0, 4)], 4.6).line([...leg.foot.slice(2), ...[...front].reverse()], 4.6);
  for (const toe of leg.toes) g.line(toe, 2.8);
}

/** Two legs that walk, run or push, each in its own trouser leg, and the seat with the bib between them. */
function stride(b, bib) {
  const g = b.page;
  const [near, far] = [limbOf(b.limbs.near), limbOf(b.limbs.far)];
  const w = 4.6;
  const cloth = (leg) => [...leg.left, add(leg.end, leg.down, 3), ...[...leg.right].reverse()];
  shinAndFoot(g, far, true);
  g.wash(cloth(far), CLOTH, { shade: 7, miss: 0, bloom: false }).patch(cloth(far), CLOTH.dark, { opacity: 0.12 });
  g.line(far.left, w).line(far.right, w);
  rollUp(g, far);
  // From the side only the edge of the far knee shows: no patch there.
  if (ownRight(b) < 0 && b.view !== 'side') patchOn(b, g, far);
  shinAndFoot(g, near, false);
  const at = (side, y, ease) => b.bend(b.rim(side, y, ease));
  const behind = [at(-1, -92, 1.4), at(-1, -76, 4)];
  const belly = [at(1, -92, 1.4), at(1, -84, 3)];
  const crotch = lerp(near.right[0], far.left[0], 0.5);
  // The seat, the bib and the near leg are one form.
  g.wash([...bib.map(b.bend), ...belly, ...(b.view === 'side' ? [at(1, -76, 2)] : []), lerp(far.right[0], far.right[1], 0.35), lerp(far.hip, far.left[0], 0.6), crotch, ...near.right.slice(1), add(near.end, near.down, 3), near.left[2], ...[...behind].reverse()], CLOTH, { shade: 12, miss: 0 });
  g.line(belly, w);
  g.line([...behind, near.left[2]], w);
  g.line([add(crotch, [2, -12]), crotch, ...near.right.slice(1)], w);
  if (ownRight(b) > 0) patchOn(b, g, near);
  rollUp(g, near);
}

/** The seat of a bear on his bottom, in one form with the bib. */
function seat(b, bib) {
  const g = b.page;
  const down = (k) => [b.bend(b.rim(k, -92, 1.4)), [k * 60, -24], [k * 52, -4], [k * 30, 2]];
  g.wash([...bib.map(b.bend), ...down(1), [0, 1], ...down(-1).reverse()], CLOTH, { shade: 12, miss: 1 });
  g.line([...down(1), [0, 1], ...down(-1).reverse()], 4.6);
  if (b.limbs.seam) g.line([[1, -36], [0, -20], [1, -5]], 2.8);
}

/**
 * A leg that comes towards us: the trouser leg, the opening of its turn-up, the shin that comes out of it, and the
 * sole. Closest to us, so it is drawn over the bib, the strap and the head.
 */
function legToUs(b, side) {
  const g = b.page;
  const { hip, foot, turn } = side < 0 ? b.limbs.left : b.limbs.right;
  // the patch stays on his own left, also when he faces left
  const { patch } = side * b.own < 0 ? b.limbs.left : b.limbs.right;
  const u = unit(hip, foot);
  const n = across(u);
  const on = (t, k = 0) => add(add(hip, u, t), n, k);
  const long = Math.hypot(foot[0] - hip[0], foot[1] - hip[1]);
  const [end, r] = [long * 0.52, 20.5];
  // the upper edge first: the lower one goes over into the seat
  const up = n[1] < 0 ? 1 : -1;
  const edge = (k) => [on(0, k * 22), on(end * 0.5, k * 22), on(end - 4, k * r)];
  // Even cloth, so that no edge shows where the leg grows out of the seat; the shadow is along the lower side.
  const root = [on(end * 0.3, -21), on(-3, -14), on(-7), on(-3, 14), on(end * 0.3, 21)];
  g.wash([...root, ...edge(1).slice(1), on(end), ...edge(-1).slice(1).reverse()], CLOTH, { shade: 0, miss: 0, edge: 0, bloom: false });
  g.patch([...root.map(([x, y]) => [x, y - 0.8]), ...[...root].reverse().map(([x, y]) => [x, y + 0.8])], CLOTH.base, { opacity: 0.5 });
  g.patch([on(8, -up * 21), on(end * 0.6, -up * 12), on(end - 3, -up * 9), on(end - 3, -up * r), on(end * 0.5, -up * 22)], CLOTH.dark, { opacity: 0.2 });
  g.line([on(5, up * 21), ...edge(up).slice(1)], 4.6).line([on(15, -up * 23), ...edge(-up).slice(1)], 4.6);
  g.part([on(end - 8, -r - 1), on(end - 3, -r * 0.5), on(end - 1), on(end - 3, r * 0.5), on(end - 8, r + 1), on(end + 1, r + 3.5), on(end + 7, r * 0.7), on(end + 10), on(end + 7, -r * 0.7), on(end + 1, -r - 3.5)], INSIDE, { shade: 6, miss: 1, bloom: false }, 4);
  g.patch([on(end + 1, -r + 1), on(end + 5, -r * 0.6), on(end + 7), on(end + 5, r * 0.6), on(end + 1, r - 1), on(end - 1)], CLOTH.dark, { opacity: 0.7 });
  const shin = (k) => [on(end + 1, k * CALF), on((end + long) / 2, k * (CALF + 0.5)), on(long - 8, k * (CALF + 3))];
  g.wash([...shin(-1), ...shin(1).reverse()], FUR, { shade: 6, miss: 0 });
  g.line(shin(-1), 4.6).line(shin(1), 4.6);
  sole(g, COLORS, ...foot, BENNY.foot * 1.08, turn);
  if (patch) kneePatch(g, ...on(end * 0.5, up * 8), (Math.atan2(u[1], u[0]) * 180) / Math.PI, { size: 0.62 });
}

function button(d, x, y, r = 5.5) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line: 2.6 });
  d.blot(d.oval(x, y, 1.5, 1.5, 5));
}

/** The strap on his own left is buttoned; the other comes over his shoulder from behind and hangs loose. */
function straps(b) {
  const { d } = b;
  if (b.view === 'back') {
    for (const s of [1, -1]) b.strap(s, CLOTH, [-s * 7, -107]);
    return;
  }
  const right = ownRight(b);
  if (b.view !== 'side' || right > 0) {
    const [at] = b.wrap([[25, -123]], 1);
    b.strap(-right, CLOTH, at);
    button(d, ...at);
  }
  if (b.view === 'side' && right > 0) return;
  // Sitting, the end lies on his tummy, clear of the leg.
  const [one, two, end] = b.wrap(b.seated ? [[-36, -134], [-31, -123], [-20, -111]] : [[-39, -130], [-38, -113], [-33, -96]], 2);
  b.strap(right, CLOTH, end, { via: [one, two] });
  d.patch(place(...end, 14 * right)([[-7, -5], [7, -5], [7, 7], [-7, 7]]), OCHRE, { sharp: true, line: 2.4 });
  d.line([[end[0] - 3, end[1] + 1], [end[0] + 3, end[1] + 1.5]], 2.2);
}

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own (see bear.mjs), to try something out
 * @param face    any expression of bear-head.mjs or `indignant`; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 */
export function benny(pose, { face, facing = 'right', day = DAY.afternoon, id = `benny-${pose}`, seed = 5201 } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Benny has no pose "${pose}".`);
  const figure = drawing(id, { day, seed });
  const make = (d) => bearBody(d, FUR, BENNY, { ...spec, facing });
  const b = make(figure);
  b.limbs = spec.limbs;
  // Arms of their own on the trunk of another pose. The hand's variation goes on as after the arms they replace.
  const { shoulder: aside, ...reach } = spec.arms ?? {};
  const arms = spec.arms ? bearBody(figure, FUR, { ...BENNY, aside }, { view: spec.view, facing, ...reach }) : b;
  if (b.turned) {
    const twin = drawing('probe', { day, seed });
    if (spec.arms) make(twin).back();
    arms.back();
    if (spec.arms) figure.seed(twin.state());
  }
  b.torso();
  if (b.view === 'back') straps(b);
  // `probe` tells where the trouser legs will be, without drawing them.
  clothes(b, (options) => make(drawing('probe', { day })).trousers(CLOTH, options));
  // From the side the arm is closer to us than the straps.
  const over = b.view === 'side';
  if (b.turned && !over) b.near();
  if (b.view !== 'back') straps(b);
  if (over) arms.near();
  figure.seed(seed + 20);
  const look = face ?? spec.face;
  bearHead(b, COLORS, { ...spec.head, face: OWN_FACES[look] ?? look, day });
  b.frontArms();
  if (b.limbs && b.seated) for (const side of [-1, 1]) legToUs(b, side);
  const ground = spec.ground?.map(([x, y, rx]) => [x * b.own, y, rx]) ?? b.ground();
  return { figure, shadow: contact(drawing(`${id}-shadow`, { day, seed: seed + 7 }), ground) };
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
    const { figure, shadow } = benny(pose, { id: `pose-${pose}` });
    shadows.push(shadow.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(`expression-${name}`, { day: DAY.afternoon, seed: 5300 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  bearHead(b, COLORS, { at: [0, 0], tilt, face: OWN_FACES[name] ?? name, day: DAY.afternoon });
  return d.svg(at(x, y, s));
}

function main() {
  const [shadows, subjects] = poses([['front', 215], ['quarter', 600], ['side', 915], ['back', 1235], ['sit', 1650]], 530, 1.75);
  sheet('benny.svg', [1900, 600], shadows, subjects);

  const [shadows2, subjects2] = poses([['hips', 220], ['push', 590], ['cheer', 1030], ['tumble', 1520]], 530, 1.65);
  const faces = [['grinning', 'quarter', 0], ['laughing', 'front', -3], ['startled', 'quarter', 0], ['indignant', 'front', 2]];
  faces.forEach(([name, view, tilt], i) => subjects2.push(face(name, view, 270 + i * 425, 690, 1.35, tilt)));
  sheet('benny-poses.svg', [1820, 800], shadows2, subjects2);

  sheet('benny-lean.svg', [620, 600], ...poses([['lean', 250]], 530, 1.65));
  sheet('benny-rock.svg', [620, 600], ...poses([['rock', 310]], 530, 1.65));

  const pushes = benny('lean', { face: 'pushing', id: 'pose-lean' });
  const where = at(210, 530, 1.65);
  sheet('benny-pushing.svg', [800, 600], [pushes.shadow.svg(where)], [pushes.figure.svg(where), face('pushing', 'quarter', 640, 250, 1.6)]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
