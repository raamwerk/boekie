// Page 7 of egg-in-the-attic: *Krak.* Close by: the egg in its nest with one big jagged crack, warm light coming out of it, and
// the three bears around it, who hold their breath. No movement strokes. Of what is inside nothing shows but light, which
// breathes a little.
//
// A close-up: Tim is SIZE times his sheet, Pom and Benny NEAR times, against 1.16 on the cover. The lines do not grow along:
// points are enlarged before they are drawn, and only LINE enlarges the pen. tim(), benny() and pom() draw at their own size
// with a pen that grows along, so the three are built here from the shared rig (`bearHead`, `bearBody`), with the colours,
// frames, clothes and drawing order of tim.mjs, benny.mjs and pom.mjs, for the views on this page.
//
// Pose spec. The near side is on the side of the page edge for Pom and Benny.
// Tim:   behind the egg, front view, upright; head from the front, tilted a little to the egg, chin behind its tip. His
//        right shoulder and arm (page left) hang down beside the egg, as in his pose `front`, a little closer to him; the elbow and the
//        paw are behind Pom. His left side is behind the egg. Gaze: down, page right, at the crack. Big eyes.
// Pom:   standing page left of the egg, in front of it; body and head 3/4 to the page right, leaning to it. Her left arm, far,
//        reaches ahead: elbow down, paw flat on the shell, `open`, back view, fingers up and to the page right, thumb page
//        right, below, as in `listen`. Her right arm, near, hangs, `rest`, back view, no thumb shown; the page cuts it off.
//        Gaze: page right, at the crack. Happy.
// Benny: standing page right of the egg, in front of it; body and head 3/4 to the page left, upright. Facing left his near
//        arm is his left one. Left paw, near: `rest`, back view, against his cheek and jaw, elbow down and out. Right paw, far:
//        `rest`, back view, at the front corner of his mouth, over the edge of the muzzle; the upper arm comes out from behind the
//        chest and the loose strap, elbow down and to the page left, forearm straight up. Both closed, no thumbs shown. Gaze:
//        page left, at the crack. Frightened.
import { writeFileSync } from 'node:fs';
import { attic } from '../../../../series/three-bears/art/generators/attic.mjs';
import { bearHead } from '../../../../series/three-bears/art/generators/bear-head.mjs';
import { bearBody, contact, mapped } from '../../../../series/three-bears/art/generators/bear.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { eggOutline, shell } from './egg.mjs';

const OUT = process.argv[2] ?? new URL('../page-07.svg', import.meta.url);
const day = DAY.afternoon;

/** The light: the two planes of `beam()`, with the brighter one for the inside of the crack. */
const GLOW = '#ffe58f';
const BRIGHT = '#fff6c4';

const SIZE = 1.8;
/** How much thicker the pen is than on the sheets; on the cover it is 1.16. */
const LINE = 1.25;
const ZOOM = SIZE / LINE;
/** Pom and Benny, a little smaller than Tim to leave room for their bodies. */
const NEAR = 1.7;
const SHADE = '#4a2a1c';

// --- the setting -----------------------------------------------------------------------------------------------------

/**
 * The room is a little darker than the light from the egg: the gable and the planks a step deeper, without a veil over them, so
 * that the colours stay clear.
 */
const quiet = { ...day, paper: '#efd9a8', cream: '#f0d49a', mist: mix(day.mist, day.teal, 0.4) };

const BLANKET = { base: '#2c747a', dark: '#0f3540' };
const pillow = (d, p, base, dark) => d.part(p, { base, dark }, { shade: 16 }, 5);

/** The cushions that lie flat under the egg, on the floor, and stick out from under the blanket. */
function nest() {
  const d = drawing('nest', { day, seed: 236823253 });
  d.patch(d.oval(300, 780, 330, 20, 12, 0.05), SHADE, { opacity: 0.3 });
  pillow(d, [[300, 706], [390, 694], [500, 704], [610, 688], [626, 730], [604, 778], [500, 770], [390, 782], [296, 770], [286, 736]], day.ochre, '#8a5a1c');
  pillow(d, [[96, 712], [190, 702], [270, 716], [342, 704], [356, 744], [344, 788], [260, 780], [170, 792], [98, 784], [84, 748]], '#f1d9a0', '#9a6a24');
  d.line([[334, 712], [318, 726], [314, 742]], 3, 0.8).line([[372, 772], [380, 758], [394, 750]], 3, 0.8);
  return d;
}

/** The striped blanket, tucked in around the foot of the egg, its edge turned over: as on page 6. */
function blanket() {
  const d = drawing('blanket', { day, seed: 1247 });
  const top = [[78, 598], [128, 632], [196, 662], [276, 670], [356, 652], [430, 614], [496, 560]];
  d.part([...top, [530, 600], [544, 670], [532, 716], [456, 728], [372, 718], [290, 746], [206, 728], [120, 748], [44, 726], [52, 670]], BLANKET, { shade: 18 }, 5);
  for (const s of [38, 57]) d.line([[62, 604 + s], [180, 658 + s], [276, 670 + s], [380, 642 + s], [460, 596 + s], [530, 548 + s * 1.3]], 8, 0.9, day.ochre);
  // the light of the crack on it
  d.patch([[196, 690], [276, 700], [350, 684], [384, 694], [352, 716], [282, 734], [212, 716]], GLOW, { opacity: 0.3 });
  d.part([...top, [510, 588], [440, 642], [360, 682], [276, 702], [190, 692], [118, 660], [66, 622]], { base: '#7fb6ab', dark: day.deep }, { shade: 6 }, 4.6);
  return d;
}

// --- the egg ---------------------------------------------------------------------------------------------------------

/** The egg with everything on it: 7 % smaller than the points below are written, with its tip at the same height. */
const small = (pts) => pts.map(([x, y]) => [292 + (x - 305) * 0.93, 239 + (y - 239) * 0.93]);
const WHOLE = eggOutline(305, 490, { size: 1.9, turn: 3 });
const EGG = small(WHOLE);

/**
 * The crack, a break in a shell and not a zigzag: long and short pieces, edges that do not follow each other, widest in the
 * middle, running out above and below into thin cracks. Both edges from the upper end down.
 */
const LEFT = small([[362, 328], [350, 340], [347, 353], [331, 369], [335, 378], [306, 412], [318, 437], [290, 455], [287, 466], [279, 491], [301, 505], [289, 521], [291, 541], [284, 552], [294, 564], [296, 580]]);
const RIGHT = small([[362, 328], [367, 346], [353, 361], [357, 370], [350, 381], [379, 385], [387, 406], [373, 431], [364, 450], [338, 470], [342, 481], [334, 497], [321, 504], [326, 521], [305, 545], [308, 556], [296, 580]]);
/** How far the thickness of the shell shows along the left edge, for each of its points. */
const THICK = [0, 4, 7, 6, 9, 13, 9, 12, 9, 12, 8, 10, 7, 8, 5, 0];
/** Thin cracks that run on into the shell from the corners of the big one. */
const FINE = [
  [[361, 334], [366, 312], [359, 301], [367, 282]],
  [[296, 573], [290, 594], [296, 607], [287, 632]],
  [[306, 412], [283, 405], [262, 415], [238, 400], [229, 404]],
  [[262, 415], [255, 432]],
  [[279, 491], [260, 495], [249, 513], [224, 519]],
  [[347, 353], [329, 342], [324, 327]],
  [[373, 431], [386, 439], [389, 450]],
  [[342, 481], [363, 493], [366, 512], [382, 523]],
  [[326, 521], [341, 539], [338, 554]],
].map(small);
/** A small piece of shell, pushed loose at the widest part. It still lies half on the edge it came from. */
const SHARD = small([[351, 397], [372, 391], [390, 377], [398, 394], [380, 424], [371, 409]]);
/** The colour of the broken edge. */
const EDGE = mix(day.ochre, '#8a6a3a', 0.35);
/** The light inside: the brightest plane on the page. */
const INSIDE = mix(BRIGHT, WHITE, 0.6);
/** A stroke that keeps the corners of a break sharp. */
const jagged = (pts) => [...pts.slice(1).flatMap((b, i) => [0, 0.12, 0.5, 0.88].map((t) => [pts[i][0] + (b[0] - pts[i][0]) * t, pts[i][1] + (b[1] - pts[i][1]) * t])), pts.at(-1)];

/** The plane of light close around the crack. */
const HALO = small([[368, 290], [386, 340], [404, 384], [398, 428], [386, 470], [366, 520], [334, 566], [300, 618], [272, 584], [256, 532], [254, 480], [276, 424], [304, 378], [332, 330]]);

function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG, { shade: 44, line: 6.6 });
  // away from the crack the shell is in the half-light of the attic
  d.patch(small(WHOLE.map(([x, y]) => [305 + (x - 305) * 0.965, 490 + (y - 490) * 0.97])), '#d79a4a', { opacity: 0.24 });
  // the light on the shell, in planes around the crack
  d.patch(small([[366, 262], [420, 318], [446, 392], [440, 462], [404, 520], [378, 600], [318, 660], [252, 668], [196, 610], [172, 530], [182, 440], [226, 370], [286, 318]]), GLOW, { opacity: 0.5 });
  // deeper right around the crack, so that the light inside is the lightest
  d.patch(HALO, day.ochre, { opacity: 0.32 });
  return d;
}

function crack() {
  const d = drawing('crack', { day, seed: 911 });
  for (const pts of FINE) {
    d.line(jagged(pts), 3.2);
    // stronger where it leaves the big crack
    if (pts.length === 5) d.line(jagged(pts.slice(0, 2)), 4.4);
  }
  d.patch([...LEFT, ...[...RIGHT].reverse()], INSIDE, { sharp: true });
  const inner = LEFT.map(([x, y], i) => [x + THICK[i], y + THICK[i] * (i % 2 ? 0.5 : 0.15)]);
  d.patch([...LEFT, ...[...inner].reverse()], EDGE, { sharp: true });
  d.line(jagged(inner.slice(1, -1)), 2, 0.7);
  for (const [edge, w] of [[LEFT.slice(0, 6), 4.4], [LEFT.slice(5, 10), 4.8], [LEFT.slice(9), 4.4], [RIGHT.slice(0, 6), 4.2], [RIGHT.slice(5, 11), 5], [RIGHT.slice(10), 4.2]]) d.line(jagged(edge), w);
  // the loose piece: its own thickness below, then the shell
  d.patch(SHARD.map(([x, y]) => [x - 3, y + 4]), EDGE, { sharp: true, line: 2.6 });
  d.patch(SHARD, '#f4e4bd', { sharp: true, line: 2.8 });
  return d;
}

/** Where a line from the crack to a point off the page reaches the edge of the shell, just inside its outline. */
function rim([ax, ay], [bx, by]) {
  const inside = ([x, y]) => EGG.reduce((hit, [xi, yi], i) => {
    const [xj, yj] = EGG.at(i - 1);
    return yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !hit : hit;
  }, false);
  let t = 0;
  while (inside([ax + (bx - ax) * (t + 0.012), ay + (by - ay) * (t + 0.012)])) t += 0.005;
  return [ax + (bx - ax) * t, ay + (by - ay) * t];
}

/** The light fans out of the crack into the room: up past Tim, and between Tim and Pom. Each fan: where it starts, two rays, and two brighter ones within. */
const FANS = [
  { from: small([[342, 400]])[0], wide: [[436, -10], [566, -10]], bright: [[470, -10], [534, -10]] },
  { from: small([[292, 460]])[0], wide: [[-10, 236], [-10, 404]], bright: [[-10, 276], [-10, 350]] },
];
const plane = (...pts) => `M${pts.map((p) => p.map(Math.round).join(' ')).join('L')}Z`;

/** The fans in the room, behind the bears and the egg, so that the ink of the figures stays dark. */
function rays() {
  const d = drawing('rays', { day });
  for (const { from, wide, bright } of FANS) d.beam(plane(from, ...wide), GLOW, 0.4).beam(plane(from, ...bright), BRIGHT, 0.4);
  return d;
}

/** The same light on the shell. It comes over the egg and under the crack; without it the shell is complete. */
function glow() {
  const d = drawing('glow', { day });
  for (const { from, wide } of FANS) {
    const [a, b] = wide.map((p) => rim(from, p));
    d.patch([from, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], BRIGHT, { sharp: true, opacity: 0.4 });
  }
  return d.patch(HALO, GLOW, { opacity: 0.5 });
}

// --- the bears -------------------------------------------------------------------------------------------------------

/** A drawing whose points are enlarged and whose pen is not. */
const zoomed = (id, seed, zoom = ZOOM) => {
  const d = drawing(id, { day, seed });
  return { d, page: mapped(d, ([x, y]) => [x * zoom, y * zoom]) };
};

/** The lines beside the muzzle that the light falls on, as in bear-head.mjs. */
const MUZZLE_LINES = {
  front: [[[31, 23], [24, 43], [8, 49]]],
  quarter: [[[8, 30], [14, 11], [28, 2]], [[13, 41], [22, 49], [34, 51]]],
};

/**
 * A head: `glow` are the planes where the light of the crack falls on the fur, in the coordinates of the head,
 * and `face` draws on top of them.
 */
function head(b, colors, { glow, face, ...look }) {
  const { at, tilt, scale = 1 } = look;
  const T = place(...b.bend([at[0] + b.sway(at[1] + 40) - b.sway(at[1]), at[1]]), tilt, scale);
  const draw = Object.assign((f) => {
    for (const [pts, color, opacity] of glow) b.page.patch(T(pts), color, { opacity });
    // the lines of the muzzle once more, dark on top of the light
    for (const l of MUZZLE_LINES[b.view]) b.page.line(T(l), 2.8);
    face(f);
  }, { jaw: face.jaw });
  bearHead(b, colors, { ...look, face: draw, day });
}
const TIM = {
  colors: { fur: { base: '#8a5030', dark: '#3d1f17' }, muzzle: { base: '#e6bd88', dark: '#3d1f17' } },
  cloth: { base: '#4a76c0', dark: '#1f2c62' },
  frame: {
    neck: [21, -173], top: [43, -166], joint: [49, -147], side: [[47, -118], [43, -96], [40, -82]], base: -76,
    arm: [42, 46], r: [18, 15.5, 14.5, 16.5],
    profile: [[-173, 21, 15, 19], [-166, 41, 24, 28], [-150, 46, 32, 34], [-118, 47, 40, 35], [-96, 44, 42, 34], [-70, 45, 40, 37], [-48, 42, 32, 32]],
    hip: [23, -60], leg: [18, 15, 13], cloth: [24, 21.5, 19], foot: 20, stance: 28, pad: '#e6bd88',
  },
  bib: [[-35, -97], [-32, -116], [-29, -141], [-21, -143], [0, -142], [21, -143], [29, -141], [32, -116], [35, -97]],
};

/** What is that? The biggest eyes, down on the crack, the mouth forgotten: a small round hole. */
const amazed = Object.assign(
  (f) => {
    f.eyes({ y: -16, r: 17.5, pupil: 7, look: [4, 7] });
    f.brow(-1, [[-35, -40], [-25, -45], [-12, -44]], 4).brow(1, [[12, -44.5], [25, -46], [35, -41]], 4);
    f.nose();
    f.open([[-7, 33], [0, 31.5], [7, 33], [8, 39], [0, 43.5], [-8, 39]], undefined, { line: 3.4 });
  },
  { jaw: 0 },
);

function tim() {
  const { d, page } = zoomed('tim', 4201);
  const hang = { paw: [-68, -62], bend: 1 };
  const b = bearBody(page, TIM.colors.fur, TIM.frame, { left: hang, right: { ...hang, paw: [68, -62] } });
  b.torso();
  b.d.part(TIM.bib, TIM.cloth, {}, 4.6);
  for (const s of [1, -1]) b.strap(s, TIM.cloth, [s * 23.5, -135]);
  d.seed(4221);
  head(b, TIM.colors, {
    at: [0, -227], tilt: 5, face: amazed,
    glow: [
      [[[-34, 47], [-18, 46], [2, 46], [18, 38], [31, 25], [40, 13], [52, 7], [60, 12], [65, 23], [50, 27], [39, 43], [15, 53.5], [-15, 53.5]], day.ochre, 0.5],
      [[[-10, 53], [10, 49], [27, 38], [40, 24], [54, 17], [63, 23], [49, 26], [38, 42], [15, 53]], BRIGHT, 0.42],
    ],
  });
  return d;
}

const CREAM = '#fbeccb';
function button(d, [x, y], [r, eye], line) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line });
  d.blot(d.oval(x, y, eye, eye, 5));
}
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Benny, from benny.mjs: colours, frame, and his clothes in 3/4. */
const BENNY = {
  colors: { fur: { base: '#b8662e', dark: '#62301a' }, muzzle: { base: '#f3d29e', dark: '#62301a' } },
  cloth: { base: '#7c9e3a', dark: '#2f461a' }, inside: { base: '#c8da8c', dark: '#2f461a' },
  frame: {
    neck: [22, -157], top: [48, -149], joint: [56, -130], side: [[50, -102], [48, -88], [46, -80]], base: -72,
    arm: [44, 47], r: [19, 16.5, 15.5, 17.5],
    profile: [[-157, 22, 16, 20], [-149, 46, 27, 30], [-134, 52, 36, 36], [-104, 53, 45, 37], [-90, 52, 47, 36], [-66, 54, 46, 40], [-46, 50, 38, 36]],
    hip: [33, -62], leg: [18, 13, 14], cloth: [25, 24, 22.5], foot: 22, stance: 42, pad: '#f3d29e',
  },
  bib: [[-45, -95], [-36, -101], [-31, -114], [-14, -117], [3, -124], [21, -130], [31, -128], [34, -112], [38, -98], [46, -95]],
  flap: [[-32, -115], [-14, -117.5], [3, -124], [-7, -105], [-21, -95]],
};

/** A turn-up around the end of a trouser leg, as in benny.mjs. */
function rollUp(g, leg) {
  const [l, r] = [leg.left[2], leg.right[2]];
  const wide = Math.hypot(r[0] - l[0], r[1] - l[1]);
  const n = [(r[0] - l[0]) / wide, (r[1] - l[1]) / wide];
  const at = (p, a, down) => [p[0] + n[0] * a + leg.down[0] * down, p[1] + n[1] * a + leg.down[1] * down];
  const m = mid(l, r);
  g.part([at(l, -3, -6.5), at(m, 0, -3.5), at(r, 3, -6.5), at(r, 5.5, 0), at(r, 3, 6.5), at(m, 0, 10), at(l, -3, 6.5), at(l, -5.5, 0)], BENNY.inside, { shade: 6, miss: 1, bloom: false }, 4);
}

/** Trousers, bib and the flopped corner on his own right. */
function bennyTrousers(b) {
  const { d } = b;
  const bib = b.wrap(BENNY.bib, 1);
  if (b.own < 0) bib.reverse();
  const legs = b.trousers(BENNY.cloth, { top: bib, to: 0.5, bare: true });
  const [wl, wr] = [b.rim(-1, -92, 1.4), b.rim(1, -92, 1.4)];
  d.line([...bib.slice(4), wr], 4.2).line([...bib.slice(0, 6).reverse(), wl], 4.2);
  d.line(b.wrap([[-50, -91], [-22, -86], [0, -85], [24, -87], [50, -91]], 2), 2.6);
  const flap = b.wrap(BENNY.flap, 2);
  d.wash(flap, BENNY.inside, { miss: 1, shade: 5, bloom: false, opacity: 0.95 }).outline(flap, 3.2);
  for (const leg of [legs.far, legs.near]) rollUp(d, leg);
  // the patch on his own left knee
  const own = b.own < 0 ? legs.near : legs.far;
  const [x, y] = mid(own.left[1], own.right[1], 0.6);
  const turn = (Math.atan2(-own.down[0], own.down[1]) * 180) / Math.PI;
  const P = (pts) => place(x - own.down[0] * 4, y - own.down[1] * 4, turn - 6, 0.88)(pts.map(([px, py]) => [px * 0.85, py]));
  d.seed(5313);
  d.patch(P([[-13, -11], [13, -12], [14, 11], [-12, 13]]), day.ochre, { sharp: true, line: 2.8 });
  for (const pts of [[[-8, -16], [-6, -8]], [[6, -16], [7, -8]], [[9, -2], [18, -1]], [[-17, 4], [-8, 3]], [[-2, 9], [-3, 17]]]) d.line(P(pts), 2);
}

/** The strap on his own left is buttoned; the one on his own right hangs loose, with its ochre end. */
function bennyStraps(b) {
  const { d } = b;
  const right = -b.own;
  const [at] = b.wrap([[25, -123]], 1);
  b.strap(-right, BENNY.cloth, at);
  button(d, at, [5.5, 1.5], 2.6);
  const [one, two, end] = b.wrap([[-39, -130], [-38, -113], [-33, -96]], 2);
  b.strap(right, BENNY.cloth, end, { via: [one, two] });
  d.patch(place(...end, 14 * right)([[-7, -5], [7, -5], [7, 7], [-7, 7]]), day.ochre, { sharp: true, line: 2.4 });
  d.line([[end[0] - 3, end[1] + 1], [end[0] + 3, end[1] + 1.5]], 2.2);
}

/** Broken! Eyes at their widest with small pupils, the brows up in the middle, teeth clenched, corners of the mouth down. */
function frightened(f) {
  f.eyes({ y: -16, r: 17, pupil: 5.4, look: [6.5, 2] });
  f.brow(-1, [[-38, -38], [-27, -46], [-13, -51]], 4.6).brow(1, [[1, -47.5], [9, -45], [16, -39]], 4);
  f.nose();
  f.open([[-19, 45], [-13, 35], [0, 31], [12, 34], [20, 43], [10, 45], [0, 43], [-9, 46]], undefined, { teeth: [[-15, 43], [-10, 35.5], [0, 33], [10, 35.5], [16, 42], [9, 43], [0, 41], [-9, 44]] });
  f.line([[-5, 33.5], [-5, 43]], 2).line([[5, 34], [5, 43]], 2);
}

/** Points as he faces right; `facing` turns him around. */
const BENNY_POSE = {
  view: 'quarter', facing: 'left',
  near: { paw: [-13, -157], elbow: [-54, -112], front: true }, far: { paw: [83, -157], elbow: [83, -108] },
  legs: { near: { knee: 0 }, far: { knee: 2 } },
};
const BENNY_HEAD = { at: [6, -210], tilt: 5, scale: 1.02 };

/**
 * The side of the far paw that lies over the edge of the muzzle. The whole arm is already there, in one form behind the trunk and
 * the head; this only brings its inner edge to the front, from the bend of the elbow to the tip, in the same colour.
 */
function farPaw(b) {
  const { fur } = BENNY.colors;
  const arm = b.sleeve(1, { to: 0.4 });
  const crease = arm.lines[2][1];
  const [, ...edge] = arm.foreLines[0];
  const [x, y] = arm.paw;
  b.d.patch([...edge, [x - 1, y - 10], [x + 1, y + 4], [x - 6, y + 20]], mix(mix(fur.base, day.paper, 0.14), fur.dark, 0.12));
  // the line between the fingers on that side, as in `claws` of the rig
  b.d.line([crease, ...edge], 4.6).line([[x - 6, y - 9], [x - 6, y - 16]], 2.4);
}

function benny() {
  const { d, page } = zoomed('benny', 5201, NEAR / LINE);
  const b = bearBody(page, BENNY.colors.fur, BENNY.frame, BENNY_POSE);
  b.back();
  // The hand's variation goes on from a fixed place, so that a change to this arm leaves the rest of him as it is.
  d.seed(1026021780);
  b.torso();
  bennyTrousers(b);
  b.near();
  bennyStraps(b);
  d.seed(5299);
  head(b, BENNY.colors, {
    ...BENNY_HEAD, face: frightened,
    glow: [
      [[[36, -44], [51, -25], [55, -8], [60, 6], [67, 19], [65, 33], [54, 45], [32, 54], [8, 54], [22, 40], [16, 20], [22, 0], [20, -26]], GLOW, 0.4],
      [[[48, -28], [55, -8], [60, 6], [67, 19], [65, 33], [54, 45], [36, 52], [50, 34], [54, 18], [47, 0]], BRIGHT, 0.5],
    ],
  });
  farPaw(b);
  d.seed(858283122);
  b.frontArms();
  return { figure: d, ground: b.ground() };
}

/** Pom, from pom.mjs: colours, frame, and her clothes in 3/4. */
const POM = {
  colors: { fur: { base: '#d8a05c', dark: '#8a5228' }, muzzle: { base: '#fbe6bd', dark: '#8a5228' } },
  cloth: { base: '#a87fce', dark: '#40215f' }, inside: { base: '#dcc6ee', dark: '#40215f' }, clover: { base: '#6aa844', dark: '#1f4a22' },
  frame: {
    neck: [17, -145], top: [34, -140], joint: [39, -125.5], side: [[31, -104], [32, -92], [31, -82]], flank: false, base: -76,
    arm: [32, 36], r: [14, 12.5, 11.5, 13],
    profile: [[-145, 17, 12, 15], [-140, 32, 19, 22], [-126, 36, 26, 27], [-104, 33, 30, 26], [-86, 34, 33, 28], [-66, 38, 34, 32], [-54, 36, 30, 30]],
    hip: [19, -62], leg: [6, 11.5, 10], cloth: [23, 24, 15], foot: 17, stance: 22, pad: '#fbe6bd',
  },
  bib: [[-33, -86], [-29, -103], [-25, -121], [-12, -124], [0, -125], [12, -124], [25, -121], [29, -103], [33, -86]],
};

/** The big pocket, with the three-leaf clover in it. */
function pomPocket(d, b) {
  const W = (pts) => b.wrap(pts, 2.5);
  const C = (pts) => W(place(0, -115, 6, 1.12)(pts));
  d.line(C([[-3, 16], [-2, 8], [0, 0]]), 3.4, 1, POM.clover.dark);
  for (const a of [-92, 22, 158]) {
    const P = (pts) => C(place(0, 0, a)(pts));
    d.patch(P([[0, 0], [6, -5.5], [12, -8], [15, -4], [11.5, 0], [15, 4], [12, 8], [6, 5.5]]), POM.clover.base, { line: 2 });
    d.line(P([[2, 0], [9, 0]]), 1.8, 0.8, POM.clover.dark);
  }
  const p = W([[-23, -107], [-8, -104], [7, -104], [23, -107], [22, -94], [12, -86], [-13, -86], [-22, -94]]);
  d.wash(p, POM.inside, { miss: 1, shade: 4, bloom: false, opacity: 1 }).outline(p, 3);
}

/** The band around the end of a bloomer leg, and the gathers above it. */
function pomBand(d, l, r, [dx, dy]) {
  const at = (t, down) => [l[0] + (r[0] - l[0]) * t + dx * down, l[1] + (r[1] - l[1]) * t + dy * down];
  d.part([at(0.02, -2), at(0.5, 0), at(0.98, -2), at(0.93, 7), at(0.5, 9), at(0.07, 7)], POM.inside, { shade: 4, bloom: false, miss: 0.8 }, 3.4);
  for (const [t, u] of [[0.2, 0.12], [0.5, 0.52], [0.78, 0.88]]) d.line([at(t, -3), at((t + u) / 2, -7), at(u, -11)], 2.3);
}

/** Her bare legs, the round bloomers in one form with the bib, the bands and the pocket. */
function pomTrousers(b, pose) {
  const { d } = b;
  const bib = b.wrap(POM.bib, 1);
  // The rig knows where the hems are: its own trousers go to a drawing that is thrown away.
  const { near, far } = bearBody(drawing('hems', { day }), POM.colors.fur, POM.frame, pose).trousers(POM.cloth, { to: 0.44, w: [17, 15, 11.5], bare: true });
  b.legs();
  const full = (k, leg) => {
    const hem = leg[k < 0 ? 'left' : 'right'][2];
    const out = k * Math.max(k * b.rim(k, -66)[0] + 7, k * hem[0] + 9);
    return [b.rim(k, -84, 1), [out - k * 4, -77], [out, -64], [(out * 2 + hem[0]) / 3, -52], [hem[0], hem[1] - 1]];
  };
  const [p, q] = [near.right[2], far.left[2]];
  const crotch = [(p[0] + q[0]) / 2, -62];
  const split = [q, [crotch[0] + 4.5, -53], crotch, [crotch[0] - 4.5, -53], p];
  d.wash([...bib, ...full(1, far), far.hem, ...split, near.hem, ...full(-1, near).reverse()], POM.cloth, { shade: 11, miss: 1.2 });
  d.line(full(1, far), 4.4).line(full(-1, near), 4.4).line(split.slice(0, 3), 3.4).line(split.slice(2).reverse(), 3.4);
  d.line([[crotch[0], -80], [crotch[0] + 1, -71], crotch], 2.4, 0.8);
  const [a, c] = [b.rim(-1, -86.5, 2), b.rim(1, -86.5, 2)];
  d.line([a, [a[0] + (c[0] - a[0]) * 0.3, -84], [a[0] + (c[0] - a[0]) * 0.7, -83.5], c], 3);
  d.line(bib, 4.2);
  for (const leg of [far, near]) pomBand(d, leg.left[2], leg.right[2], leg.down);
  d.seed(4211);
  pomPocket(d, b);
}

/** It is going to hatch: big shining eyes, brows up, a soft open smile. */
function happy(f) {
  f.eyes({ y: -15.5, r: 16.5, pupil: 10, look: [5, -1], shine: true });
  f.brow(-1, [[-36, -40], [-25, -49], [-12, -48]], 3.4).brow(1, [[-3, -40], [3, -43.5], [11, -42]], 3);
  f.cheeks().nose();
  f.open([[-19, 30], [-7, 34], [8, 34], [19, 29], [14, 41], [0, 47], [-13, 41]], [[-8, 42], [0, 39], [9, 41], [0, 46]]);
}

const POM_POSE = {
  view: 'quarter', lean: 8,
  near: { paw: [-40, -62], bend: 1 }, far: { paw: [80, -120], elbow: [54, -98], lift: [2, -9], hand: 'open', thumb: -1 },
  legs: { near: { foot: [-24, 3] }, far: { foot: [25, -3] } },
};
const POM_HEAD = { at: [2, -200], tilt: -4, scale: 0.94 };

function pom() {
  const { d, page } = zoomed('pom', 6401, NEAR / LINE);
  const b = bearBody(page, POM.colors.fur, POM.frame, POM_POSE, { weight: 4.4 });
  b.back();
  b.torso();
  pomTrousers(b, POM_POSE);
  b.near();
  for (const s of [1, -1]) {
    const [at] = b.wrap([[s * 21, -116]], 1);
    b.strap(s, POM.cloth, at, { w: 5, line: 3.2 });
    button(b.d, at, [4.6, 1.3], 2.4);
  }
  d.seed(6522);
  head(b, POM.colors, {
    ...POM_HEAD, face: happy,
    glow: [
      [[[36, -44], [51, -25], [55, -8], [60, 6], [67, 19], [65, 33], [54, 45], [32, 54], [8, 54], [22, 40], [16, 20], [22, 0], [20, -26]], BRIGHT, 0.45],
      [[[48, -28], [55, -8], [60, 6], [67, 19], [65, 33], [54, 45], [36, 52], [50, 34], [54, 18], [47, 0]], BRIGHT, 0.5],
    ],
  });
  b.frontArms();
  return { figure: d, ground: b.ground() };
}

// --- the page --------------------------------------------------------------------------------------------------------

const at = (x, y) => `transform="translate(${x} ${y}) scale(${LINE})"`;
/** Closer than on the cover, but every plank still touches the page: the renderer stops on a washed form outside it. */
const ROOM = 'transform="translate(-80 -80) scale(1.25)"';

const [theTim, thePom, theBenny, theEgg, theBlanket] = [tim(), pom(), benny(), egg(), blanket()];
/** Where Pom and Benny stand: the middle between their feet. */
const [POM_AT, BENNY_AT] = [[62, 846], [522, 812]];
/** Their shadows on the floor and the cushions. */
const shadows = [['pom-shadow', thePom, POM_AT], ['benny-shadow', theBenny, BENNY_AT]]
  .map(([id, { ground }, [x, y]]) => contact(drawing(id, { day, seed: 6 }), ground.map(([gx, gy, r]) => [gx * NEAR, gy * NEAR, r * NEAR])).svg({ attrs: `transform="translate(${x} ${y})"` }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.breathe { animation: breathe 5s ease-in-out infinite alternate; }
@keyframes breathe { from { opacity: 1; } to { opacity: 0.45; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${attic({ day: quiet, things: false, beam: false }).svg({ attrs: ROOM })}</g>
<g id="midground">${rays().svg({ attrs: 'class="breathe"' })}
${nest().svg({ hiddenBy: [theEgg, theBlanket] })}</g>
<g id="subject">
<!-- from characters/tim.svg#pose-front, enlarged -->
${theTim.svg({ attrs: at(238, 172 + 227 * SIZE) })}
${theEgg.svg({ hiddenBy: [theBlanket] })}
${glow().svg({ attrs: 'class="breathe"' })}
${crack().svg()}
${theBlanket.svg()}
${shadows.join('\n')}
<!-- from characters/pom.svg#pose-quarter with the far arm of characters/pom-listen.svg#pose-listen, enlarged -->
${thePom.figure.svg({ attrs: at(...POM_AT) })}
<!-- from characters/benny.svg#pose-quarter, both paws at his face, enlarged -->
${theBenny.figure.svg({ attrs: at(...BENNY_AT) })}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
