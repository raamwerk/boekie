// Page 15 of egg-in-the-attic: the attic is empty. The drawer stands open, the striped blanket lies on the floor, pieces of the
// egg near it. The bears have just come in through the attic door. Tim still holds the basket, now full of berries. Benny has a
// paw on his head. Pom does not look at the drawer: she listens to the stairs, a paw behind her ear. She blinks.
//
// Pose spec. All three stand in the opening of the attic door, just over the threshold, at the same scale, Tim a step ahead; toes
// ahead, weight on both feet.
// Pom:   page left. Body 3/4 to the page left, to the stairs, head from the front and tilted to the page left, as in `listen`.
//        Her right arm, far, page left, folded: upper arm out to the page left, the elbow low and well away from her, the forearm up
//        beside her cheek; the paw like a bowl around the back edge of her right ear (`cupped` below), the palm to us: the fingers together,
//        up and bent to the page right around the ear, the forefinger out of sight behind it; the thumb on the page right, low, under the ear.
//        Her left arm, near, page right: `rest`, hanging, back view, no thumb shown. Gaze: aside to the page left.
// Benny: the middle. Body and head from the front. His left arm, page right: the arm of page 10, elbow out, forearm up and in;
//        `cup`, the paw on the side of his head, so the back to us, fingers up and in, thumb on the page right. His right arm, page left:
//        `rest`, hanging, back view, no thumb shown. Gaze: down to the page right, at the drawer.
// Tim:   page right. Body and head 3/4 to the page right. His right arm, near, page left: the arm of page 12, hanging, the elbow a
//        little bent; the fist closed around the handle of the basket, the back of the paw to us, the fingers down over the outside of the
//        handle, the thumb behind them, out of sight. His left arm, far, page right: flung out and down in his fright, `open`, the palm
//        to us, the fingers down and to the page right, the thumb above them. Gaze: down to the page right, at the drawer.
// What lies over what: Pom and Tim stand a little in front of Benny. Benny's paw lies over his head. Pom's paw lies behind her ear. From
// back to front at Tim's right paw: his trousers, the inside and the handle of the basket, the berries, the front of the basket, his fist.
import { writeFileSync } from 'node:fs';
import { bags, drawers } from '../../../../series/three-bears/art/generators/attic.mjs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { mapped } from '../../../../series/three-bears/art/generators/bear.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { basket } from './basket.mjs';

const OUT = process.argv[2] ?? new URL('../page-15.svg', import.meta.url);
const day = DAY.evening;
const SHADE = '#4a2a1c';
const WOOD = { base: '#b07a48', dark: '#4a2413' };
const FUR = { benny: '#b8662e', pom: '#d8a05c' };

// --- where they are ---------------------------------------------------------------------------------------------------

const PAGE = { x: 0, y: 0, s: 1 };
const at = (x, y, s) => ({ x, y, s, attrs: `transform="translate(${x} ${y}) scale(${s})"` });
const SIZE = 0.86;
const AT = {
  pom: at(151, 516, SIZE),
  benny: at(253, 508, SIZE),
  tim: at(395, 526, SIZE),
  drawers: at(488, 790, 1),
};
/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- the bears --------------------------------------------------------------------------------------------------------

/** Pom hears it first: eyes wide and aside to the stairs, brows up, a small shut mouth that starts to smile. She faces left here, so x is the page left. */
function listening(f) {
  f.eyes({ y: -15, r: 16, pupil: 9, look: [7, 1], shine: true });
  f.brow(-1, [[-36, -42], [-25, -50], [-12, -48]], 3).brow(1, [[11, -48], [24, -51], [34, -44]], 3);
  f.cheeks().nose();
  f.line([[-8, 34], [0, 36.5], [8, 35], [13, 30.5]], 3.8);
}
const LISTEN = {
  view: 'quarter', lean: 6,
  near: { paw: [-40, -62], bend: 1 },
  far: { paw: [72.2, -189], elbow: [68.1, -151], lift: [6, -13], claws: false },
  legs: { near: { foot: [-24, 3] }, far: { foot: [25, -3] } },
  head: { at: [0, -191], tilt: 32, view: 'front' }, face: listening,
  next: 1565541977, // the hand's variation after that arm, so that a change to it leaves the rest of her as it is
};

/** Benny: `startled`, with his eyes on the empty drawer. */
const aghast = Object.assign(
  (f) => {
    f.eyes({ y: -16, r: 17, pupil: 5.2, look: [6.5, 7] });
    f.brow(-1, [[-37, -42], [-27, -51], [-14, -51]], 4).brow(1, [[14, -52], [27, -53], [37, -44]], 4);
    f.nose();
    f.open([[-13, 34], [0, 31], [13, 34], [15, 46], [0, 55], [-15, 46]], [[-9, 50], [0, 46], [9, 50], [0, 54]]);
  },
  { jaw: 5 },
);
const GASP = {
  left: { paw: [-88, -57], bend: 1 },
  right: { front: true, hand: 'cup', thumb: -1, paw: [61, -220], elbow: [83, -179.5], lift: [3, -12] },
  head: { at: [-1, -198], tilt: -2, scale: 1.02 }, face: aghast,
};

const HOLD = {
  view: 'quarter', lean: 5,
  near: { paw: [-61.9, -77], elbow: [-68, -114], hand: 'grip', thumb: -1 },
  far: { paw: [106, -97], bend: 1, hand: 'open', thumb: 1, palm: true },
  legs: { near: { foot: [-24, 3] }, far: { foot: [30, -3] } },
  head: { at: [6, -226], tilt: 4 }, face: 'surprised',
};

const T = tim(HOLD, { day, id: 'tim' });
const B = benny(GASP, { day, id: 'benny' });
const P = pom(LISTEN, { facing: 'left', day, id: 'pom' });

/** The tuft of Benny's cheek, once more, as on page 10: the head lies over his upper arm, but the inside of that arm is drawn after it. */
{
  const { at: [x, y], tilt, scale } = GASP.head;
  const H = (pts) => place(x, y, tilt, scale)(pts);
  const tuft = [[62, 13], [72, 26], [52, 30], [42, 46]];
  B.figure.patch(H([...tuft, [46, 37], [51, 24], [57, 13]]), mix(FUR.benny, day.paper, 0.14)).line(H(tuft), 5);
}

// the side of Pom's bib, under her pocket: an edge of ink, so that it does not float beside her
P.figure.line([[-35.5, -109], [-39.5, -97], [-41, -85]], 4.2);

/** From a point of Pom's head to her figure, where x is still the page left. */
const onHead = (pts) => place(LISTEN.head.at[0] + (LISTEN.lean * (-LISTEN.head.at[1] - 95)) / 118, LISTEN.head.at[1], LISTEN.head.tilt, 0.94)(pts);
const leftwards = (pts) => pts.map(([x, y]) => [-x, y]);

/**
 * Her right paw, cupped behind her ear, in one form with the forearm, as large as her other paw. It goes over the figure: the
 * forearm over that of the rig, then her ear once more, then the thumb, low under the ear. x is the page left, as in her pose.
 */
const EAR = { fur: { base: FUR.pom, dark: '#8a5228' }, pad: '#fbe6bd' };
function cupped() {
  const on = drawing('pom-ear', { day, seed: 6471 });
  const d = mapped(on, ([x, y]) => [-x, y]);
  const flat = { miss: 0, edge: 0, bloom: false };
  // from under the elbow up the outside and over the little finger, the middle finger and the forefinger, that bend around the ear
  const outside = [[43.5, -110.5], [52, -120], [61.5, -130], [72, -136.5], [81.5, -142], [86, -149], [87.5, -162], [89.5, -176], [93.5, -186], [97, -195], [98, -202], [95.5, -207.5], [90.5, -207.5], [88, -203.5]];
  const middle = [[89.5, -206.5], [91, -211], [88.5, -215.5], [83, -215.5], [80, -211.5]];
  const fore = [[82, -214.5], [81, -218.5], [76.5, -220.5], [71.5, -218.5], [69, -214]];
  const inside = [[60, -205], [60, -190], [57, -176], [52, -163], [48, -150], [48, -138]];
  const area = [...outside, ...middle.slice(1), ...fore.slice(1), ...inside];
  d.wash(area, EAR.fur, { ...flat, shade: 4 }).patch(area, EAR.fur.dark, { opacity: 0.12 });
  d.patch([[74, -185], [83, -184], [89, -190], [90, -199], [85, -203], [78, -197]], EAR.pad, { opacity: 0.8 });
  // the shade of the ear on the palm
  d.patch([[74, -217], [82, -213], [87, -204], [86, -194], [79, -187], [68, -186]], EAR.fur.dark, { opacity: 0.4 });
  d.line(outside, 4.2).line(middle, 3.6).line(fore, 3.6);
  d.line([[88.5, -204.5], [89, -200], [90.5, -196.5]], 2.4).line([[80.5, -212.5], [82.5, -208], [85, -204.5]], 2.4);
  // the inside of the elbow lies in the shade of her cheek
  d.patch([[69, -174], [66, -164], [62, -155], [56, -148], [48, -144], [47, -152], [52, -166], [57, -177]], EAR.fur.dark, { opacity: 0.42 });
  d.seed(1714424164);
  // her ear, as in bear-head.mjs: what sticks out of the head, then the line of the head along it and down to her cheek
  const E = (pts) => onHead(pts);
  const arc = [[25, -52], [28, -59], [35, -64.5], [45, -66.5], [56, -63], [64, -54], [66, -44], [63, -33], [57, -26]];
  d.wash(E([...arc, [47, -33], [34, -48]]), EAR.fur, { ...flat, shade: 6 }).line(E(arc), 4.8);
  d.patch(E([[40, -47], [42, -54], [48, -56], [54, -52], [56, -44], [54, -36], [50, -35]]), EAR.pad, { opacity: 0.9 }).line(E([[42, -46], [49, -51], [57, -43]]), 2.4);
  d.line(E([[14, -55], [34, -49], [47, -34], [56, -20], [59, -6], [61, 10], [72, 26], [52, 30]]), 5);
  // the thumb, from the heel of the paw over the edge of her cheek
  const thumb = [[79, -186.5], [74, -189], [68, -188], [62.5, -186], [59.5, -182], [61.5, -178], [67.5, -177.5], [71.5, -174], [73, -170]];
  d.wash([...thumb, [78, -168]], EAR.fur, { ...flat, shade: 2 }).patch([...thumb, [78, -168]], EAR.fur.dark, { opacity: 0.08 });
  d.line(thumb.slice(0, -1), 3.8);
  return on;
}

/** Pom's eyelids, shown for a moment when she blinks. In the units of her figure. */
function lids() {
  const d = drawing('pom-lids', { day, seed: 40 });
  const H = (pts) => leftwards(onHead(pts));
  for (const ex of [-22, 22]) d.patch(H(d.oval(ex, -15, 21, 21)), FUR.pom).line(H([[ex - 13, -12], [ex, -6], [ex + 13, -12]]), 4);
  return d;
}

// --- the attic, close by the door -------------------------------------------------------------------------------------

/** The room of `attic.mjs`, from so close by that its door fills the wall. The opening, and where the floor begins. */
const DOOR = { left: 54, right: 452, top: 98, floor: 486 };
const sawn = (pts, r = 4) => pts.flatMap((p, i) => [pts.at(i - 1), pts[(i + 1) % pts.length]].flatMap((q, k) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const to = (by) => [p[0] + ((q[0] - p[0]) * by) / l, p[1] + ((q[1] - p[1]) * by) / l];
  const near = [to(Math.min(r, l * 0.3)), ...(l > r * 8 ? [to(r * 3)] : [])];
  return k ? near : near.reverse();
}));

function room() {
  const d = drawing('attic', { day, seed: 1511 });
  const { left, right, top, floor } = DOOR;
  const flat = { under: false, shade: 0, edge: 0.3, bloom: false };
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -20], [620, -20], [620, 76], [300, 76], [-20, 76]], { base: day.gold }, { ...flat, edge: 0, opacity: 0.9 });
  // the wall of planks: a sliver on the left, a strip above the door, and the wall on the right
  const planks = [-14, 94, 214, 330, 450, 532, 618];
  for (let i = 0; i < planks.length - 1; i++) {
    const [a, b] = [planks[i], planks[i + 1]];
    d.wash([[a + 1, 60], [(a + b) / 2, 60], [b - 1, 60], [b - 1, 300], [b - 4, 496], [(a + b) / 2, 499], [a + 2, 496], [a + 4, 300]], { base: day.mauve, dark: day.night }, { ...flat, bloom: i > 3, miss: 4, opacity: 0.72 + (i % 2) * 0.16 });
    if (i !== 1 && i !== 2) d.line([[b, 62], [b + d.jit(3), 280], [b + d.jit(2), 490]], 2.4, 0.45);
  }
  // the cross beam
  d.wash(sawn([[-20, 20], [300, 14], [620, 18], [620, 56], [300, 60], [-20, 62]]), WOOD, { ...flat, under: true, miss: 1.5, shade: 6, edge: 0.45, opacity: 0.94 });
  d.line([[-10, 21], [150, 16], [330, 15], [610, 19]], 4).line([[-10, 62], [160, 58], [340, 61], [610, 56]], 5);
  d.line([[150, 38], [250, 35]], 2, 0.6).line([[420, 40], [486, 37], [530, 40]], 2, 0.6);

  // through the door: a dim wall, and the light that comes up the stairs
  const dim = mix(day.night, day.ink, 0.35);
  d.wash(sawn([[left - 6, top - 8], [right + 6, top - 8], [right + 6, floor], [left - 6, floor]]), { base: dim, dark: day.ink }, { ...flat, under: true, miss: 0, edge: 0.4, opacity: 0.94 });
  for (const x of [126, 188, 250, 312, 372]) d.line([[x, top], [x + 1, 290], [x, floor - 6]], 2.2, 0.5);
  const post = (x) => d.part(sawn([[x, top - 8], [x + 17, top - 8], [x + 17, floor + 3], [x, floor + 3]]), WOOD, { miss: 1.5, shade: 5, edge: 0.4 }, 3.8);
  post(left - 16);
  post(right);
  d.part(sawn([[left - 26, top - 24], [right + 26, top - 25], [right + 26, top - 2], [left - 26, top]]), WOOD, { miss: 1.5, shade: 5, edge: 0.4 }, 3.8);

  // the floor
  d.wash([[-20, 487], [60, 487], [130, 486], [200, 485], [300, 487], [400, 489], [500, 487], [620, 484], [620, 820], [300, 826], [-20, 820]], { base: '#e7bd72', dark: '#7a4a22' }, { ...flat, miss: 3 });
  d.line([[-10, 487], [190, 484], [390, 490], [610, 484]], 3.6, 0.8);
  for (const [a, b] of [[22, -150], [128, 24], [232, 196], [336, 372], [440, 548], [544, 724]]) d.line([[a, 490], [(a + b) / 2 + d.jit(4), 648], [b, 806]], 2.3, 0.45);

  // the door itself, swung into the room: its free edge is nearest to us
  const leaf = (u, v) => {
    const [t, b] = [top - 4 - u * 8, floor + u * 44];
    return [left - 10 + (1 - left + 10) * u, t + (b - t) * v];
  };
  const slab = (u0, v0, u1, v1) => sawn([leaf(u0, v0), leaf(u1, v0), leaf(u1, v1), leaf(u0, v1)]);
  d.patch([leaf(0, 0.99), leaf(1, 0.985), [26, floor + 62], [106, floor + 14]], SHADE, { opacity: 0.3 });
  d.part(slab(0, 0, 1, 1), { base: '#94623c', dark: '#3a1c1c' }, { miss: 1.5, shade: 9, opacity: 0.94, bloom: false }, 4.4);
  for (const u of [0.33, 0.66]) d.line([leaf(u, 0.01), leaf(u, 0.5), leaf(u, 0.99)], 2.4, 0.6);
  for (const v of [0.13, 0.8]) d.part(slab(0.04, v, 0.96, v + 0.07), { base: '#a87245', dark: '#3a1c1c' }, { miss: 1, shade: 3, bloom: false }, 3.2);

  // the latch, at the free edge
  const iron = { base: '#5d6a6c', dark: '#26323f' };
  d.part(slab(0.66, 0.5, 0.88, 0.585), iron, { miss: 0.6, shade: 2, bloom: false }, 2.8);
  d.line([leaf(0.77, 0.53), leaf(0.6, 0.54), leaf(0.4, 0.537)], 5);

  // the roof on both sides
  const roof = { ...flat, miss: 3, edge: 0.5, opacity: 0.86 };
  d.wash([[-30, -30], [70, -30], [106, -14], [62, 60], [4, 150], [-30, 200]], WOOD, roof);
  d.line([[104, -8], [56, 68], [-8, 164]], 6);
  d.wash([[630, -30], [540, -30], [508, -14], [548, 56], [604, 142], [630, 180]], WOOD, roof);
  return d.line([[510, -8], [552, 62], [608, 152]], 6);
}

function oldBags() {
  const d = drawing('old-things', { day, seed: 612 });
  const move = (pts) => pts.map(([x, y]) => [(x - 386) * 1.42 + 478, (y - 546) * 1.42 + 496]);
  d.patch(d.oval(542, 496, 78, 9, 10, 0.05), SHADE, { opacity: 0.3 });
  return bags(d, move), d;
}

function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M566 -10L610 24L610 760Q440 800 230 740Q420 580 468 484Q530 250 566 -10Z', '#ffe58f', 0.34);
  d.beam('M586 -10L610 8L610 700Q480 760 320 730Q470 590 508 484Q560 250 586 -10Z', '#fff6c4', 0.3);
  return d.line([[556, 40], [528, 210], [496, 360]], 2, 0.3, '#b8862a');
}

// --- what Jimmy left behind -------------------------------------------------------------------------------------------

const CLOTH = { base: '#2c747a', dark: '#0f3540' };
const HEM = { base: '#7fb6ab', dark: '#1f5f68' };
/** The four corners of the blanket on the floor: at the back on the left and on the right, and in front on the right and on the left. */
const CORNERS = [[32, 696], [212, 684], [246, 772], [2, 780]];
/** Two soft folds: where they start at the back, how far they slant to the right on the way to the front, how wide and how high. */
const FOLDS = [[0.2, 0.2, 0.05, 11], [0.52, -0.1, 0.055, 9], [0.8, 0.12, 0.04, 6]];
/** A point of the cloth on the page: `u` from left to right, `v` from the back to the front. */
const cloth = (u, v) => {
  const [a, b, c, e] = CORNERS;
  const at = [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (e[k] * (1 - u) + c[k] * u) * v);
  const lift = FOLDS.reduce((sum, [from, slant, wide, high]) => sum + high * (1 - 0.55 * v) * Math.exp(-(((u - from - slant * v) / wide) ** 2) / 2), 0);
  return [at[0] + 4 * Math.sin(v * 7 + u * 2), at[1] - lift + 3 * Math.sin(u * 9 + 1)];
};
/** From one point of the cloth to another, in `n` steps. */
const along = ([u0, v0], [u1, v1], n = 12) => Array.from({ length: n + 1 }, (_, i) => cloth(u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * i) / n));

/** The striped blanket, thrown down flat on the floor, one corner folded over so that its pale back shows. */
function blanket() {
  const d = drawing('blanket', { day, seed: 1247 });
  const [A, B] = [[0.6, 1], [1, 0.3]];
  const back = along([0, 0], [1, 0], 20);
  const right = along([1, 0], B, 3);
  const front = along([0, 1], A, 14);
  const left = along([0, 0], [0, 1], 5);
  const [a, b] = [cloth(...A), cloth(...B)];
  d.wash([...back, ...right.slice(1), ...[...front].reverse(), ...left.slice(1, -1).reverse()], CLOTH, { shade: 7, miss: 0.6, opacity: 0.95 });
  // stripes, from end to end; what lies under the corner is covered by it
  for (const v of [0.2, 0.34, 0.66, 0.8]) d.line(along([0.01, v], [v < 0.3 ? 0.99 : 1 - ((v - 0.3) / 0.7) * 0.4, v], 18), 5.5, 0.95, '#e3b04b');
  // the shade beside each fold, and the fold itself
  for (const [from, slant, wide] of FOLDS) {
    const line = (off, v0, v1) => along([from + slant * v0 + off, v0], [from + slant * v1 + off, v1], 6);
    const end = from > 0.7 ? 0.3 : 0.95;
    d.patch([...line(-wide * 0.3, 0.02, end), ...line(-wide * 2, 0.1, end).reverse()], CLOTH.dark, { opacity: 0.32 });
    d.line(line(-wide * 0.5, 0.05, Math.min(end, 0.62)), 3);
  }
  // the band along the front
  const hem = [...front, ...along([0, 0.9], [0.66, 0.9], 14).reverse()];
  d.wash(hem, HEM, { shade: 0, miss: 0.4, bloom: false }).line(along([0, 0.9], [0.66, 0.9], 14), 2.8);
  d.line(back, 4.4).line(left, 4.4).line(front, 4.4).line(right, 4.4);
  // the corner that is folded over: its shade, the pale back with the stripes showing through, and a round fold
  const tip = [148, 710];
  const corner = [[a[0] - 7, a[1] + 4], [145, 758], [143, 732], tip, [166, 709], [196, 711], [b[0] + 5, b[1] + 1], [217, 736], [188, 759]];
  d.patch([[a[0] - 6, a[1] - 14], [140, 740], [138, 714], [146, 702], [180, 702], [b[0] - 8, b[1] + 2], [180, 740]], CLOTH.dark, { opacity: 0.4 });
  d.part(corner, HEM, { shade: 7, miss: 0.6, opacity: 1 }, 4.4);
  return d.line([[156, 763], [153, 738], [157, 721]], 2.4, 0.7).line([[172, 758], [180, 738], [190, 723]], 4, 0.3, '#e3b04b');
}

const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const HOLLOW = { base: '#b98f55', dark: '#5a3d20' };
/** One piece that lies on its hollow side, as on page 9, one on its back, so that we look into it, and a splinter. */
const CAP = [[-37, 10], [-34, -8], [-24, -23], [-8, -31], [10, -31], [25, -22], [34, -7], [38, 9], [27, 3], [17, 15], [6, 4], [-6, 16], [-16, 4], [-27, 14]];
const DISH = [[-35, -5], [-22, -14], [-15, -8], [-3, -25], [9, -13], [26, -21], [35, 0], [30, 13], [18, 23], [1, 27], [-16, 22], [-28, 11]];
const HOLE = [[-32, -4], [-22, -12], [-15, -6], [-3, -21], [9, -10], [25, -17], [33, 1], [22, 8], [13, 4], [2, 12], [-10, 6], [-20, 8]];
const BIT = [[-12, 6], [-3, -9], [12, -5], [9, 8]];
const BITS = [[CAP, 50, 634, -6, 1], [DISH, 188, 626, -9, 0.95, HOLE], [BIT, 120, 624, 10, 1.1]];
function eggShells() {
  const d = drawing('egg-shells', { day, seed: 40347220 });
  for (const [, x, y, , s] of BITS) d.patch(d.oval(x - 2, y + 15, 36 * s, 7, 10, 0.1), SHADE, { opacity: 0.3 });
  for (const [p, x, y, turn, s, hole] of BITS) {
    const S = place(x, y, turn, s);
    const q = S(p);
    d.wash(q, SHELL, { opacity: 0.86, shade: 11, bloom: false });
    if (hole) d.wash(S(hole), HOLLOW, { under: false, opacity: 0.75, shade: 0, bloom: false }).line([...S(hole), S(hole)[0]], 2.6);
    // edge by edge, so the breaks stay sharp
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], 3.6);
    });
  }
  return d;
}

// --- the basket full of berries ---------------------------------------------------------------------------------------

const RED = { base: '#8c2443', dark: '#35102c' };
const BLUE = { base: '#5747a0', dark: '#1c1a48' };

/** One berry around 0, 0 of `P`: round, with a shade, a glint and a dark little star where the flower was. */
function berry(d, x, y, r, { base, dark }, { turn = 0, leaf = false } = {}) {
  const P = place(x, y, turn, r / 10);
  if (leaf) d.patch(P([[1, -8], [6, -17], [16, -20], [25, -17], [19, -9], [9, -6]]), '#6f9a3c', { line: 2.4 }).line(P([[3, -9], [12, -13], [20, -16]]), 1.8, 0.8);
  d.patch(d.oval(x, y, r, r * 0.97, 9, 0.02), base, { line: 3 });
  d.patch(place(x, y, 0, r / 10)([[-8, -2], [-7.4, 4], [-2, 8.2], [4, 7.6], [0, 4], [-4.4, 0]]), dark, { opacity: 0.55 });
  d.patch(place(x, y, 0, r / 10)(d.oval(3.6, -4.2, 2.7, 2.1, 6)), WHITE, { opacity: 0.92 });
  return d.patch(P([[-6.4, -3.4], [-4.4, -3.8], [-3.6, -5.8], [-2.4, -4], [-0.6, -3.6], [-2, -2.2], [-2.2, -0.4], [-3.8, -1.6], [-5.6, -1.2], [-5, -2.6]]), dark, { sharp: true });
}
/** Where the handle of the basket runs through Tim's fist, from his origin, and how large it is: as on page 12. */
const HANDLE = [-61, -63];
const CARRIED = { scale: 0.86, low: 9 };
/** What lies in it: x, y from the top of the handle, radius, colour, and what else. From the back to the front. */
const [R, V] = [RED, BLUE];
const FULL = [
  [-11, 17, 6, V], [1, 15.5, 6.2, R], [12, 17.5, 6, V],
  [-19, 22, 6, R, { leaf: true, turn: -70 }], [-7, 21.5, 6.4, R], [6, 21, 6.4, V, { leaf: true, turn: 30 }], [18, 22.5, 6, R],
  [-23, 28.5, 5.6, V], [-13, 29, 6.2, V], [-1, 28.5, 6.4, R], [11, 29.5, 6.2, V], [22, 28.5, 5.6, R],
];
function berries() {
  const d = drawing('berries', { day, seed: 903 });
  for (const [x, y, ...rest] of FULL) berry(d, HANDLE[0] + x, HANDLE[1] + y, ...rest);
  return d;
}
const theBasket = basket(drawing('basket', { day, seed: 52 }), ...HANDLE, CARRIED);
/** The same basket again, of which only the front shows (the clip path `front`), over the berries: from its rim down. */
const theFront = basket(drawing('basket-front', { day, seed: 52 }), ...HANDLE, CARRIED);
const FRONT = [[-45, 26], [-30.5, 26], [-27, 29], [-15, 32], [0, 33], [15, 32], [27, 29], [30.5, 26], [45, 26], [45, 80], [-45, 80]].map(([x, y]) => [x + HANDLE[0], y + HANDLE[1]]);

const TIM_FUR = { base: '#8a5030', dark: '#3d1f17' };
/**
 * His right fist over the handle, as on page 12: the back of the paw to us, the fingers down over the outside of the handle and under
 * it, away from us; the forefinger is ahead, on the page right.
 */
function fist() {
  const d = drawing('tim-fist', { day, seed: 4291 });
  const back = [[-76.6, -92], [-77.2, -84], [-78.2, -75], [-78.5, -66], [-77, -58.5], [-72, -56]];
  const front = [[-47.6, -92], [-45.6, -84], [-42.4, -76], [-41.4, -67], [-44, -58.5], [-50, -54.5]];
  const tips = [[-67.2, -60.5], [-65.6, -54.6], [-61.4, -52], [-57, -53.6], [-55.4, -59]];
  const seam = [[-69, -83], [-62, -80.5], [-54.5, -83]];
  d.wash([...front, ...[...tips].reverse(), ...[...back].reverse(), ...seam], TIM_FUR, { shade: 5, miss: 0, edge: 0, bloom: false });
  // a sliver of fur over the hairline that is left where the two washes meet
  d.patch([[-77, -91.5], ...seam, [-48, -91.5], [-54.5, -84], [-62, -81.7], [-69, -84]], TIM_FUR.base, { opacity: 0.45 });
  d.line([...back, tips[0]], 4.4).line(tips, 3.8).line([...front, [-53.6, -55.6], tips[4]], 4.4);
  return d.line([tips[0], [-67.8, -66], [-67, -72]], 3).line([tips[4], [-54.8, -65.5], [-55.4, -72]], 3);
}
const theFist = fist();

const floor = drawing('floor', { day, seed: 88 });
floor.patch([[14, 720], [-4, 786], [60, 792], [150, 786], [196, 778], [232, 744], [226, 716], [120, 712]], SHADE, { opacity: 0.34 });
floor.seed(1834439189);
floor.patch(floor.oval(AT.drawers.x - 4, 790, 138, 11, 12, 0.04), SHADE, { opacity: 0.34 }).hatch(338, 797, 4, 16, -20, 9, 1.8, 0.5);

// --- the page ---------------------------------------------------------------------------------------------------------

const chest = drawers(drawing('drawers', { day, seed: 71 }), 0, 0);
/** What falls outside the page. */
const outside = {
  covers: () =>
    [[-900, -900, -8, 1700], [608, -900, 1500, 1700], [-900, -900, 1500, -8], [-900, 808, 1500, 1700]].map(([l, t, r, b]) => ({ poly: [[l, t], [r, t], [r, b], [l, b]], box: [l, t, r, b] })),
};
/** From back to front, each with its place. */
const STACK = [['room', room(), PAGE], ['bags', oldBags(), PAGE], ['benny', B.figure, AT.benny], ['pom', P.figure, AT.pom], ['ear', cupped(), AT.pom], ['tim', T.figure, AT.tim], ['basket', theBasket, AT.tim], ['front', theFront, AT.tim], ['fist', theFist, AT.tim], ['shells', eggShells(), PAGE], ['blanket', blanket(), PAGE], ['drawers', chest, AT.drawers]];
const out = Object.fromEntries(STACK.map(([name, d, to], i) => [name, d.svg({ attrs: to.attrs ?? '', hiddenBy: [over(outside, PAGE, to), ...STACK.slice(i + 1).filter(([other]) => other !== 'front').map(([, o, from]) => over(o, from, to))] })]));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><clipPath id="front"><path d="M${FRONT.map(([x, y]) => [x * AT.tim.s + AT.tim.x, y * AT.tim.s + AT.tim.y].map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/></clipPath></defs>
<style>
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${out.room}
${out.bags}
${light().svg()}</g>
<g id="midground">${floor.svg()}
${B.shadow.svg(AT.benny)}
${P.shadow.svg(AT.pom)}
${T.shadow.svg(AT.tim)}</g>
<g id="subject">
<!-- benny, pom, tim: poses of this page; tim's face from characters/tim-surprised.svg -->
${out.benny}
${out.pom}
${out.ear}
${lids().svg({ attrs: `class="blink" ${AT.pom.attrs}` })}
${out.tim}
${out.basket}
${berries().svg({ attrs: AT.tim.attrs })}
<g clip-path="url(#front)">${out.front}</g>
${out.fist}
${out.shells}
${out.blanket}
${out.drawers}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
if (process.env.SIZES) for (const [n, s] of Object.entries(out)) console.log(n, (s.length / 1024).toFixed(1));
