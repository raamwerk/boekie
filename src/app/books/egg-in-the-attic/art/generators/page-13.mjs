// Page 13 of egg-in-the-attic: the staircase, silent and dusky. Uncle Willem climbs the stairs and looks up. After the
// landing the stairs turn and go on, away from us, to the attic door. It is ajar and opens towards us: warm light falls out of the gap, and so does
// the tip of Jimmy's tail. Through the window, far away, the three bears pick berries. The tail stirs now and then; the light
// from the gap breathes a little.
//
// Pose spec.
// Willem: the approved `step`, with another left arm: body and head 3/4, facing right, leaning in, looking up to the gap. Left foot, far, on
//         step 0, heel up; right foot, near, flat on step 1. Right arm, near, page left: hanging, swinging back, `relax`, back view,
//         fingers down, thumb page right. Left arm, far, page right: elbow down, forearm ahead and up, the
//         paw in one line with it, palm down over the top of the newel knob. We see the back of the paw from the side of the thumb:
//         three fingers curl over the far side of the knob, page right; the thumb is on our side, page down, over the front.
// Tim:    far away, `quarter`, facing right; his left arm, far, reaches ahead to the bush. The other one hangs.
// Pom:    far away, `quarter`, facing left, to the same bush, reaching with her right arm, far. The other one hangs.
// Benny:  far away, `quarter`, facing right, to the bush at the edge of the window, his left arm, far, reaching.
// Jimmy:  only `tailTip`, from behind the door through the gap, curling up to the page left.
import { writeFileSync } from 'node:fs';
import { benny, POSES as BENNY } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { tailTip } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom, POSES as POM } from '../../../../series/three-bears/art/generators/pom.mjs';
import { stairs } from '../../../../series/three-bears/art/generators/stairs.mjs';
import { tim, POSES as TIM } from '../../../../series/three-bears/art/generators/tim.mjs';
import { OUTFITS, POSES as WILLEM_POSES, SIZE, willem } from '../../../../series/three-bears/art/generators/willem.mjs';
import { basket } from './basket.mjs';

const OUT = process.argv[2] ?? new URL('../page-13.svg', import.meta.url);
const day = DAY.evening;
/** The staircase has no lamp: its colours move towards the violet of the dusk instead of the gold. */
const dusk = { ...day, light: '#6f6aa6', tint: 0.2, paper: mix(day.paper, day.mauve, 0.5), mauve: '#8a7fb4' };
const WOOD = { base: '#b07a48', dark: '#4a2413' };
const TREAD = { base: '#e7bd72', dark: '#7a4a22' };
const IRON = { base: '#5d6a6c', dark: '#26323f' };
/** His trousers, as in willem.mjs. */
const CLOTH = { base: '#d6ae66', dark: '#6e4320' };
const LEAF = { base: '#6f9a4e', dark: '#2f4a3a' };
const SHADE = '#2a2346';
/** The two kinds of berries of page 15. */
const BERRIES = ['#8c2443', '#5747a0'];

// --- where they are ---------------------------------------------------------------------------------------------------

const PAGE = { x: 0, y: 0, s: 1 };
const attrs = ({ x, y, s }) => `transform="translate(${x} ${y}) scale(${s})"`;

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

const WILLEM = { x: 160, y: 756, s: 0.9 };
/** The lower flight, a little wider than on page 5, for uncle Willem: the steps are 29 high in his units, 115 long. */
const S = 1.035;
const FLIGHT = { day: dusk, scale: S, x: 105.3, y: 780, run: 105.5, rise: (29 * WILLEM.s) / S, from: -2 };
const lower = stairs({ ...FLIGHT, to: 1 });
/** The banister ends at the newel, at the corner of the wall. Behind uncle Willem, at `RAIL_CUT`, one piece goes over into the other. */
const RAIL_CUT = 200;
const rails = { left: stairs({ ...FLIGHT, to: 1.5 }).banister, right: stairs({ ...FLIGHT, to: 1.72 }).banister };
const beside = (l, r) => ({ covers: () => [{ poly: [[l, -50], [r, -50], [r, 850], [l, 850]], box: [l, -50, r, 850] }] });
const [LANDING_X, LANDING_Y] = lower.edge(2, 0);
/** The wall line: here the landing ends and the upper flight begins. */
const WALL_Y = lower.edge(2, 1)[1];

/** The upper flight goes straight away from us, between two walls, in perspective: `eye` is where its lines come together. */
const UP = { left: 402, right: 640, eye: [500, 190], count: 9, rise: 26.7, far: 0.6 };
/** A point of the stairwell: x at the front, `up` above the landing, `deep` in steps away from us. */
const well = (x, up, deep) => {
  const f = 1 / (1 + ((1 / UP.far - 1) * deep) / UP.count);
  return [UP.eye[0] + (x - UP.eye[0]) * f, UP.eye[1] + (WALL_Y - up - UP.eye[1]) * f];
};
const [BACK_L, BACK_Y] = well(UP.left, UP.count * UP.rise, UP.count);
const [BACK_R] = well(UP.right, 0, UP.count);
/** The opening of the attic door, on the page. */
const DOOR = { left: BACK_L + 13, right: BACK_R - 12, top: 104, floor: BACK_Y };
/**
 * The door has its hinges on the page right and swings towards us, over the top step. So its free edge is nearer than the
 * opening: taller than the hinge side, over the lower edge of the lintel, and at the bottom just past the edge of the step.
 * `near` is how much larger things are there; `edge` is the width of its thickness, which shows on the page left of it.
 */
const FREE = { x: DOOR.left + 45, top: DOOR.top - 9, floor: DOOR.floor + 11, near: 1.1, edge: 7 };

// --- the staircase ----------------------------------------------------------------------------------------------------

/** A flat plane of wood or plaster: straight edges, no facets. */
const plane = (d, p, { base, dark }, shade = 0) => {
  d.patch(p, dusk.paper, { sharp: true }).patch(p, base, { sharp: true, opacity: 0.86 });
  return shade ? d.patch(p, dark, { sharp: true, opacity: shade }) : d;
};
const WALLS = { base: dusk.mauve, dark: day.night };

/** The stairwell behind the landing: its walls, the light of the attic in the opening, and the steps. */
function upper() {
  const d = drawing('upper-stairs', { day: dusk, seed: 205 });
  const { left, right, count, rise } = UP;
  plane(d, [[BACK_L, -10], [BACK_R, -10], [BACK_R, BACK_Y], [BACK_L, BACK_Y]], WALLS, 0.2);
  plane(d, [[left, -10], [BACK_L, -10], [BACK_L, BACK_Y], [left, WALL_Y]], WALLS, 0.5);
  plane(d, [[BACK_R, -10], [right, -10], [right, WALL_Y], [BACK_R, BACK_Y]], WALLS, 0.34);
  d.line([[left, -10], [left + 1, 300], [left, WALL_Y]], 2.8);
  d.line([[BACK_L, -10], [BACK_L + 1, 160], [BACK_L, BACK_Y]], 3).line([[BACK_R, -10], [BACK_R - 1, 160], [BACK_R, BACK_Y]], 3);
  for (let i = count; i > 0; i--) {
    const [a, b] = [well(left, i * rise, i - 1), well(right, i * rise, i - 1)];
    const [c, e] = [well(left, i * rise, i), well(right, i * rise, i)];
    const [g, h] = [well(left, (i - 1) * rise, i - 1), well(right, (i - 1) * rise, i - 1)];
    const w = 3.6 - i * 0.12;
    plane(d, [a, b, h, g], WOOD, 0.3).line([g, [(g[0] + h[0]) / 2, g[1] + d.jit(0.8)], h], w * 0.7, 0.8);
    plane(d, [c, e, b, a], TREAD, 0.06);
    d.patch([a, b, [b[0], b[1] + 4.5], [a[0], a[1] + 4.5]], WOOD.dark, { sharp: true, opacity: 0.3 });
    d.line([a, [(a[0] + b[0]) / 2, a[1] + d.jit(1)], b], w);
  }
  return d;
}

/** The landing: a broad step where the stairs turn. */
function landing() {
  const d = drawing('landing', { day: dusk, seed: 84 });
  const [x, y] = [LANDING_X, LANDING_Y];
  const [bx, by] = [lower.edge(2, 1)[0], WALL_Y];
  const rise = 29 * WILLEM.s;
  const board = 13 * S;
  // the painted boards below it
  plane(d, [[x, y], [620, y], [620, 810], [x, 810]], { base: day.haze, dark: day.night });
  d.patch([[x, y], [620, y], [620, y + board + 16], [x, y + board + 16]], day.night, { sharp: true, opacity: 0.3 });
  for (const px of [372, 426, 482, 538, 590]) d.line([[px, y + board], [px + d.jit(2), 770], [px + d.jit(2), 810]], 2.4, 0.45);
  plane(d, [[x, y + rise], [bx, by + rise], [bx, by], [x, y]], WOOD, 0.22).line([[bx, by], [bx, by + rise], [x, y + rise]], 2.4, 0.8).line([[x, y + board], [x, y + rise]], 3);
  plane(d, [[x - 4, y], [620, y], [620, by], [bx - 4, by]], TREAD);
  plane(d, [[x - 4, y], [bx - 4, by], [bx - 4, by + board], [x - 4, y + board]], WOOD, 0.1).line([[x - 4, y], [bx - 4, by]], 3.2);
  plane(d, [[x - 4, y], [620, y], [620, y + board], [x - 4, y + board]], WOOD);
  d.line([[bx, by], [460, by + 1], [620, by]], 2.4, 0.7).line([[430, y - 22], [500, y - 24], [560, y - 22]], 1.8, 0.35);
  return d.line([[x - 5, y], [460, y + 1], [620, y]], 3.4).line([[x - 5, y + board], [460, y + board + 1], [620, y + board]], 3.4).line([[x - 4, y], [x - 4, y + board]], 3.4);
}

/** The knob of the newel, where uncle Willem holds on. */
const KNOB = { x: 402, y: 488, r: 17 };

/** The shadow of the evening on the wall, rising with the stairs. */
function hush() {
  const d = drawing('hush', { day: dusk, seed: 5 });
  return d.patch([[-10, 470], [UP.left, 330], [UP.left, WALL_Y], [LANDING_X, 700], [-10, 800]], day.night, { sharp: true, opacity: 0.16 });
}

/** The post at the end of the banister, with a round knob, before the corner of the wall. */
function newel() {
  const d = drawing('newel', { day: dusk, seed: 12 });
  const [x, y] = [KNOB.x, WALL_Y + 6];
  d.patch(d.oval(x - 5, y, 22, 5, 9, 0.04), SHADE, { opacity: 0.35 });
  d.part([[x - 9, y - 184], [x + 9, y - 184], [x + 10.5, y - 176], [x + 10, y - 90], [x + 10, y - 26], [x + 13, y - 22], [x + 13.5, y - 12], [x + 13, y - 1], [x + 9, y], [x - 9, y], [x - 13, y - 1], [x - 13.5, y - 12], [x - 13, y - 22], [x - 10, y - 26], [x - 10, y - 90], [x - 10.5, y - 176]], WOOD, { shade: 5, miss: 1, bloom: false }, 3.6);
  d.line([[x - 12, y - 24], [x, y - 23], [x + 12, y - 24]], 2.6);
  return d.part(d.oval(x, KNOB.y, KNOB.r, KNOB.r * 0.97, 9, 0.02), WOOD, { shade: 5, miss: 1, bloom: false }, 3.6);
}

// --- the attic door ---------------------------------------------------------------------------------------------------

/** What shows in the gap: the attic in the last sun. */
function gap() {
  const d = drawing('gap', { day, seed: 9 });
  const { left, right, top, floor } = DOOR;
  d.patch([[left - 2, top - 2], [right, top - 2], [right, floor], [left - 2, floor]], '#ffd890', { sharp: true });
  d.patch([[left - 2, floor - 34], [right, floor - 34], [right, floor], [left - 2, floor]], '#f3b45e', { sharp: true });
  return d.line([[left, floor - 34], [FREE.x - FREE.edge, floor - 34]], 2, 0.5, '#8a5a1c');
}

/** The door, from the staircase side, over the lintel, the opening and the root of the tail. */
function doorLeaf() {
  const d = drawing('attic-door', { day: dusk, seed: 33 });
  /** From the free edge (0) to the hinge (1), and from the top (0) to the bottom (1). What is nearer to us takes more room. */
  const at = (across, v) => {
    const u = across / ((1 - across) * FREE.near + across);
    const [t, b] = [FREE.top + (DOOR.top - FREE.top) * u, FREE.floor + (DOOR.floor - FREE.floor) * u];
    return [FREE.x + (DOOR.right - FREE.x) * u, t + (b - t) * v];
  };
  const slab = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  plane(d, slab(0, 0, 1, 1), { base: '#c08a54', dark: '#4a2413' }, 0.12);
  for (const u of [0.33, 0.67]) d.line([at(u, 0), at(u + 0.01, 0.5), at(u, 1)], 2.4, 0.6);
  for (const v of [0.12, 0.8]) {
    plane(d, slab(0.05, v, 1, v + 0.075), WOOD, 0.1);
    d.line([at(0.05, v), at(1, v)], 2.6).line([at(0.05, v + 0.075), at(1, v + 0.075)], 2.8).line([at(0.05, v), at(0.05, v + 0.075)], 2.6);
  }
  // the thickness of its free edge: the far side of it, on the left, is a little shorter
  const back = [FREE.x - FREE.edge, FREE.top + 2, FREE.floor - 2.5];
  plane(d, [at(0, 0), [back[0], back[1]], [back[0], back[2]], at(0, 1)], { base: '#e0b06c', dark: '#4a2413' });
  d.patch([[back[0], back[1] - 1], [FREE.x, FREE.top - 1], [FREE.x, FREE.top + 0.8], [back[0], back[1] + 0.8]], day.ink, { sharp: true });
  d.line([at(0, 1), [back[0], back[2]]], 3);
  d.line([[back[0], back[1]], [back[0], 220], [back[0], back[2]]], 2.4).line([at(0, 0), at(0, 0.5), at(0, 1)], 2.2);
  d.line([at(0, 0), at(1, 0)], 3.4).line([at(0, 1), at(1, 1)], 3.8).line([at(1, 0), at(1, 0.5), at(1, 1)], 2.6);
  // the hinges, on our side: a strap on each batten and the pin at the post
  for (const v of [0.1575, 0.8375]) {
    const [, y] = at(1, v);
    d.patch([at(0.62, v - 0.012), at(1, v - 0.017), at(1, v + 0.017), at(0.62, v + 0.012)], IRON.base, { sharp: true, line: 2 });
    d.patch([[DOOR.right - 3, y - 9], [DOOR.right + 4, y - 9], [DOOR.right + 4, y + 9], [DOOR.right - 3, y + 9]], IRON.base, { line: 2.4 });
  }
  // the latch
  d.part([at(0.1, 0.47), at(0.24, 0.47), at(0.24, 0.56), at(0.1, 0.56)], IRON, { miss: 0.6, shade: 2, bloom: false }, 2.6);
  return d.line([at(0.17, 0.5), at(0.3, 0.51), at(0.42, 0.505)], 4);
}

/** The shade of the door on the top step and its front, right below its lower edge: it passes just above them. */
function doorShade() {
  const d = drawing('door-shade', { day: dusk, seed: 34 });
  const [x, y, right, floor] = [FREE.x - FREE.edge, FREE.floor, DOOR.right, DOOR.floor];
  return d.patch([[x + 2, y - 8], [right - 4, floor + 1], [right, floor + 1.5], [right + 5, floor + 7], [right + 4, floor + 12], [x + 8, y + 10]], SHADE, { sharp: true, opacity: 0.42 });
}

function doorFrame() {
  const d = drawing('door-frame', { day: dusk, seed: 47 });
  const { left, right, top, floor } = DOOR;
  const beam = (x0, y0, x1, y1) => {
    plane(d, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], WOOD);
    d.line([[x0, y0], [x0 + d.jit(0.6), (y0 + y1) / 2], [x0, y1]], 3).line([[x1, y0], [x1 + d.jit(0.6), (y0 + y1) / 2], [x1, y1]], 3);
  };
  beam(left - 11, top - 4, left, floor + 1);
  beam(right, top - 4, right + 11, floor + 1);
  // the light catches the inside of the post
  d.patch([[left - 4, top], [left, top], [left, floor], [left - 4, floor]], '#ffd890', { sharp: true, opacity: 0.8 });
  beam(left - 15, top - 16, right + 15, top);
  return d.line([[left - 16, top - 16], [510, top - 17], [right + 16, top - 16]], 3.4).line([[left - 16, top], [510, top + 1], [right + 16, top]], 3.4);
}

/** The light that falls out of the gap, between the left post and the free edge of the door, down the stairs, onto the landing. */
function glow() {
  const d = drawing('glow', { day, seed: 3 });
  const f = DOOR.floor;
  d.beam(`M${DOOR.left} ${DOOR.top + 4}L${DOOR.left} ${f}L402 ${WALL_Y - 20}L402 ${WALL_Y}L352 ${LANDING_Y}L600 ${LANDING_Y}L600 ${WALL_Y - 40}L${FREE.x - FREE.edge} ${f + 8}L${FREE.x - FREE.edge} ${f}Z`, '#ffd070', 0.34);
  d.beam(`M${DOOR.left + 6} ${f}L424 ${WALL_Y}L396 ${LANDING_Y}L540 ${LANDING_Y}L536 ${WALL_Y}L${FREE.x - FREE.edge - 5} ${f}Z`, '#fff0b4', 0.34);
  return d;
}

/** The tip of his tail comes through the gap: the root behind the free edge of the door, the tip over the left post. */
const TAIL = { x: FREE.x - FREE.edge + 3, y: DOOR.floor - 33, s: 0.86 };
const tail = tailTip(drawing('tail', { day, seed: 90 }), 0, 0, { flipped: true });
// the light of the attic along its upper edge
tail.line([[-12, -16.5], [-26, -21.7], [-37.4, -32.2], [-49.6, -49.6], [-58, -64]], 5, 0.8, '#ffd890');
const tailShade = drawing('tail-shade', { day, seed: 91 });
tailShade.patch(tailShade.oval(DOOR.left + 19, DOOR.floor - 5, 15, 3.6, 9, 0.04), SHADE, { opacity: 0.45 });

// --- the window -------------------------------------------------------------------------------------------------------

/** The glass, on the page: left, top, right, bottom; `bar` is the height of the crossbar. */
const GLASS = { l: 48, t: 48, r: 258, b: 256, bar: 112 };
/** Everything outside is far away: a paler ink. */
const far = { ...day, ink: mix(day.ink, day.haze, 0.3) };
const SMALL = 0.21;
const reach = (paw, elbow, own) => ({ paw, elbow, bend: -1, hand: 'grip', thumb: 1, ...own });
const PICKERS = [
  { at: { x: 84, y: 243, s: SMALL }, ...tim({ ...TIM.quarter, far: reach([92, -138], [70, -112]) }, { face: 'glad', day: far, id: 'tim' }), from: 'tim.svg#pose-quarter' },
  { at: { x: 160, y: 241, s: SMALL }, ...pom({ ...POM.quarter, far: reach([80, -124], [60, -102]) }, { face: 'delighted', facing: 'left', day: far, id: 'pom' }), from: 'pom.svg#pose-quarter' },
  { at: { x: 203, y: 246, s: SMALL }, ...benny({ ...BENNY.quarter, far: reach([98, -130], [76, -104]) }, { face: 'grinning', day: far, id: 'benny' }), from: 'benny.svg#pose-quarter' },
];

/** Without the facets inside the washes and the darker rims, which nobody sees at this size: it saves weight. */
const plain = (svg) => svg.replace(/<use href="[^"]*" fill="none"[^>]*\/>/g, '').replace(/<path d="[^"]*"(?: fill="[^"]*")? opacity="\.(?:13|45|34)"\/>/g, '');

function outside() {
  const d = drawing('outside', { day: far, seed: 140 });
  const { l, t, r, b } = GLASS;
  d.patch([[l - 4, t - 4], [r + 4, t - 4], [r + 4, b + 4], [l - 4, b + 4]], '#ffd9a0', { sharp: true });
  // the sky: violet above, gold near the wood
  d.patch([[20, 20], [150, 10], [290, 20], [290, 88], [240, 99], [190, 94], [140, 86], [90, 95], [20, 88]], '#c79bb4', { opacity: 0.8 });
  d.patch([[70, 78], [104, 70], [146, 76], [128, 84], [90, 86]], '#ffe3b0', { opacity: 0.7 });
  d.patch([[176, 134], [206, 128], [238, 133], [214, 139]], '#ffeec6', { opacity: 0.8 });
  // the wood: a dim band at the back, and before it a row of trees with loose crowns
  d.patch([[30, 188], [30, 158], [44, 150], [58, 156], [72, 143], [90, 150], [104, 140], [122, 150], [138, 139], [154, 149], [172, 141], [188, 151], [206, 140], [222, 149], [240, 138], [256, 148], [276, 144], [276, 188]], '#8a7fa6');
  for (const [x, w, h, tone] of [[58, 19, 33, 0], [97, 17, 28, 0.25], [130, 19, 34, 0.1], [170, 18, 29, 0.3], [207, 17, 34, 0], [243, 19, 30, 0.2]]) {
    const base = mix('#5f8a5c', '#8a7fa6', tone);
    d.patch([[x - 2.5, 172], [x + 2.5, 172], [x + 3.5, 189], [x - 3.5, 189]], '#5a4056', { sharp: true });
    const crown = [[-0.86, -0.16], [-1.04, -0.42], [-0.9, -0.7], [-0.58, -0.8], [-0.24, -1.03], [0.24, -1], [0.56, -0.8], [0.92, -0.68], [1.02, -0.38], [0.82, -0.12], [0.3, -0.03], [-0.36, -0.02]].map(([u, v]) => [x + u * w * (1 + d.jit(0.06)), 177 + v * h * (1 + d.jit(0.06))]);
    d.patch(crown, base).patch(crown.map(([u, v]) => [x - w * 0.22 + (u - x) * 0.66, 177 + (v - 177) * 0.6]), day.night, { opacity: 0.2 });
    d.line([crown[11], ...crown.slice(0, 6)], 1.8, 0.85).line(crown.slice(5), 1.8, 0.85);
  }
  // the meadow
  d.patch([[30, 262], [30, 190], [90, 183], [160, 186], [220, 182], [276, 188], [276, 262]], '#b9c46c');
  d.line([[34, 190], [90, 183], [160, 186], [220, 182], [272, 188]], 2, 0.7);
  d.patch([[30, 270], [30, 236], [100, 228], [190, 232], [276, 226], [276, 270]], '#93ab58', { opacity: 0.8 });
  return d;
}

/** One small berry, `p` its outline and x, y its middle: the two kinds in turn, with a glint. */
function berry(d, p, x, y, i) {
  d.patch(p, BERRIES[i % 2], { line: 0.7 });
  return d.patch([[x + 0.3, y - 1], [x + 1, y - 1.7], [x + 1.7, y - 1], [x + 1, y - 0.4]], '#fffdf4', { opacity: 0.9 });
}

/** A bush full of berries, about as high as Pom; x, y its foot. */
function bush(d, x, y, s, berries) {
  const B = (pts) => pts.map(([px, py]) => [x + px * s, y + py * s]);
  d.patch(d.oval(x, y, 24 * s, 3.4 * s, 8, 0.04), SHADE, { opacity: 0.3 });
  d.part(B([[-20, 0], [-25, -12], [-21, -24], [-13, -29], [-9, -39], [2, -43], [11, -38], [15, -29], [23, -24], [25, -11], [19, 0], [0, 2]]), LEAF, { shade: 5, miss: 0.8 }, 2.2);
  berries.forEach(([bx, by], i) => berry(d, B(d.oval(bx, by, 3, 3, 7, 0.05)), ...B([[bx, by]])[0], i));
  return d;
}

function bushes() {
  const d = drawing('bushes', { day: far, seed: 77 });
  for (const { at } of PICKERS) d.patch(d.oval(at.x - 1, at.y, 15, 2.6, 8, 0.04), SHADE, { opacity: 0.32 });
  // one berry at the fingertips of each bear
  bush(d, 123, 240, 1.12, [[-11.3, -25.5], [13.7, -25.3], [-4, -13], [2, -32], [-15, -9], [8, -12], [1, -22]]);
  return bush(d, 247, 244, 1.12, [[-15.2, -26], [-5, -34], [0, -14], [-14, -9], [4, -25]]);
}

/** The basket of page 12, on the grass. */
const theBasket = basket(drawing('basket', { day: far, seed: 52 }), 0, 0);
const BASKET = { x: 141, y: 232, s: SMALL * 1.05 };

/** What they have picked. */
function picked() {
  const d = drawing('picked', { day: far, seed: 78 });
  [[137.6, 239.8], [144.6, 239.8], [141, 238.8]].forEach(([x, y], i) => berry(d, d.oval(x, y, 2.3, 2.2, 7, 0.05), x, y, i));
  return d;
}

function windowFrame() {
  const d = drawing('window', { day: dusk, seed: 19 });
  const { l, t, r, b, bar } = GLASS;
  const beam = (x0, y0, x1, y1, w = 3) => {
    plane(d, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], WOOD);
    const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
    d.line([[x0 - 1, y0], [mx, y0 + d.jit(0.8)], [x1 + 1, y0]], w).line([[x0 - 1, y1], [mx, y1 + d.jit(0.8)], [x1 + 1, y1]], w);
    d.line([[x0, y0], [x0 + d.jit(0.8), my], [x0, y1]], w).line([[x1, y0], [x1 + d.jit(0.8), my], [x1, y1]], w);
  };
  // a slanting shine in the upper panes
  d.patch([[66, bar], [96, t], [112, t], [82, bar]], '#fff3d0', { sharp: true, opacity: 0.4 });
  d.patch([[190, bar], [220, t], [228, t], [198, bar]], '#fff3d0', { sharp: true, opacity: 0.4 });
  beam(149, t, 157, bar, 2.6);
  beam(l, bar - 4, r, bar + 5, 2.6);
  beam(l - 14, t - 14, l, b + 6);
  beam(r, t - 14, r + 14, b + 6);
  beam(l - 17, t - 17, r + 17, t);
  beam(l - 22, b, r + 22, b + 14, 3.4);
  d.patch([[l - 18, b + 15], [r + 18, b + 15], [r + 10, b + 24], [l - 22, b + 24]], day.night, { sharp: true, opacity: 0.3 });
  return d;
}

// --- the page ---------------------------------------------------------------------------------------------------------

/** From the page to the coordinates of his arms: he leans in, and stands lower than upright. */
const toArm = ([px, py]) => {
  const y = (py - WILLEM.y) / (SIZE * WILLEM.s) + 16;
  return [(px - WILLEM.x) / (SIZE * WILLEM.s) - (12 * Math.max(0, -y - 55)) / 118, y];
};
/** Around the knob: x along his forearm, which climbs 30 degrees to the page right, y up through the back of the paw. */
const onKnob = (pts) => place(KNOB.x, KNOB.y, -30, KNOB.r / 17)(pts.map(([x, y]) => [x, -y])).map(toArm);
/**
 * His left forearm and paw as one form, over the knob. `back` runs from the cuff over the back of the paw and the three
 * fingers to the tip of the forefinger, `front` from the cuff along the wrist and the thumb to the same tip.
 */
const HOLD = {
  back: [[-78, 49.5], [-58, 47.5], [-40, 46], [-20, 49], [-4, 50.5], [7, 49], [13.5, 44.5], [15, 40], [21.5, 38.5], [26, 33], [26.5, 27.5], [31, 22], [32, 10], [29, -2], [22, -7]],
  front: [[-78, 8], [-58, 11], [-40, 13], [-28, 12.5], [-22.5, 5], [-20, -5], [-13, -10], [-6, -6], [-3.5, 4], [-2, 14], [4, 21], [11, 17], [13, 7], [15, -3], [22, -7]],
  folds: [[[15, 40], [8, 37.5], [0, 37]], [[26.5, 27.5], [18.5, 26], [10, 27.5]]],
};
/** Where his pen is after the far arm of the approved pose, so that all the rest of him is drawn as on his sheet. */
let after;
willem('step', { day, outfit: { ...OUTFITS.work, cuff: (b, arm, side) => { OUTFITS.work.cuff(b, arm, side); if (side > 0) after = b.d.state(); } } });
const holding = {
  ...OUTFITS.work,
  behind(b) {
    const { sleeve, claws } = b;
    b.sleeve = (side, options) => {
      const arm = sleeve(side, options);
      if (side < 0) return arm;
      const [back, front] = [onKnob(HOLD.back), onKnob(HOLD.front)];
      return { ...arm, fore: [...back, ...front.slice(0, -1).reverse()], foreLines: [back, front] };
    };
    b.claws = (side) => (side < 0 ? claws(side) : HOLD.folds.forEach((f) => b.d.line(onKnob(f), 2.8)));
  },
  cuff(b, arm, side) {
    OUTFITS.work.cuff(b, arm, side);
    if (side > 0) b.d.seed(after);
  },
  /** The far hip, between the waistband and the raised thigh: his trousers run on there. */
  lower(b) {
    const g = b.page;
    const pen = g.state();
    const P = (pts) => pts.map(([x, y]) => [(x - WILLEM.x) / (SIZE * WILLEM.s), (y - WILLEM.y) / (SIZE * WILLEM.s)]);
    const hip = P([[204, 600], [240, 602], [259, 600], [262.5, 612], [263.5, 628], [261, 645], [256.5, 658], [236, 650], [206, 626]]);
    g.wash(hip, CLOTH, { shade: 0, miss: 0, bloom: false, edge: 0 }).patch(hip, CLOTH.dark, { opacity: 0.16 });
    g.line(P([[261.5, 602], [264.5, 614], [265.5, 629], [263, 646], [259.5, 663]]), 5).seed(pen);
    OUTFITS.work.lower(b);
  },
};
const CLIMB = { ...WILLEM_POSES.step, far: { paw: toArm([372.8, 471.4]), elbow: toArm([300, 512]), view: 'back', thumbTo: 'down' } };
const W = willem(CLIMB, { day, id: 'willem', outfit: holding });
const man = over(W.figure, WILLEM);
const well13 = upper();
const flat = landing();
const post = newel();
const view = outside();
const bush13 = bushes();
const leaf = doorLeaf();
const frame = windowFrame();
/** The panes, as something that hides the planks behind them. */
const pane = { covers: () => [[GLASS.l - 14, GLASS.t - 14, GLASS.r + 14, GLASS.b + 8], [UP.left, -30, 640, WALL_Y]].map(([l, t, r, b]) => ({ poly: [[l, t], [r, t], [r, b], [l, b]], box: [l, t, r, b] })) };

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><clipPath id="glass"><path d="M${GLASS.l} ${GLASS.t}H${GLASS.r}V${GLASS.b}H${GLASS.l}Z"/></clipPath><clipPath id="rail-left"><path d="M-20 0H${RAIL_CUT}V800H-20Z"/></clipPath><clipPath id="rail-right"><path d="M${RAIL_CUT} 0H620V800H${RAIL_CUT}Z"/></clipPath></defs>
<style>
.stir { transform-origin: ${(TAIL.x + 8).toFixed(0)}px ${(TAIL.y + 8).toFixed(0)}px; animation: stir 6s ease-in-out infinite; }
.breathe { animation: breathe 5s ease-in-out infinite alternate; }
@keyframes stir { 0%, 58%, 100% { transform: rotate(0deg); } 68% { transform: rotate(5deg); } 78% { transform: rotate(-3deg); } 88% { transform: rotate(3deg); } }
@keyframes breathe { from { opacity: 1; } to { opacity: 0.75; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${lower.wall.svg({ hiddenBy: [pane, lower.steps, flat, man] })}
<g clip-path="url(#glass)">${view.svg({ hiddenBy: [bush13, ...PICKERS.map((p) => over(p.figure, p.at))] })}
<!-- from characters/${PICKERS.map((p) => p.from).join(', ')} -->
${bush13.svg()}
${theBasket.svg({ attrs: attrs(BASKET) })}
${picked().svg()}
${PICKERS.map((p) => plain(p.figure.svg({ attrs: attrs(p.at) }))).join('\n')}</g>
${frame.svg()}
${hush().svg()}
${well13.svg({ hiddenBy: [post] })}
${gap().svg()}
${doorFrame().svg()}</g>
<g id="midground">${flat.svg()}
${lower.steps.svg({ hiddenBy: [man] })}
${glow().svg({ attrs: 'class="breathe"' })}
<g clip-path="url(#rail-left)">${rails.left.svg({ hiddenBy: [man, beside(RAIL_CUT, 900)] })}</g>
<g clip-path="url(#rail-right)">${rails.right.svg({ hiddenBy: [man, post, beside(-400, RAIL_CUT)] }).replaceAll('stairs-banister', 'banister-end')}</g>
${post.svg({ hiddenBy: [man] })}
${W.shadow.svg({ attrs: attrs(WILLEM) })}
${doorShade().svg()}
${tailShade.svg()}</g>
<g id="subject">
<!-- from characters/jimmy-faces.svg, the tip of his tail -->
<g class="stir">${tail.svg({ attrs: attrs(TAIL) })}</g>
${leaf.svg()}
<!-- from characters/willem-poses.svg#pose-step + expression-surprised -->
${W.figure.svg({ attrs: attrs(WILLEM) })}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
