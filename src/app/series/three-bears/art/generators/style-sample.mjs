// Style sample: page 8 of egg-in-the-attic (Jimmy hatches, the bears tumble backwards), in the afternoon.
// The characters are stand-ins; their design is settled on their own sheets.
import { writeFileSync } from 'node:fs';
import { drawing, limb, place } from './ink.mjs';
import { DAY, WHITE } from './palette.mjs';

const OUT = process.argv[2] ?? new URL('../characters/style-sample.svg', import.meta.url);
const day = DAY.afternoon;

const MOUTH = '#4a1f24';
const TONGUE = '#e8786a';
const BLUSH = '#d9402f';

// --- bears ----------------------------------------------------------------------------------------------------------

const bear = (fur, dark, muzzle) => ({ fur: { base: fur, dark }, muzzle: { base: muzzle, dark } });
const BEARS = {
  tim: bear('#8a5030', '#3d1f17', '#e6bd88'),
  benny: bear('#b8662e', '#62301a', '#f3d29e'),
  pom: bear('#d8a05c', '#8a5228', '#fbe6bd'),
};

const HEAD = [[0, -57], [34, -49], [56, -20], [61, 10], [72, 26], [52, 30], [42, 46], [16, 57], [-16, 57], [-42, 46], [-52, 30], [-72, 26], [-61, 10], [-56, -20], [-34, -49]];

/** A head in local coordinates: centre at 0, 0, about 60 in radius. */
function bearHead(d, c, T, face) {
  for (const side of [-1, 1]) {
    d.part(T(d.oval(side * 45, -45, 21, 21)), c.fur, { shade: 8 });
    d.patch(T(d.oval(side * 45, -44, 11, 11, 7, 0.1)), c.muzzle.base, { opacity: 0.9 });
    d.line(T([[side * 45 - 8, -40], [side * 45, -50], [side * 45 + 8, -42]]), 2.4);
  }
  d.part(T(HEAD), c.fur, {}, 5);
  d.fur(T([[0, 0]])[0], T([[-10, -57], [2, -58], [13, -56], [-64, 20], [66, 17]]), 13);
  d.wash(T(d.oval(0, 24, 32, 25)), c.muzzle, { under: false, shade: 8, edge: 0.2, miss: 4 });
  d.line(T([[-31, 27], [-25, 9], [-10, 1]]), 2.6).line(T([[31, 23], [24, 43], [8, 49]]), 2.6);
  face(d, T);
}

const nose = (d, T) =>
  d
    .blot(T([[-13, 7], [0, 4], [13, 7], [7, 17], [0, 20], [-7, 17]]))
    .patch(T(d.oval(4, 9, 4, 2.4, 6)), day.paper)
    .line(T([[0, 19], [1, 27]]), 2.8);

function eyes(d, T, { y = -15, r = 14, pupil = 6, look = [0, 0] } = {}) {
  for (const side of [-1, 1]) {
    const eye = T(d.oval(side * 22, y, r * (side < 0 ? 1.08 : 0.94), r * 1.12 * (side < 0 ? 1.06 : 0.95), 8, 0.05));
    d.patch(eye, WHITE).outline(eye, 3.6);
    d.blot(T(d.oval(side * 22 + look[0], y + look[1], pupil, pupil * 1.15, 7)));
    d.patch(T(d.oval(side * 22 + look[0] + 2.4, y + look[1] - 2.6, 2.2, 2.2, 6)), WHITE);
  }
}

const cheeks = (d, T) => [-42, 42].forEach((x) => d.patch(T(d.oval(x, 14, 12, 8, 7, 0.12)), BLUSH, { opacity: 0.24 }));

/** A startled round "O". */
function startled(d, T) {
  const mouth = T(d.oval(0, 41, 11, 14, 7, 0.08));
  eyes(d, T, { y: -17, r: 16, pupil: 4.6, look: [4, 2] });
  d.line(T([[-36, -38], [-24, -47], [-11, -42]]), 4).line(T([[11, -43], [23, -49], [37, -40]]), 4);
  nose(d, T);
  d.patch(mouth, MOUTH).patch(T(d.oval(1, 48, 7, 5, 6)), TONGUE).outline(mouth, 3.4);
}

/** A huge open laugh with screwed-up eyes. */
function laughing(d, T) {
  const mouth = T([[-27, 30], [-8, 34], [8, 34], [27, 29], [19, 49], [0, 57], [-19, 49]]);
  d.line(T([[-35, -9], [-22, -24], [-9, -11]]), 5).line(T([[9, -12], [22, -26], [36, -12]]), 5);
  d.line(T([[-33, -31], [-22, -38], [-11, -34]]), 3).line(T([[11, -35], [22, -41], [34, -34]]), 3);
  cheeks(d, T);
  nose(d, T);
  d.patch(mouth, MOUTH).patch(T([[-13, 48], [0, 43], [13, 47], [0, 55]]), TONGUE);
  d.patch(T([[-18, 32], [-4, 34.5], [-6, 41], [-16, 39]]), WHITE).patch(T([[4, 34.5], [18, 32], [15, 39], [6, 41]]), WHITE);
  d.outline(mouth, 3.6);
}

/** Shining eyes and a wide delighted smile. */
function delighted(d, T) {
  const mouth = T([[-19, 32], [0, 35], [19, 31], [11, 46], [0, 50], [-11, 46]]);
  eyes(d, T, { y: -15, r: 15, pupil: 10, look: [3, -2] });
  d.patch(T(d.oval(-23, -13, 3, 3, 6)), WHITE).patch(T(d.oval(21, -13, 3, 3, 6)), WHITE);
  d.line(T([[-35, -37], [-23, -43], [-12, -40]]), 3).line(T([[12, -41], [23, -45], [35, -38]]), 3);
  cheeks(d, T);
  nose(d, T);
  d.patch(mouth, MOUTH).patch(T([[-9, 45], [0, 40], [10, 44], [0, 49]]), TONGUE).outline(mouth, 3.4);
}

/** A foot with its sole towards us. */
function sole(d, c, T, x, y, r, turn) {
  const S = (p) => T(place(x, y, turn)(p));
  d.part(S(d.oval(0, 0, r, r * 1.14)), c.fur, { shade: 9 });
  d.patch(S(d.oval(0, r * 0.26, r * 0.54, r * 0.48, 7, 0.08)), c.muzzle.base);
  for (const [tx, ty] of [[-0.55, -0.42], [-0.19, -0.66], [0.22, -0.66], [0.57, -0.4]]) d.patch(S(d.oval(tx * r, ty * r, r * 0.16, r * 0.19, 6, 0.1)), c.muzzle.base);
}

/** An arm with a mitten paw and two claw strokes. */
function arm(d, c, T, a, b, e, r = 17) {
  const l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1;
  const [ux, uy] = [(e[0] - b[0]) / l, (e[1] - b[1]) / l];
  d.part(T(limb(a, b, e, r * 1.15, r, r * 1.1)), c.fur, { shade: 9 });
  for (const k of [-0.4, 0.35]) {
    const [bx, by] = [e[0] + ux * r * 0.55 - uy * r * k, e[1] + uy * r * 0.55 + ux * r * k];
    d.line(T([[bx, by], [bx + ux * r * 0.5, by + uy * r * 0.5]]), 2.4);
  }
}

const belly = (d, c, T, x, y, rx, ry) => d.wash(T(d.oval(x, y, rx, ry)), c.muzzle, { under: false, opacity: 0.7, shade: 0, edge: 0.25, miss: 5 });

// Tim: knocked onto his back on the left, legs kicking in the air.
function tim() {
  const d = drawing('tim', { day, seed: 1433340916 });
  const c = BEARS.tim;
  const T = place(108, 548);
  arm(d, c, T, [-30, -42], [-70, -52], [-88, -90]);
  arm(d, c, T, [20, -40], [54, -86], [68, -136]);
  d.part(T(limb([22, 4], [62, -12], [77, -54], 27, 22, 19)), c.fur);
  d.part(T([[-46, -52], [-6, -62], [28, -38], [48, 6], [34, 42], [-6, 52], [-42, 30], [-58, -12]]), c.fur, {}, 5);
  belly(d, c, T, 0, 0, 28, 33);
  d.fur(T([[0, 0]])[0], T([[-55, 2], [-48, 24], [-30, 44]]), 12);
  bearHead(d.seed(1382255382), c, place(88, 455, -22, 1.02), startled);
  sole(d, c, T, 80, -65, 25, 22);
  d.part(T(limb([10, 32], [46, 44], [68, 21], 27, 22, 19)), c.fur);
  sole(d, c, T, 75, 13, 27, 50);
  return d;
}

// Benny: rolled right over, head down and feet in the sky, laughing his head off.
function benny() {
  const d = drawing('benny', { day, seed: 1111491211 });
  const c = BEARS.benny;
  const T = place(502, 592);
  d.part(T(limb([-20, -36], [-50, -66], [-42, -112], 25, 20, 17)), c.fur);
  sole(d, c, T, -40, -122, 24, -14);
  d.part(T(limb([22, -34], [56, -52], [66, -98], 25, 20, 17)), c.fur);
  sole(d, c, T, 68, -108, 24, 22);
  d.part(T([[-34, -48], [4, -60], [40, -40], [46, 4], [30, 38], [-8, 48], [-42, 24], [-48, -16]]), c.fur, {}, 5);
  belly(d, c, T, 2, -12, 27, 30);
  d.fur(T([[0, 0]])[0], T([[-45, -30], [-48, -8], [45, -8]]), 12);
  arm(d, c, T, [-32, 26], [-68, 4], [-24, -18], 12);
  bearHead(d.seed(732757506), c, place(498, 662, 160, 0.98), laughing);
  arm(d, c, T, [34, 20], [70, 40], [72, 78], 15);
  return d;
}

const POM_HEAD = [106, 668, -12, 0.8];

// Pom: plumped down on her bottom, leaning back, beaming.
function pom() {
  const d = drawing('pom', { day, seed: 1785434291 });
  const c = BEARS.pom;
  const T = place(120, 738, -10);
  d.part(T([[-28, -40], [8, -46], [36, -22], [42, 14], [24, 36], [-22, 38], [-42, 14], [-40, -18]]), c.fur, {}, 5);
  belly(d, c, T, 0, 4, 24, 25);
  d.part(T(limb([-20, 22], [-58, 30], [-80, 12], 22, 18, 16)), c.fur);
  sole(d, c, T, -86, 6, 22, -48);
  d.part(T(limb([22, 22], [56, 32], [79, 8], 22, 18, 16)), c.fur);
  sole(d, c, T, 85, 0, 23, 36);
  bearHead(d.seed(1331885645), c, place(...POM_HEAD), delighted);
  arm(d, c, T, [-30, -20], [-64, -18], [-62, -56], 13);
  arm(d, c, T, [30, -22], [66, -28], [72, -66], 13);
  return d;
}

/** Pom's eyelids, shown for a moment when she blinks. */
function lids() {
  const d = drawing('pom-lids', { day, seed: 40 });
  const T = place(...POM_HEAD);
  for (const x of [-22, 22]) d.patch(T(d.oval(x, -15, 19, 21)), BEARS.pom.fur.base).line(T([[x - 14, -13], [x, -5], [x + 14, -13]]), 4);
  return d;
}

// --- Jimmy and the egg ------------------------------------------------------------------------------------------------

const REX = { base: '#4f9a94', dark: '#123f4a' };
const REX_BELLY = { base: '#f6e2a6', dark: '#a2752c' };
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const HOLLOW = { base: '#b98f55', dark: '#5a3d20' };

/** A piece of eggshell; `inside` is the hollow behind its rim. */
function shell(d, p, inside) {
  d.wash(p, SHELL, { opacity: 0.8, shade: 13 });
  if (inside) d.wash(inside, HOLLOW, { under: false, opacity: 0.75, shade: 0 }).line([...inside, inside[0]], 2.6);
  // Edge by edge, so the breaks stay sharp.
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], 4);
  });
}

const JIMMY = place(300, 660);

/** On its own, because it moves. */
const jimmyTail = () =>
  drawing('jimmy-tail', { day, seed: 763836088 }).part(JIMMY([[30, -92], [76, -68], [112, -76], [128, -108], [146, -132], [142, -88], [122, -46], [82, -28], [34, -34]]), REX);

function jimmy() {
  const d = drawing('jimmy', { day, seed: 1932323996 });
  const T = JIMMY;
  for (const s of [-1, 1]) {
    d.part(T(limb([s * 30, -70], [s * 52, -42], [s * 46, -14], 27, 20, 14)), REX);
    d.part(T([[s * 30, -18], [s * 58, -24], [s * 76, -8], [s * 72, 2], [s * 60, -3], [s * 56, 6], [s * 44, -1], [s * 34, 5], [s * 26, -6]]), REX, { shade: 6 }, 4);
  }
  d.part(T([[-34, -138], [30, -138], [48, -98], [52, -58], [32, -28], [0, -20], [-34, -28], [-52, -60], [-48, -100]]), REX, {}, 5);
  d.wash(T([[-22, -122], [18, -122], [32, -76], [22, -36], [0, -28], [-24, -38], [-34, -78]]), REX_BELLY, { under: false, miss: 4, shade: 9 });
  for (const [y, w] of [[-72, 22], [-55, 24], [-41, 17]]) d.line(T([[-w, y - 3], [0, y + 3], [w, y - 4]]), 2.2, 0.7);
  // little arms, flung wide
  d.part(T(limb([-38, -106], [-62, -84], [-75, -98], 14, 10, 9)), REX, { shade: 5 }, 4);
  d.part(T(limb([38, -106], [66, -84], [82, -102], 14, 10, 9)), REX, { shade: 5 }, 4);
  for (const [s, x, y] of [[-1, -76, -105], [1, 83, -109]]) d.line(T([[x, y], [x + s * 4, y - 12]]), 3.6).line(T([[x + s * 7, y + 5], [x + s * 17, y - 2]]), 3.6);

  d.seed(1285020636);
  const H = place(300, 470, -5);
  const mouth = H([[-74, 24], [-30, 14], [30, 14], [74, 22], [62, 66], [30, 92], [0, 98], [-32, 92], [-64, 66]]);
  d.wash(mouth, { base: '#6b2430', dark: '#2a0c18' }, { miss: 1, shade: 0, bloom: false, opacity: 1 }).outline(mouth, 4);
  d.wash(H([[-32, 78], [-10, 58], [16, 62], [34, 76], [16, 92], [-16, 92]]), { base: '#ee8577', dark: '#a3343a' }, { under: false, shade: 7, miss: 2 });
  d.line(H([[1, 66], [-1, 78], [2, 88]]), 2.4, 0.7);
  d.part(H([[-86, 24], [-60, 46], [-30, 70], [0, 76], [30, 70], [60, 44], [86, 22], [82, 66], [52, 102], [14, 116], [-18, 116], [-56, 100], [-82, 66]]), REX, {}, 5);

  const tooth = (x, y, dx, dy, w) => d.patch(H([[x - w, y], [x + dx, y + dy], [x + w, y + dy * 0.05]]), WHITE, { sharp: true, line: 2 });
  for (const [x, y] of [[-56, 50], [-42, 60], [-27, 69], [-11, 73], [6, 74], [22, 71], [37, 63], [52, 51]]) tooth(x, y, d.jit(1.5), -13, 6);
  d.part(H([[-40, -62], [-12, -50], [12, -50], [40, -64], [66, -46], [68, -14], [88, 6], [86, 30], [54, 34], [0, 28], [-54, 36], [-86, 32], [-88, 8], [-68, -14], [-68, -46]]), REX, {}, 5);
  for (const [x, y] of [[-68, 33], [-53, 34], [-37, 31], [-21, 29], [-5, 27], [11, 27], [27, 29], [43, 31], [58, 32], [72, 30]]) tooth(x, y, d.jit(1.5), 14, 6.4);

  for (const s of [-1, 1]) {
    const eye = H(d.oval(s * 40, -32, 20, 22, 8, 0.03));
    d.patch(eye, WHITE).outline(eye, 3.8);
    d.blot(H(d.oval(s * 36, -29, 11.5, 13, 7, 0.03)));
    d.patch(H(d.oval(s * 36 + 4, -35, 4.4, 4.4, 6)), WHITE).patch(H(d.oval(s * 36 - 4, -24, 2, 2, 6)), WHITE);
    d.blot(H(d.oval(s * 15, -1, 4, 5.5, 6, 0.1)));
    d.patch(H(d.oval(s * 63, 6, 13, 8, 7, 0.1)), BLUSH, { opacity: 0.3 });
    d.line(H([[s * 74, 18], [s * 87, 24], [s * 90, 36]]), 3);
  }
  for (const [x, y] of [[62, -40], [52, -50], [-66, -24]]) d.patch(H(d.oval(x, y, 4.5, 4, 6, 0.15)), REX.dark, { opacity: 0.55 });
  d.hatch(...H([[-80, 62]])[0], 4, 17, 50, 9).hatch(250, 562, 3, 18, 55, 9);

  // the cap of eggshell, askew
  d.seed(1731372474);
  const C = place(312, 406, 11);
  shell(d, C([[-46, 6], [-44, -22], [-24, -44], [4, -50], [30, -40], [46, -18], [50, 8], [36, -4], [24, 14], [10, -2], [-4, 16], [-18, -1], [-32, 14]]));
  d.line(C([[8, -46], [14, -34], [8, -26], [16, -16]]), 2.6);
  return d;
}

function eggShells() {
  const d = drawing('egg-shells', { day, seed: 40347220 });
  shell(
    d,
    [[190, 652], [210, 678], [228, 646], [246, 680], [266, 654], [282, 704], [264, 734], [232, 744], [202, 728], [186, 694]],
    [[194, 656], [210, 672], [228, 652], [246, 674], [264, 660], [254, 678], [226, 684], [202, 676]],
  );
  shell(
    d.seed(183183061),
    [[336, 678], [358, 660], [372, 684], [396, 652], [412, 678], [440, 664], [436, 708], [412, 736], [376, 742], [346, 718]],
    [[342, 678], [358, 666], [372, 690], [396, 660], [412, 684], [434, 672], [414, 694], [378, 704], [352, 696]],
  );
  shell(d, [[296, 728], [320, 714], [332, 740], [310, 746]]);
  shell(d, [[424, 758], [446, 748], [456, 768], [438, 776], [434, 762]]);
  shell(d, [[312, 770], [336, 760], [348, 782], [326, 780]]);
  d.hatch(206, 726, 4, 15, -55, 9, 1.8).hatch(384, 726, 4, 15, -55, 9, 1.8);
  return d;
}

// --- the attic ----------------------------------------------------------------------------------------------------------

const WOOD = '#b07a48';

function attic() {
  const d = drawing('attic', { day, seed: 11 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  // gable wall: cream at the top, teal planks behind the characters
  const stain = { under: false, shade: 0, edge: 0.05 };
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 560], [300, 570], [-20, 560]], { base: day.cream }, { under: false, shade: 0, edge: 0, opacity: 0.85 });
  d.wash([[96, 58], [190, 36], [270, 74], [252, 150], [150, 176], [92, 132]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.14 });
  d.wash([[322, 118], [430, 140], [470, 214], [392, 240], [300, 206]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.15 });
  const planks = [-10, 74, 160, 250, 344, 432, 520, 612];
  for (let i = 0; i < planks.length - 1; i++) {
    const [a, b] = [planks[i], planks[i + 1]];
    const top = 268 + d.jit(5);
    d.wash([[a + 3, top], [(a + b) / 2, top - 3], [b - 3, top + 2], [b - 1, 410], [b - 4, 548], [(a + b) / 2, 552], [a + 2, 546], [a + 4, 400]], { base: day.mist, dark: day.deep }, { under: false, miss: 4, shade: 0, edge: 0.3, opacity: 0.7 + (i % 2) * 0.2 });
    d.line([[b + d.jit(3), 270], [b + d.jit(4), 400], [b + d.jit(3), 540]], 2.4, 0.45);
  }
  d.wash([[40, 250], [200, 244], [420, 246], [566, 238], [572, 264], [420, 272], [200, 270], [34, 276]], { base: WOOD, dark: '#4a2413' }, { under: false, shade: 6, edge: 0.45 });
  d.line([[36, 250], [250, 243], [420, 248], [568, 238]], 4).line([[34, 276], [230, 269], [430, 273], [574, 263]], 5);
  d.line([[110, 260], [190, 257]], 2, 0.6).line([[330, 262], [382, 259], [420, 262]], 2, 0.6);

  d.seed(1869800478);
  d.wash([[-20, 536], [200, 532], [400, 540], [620, 530], [620, 820], [-20, 820]], { base: '#e7bd72', dark: '#7a4a22' }, { under: false, miss: 4, shade: 0, edge: 0.3, bloom: false });
  d.line([[-10, 537], [190, 533], [390, 541], [610, 532]], 3.4, 0.8);
  for (const [a, b] of [[40, -120], [160, 66], [262, 230], [356, 388], [462, 552], [560, 710]]) d.line([[a, 540], [(a + b) / 2 + d.jit(4), 668], [b, 806]], 2.2, 0.45);
  d.hatch(330, 772, 4, 24, -10, 12, 1.6, 0.4).hatch(520, 560, 5, 18, 60, 8, 1.6, 0.4);

  // old things at the back: a lamp and a stack of bags
  d.seed(1187255738);
  const old = (p, base, dark) => d.part(p, { base, dark }, { opacity: 0.78, miss: 4 }, 3.2);
  d.line([[46, 340], [48, 440], [44, 540]], 4.4, 0.85);
  old([[26, 290], [48, 284], [68, 292], [82, 344], [48, 352], [12, 344]], day.ochre, '#8a5a1c');
  old([[386, 478], [430, 472], [478, 480], [478, 540], [432, 546], [386, 540]], '#c99a5e', '#6a3f20');
  old([[394, 424], [434, 420], [470, 428], [468, 476], [430, 480], [392, 474]], day.teal, '#123f4a');
  old([[404, 384], [436, 378], [462, 386], [460, 422], [432, 425], [402, 420]], day.ochre, '#8a5a1c');
  d.line([[422, 379], [426, 366], [442, 366], [446, 380]], 3.2).line([[406, 481], [405, 541]], 2.6).line([[460, 481], [461, 542]], 2.6).line([[394, 446], [432, 449], [468, 446]], 2.2, 0.7);

  // sloping roof on both sides
  d.seed(431639502);
  const roof = (p) => d.wash(p, { base: WOOD, dark: '#4a2413' }, { under: false, miss: 4, shade: 0, edge: 0.5, opacity: 0.82, bloom: false });
  roof([[-30, -30], [100, -30], [196, -12], [118, 118], [52, 222], [-8, 318], [-30, 300]]);
  roof([[630, -30], [470, -30], [340, -10], [420, 122], [498, 250], [564, 356], [606, 420], [630, 300]]);
  d.line([[198, -6], [128, 108], [62, 214], [-6, 322]], 6).line([[222, -6], [150, 112], [78, 228], [-6, 362]], 2.6, 0.55);
  d.line([[338, -6], [416, 120], [492, 246], [606, 430]], 6).line([[314, -6], [396, 132], [472, 262], [574, 436]], 2.6, 0.55);
  for (const [a, b] of [[[-6, 108], [70, -6]], [[-6, 214], [132, -6]], [[408, -6], [606, 312]], [[486, -6], [606, 184]]]) d.line([a, [(a[0] + b[0]) / 2 + d.jit(3), (a[1] + b[1]) / 2 + d.jit(3)], b], 2.4, 0.5);
  d.hatch(8, 250, 5, 26, -58, 9, 1.8, 0.55).hatch(550, 330, 5, 24, -32, 9, 1.8, 0.55);

  // skylight
  d.seed(114772732);
  d.part([[464, 156], [466, 144], [493, 127], [517, 110], [530, 114], [561, 170], [595, 225], [593, 238], [568, 254], [545, 271], [533, 268], [500, 214]], { base: '#8d5830', dark: '#3a1c0e' }, { miss: 2 }, 4);
  const pane = [[478, 154], [520, 126], [582, 229], [540, 258]];
  d.patch(pane, '#cfe9df', { sharp: true });
  d.wash([[500, 160], [530, 142], [570, 214], [546, 236]], { base: '#8cc0c4', dark: day.teal }, { under: false, shade: 0, edge: 0.2, opacity: 0.75 });
  d.patch([[506, 178], [518, 168], [528, 180], [542, 186], [540, 200], [524, 196], [512, 192]], WHITE, { opacity: 0.9 });
  pane.forEach((p, i) => d.line([p, pane[(i + 1) % 4]], 4.6));
  d.line([[499, 140], [530, 192], [561, 244]], 3.6);

  // beam of light down to Jimmy
  d.beam('M480 158L540 256Q500 500 448 712Q340 752 190 708Q330 430 480 158Z', '#ffe58f', 0.34);
  d.beam('M498 192L530 244Q470 500 392 716Q330 728 270 712Q390 450 498 192Z', '#fff6c4', 0.3);
  d.line([[470, 186], [400, 310], [356, 392]], 2, 0.3, '#b8862a').line([[530, 280], [496, 420], [470, 520]], 2, 0.3, '#b8862a');
  return d;
}

/** Flicks of paint, the nest of cushions and the blanket, and the shadows on them. */
function nest() {
  const d = drawing('nest', { day, seed: 236823253 });
  for (const [x, y, color, n] of [[92, 372, day.teal, 11], [452, 318, day.ochre, 9], [566, 500, day.teal, 8], [330, 774, '#b8662e', 9], [214, 318, day.teal, 6]]) d.spatter(x, y, color, n);

  d.seed(1247960539);
  const pillow = (p, base, dark) => d.part(p, { base, dark }, { shade: 14 }, 4);
  pillow([[188, 604], [252, 590], [318, 604], [384, 588], [452, 600], [462, 646], [390, 660], [318, 650], [240, 662], [178, 644]], '#f1d9a0', '#9a6a24');
  pillow([[14, 598], [66, 576], [152, 586], [238, 580], [252, 622], [226, 656], [128, 650], [36, 660], [8, 634]], '#7fb6ab', day.deep);
  d.line([[46, 604], [70, 616], [74, 640]], 2.6, 0.7).line([[222, 596], [204, 610]], 2.6, 0.7);
  pillow([[398, 618], [470, 600], [540, 610], [604, 596], [612, 668], [560, 686], [480, 678], [408, 684], [388, 650]], day.ochre, '#8a5a1c');
  d.line([[560, 620], [544, 636], [546, 660]], 2.6, 0.7);
  d.part([[-20, 706], [60, 682], [150, 700], [236, 690], [286, 726], [262, 764], [300, 792], [180, 790], [90, 814], [-20, 800]], { base: '#2c747a', dark: '#0f3540' }, { shade: 18 });
  for (const s of [0, 26]) d.line([[-10, 734 + s], [60, 714 + s], [150, 736 + s], [262, 726 + s]], 6, 0.9, day.ochre);
  d.line([[96, 790], [120, 768], [162, 764]], 3).line([[40, 694], [54, 712], [46, 726]], 2.8).hatch(204, 756, 5, 22, 62, 9, 2);
  pillow([[470, 720], [536, 706], [618, 716], [626, 788], [548, 776], [466, 790], [480, 754]], '#f1d9a0', '#9a6a24');

  d.seed(1844930118);
  for (const [x, y, rx, ry] of [[306, 724, 138, 24], [120, 610, 100, 16], [500, 696, 96, 18], [128, 778, 106, 14]]) {
    d.patch(d.oval(x, y, rx, ry, 10, 0.1), '#4a2a1c', { opacity: 0.3 });
    d.hatch(x - rx * 0.7, y + 2, 4, 20, -22, 11, 2, 0.55).hatch(x + rx * 0.25, y + 2, 4, 20, -22, 11, 2, 0.55);
  }
  return d;
}

/** Movement: whoosh strokes and startle ticks. */
function motion() {
  const d = drawing('motion', { day, seed: 318046604 });
  // Tim flying back
  d.line([[153, 396], [158, 378], [173, 370]], 4).line([[16, 382], [30, 364]], 3.8).line([[6, 410], [18, 402]], 3.8);
  // Benny tumbling: a long roll arc
  d.line([[432, 508], [426, 480], [436, 450]], 4.4).line([[418, 498], [414, 480], [419, 462]], 3);
  d.line([[584, 520], [594, 550], [592, 584]], 4).line([[574, 724], [590, 704]], 3.4).line([[548, 738], [556, 724]], 3.4);
  // Jimmy shouting
  for (const [a, b] of [[[212, 414], [194, 405]], [[219, 392], [205, 375]], [[234, 376], [227, 354]]]) d.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2], b], 4.4);
  return d;
}

/** Drawings on top of each other: each leaves out the ink that the ones above it cover. */
const stack = (...drawings) => drawings.map((d, i) => d.svg({ hiddenBy: drawings.slice(i + 1) }));

// Jimmy's tail moves, so it hides nothing.
const [background, midground, timArt, bennyArt, ...front] = stack(attic(), nest(), tim(), benny(), jimmy(), eggShells(), pom());
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.swish { transform-box: fill-box; transform-origin: 0% 80%; animation: swish 3.2s ease-in-out infinite; }
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
@keyframes swish { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(4deg); } }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${background}</g>
<g id="midground">${midground}</g>
<g id="subject">
${[timArt, bennyArt, jimmyTail().svg({ attrs: 'class="swish"' }), ...front, lids().svg({ attrs: 'class="blink"' })].join('\n')}
</g>
<g id="foreground">${motion().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
