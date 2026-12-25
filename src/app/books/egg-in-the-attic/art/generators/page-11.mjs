// Page 11 of egg-in-the-attic: chaos in the attic. Jimmy has found his tail and whirls after it, in the middle. The boxes on
// the old chest topple, the pots and pans that were in them fly through the air. Benny catches a pot, Pom has dived under the
// striped blanket, Tim calls down the stairs that it is only Benny. The room is that of page 6, seen from the same place.
//
// Pose spec.
// Jimmy: `chase`, unchanged: body from the front, whirling to the page right, head 3/4 at the tip of his tail. No thumbs.
// Tim:   `call`, unchanged, facing left, 3/4, at the open door, further back. Near arm = his left, on the page right:
//        the paw upright beside his mouth, back view, fingers up, little finger next to the mouth, thumb on the page right,
//        towards his ear; elbow down. Other paw `rest`, hanging, back view, no thumb shown.
// Benny: front view, upright, on both feet, those of his pose `front`. He has just caught a pot and holds it in front of his
//        belly, a paw on either side, low, just under its ears. Both arms: upper arm down and out, elbow low and out, forearm
//        inwards and towards us, over the pot. His right paw is on the page left, its fingers to the page right; his left paw is
//        on the page right, its fingers to the page left. Both the same shape: the palm on the pot, the back of the paw to us,
//        three fingers around the front, going on in the direction of the forearm (the wrist bends 11 degrees at most). The
//        thumb is short and round, on the upper side of the paw, beside the forefinger with a notch between them: on the wall
//        of the pot, up and a little inwards, its tip against the rim. Over each other, from us: paw with its thumb and
//        forearm, pot, upper arm and trunk. The pot is tilted, its page-left side lower. Gaze: down, at the pot.
// Pom:   front view, sitting on the floor, legs forward, both soles to us, as in `sit`. The blanket is over her head and back and
//        comes down to the floor on both sides, like a tent; face, bib, lap and feet are in the opening. Both arms alike: upper
//        arm down and out, the elbow under the blanket, the forearm up and in, inside the opening. Her right paw is on the page
//        left, her left paw on the page right; each holds the edge of the blanket from the inside: palm against it, three fingers
//        around it to the outside, pointing outwards; the thumb is on the inside of the cloth, not shown. A fright, eyes wide.
import { writeFileSync } from 'node:fs';
import { attic, chest } from '../../../../series/three-bears/art/generators/attic.mjs';
import { bearBody } from '../../../../series/three-bears/art/generators/bear.mjs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../page-11.svg', import.meta.url);
const day = DAY.afternoon;
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

/** The room of page 6: its scale, and how far it moves. */
const ROOM = { s: 1.15, x: -45, y: -130 };
const PAGE = { x: 0, y: 0, s: 1 };
const at = (x, y, s) => ({ x, y, s, attrs: `transform="translate(${x} ${y}) scale(${s})"` });
/** One scale for Pom and Benny, in front; Jimmy is a step behind them, Tim at the back by the door. */
const AT = {
  tim: at(186, 499, 0.76),
  jimmy: at(283, 640, 0.92),
  benny: at(502, 786, 0.92),
  pom: at(94, 782, 0.94),
};
/** The old chest of page 6, in the same place, and its scale. */
const CHEST = [500, 507, 0.72];

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- Benny and the pot ------------------------------------------------------------------------------------------------

/** Got it! `grinning`, wider open, with his eyes on the pot. */
const gotIt = Object.assign(
  (f) => {
    f.eyes({ y: -15, r: 15, pupil: 7, look: [1, 7] });
    f.brow(-1, [[-38, -41], [-26, -47], [-12, -43]], 4.6).brow(1, [[12, -44], [26, -49], [38, -43]], 4.6);
    f.cheeks().nose();
    f.open([[-27, 29], [-9, 33], [9, 33], [27, 28], [19, 47], [0, 55], [-19, 47]], [[-12, 48], [0, 43], [12, 47], [0, 54]], { teeth: [[-22, 31], [-8, 33.5], [8, 33.5], [22, 30], [18, 37], [0, 39], [-18, 37]] });
  },
  { jaw: 4 },
);

const POT = { x: 0, y: -102, turn: -9 };
/** Elbows out and low, the forearms inwards to the sides of the pot; `bend` is how far the wrist bends up, in degrees. */
const ARMS = {
  left: { paw: [-47, -80], elbow: [-81, -84], front: true, bend: 11 },
  right: { paw: [46, -89], elbow: [79, -86], front: true, bend: -4 },
};
const BENNY = { ...ARMS, head: { at: [4, -211], tilt: 4, scale: 1.02 }, face: gotIt };
/** Other arms give the trousers and the legs another variation of the hand. They stay as they are with these. */
const STANCE = { ...BENNY, left: { paw: [-50, -79], elbow: [-89, -98], front: true }, right: { paw: [55, -108], elbow: [79, -90], front: true } };
/** The frame of benny.mjs, for arms of his own that end in this grip. */
const FRAME = {
  neck: [22, -157], top: [48, -149], joint: [56, -130], side: [[50, -102], [48, -88], [46, -80]], base: -72,
  arm: [44, 47], r: [19, 16.5, 15.5, 17.5],
  profile: [[-157, 22, 16, 20], [-149, 46, 27, 30], [-134, 52, 36, 36], [-104, 53, 45, 37], [-90, 52, 47, 36], [-66, 54, 46, 40], [-46, 50, 38, 36]],
  hip: [33, -62], leg: [18, 13, 14], cloth: [25, 24, 22.5], foot: 22, stance: 42,
};
const FUR = { base: '#b8662e', dark: '#62301a' };

/** Fingers over the edge of what a paw holds. They have no line at their root, the ends of `pts`: there they run on into the paw. */
const digits = (d, F, shapes, color, w) => shapes.forEach((pts) => d.patch(F(pts), color).line(F(pts), w));
/** One finger that points to x `tip`, from x `root`, at height y. */
const finger = (root, tip, y, r) => {
  const w = Math.sign(tip - root);
  return [[root, y - r], [tip - w * 9, y - r * 1.1], [tip - w * 2.5, y - r * 0.85], [tip, y], [tip - w * 2.5, y + r * 0.85], [tip - w * 9, y + r * 1.1], [root, y + r]];
};

/** A plain cooking pot with two ears, about 100 wide, seen a little from above. x, y is its middle. */
const ENAMEL = { base: '#f0dfb8', dark: '#6b5a48' };
const HOLLOW = '#5a5148';
function pot(d, x, y, { turn = 0, scale = 1, color = ENAMEL, band = day.teal } = {}) {
  const P = place(x, y, turn, scale);
  for (const s of [-1, 1]) d.line(P([[s * 44, -21], [s * 60, -26], [s * 68, -17], [s * 61, -7], [s * 46, -7]]), 9).line(P([[s * 44, -21], [s * 60, -26], [s * 68, -17], [s * 61, -7], [s * 46, -7]]), 3.6, 1, band);
  d.part(P([[-47, -24], [-46, 6], [-43, 24], [-34, 32], [0, 35], [34, 32], [43, 24], [46, 6], [47, -24], [0, -14]]), color, { shade: 9, miss: 1, opacity: 0.95 }, 4.4);
  d.patch(P(d.oval(0, -24, 47, 13, 12, 0)), band, { line: 4 });
  d.patch(P(d.oval(0, -23, 39.5, 9, 12, 0)), HOLLOW);
  return d;
}

/**
 * A paw closed around something round in front of him, its back to us: the edge from the upper side of the wrist around the
 * thumb and the three fingertips to the lower side, a pen stroke each. x along the forearm, y up, in units of the paw.
 */
const GRASP = [
  [[-0.75, 0.9], [-0.35, 1.0], [-0.06, 1.26], [0.14, 1.56], [0.5, 1.72], [0.86, 1.56], [0.88, 1.24], [0.74, 0.96], [0.46, 0.68]],
  [[0.74, 0.96], [1.12, 0.99], [1.55, 0.93], [1.8, 0.68], [1.62, 0.42], [1.2, 0.36], [0.62, 0.33]],
  [[1.2, 0.36], [1.72, 0.34], [2.0, 0.03], [1.76, -0.28], [1.24, -0.31], [0.62, -0.3]],
  [[1.24, -0.31], [1.62, -0.36], [1.82, -0.64], [1.58, -0.94], [1.0, -1.05], [0.4, -1.08], [-0.2, -1.0], [-0.75, -0.92]],
];

/** Both forearms with their paws, over the pot: from the elbow to the fingertips one wash and one outline. */
function reach() {
  const d = drawing('benny-paws', { day, seed: 814 });
  const b = bearBody(d, FUR, FRAME, ARMS);
  for (const side of [1, -1]) {
    const { paw, elbow, along, lines: [outer] } = b.sleeve(side, { to: 0.4 });
    const r = FRAME.r[3];
    const turn = (ARMS[side < 0 ? 'left' : 'right'].bend * Math.PI) / 180;
    const on = (pts) => pts.map(([x, y]) => {
      // the wrist bends a little, from the middle of the paw on
      const t = turn * Math.max(0, Math.min(1, x + 0.5));
      const [px, py] = [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
      return [paw[0] + (along[0] * px - side * along[1] * py) * r, paw[1] + (along[1] * px + side * along[0] * py) * r];
    });
    const [thumb, fore, middle, low] = GRASP.map(on);
    const bow = outer.slice(outer.findIndex(([x, y]) => Math.abs(Math.hypot(x - elbow[0], y - elbow[1]) - FRAME.r[1]) < 0.1));
    d.wash([...bow, ...[...thumb.slice(0, 8), ...fore.slice(1, 6), ...middle.slice(1, 5), ...low].reverse()], FUR, { shade: 6, miss: 0, edge: 0, bloom: side < 0 });
    // the forearm lies over the upper arm; near the elbow the two are one
    const crook = [thumb[0][0] + (bow[0][0] - thumb[0][0]) * 0.55, thumb[0][1] + (bow[0][1] - thumb[0][1]) * 0.55];
    d.line([crook, bow[0]], 4, 1, '#c07843');
    const ahead = ([x, y]) => (x - outer.at(-1)[0]) * along[0] + (y - outer.at(-1)[1]) * along[1] > 3;
    d.line([...outer, ...low.filter(ahead).reverse()], 4.6).line(middle, 3.8).line(thumb, 4.6).line(fore, 4.2);
    // the upper edge of the forearm runs to a point on the elbow
    const [from, to] = [thumb[0], thumb[1]];
    const long = Math.hypot(to[0] - crook[0], to[1] - crook[1]);
    const [nx, ny] = [(crook[1] - to[1]) / long, (to[0] - crook[0]) / long].map((v) => v * 1.8);
    d.patch([crook, [from[0] + nx, from[1] + ny], to, [from[0] - nx, from[1] - ny]], day.ink, { sharp: true });
  }
  return d;
}

// --- Pom and the blanket ----------------------------------------------------------------------------------------------

/** Her fur as it looks once it is washed over the paper. */
const FUR_POM = mix('#d8a05c', day.paper, 0.14);
const CLUTCH = { paw: [-45, -127], elbow: [-68, -99], front: true, claws: false };
const HIDING = {
  seated: true, left: CLUTCH, right: { ...CLUTCH, paw: [45, -127], elbow: [68, -99] },
  legs: { left: { foot: [-53, -17], turn: -14 }, right: { foot: [53, -17], turn: 14 } },
  head: { at: [0, -200], tilt: 3 }, face: 'startled',
};

const CLOTH = { base: '#2c747a', dark: '#0f3540' };
const HEM = { base: '#7fb6ab', dark: day.deep };
/** The outside of the tent, from the floor on the left over her ears to the floor on the right. */
const TENT = [[-124, 4], [-112, -44], [-96, -98], [-84, -150], [-77, -198], [-62, -230], [-40, -236], [-18, -224], [2, -221], [22, -225], [44, -235], [64, -226], [74, -192], [76, -146], [84, -98], [100, -44], [120, 4]];
/** The edge of the opening, from the floor on the left over her forehead to the floor on the right. */
const OPENING = [[-90, 6], [-78, -26], [-66, -54], [-51, -84], [-56, -118], [-61, -146], [-52, -174], [-30, -190], [2, -194], [34, -190], [54, -173], [62, -145], [57, -116], [51, -84], [66, -54], [79, -26], [92, 6]];

/** The inside of the blanket, behind her. */
function lining() {
  return drawing('blanket-lining', { day, seed: 41 }).patch([...TENT.slice(1, -1), [100, -2], [0, -6], [-98, -2]], '#1d4a52');
}

/** The blanket over her head and down both sides. */
function tent() {
  const d = drawing('blanket', { day, seed: 1247 });
  const between = (t) => OPENING.map(([x, y], i) => [x + (TENT[i][0] - x) * t, y + (TENT[i][1] - y) * t]);
  d.wash([...TENT, ...[...OPENING].reverse()], CLOTH, { shade: 14, miss: 1 });
  for (const t of [0.52, 0.8]) d.line(between(t), 5, 0.9, day.ochre);
  d.line(TENT, 4.6).line([TENT[0], [-108, 8], OPENING[0]], 4).line([OPENING.at(-1), [110, 8], TENT.at(-1)], 4);
  const inner = between(0.27);
  d.wash([...OPENING, ...[...inner].reverse()], HEM, { shade: 4, miss: 0.6, bloom: false });
  return d.line(OPENING, 4.2).line(inner, 3.2);
}

/** Her fingers, from the inside over the edge of the blanket, and the paw they grow out of, in one colour. */
function paws() {
  const d = drawing('pom-fingers', { day, seed: 6431 });
  for (const s of [-1, 1]) digits(d.patch(d.oval(s * 44, -79, 10.5, 11, 10, 0), FUR_POM), (pts) => pts.map(([x, y]) => [x * s, y]), [finger(46, 66, -70, 4.6), finger(46, 69, -79, 4.6), finger(46, 67, -88, 4.6)], FUR_POM, 3.8);
  return d;
}

// --- the boxes and what was in them -----------------------------------------------------------------------------------

const CARD = { base: '#d3a266', dark: '#6a3f20' };
const [SIDE, TOP, DEEP] = ['#ad7a45', '#e6bf88', '#4d3220'];
/** Straight edges with corners that are only a little round. */
const cardboard = (pts) => pts.flatMap((p, i) => [pts.at(i - 1), pts[(i + 1) % pts.length]].map((q) => {
  const t = 2.5 / Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}));

/** The front of a box: flat, with a facet of shade and one of light, and one pen stroke along each side. */
function cardFront(d, p) {
  const on = (u, v) => [0, 1].map((k) => p[0][k] + (p[2][k] - p[0][k]) * u + (p[6][k] - p[0][k]) * v);
  d.patch(p, CARD.base, { sharp: true });
  d.patch([on(0.02, 0.3), on(0.09, 0.4), on(0.12, 0.8), on(0.5, 0.88), on(0.96, 0.9), on(0.96, 0.98), on(0.5, 0.99), on(0.03, 0.98)], CARD.dark, { opacity: 0.24 });
  d.patch([on(0.6, 0.12), on(0.9, 0.1), on(0.93, 0.4), on(0.76, 0.52), on(0.62, 0.34)], day.paper, { opacity: 0.26 });
  for (const i of [1, 3, 5, 7]) d.line([p[i], p[(i + 1) % 8]], 4.6);
}

/** A closed cardboard box, x, y the middle of its front, `w` by `h`, with its left side `deep`. */
function box(d, x, y, { w, h, deep = 24, turn = 0 }) {
  const P = (pts) => cardboard(place(x, y, turn)(pts));
  const [r, b] = [w / 2, h / 2];
  const line = 3.4;
  d.patch(P([[-r, -b], [-r - deep, -b - 9], [r - deep, -b - 9], [r, -b]]), TOP, { sharp: true, line });
  d.patch(P([[-r, -b], [-r, b], [-r - deep, b - 11], [-r - deep, -b - 9]]), SIDE, { sharp: true, line });
  const front = P([[-r, -b], [r, -b], [r, b], [-r, b]]);
  cardFront(d, front);
  // the tape
  return d.patch(P([[-9, -b + 1], [9, -b + 1], [9, -b + 24], [-9, -b + 24]]), day.cream, { sharp: true, line: 2 });
}

/** A box that has sprung open: we look into it over its front, the four flaps folded out. */
function openBox(d, x, y, { w, h, turn }) {
  const P = (pts) => cardboard(place(x, y, turn)(pts));
  const [r, b] = [w / 2, h / 2];
  const line = 3.4;
  const [bl, br] = [[-r + 10, -b - 33], [r - 10, -b - 33]];
  const flap = (pts, color) => d.patch(P(pts), color, { sharp: true, line });
  flap([bl, br, [r - 5, -b - 52], [-r + 5, -b - 52]], SIDE);
  flap([[-r, -b], bl, br, [r, -b]], DEEP);
  const front = P([[-r, -b], [r, -b], [r, b], [-r, b]]);
  cardFront(d, front);
  flap([[-r, -b], bl, [-r - 17, -b - 40], [-r - 28, -b - 11]], TOP);
  flap([[r, -b], br, [r + 17, -b - 40], [r + 28, -b - 11]], TOP);
  flap([[-r, -b], [r, -b], [r + 4, -b + 18], [-r - 4, -b + 18]], TOP);
  return d;
}

/** The chest, closed, and the stack that stood on it. */
function stack() {
  const d = drawing('stack', { day, seed: 612 });
  const [x, y, s] = CHEST;
  d.patch(d.oval(x - 4, y + 2, 98, 9, 10, 0.05), SHADE, { opacity: 0.3 });
  chest(d, x, y, { scale: s });
  d.seed(620);
  box(d, 518, 337, { w: 112, h: 80, turn: -3 });
  box(d, 484, 259, { w: 92, h: 70, turn: -19 });
  return d;
}
const topBox = () => openBox(drawing('top-box', { day, seed: 630 }), 428, 190, { w: 80, h: 62, turn: -72 });

const IRON = { base: '#5b6770', dark: '#1f2c3a' };
const PAN = { x: 168, y: 118 };
/** The frying pan of willem.mjs, in fewer strokes; PAN is where its handle would be held. */
function frying() {
  const d = drawing('frying-pan', { day, seed: 6500 });
  const P = place(PAN.x, PAN.y, -24, 1.12);
  const line = 4.4;
  d.part(P([[-28, -5], [0, -5], [44, -3.5], [45, 4], [0, 5], [-28, 5.5], [-33, 0]]), { base: '#b07a48', dark: '#4a2413' }, { shade: 4, miss: 0.6, bloom: false }, line);
  d.patch(P([[40, -4], [58, -4], [58, 5], [40, 4.5]]), IRON.base, { line: 3.6 });
  d.part(P([[52, -1], [54, 9], [62, 20], [78, 26], [94, 27.5], [110, 26], [126, 20], [134, 9], [136, -1], [94, -8]]), IRON, { shade: 7, miss: 0.6, bloom: false }, 4.6);
  d.patch(P(d.oval(94, -1, 42, 16, 12, 0)), '#6e7a83', { line });
  d.patch(P(d.oval(94, 2, 32, 10.5, 9, 0)), '#4b555f');
  return d.line(P([[106, -6], [118, -4], [124, 1]]), 2.8, 0.85, WHITE);
}
const OCHRE_POT = { color: { base: '#d99a3c', dark: '#7a4316' }, band: '#a9612a' };
const flyingPot = () => pot(drawing('flying-pot', { day, seed: 640 }), 313, 299, { turn: -38, scale: 0.86, ...OCHRE_POT });

/** The lid of a pot, seen from above, with its knob. */
function lid(d, x, y, { turn = 0, scale = 1, color, band }) {
  const P = place(x, y, turn, scale);
  d.patch(P(d.oval(0, 4, 50, 15, 12, 0)), band, { line: 4 });
  d.part(P([[-41, 0], [-28, -13], [0, -18], [28, -13], [41, 0], [24, 8], [0, 10], [-24, 8]]), color, { shade: 6, miss: 0.6 }, 3.4);
  d.patch(P([[-5, -16], [-10, -26], [0, -31], [10, -26], [5, -16], [0, -14]]), IRON.base, { line: 3.2 });
  return d;
}
/** Fallen on the floor, spinning on its edge. */
const LID = [300, 730];
const rollingLid = () => lid(drawing('lid', { day, seed: 650 }), ...LID, { turn: 17, ...OCHRE_POT });

// --- light and movement -----------------------------------------------------------------------------------------------

/** The light from the skylight, down to Jimmy. */
function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M507 52L576 164Q486 400 432 640Q310 700 150 650Q330 330 507 52Z', '#ffe58f', 0.34);
  d.beam('M528 91L564 151Q450 400 372 650Q300 670 226 650Q380 380 528 91Z', '#fff6c4', 0.3);
  return d;
}

/** Short strokes beside what moves. */
function motion() {
  const d = drawing('motion', { day, seed: 318 });
  const arcs = (list) => list.forEach(([w, ...pts]) => d.line(pts, w));
  // Jimmy whirls, on one foot
  arcs([[4.2, [196, 660], [226, 678], [262, 684]], [3.6, [214, 685], [240, 696], [270, 699]], [4.2, [350, 666], [374, 661], [394, 650]]]);
  // the frying pan, the pot, the boxes
  arcs([[4, [262, 44], [280, 34], [300, 32]], [3.4, [274, 56], [286, 50], [298, 48]]]);
  arcs([[4, [276, 254], [272, 238], [278, 222]], [3.4, [290, 248], [288, 238], [292, 228]]]);
  arcs([[4, [444, 108], [462, 114], [474, 126]], [3.4, [440, 121], [452, 125], [461, 134]]]);
  // the lid
  arcs([[3.8, [240, 716], [236, 730], [242, 744]], [3.8, [360, 734], [362, 748], [352, 760]]]);
  // the pot that lands in Benny's paws
  arcs([[4, [593, 594], [591, 617], [582, 640]], [3.4, [584, 584], [584, 597], [581, 609]]]);
  return d;
}

// --- the page ---------------------------------------------------------------------------------------------------------

const figures = {
  tim: tim('call', { facing: 'left', day, id: 'tim' }),
  jimmy: jimmy('chase', { day, id: 'jimmy' }),
  benny: benny(BENNY, { day, id: 'benny' }),
  pom: pom(HIDING, { day, id: 'pom' }),
};
/** Under the room, which ends just above the lower edge of the page. */
const paper = drawing('paper', { day }).patch([[0, 700], [600, 700], [600, 800], [0, 800]], day.paper, { sharp: true });
const floor = drawing('floor', { day, seed: 88 });
floor.patch(floor.oval(LID[0] + 6, LID[1] + 22, 44, 7, 10, 0.05), SHADE, { opacity: 0.3 });
floor.patch(floor.oval(AT.pom.x + 2, AT.pom.y + 2, 124, 14, 12, 0.05), SHADE, { opacity: 0.3 });

/** The attic, then everything in it from back to front, each with its place. */
const LAYERS = [
  ['room', attic({ day, door: true, things: false, beam: false }), { ...ROOM, attrs: `transform="translate(${ROOM.x} ${ROOM.y}) scale(${ROOM.s})"` }],
  ['beam', light(), PAGE],
  ['stack', stack(), PAGE],
  ['tim', figures.tim.figure, AT.tim],
  ['lid', rollingLid(), PAGE],
  ['pan', frying(), PAGE],
  ['pot', flyingPot(), PAGE],
  ['topBox', topBox(), PAGE],
  ['jimmy', figures.jimmy.figure, AT.jimmy],
  ['benny', figures.benny.figure, AT.benny],
  ['bennyPot', pot(drawing('benny-pot', { day, seed: 805 }), POT.x, POT.y, { turn: POT.turn }), AT.benny],
  ['reach', reach(), AT.benny],
  ['lining', lining(), AT.pom],
  ['pom', figures.pom.figure, AT.pom],
  ['tent', tent(), AT.pom],
  ['paws', paws(), AT.pom],
];
const MOVING = { pan: 'class="fly"', lid: 'class="spin"' };
/** What lies over layer `i` and hides its ink. */
const above = (i, place) => LAYERS.slice(i + 1).filter(([other]) => !MOVING[other]).map(([, o, from]) => over(o, from, place));
const out = Object.fromEntries(LAYERS.map(([name, d, place], i) => [name, d.svg({ attrs: MOVING[name] ?? place.attrs ?? '', hiddenBy: above(i, place) })]));

/** Leaves out of a finished drawing what starts with one wash and ends before another. */
function without(name, id, from, until) {
  const [a, b] = [from, until].map((n) => out[name].indexOf(`<clipPath id="${id}${n}c">`));
  if (a < 0 || b < a) throw new Error(`The washes of "${name}" are not where they were.`);
  out[name] = out[name].slice(0, a) + out[name].slice(b);
}
// Tim hides the post of the banister, so its rail would seem to come out of him: the banister is left out,
// with the landing below it and the slanting light on the wall behind it.
without('room', 'attic', 13, 18);
const glow = /<path d="[^"]+" fill="#e3b04b" opacity="\.2"\/>/;
if (!glow.test(out.room)) throw new Error('The light on the wall of the stairs is not where it was.');
out.room = out.room.replace(glow, '');
// Her ears, the two washes before that of her head, are quite under the blanket: left out, for the size of the file.
without('pom', 'pom', 14, 16);

// His forearms, the last two washes, are drawn with their paws in `reach`. Only the trunk, the first wash, is of the figure
// with these arms; the clothes and the head are of the one in STANCE.
const washAt = (text, n) => text.indexOf(`<clipPath id="benny${n}c">`);
const stance = benny(STANCE, { day, id: 'benny' }).figure.svg({ hiddenBy: above(LAYERS.findIndex(([name]) => name === 'benny'), AT.benny) });
out.benny = `${out.benny.slice(0, washAt(out.benny, 2))}${stance.slice(washAt(stance, 2), washAt(stance, 14))}</g></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.fly { transform-box: fill-box; transform-origin: 50% 50%; animation: fly 2.8s ease-in-out infinite alternate; }
.spin { transform-box: fill-box; transform-origin: 50% 80%; animation: spin 1.7s ease-in-out infinite alternate; }
@keyframes spin { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
@keyframes fly { from { transform: translate(0px, 0px) rotate(-4deg); } to { transform: translate(0px, -8px) rotate(5deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${out.room}
${out.beam}</g>
<g id="midground">${out.stack}
${floor.svg()}
${Object.entries(figures).filter(([name]) => name !== 'pom').map(([name, { shadow }]) => shadow.svg(AT[name])).join('\n')}</g>
<g id="subject">
<!-- from characters/tim-poses.svg#pose-call -->
${out.tim}
${out.lid}
${out.pan}
${out.pot}
${out.topBox}
<!-- from characters/jimmy-poses.svg#pose-chase -->
${out.jimmy}
${out.benny}
${out.bennyPot}
${out.reach}
${out.lining}
${out.pom}
${out.tent}
${out.paws}
</g>
<g id="foreground">${motion().svg()}</g>
</svg>
`;
/** Drops the points of a stroke's outline that lie within `near` of a straight line between their neighbours. */
function thinned(pts, near) {
  const [p, q] = [pts[0], pts.at(-1)];
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const l = Math.hypot(dx, dy);
  let [far, k] = [near, 0];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = [pts[i][0] - p[0], pts[i][1] - p[1]];
    const dist = l ? Math.abs(x * dy - y * dx) / l : Math.hypot(x, y);
    if (dist > far) [far, k] = [dist, i];
  }
  return k ? [...thinned(pts.slice(0, k + 1), near).slice(0, -1), ...thinned(pts.slice(k), near)] : [p, q];
}

/** The outlines of pen strokes, `M x y l dx dy ... z` in half units, with fewer points: at most 0.3 units off. */
const strokes = (path) => path.replace(/M(-?\d+)([ -]\d+)l([-\d ]+)z/g, (_, x, y, rest) => {
  let at = [+x, +y];
  const pts = [at];
  const n = rest.match(/-?\d+/g).map(Number);
  for (let i = 0; i < n.length; i += 2) pts.push((at = [at[0] + n[i], at[1] + n[i + 1]]));
  const kept = thinned(pts, 0.5);
  return `M${kept[0].join(' ')}l${kept.slice(1).flatMap((p, i) => [p[0] - kept[i][0], p[1] - kept[i][1]]).join(' ')}z`.replaceAll(' -', '-');
});

/** The same picture in fewer bytes: thinner outlines, short ids for the washes, one class for the darker rim every wash has.
 * Counting in twelves keeps the `c` of a clip path free. */
function slim(text) {
  const short = Object.fromEntries([...text.matchAll(/<path id="([^"]+)"/g)].map(([, id], i) => [id, `w${i.toString(12)}`]));
  return text
    .replace(/(id="|#)([\w-]+?)(c?["\)])/g, (all, start, id, end) => (short[id] ? start + short[id] + end : all))
    .replace(/ fill="none" stroke="(#\w+)" stroke-width="14" opacity="\.3"/g, ' class="rim" stroke="$1"')
    .replace(/ d="[^"]+"/g, strokes)
    .replace('<style>', '<style>\n.rim { fill: none; stroke-width: 14px; opacity: .3; }');
}

const slimmed = slim(svg);
writeFileSync(OUT, slimmed);
console.log(`${(Buffer.byteLength(slimmed) / 1024).toFixed(1)} KB`);
for (const [n, s] of Object.entries(out)) if (process.env.SIZES) console.log(n, (s.length / 1024).toFixed(1));
