// The attic of uncle Willem's house, as in the approved style sample: brown roof planes on both sides, a cross beam, a
// cream gable above a wall of pale planks, a wooden floor, a skylight in the right roof plane with its beam of light.
// The same room every time; only the light of the day part changes.
//
//   attic({ day })                                 // a drawing() of the whole room, 600 x 800
//   attic({ day, things: false, beam: false })     // without the lamp and the bags, without the beam of light
//   attic({ day, door: true, things: false })      // the wall with the attic door: it stands open, the stairs behind it
//
// `rail: false` leaves only the post of the banister, without the rail and the light along it, for someone who stands in front of it in the doorway.
// The door takes the place of the lamp, so with `door` a page places the old things itself:
//   lamp(d, move), bags(d, move)                   // `move` maps points of the room to the place on the page
//   chest(d, x, y, { scale })                      // the old chest, strong and flat on top
//   drawers(d, x, y, { scale })                    // the low chest of drawers, its lower drawer pulled out; empty
//
// The opening of the door is DOOR. The stairs behind it go down to the left; the door swings into the room, to the left.
// The wall meets the floor at y 536, the cross beam lies at y 243 to 276. For a closer view, scale the group.
import { drawing, place } from './ink.mjs';
import { DAY, WHITE, mix } from './palette.mjs';

const WOOD = '#b07a48';
/** Local colours of the old things and the glass. */
const TEAL = DAY.afternoon.teal;
const OCHRE = DAY.afternoon.ochre;
const IRON = { base: '#5d6a6c', dark: '#26323f' };
/** The knobs of the chest of drawers. */
const KNOB = { base: '#7c4a2a', dark: '#2a160f' };

/** The gable and the planks, in the light of the day part. */
const ROOM = (day) => ({
  gable: day.cream ?? day.gold ?? day.peach,
  wall: day.mist ?? day.mauve,
  wallShade: day.deep ?? day.night ?? day.pine,
  /** Through the skylight. The low sun of the evening has no blue in it. */
  sky: day === DAY.evening ? ['#ffe3b0', { base: '#f3a978', dark: day.mauve }] : ['#cfe9df', { base: '#8cc0c4', dark: TEAL }],
});

/** The opening of the attic door in the wall, in the units of the room: its sides, the top and the floor. */
export const DOOR = { left: 110, right: 240, top: 288, floor: 534 };

/** Sawn wood and iron: the corners of a polygon stay corners, rounded off by `r`. */
const sawn = (pts, r = 3) =>
  pts.flatMap((p, i) =>
    [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]].flatMap((q, k) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const at = (by) => [p[0] + ((q[0] - p[0]) * by) / l, p[1] + ((q[1] - p[1]) * by) / l];
      const near = [at(Math.min(r, l * 0.3)), ...(l > r * 8 ? [at(r * 3)] : [])];
      return k ? near : near.reverse();
    }),
  );

/** What is seen through the door: a dim wall, the landing, and the banister of the stairs that go down to the left. */
function doorway(d, day, rail) {
  const { left, right, top, floor } = DOOR;
  const c = ROOM(day);
  const dim = mix(c.wallShade, day.ink, 0.45);
  d.wash(sawn([[left - 5, top - 6], [right + 5, top - 6], [right + 5, floor], [left - 5, floor]]), { base: dim, dark: day.ink }, { miss: 1, shade: 0, edge: 0.4, bloom: false, opacity: 0.94 });
  // the light of the rooms below comes up along the wall
  if (rail) d.patch([[left, 440], [left + 22, 456], [left + 46, 486], [left + 60, 514], [left + 62, floor], [left, floor]], day.ochre ?? day.gold, { opacity: 0.2 });
  for (const x of [144, 179, 212]) d.line([[x, top], [x + 1, 400], [x, 512]], 2, 0.5);
  // the landing, and the first steps down
  const boards = { base: mix(WOOD, day.ink, 0.35), dark: '#2a160f' };
  d.part(sawn([[172, 514], [right + 3, 514], [right + 3, floor + 1], [156, floor + 1]]), boards, { miss: 1, shade: 4, bloom: false }, 3);
  d.part([[134, 528], [158, 526], [156, floor + 1], [128, floor + 1]], boards, { miss: 1, shade: 3, bloom: false }, 2.6);
  // the banister
  const wood = { base: mix(WOOD, day.ink, 0.12), dark: '#2a160f' };
  // Without the rail it is drawn on a sheet that is thrown away, so that the hand's variation goes on as with it.
  const on = rail ? d : drawing('away', { day, seed: d.state() });
  for (const [x, y] of [[122, 494], [141, 476], [160, 458]]) on.line([[x, y], [x + 1, (y + floor) / 2], [x, floor - 2]], 4.4, 1, mix(WOOD, day.ink, 0.3));
  on.part([[182, 428], [182, 440], [146, 473], [left - 2, 507], [left - 2, 494], [144, 460]], wood, { miss: 1, shade: 3, bloom: false }, 3.2);
  d.seed(on.state());
  d.part(sawn([[176, 420], [193, 420], [192, 528], [176, 528]]), wood, { miss: 1, shade: 4, bloom: false }, 3.2);
  d.part(d.oval(184.5, 414, 10, 10, 8, 0.03), wood, { miss: 1, shade: 4, bloom: false }, 3.2);
  // the frame
  const frame = { miss: 2, shade: 4, edge: 0.4 };
  const post = (x) => d.part(sawn([[x, top - 6], [x + 11, top - 6], [x + 11, floor + 2], [x, floor + 2]]), { base: WOOD, dark: '#4a2413' }, frame, 3.4);
  post(left - 11);
  post(right);
  d.part(sawn([[left - 16, top - 13], [right + 16, top - 14], [right + 16, top], [left - 16, top + 1]]), { base: WOOD, dark: '#4a2413' }, frame, 3.4);
}

/** The door itself, of planks, swung open into the room against the wall on the left. Its free edge is nearest to us. */
function doorLeaf(d) {
  const [hinge, free] = [DOOR.left - 6, 44];
  /** From the hinge (0) to the free edge (1), and from the top (0) to the bottom (1). */
  const at = (u, v) => {
    const [t, b] = [DOOR.top + 1 + u * 9, DOOR.floor + u * 30];
    return [hinge + (free - hinge) * u, t + (b - t) * v];
  };
  const edge = (u0, v0, u1, v1) => [at(u0, v0), at((u0 + u1) / 2, (v0 + v1) / 2), at(u1, v1)];
  const slab = (u0, v0, u1, v1) => sawn([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
  d.patch([at(0, 0.99), at(1, 0.985), [free + 14, DOOR.floor + 42], [hinge + 22, DOOR.floor + 9]], '#4a2a1c', { opacity: 0.3 });
  d.part(slab(0, 0, 1, 1), { base: '#c08a54', dark: '#4a2413' }, { miss: 2, shade: 7, opacity: 0.9 }, 4.2);
  for (const u of [0.3, 0.64]) d.line(edge(u, 0.01, u + d.jit(0.03), 0.99), 2.4, 0.6);
  for (const v of [0.12, 0.8]) d.part(slab(0.03, v, 0.97, v + 0.075), { base: WOOD, dark: '#4a2413' }, { miss: 1, shade: 3, bloom: false }, 3);
  // the latch, at the free edge
  d.part(slab(0.76, 0.46, 0.92, 0.55), IRON, { miss: 1, shade: 2, bloom: false }, 2.6);
  d.line([at(0.84, 0.49), at(0.7, 0.505), at(0.55, 0.5)], 4);
}

const same = (pts) => pts;
/** Something old at the back: a paler wash and a thinner line. */
const oldThing = (d, move) => (p, base, dark) => d.part(move(p), { base, dark }, { opacity: 0.78, miss: 4 }, 3.2);

/** The standing lamp, x 12 to 82, y 284 to 540 in the room. */
export function lamp(d, move = same) {
  d.line(move([[46, 340], [48, 440], [44, 540]]), 4.4, 0.85);
  oldThing(d, move)([[26, 290], [48, 284], [68, 292], [82, 344], [48, 352], [12, 344]], OCHRE, '#8a5a1c');
}

/** The stack of bags, x 386 to 478, y 366 to 546 in the room. */
export function bags(d, move = same) {
  const old = oldThing(d, move);
  old([[386, 478], [430, 472], [478, 480], [478, 540], [432, 546], [386, 540]], '#c99a5e', '#6a3f20');
  old([[394, 424], [434, 420], [470, 428], [468, 476], [430, 480], [392, 474]], TEAL, '#123f4a');
  old([[404, 384], [436, 378], [462, 386], [460, 422], [432, 425], [402, 420]], OCHRE, '#8a5a1c');
  d.line(move([[422, 379], [426, 366], [442, 366], [446, 380]]), 3.2).line(move([[406, 481], [405, 541]]), 2.6).line(move([[460, 481], [461, 542]]), 2.6).line(move([[394, 446], [432, 449], [468, 446]]), 2.2, 0.7);
}

/**
 * The old chest: heavy boards, two iron bands, and a flat lid that a bear or a dino can stand on. x, y is the middle of
 * its front, on the floor. At scale 1, the scale of the bears around it, it is 254 wide; the front goes up to y -150, the
 * lid to y -188 at the back. `only: 'box'` and `only: 'lid'` draw one of the two, for something between them.
 */
export function chest(d, x, y, { scale = 1, line = 3.4, opacity = 0.84, only } = {}) {
  const T = place(x, y, 0, scale);
  const wood = { base: '#94623c', dark: '#40210f' };
  const look = { opacity, miss: 2, shade: 8 };
  const small = { ...look, shade: 3, bloom: false };
  if (only !== 'lid') {
    d.part(T(sawn([[-118, -124], [118, -124], [113, 0], [-113, 0]], 5)), wood, { ...look, shade: 13 }, line * 1.15);
    for (const v of [-82, -41]) d.line(T([[-114, v], [-20, v + 2], [113, v - 1]]), line * 0.7, 0.6);
    for (const s of [-75, 75]) d.part(T(sawn([[s - 9, -122], [s + 9, -122], [s + 8, 1], [s - 8, 1]])), IRON, small, line * 0.8);
  }
  if (only !== 'box') {
    // the top, seen a little from above, then the front of the lid
    d.part(T(sawn([[-112, -187], [112, -187], [127, -147], [-127, -147]], 4)), { base: '#b07d4e', dark: '#40210f' }, { ...look, shade: 5 }, line);
    for (const s of [-1, 1]) d.patch(T([[s * 62, -186], [s * 78, -186], [s * 84, -148], [s * 66, -148]]), IRON.base, { sharp: true, opacity: 0.75, line: line * 0.6 });
    d.line(T([[-119, -168], [0, -170], [119, -168]]), line * 0.6, 0.5);
    d.part(T(sawn([[-127, -150], [127, -150], [126, -117], [-126, -117]], 4)), wood, { ...look, shade: 6 }, line * 1.15);
    for (const s of [-75, 75]) d.part(T(sawn([[s - 10, -150], [s + 10, -150], [s + 10, -116], [s - 10, -116]])), IRON, small, line * 0.8);
    d.part(T([[-13, -132], [13, -132], [12, -100], [0, -94], [-12, -100]]), IRON, small, line * 0.8);
  }
  return d;
}

/**
 * The open drawer of `drawers`, for who or what is in it: at scale 1, from its x, y. `seat` is the bottom someone sits
 * on, `half` half the room between the sides, and `rim` the upper edge of its front.
 */
export const DRAWER = { seat: -22, half: 112, rim: -73 };

/**
 * The low, sturdy chest of drawers, seen from the front and a little from above: two wide drawers, the upper one shut and
 * the lower one pulled out towards us. x, y is the middle of the front of the open drawer, on the floor. At scale 1, the
 * scale of the bears around it, it is 282 wide and 212 high.
 *
 * For someone in the drawer: draw `only: 'back'` (the chest and the inside of the drawer), then who sits in it, then
 * `only: 'front'` (the front of the drawer). Without `only` it is the whole thing, empty.
 * `knobs` are the knobs of the shut drawer that are drawn, -1 the left and 1 the right one: leave one out when only a scrap
 * of it would show behind someone.
 */
export function drawers(d, x, y, { scale = 1, line = 4.2, opacity = 0.9, only, knobs = [-1, 1] } = {}) {
  const T = place(x, y, 0, scale);
  const wood = { base: '#a2703f', dark: '#40210f' };
  const light = { base: '#c08a54', dark: '#4a2413' };
  const look = { opacity, miss: 2, shade: 8 };
  const small = { ...look, shade: 3, bloom: false, miss: 1 };
  const box = (pts, color, options, w, r = 3) => d.part(T(sawn(pts, r)), color, options, line * w);
  const grain = (...pts) => d.line(T(pts), line * 0.45, 0.45);
  const knob = (kx, ky, r, on = d) => on.part(T(on.oval(kx, ky, r, r * 0.94, 8, 0.03)), KNOB, { ...small, opacity: 1 }, line * 0.8);
  if (only !== 'front') {
    // short feet, the body, and the top with its edge
    for (const s of [-1, 1]) box([[s * 122 - 13, -44], [s * 122 + 13, -44], [s * 122 + 10, -20], [s * 122 - 10, -20]], wood, small, 0.9);
    box([[-134, -186], [134, -186], [134, -36], [-134, -36]], wood, { ...look, shade: 12 }, 1, 5);
    box([[-122, -212], [122, -212], [141, -190], [-141, -190]], light, { ...look, shade: 4 }, 1, 4);
    box([[-141, -192], [141, -192], [140, -178], [-140, -178]], wood, small, 1, 4);
    // the upper drawer, shut
    box([[-119, -168], [119, -168], [118, -118], [-118, -118]], light, { ...look, shade: 6 }, 0.85, 5);
    grain([-108, -142], [-60, -140], [-22, -143]);
    grain([30, -148], [70, -146], [104, -149]);
    for (const s of [-1, 1]) {
      // one that is left out goes on a sheet that is thrown away, so that the hand's variation goes on as with it
      const on = knobs.includes(s) ? d : drawing('away', { day: DAY.afternoon, seed: d.state() });
      knob(s * 95, -143, 8.5, on);
      d.seed(on.state());
    }
    // where the lower drawer came out, the inside of the drawer, and the upper edges of its sides
    box([[-119, -107], [119, -107], [119, -40], [-119, -40]], { base: '#4f2c1a', dark: '#1d1210' }, { ...small, opacity: 1, edge: 0.4 }, 0.85);
    d.patch(T([[-112, -84], [112, -84], [118, -56], [118, -30], [-118, -30], [-118, -56]]), '#7a4a2a', { sharp: true });
    d.patch(T([[-112, -84], [-20, -84], [-60, -30], [-118, -30], [-118, -56]]), '#3a1c0e', { sharp: true, opacity: 0.35 });
    for (const s of [-1, 1]) box([[s * 107, -88], [s * 117, -88], [s * 128, -64], [s * 116, -64]], light, small, 0.75, 2);
  }
  if (only !== 'back') {
    // the front of the open drawer, closest to us
    box([[-130, -73], [130, -73], [133, -62], [-133, -62]], light, small, 0.85);
    box([[-134, -64], [134, -64], [131, -3], [-131, -3]], light, { ...look, opacity: 0.96, shade: 9 }, 1.1, 6);
    grain([-118, -20], [-60, -17], [-10, -19]);
    grain([20, -50], [70, -52], [112, -49]);
    for (const s of [-1, 1]) knob(s * 74, -34, 11);
  }
  return d;
}

export function attic({ day, id = 'attic', things = true, beam = true, door = false, rail = true }) {
  const d = drawing(id, { day, seed: 11 });
  const c = ROOM(day);
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  // gable wall: cream at the top, teal planks behind the characters
  const stain = { under: false, shade: 0, edge: 0.05 };
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 560], [300, 570], [-20, 560]], { base: c.gable }, { under: false, shade: 0, edge: 0, opacity: 0.85 });
  d.wash([[96, 58], [190, 36], [270, 74], [252, 150], [150, 176], [92, 132]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.14 });
  d.wash([[322, 118], [430, 140], [470, 214], [392, 240], [300, 206]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.15 });
  const planks = [-10, 74, 160, 250, 344, 432, 520, 612];
  for (let i = 0; i < planks.length - 1; i++) {
    const [a, b] = [planks[i], planks[i + 1]];
    const top = 268 + d.jit(5);
    d.wash([[a + 3, top], [(a + b) / 2, top - 3], [b - 3, top + 2], [b - 1, 410], [b - 4, 548], [(a + b) / 2, 552], [a + 2, 546], [a + 4, 400]], { base: c.wall, dark: c.wallShade }, { under: false, miss: 4, shade: 0, edge: 0.3, opacity: 0.7 + (i % 2) * 0.2 });
    d.line([[b + d.jit(3), 270], [b + d.jit(4), 400], [b + d.jit(3), 540]], 2.4, 0.45);
  }
  d.wash([[40, 250], [200, 244], [420, 246], [566, 238], [572, 264], [420, 272], [200, 270], [34, 276]], { base: WOOD, dark: '#4a2413' }, { under: false, shade: 6, edge: 0.45 });
  d.line([[36, 250], [250, 243], [420, 248], [568, 238]], 4).line([[34, 276], [230, 269], [430, 273], [574, 263]], 5);
  d.line([[110, 260], [190, 257]], 2, 0.6).line([[330, 262], [382, 259], [420, 262]], 2, 0.6);

  if (door) doorway(d.seed(4711), day, rail);
  d.seed(1869800478);
  d.wash([[-20, 536], [200, 532], [400, 540], [620, 530], [620, 820], [-20, 820]], { base: '#e7bd72', dark: '#7a4a22' }, { under: false, miss: 4, shade: 0, edge: 0.3, bloom: false });
  d.line([[-10, 537], [190, 533], [390, 541], [610, 532]], 3.4, 0.8);
  for (const [a, b] of [[40, -120], [160, 66], [262, 230], [356, 388], [462, 552], [560, 710]]) d.line([[a, 540], [(a + b) / 2 + d.jit(4), 668], [b, 806]], 2.2, 0.45);
  d.hatch(330, 772, 4, 24, -10, 12, 1.6, 0.4).hatch(520, 560, 5, 18, 60, 8, 1.6, 0.4);

  if (door) doorLeaf(d.seed(4712));

  // old things at the back: a lamp and a stack of bags
  d.seed(1187255738);
  if (things) {
    lamp(d);
    bags(d);
  }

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
  d.patch(pane, c.sky[0], { sharp: true });
  d.wash([[500, 160], [530, 142], [570, 214], [546, 236]], c.sky[1], { under: false, shade: 0, edge: 0.2, opacity: 0.75 });
  d.patch([[506, 178], [518, 168], [528, 180], [542, 186], [540, 200], [524, 196], [512, 192]], WHITE, { opacity: 0.9 });
  pane.forEach((p, i) => d.line([p, pane[(i + 1) % 4]], 4.6));
  d.line([[499, 140], [530, 192], [561, 244]], 3.6);

  // beam of light, down to the middle of the floor
  if (beam) {
    d.beam('M480 158L540 256Q500 500 448 712Q340 752 190 708Q330 430 480 158Z', '#ffe58f', 0.34);
    d.beam('M498 192L530 244Q470 500 392 716Q330 728 270 712Q390 450 498 192Z', '#fff6c4', 0.3);
    d.line([[470, 186], [400, 310], [356, 392]], 2, 0.3, '#b8862a').line([[530, 280], [496, 420], [470, 520]], 2, 0.3, '#b8862a');
  }
  return d;
}
