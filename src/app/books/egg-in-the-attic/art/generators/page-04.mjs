// Page 4 of egg-in-the-attic: down the long hill. The hill falls to the page right and away from us. The path comes out of the wood
// at the left, runs down under the bears, turns at the right and goes on to the front door of the house, at the foot of the
// hill and the edge of the wood. The egg bounces ahead, from Tim towards the house; its arcs and puffs of dust show the way it
// came. Tim runs after it, Benny cheers, Pom runs along last. Beyond the house, far off in the valley, lies the farm of
// farmer Hans. The egg bounces a little, a fern sways.
//
// One scale for everything. On the hill a spot at x with scale s lies at y = 409 + 480 s + 0.27 (x - 300) (`spot`): further away is
// higher on the page and smaller, and the ground under the bears falls 15 degrees to the page right. The valley beyond the house
// is flat and runs on to the horizon at y 175; there y = 175 + 4560 s (`valley`). Real sizes in the units of the bears.
//
//   what                 real height   scale   ground y   height on the page
//   Pom                  268           0.665   663        178
//   Benny                283           0.68    701        192 standing
//   Tim                  300           0.71    762        213 standing
//   egg, in its bounce   236 to 280    0.35    644        90      beside Tim it would be 170 or more
//   front door           520           0.07    493        36      Tim would be 21 there, uncle Willem 32
//   house to the ridge   1600          0.07    493        112     120 with the depth of the roof
//   barn of the farm     1580          0.024   284        38      Tim would be 7 there
//
// Pose spec. All three go to the page right, down the path, and lean along with the slope; near side = the bear's own right.
// Tim:   `chase`, 3/4, leaning forward, off the ground. Right leg, near, reaches ahead with a bent knee, toes a little up; left
//        leg, far, is kicked back, the sole behind him. Both hands `open`,
//        palms to us, elbows out and down, forearms up, thumbs on the inside, towards his head: right hand, near, page left,
//        thumb page right; left hand, far, page right, thumb page left. Gaze: at the egg, straight ahead.
// Benny: `cheer`, 3/4, running. Both hands `open`, palms to us, thumbs towards his head. Eyes shut, laughing.
// Pom:   `run`, 3/4, leaning forward, off the ground: right leg, near, reaches ahead, about to land on
//        its heel; left leg, far, is kicked back, the sole behind her. Arms bent, against the legs: right hand, near, `rest`, back view, elbow back,
//        beside her bib; left hand, far, the same, paw ahead. No thumbs shown. Delighted, eyes on the others and the egg ahead.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { house } from '../../../../series/three-bears/art/generators/house.mjs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { eggOutline, shell } from './egg.mjs';
import { bush, frond, lobe, tuft } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../page-04.svg', import.meta.url);
const day = DAY.morning;

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const MINT = { base: day.mint, dark: '#1f5f58' };
const PINE = { base: day.pine, dark: '#1c4a52' };
const LEAF = { base: day.leaf, dark: '#3f7a4a' };
const MIST = { base: day.mist, dark: day.pine };
const PATH = { base: day.peach, dark: '#b98a86' };
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

/**
 * The ground of the hill: the height on the page at x where things have scale s, and the scale at a point on the page.
 * The hill falls away from us and, by FALL, to the page right.
 */
const FALL = 0.27;
const spot = (x, s) => 409 + 480 * s + FALL * (x - 300);
const scaleAt = (x, y) => (y - 409 - FALL * (x - 300)) / 480;
/** The same for the flat valley beyond the house. */
const valley = (s) => 175 + 4560 * s;

/** A bear on the hill, leaning along with the slope. `floor` places the shadow of a bear that runs upright: it follows the slope. */
const at = (x, s, lean) => ({ attrs: `transform="translate(${x} ${Math.round(spot(x, s))}) rotate(${lean}) scale(${s})"` });
const BEARS = {
  pom: { at: at(58, 0.665, 0), floor: at(58, 0.665, 6), ...pom('run', { day, id: 'pom' }) },
  benny: { at: at(172, 0.68, 6), ...benny('cheer', { day, id: 'benny' }) },
  tim: { at: at(345, 0.71, 8), ...tim('chase', { day, id: 'tim' }) },
};
const { tim: t, benny: b, pom: p } = BEARS;

/** Where the egg comes down next, its scale there, and how high it is in its bounce. */
const EGG_AT = { x: 547, s: 0.35, up: 28 };
const EGG_Y = spot(EGG_AT.x, EGG_AT.s);
const EGG = eggOutline(EGG_AT.x, EGG_Y - EGG_AT.up - 43, { size: 1.07 * EGG_AT.s, turn: 34 });

/** The front door of the house. */
const DOOR = { x: 488, s: 0.07 };
const home = house({ scale: DOOR.s, line: 2.2, day });
const HOME = { attrs: `transform="translate(${DOOR.x} ${Math.round(spot(DOOR.x, DOOR.s))})"` };

// --- far away ---------------------------------------------------------------------------------------------------------

function sky() {
  const d = drawing('sky', { day, seed: 21 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 420], [300, 430], [-20, 420]], MIST, { under: false, shade: 0, edge: 0, opacity: 0.6 });
  d.patch([[330, -20], [470, -30], [620, -20], [620, 166], [520, 190], [420, 160], [350, 90]], day.peach, { opacity: 0.9 });
  return d;
}

/** The valley: hills on the horizon, fields, and hedges between them. */
function distance() {
  const d = drawing('distance', { day: { ...day, ink: mix(day.ink, day.mint, 0.45) }, seed: 24 });
  const far = { shade: 0, edge: 0.08, bloom: false };
  const hills = [[-24, 200], [110, 176], [250, 190], [360, 168], [460, 150], [540, 166], [630, 158]];
  d.wash([...hills, [630, 470], [-24, 470]], MIST, { ...far, opacity: 0.75 }).line(hills, 1.8, 0.5);
  const near = [[-24, 226], [160, 214], [330, 222], [450, 204], [540, 212], [630, 200]];
  d.wash([...near, [630, 470], [-24, 470]], { base: mix(day.leaf, day.mist, 0.6), dark: day.pine }, { ...far, opacity: 0.85 }).line(near, 1.8, 0.45);
  d.patch([[440, 306], [520, 296], [620, 300], [620, 334], [520, 336], [452, 326]], mix(day.leaf, day.peach, 0.35), { opacity: 0.7 });
  d.patch([[420, 252], [500, 240], [540, 248], [470, 262]], mix(day.mint, day.mist, 0.4), { opacity: 0.6 });
  d.line([[446, 344], [520, 338], [606, 346]], 1.8, 0.4).line([[440, 300], [520, 293], [606, 297]], 1.6, 0.35);
  return d;
}

/** The farm of farmer Hans: a barn with a silo, a small house and a few trees, pale and tiny. */
function farm() {
  const d = drawing('farm', { day: { ...day, ink: mix(day.ink, day.mint, 0.3) }, seed: 25 });
  const s = 0.024;
  const y = valley(s);
  const pale = (base, dark = '#6a5a92') => ({ base: mix(base, day.mist, 0.3), dark });
  const thin = { shade: 0, edge: 0, bloom: false, miss: 0.4, opacity: 0.95 };
  const straight = (...c) => c.flatMap((a, i) => [0.05, 0.35, 0.65, 0.95].map((k) => [a[0] + (c[(i + 1) % c.length][0] - a[0]) * k, a[1] + (c[(i + 1) % c.length][1] - a[1]) * k]));
  const box = (x, w, h, low = 0) => straight([x, y - h], [x + w, y - h], [x + w, y - low], [x, y - low]);
  for (const [x, r] of [[566, 11], [580, 8], [462, 8]]) d.part(d.oval(x, y - r, r, r * 1.2, 8, 0.1), pale(day.mint), thin, 1.5);
  d.part(box(478, 11, 34), pale('#d3bcb4'), thin, 1.5).part([[477, y - 33], [479, y - 40], [484, y - 42], [489, y - 40], [491, y - 33]], pale('#7a78ab'), thin, 1.5);
  d.part(box(492, 42, 20), pale('#d99d5c'), thin, 1.6);
  d.part(straight([488, y - 19], [497, y - 32], [513, y - 38], [529, y - 32], [538, y - 19]), pale('#b07a48'), thin, 1.7);
  d.patch(box(507, 12, 14), mix(day.peach, day.mist, 0.2), { line: 1.2 });
  d.part(box(540, 20, 12), pale(day.peach), thin, 1.4).part(straight([537, y - 11], [543, y - 21], [557, y - 21], [563, y - 11]), pale('#e3a84a'), thin, 1.5);
  d.line([[452, y + 1], [510, y + 2], [592, y]], 1.4, 0.5);
  return d;
}

// --- the hill ---------------------------------------------------------------------------------------------------------

/** The middle of the path on the page, from the front left down to the front door. */
const WAY = [[-130, 590], [0, 630], [130, 664], [260, 716], [380, 738], [482, 710], [554, 666], [580, 616], [564, 572], [534, 542], [508, 520], [492, 503], [487, 490], [484, 478]];
/** The page to the plane of the hill and back: x across, z away from us. */
const toHill = ([x, y]) => [(x - 300) / scaleAt(x, y), 800 / scaleAt(x, y)];
const toPage = ([x, z]) => [300 + (x * 800) / z, spot(300 + (x * 800) / z, 800 / z)];
/** One edge of the path: as wide everywhere on the hill, so it narrows with distance. */
const edge = (k) => {
  const way = WAY.map(toHill);
  return way.map((q, i) => {
    const [a, c] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    // a little wider far away than it would be, so that it still reads
    const half = 125 + Math.min(110, q[1] * 0.02);
    return toPage([q[0] + ((c[1] - a[1]) / l) * half * k, q[1] - ((c[0] - a[0]) / l) * half * k]);
  });
};

/** The hill they come down, from the wood on the left down to the house, and the meadow on the right. */
const RIDGE = [[-80, 226], [-24, 236], [60, 260], [150, 300], [250, 358], [340, 414], [410, 446], [500, 458], [620, 456], [690, 454]];

function meadow() {
  const d = drawing('meadow', { day, seed: 5 });
  d.wash([...RIDGE, [690, 840], [-80, 840]], LEAF, { shade: 0, edge: 0.1, opacity: 0.88, miss: 1 });
  d.line(RIDGE.slice(0, 7), 3, 0.7).line(RIDGE.slice(6), 2, 0.4);
  const [left, right] = [edge(-1), edge(1)];
  d.wash([...left, ...[...right].reverse()], PATH, { shade: 0, edge: 0.1, bloom: false, opacity: 0.96, miss: 0.8 });
  d.line(left.slice(0, 8), 3.2, 0.8).line(left.slice(7), 2, 0.7).line(right.slice(0, 8), 3.6, 0.8).line(right.slice(7), 2, 0.7);
  // the roundness of the hill
  d.line([[14, 296], [90, 318], [172, 362]], 2.4, 0.3).line([[200, 384], [262, 420], [318, 462]], 2, 0.3).line([[-10, 392], [60, 408], [120, 436]], 2.4, 0.3);
  // grass, smaller further down
  for (const [x, y] of [[44, 348], [128, 402], [240, 404], [296, 486], [356, 476], [410, 512], [150, 748]]) tuft(d, x, y, 5 + 22 * Math.max(0.06, Math.min(0.6, scaleAt(x, y))), y < 520 ? 1.8 : 2.6, 0.7);
  for (const [x, y, r] of [[224, 772, 7], [240, 778, 4.5]]) d.part(d.oval(x, y, r * 1.4, r, 8, 0.1), MINT, { shade: 3, bloom: false, miss: 0.6 }, 2.4);
  return d;
}

// --- the wood ---------------------------------------------------------------------------------------------------------

/** A round tree with its foot at x, y; h is its height and r half the width of its crown. `hidden`: its trunk is behind the house. */
function tree(d, x, y, h, r, color, w, hidden = false) {
  const trunk = h * 0.045 + 2;
  if (!hidden) d.part([[x - trunk, y - h * 0.6], [x + trunk, y - h * 0.6], [x + trunk, y - h * 0.2], [x + trunk * 1.5, y + 6], [x - trunk * 1.5, y + 6], [x - trunk, y - h * 0.2]], WOOD, { shade: trunk * 0.6, miss: 1, bloom: false }, w);
  const [cy, ry] = [y - h * 0.66, h * 0.36];
  const crown = [];
  const lobes = 9;
  for (let i = 0; i < lobes; i++) for (const [t, k] of [[0, 0.9], [0.3, 1.05], [0.7, 1.05]]) {
    const a = ((i + t) / lobes) * Math.PI * 2;
    crown.push([x + Math.cos(a) * r * k * (1 + d.jit(0.03)), cy + Math.sin(a) * ry * k * (1 + d.jit(0.03))]);
  }
  d.part(crown, color, { shade: r * 0.2, miss: 1.4, bloom: false }, w);
  lobe(d, x - r * 0.35, cy + ry * 0.1, r * 0.16);
  lobe(d, x + r * 0.3, cy - ry * 0.35, r * 0.16);
}

/** A fir with its foot at x, y. */
const fir = (d, x, y, w, h, color, line) =>
  d.part([[x, y - h], [x + w * 0.2, y - h * 0.68], [x + w * 0.12, y - h * 0.64], [x + w * 0.36, y - h * 0.34], [x + w * 0.24, y - h * 0.31], [x + w * 0.5, y - 4], [x, y + 5], [x - w * 0.5, y - 4], [x - w * 0.24, y - h * 0.31], [x - w * 0.36, y - h * 0.34], [x - w * 0.12, y - h * 0.64], [x - w * 0.2, y - h * 0.68]], color, { shade: w * 0.12, miss: 1, bloom: false }, line);

/** The edge of the wood, along the hill down to the house. It stands behind the top of the slope. */
function wood() {
  const d = drawing('wood', { day, seed: 38 });
  // behind the house
  fir(d, 548, 466, 50, 128, MINT, 2.1);
  tree(d, 492, 466, 158, 37, PINE, 2.2, true);
  tree(d, 436, 462, 184, 42, MINT, 2.3, true);
  tree(d, 372, 438, 212, 46, LEAF, 2.6);
  tree(d, 306, 400, 250, 52, PINE, 2.9);
  tree(d, 232, 354, 290, 60, MINT, 3.3);
  // the nearest ones reach out of the picture
  const bark = (q) => d.part(q, WOOD, { shade: 12, opacity: 0.86 }, 4.2);
  bark([[122, -30], [160, -30], [158, 90], [160, 200], [172, 322], [110, 300], [124, 200], [127, 90]]);
  bark([[14, -30], [58, -30], [58, 90], [60, 180], [74, 276], [-2, 256], [14, 180], [18, 90]]);
  d.line([[141, 130], [139, 190], [145, 240]], 2.4, 0.6).line([[36, 110], [42, 170], [38, 226]], 2.4, 0.6);
  bush(d, 98, 270, 44, 42, PINE, { lobes: 6, marks: 1, w: 3.4, shade: 7 });
  bush(d, 196, 324, 42, 40, PINE, { lobes: 6, marks: 1, w: 3, shade: 6 });
  return d;
}

function crowns() {
  const d = drawing('crowns', { day, seed: 90 });
  d.part([[-40, -40], [262, -40], [272, 12], [250, 42], [220, 40], [200, 74], [160, 82], [130, 62], [102, 94], [58, 102], [30, 82], [2, 104], [-40, 100]], LEAF, { shade: 15, bloom: false }, 4.2);
  for (const [x, y, r] of [[52, 62, 11], [78, 50, 9], [164, 42, 11], [188, 32, 8], [226, 10, 9]]) d.line([[x - r, y - r * 0.4], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.5]], 2.4, 0.5);
  return d;
}

// --- the egg ----------------------------------------------------------------------------------------------------------

/** What the egg throws on the path below it. */
function under() {
  const d = drawing('under', { day, seed: 71 });
  d.patch(d.oval(EGG_AT.x, EGG_Y, 33, 6.5, 10, 0.05), SHADE, { opacity: 0.32 });
  return d;
}

function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG, { shade: 12, line: 4.4 });
  d.patch(d.oval(EGG_AT.x + 17, EGG_Y - EGG_AT.up - 66, 4, 9, 7, 0.1), WHITE, { opacity: 0.85 });
  return d;
}

/** The way it has come: from Tim's feet, bouncing along the path, with a puff of dust wherever it came down. */
function bounce() {
  const d = drawing('bounce', { day, seed: 72 });
  const [one, two] = [[422, 730], [482, 706]];
  d.line([[422, 712], [432, 686], [449, 674], [466, 680], [477, 696]], 2.8, 0.75).line([[485, 690], [491, 666], [503, 644]], 2.8, 0.75);
  // dust: a few round puffs side by side, the largest in the middle
  for (const [[x, y], r] of [[one, 8], [two, 6.5]]) {
    const puff = [[-2, 0.1], [-2.1, -0.7], [-1.5, -1.1], [-0.95, -0.8], [-0.75, -1.6], [0, -2], [0.75, -1.6], [0.95, -0.8], [1.5, -1.1], [2.1, -0.7], [2, 0.1], [1.4, 0.5], [0.9, 0.15], [0, 0.65], [-0.9, 0.15], [-1.4, 0.5]];
    const cloud = puff.map(([px, py]) => [x + px * r, y + py * r]);
    d.patch(cloud, day.paper).outline(cloud, 1.9, 0.6);
  }
  return d;
}

// --- in front ---------------------------------------------------------------------------------------------------------

/** The fern in the corner, that sways. */
function sway() {
  const d = drawing('sway', { day, seed: 47 });
  frond(d, 60, 826, 104, -104, -16, day.pine);
  frond(d, 68, 828, 88, -62, 14, day.leaf);
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.sway { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 5s ease-in-out infinite alternate; }
@keyframes sway { from { transform: rotate(-2deg); } to { transform: rotate(2.5deg); } }
.hop { animation: hop 0.7s cubic-bezier(0.2, 0.6, 0.4, 1) infinite alternate; }
@keyframes hop { from { transform: translateY(8px); } to { transform: translateY(-5px); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${sky().svg()}
${distance().svg()}
${farm().svg()}
${wood().svg()}
${crowns().svg()}
${meadow().svg()}</g>
<g id="midground">${home.shadow.svg(HOME)}
${home.figure.svg(HOME)}
${under().svg()}
${bounce().svg()}
${[p, b, t].map((bear) => bear.shadow.svg(bear.floor ?? bear.at)).join('\n')}
</g>
<g id="subject">
${egg().svg({ attrs: 'class="hop"' })}
<!-- from characters/tim-chase.svg#pose-chase -->
${t.figure.svg(t.at)}
<!-- from characters/benny-poses.svg#pose-cheer -->
${b.figure.svg(b.at)}
<!-- from characters/pom-run.svg#pose-run -->
${p.figure.svg(p.at)}
</g>
<g id="foreground">${sway().svg({ attrs: 'class="sway"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
