// Page 5 of egg-in-the-attic: sneaking past uncle Willem. He sits large in front of us, in his chair, behind his newspaper. Behind
// him the stairs climb to the page right, with the three bears and the egg: one bear or the egg on every step. The egg wobbles
// a little; steam curls from his mug.
//
// One scale for the children and the egg, SIZE; uncle Willem is much closer to us.
//
// Pose spec.
// Willem: `read`, front view, facing us, his back to the stairs, eyes down on the paper, which he holds by its side edges. Unchanged.
// Benny:  `lean`, body from the side, facing right, head 3/4, eyes on the egg. Both feet on step 1; the right leg, near, pushes off
//         behind him. Right hand, near, `relax`, back view, thumb up; left hand, far, higher, `relax`, back view, thumb down.
//         Both paws flat on the lower side of the egg.
// Egg:    stands on step 2, against the edge of step 3, its pointed end pulled over towards Tim.
// Tim:    `pull`, body and head 3/4, facing left, hanging back to the page right with his weight, eyes on the egg. Both feet on
//         step 3, heels braced. Facing left his left side is near. Left arm, near, round the front of the egg, elbow down: hand `open`,
//         back view, thumb up. Right arm, far, round behind the egg, the hand out of sight.
// Pom:    `hush`, front view, both feet on step 0, behind Benny. Left hand, page right, forefinger up over her lips, back view, the
//         thumb hidden; elbow down and out. Right hand `rest`, hanging, back view.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { stairs } from '../../../../series/three-bears/art/generators/stairs.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { willem } from '../../../../series/three-bears/art/generators/willem.mjs';
import { eggOutline, shell } from './egg.mjs';

const OUT = process.argv[2] ?? new URL('../page-05.svg', import.meta.url);
const day = DAY.morning;

const MINT = { base: day.mint, dark: '#1f5f58' };
const OCHRE = { base: '#e3a84a', dark: '#8a5a1c' };
const WOOD = { base: '#b07a48', dark: '#4a2413' };
/** The cloth of the chair: the violet of the morning's shadows. */
const VIOLET = { base: mix(day.shadow, day.paper, 0.3), dark: '#3d2f66' };
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

const SIZE = 0.77;
const FLOOR = 740;
const climb = stairs({ day, scale: SIZE, x: 14, y: 418, from: -1, to: 4, floor: FLOOR });

/** Who is where: `spot` on the page, and the scale. */
const at = ([x, y], s) => ({ x, y, s, attrs: `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"` });
const BENNY = [climb.edge(2)[0] - 98 * SIZE, climb.on(1)[1]];
/** The point the egg stands on, and its middle above it. */
const EGG_AT = [364, climb.on(2)[1]];
const EGG = eggOutline(EGG_AT[0] + 6, EGG_AT[1] - 109, { size: 1.07 * SIZE, turn: 32 });
const BEARS = {
  pom: { at: at([BENNY[0] - 156 * SIZE, climb.on(0)[1]], SIZE), ...pom('hush', { day, id: 'pom' }) },
  benny: { at: at(BENNY, SIZE), ...benny('lean', { face: 'pushing', day, id: 'benny' }) },
  tim: { at: at([EGG_AT[0] + 134 * SIZE, climb.on(3)[1]], SIZE), ...tim('pull', { facing: 'left', day, id: 'tim' }) },
  willem: { at: at([250, 881], 1.12), ...willem('read', { day, id: 'willem' }) },
};
const { tim: t, benny: b, pom: p, willem: w } = BEARS;

/** A placed figure as something that hides ink behind it, for `hiddenBy`. */
const placed = ({ figure, at: { x, y, s } }) => ({
  covers: () => figure.covers().map(({ poly }) => {
    const on = poly.map(([px, py]) => [x + px * s, y + py * s]);
    const [xs, ys] = [on.map((q) => q[0]), on.map((q) => q[1])];
    return { poly: on, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  }),
});

/** What lies below the page: it hides the parts of uncle Willem and his chair that nobody sees. In his own units. */
const BELOW = (806 - BEARS.willem.at.y) / BEARS.willem.at.s;
const offPage = { covers: () => [{ poly: [[-400, BELOW], [400, BELOW], [400, 200], [-400, 200]], box: [-400, BELOW, 400, 200] }] };

// --- the room ---------------------------------------------------------------------------------------------------------

/** Two small pictures on the wall, one a little higher: a hill with a tree, and a leaf. */
function pictures() {
  const d = drawing('pictures', { day: { ...day, ink: mix(day.ink, day.mist, 0.25) }, seed: 91 });
  const frame = (x, y, w, h, turn) => {
    const F = place(x, y, turn);
    const box = (k) => F([[-w + k, -h + k], [w - k, -h + k], [w - k, h - k], [-w + k, h - k]]);
    d.patch(box(0), WOOD.base, { sharp: true, line: 3 }).patch(box(8), day.paper, { sharp: true, line: 2 });
    return F;
  };
  const one = frame(66, 96, 40, 34, -3);
  d.patch(one([[-32, 6], [-10, -4], [14, 2], [32, 10], [32, 26], [-32, 26]]), day.leaf, { sharp: true });
  d.line(one([[-32, 6], [-10, -4], [14, 2], [32, 10]]), 2).line(one([[-8, -2], [-8, -12]]), 2.4).part(one(d.oval(-8, -15, 9, 8)), MINT, { shade: 0, bloom: false, miss: 1 }, 2);
  const two = frame(176, 62, 28, 34, 2);
  d.part(two([[0, 20], [-13, 6], [-11, -10], [0, -22], [11, -10], [13, 6]]), MINT, { shade: 3, bloom: false, miss: 1 }, 2.2).line(two([[0, 24], [0, 4], [1, -14]]), 2);
  return d;
}

function light() {
  const d = drawing('light', { day, seed: 3 });
  d.beam('M452 -10L610 -10L610 150Q520 260 470 330L214 330Q330 170 452 -10Z', '#ffe58f', 0.26);
  d.beam('M520 -10L610 -10L610 70Q490 220 432 320L290 320Q410 160 520 -10Z', '#fff6c4', 0.28);
  return d;
}

function floor() {
  const d = drawing('floor', { day, seed: 17 });
  d.wash([[-20, FLOOR], [200, FLOOR - 2], [400, FLOOR + 2], [620, FLOOR], [620, 820], [-20, 820]], { base: '#e7bd72', dark: '#7a4a22' }, { under: false, miss: 2, shade: 0, edge: 0.25, bloom: false });
  d.line([[-10, FLOOR], [200, FLOOR - 2], [400, FLOOR + 2], [610, FLOOR]], 3.6, 0.85);
  d.line([[500, FLOOR + 26], [610, FLOOR + 23]], 2.2, 0.4).line([[536, FLOOR + 26], [548, FLOOR + 70]], 2.2, 0.4);
  return d;
}

// --- the egg ----------------------------------------------------------------------------------------------------------

function under() {
  const d = drawing('under', { day, seed: 71 });
  const [x, y] = EGG_AT;
  d.patch(d.oval(x - 8, y - 2, 54, 9, 12, 0.05), SHADE, { opacity: 0.22 }).patch(d.oval(x - 2, y - 2, 30, 5.5, 10, 0.05), SHADE, { opacity: 0.34 });
  return d;
}

/** The egg, with what the paws throw on the shell. */
function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG, { shade: 20, line: 5 });
  // the line runs on where it rests on the step
  d.line([[-48, -14], [-28, -5.5], [-9, -1.2], [10, -0.5], [24, -4]].map(([x, y]) => [EGG_AT[0] + x, EGG_AT[1] + y]), 4.6);
  const paw = (bear, k, x, y) => d.patch(d.oval(bear.at.x + k * x * SIZE - 3, bear.at.y + y * SIZE + 6, 13, 9, 8, 0.05), SHADE, { opacity: 0.2 });
  paw(b, 1, 100, -110);
  paw(b, 1, 114, -150);
  paw(t, -1, 30, -104);
  d.patch(place(EGG_AT[0] + 34, EGG_AT[1] - 182, 40)(d.oval(0, 0, 5, 12, 7, 0.1)), WHITE, { opacity: 0.8 });
  return d;
}

// --- in front ---------------------------------------------------------------------------------------------------------

/** His chair: a broad back with a rounded top behind his shoulders, and two fat arms. In his own units, seat at y -62. */
function chair() {
  const d = drawing('chair', { day, seed: 45 });
  d.part([[-168, -60], [-176, -200], [-170, -300], [-140, -350], [-70, -372], [0, -376], [70, -372], [140, -350], [170, -300], [176, -200], [168, -60]], VIOLET, { shade: 16 }, 4.6);
  d.line([[-146, -120], [-152, -230], [-142, -306], [-104, -338], [0, -350], [104, -338], [142, -306], [152, -230], [146, -120]], 2.6, 0.6);
  for (const k of [-1, 1]) {
    const F = (pts) => pts.map(([x, y]) => [k * x, y]);
    d.part(F([[176, -20], [172, -110], [166, -140], [176, -168], [204, -180], [238, -176], [256, -154], [254, -126], [248, -100], [250, 20], [180, 20]]), VIOLET, { shade: 14 }, 4.6);
    d.line(F([[236, -152], [222, -160], [206, -154], [202, -140], [212, -130], [224, -134]]), 2.6, 0.8);
  }
  return d;
}

/** A small round table with his mug, at the edge of the page. */
function table() {
  const d = drawing('table', { day, seed: 83 });
  d.part([[560, 706], [574, 706], [576, 820], [558, 820]], WOOD, { shade: 4, bloom: false }, 3.8);
  d.part([[508, 694], [530, 686], [580, 683], [640, 686], [640, 712], [580, 714], [526, 709]], WOOD, { shade: 5, bloom: false }, 4.2);
  d.line([[572, 652], [588, 650], [590, 668], [574, 674]], 5);
  d.part([[536, 642], [555, 645], [574, 642], [573, 670], [568, 692], [555, 695], [542, 692], [537, 670]], OCHRE, { shade: 6, bloom: false, miss: 1 }, 4);
  d.patch(d.oval(555, 643, 17, 4.5, 9, 0.03), '#6a3f20', { line: 2.6 });
  return d;
}

function steam() {
  const d = drawing('steam', { day, seed: 88 });
  d.line([[548, 628], [543, 616], [551, 604], [546, 590]], 3, 0.5).line([[562, 630], [568, 618], [560, 606], [565, 596]], 2.6, 0.5);
  return d;
}

/** Short strokes beside those who strain. */
function effort() {
  const d = drawing('effort', { day, seed: 29 });
  const { x, y } = t.at;
  d.line([[x + 99, y - 212], [x + 104, y - 227]], 3).line([[x + 112, y - 205], [x + 123, y - 216]], 2.8);
  const { x: bx, y: by } = b.at;
  d.line([[bx - 26, by - 208], [bx - 33, by - 224]], 3).line([[bx - 40, by - 200], [bx - 53, by - 212]], 3).line([[bx - 48, by - 187], [bx - 64, by - 193]], 3);
  return d;
}

const crowd = [p, b, t, w].map(placed);
const seat = placed({ figure: chair(), at: w.at });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.wobble { transform-origin: ${EGG_AT.map((v) => `${v.toFixed(0)}px`).join(' ')}; animation: wobble 1.4s ease-in-out infinite alternate; }
@keyframes wobble { from { transform: rotate(-0.7deg); } to { transform: rotate(0.7deg); } }
.steam { animation: steam 3.6s ease-in-out infinite alternate; }
@keyframes steam { from { transform: translateY(3px); opacity: 1; } to { transform: translateY(-5px); opacity: 0.45; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${climb.wall.svg({ hiddenBy: [...crowd, climb.steps] })}
${pictures().svg()}
${light().svg()}
${climb.banister.svg({ hiddenBy: crowd })}
${climb.steps.svg({ hiddenBy: [...crowd, seat] })}
${floor().svg({ hiddenBy: [seat] })}</g>
<g id="midground">${under().svg()}
${[p, b, t].map((bear) => bear.shadow.svg(bear.at)).join('\n')}
</g>
<g id="subject">
<!-- from characters/pom-poses.svg#pose-hush -->
${p.figure.svg(p.at)}
<!-- from characters/tim-pull.svg#pose-pull-arm, behind the egg -->
${t.arm.svg(t.at)}
${egg().svg({ attrs: 'class="wobble"' })}
<!-- from characters/benny-pushing.svg#pose-lean -->
${b.figure.svg(b.at)}
<!-- from characters/tim-pull.svg#pose-pull -->
${t.figure.svg(t.at)}
${effort().svg()}
${chair().svg({ attrs: w.at.attrs, hiddenBy: [w.figure, offPage] })}
<!-- from characters/willem-poses.svg#pose-read -->
${w.figure.svg({ ...w.at, hiddenBy: [offPage] })}
</g>
<g id="foreground">${table().svg()}
${steam().svg({ attrs: 'class="steam"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
