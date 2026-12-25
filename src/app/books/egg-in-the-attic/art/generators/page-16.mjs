// Page 16 of egg-in-the-attic, the end: the kitchen in the lamplight. The bears come in on the page left, at the back, Tim with
// the basket full of berries, and look in surprise at Jimmy, who sits at the table on a stack of books, a napkin around his
// neck and his cheeks full of pancake. Uncle Willem stands behind the table with the frying pan and winks at them. A plate for Tim, one for Benny, one
// for Pom, and an extra one for Jimmy, each with a plain pancake: the berries only now come in, so there are none on the
// table. Steam rises from the pancakes and the lamp swings a little.
//
// Pose spec. Jimmy sits closest to us; uncle Willem stands behind the table; the bears are at the back.
// Willem: the approved `pan`, body and head 3/4, facing left, to the door. Behind the table, which hides his legs. Facing left
//         his left side is near. Right arm, far, page left, drawn here (`panArm`): the upper arm falls from the shoulder, elbow
//         low beside him, forearm level to the page left, the handle of the pan in line with it. A closed fist, seen from the
//         inside: the thumb on top along the handle, to the pan; three fingers from below, their tips to us. Left paw, near,
//         page right: `relax` on his hip, back view, thumb up, elbow out. He winks with the near eye; the open eye looks aside, to the bears.
// Jimmy:  the approved `eat`, from the front, on four thick books on a stool, at the short end of the table on the page left. Both
//         soles to us, small arms aside, two claws each, no thumbs. Eyes shut with pleasure.
// The bears have stopped in the doorway and all look down at Jimmy: their lines of sight meet at his head, about 85, 550.
// Tim:    the approved `front`, body and head from the front, the chin down, both feet on the floor, with the basket of page 12.
//         His right arm, page left, hangs close to the trunk, elbow a little bent, out. A closed fist carries the basket: the
//         back of the paw to us; the handle runs level, square to the forearm. What lies over what, from us to the back: the
//         fingers, down over the outside of the handle and curled under it; the handle; the thumb, behind the handle and the
//         fingers, out of sight. The basket hangs in front of the edge of his trouser leg; its berries lie in front of the far
//         side of the rim and behind the near side, and rise above it. His left arm, page right: `rest`, hanging, no thumb,
//         the paw behind Benny. Startled: eyes at their widest, straight down, a round mouth.
// Benny:  the approved `front`, both arms hanging, `rest`, no thumbs, both feet on the floor; his left paw partly behind Pom.
//         Head from the front, chin down and tipped to the page left. Amazed: his mouth fallen open, eyes down to the page left.
// Pom:    the approved `quarter`, facing left, one step inside: body and head 3/4 to the page left, the head bent down. Facing
//         left her left side is near, page right. Both arms hang, `rest`, no thumbs. Surprised and glad, eyes down to the page left.
import { writeFileSync } from 'node:fs';
import { benny, POSES as BENNY } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom, POSES as POM } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim, POSES as TIM } from '../../../../series/three-bears/art/generators/tim.mjs';
import { fryingPan, OUTFITS, POSES as WILLEM, willem } from '../../../../series/three-bears/art/generators/willem.mjs';

import { basket } from './basket.mjs';

const OUT = process.argv[2] ?? new URL('../page-16.svg', import.meta.url);
const day = DAY.lamplight;

const SHADE = '#4a2a1c';
const WOOD = { base: '#b07a48', dark: '#4a2413' };
const TABLE = { base: '#cf955a', dark: '#5f2f1a' };
const OCHRE = { base: '#e3b04b', dark: '#8a5a1c' };
const PANCAKE = { base: '#e9ab52', dark: '#8f4a1c' };
/** The two kinds of berries in the basket. */
const BERRY = ['#5747a0', '#8c2443'];
/** The rims of the plates, in the colours of who eats from them. */
const RIM = { jimmy: '#4f9a94', tim: '#4a76c0', benny: '#86a046', pom: '#a07cc4' };

// --- where they are ---------------------------------------------------------------------------------------------------

const PAGE = { x: 0, y: 0, s: 1 };
const FLOOR = 474;
const DOOR = { left: 42, right: 280, top: 216 };
const AT = {
  tim: { x: 97, y: 482, s: 0.5 },
  basket: { x: 94, y: 482, s: 0.5 },
  benny: { x: 170, y: 485, s: 0.5 },
  pom: { x: 242, y: 494, s: 0.5 },
  willem: { x: 443, y: 666, s: 0.76 },
  jimmy: { x: 90, y: 694, s: 0.77 },
};
const attrs = ({ x, y, s }) => `transform="translate(${x} ${y}) scale(${s})"`;

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

/** Sawn wood: the corners of a polygon stay corners, rounded off by `r`. */
const sawn = (pts, r = 3) =>
  pts.flatMap((p, i) =>
    [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]].flatMap((q, k) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const at = (by) => [p[0] + ((q[0] - p[0]) * by) / l, p[1] + ((q[1] - p[1]) * by) / l];
      // a long side gets more points towards its corners, or the smooth curve shoots past them
      const near = [r, r * 3, r * 9].filter((by, n) => !n || by < l * 0.4).map((by) => at(Math.min(by, l * 0.3)));
      return k ? near : near.reverse();
    }),
  );
const box = (l, t, r, b) => [[l, t], [r, t], [r, b], [l, b]];

/**
 * Ink for a figure that is drawn small: its outlines have more points than the eye can see at that scale. Drops the ones
 * that lie within `far` of a straight line on the page, which leaves the drawing as it is. Without `facets` the two faint
 * facets of pigment in every wash go too: at half the size nobody sees them.
 * `covers`, in the units of the drawing, are forms on top of it: a wash that lies wholly under one of them is left out.
 */
function lighter(svg, scale, { far = 0.18, facets = scale > 0.6, covers = [] } = {}) {
  /** Points along a curve, in the units of the drawing. The first segment has three points, the others two; the last one of each is on the curve. */
  const along = (path) => {
    const [start, rest] = path.split('c').map((part) => part.match(/-?\d+/g).map(Number));
    let [x, y] = start;
    const p = [[x / 2, y / 2]];
    for (let i = 4; i < rest.length; i += 4) p.push([(x += rest[i]) / 2, (y += rest[i + 1]) / 2]);
    return p;
  };
  const extent = (path) => [0, 1].map((j) => along(path).map((q) => q[j])).map((v) => Math.max(...v) - Math.min(...v));
  const inside = ([x, y], poly) => poly.reduce((hit, [xi, yi], i) => {
    const [xj, yj] = poly.at(i - 1);
    return yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !hit : hit;
  }, false);
  svg = svg.replace(/<clipPath id="(\w+)c"><path id="\1" d="(M[^"]+)"\/><\/clipPath>(?:<use href="#\1"[^>]*>)+<g clip-path="url\(#\1c\)"[^>]*>.*?<\/g>/g, (all, id, path) => {
    const p = along(path);
    return covers.some(({ poly }) => p.every((q) => inside(q, poly))) ? '' : all;
  });
  const most = (far * 2) / scale;
  const drop = (p) => {
    if (p.length < 3) return p;
    const [a, b] = [p[0], p[p.length - 1]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy);
    let [d, at] = [most, 0];
    for (let i = 1; i < p.length - 1; i++) {
      const [px, py] = [p[i][0] - a[0], p[i][1] - a[1]];
      const dist = l ? Math.abs(px * dy - py * dx) / l : Math.hypot(px, py);
      if (dist > d) [d, at] = [dist, i];
    }
    return at ? [...drop(p.slice(0, at + 1)).slice(0, -1), ...drop(p.slice(at))] : [a, b];
  };
  svg = svg.replace(/<path d="([^"]*)"(?: fill="[^"]*")? opacity="\.(?:13|45)"\/>/g, (all, path) => {
    if (!facets) return '';
    const [w, h] = extent(path);
    return Math.max(w, h) * scale < 30 ? '' : all;
  });
  return svg.replace(/M([-\d ]+)l([-\d ]+)z/g, (_, start, rest) => {
    const [x, y] = start.match(/-?\d+/g).map(Number);
    const steps = rest.match(/-?\d+/g).map(Number);
    const p = [[x, y]];
    for (let i = 0; i < steps.length; i += 2) p.push([p.at(-1)[0] + steps[i], p.at(-1)[1] + steps[i + 1]]);
    const half = Math.ceil(p.length / 2);
    const q = [...drop(p.slice(0, half)), ...drop(p.slice(half))];
    const nums = (list) => list.join(' ').replaceAll(' -', '-');
    return `M${nums(q[0])}l${nums(q.slice(1).flatMap((v, i) => [v[0] - q[i][0], v[1] - q[i][1]]))}z`;
  });
}

// --- the figures ------------------------------------------------------------------------------------------------------

/** His `winking`, the open eye further aside. */
const wink = {
  eyes: (h) => h.wink(-1).brow(-1, { y: 2, lift: 3 }).eye(1, { look: [5, -0.5] }).brow(1, { y: -4, lift: 7 }),
  mouth: (h) => h
    .open([[-30, 32], [-12, 42], [4, 45], [20, 42], [9, 54], [-8, 57], [-22, 50]], { tongue: [[-16, 50], [-6, 47], [4, 52], [-6, 55]], teeth: [[-25, 37], [-12, 43], [0, 46], [15, 43], [10, 48], [-6, 50], [-20, 43]] })
    .line([[-27, 27], [-34, 34]], 3),
};
/** His `surprised` from the front, a start: the eyes at their widest, straight down on Jimmy, a round mouth. */
const startled = Object.assign(
  (f) => {
    f.eyes({ y: -12, r: 16.5, pupil: 6, look: [-0.5, 9] });
    f.brow(-1, [[-35, -35.5], [-25, -41], [-12, -40]], 4).brow(1, [[12, -40.5], [25, -42], [35, -36]], 4);
    f.nose();
    f.open([[-11, 34], [0, 31], [11, 34], [13.5, 45], [0, 54], [-13.5, 45]], [[-8, 49], [0, 45], [8, 49], [0, 53]]);
  },
  { jaw: 5 },
);
/** His `grinning` fallen open: he cannot believe his eyes, and likes it. */
const amazed = Object.assign(
  (f) => {
    f.eyes({ y: -12, r: 15.5, pupil: 6.6, look: [-3, 8] });
    f.brow(-1, [[-36, -35], [-25, -41], [-11, -39]], 4.4).brow(1, [[11, -39.5], [25, -42], [37, -36]], 4.4);
    f.cheeks().nose();
    f.open([[-17, 33], [-8, 31.5], [8, 31.5], [17, 33], [18, 46], [0, 58], [-18, 46]], [[-11, 51], [0, 46], [11, 50], [0, 57]], { teeth: [[-11, 32], [0, 31.5], [11, 32], [9, 37], [-9, 37]] });
  },
  { jaw: 7 },
);
/** Her `delighted` with wider eyes, down on him: there he is again! */
const found = Object.assign(
  (f) => {
    f.eyes({ y: -15, r: 17, pupil: 8.6, look: [7.5, 5.8], shine: true });
    f.brow(-1, [[-37, -42], [-26, -51], [-13, -50]], 3.4).brow(1, [[1, -38.5], [9.5, -42], [18, -39]], 3);
    f.cheeks().nose();
    f.open([[-15, 32], [-5, 33], [6, 33], [16, 31], [14, 46], [0, 54], [-13, 46]], [[-9, 48], [0, 43], [9, 47], [0, 53]]);
  },
  { jaw: 4 },
);

/**
 * His right arm with the pan, in his own units, before he is turned to the left: x is the page left. The upper arm falls
 * from the shoulder, the elbow is low beside him, and the forearm goes ahead, with the handle in line with it.
 */
const FUR = { base: '#934023', dark: '#3b140d' };
const ARM = { elbow: [64, -131], fist: [119.5, -118], pan: -2 };
/**
 * The forearm and the closed fist, one shape, from `elbow` to `fist`. We see the inside of the hand: the thumb lies on top
 * along the handle, to the pan; the three fingers come up from below around it, their tips to us, under the thumb.
 */
function panArm(d, { cut }) {
  const { elbow: [ex, ey], fist: [x, y] } = ARM;
  const F = place(x, y, (Math.atan2(y - ey, x - ex) * 180) / Math.PI);
  fryingPan(d, x - 2, y, { turn: ARM.pan });
  /** Just inside the end of the sleeve. */
  const from = -Math.hypot(cut[0] - x, cut[1] - y) + 1;
  const look = { miss: 0, edge: 0.2, bloom: false };
  const top = [[from, -15.5], [-24, -14.5], [-12, -16], [0, -18.5]];
  const low = [[13, 17.5], [4, 19], [-8, 18], [-20, 14.5], [from, 15.5]];
  d.wash(F([...top, [8, -13], [11, 0], [12, 15], ...low.slice(1)]), FUR, { ...look, shade: 6, miss: 0.4 });
  d.line(F(low), 4.7);
  for (const [at, tip, low] of [[-6.6, 2.6, 18], [3.8, 1, 19.5], [14.2, 1.6, 18.5]]) {
    const r = 5.5;
    d.part(F([[at - r, 2], [at - r * 0.75, tip - 1], [at + 0.4, tip - 3.2], [at + r * 0.85, tip - 0.5], [at + r, 3], [at + r * 0.95, low - 5], [at + r * 0.5, low - 0.5], [at - r * 0.5, low - 0.2], [at - r, low - 5]]), FUR, { shade: 3, miss: 0.2, bloom: false }, 3.8);
  }
  // the outside of the forefinger, where it closes around the handle
  d.line(F([[9.4, 3], [13, -1.2], [17.6, 0.6], [19.6, 5], [19.2, 13], [16.6, 18.4], [11, 19]]), 4);
  const thumb = [[-20, -13], [-10, -16], [2, -18.5], [12, -17.5], [21, -14.5], [27.5, -10], [28.5, -5], [24, -3], [16, -4.6], [8, -5.6], [-1, -5], [-7, -2]];
  d.wash(F(thumb), FUR, { shade: 3, miss: 0, edge: 0, bloom: false });
  // a sliver of fur over the hairline where the thumb grows out of the hand
  d.patch(F([[-23, -12.4], [-12, -13.6], [-8, -9], [-3, -6], [-8, -1.4], [-15, -6]]), mix(FUR.base, day.paper, 0.14), { opacity: 0.8 });
  d.line(F([...top, ...thumb.slice(3, -1)]), 4.4);
}
/** Where the hand's variation is after his far arm in the approved pose, so that all the rest of him is drawn as there. */
let after;
const watching = (hook) => ({ ...OUTFITS.work, ...hook });
willem('pan', { facing: 'left', day, outfit: watching({ cuff(b, arm, side) { OUTFITS.work.cuff(b, arm, side); if (side > 0) after = b.d.state(); } }) });
const armed = watching({
  /** Before anything is drawn: the rig leaves out its own forearm on that side. */
  behind(b) {
    const { sleeve, claws } = b;
    const speck = (arm) => ({ ...arm, fore: [[0, 0], [1, 0], [0, 1]].map(([x, y]) => [arm.elbow[0] + x, arm.elbow[1] + y]), foreLines: [] });
    b.sleeve = (side, options) => (side > 0 ? speck(sleeve(side, options)) : sleeve(side, options));
    b.claws = (side) => (side > 0 ? b : claws(side));
  },
  cuff(b, arm, side) {
    if (side > 0) panArm(b.d, arm);
    OUTFITS.work.cuff(b, arm, side);
    if (side > 0) b.d.seed(after);
  },
});
const PAN = { ...WILLEM.pan, far: { paw: ARM.fist, elbow: ARM.elbow, hand: 'rest', view: 'palm', thumbTo: 'up' } };
const W = willem(PAN, { face: wink, facing: 'left', day, id: 'willem', outfit: armed });
const J = jimmy('eat', { facing: 'left', day, id: 'jimmy' });
/** Tim with the basket of page 12: where its handle runs through his fist, from the origin `AT.basket`. */
const HANDLE = [-61, -63];
const TIM_FUR = { base: '#8a5030', dark: '#3d1f17' };
const T = tim({ ...TIM.front, left: { paw: [-67, -77], elbow: [-71.5, -114], hand: 'grip', thumb: -1 }, right: { paw: [57, -66], elbow: [61, -107] }, head: { at: [-2, -221], tilt: 2 } }, { face: startled, day, id: 'tim' });
/**
 * His right fist, over the handle: the back of the paw to us, the fingers down over the outside of the handle and under it,
 * away from us; the forefinger is ahead, on the page right. The same as on page 12.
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
/** The basket of page 12, now full: the berries over its far side, and the near side of the rim over the berries. */
function fullBasket() {
  const d = drawing('basket', { day, seed: 52 });
  const [scale, low] = [0.86, 9];
  basket(d, ...HANDLE, { scale, low });
  const B = place(...HANDLE, 0, scale);
  const heap = (row) => berries(d, B(row).map(([x, y]) => [x, y, 6.6]));
  heap([[-9, 20.5], [6, 19.5]]);
  heap([[-18, 26.5], [-2, 25.5], [14, 26]]);
  heap([[-24, 33], [-9, 34.5], [6, 34.5], [22, 33]]);
  const near = Array.from({ length: 7 }, (_, i) => [Math.cos((i / 6) * Math.PI) * 34, 31 + Math.sin((i / 6) * Math.PI) * 9.5]);
  return d.patch(B([...near, ...near.map(([x, y]) => [x * 0.98, y + 7.5]).reverse()]), '#d9ad68', { line: 2.4 });
}
const B = benny({ ...BENNY.front, head: { at: [3, -205], tilt: 6, scale: 1.02 } }, { face: amazed, day, id: 'benny' });
const P = pom({ ...POM.quarter, head: { at: [2, -196], tilt: 11 } }, { face: found, facing: 'left', day, id: 'pom' });

/** The pancake in the pan. In the units of his figure. */
const inPan = drawing('pan-pancake', { day, seed: 301 });
inPan.part(place(-311, -177, 2)(inPan.oval(0, 0, 44, 11.5, 10, 0.03)), PANCAKE, { shade: 3, miss: 0.6, bloom: false, opacity: 1 }, 3.2);

// --- the kitchen ------------------------------------------------------------------------------------------------------

function kitchen() {
  const d = drawing('kitchen', { day, seed: 23 });
  d.patch(box(0, 0, 600, 800), day.paper, { sharp: true });
  const flat = { under: false, shade: 0, bloom: false };
  // the wall of planks
  d.patch(box(0, 0, 600, FLOOR + 6), day.cream, { sharp: true });
  const planks = [-8, 66, 142, 226, 300, 382, 458, 538, 612];
  planks.slice(0, -1).forEach((a, i) => {
    const b = planks[i + 1];
    d.patch([[a + 2, 40], [b - 2, 42], [b - 1, 260], [b - 3, FLOOR + 2], [a + 2, FLOOR + 3], [a + 3, 250]], day.gold, { opacity: [0.34, 0.2, 0.3, 0.14, 0.2, 0.12, 0.26, 0.2][i] });
    if (b < 600) d.line([[b + d.jit(2), 56], [b + d.jit(3), 260], [b + d.jit(2), FLOOR]], 2.2, 0.4);
  });
  // the ceiling and its beam
  d.wash([[-20, -20], [620, -20], [620, 26], [-20, 26]], { base: mix(WOOD.base, day.ink, 0.18), dark: WOOD.dark }, { ...flat, miss: 1, edge: 0.3 });
  for (const x of [70, 190, 318, 436, 548]) d.line([[x - (300 - x) * -0.06, -4], [x, 24]], 2.2, 0.5);
  d.wash([[-20, 24], [200, 21], [420, 24], [620, 20], [620, 56], [400, 59], [200, 56], [-20, 60]], WOOD, { ...flat, shade: 6, edge: 0.4 });
  d.line([[-6, 24], [200, 21], [420, 24], [606, 20]], 4).line([[-6, 60], [200, 56], [400, 59], [606, 56]], 5);
  d.line([[60, 42], [150, 39], [196, 41]], 2, 0.6).line([[420, 40], [500, 37]], 2, 0.6);
  // the floor
  d.patch([[-20, FLOOR], [200, FLOOR - 2], [400, FLOOR + 2], [620, FLOOR], [620, 820], [-20, 820]], '#e7bd72', { sharp: true });
  d.line([[-6, FLOOR], [200, FLOOR - 2], [400, FLOOR + 2], [606, FLOOR]], 3.6, 0.85);
  for (const [a, b] of [[34, -150], [130, 10], [220, 160], [310, 300], [400, 450], [500, 610]]) d.line([[a, FLOOR + 4], [(a + b) / 2 + d.jit(3), 640], [b, 806]], 2.2, 0.4);
  return d;
}

/** The open doorway: the dim hall behind it, and its frame. */
function doorway() {
  const d = drawing('doorway', { day, seed: 47 });
  const { left, right, top } = DOOR;
  d.patch(box(left - 4, top - 4, right + 4, FLOOR + 6), mix(day.mauve, day.paper, 0.2), { sharp: true });
  for (const x of [96, 152, 208]) d.line([[x, top], [x + 1, 350], [x, FLOOR - 24]], 2, 0.35);
  // the floor of the hall, with the light of the kitchen on it
  d.patch([[left, FLOOR - 26], [right, FLOOR - 26], [right, FLOOR + 7], [left, FLOOR + 7]], mix('#e7bd72', day.mauve, 0.35), { sharp: true });
  d.line([[left, FLOOR - 26], [150, FLOOR - 27], [right, FLOOR - 26]], 2.4, 0.6);
  const look = { miss: 1.5, shade: 4, edge: 0.4, bloom: false };
  for (const x of [left - 14, right]) d.part(sawn(box(x, top - 6, x + 14, FLOOR + 8)), WOOD, look, 3.8);
  d.part(sawn([[left - 22, top - 18], [right + 22, top - 19], [right + 22, top], [left - 22, top + 1]]), WOOD, look, 3.8);
  return d;
}

/** A small window; outside it is evening. */
function windowpane() {
  const d = drawing('window', { day, seed: 59 });
  const [l, t, r, b] = [476, 112, 566, 226];
  d.part(sawn(box(l - 11, t - 11, r + 11, b + 11), 4), WOOD, { miss: 1.5, shade: 4, bloom: false }, 3.8);
  d.patch(box(l, t, r, b), day.dusk, { sharp: true, line: 2.6 });
  // the last light above the wood
  d.patch([[l + 1, 176], [500, 170], [530, 174], [r - 1, 168], [r - 1, 212], [l + 1, 212]], day.mauve, { opacity: 0.8, sharp: true });
  d.patch([[l + 1, 206], [486, 194], [496, 202], [508, 188], [522, 200], [538, 190], [552, 201], [r - 1, 194], [r - 1, b - 1], [l + 1, b - 1]], day.night, { sharp: true });
  d.patch(d.oval(546, 138, 7, 7, 8, 0.02), WHITE, { opacity: 0.85 });
  for (const p of [[[521, t], [521, b]], [[l, 169], [r, 169]]]) d.line(p, 8, 1, mix(WOOD.base, day.paper, 0.15)).line(p.map(([x, y]) => [x + 3, y + 3]), 2.2, 0.6);
  d.part(sawn(box(l - 18, b + 9, r + 18, b + 21), 3), WOOD, { miss: 1, shade: 3, bloom: false }, 3.6);
  return d;
}

/** A shelf over the door with the cups of the house. */
function shelf() {
  const d = drawing('shelf', { day, seed: 67 });
  const cup = (x, w, h, color) => {
    d.line([[x + w - 1, 146 - h * 0.78], [x + w + 9, 146 - h * 0.72], [x + w + 8, 146 - h * 0.34], [x + w - 2, 146 - h * 0.28]], 3);
    d.part([[x - w, 146 - h], [x, 147.5 - h], [x + w, 146 - h], [x + w * 0.9, 128], [x + w * 0.74, 145], [x - w * 0.74, 145], [x - w * 0.9, 128]], { base: color, dark: day.shadow }, { miss: 0.8, shade: 3, bloom: false, edge: 0.2 }, 3);
  };
  cup(84, 19, 38, '#b5563a');
  cup(136, 15, 29, RIM.tim);
  cup(182, 16, 27, RIM.benny);
  cup(225, 14, 24, RIM.pom);
  for (const x of [76, 234]) d.line([[x, 156], [x + 1, 173]], 4.4);
  d.part(sawn(box(50, 145, 262, 157)), WOOD, { miss: 1, shade: 3, bloom: false }, 3.6);
  return d;
}

const LAMP = [360, 62];
/** The lamp over the table, with its light. */
function lamp() {
  const d = drawing('lamp', { day, seed: 73 });
  const [x, y] = LAMP;
  d.beam(`M${x - 62} 182L${x + 62} 182L${x + 330} 830L${x - 330} 830Z`, '#ffe58f', 0.34);
  d.beam(`M${x - 46} 182L${x + 46} 182L${x + 210} 830L${x - 230} 830Z`, '#fff6c4', 0.36);
  d.line([[x, y - 4], [x + 1, y + 30], [x, y + 62]], 3.4);
  d.patch(d.oval(x, 183, 23, 15, 9, 0.03), WHITE, { line: 2.6 });
  d.part([[x - 13, 116], [x, 113], [x + 13, 116], [x + 22, 132], [x + 52, 152], [x + 69, 178], [x + 66, 186], [x + 36, 182], [x, 181], [x - 36, 182], [x - 66, 186], [x - 69, 178], [x - 52, 152], [x - 22, 132]], OCHRE, { shade: 9, miss: 1 }, 4.4);
  return d.line([[x + 24, 141], [x + 42, 153], [x + 51, 166]], 3, 0.9, WHITE);
}

// --- the table --------------------------------------------------------------------------------------------------------

function table() {
  const d = drawing('table', { day, seed: 83 });
  const look = { miss: 1, shade: 5, bloom: false, opacity: 1 };
  // what is under it: the shadow on the floor, and the legs
  d.patch([[161, 756], [620, 756], [620, 812], [160, 812]], SHADE, { opacity: 0.28, sharp: true });
  for (const x of [158, 562]) d.part(sawn([[x, 752], [x + 28, 752], [x + 25, 826], [x + 3, 826]]), WOOD, look, 4);
  // the top, seen from above, and its front edge
  d.part(sawn([[154, 628], [660, 628], [660, 744], [128, 744]], 5), TABLE, { ...look, shade: 0, edge: 0.25 }, 4.2);
  d.line([[160, 664], [330, 661], [400, 663]], 2, 0.35).line([[420, 645], [520, 643], [606, 646]], 2, 0.35).line([[150, 734], [300, 736], [420, 734]], 2, 0.35);
  return d.part(sawn([[126, 743], [660, 743], [660, 763], [128, 763]], 6), WOOD, { ...look, shade: 4 }, 4.4);
}

/** Berries at `spots`, x, y and radius, the two kinds in turn: one row in one go, first the ink around them all. */
function berries(d, spots) {
  const n = (v) => Math.round(v * 10) / 10;
  const all = (grow, dx = 0, dy = 0, some = spots) =>
    some.map(([x, y, r]) => [x + dx * r, y + dy * r, grow(r)]).map(([x, y, r]) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r * 0.94)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r * 0.94)} 0 1 1 ${n(-2 * r)} 0`).join('');
  d.beam(all((r) => r + 1.3), day.ink, 1);
  BERRY.forEach((color, k) => spots.length > k && d.beam(all((r) => r - 0.6, 0, 0, spots.filter((_, i) => i % 2 === k)), mix(color, day.light, day.tint), 1));
  d.beam(all((r) => r * 0.27, 0.3, -0.35), WHITE, 1);
}
/** A pancake lying flat, x, y the middle of its top: golden brown, with an `edge` in a colour of its own. */
function pancake(d, x, y, rx, thick = 5, w = 3, edge = '#f0c883') {
  const ry = rx * 0.32;
  const side = [[x - rx, y], [x - rx * 0.72, y - ry * 0.72], [x, y - ry], [x + rx * 0.72, y - ry * 0.72], [x + rx, y], [x + rx * 0.99, y + thick], [x + rx * 0.72, y + ry * 0.72 + thick], [x, y + ry + thick], [x - rx * 0.72, y + ry * 0.72 + thick], [x - rx * 0.99, y + thick]];
  d.patch(side, edge, { line: w });
  d.patch(d.oval(x + 0.5, y, rx * 0.93, ry * 0.9, 8, 0.02), PANCAKE.base);
}
/** The darker spots where it touched the pan. */
const baked = (d, x, y, rx) => d.patch(d.oval(x + rx * 0.02, y, rx * 0.68, rx * 0.2, 7, 0.09), '#c9803a', { opacity: 0.6 });

/** A plate with a coloured rim. */
function plate(d, x, y, rim) {
  const oval = (rx) => d.oval(x, y, rx, rx * 0.34, 8, 0.01);
  d.patch(oval(49).map(([px, py]) => [px - 2, py + 5]), SHADE, { opacity: 0.35 });
  d.patch(oval(48), rim, { line: 3.4 }).patch(oval(41), WHITE);
}

/** What is on the table: at the back the pancakes, in front a plate for each of the four, with a plain pancake. */
function meal() {
  const d = drawing('meal', { day, seed: 757141632 });  // the stack of pancakes on a board
  const [sx, sy] = [470, 676];
  d.patch(d.oval(sx - 3, sy + 7, 62, 14, 8, 0.02), SHADE, { opacity: 0.35 });
  d.part(d.oval(sx, sy + 1, 58, 15, 10, 0.015), WOOD, { miss: 0.6, shade: 3, bloom: false, opacity: 1 }, 3.6);
  [[0, 43], [2, 41], [-2, 43], [1, 40], [-1, 42]].forEach(([dx, r], i) => pancake(d, sx + dx, sy - 5 - i * 8.5, r, 6, 3.4));
  baked(d, sx - 1, sy - 39, 42);
  // the plates
  for (const [x, y, who] of PLATES) {
    plate(d, x, y, RIM[who]);
    // nothing on it, so it is browner than those of the stack: it should never look like a fried egg
    pancake(d, x - 1, y - 4, 35, 4, 3, '#c98a45');
    baked(d, x - 1, y - 4, 35);
  }
  return d.beam(patches(), '#a9622c', 0.6);
}
/** A few small brown patches on each of the four pancakes, in one go. */
const PATCHES = [[-15, -2, 5], [4, -5.5, 4], [13, 0.5, 5.5], [-3, 2.5, 4]];
const patches = () => PLATES.flatMap(([x, y]) => PATCHES.map(([dx, dy, r]) => `M${x + dx - r} ${y - 4 + dy}q${r} ${r * -0.8} ${2 * r} 0q${-r} ${r * 0.8} ${-2 * r} 0`)).join('');
const PLATES = [[214, 690, 'jimmy'], [316, 714, 'tim'], [422, 714, 'benny'], [528, 714, 'pom']];

function steam() {
  const d = drawing('steam', { day, seed: 88 });
  for (const [x, y, k] of [[452, 624, 1], [470, 617, -1], [489, 624, 1]]) d.line([[x, y], [x - 5 * k, y - 12], [x + 4 * k, y - 25], [x - 3 * k, y - 38]], 3.4, 0.9, WHITE);
  return d;
}

// --- his seat ---------------------------------------------------------------------------------------------------------

/** The stool and the four thick books he sits on, top at `y`. Spines and page edges, never letters. */
function books() {
  const d = drawing('books', { day, seed: 107 });
  const [x, y] = [AT.jimmy.x, AT.jimmy.y - 4];
  const look = { miss: 0.8, shade: 4, bloom: false, opacity: 1 };
  for (const [a, b] of [[-44, -50], [38, 44]]) d.part(sawn([[x + a, y + 90], [x + a + 13, y + 90], [x + b + 12, y + 108], [x + b, y + 108]]), WOOD, look, 3.6);
  d.part(sawn([[x - 64, y + 80], [x + 64, y + 80], [x + 62, y + 93], [x - 62, y + 93]], 5), WOOD, look, 4);
  const book = (l, r, t, h, color, pages) => {
    const cloth = { base: color, dark: day.ink };
    if (!pages) {
      // the spine to us: rounded, with raised bands
      d.part([[l, t + 2], [l + 5, t], [x, t - 0.5], [r - 5, t], [r, t + 2], [r + 2, t + h / 2], [r, t + h - 2], [r - 5, t + h], [x, t + h + 0.5], [l + 5, t + h], [l, t + h - 2], [l - 2, t + h / 2]], cloth, look, 3.8);
      for (const u of [0.12, 0.2, 0.8, 0.88]) d.line([[l + (r - l) * u, t + 1.5], [l + (r - l) * u + 1, t + h / 2], [l + (r - l) * u, t + h - 1.5]], 2.8, 0.95, OCHRE.base);
      return;
    }
    // the pages to us, between the covers
    d.part(sawn(box(l + 4, t + 2, r - 4, t + h - 2), 2), { base: '#fbeccb', dark: '#8a5a3c' }, { ...look, shade: 2 }, 2.4);
    for (const v of [0.42, 0.6]) d.line([[l + 7, t + h * v], [x, t + h * v + d.jit(0.8)], [r - 8, t + h * v]], 1.5, 0.5);
    for (const at of [t, t + h - 4.5]) d.patch(box(l, at, r, at + 4.5), color, { sharp: true, line: 2.4 });
  };
  book(x - 60, x + 58, y + 60, 20, '#7d6aa8');
  book(x - 54, x + 62, y + 40, 20, '#a4553a', true);
  book(x - 66, x + 52, y + 20, 20, '#8c9c4e');
  book(x - 57, x + 59, y, 20, '#6f5a9a', true);
  return d;
}

// --- the page ---------------------------------------------------------------------------------------------------------

/** The place of the table in `STACK`; the meal comes after it. */
const TABLE_AT = 9;
/** What falls outside the page. */
const outside = {
  covers: () =>
    [[-900, -900, -8, 1700], [608, -900, 1500, 1700], [-900, -900, 1500, -8], [-900, 808, 1500, 1700]].map(([l, t, r, b]) => ({ poly: box(l, t, r, b), box: [l, t, r, b] })),
};
/** From back to front, each with its place. */
const STACK = [[doorway(), PAGE], [T.figure, AT.tim], [fullBasket(), AT.basket], [fist(), AT.basket], [B.figure, AT.benny], [P.figure, AT.pom], [W.figure, AT.willem], [inPan, AT.willem], [books(), PAGE], [table(), PAGE], [meal(), PAGE], [J.figure, AT.jimmy]];
/** Jimmy as the table and what is on it see him: without his foot, that goes behind the edge. */
const noFoot = { covers: () => over(J.figure, AT.jimmy).covers().filter(({ box: [, , r, b] }) => r < 145 || b < 655) };
const above = (i, to) =>
  [[outside, PAGE], ...STACK.slice(i)].map(([d, from]) => (d === J.figure && (i === TABLE_AT + 1 || i === TABLE_AT + 2) ? over(noFoot, PAGE, to) : over(d, from, to)));
const put = (i) => {
  const [d, at] = STACK[i];
  const hiddenBy = above(i + 1, at);
  return lighter(d.svg({ attrs: at === PAGE ? '' : attrs(at), hiddenBy }), at.s, { facets: at.s > 0.6 && at !== PAGE, covers: hiddenBy.flatMap((other) => other.covers()) });
};
/** Where Jimmy shows: everywhere but over the table top below his paw. His foot goes behind the edge of the table. */
const edgeAt = (y) => 154 - (26 * (y - 628)) / 116 - 1.6;
const BESIDE = [[-10, 480], [200, 480], [200, 654], [edgeAt(654), 654], [edgeAt(720), 720], [-10, 720]];
const onFloor = drawing('stool-shade', { day, seed: 109 });
onFloor.patch(onFloor.oval(84, 798, 78, 9, 10, 0.04), SHADE, { opacity: 0.36 });

const page = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><clipPath id="beside-table"><path d="M${BESIDE.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/></clipPath></defs>
<style>
.rim { fill: none; stroke-width: 14px; opacity: 0.3; }
.w { opacity: 0.86; }
.lit { fill: ${day.paper}; opacity: 0.34; }
.ink { stroke: ${day.ink}; stroke-linejoin: round; }
.swing { transform-origin: ${LAMP[0]}px ${LAMP[1]}px; animation: swing 4.2s ease-in-out infinite alternate; }
.steam { animation: steam 3.6s ease-in-out infinite alternate; }
@keyframes swing { from { transform: rotate(-0.9deg); } to { transform: rotate(0.9deg); } }
@keyframes steam { from { transform: translateY(3px); opacity: 1; } to { transform: translateY(-6px); opacity: 0.45; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${kitchen().svg({ hiddenBy: above(0, PAGE) })}
${lighter(windowpane().svg(), 1, { facets: false })}
${lighter(shelf().svg(), 1, { facets: false })}
${lamp().svg({ attrs: 'class="swing"' })}
${put(0)}</g>
<g id="midground">${T.shadow.svg({ attrs: attrs(AT.tim) })}
${B.shadow.svg({ attrs: attrs(AT.benny) })}
${P.shadow.svg({ attrs: attrs(AT.pom) })}
${onFloor.svg()}</g>
<g id="subject">
<!-- from characters/tim.svg#pose-front -->
${put(1)}
${put(2)}
${put(3)}
<!-- from characters/benny.svg#pose-front -->
${put(4)}
<!-- from characters/pom.svg#pose-quarter -->
${put(5)}
<!-- from characters/willem-faces.svg#pose-pan + expression-winking -->
${put(6)}
${put(7)}
${put(8)}
${put(9)}
${put(10)}
<!-- from characters/jimmy-poses.svg#pose-eat -->
<g clip-path="url(#beside-table)">${put(11)}</g>
${steam().svg({ attrs: 'class="steam"' })}
</g>
</svg>
`;
/** What is written out hundreds of times gets shorter: the look of a wash, its edge and its light facet go to the style, and washes are numbered w12, not willem12. */
const svg = page
  .replace(/fill="none" stroke="(#\w+)" stroke-width="14" opacity="\.3"/g, 'class="rim" stroke="$1"')
  .replaceAll(`fill="${day.paper}" opacity=".34"`, 'class="lit"')
  .replace(/(<use [^>]*fill="#\w+") opacity="\.86"/g, '$1 class="w"')
  .replaceAll(`stroke="${day.ink}" stroke-width`, 'class="ink" stroke-width')
  .replaceAll(' stroke-linejoin="round"', '')
  .replace(/((?:id="|#)(?:[wbjpt]))(?:illem|enny|immy|om|im)(\d+c?["\)])/g, '$1$2')
  .replace(/(id="|#)(books|table|shelf|window|doorway|meal)(\d+c?["\)])/g, (_, start, name, number) => `${start}${name[0].toUpperCase()}${number}`)
  .replace(/(id="|#)basket(\d+c?["\)])/g, '$1K$2');
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
if (process.env.WEIGH) for (const m of svg.split(/\n/)) if (m.length > 1500) console.log(m.match(/id="([^"]*)"/)?.[1], (m.length / 1024).toFixed(1));
