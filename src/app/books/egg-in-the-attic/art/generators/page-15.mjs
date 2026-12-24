// Page 15 of egg-in-the-attic: the attic is empty. The drawer stands open, the striped blanket lies in a heap, pieces of the
// egg around it. The bears have just come in through the attic door. Tim has let go of the basket: it lies on its side and the
// berries roll towards us. Benny has a paw on his head. Pom does not look at the drawer: she listens to the stairs. Two
// berries roll on a little, Pom blinks.
//
// Pose spec. All three stand in the opening of the attic door, just over the threshold, at the same scale, Tim a step ahead; toes
// ahead, weight on both feet.
// Pom:   page left. Body 3/4 to the page left, to the stairs, head from the front and tilted to the page left, as in `listen`.
//        Her right arm, far, page left: elbow out, forearm up; the paw cupped behind her right ear (`cupped` below), the palm to
//        us: three fingers together, up and curved forward, outside and above the ear; the thumb on the page right, low, on her cheek
//        under the ear. Her left arm, near, page right: `rest`, hanging, back view, no thumb shown. Gaze: aside to the page left.
// Benny: the middle. Body and head from the front. His left arm, page right: the arm of page 10, elbow out, forearm up and in;
//        `cup`, the paw on the side of his head, so the back to us, fingers up and in, thumb on the page right. His right arm, page left:
//        `rest`, hanging, back view, no thumb shown. Gaze: down to the page right, at the drawer.
// Tim:   page right. Body and head 3/4 to the page right. Both arms flung out and down, elbows a little bent, both paws `open`: they have
//        just let go of the basket. The palms to us, the fingers down and outwards, the thumbs above them, on the outside: his right
//        paw, near, on the page left, his left paw, far, on the page right. Gaze: down to the page right, at the drawer.
// What lies over what: Pom and Tim stand a little in front of Benny. Benny's paw lies over his head. Pom's paw lies behind her ear, its
// thumb over her cheek.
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
  pom: at(148, 516, SIZE),
  benny: at(253, 508, SIZE),
  tim: at(391, 526, SIZE),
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
  far: { paw: [80, -186], elbow: [73, -157], lift: [6, -13], claws: false },
  legs: { near: { foot: [-24, 3] }, far: { foot: [25, -3] } },
  head: { at: [0, -193], tilt: 22, view: 'front' }, face: listening,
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

const DROP = {
  view: 'quarter', lean: 5,
  near: { paw: [-60, -76], bend: 1, hand: 'open', thumb: 1, palm: true },
  far: { paw: [106, -97], bend: 1, hand: 'open', thumb: 1, palm: true },
  legs: { near: { foot: [-24, 3] }, far: { foot: [30, -3] } },
  head: { at: [6, -226], tilt: 4 }, face: 'surprised',
};

const T = tim(DROP, { day, id: 'tim' });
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
 * Her right paw, cupped behind her ear, in one form with the forearm. It goes over the figure: the paw over the end of the arm of
 * the rig, then her ear once more, then the thumb over her cheek. x is the page left, as in her pose.
 */
const EAR = { fur: { base: FUR.pom, dark: '#8a5228' }, pad: '#fbe6bd' };
function cupped() {
  const on = drawing('pom-ear', { day, seed: 6471 });
  const d = mapped(on, ([x, y]) => [-x, y]);
  const flat = { miss: 0, edge: 0, bloom: false };
  // from the elbow up the outside, over the little finger, the middle finger and the forefinger, down behind the ear
  const outside = [[86, -144.5], [91, -153], [92.5, -164], [94, -176], [99, -187], [105, -199], [109, -212], [111, -226]];
  const little = [[111, -226], [109, -235], [102, -236.5], [98.5, -230]];
  const middle = [[99.5, -233], [99, -243], [93, -249.5], [86, -247], [84.5, -240]];
  const fore = [[86, -243], [82, -251], [74, -253.5], [68, -248], [68, -238]];
  const inside = [[60, -222], [58, -200], [59, -184], [56, -170], [57, -156], [66, -146]];
  d.wash([...outside, ...little.slice(1), ...middle.slice(1), ...fore.slice(1), ...inside], EAR.fur, { ...flat, shade: 4 });
  d.patch([[84, -232], [97, -226], [100, -212], [94, -199], [84, -194], [76, -200], [74, -220]], EAR.pad, { opacity: 0.8 });
  // the shade of the ear on the palm
  d.patch([[72, -232], [80, -233], [86, -223], [87, -210], [81, -197], [72, -194], [66, -204], [66, -222]], EAR.fur.dark, { opacity: 0.4 });
  d.line([...outside, ...little.slice(1)], 4.4).line(middle, 4.2).line(fore, 4.2);
  d.line([[98.5, -231], [97, -225], [96.5, -219]], 2.8).line([[84.5, -241], [83.5, -234], [84, -228]], 2.8);
  // her ear, as in bear-head.mjs: what sticks out of the head, then the line of the head along it and down to her cheek
  const E = (pts) => onHead(pts);
  const arc = [[25, -52], [28, -59], [35, -64.5], [45, -66.5], [56, -63], [64, -54], [66, -44], [63, -33], [57, -26]];
  d.wash(E([...arc, [47, -33], [34, -48]]), EAR.fur, { ...flat, shade: 6 }).line(E(arc), 4.8);
  d.patch(E([[40, -47], [42, -54], [48, -56], [54, -52], [56, -44], [54, -36], [50, -35]]), EAR.pad, { opacity: 0.9 }).line(E([[42, -46], [49, -51], [57, -43]]), 2.4);
  d.line(E([[14, -55], [34, -49], [47, -34], [56, -20], [59, -6], [61, 10], [72, 26], [52, 30]]), 5);
  // the thumb, from the heel of the paw over the edge of her cheek
  const thumb = [[84, -183], [79, -191], [71, -197], [62, -197.5], [57, -192], [60.5, -186], [67, -182], [70, -175], [71, -166]];
  d.wash([...thumb, [80, -164]], EAR.fur, { ...flat, shade: 3 });
  d.line(thumb, 4.2);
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

// --- the basket and the berries ---------------------------------------------------------------------------------------

const BASKET = { x: 238, y: 668, turn: -112 };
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
const [R, V] = [RED, BLUE];
/** x, y, radius, colour, and what else: from the mouth of the basket towards us, larger as they come closer. */
const TRAIL = [
  [279, 652, 8.5, V], [271, 668, 8.5, R], [286, 670, 8.5, R], [262, 684, 9, V, { leaf: true, turn: -70 }],
  [238, 700, 9, V], [276, 692, 9.5, R], [296, 704, 9, V], [318, 712, 9, R],
  [250, 714, 10, R], [274, 722, 10, V, { leaf: true, turn: 10 }], [298, 730, 10, R],
  [262, 746, 10.5, V], [318, 748, 10.5, V], [286, 762, 11, R, { leaf: true, turn: -20 }],
];
const ROLLING = [[324, 778, 11.5, R], [258, 780, 12, V]];
function berries() {
  const d = drawing('berries', { day, seed: 903 });
  for (const [x, y, r] of [...TRAIL, ...ROLLING]) d.patch(d.oval(x - 2, y + r * 0.86, r * 1.15, r * 0.34, 8, 0.05), SHADE, { opacity: 0.32 });
  for (const b of TRAIL) berry(d, ...b);
  return d;
}
const rolling = () => ROLLING.map(([x, y, ...rest], i) => ({ x, y, d: berry(drawing(`rolling-${i + 1}`, { day, seed: 910 + i }), 0, 0, ...rest) }));

const theBasket = basket(drawing('basket', { day, seed: 52 }), BASKET.x, BASKET.y, { turn: BASKET.turn, scale: 1.12, low: 4 });

const floor = drawing('floor', { day, seed: 88 });
floor.patch([[14, 720], [-4, 786], [60, 792], [150, 786], [196, 778], [232, 744], [226, 716], [120, 712]], SHADE, { opacity: 0.34 });
floor.patch(floor.oval(300, 682, 52, 9, 12, 0.05), SHADE, { opacity: 0.34 }).hatch(318, 690, 4, 16, -20, 8, 1.8, 0.5);
floor.patch(floor.oval(AT.drawers.x - 4, 790, 138, 11, 12, 0.04), SHADE, { opacity: 0.34 }).hatch(338, 797, 4, 16, -20, 9, 1.8, 0.5);

// --- the page ---------------------------------------------------------------------------------------------------------

const chest = drawers(drawing('drawers', { day, seed: 71 }), 0, 0);
/** What falls outside the page. */
const outside = {
  covers: () =>
    [[-900, -900, -8, 1700], [608, -900, 1500, 1700], [-900, -900, 1500, -8], [-900, 808, 1500, 1700]].map(([l, t, r, b]) => ({ poly: [[l, t], [r, t], [r, b], [l, b]], box: [l, t, r, b] })),
};
/** From back to front, each with its place. */
const STACK = [['room', room(), PAGE], ['bags', oldBags(), PAGE], ['benny', B.figure, AT.benny], ['pom', P.figure, AT.pom], ['ear', cupped(), AT.pom], ['tim', T.figure, AT.tim], ['shells', eggShells(), PAGE], ['blanket', blanket(), PAGE], ['basket', theBasket, PAGE], ['drawers', chest, AT.drawers]];
const out = Object.fromEntries(STACK.map(([name, d, to], i) => [name, d.svg({ attrs: to.attrs ?? '', hiddenBy: [over(outside, PAGE, to), ...STACK.slice(i + 1).map(([, o, from]) => over(o, from, to))] })]));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
.roll { transform-box: fill-box; transform-origin: 50% 50%; animation: roll 3.6s ease-in-out infinite alternate; }
.roll.late { animation-duration: 4.4s; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@keyframes roll { from { transform: translate(0px, 0px) rotate(0deg); } to { transform: translate(-7px, 2px) rotate(-36deg); } }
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
${out.shells}
${out.blanket}
${out.drawers}
${out.basket}
${berries().svg()}
${rolling().map(({ x, y, d }, i) => `<g transform="translate(${x} ${y})">${d.svg({ attrs: `class="roll${i ? ' late' : ''}"` })}</g>`).join('\n')}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
if (process.env.SIZES) for (const [n, s] of Object.entries(out)) console.log(n, (s.length / 1024).toFixed(1));
