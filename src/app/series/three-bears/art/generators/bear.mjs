// The body of a bear in every view: a torso with real shoulders, arms that grow out of them, dungaree straps that lie
// on top of them, and legs with feet that stand on the floor. See "Figures" in ../style-guide.md, and "The shared rig"
// in ../characters/manifest.md. The head is in bear-head.mjs.
//
//   const b = bearBody(d, fur, FRAME, { view: 'quarter', near: { paw: [-50, -70] }, far: { paw: [96, -160] } });
//   b.back();        // turned views: the arm on the far side
//   b.torso();       // front and back: torso and arms in one wash, one line from neck to paw
//   b.legs();        // furry legs and feet, for the parts that stay bare, and the feet that come out of the trousers
//   ...trousers and bib, `b.trousers(cloth)` and `b.wrap(points)`...
//   b.near();        // turned views: the arm on our side, over the trousers
//   b.strap(-1, cloth, [-24, -134]);       // from the bib button over the shoulder; before `near` from the side
//   ...head...
//   b.arm(1);                              // the forearm of a `front` arm, over whatever it crosses
//
// Draw with `b.d`, not with `d`: it leans and turns what is drawn. Everything is drawn facing right; `facing: 'left'`
// mirrors the points before they are washed, so the light stays where it is.
//
// Coordinates are those of the figure: 0, 0 on the floor between the feet, page left is negative. Sides are page
// sides: -1 left, 1 right. In a turned view the near side, his own right, is -1 and the far side is 1.
//
// FRAME, for the right half in front view (the left half mirrors it):
//   neck    where the shoulder line comes out from under the head
//   top     the top of the shoulder, at the outer edge of the strap; the arm's line starts here
//   joint   the shoulder joint, the centre of the rounded shoulder
//   side    points down the flank, from the armpit to the waist
//   flank   false when the bib runs along the flank: its line is the outline there
//   base    y of the bottom of the torso, inside the trousers
//   arm     lengths: shoulder to elbow, elbow to paw
//   r       half the thickness of the arm at the shoulder, elbow, wrist and paw
//   profile rows from the neck to the crotch, [y, half the width, belly, back]: how far the trunk sticks out to the
//           side, to the front and to the back. The turned views are cut out of it.
//   hip     the hip joint, [x, y]
//   leg     half the thickness of the furry leg at the hip, knee and ankle
//   cloth   half the width of a trouser leg at the hip, halfway and at the hem
//   foot    half the width of a foot
//   stance  how far each foot stands from the middle
//   aside   optional, for the side view: { joint, top } of the near arm on the page, when the shoulder does not follow
//           from `joint` and `top`; the far one sits a little further ahead
//
// An arm in a pose (`left`/`right`, or `near`/`far` in a turned view):
//   paw    where the paw is
//   bend   for an arm of its full length: 1 has the crease of the elbow on its lower edge (hanging, paw on the
//          hip), -1 on its upper edge (cheering, paw at the cheek)
//   elbow  instead of `bend`: where the elbow is, for an arm that comes towards us and looks shorter
//   lift   how far the shoulder moves with the arm, [x, y]; x is outwards
//   hand   the shape of the paw: 'rest' (default), 'relax', 'point', 'open', 'cup', 'grip', 'hold', 'fist', 'thumb', 'carry',
//          'indicate' or 'two'
//   thumb  1 when the thumb is on the upper (outer) edge of the arm, -1 on the lower edge
//   palm   true when we look into the paw
//   claws  false leaves out the claws, for a paw that lies under another
//   front  true when the forearm crosses the body or the head; draw it with `arm(side)`, after what it crosses
//
// `far: null` leaves out an arm that is hidden behind the body.
//
// A leg in a pose (`legs: { near, far }` or `{ left, right }`):
//   foot   where it stands, [x, y]
//   pitch  turns the foot: positive lifts the heel, negative the toes
//   knee   how far the knee comes forward
//   yaw    which way the foot points, in degrees: 0 to us, 90 to the right, 180 away from us
//
// Sitting on the floor, front view: `seated: true`. The trunk, the arms and the head keep the coordinates of the
// standing figure and come down together. The legs then have:
//   foot   the centre of the sole, [x, y] on the page; y about -20 rests on the floor, higher is in the air
//   turn   turns the sole, in degrees
// `tip` tips the trunk to one side in degrees, `squash` (0.9) makes it shorter for a bear that falls back, and
// `drop` sets how far it comes down.
import { place } from './ink.mjs';

/** How far a view is turned from the front, in degrees. */
export const VIEWS = { front: 0, quarter: 40, side: 82, back: 180 };

export const add = (p, q, t = 1) => [p[0] + q[0] * t, p[1] + q[1] * t];
export const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p, q = [0, 0]) => {
  const [x, y] = [p[0] - q[0], p[1] - q[1]];
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
const flip = (side) => (side < 0 ? mirror : (pts) => pts);
/** The unit vector `deg` clockwise from straight up. */
const clock = (deg) => [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
/** From -90 to 270, so an arm can reach across the body without a jump. */
const toClock = ([x, y]) => {
  const deg = (Math.atan2(x, -y) * 180) / Math.PI;
  return deg < -90 ? deg + 360 : deg;
};

/** Points around `c` from one clock angle to another, both included, at most 45 degrees apart. */
function arc(c, r, from, to) {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / 45));
  return Array.from({ length: n + 1 }, (_, i) => add(c, clock(from + ((to - from) * i) / n), r));
}

/** Where segment a-b meets segment c-e, as the fractions along both; undefined when they do not meet. */
function crossing(a, b, c, e) {
  const [r, s, o] = [add(b, a, -1), add(e, c, -1), add(c, a, -1)];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-6) return undefined;
  const t = (o[0] * s[1] - o[1] * s[0]) / den;
  const u = (o[0] * r[1] - o[1] * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [t, u] : undefined;
}

/** The same drawing, with every point moved by `map` before it is painted. */
export function mapped(d, map) {
  const all = (pts) => pts.map(map);
  const p = {
    rand: d.rand,
    jit: d.jit,
    oval: d.oval,
    seed: (n) => (d.seed(n), p),
    state: d.state,
    fur: (centre, pts, ...rest) => (d.fur(map(centre), all(pts), ...rest), p),
    hatch: (x, y, ...rest) => (d.hatch(...map([x, y]), ...rest), p),
  };
  for (const name of ['wash', 'outline', 'part', 'patch', 'blot', 'line']) p[name] = (pts, ...rest) => (d[name](all(pts), ...rest), p);
  return p;
}

/** Points on the smooth curve through `p`, as ink.mjs draws it, without its first and last stretch. */
const curve = (p) =>
  p.slice(1, -2).flatMap((b, i) => {
    const [a, c, e] = [p[i], p[i + 2], p[i + 3]];
    const n = i === p.length - 4 ? 7 : 6;
    return Array.from({ length: n }, (_, k) => {
      const [t, s] = [k / 6, 1 - k / 6];
      return [0, 1].map((j) => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (e[j] - b[j]) / 6) + t ** 3 * c[j]);
    });
  });

// --- arms ------------------------------------------------------------------------------------------------------------

/**
 * Paw shapes, in the frame of the wrist: x runs along the forearm from the centre of the paw, y towards the thumb,
 * in units of the radius of the paw. Three fingers and a thumb. `tip` is the point where the two pen strokes meet,
 * `lines` are the folds between fingers, `pad` the pad of the palm.
 */
const HANDS = {
  // the forefinger out, the other fingers curled
  point: {
    edge: [[-0.35, 0.95], [0.1, 1.08], [0.6, 1.16], [1.1, 0.98], [1.7, 0.86], [2.3, 0.7], [2.5, 0.36], [2.28, 0.04], [1.62, 0.02], [1.44, -0.24], [1.46, -0.72], [1.06, -1.12], [0.3, -1.12], [-0.3, -0.95]],
    tip: 6,
    // the thumb lies folded over the curled fingers
    lines: [[[1.62, 0.02], [1.2, 0.06], [0.86, 0.2]], [[0.2, 0.62], [0.72, 0.5], [1.0, 0.12], [0.86, -0.2], [0.5, -0.12], [0.2, 0.08]], [[1.46, -0.5], [1.12, -0.5]]],
    pad: [],
  },
  // spread
  open: {
    edge: [[-0.3, 0.95], [0, 1.38], [0.3, 1.88], [0.72, 1.86], [0.76, 1.42], [0.78, 1.0], [1.2, 1.08], [1.88, 1.32], [2.18, 1.02], [1.98, 0.66], [1.36, 0.42], [1.42, 0.28], [2.12, 0.28], [2.38, -0.04], [2.12, -0.34], [1.4, -0.3], [1.3, -0.46], [1.8, -0.78], [1.94, -1.14], [1.6, -1.36], [0.9, -1.14], [0.2, -1.1], [-0.3, -0.95]],
    tip: 13,
    lines: [],
    pad: [[0, 0.55], [0.5, 0.66], [0.86, 0.2], [0.8, -0.4], [0.3, -0.66], [-0.05, -0.3]],
  },
  // held flat beside the mouth, the fingers together and bent a little to the thumb
  cup: {
    edge: [[-0.35, 0.9], [0.1, 1.3], [0.5, 1.74], [0.92, 1.72], [1.0, 1.28], [1.04, 0.9], [1.7, 1.02], [2.14, 0.84], [2.2, 0.52], [2.08, 0.32], [2.38, 0.1], [2.38, -0.22], [2.08, -0.38], [2.12, -0.62], [1.84, -0.96], [1.2, -1.1], [0.5, -1.1], [-0.3, -0.98]],
    tip: 10,
    lines: [[[2.08, 0.32], [1.7, 0.26], [1.3, 0.2]], [[2.08, -0.38], [1.7, -0.38], [1.34, -0.34]]],
    pad: [[0, 0.4], [0.5, 0.6], [0.8, 0.1], [0.5, -0.5], [0, -0.5]],
  },
  // hanging or closed at ease, with a thumb
  relax: {
    edge: [[-0.6, 0.84], [-0.25, 1.16], [0.2, 1.46], [0.62, 1.42], [0.7, 1.06], [0.4, 0.74], [0.86, 0.68], [1.14, 0.28], [1.1, -0.3], [0.8, -0.74], [0.2, -0.98], [-0.4, -0.92]],
    tip: 7,
    lines: [[[0.4, 0.74], [0.2, 0.68], [0.02, 0.7]], [[1.13, 0.14], [0.78, 0.12]], [[1.06, -0.32], [0.72, -0.28]]],
    pad: [[-0.1, 0.3], [0.3, 0.42], [0.5, 0.05], [0.35, -0.4], [-0.05, -0.35]],
  },
  // the palm behind something it holds; the fingers and the thumb are drawn over it
  hold: {
    edge: [[-0.5, 0.9], [0, 0.98], [0.45, 0.88], [0.7, 0.56], [0.78, 0], [0.7, -0.56], [0.45, -0.88], [0, -0.98], [-0.5, -0.92]],
    tip: 4,
    lines: [],
    pad: [],
  },
  // a fist, the back of the hand to us, the thumb lying along the top of it
  fist: {
    edge: [[-0.35, 0.95], [0, 1.16], [0.45, 1.44], [0.92, 1.42], [1.14, 1.1], [1.34, 0.78], [1.28, 0.38], [1.42, 0.1], [1.28, -0.24], [1.32, -0.56], [1.04, -1.02], [0.35, -1.12], [-0.35, -0.95]],
    tip: 5,
    lines: [[[1.13, 1.08], [0.72, 0.92], [0.26, 0.9]], [[1.27, 0.38], [0.92, 0.34]], [[1.27, -0.24], [0.94, -0.22]]],
    pad: [],
  },
  // a fist with the thumb straight up, the three curled fingers to us
  thumb: {
    edge: [[-0.5, 0.9], [-0.3, 1.2], [-0.1, 1.7], [0.1, 2.25], [0.42, 2.46], [0.74, 2.26], [0.72, 1.7], [0.62, 1.2], [0.98, 1.1], [1.3, 0.84], [1.34, 0.5], [1.22, 0.34], [1.38, 0.08], [1.34, -0.24], [1.18, -0.36], [1.26, -0.66], [1.04, -1.02], [0.4, -1.1], [-0.4, -0.94]],
    tip: 9,
    lines: [[[0.62, 1.2], [0.4, 0.96], [0.2, 0.62], [0.24, 0.32], [0.14, 0], [0.26, -0.34], [0.24, -0.66], [0.44, -0.86]], [[1.2, 0.35], [0.7, 0.38], [0.24, 0.32]], [[1.16, -0.35], [0.7, -0.32], [0.26, -0.34]]],
    pad: [],
  },
  // carrying something from below: bent back at the wrist, the heel of the palm to us and the palm up, a little cupped;
  // the fingers point outwards, the thumb the other way
  carry: {
    edge: [[-0.5, 0.88], [0, 1.02], [0.35, 1.38], [0.74, 1.9], [1.18, 2.02], [1.32, 1.7], [1.04, 1.3], [0.92, 0.85], [0.9, 0.35], [0.98, -0.12], [1.34, -0.34], [1.78, -0.66], [1.98, -1.04], [1.7, -1.3], [1.3, -1.08], [1.08, -1.04], [1.36, -1.46], [1.66, -1.96], [1.5, -2.32], [1.14, -2.18], [0.9, -1.7], [0.76, -1.42], [0.8, -1.94], [0.84, -2.42], [0.54, -2.6], [0.26, -2.26], [0.16, -1.6], [-0.08, -1.08], [-0.5, -0.92]],
    tip: 12,
    lines: [[[0.5, 1.1], [0.3, 0.66], [0.26, 0.1], [0.32, -0.5], [0.46, -0.96]]],
    pad: [[0.8, 0.7], [0.54, 0.72], [0.42, 0.1], [0.5, -0.6], [0.72, -0.92], [0.9, -0.6], [0.78, 0]],
  },
  // pointing at something close by, the back of the paw to us: the forefinger on top, the thumb laid against its root, the
  // knuckles of the curled fingers below
  indicate: {
    edge: [[-0.4, 0.92], [0, 1.18], [0.45, 1.34], [0.86, 1.22], [1.02, 0.94], [1.6, 0.86], [2.5, 0.74], [2.84, 0.42], [2.58, 0.1], [1.7, 0.04], [1.42, -0.04], [1.5, -0.3], [1.38, -0.55], [1.3, -0.86], [0.95, -1.12], [0.3, -1.12], [-0.3, -0.95]],
    tip: 7,
    lines: [[[1.02, 0.94], [0.72, 0.82], [0.34, 0.84]], [[1.44, 0], [1.02, 0.06]], [[1.38, -0.54], [1.0, -0.48]]],
    pad: [],
  },
  // two: the forefinger and the middle finger up, the little finger curled and the thumb folded over the palm, which is to us
  two: {
    edge: [[-0.35, 0.95], [0.1, 1.12], [0.6, 1.16], [1.0, 1.02], [1.5, 1.08], [2.3, 1.32], [2.68, 1.08], [2.48, 0.68], [1.65, 0.42], [1.32, 0.24], [1.7, 0.06], [2.55, -0.1], [2.88, -0.44], [2.56, -0.76], [1.7, -0.58], [1.3, -0.52], [1.4, -0.82], [1.2, -1.12], [0.8, -1.22], [0.2, -1.12], [-0.3, -0.95]],
    tip: 12,
    lines: [[[0.1, 0.72], [0.5, 0.74], [0.9, 0.42], [1.02, 0.02], [0.8, -0.2], [0.55, 0.02], [0.3, 0.26]], [[1.3, -0.52], [0.92, -0.42], [0.62, -0.62], [0.7, -0.98]]],
    pad: [],
  },
  // closed around something thin that runs across the paw
  grip: {
    edge: [[-0.35, 0.92], [0.2, 1.12], [0.8, 1.1], [1.18, 0.74], [1.3, 0.2], [1.26, -0.4], [1.0, -0.92], [0.4, -1.1], [-0.3, -0.96]],
    tip: 4,
    lines: [[[1.24, 0.34], [0.86, 0.36], [0.5, 0.3]], [[1.26, -0.28], [0.9, -0.24], [0.52, -0.26]], [[0.12, 1.02], [0.34, 0.62], [0.3, 0.1]]],
    pad: [],
  },
};

/**
 * Stops only for what no arm can do: from the side, the forearm folded far backwards while the elbow is below the shoulder.
 * A raised arm can turn in the shoulder, so its elbow may point anywhere; that is for the eye to judge.
 */
function checkElbow({ S, E, turn }, side) {
  const raised = E[1] <= S[1];
  if (!raised && turn * side > 45) throw new Error('From the side a lowered arm cannot fold backwards at the elbow; try the other `bend`.');
}

/** The elbow of an arm of its full length that reaches for `paw`. */
function elbowFor(joint, paw, [upper, fore], bend) {
  const far = Math.hypot(paw[0] - joint[0], paw[1] - joint[1]);
  const reach = Math.min(far, (upper + fore) * 0.995);
  const u = unit(paw, joint);
  const along = (upper ** 2 - fore ** 2 + reach ** 2) / (2 * reach);
  const aside = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  const elbow = add(add(joint, u, along), [-u[1], u[0]], -aside * bend);
  if (far > upper + fore + 2) throw new Error(`An arm of ${upper + fore} cannot reach a paw ${Math.round(far)} from its shoulder.`);
  return elbow;
}

/**
 * The contour of one arm, for the right side. Every arm has an upper edge, which carries on from the top of the
 * shoulder, and a lower edge, which ends in the armpit. On the inside of a bend the edges of upper arm and forearm
 * stop where they meet, so the contour never crosses itself.
 */
function armShape(frame, { paw, elbow, bend = 1, lift = [0, 0], hand = 'rest', thumb = 1 }) {
  const [rs, re, rw, rh] = frame.r;
  const S = add(frame.joint, lift);
  const top = add(frame.top, lift, 0.8);
  const E = elbow ?? elbowFor(S, paw, frame.arm, bend);
  const [u0, u1] = [unit(E, S), unit(paw, E)];
  const [a0, a1] = [toClock(u0) - 90, toClock(u1) - 90];
  /** The turn at the elbow in degrees; positive is clockwise, with the crease on the lower edge. */
  const turn = ((toClock(u1) - toClock(u0) + 540) % 360) - 180;
  // Chubby: the edges bulge a little between the joints.
  const upper = (side, t) => add(lerp(S, E, t), clock(a0), side * (rs + (re - rs) * t + 7 * t * (1 - t)));
  const wide = (t) => (t < 0.6 ? re + ((rw - re) * t) / 0.6 : rw + ((rh - rw) * (t - 0.6)) / 0.4);
  const fore = (side, t) => add(lerp(E, paw, t), clock(a1), side * wide(t));

  const inner = turn > 0 ? -1 : 1;
  const bent = Math.abs(turn) > 20;
  const hit = bent && crossing(upper(inner, 0), upper(inner, 1), fore(inner, 0), fore(inner, 1));
  /** Folded tightly the edges only meet at the paw: then the forearm simply lies over the upper arm. */
  const folded = bent && !(hit && hit[1] < 0.85);
  const meet = bent && !folded ? hit : undefined;
  const crease = meet && upper(inner, meet[0]);

  /** From the shoulder to the elbow along one edge; the outside of the elbow is round. */
  const upperEdge = (side) => {
    let start;
    if (side > 0) {
      start = a0 > 25 ? [top, ...arc(S, rs, toClock(add(top, S, -1)), a0).slice(1)] : [top];
    } else if (frame.side && !(frame.over && a0 >= 35)) {
      // The armpit: where the lower edge comes out of the flank.
      const flank = [add(frame.side[0], [0, -14]), ...frame.side];
      let pit;
      for (let i = 1; i < flank.length && !pit; i++) {
        const hit = crossing(upper(-1, 0), upper(-1, 1), flank[i - 1], flank[i]);
        if (hit) pit = lerp(flank[i - 1], flank[i], hit[1]);
      }
      start = [pit ?? frame.side[0]];
    } else start = [upper(-1, 0.24)]; // an arm that lies over the body: a short crease
    // Further along the arm, but never back over the shoulder it has just left.
    const end = side === inner && meet ? meet[0] : 1;
    const from = start.at(-1);
    const next = [0.3, 0.55].map((t) => upper(side, t)).filter((p) => (p[0] - from[0]) * u0[0] + (p[1] - from[1]) * u0[1] > 7);
    return [...start, ...next.slice(-1).filter((p) => Math.hypot(...add(p, upper(side, end), -1)) > 9), ...(side === inner && crease ? [crease] : [])];
  };
  const elbowRound = bent ? arc(E, re, a0 + (inner < 0 ? 0 : 180), a0 + (inner < 0 ? 0 : 180) + turn) : [];
  const start = meet ? meet[1] : 0;
  const foreEdge = (side) => {
    if (side !== inner) return [fore(side, 0.6)];
    if (folded) return [fore(side, 0.35), fore(side, 0.65)];
    return start < 0.45 ? [fore(side, 0.65)] : [];
  };
  const straight = !bent ? (side) => [add(E, unit(add(clock(a0), clock(a1))), side * re)] : () => [];
  /** Points in the frame of the wrist, on the page. */
  const inHand = (pts) => pts.map(([x, y]) => add(add(paw, u1, x * rh), clock(a1), y * rh * thumb));
  const shape = HANDS[hand];
  if (!shape && hand !== 'rest') throw new Error(`No paw shape "${hand}".`);
  /** One edge of the paw, from the wrist to its tip. */
  const round = (side) => {
    if (!shape) return arc(paw, rh, a1 + (side > 0 ? 12 : 168), a1 + 90);
    const edge = inHand(shape.edge);
    return side === thumb ? edge.slice(0, shape.tip + 1) : edge.slice(shape.tip).reverse();
  };

  return { raised: a0 < 35, top, S, E, u0, u1, a0, a1, turn, inner, outer: -inner, crease, folded, upperEdge, elbowRound, foreEdge, straight, round, shape, inHand, rs, re, rh, paw, fore, wide, start };
}

// --- feet ------------------------------------------------------------------------------------------------------------

/**
 * The top of a foot that stands on the floor, seen a little from above, with the ankle at 0, -26 and in units of
 * half a foot. The points of all views match one to one, so a foot can point anywhere in between.
 */
const FEET = [
  { yaw: 0, edge: [[-0.62, -1.4], [-0.98, -0.74], [-1.08, -0.26], [-0.7, 0.06], [0, 0.13], [0.7, 0.06], [1.08, -0.26], [0.98, -0.74], [0.62, -1.4]], toes: [[[-0.36, 0.1], [-0.4, -0.14], [-0.34, -0.36]], [[0.36, 0.1], [0.4, -0.14], [0.34, -0.36]]] },
  { yaw: 40, edge: [[-0.64, -1.4], [-0.94, -0.7], [-0.86, -0.16], [-0.3, 0.1], [0.56, 0.17], [1.24, 0.06], [1.5, -0.36], [1.16, -0.92], [0.6, -1.4]], toes: [[[0.42, 0.14], [0.34, -0.12], [0.4, -0.34]], [[1.0, 0.1], [0.96, -0.16], [0.92, -0.36]]] },
  { yaw: 90, edge: [[-0.66, -1.4], [-0.86, -0.7], [-0.8, -0.14], [-0.36, 0.06], [0.6, 0.06], [1.5, 0.04], [1.78, -0.36], [1.3, -0.86], [0.62, -1.4]], toes: [[[1.16, 0.04], [1.02, -0.18], [1.06, -0.38]], [[1.52, 0.02], [1.4, -0.2], [1.42, -0.4]]] },
  { yaw: 180, edge: [[-0.62, -1.4], [-0.86, -0.72], [-0.92, -0.24], [-0.6, 0.05], [0, 0.1], [0.6, 0.05], [0.92, -0.24], [0.86, -0.72], [0.62, -1.4]], toes: [] },
];

/** The outline and the toe lines of a standing foot that points `yaw` degrees to the right, in units of half a foot. */
export function footShape(yaw) {
  const side = yaw < 0 ? -1 : 1;
  const a = Math.min(180, Math.abs(yaw));
  const i = Math.max(1, FEET.findIndex((f) => f.yaw >= a));
  const [p, q] = [FEET[i - 1], FEET[i]];
  const t = (a - p.yaw) / (q.yaw - p.yaw);
  const blend = (m, n) => m.map((v, k) => lerp(v, n[k], t));
  const F = flip(side);
  const edge = F(blend(p.edge, q.edge));
  return { edge: side < 0 ? edge.reverse() : edge, toes: a > 110 ? [] : p.toes.map((line, k) => F(q.toes.length ? blend(line, q.toes[k]) : line)) };
}

/**
 * A foot that turns its sole to us: only for a bear that sits with its legs forward, lies or falls. The pads are in
 * the colour of the muzzle. x, y is its centre and r half its width.
 */
export function sole(d, { fur, muzzle }, x, y, r, turn = 0, squash = 0.95) {
  const S = place(x, y, turn);
  d.part(S(d.oval(0, 0, r * 1.06, r * squash)), fur, { shade: 9, bloom: false, miss: 1.2 });
  d.patch(S(d.oval(0, r * 0.24, r * 0.54, r * 0.42, 7, 0.08)), muzzle.base);
  for (const [tx, ty] of [[-0.6, -0.26], [-0.22, -0.52], [0.22, -0.52], [0.6, -0.26]]) d.patch(S(d.oval(tx * r, ty * r, r * 0.16, r * 0.17, 6, 0.1)), muzzle.base);
}

// --- the body --------------------------------------------------------------------------------------------------------

/** The fur, the lines, the straps and the trouser legs of one figure. */
export function bearBody(d0, fur, frame, pose, { weight = 4.6 } = {}) {
  const { view = 'front', facing = 'right', lean = 0, seated = false } = pose;
  // Sitting: the hips come down to the floor. Tumbled back, the trunk also tips to one side and looks shorter.
  const { drop = seated ? -frame.hip[1] - 13 : 0, tip = 0, squash = 1 } = pose;
  if (seated && view !== 'front') throw new Error('A bear only sits in front view so far.');
  const yaw = (VIEWS[view] * Math.PI) / 180;
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const turned = view === 'quarter' || view === 'side';
  const own = facing === 'left' ? -1 : 1;
  const sway = (y) => lean * Math.max(0, (-y - 55) / 118);
  /** From the coordinates of the standing figure to where its trunk, arms and head are in this pose. */
  const bend = ([x, y]) => {
    const hip = frame.hip?.[1] ?? 0;
    const [[bx, by]] = place(0, hip, tip)([[x + sway(y), (y - hip) * squash]]);
    return [bx, by + drop];
  };
  const page = mapped(d0, ([x, y]) => [own * x, y]);
  const d = lean || own < 0 || seated || tip || drop ? mapped(d0, (p) => (([x, y]) => [own * x, y])(bend(p))) : d0;
  const one = (side, p) => flip(side)([p])[0];

  // --- the trunk, cut out of its profile

  const row = (y) => {
    const rows = frame.profile;
    const i = Math.max(1, rows.findIndex((r) => r[0] >= y));
    const [p, q] = y >= rows.at(-1)[0] ? [rows.at(-1), rows.at(-1)] : [rows[i - 1], rows[i]];
    const t = p === q ? 0 : Math.max(0, Math.min(1, (y - p[0]) / (q[0] - p[0])));
    const [w, front, back] = [1, 2, 3].map((k) => p[k] + (q[k] - p[k]) * t);
    return { w, deep: (front + back) / 2, z: (front - back) / 2 };
  };
  /** The outermost point of the trunk at height y, on the left (-1) or right (1) of the page. */
  const rim = (side, y, ease = 0) => {
    const { w, deep, z } = row(y);
    return [z * sin + side * (Math.hypot(w * cos, deep * sin) + ease), y];
  };
  /**
   * Points on the front of the clothes, in front view, wrapped around the body and turned to the view. What is out of
   * sight ends on the outline.
   */
  const wrap = (pts, ease = 0) =>
    pts.map(([bx, y]) => {
      const { w, deep, z } = row(y);
      const s = Math.max(-1, Math.min(1, (own * bx) / (w + ease)));
      const c = Math.sqrt(1 - s * s);
      if ((-s / w) * sin + (c / deep) * cos < 0) return rim(Math.sign(s) || 1, y, ease);
      return [(w + ease) * s * cos + (z + (deep + ease) * c) * sin, y];
    });

  /** The arm frame of one side, turned to the view; for the right side of the page, like FRAME. */
  function armFrame(side) {
    if (!turned) return frame;
    const near = side < 0;
    const [jx, jy] = frame.joint;
    const at = (x, y) => [side * (side * x * cos + row(y).z * sin), y];
    const joint = at(jx, jy);
    const aside = view === 'side' && frame.aside;
    const placed = ([x, y]) => [side * (x + (near ? 0 : 5)), y];
    return {
      ...frame,
      // Frames are for the right side of the page: outwards is x positive, also for the near arm.
      joint: aside ? placed(aside.joint) : view === 'side' ? add(joint, near ? [-4, -3] : [0, 0]) : joint,
      top: aside ? placed(aside.top) : add(at(frame.top[0], frame.top[1]), view === 'side' ? [near ? -6 : 0, 0] : [0, 0]),
      neck: at(frame.neck[0], frame.neck[1]),
      side: frame.side.map(([, y]) => [side * rim(side, y)[0], y]),
      over: near,
    };
  }

  const arms = { '-1': pose.near ?? pose.left, 1: pose.far ?? pose.right };
  const frames = { '-1': armFrame(-1), 1: armFrame(1) };
  const shapes = {};
  for (const side of [-1, 1]) {
    if (!arms[side]) continue;
    const { paw, elbow, ...rest } = arms[side];
    shapes[side] = armShape(frames[side], { ...rest, paw: one(side, paw), elbow: elbow && one(side, elbow) });
    if (view === 'side') checkElbow(shapes[side], side);
  }

  /** The two edges of a whole arm, from the body to the tip of the paw. */
  const edge = (a, k) => [...a.upperEdge(k), ...(k === a.outer && a.elbowRound.length ? a.elbowRound : a.straight(k)), ...a.foreEdge(k), ...a.round(k)];

  /** The contour of an arm, from the top of the shoulder to the armpit. An arm in front only brings its upper arm. */
  const contour = (side) => {
    const a = shapes[side];
    return arms[side].front
      ? [...a.upperEdge(1).filter((p) => p !== a.crease), ...arc(a.E, a.re, a.a0, a.a0 + 180), ...a.upperEdge(-1).filter((p) => p !== a.crease).reverse()]
      : [...edge(a, 1), ...edge(a, -1).reverse().slice(1)];
  };

  /** One half of the torso with its arm, from the neck down. */
  function half(side) {
    const pit = shapes[side].upperEdge(-1)[0];
    return flip(side)([frame.neck, ...contour(side), ...frame.side.filter(([, y]) => y > pit[1] + 8)]);
  }

  /** The outline of the torso below an arm. */
  const flank = (a) => frame.side.filter(([, y]) => y > a.upperEdge(-1)[0][1] + 6);

  /** The edge of an arm as pen strokes: the inside of a bend breaks at the crease, everything else runs on. */
  function strokes(side, k, parts) {
    const a = shapes[side];
    const F = flip(side);
    // A hanging arm folds into a short crease at the armpit; the edge of a raised arm runs on from the flank.
    const front = arms[side].front;
    const pit = k > 0 || front || turned ? [] : a.raised ? flank(a).reverse() : [add(a.upperEdge(-1)[0], a.u0, -5)];
    if (k === a.outer || !(a.crease || a.folded)) {
      if (parts.includes('fore')) d.line(F([...pit, ...edge(a, k)]), weight);
      return;
    }
    if (parts.includes('upper')) d.line(F([...pit, ...a.upperEdge(k), ...(a.crease ? [] : [add(a.E, clock(a.a0), k * a.re)])]), weight);
    if (parts.includes('fore')) d.line(F([...(a.folded ? [] : [add(a.crease, a.u1, -6), a.crease]), ...a.foreEdge(k), ...a.round(k)]), weight);
  }

  /** The lines inside a paw. */
  function claws(side) {
    const a = shapes[side];
    const { claws: shown, palm } = arms[side];
    if (shown === false) return;
    if (a.shape) {
      if (palm && a.shape.pad.length) d.patch(flip(side)(a.inHand(a.shape.pad)), frame.pad ?? '#e6bd88', { opacity: 0.85 });
      for (const l of a.shape.lines) d.line(flip(side)(a.inHand(l)), 2.6);
      return;
    }
    for (const k of [-0.42, 0.34]) {
      const from = add(add(a.paw, a.u1, a.rh * 0.5), clock(a.a1), a.rh * k);
      d.line(flip(side)([from, add(from, a.u1, a.rh * 0.4)]), 2.4);
    }
  }

  /** A sliver of colour over the hairline of paper that is left where one wash runs on over another. */
  function heal(pts, { base }, { r = 0.5, on = d } = {}) {
    const edgeOf = (k) => pts.map((p, i) => {
      const u = unit(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]);
      return add(p, [u[1], -u[0]], k * r);
    });
    // The first and last points only give the curve the direction of the wash.
    const smooth = pts.length > 3;
    const cut = (list) => (smooth ? curve(list) : list);
    on.patch([...cut(edgeOf(1)), ...cut(edgeOf(-1)).reverse()], base, { opacity: 0.4, sharp: true });
  }

  // --- legs

  const legs = Object.fromEntries(
    [-1, 1].map((side) => {
      const given = (side < 0 ? (pose.legs?.near ?? pose.legs?.left) : (pose.legs?.far ?? pose.legs?.right)) ?? {};
      const spread = turned ? Math.max(cos, 0.12) : 1;
      const {
        foot = view === 'side' ? [side * 8 + 1, side > 0 ? -4 : 0] : [side * frame.stance * (turned ? 0.93 : 1), turned ? side * -2.5 : 0],
        pitch = 0, knee = turned ? 3 : 0, yaw: points = view === 'back' ? 180 : turned ? VIEWS[view] + 6 : side * 9, hip = [0, 0],
      } = given;
      const size = frame.foot;
      // It turns around the ball of the foot when the heel comes up, around the heel when the toes do.
      const pivot = [pitch > 0 ? size * 1.1 * Math.sin((points * Math.PI) / 180) : -size * 0.5, 0];
      const P = (pts) => place(foot[0] + pivot[0], foot[1], pitch)(pts.map(([x, y]) => [x * size - pivot[0], y * size]));
      const H = add([side * frame.hip[0] * (turned ? spread : 1) + (turned ? row(frame.hip[1]).z * sin : 0), frame.hip[1]], hip);
      const A = P([[0, -1.3]])[0];
      return [side, { side, foot, P, H, A, K: add(lerp(H, A, 0.52), [knee, 0]), shape: footShape(points) }];
    }),
  );

  // Sitting: the legs come towards us and end in the soles. Drawn on the page itself, not bent with the trunk.
  const sit = Object.fromEntries(
    [-1, 1].map((side) => {
      const { foot = [side * (frame.hip[0] * 2.15), -frame.foot], turn = side * 10 } = (side < 0 ? pose.legs?.left : pose.legs?.right) ?? {};
      return [side, { hip: [side * frame.hip[0], -frame.cloth[0] - 1], foot, turn }];
    }),
  );

  /** The seat of a bear that sits, flat on the floor, in one form with the bib. */
  function lap(cloth, { top, waist, w, ease }) {
    const wide = row(waist).w;
    const down = (k) => [bend(rim(k, waist, ease * 0.4)), [k * (wide + 9), -w[0] * 1.1], [k * (wide + 1), -4], [k * wide * 0.6, 2]];
    page.wash([...top.map(bend), ...down(1), [0, 1], ...down(-1).reverse()], cloth, { shade: 12, miss: 1 });
    page.line([...down(1), [0, 1], ...down(-1).reverse()], weight);
  }

  /** One leg of a bear that sits: fur if it is bare, the trouser leg over it, and the sole at the end. */
  function sittingLeg(side, cloth, { to, w, bare }) {
    const { hip, foot, turn } = sit[side];
    const u = unit(foot, hip);
    const n = [u[1], -u[0]];
    /** A leg up to `t` of the way; closer to us it looks a little thicker. */
    const tube = (t, [r0, r1, r2]) => {
      const end = lerp(hip, foot, t);
      const half = lerp(hip, end, 0.55);
      const edgeOf = (k) => [add(hip, n, k * r0), add(half, n, k * r1), add(end, n, k * r2)];
      return { left: edgeOf(-1), right: edgeOf(1), down: u, hem: add(end, u, 5) };
    };
    const form = ({ left, right, hem }, color) => {
      page.wash([...right, hem, ...[...left].reverse(), add(hip, u, -9)], color, { shade: 8, miss: 0, edge: 0 });
      heal([left[1], left[0], add(hip, u, -9), right[0], right[1]], color, { on: page });
      page.line([lerp(right[0], right[1], 0.1), right[1], right[2]], weight).line([lerp(left[0], left[1], 0.1), left[1], left[2]], weight);
      page.line([right[2], hem, left[2]], weight * 0.9);
    };
    if (bare) form(tube(0.9, frame.leg.map((r) => r * 1.12)), fur);
    const leg = tube(bare ? to * 0.8 : 0.8, w.map((r, i) => r * [1, 1.02, 1.08][i]));
    form(leg, cloth);
    sole(page, { fur, muzzle: { base: frame.pad ?? '#e6bd88' } }, ...foot, frame.foot * 1.08, turn);
    return leg;
  }

  /** The two edges of a leg between the hip (0), the knee (0.5) and the ankle (1), with these thicknesses. */
  function legEdge({ H, K, A }, k, [rh, rk, ra], to = 1) {
    const [u, v] = [unit(K, H), unit(A, K)];
    const m = unit(add(u, v));
    const out = (p, n, r) => add(p, [n[1], -n[0]], k * r);
    const end = to < 1 ? lerp(K, A, (to - 0.5) * 2) : A;
    return [out(H, u, rh), out(K, m, rk), out(end, v, ra)];
  }

  const body = {
    d,
    /** For the head: turned to face the right way, but not bent by the lean. */
    page,
    view,
    turned,
    yaw,
    own,
    wrap,
    rim,
    /** From the side: the near arm reaches forward, so it lies over the strap. Draw `near` after the straps then. */
    reaches: view === 'side' && shapes[-1].a0 > 130,
    /** True for a bear that sits or has tumbled: the legs come towards us. */
    seated,
    bend,
    /** How far the lean moves something at height y. */
    sway,

    /** Torso, shoulders and arms: one wash. The arms in front follow later, with `arm`. In a turned view the torso only. */
    torso() {
      if (turned) {
        const [far, near] = [frames[1], frames[-1]];
        const ys = [-150, -134, -118, -98].filter((y) => y > frame.top[1] + 10);
        const inside = [rim(1, frame.base, -9), rim(-1, frame.base, -9)];
        d.wash([...[frame.neck[1], frame.top[1]].map((y) => rim(1, y)), ...ys.map((y) => rim(1, y)), ...inside, ...ys.reverse().map((y) => rim(-1, y)), ...[frame.top[1], frame.neck[1]].map((y) => rim(-1, y))], fur, { shade: 11, miss: 1.4 });
        if (view === 'quarter') {
          d.line([rim(1, frame.neck[1]), add(far.top, [2, 0])], weight * 0.9);
          if (frame.flank !== false) d.line([-146, -134, -120].map((y) => rim(1, y)), weight * 0.9);
          d.line([one(-1, near.neck), one(-1, near.top)], weight * 0.9);
        } else {
          d.line([frame.neck[1], frame.top[1], -150, -132].map((y) => rim(1, y)), weight);
          d.line([frame.neck[1], frame.top[1], -150].map((y) => rim(-1, y)), weight);
        }
        d.line([-152, -134, -118, -96].map((y) => rim(-1, y)), weight);
        return body;
      }
      d.wash([...half(1), [0, frame.base], ...half(-1).reverse(), [0, frame.neck[1] - 3]], fur, { shade: 11, miss: 1.8 });
      for (const side of [-1, 1]) {
        const a = shapes[side];
        const F = flip(side);
        const across = unit(a.top, frame.neck);
        d.line(F([frame.neck, add(a.top, across, -9)]), weight * 0.9);
        if (a.raised) {
          if (arms[side].front) d.line(F([...flank(a).reverse(), ...a.upperEdge(-1).slice(0, 2)]), weight);
        } else if (frame.flank !== false) d.line(F([add(a.upperEdge(-1)[0], [0, 4]), ...flank(a)]), weight * 0.9);
        // The top of the shoulder, starting under the strap.
        d.line(F([add(a.top, across, -2), ...a.upperEdge(1).slice(0, 4)]), weight);
        if (arms[side].front) continue;
        strokes(side, 1, ['upper', 'fore']);
        strokes(side, -1, ['upper', 'fore']);
        claws(side);
      }
      return body;
    },

    /** Turned views: the arm on the far side, before the torso. A little darker than the near one. */
    back() {
      if (!arms[1]) return body;
      const F = flip(1);
      const area = F([...contour(1), add(shapes[1].S, [-10, 0])]);
      d.wash(area, fur, { shade: 6, miss: 1 });
      d.patch(area, fur.dark, { opacity: 0.12 });
      strokes(1, 1, ['upper', 'fore']);
      strokes(1, -1, ['upper', 'fore']);
      claws(1);
      return body;
    },

    /** Turned views: the arm on our side, over the torso and the trousers. An arm in front brings its upper arm. */
    near() {
      const a = shapes[-1];
      const F = flip(-1);
      // The wash runs on into the shoulder, without a rim, so no edge shows where arm and body meet.
      const edges = contour(-1);
      const pit = edges.at(-1);
      const inside = a.raised ? [add(pit, [-9, -3]), add(a.S, [-13, 2]), add(a.top, [-7, 6])] : [add(a.S, clock(a.a0), -a.rs * 0.8)];
      d.wash(F([...edges, ...inside]), fur, { shade: 6, miss: 0, edge: 0 });
      heal(F([edges.at(-2), pit, ...inside, edges[0], edges[1]]), fur);
      if (arms[-1].front) {
        d.line(F(a.upperEdge(1).filter((p) => p !== a.crease)), weight);
        d.line(F(a.upperEdge(-1).filter((p) => p !== a.crease)), weight);
        return body;
      }
      strokes(-1, 1, ['upper', 'fore']);
      strokes(-1, -1, ['upper', 'fore']);
      claws(-1);
      return body;
    },

    /** The forearm of an arm in front, and the lines of the whole arm; `alone` leaves out the upper arm. */
    arm(side, { alone = false } = {}) {
      const a = shapes[side];
      const F = flip(side);
      if (!alone) strokes(side, a.inner, ['upper']);
      const outside = [...(a.elbowRound.length ? a.elbowRound : a.straight(a.outer)), ...a.foreEdge(a.outer), ...a.round(a.outer)];
      const inside = [...(a.crease ? [a.crease] : a.straight(a.inner)), ...a.foreEdge(a.inner), ...a.round(a.inner).slice(0, -1)];
      // No darker rim and no slip of the wash: they would draw a seam across the elbow.
      d.wash(F([...outside, ...[...inside].reverse()]), fur, { shade: 6, miss: 0, edge: 0 });
      // A sliver of fur over the hairline that is left where the two washes meet.
      if (!alone) heal(F([inside[0], outside[0]]), fur);
      if (alone) d.line(F(outside), weight).line(F([...inside, outside.at(-1)]), weight);
      else {
        strokes(side, a.outer, ['fore']);
        strokes(side, a.inner, ['fore']);
      }
      claws(side);
      return body;
    },

    /**
     * For clothes with sleeves, on a bear that draws its own torso and arms: one arm as points on the page. `to` is
     * how far down the forearm the sleeve ends, 0 the elbow and 1 the paw; further when the elbow is bent a lot.
     *   sleeve   the sleeve from the top of the shoulder around to the armpit, for the wash
     *   lines    its edges as pen strokes: the outer edge first, the inside of a bend breaks at the crease
     *   fore     the forearm with the paw, from just inside the sleeve; `foreLines` its two edges
     *   top, pit, shoulder, elbow, paw, cut    points: `cut` is the middle of the end of the sleeve
     *   along, half    which way the forearm points there, and half its width
     *   inside   from the armpit back to the top through the body, for the near arm of a turned view
     */
    sleeve(side, { to = 0.2 } = {}) {
      const a = shapes[side];
      const F = flip(side);
      const cut = Math.max(to, a.start + 0.12);
      const from = cut - 0.1;
      const bow = (k) => (k === a.outer && a.elbowRound.length ? a.elbowRound : a.straight(k));
      const sleeveEdge = (k) => [...a.upperEdge(k), ...bow(k), a.fore(k, cut)];
      const paw = (k) => [a.fore(k, from), ...(cut < 0.5 ? [a.fore(k, 0.65)] : []), ...a.round(k)];
      const pit = a.upperEdge(-1)[0];
      const inner = a.crease
        ? [a.upperEdge(a.inner), [add(a.crease, a.u1, -5), a.crease, a.fore(a.inner, cut)]]
        : [sleeveEdge(a.inner)];
      return {
        sleeve: F([...sleeveEdge(1), ...sleeveEdge(-1).reverse()]),
        lines: [sleeveEdge(a.outer), ...inner].map(F),
        fore: F([...paw(1), ...paw(-1).reverse().slice(1)]),
        foreLines: [paw(1), paw(-1)].map(F),
        top: one(side, a.top),
        pit: one(side, pit),
        shoulder: one(side, a.S),
        elbow: one(side, a.E),
        paw: one(side, a.paw),
        cut: one(side, lerp(a.E, a.paw, cut)),
        along: one(side, a.u1),
        half: a.wide(cut),
        inside: F(a.raised ? [add(pit, [-9, -3]), add(a.S, [-13, 2]), add(a.top, [-7, 6])] : [add(a.S, clock(a.a0), -a.rs * 0.8)]),
      };
    },
    /** The lines inside a paw, and the sliver of colour over a seam, for the same. */
    claws,
    heal,

    /** The arms that cross the body or the head. */
    frontArms() {
      for (const side of [1, -1]) if (arms[side]?.front) body.arm(side);
      return body;
    },

    /**
     * A furry leg and its foot in one outline, so the foot grows out of the leg. The far one is a little darker.
     * `bare: false` for long trousers: only the foot and the ankle inside the trouser leg.
     */
    leg(side, { bare = true } = {}) {
      const l = legs[side];
      const [right, left] = [1, -1].map((k) => {
        const [hip, knee, ankle] = legEdge(l, k, frame.leg);
        return bare ? [hip, knee] : [lerp(knee, ankle, 0.3), lerp(knee, ankle, 0.6)];
      });
      const foot = l.P(l.shape.edge);
      const area = [...left, ...foot, ...[...right].reverse()];
      d.wash(area, fur, { shade: 7, miss: 1 });
      if (turned && side > 0) d.patch(area, fur.dark, { opacity: 0.12 });
      d.line([left[1], ...foot.slice(0, 5)], weight);
      d.line([...foot.slice(3), right[1]], weight);
      for (const toe of l.shape.toes) d.line(l.P(toe), 2.8);
      return body;
    },

    legs: (options) => body.leg(1, options).leg(-1, options),

    /**
     * Trousers from the waist down for a turned view or a bear that sits, with the feet that come out of them. Seat
     * and legs are one form with one outline: the seat and the tummy are round, the legs go straight down to a hem.
     *   top   points along the upper edge, from the left of the page to the right, for a bib in the same form
     *   to    where a leg ends: 0.5 the knee, 1 the ankle; it may differ per leg, { near, far } or { left, right }
     *   w     half the width of a leg at the hip, halfway and at the hem; more halfway makes it puff
     *   bare  true draws the whole furry legs, for trousers that end above the ankle
     *   over  draws what lies on the bib and the seat but under the legs of a bear that sits, such as a pocket
     *   legDone  walking, from the side: draws on the far leg, such as stitches, before the near leg covers it
     * Returns both legs, { near, far, left, right }, each with its edges from the hip down and its `hem`.
     */
    trousers(cloth, { top = [], waist = -92, to = 0.96, w = frame.cloth, bare = false, ease = 3.5, over = () => {}, legDone = () => {} } = {}) {
      const until = (side) => (typeof to === 'number' ? to : side < 0 ? (to.near ?? to.left) : (to.far ?? to.right));
      const named = (one, other) => ({ near: one, left: one, far: other, right: other });
      if (seated) {
        lap(cloth, { top, waist, w, ease });
        over();
        return named(...[-1, 1].map((side) => sittingLeg(side, cloth, { to: until(side), w, bare })));
      }
      const make = (side) => {
        const { H, K, A } = legs[side];
        const on = (t) => (t < 0.5 ? lerp(H, K, t * 2) : lerp(K, A, t * 2 - 1));
        const [half, end] = [on(until(side) * 0.55), on(until(side))];
        const u = unit(end, half);
        // Hems stay nearly level, also when the leg slants.
        const n = unit([0.65 + 0.35 * u[1], -0.35 * u[0]]);
        const wide = view === 'side' ? 1.12 : 1;
        const edgeOf = (k) => [add(H, [k * w[0] * wide, 0]), add(half, n, k * w[1] * wide), add(end, n, k * w[2] * wide)];
        const down = [-n[1], n[0]];
        return { left: edgeOf(-1), right: edgeOf(1), down, hem: add(end, down, 3) };
      };
      const seat = (side) => [rim(side, waist, ease * 0.4), rim(side, waist + 20, ease)];
      /** From the waist to the hem along the outside: round, then straight down. k is the side of the page. */
      const outside = (k, e) => {
        const from = seat(k);
        const hem = e[2];
        return [...from, [from[1][0] + (hem[0] - from[1][0]) * 0.72, from[1][1] + (hem[1] - from[1][1]) * 0.5], hem];
      };
      // From left to right on the page.
      const order = legs[1].foot[0] > legs[-1].foot[0] ? [-1, 1] : [1, -1];
      const [l, r] = order.map(make);
      let [p, q] = [l.right[2], r.left[2]];
      if (view === 'side' && q[0] - p[0] > -8) {
        // Walking, from the side. We look at the outside of the near leg: it is one form with the seat, and the far
        // leg, darker, comes out from behind it. The back of the near thigh is a line that ends under the hip, towards
        // the far leg. No split or seam in the middle: that is a front view.
        const k = order[0] < 0 ? -1 : 1;
        const [near, far] = k < 0 ? [l, r] : [r, l];
        const [toFar, away] = k < 0 ? ['right', 'left'] : ['left', 'right'];
        const hip = rim(-k, waist + 24, ease);
        const inner = near[toFar][2];
        const under = [[lerp(hip, inner, 0.5)[0], hip[1] + 4], [lerp(hip, inner, 0.66)[0], hip[1] + 16], [lerp(hip, inner, 0.88)[0], lerp(hip, inner, 0.72)[1]], inner];
        body.leg(1, { bare });
        body.leg(-1, { bare });
        const [back, front] = [outside(-k, far[toFar]), outside(k, near[away])];
        const split = [inner[0] + k * 2, inner[1] - 7];
        const around = [...front, near.hem, inner, split, far.hem, ...[...back].reverse()];
        d.wash([...top, ...(k > 0 ? around : around.reverse())], cloth, { shade: 12, miss: 0.3 });
        // The shade of the far leg fades out under the seat.
        d.patch([under[0], ...back.slice(2), far.hem, split, ...under.slice(1).reverse()], cloth.dark, { opacity: 0.2, sharp: true });
        d.line(back, weight).line([far[toFar][2], far.hem, split], weight * 0.9);
        legDone(far);
        d.line(front, weight).line(under, weight * 0.9);
        d.line([near[away][2], near.hem, inner], weight * 0.9);
        return order[0] < 0 ? named(l, r) : named(r, l);
      }
      body.leg(1, { bare });
      body.leg(-1, { bare });
      const crotchY = Math.min(frame.hip[1] + 11, l.hem[1] - 13, r.hem[1] - 13);
      const overlap = p[0] - q[0];
      const crease = (at) => d.line([add(at, [1.5, -13]), add(at, [1, -6]), at], 2.4, 0.8);
      if (overlap < 14 && view !== 'side') {
        // A gap between the legs, at least a narrow one.
        if (overlap > -5) {
          const middle = (p[0] + q[0]) / 2;
          [p, q] = [[middle - 2.5, p[1]], [middle + 2.5, q[1]]];
        }
        const crotch = [(p[0] + q[0]) / 2, crotchY];
        const [inL, inR] = [[p, lerp(p, crotch, 0.6), crotch], [crotch, lerp(crotch, q, 0.4), q]];
        const middle = (e, inner) => add(lerp(e, inner, 0.5), [0, 3]);
        const [hl, hr] = [middle(l.left[2], p), middle(r.right[2], q)];
        d.wash([...top, ...outside(1, r.right), hr, q, inR[1], crotch, inL[1], p, hl, ...outside(-1, l.left).reverse()], cloth, { shade: 12, miss: 1 });
        d.line(outside(-1, l.left), weight).line(outside(1, r.right), weight);
        d.line(inL, weight * 0.9).line(inR, weight * 0.9);
        crease(crotch);
        d.line([l.left[2], hl, p], weight * 0.9).line([q, hr, r.right[2]], weight * 0.9);
      } else {
        // The near leg in front, with a glimpse of the far one beside it.
        const k = order[0] < 0 ? 1 : -1;
        const [near, far] = k > 0 ? [l, r] : [r, l];
        const [inner, outer] = k > 0 ? ['right', 'left'] : ['left', 'right'];
        const [tip, last] = [near[inner][2], far[inner][2]];
        const start = [tip[0], lerp(far.left[2], far.right[2], 0.5)[1] - 1];
        const bottom = [last, lerp(last, start, 0.5), start, tip, near.hem];
        const sides = [outside(k, far[inner]), outside(-k, near[outer])];
        const around = [...sides[0], ...bottom.slice(1), ...[...sides[1]].reverse()];
        d.wash([...top, ...(k > 0 ? around : around.reverse())], cloth, { shade: 12, miss: 1 });
        const fold = [[tip[0] - k * 5, crotchY - 9], [tip[0] - k * 0.5, lerp(tip, [0, crotchY], 0.55)[1]], tip];
        d.patch([[tip[0] - k, crotchY + 2], tip, start, add(last, [-k * 2, -1]), add(sides[0][2], [-k * 2, 2])], cloth.dark, { opacity: 0.22, sharp: true });
        d.line(sides[0], weight).line(sides[1], weight).line(fold, weight * 0.9);
        d.line([start, last], weight * 0.9).line([near[outer][2], near.hem, tip], weight * 0.9);
      }
      return order[0] < 0 ? named(l, r) : named(r, l);
    },

    /** Where the bear touches the floor, for `contact`. */
    ground() {
      if (seated) {
        const low = [1, -1].map((side) => sit[side].foot).filter(([, y]) => y > -frame.foot * 1.5);
        return [[0, 0, row(-92).w * 1.15], ...low.map(([x]) => [own * x, 1, frame.foot * 1.1])];
      }
      return [1, -1].map((side) => {
        const xs = legs[side].P(legs[side].shape.edge).filter(([, y]) => y > legs[side].foot[1] - frame.foot * 0.5).map(([x]) => own * x);
        const [l, r] = [Math.min(...xs), Math.max(...xs)];
        return [(l + r) / 2, legs[side].foot[1], (r - l) / 2 + 5];
      });
    },

    /**
     * A strap from `to` (the bib button) up to the top of the shoulder, where it goes over the edge and out of
     * sight. `via` are points on the way, from the shoulder down, for a strap that hangs loose. Seen from the side
     * the near strap stops there too: the part on the back is never shown, it is out of sight behind the arm.
     */
    strap(side, cloth, to, { via, w = 5.5, line = 3.6 } = {}) {
      const a = shapes[side];
      const neck = turned ? frames[side].neck : frame.neck;
      if (view === 'side') {
        const [tx, ty] = one(side, a.top);
        return body.ribbon([to, lerp(to, [tx + 13, ty + 4], 0.55), [tx + 11, ty + 3], [tx, ty - 1.5], [tx - 11, ty + 4]], cloth, { w, line });
      }
      const across = unit(a.top, neck);
      const [out, into] = [a.top, add(a.top, across, -2 * w)];
      const middle = lerp(out, into, 0.5);
      const end = one(side, to);
      const start = (next) => add(middle, unit(next, middle), w * 0.9);
      const rest = [...(via ? flip(side)(via) : [add(lerp(middle, end, 0.5), across, 1.5)]), end];
      const path = [middle, start(rest[0]), ...rest];
      const edgeOf = (k) => path.slice(1).map((p, i) => {
        const u = unit(path[Math.min(path.length - 1, i + 2)], path[i]);
        return add(p, [u[1], -u[0]], k * w);
      });
      // It goes over the edge at the shoulder line itself, never above it.
      const F = flip(side);
      const [left, right] = [[into, ...edgeOf(-1)], [out, ...edgeOf(1)]];
      d.wash(F([...right, ...left.reverse()]), cloth, { shade: 4, miss: 0, bloom: false });
      left.reverse();
      d.line(F(left), line).line(F(right), line);
      d.line(F([add(into, across, -2), middle, add(out, across, 2)]), line);
      return body;
    },

    /** A band of cloth along a path. */
    ribbon(path, cloth, { w = 5.5, line = 3.6 } = {}) {
      const edgeOf = (k) => path.map((p, i) => {
        const u = unit(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]);
        return add(p, [u[1], -u[0]], k * w);
      });
      const [l, r] = [edgeOf(-1), edgeOf(1)];
      d.wash([...r, ...[...l].reverse()], cloth, { shade: 4, miss: 0, bloom: false });
      d.line(l, line).line(r, line);
      return body;
    },
  };
  return body;
}

/**
 * The shadow right under the feet of a bear, as a drawing of its own to lay on the floor below the figure.
 * `feet` are the places where they touch it, [x, y, half the width].
 */
export function contact(d, feet) {
  for (const [x, y, rx] of feet) d.patch(d.oval(x, y + 1, rx, Math.max(5, rx * 0.17), 10, 0.06), '#4a2a1c', { opacity: 0.3 });
  const [l, r] = [Math.min(...feet.map(([x, , rx]) => x - rx)), Math.max(...feet.map(([x, , rx]) => x + rx))];
  const y = Math.max(...feet.map((f) => f[1]));
  d.hatch(l - 6, y + 3, 3, 12, -20, 7, 1.6, 0.5).hatch(r - 12, y + 3, 3, 12, -20, 7, 1.6, 0.5);
  return d;
}
