// The house of uncle Willem and the bears, "het klushuis": stone below, timber above, a wide slate roof that has been patched,
// a skylight in it, a round-topped green front door, and a workshop built against the right side.
//
//   const { figure, shadow } = house({ scale: 0.078, line: 2.3, day: DAY.morning });
//   shadow.svg({ attrs: 'transform="translate(400 440)"' })   // on the ground, in the midground
//   figure.svg({ attrs: 'transform="translate(400 440)"' })   // origin on the ground, in the middle of the front door
//
// It is drawn at its final size, so that the ink keeps its weight: give `scale` here, never in the transform. `scale` is that
// of a bear standing at the front door. Below FAR the small things (boards, stones, tiles) are left out.
//
// Run directly it writes characters/house.svg, with Willem and Tim at the door for scale.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { drawing } from './ink.mjs';
import { DAY, WHITE } from './palette.mjs';
import { tim } from './tim.mjs';
import { willem } from './willem.mjs';

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const HONEY = { base: '#d99d5c', dark: '#6a3a1c' };
const STONE = { base: '#d3bcb4', dark: '#6e5468' };
const SLATE = { base: '#7a78ab', dark: '#3b3766' };
const OCHRE = { base: '#e3a84a', dark: '#7a4a1a' };
const CREAM = { base: '#fbe6c4', dark: '#9a7050' };
const GLASS = { base: '#8fcbd0', dark: '#2f6c78' };
const DOOR = { base: '#3a8f83', dark: '#1c4a52' };
const SHADE = '#4a2a1c';

/** Below this scale the house is far away and keeps only its large shapes. */
const FAR = 0.2;

/**
 * Real sizes, in the units of the bears (Tim is 300, uncle Willem 450). x to the right along the front, y up, z away from us;
 * the front is at z 0. The upper floor has low walls, and above it lies the attic, up to the ridge.
 */
const WIDE = 1600;
const DEEP = 1100;
const FLOOR = 630;
const WALL = 1080;
const RIDGE = 1600;
/** How far the roof sticks out, in front and at the sides. */
const EAVE = 110;
const SIDE = 90;
/** The front door: its middle, half its width and its height. Uncle Willem, 450 high and 380 wide, walks in upright. */
export const FRONT_DOOR = { x: 720, half: 200, high: 520 };
const SLOPE = (RIDGE - WALL) / (DEEP / 2);
/** The workshop: against the right wall, its front a little further back. */
const SHOP = { x0: WIDE, x1: WIDE + 500, z0: 100, z1: 800, low: 560, high: 850 };

/**
 * From real sizes to the page: we look at the front from a little to the left and from above. Lines that are parallel stay
 * parallel, so all the walls and roofs agree.
 */
const on = (x, y, z = 0) => [x - FRONT_DOOR.x - 0.42 * z, -y - 0.2 * z];
/** A point on the front slope of the roof: x along it, t from the ridge (0) to the eave (1). */
const tile = (x, t) => {
  const z = DEEP / 2 - t * (DEEP / 2 + EAVE);
  return on(x, WALL + SLOPE * z, z);
};
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** A form with straight sides and slightly rounded corners. */
const straight = (...c) => c.flatMap((a, i) => [0.04, 0.35, 0.65, 0.96].map((t) => mid(a, c[(i + 1) % c.length], t)));

/**
 * @param scale  how large it is: 1 is the size of the bears at scale 1
 * @param line   the weight of its outlines
 * @param day    a day part from palette.mjs
 */
export function house({ scale = 0.4, line = 4.4, day = DAY.afternoon, id = 'house', seed = 612 } = {}) {
  const d = drawing(id, { day, seed });
  const close = scale >= FAR;
  const S = (pts) => pts.map(([x, y]) => [x * scale, y * scale]);
  const slip = close ? 1.4 : 0.4;
  const form = (corners, color, { shade = 0.02, w = 1, opacity = 0.96, bloom = false } = {}) => {
    // `shade` is how deep the shadow side is, as a part of the house.
    d.part(S(corners), color, { shade: Math.max(1.4, shade * 1000 * scale), miss: slip, opacity, bloom, edge: close ? 0.3 : 0.16 }, line * w);
  };
  const block = (corners, ...rest) => form(straight(...corners), ...rest);
  /** Something small on a wall or the roof: flat, without shading, when the house is far away. */
  const small = (corners, color, options) => {
    if (close) block(corners, color, options);
    else d.patch(S(straight(...corners)), color.base, { line: line * options.w * 0.75 });
  };
  const stroke = (pts, w = 0.5, opacity = 0.55) => d.line(S(pts), line * w, opacity);
  /** Boards or courses across a wall, from one side to the other. */
  const rows = (ys, [x0, x1], z = 0) => ys.forEach((y) => stroke([on(x0, y, z), on((x0 + x1) / 2, y - 6, z), on(x1, y + 3, z)]));
  /** An upright bar when the house is far away: a stroke that short would only be a blot. */
  const bar = ([x, y], [, y1]) => d.patch(S([[x - 9, y], [x + 9, y], [x + 9, y1], [x - 9, y1]]), day.ink, { sharp: true, opacity: 0.85 });
  /** A window in the front wall; x, y its lower left corner. */
  const pane = (x, y, w, h) => {
    small([on(x - 32, y + h + 30), on(x + w + 32, y + h + 34), on(x + w + 32, y - 30), on(x - 32, y - 30)], CREAM, { shade: 0.008, w: 0.75 });
    if (close) block([on(x, y + h), on(x + w, y + h), on(x + w, y), on(x, y)], GLASS, { shade: 0.012, w: 0.6 });
    else d.patch(S(straight(on(x, y + h), on(x + w, y + h), on(x + w, y), on(x, y))), GLASS.base);
    if (!close) return bar(on(x + w / 2, y + h), on(x + w / 2, y));
    stroke([on(x + w / 2, y + h), on(x + w / 2, y)], 0.6, 1);
    stroke([on(x, y + h / 2), on(x + w, y + h / 2)], 0.6, 1);
    d.patch(S([on(x + w * 0.1, y + h * 0.62), on(x + w * 0.32, y + h * 0.92), on(x + w * 0.42, y + h * 0.92), on(x + w * 0.1, y + h * 0.5)]), WHITE, { opacity: 0.8 });
    stroke([on(x - 52, y - 40), on(x + w + 52, y - 38)], 0.95, 1);
  };

  // --- the workshop
  const { x0, x1, z0, z1, low, high } = SHOP;
  block([on(x0 - 60, low, z0), on(x1, low, z0), on(x1, 0, z0), on(x0 - 60, 0, z0)], WOOD);
  if (close) for (const x of [x0 + 24, x1 - 36]) stroke([on(x, low - 20, z0), on(x + 3, 10, z0)]);
  const [a, b] = [x0 + 95, x1 - 70];
  small([on(a, 465, z0), on(b, 465, z0), on(b, 0, z0), on(a, 0, z0)], HONEY, { shade: 0.012, w: 0.8 });
  if (close) stroke([on((a + b) / 2, 460, z0), on((a + b) / 2, 6, z0)], 0.6, 1);
  else bar(on((a + b) / 2, 465, z0), on((a + b) / 2, 0, z0));
  if (close) for (const s of [-1, 1]) d.blot(S(d.oval(...on((a + b) / 2 + s * 34, 225, z0), 12, 12, 7)));
  const shed = (x, t) => on(x, low + (high - low) * t, z0 + (z1 - z0) * t);
  block([shed(x0 - 60, 1), shed(x1 + 60, 1), shed(x1 + 60, -0.12), shed(x0 - 60, -0.12)], SLATE, { shade: 0.014 });

  // --- the chimney, on the far side of the ridge
  const flue = (x, y) => on(x, y, DEEP * 0.62);
  block([flue(1220, 1850), flue(1400, 1850), flue(1400, 1350), flue(1220, 1350)], STONE, { w: 0.9 });
  small([flue(1190, 1880), flue(1430, 1880), flue(1430, 1800), flue(1190, 1800)], WOOD, { shade: 0.006, w: 0.8 });

  // --- the left side: a stone wall with a timber gable on it, all of it in the shade
  const side = [on(0, WALL), on(0, RIDGE, DEEP / 2), on(0, WALL, DEEP), on(0, FLOOR, DEEP), on(0, FLOOR)];
  block([on(0, FLOOR, DEEP), on(0, FLOOR), on(0, 0), on(0, 0, DEEP)], STONE, { shade: 0.01 });
  block(side, WOOD, { shade: 0.01 });
  d.patch(S([...side.slice(0, 3), on(0, 0, DEEP), on(0, 0)]), SLATE.dark, { opacity: 0.2, sharp: true });
  if (close) for (const y of [780, 920, 1060]) stroke([on(0, y, 60), on(0, y, DEEP - 60)]);
  small([on(0, 1010, 660), on(0, 1010, 400), on(0, 750, 400), on(0, 750, 660)], CREAM, { shade: 0.006, w: 0.75 });
  d.patch(S(straight(on(0, 980, 625), on(0, 980, 435), on(0, 780, 435), on(0, 780, 625))), GLASS.base);
  if (close) stroke([on(0, 985, 530), on(0, 775, 530)], 0.6, 1);
  else bar(on(0, 980, 530), on(0, 780, 530));
  // the edge of the back of the roof, which sticks out over the gable
  const verge = (z, y = 0) => on(-SIDE, WALL + SLOPE * (z < DEEP / 2 ? z : DEEP - z) + y, z);
  d.patch(S([on(0, RIDGE, DEEP / 2), on(0, WALL, DEEP), verge(DEEP + EAVE, -40), verge(DEEP / 2, -50)]), WOOD.dark, { opacity: 0.8, sharp: true });
  // it runs on under the front of the roof, so that nothing shows between the two at the ridge
  block([verge(DEEP / 2 - 130, 6), verge(DEEP / 2, 6), verge(DEEP + EAVE, 14), verge(DEEP + EAVE, -62), verge(DEEP / 2, -84)], SLATE, { shade: 0.005, w: 0.85 });

  // --- the front: timber on stone, with a beam between them
  block([on(0, WALL), on(WIDE, WALL), on(WIDE, FLOOR), on(0, FLOOR)], HONEY);
  if (close) rows([740, 850], [14, WIDE - 14]);
  block([on(0, FLOOR), on(WIDE, FLOOR), on(WIDE, 0), on(0, 0)], STONE);
  if (close) {
    // a few of its stones, at the corners
    for (const [x, y, w, h] of [[16, 30, 150, 92], [24, 140, 92, 84], [1420, 32, 164, 96], [1494, 146, 90, 90], [1250, 26, 130, 70], [260, 28, 120, 66]]) {
      const [cx, cy] = on(x + w / 2, y + h / 2);
      const stone = d.oval(cx, cy, w / 2, h / 2, 8, 0.1);
      stroke([...stone, stone[0]], 0.5, 0.45);
    }
  }
  block([on(-24, FLOOR + 32), on(WIDE + 24, FLOOR + 36), on(WIDE + 24, FLOOR - 34), on(-24, FLOOR - 30)], WOOD, { shade: 0.006, w: 0.8 });

  // --- the front door
  const { x: door, half, high: top } = FRONT_DOOR;
  const arch = (r, h) => [on(door - r, 0), on(door - r, h * 0.35), on(door - r, h * 0.66), on(door - r * 0.76, h * 0.9), on(door, h), on(door + r * 0.76, h * 0.9), on(door + r, h * 0.66), on(door + r, h * 0.35), on(door + r, 0), on(door, -4)];
  form(arch(half + 52, top + 54), WOOD, { shade: 0.01, w: 0.95 });
  form(arch(half, top), DOOR, { shade: 0.014, w: close ? 0.75 : 0.6, opacity: 0.98 });
  if (close) {
    for (const s of [-1, 1]) stroke([on(door + s * 68, top - 26), on(door + s * 68, 10)], 0.5, 0.6);
    form(d.oval(...on(door, 385), 50, 50, 8), GLASS, { shade: 0.005, w: 0.65 });
    d.blot(S(d.oval(...on(door + 142, 215), 17, 17, 7)));
  }

  // --- the windows
  pane(150, 235, 230, 220);
  pane(1150, 235, 260, 220);
  pane(170, 716, 230, 136);
  pane(1165, 716, 230, 136);

  // --- the roof
  const [left, right] = [-SIDE, WIDE + SIDE];
  block([tile(left, 0), tile(right, 0), tile(right, 1), tile(left, 1)], SLATE, { shade: 0.026, w: 1.1, opacity: 0.98, bloom: close });
  const down = ([x, y], n) => [x, y + n];
  small([tile(left, 1), tile(right, 1), down(tile(right, 1), 54), down(tile(left, 1), 54)], WOOD, { shade: 0.005, w: 0.8 });
  // a few tiles, not everywhere
  const course = (t, from, to) => {
    const n = 2 * Math.round((to - from) / 110);
    stroke(Array.from({ length: n + 1 }, (_, i) => down(tile(from + ((to - from) * i) / n, t), i % 2 ? 22 : 0)));
  };
  if (close) for (const row of [[0.24, 60, 390], [0.3, 1260, 1590], [0.86, 640, 1080]]) course(...row);
  // patched: a piece with ochre tiles, and two boards
  small([tile(110, 0.56), tile(350, 0.56), tile(350, 0.86), tile(110, 0.86)], OCHRE, { shade: 0.007, w: 0.7 });
  if (close) stroke([tile(118, 0.71), tile(342, 0.71)], 0.5, 0.7);
  if (close) for (const [x, t] of [[190, 0.56], [270, 0.56], [230, 0.71]]) stroke([tile(x, t), tile(x, t + 0.15)], 0.5, 0.7);
  small([tile(1200, 0.61), tile(1500, 0.6), tile(1500, 0.73), tile(1200, 0.74)], HONEY, { shade: 0.005, w: 0.65 });
  small([tile(1255, 0.76), tile(1545, 0.75), tile(1545, 0.88), tile(1255, 0.89)], WOOD, { shade: 0.005, w: 0.65 });
  // the ridge
  d.line(S([tile(left - 14, 0), tile(WIDE / 2, -0.012), tile(right + 14, 0)]), line * 1.25);
  // the skylight of the attic
  small([tile(670, 0.18), tile(970, 0.18), tile(970, 0.7), tile(670, 0.7)], CREAM, { shade: 0.007, w: 0.85 });
  small([tile(712, 0.25), tile(928, 0.25), tile(928, 0.63), tile(712, 0.63)], GLASS, { shade: 0.01, w: 0.6 });
  if (close) {
    stroke([tile(820, 0.25), tile(820, 0.63)], 0.6, 1);
    d.patch(S([tile(737, 0.3), tile(790, 0.29), tile(775, 0.4), tile(737, 0.44)]), WHITE, { opacity: 0.8 });
  }

  // the doorstep, on the ground
  small([on(door - 285, 26, -30), on(door + 285, 26, -30), on(door + 300, -22, -60), on(door - 300, -22, -60)], STONE, { shade: 0.004, w: 0.75 });

  // what it throws on the ground, to the lower left, and the dark along the foot of the walls
  const g = drawing(`${id}-shadow`, { day, seed: seed + 7 });
  g.patch(S([on(20, 0, DEEP), on(-190, 0, DEEP * 0.8), on(-160, 0, 0), on(-60, 0, -130), on(500, 0, -140), on(WIDE, 0, -90), on(x1 + 50, 0, 40), on(x1 + 20, 0, 200), on(400, 0, 200)]), SHADE, { opacity: 0.26 });
  return { figure: d, shadow: g };
}

// --- the sheet -------------------------------------------------------------------------------------------------------

function main() {
  const day = DAY.afternoon;
  const [w, h, s] = [1440, 890, 0.4];
  const paper = drawing('paper', { day, seed: 11 }).patch([[0, 0], [w, 0], [w, h], [0, h]], day.paper, { sharp: true });
  const at = (x, y, k) => ({ attrs: `transform="translate(${x} ${y})${k ? ` scale(${k})` : ''}"` });
  const large = house({ scale: s, id: 'house-close' });
  const small = house({ scale: 0.078, line: 2.3, id: 'house-far' });
  // They stand right in front of the door: Tim before it, uncle Willem beside it.
  const [T, W] = [tim('front', { id: 'pose-tim' }), willem('front', { id: 'pose-willem' })];
  const [door, floor] = [560, 834];
  const bears = [[W, at(door + 166, floor + 14, s)], [T, at(door, floor + 14, s)]];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<g id="background">${paper.svg()}</g>
<g id="midground">
${large.shadow.svg(at(door, floor))}
${small.shadow.svg(at(1300, 200))}
${bears.map(([bear, place]) => bear.shadow.svg(place)).join('\n')}
</g>
<g id="subject">
${large.figure.svg(at(door, floor))}
${small.figure.svg(at(1300, 200))}
${bears.map(([bear, place]) => bear.figure.svg(place)).join('\n')}
</g>
</svg>
`;
  writeFileSync(process.argv[2] ? `${process.argv[2]}/house.svg` : new URL('../characters/house.svg', import.meta.url), svg);
  console.log(`house.svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
