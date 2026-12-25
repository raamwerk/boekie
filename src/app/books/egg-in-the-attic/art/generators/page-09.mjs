// Page 9 of egg-in-the-attic: he is called Jimmy. He sits on Pom's lap and looks up at her, she leans aside with an arm around
// him, Tim and Benny sit beside them on cushions and cheer: Tim next to Jimmy, Benny right behind Pom. A quiet page.
//
// Pose spec. L and R are a bear's own left and right hand.
// Pom:   `cuddle`, unchanged, `facing: 'left'`: on her bottom, body from the front, leaning to the page right, head 3/4 to the
//        page left, down at Jimmy. Her R arm is behind him, out of sight. L hand (page right, near): `relax`, on his belly, back
//        view, thumb up; elbow down and out.
// Jimmy: `lap`, unchanged, facing right: on his bottom on her lap, looking up at her; tail to the page left. Claws, no thumb.
// Tim:   the approved `sit` with the raised arms of `tumble`: body from the front, soles to us, lap free; head 3/4 to the page
//        right, looking down at the pair. Both hands `open`, palms to us, elbows out and down, thumbs to his head; empty.
//          R hand: page left, thumb to the page right. L hand: page right, a little higher, thumb to the page left.
// Benny: the approved `sit` with the raised arms of `tumble`, `facing: 'left'`: body from the front, legs wide, soles to us; head
//        3/4 to the page left, laughing, eyes shut. Both hands `open`, palms to us, elbows out and down, thumbs to his head; empty.
//          R hand: page left, thumb to the page right. L hand: page right, thumb to the page left. Loose strap on his own R, page
//          left; patch on his own L knee, page right.
// From back to front: Tim, Benny, Pom, Jimmy, Pom's arm, the pieces of shell.
import { writeFileSync } from 'node:fs';
import { attic } from '../../../../series/three-bears/art/generators/attic.mjs';
import { POSES as BENNY, benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY } from '../../../../series/three-bears/art/generators/palette.mjs';
import { CUDDLE, pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { POSES as TIM, tim } from '../../../../series/three-bears/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../page-09.svg', import.meta.url);
const day = DAY.afternoon;

// --- who ----------------------------------------------------------------------------------------------------------------

/** A cheering arm: elbow out, the open palm to us, the thumb towards the head. */
const CHEER = { bend: -1, lift: [2, -6], hand: 'open', thumb: 1, palm: true };

/** Tim's `glad`, a little louder, with his eyes on Jimmy, lower down in front of him. */
const hurray = Object.assign((f) => {
  f.eyes({ y: -15, r: 14, pupil: 6.8, look: [5.5, 6.5] });
  f.brow(-1, [[-36, -36], [-24, -43], [-11, -39]], 4).brow(1, f.view === 'quarter' ? [[5, -39], [14, -44], [24, -40]] : [[11, -40], [23, -46], [37, -40]], 4);
  f.nose();
  f.open([[-24, 30], [-8, 33], [9, 33], [25, 29], [19, 46], [2, 54], [-16, 47]], [[-10, 47], [2, 42], [14, 46], [2, 53]]);
}, { jaw: 6 });

const timCheers = { ...TIM.sit, left: { ...CHEER, paw: [-102, -210] }, right: { ...CHEER, paw: [108, -217] }, head: { at: [0, -227], tilt: 4, view: 'quarter' }, face: hurray };
const bennyCheers = { ...BENNY.sit, left: { ...CHEER, paw: [-109, -199] }, right: { ...CHEER, paw: [120, -203] }, head: { ...BENNY.sit.head, tilt: 5, view: 'quarter' } };

// --- where --------------------------------------------------------------------------------------------------------------

/** One group: Tim beside Jimmy, Benny right behind Pom. Pom and Jimmy sit only a little closer to us than Tim; Benny,
 * further back, is drawn a little smaller. */
const [S, NEAR, FAR] = [1, 1.03, 0.93];
/** The room as on page 6: a little closer, with more floor to sit on. */
const ROOM = { x: -45, y: -130, turn: 0, s: 1.15 };
const AT = {
  tim: { x: 137, y: 600, turn: 0, s: S },
  benny: { x: 458, y: 530, turn: 0, s: FAR },
  pom: { x: 401, y: 780, turn: 0, s: NEAR },
};
AT.jimmy = { ...AT.pom, x: AT.pom.x + CUDDLE[0] * NEAR, y: AT.pom.y + CUDDLE[1] * NEAR };
const PAGE = { x: 0, y: 0, turn: 0, s: 1 };

const WHO = {
  tim: tim(timCheers, { day, id: 'tim' }),
  benny: benny(bennyCheers, { day, id: 'benny', facing: 'left' }),
  pom: pom('cuddle', { day, id: 'pom', facing: 'left' }),
  jimmy: jimmy('lap', { day, id: 'jimmy' }),
};

const attrs = ({ x, y, turn, s }) => `transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''} scale(${s})"`;

/** What `other`, placed at `from`, covers, in the coordinates of a drawing placed at `to`: for `hiddenBy`. */
const over = (other, from, to) => ({
  covers: () =>
    other.covers().map(({ poly }) => {
      const page = place(from.x, from.y, from.turn, from.s)(poly);
      const p = place(0, 0, -to.turn, 1 / to.s)(page.map(([x, y]) => [x - to.x, y - to.y]));
      const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
      return { poly: p, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    }),
});

// --- the egg ------------------------------------------------------------------------------------------------------------

const POM_FUR = '#dcab68';
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const HOLLOW = { base: '#b98f55', dark: '#5a3d20' };
const SHADE = '#4a2a1c';

/** A piece of eggshell; `inside` is the hollow behind its rim. As on page 8. */
function shell(d, p, inside, w = 4) {
  d.wash(p, SHELL, { opacity: 0.8, shade: 13 });
  if (inside) d.wash(inside, HOLLOW, { under: false, opacity: 0.75, shade: 0 }).line([...inside, inside[0]], 2.6);
  // edge by edge, so the breaks stay sharp
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], w);
  });
}

/** A piece that lies on its hollow side: round on top, the broken edge on the floor. And one that lies on its back. */
const CAP = [[-37, 10], [-34, -8], [-24, -23], [-8, -31], [10, -31], [25, -22], [34, -7], [38, 9], [27, 3], [17, 15], [6, 4], [-6, 16], [-16, 4], [-27, 14]];
const DISH = [[-31, -13], [-19, 1], [-6, -17], [7, -1], [20, -16], [32, -8], [27, 9], [11, 19], [-10, 19], [-26, 8]];
const HOLE = [[-26, -9], [-19, -1], [-6, -10], [7, 2], [20, -10], [28, -5], [14, 7], [-12, 7]];
/** The small pieces: what, where, how it is turned and how large. */
const BITS = [[DISH, 155, 738, -6, 0.9, HOLE], [CAP, 558, 686, 7, 0.95], [DISH, 562, 762, 8, 0.95, HOLE]];

/** What is left of the egg: a hollow piece on the left, small ones around them. */
function eggShells() {
  const d = drawing('egg-shells', { day, seed: 40347220 });
  const L = place(-172, 44);
  shell(
    d,
    L([[190, 652], [210, 678], [228, 646], [246, 680], [266, 654], [282, 704], [264, 734], [232, 744], [202, 728], [186, 694]]),
    L([[194, 656], [210, 672], [228, 652], [246, 674], [264, 660], [254, 678], [226, 684], [202, 676]]),
  );
  for (const [p, x, y, turn, size, hole] of BITS) {
    const T = place(x, y, turn, size);
    shell(d, T(p), hole && T(hole), 3.6);
  }
  return d;
}

// --- cushions and the blanket -------------------------------------------------------------------------------------------

/** A plump cushion to sit on, seen a little from above: four corners, a seam along the front. x, y is where one sits. */
function cushion(d, x, y, half, base, dark, { tip = 1.1, high = 1 } = {}) {
  const T = (pts) => pts.map(([u, v]) => [x + u * half, y + v * high]);
  d.patch(d.oval(x, y + 44 * high, half * 1.02, 9, 12, 0.05), SHADE, { opacity: 0.3 });
  d.part(T([[-0.95, -28], [-0.8, -23], [-0.4, -20], [0.4, -20], [0.8, -23], [0.95, -28], [0.98, -21], [0.98, -6], [tip - 0.05, 9], [tip, 15], [1.02, 21], [0.93, 34], [0.55, 45], [0, 48], [-0.55, 45], [-0.93, 34], [-1.02, 21], [-tip, 15], [0.05 - tip, 9], [-0.98, -6], [-0.98, -21]]), { base, dark }, { shade: 14 }, 4.2);
  d.line(T([[0.07 - tip, 15], [-0.6, 21], [0, 24], [0.6, 21], [tip - 0.07, 15]]), 2.8);
  for (const k of [-1, 1]) d.line(T([[k * 1.0, 9], [k * 0.91, 5], [k * 0.82, 7]]), 2.6).line(T([[k * 0.99, 22], [k * 0.9, 27], [k * 0.86, 33]]), 2.4).line(T([[k * 0.93, -20], [k * 0.89, -14], [k * 0.83, -11]]), 2.4);
}

/** The striped blanket under Pom and Jimmy. The stripes run from the edge of the page to the hem on the right. */
function blanket(d) {
  const top = [[-20, 702], [50, 698], [130, 704], [230, 692], [330, 698], [430, 690], [512, 700]];
  const hem = [[512, 700], [522, 730], [528, 764], [542, 812]];
  /** The corner is a little round, for the cloth and the line alike. */
  const corner = [[494, 698], [508, 704], [514, 714]];
  d.wash([...top.slice(0, -1), ...corner, ...hem.slice(1), [540, 826], [500, 832], [-20, 832]], { base: '#2c747a', dark: '#0f3540' }, { shade: 18 });
  /** A point on the hem at height y. */
  const end = (y) => {
    const i = hem.findIndex((q) => q[1] >= y);
    const [a, b] = [hem[i - 1], hem[i]];
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
  };
  const wave = Array.from({ length: 41 }, (_, i) => -20 + (532 * i) / 40).map((x) => [x, 700 + 6 * Math.sin((x + 30) / 62)]);
  for (const s of [20, 44]) {
    const run = wave.map(([x, y], i) => [i === wave.length - 1 ? end(y + s) : x, y + s]);
    d.patch([...run, ...run.map(([x, y], i) => [i === run.length - 1 ? end(y + 7) : x, y + 7]).reverse()], day.ochre, { opacity: 0.9, sharp: true });
  }
  d.line([...top.slice(0, -1), corner[0], corner[1]], 4).line([...corner, ...hem.slice(1)], 4);
}

function nest() {
  const d = drawing('nest', { day, seed: 1247960539 });
  cushion(d, AT.benny.x, AT.benny.y, 128, '#f1d9a0', '#9a6a24', { tip: 1.05, high: 0.93 });
  // its right end lies well behind Jimmy's head
  cushion(d, AT.tim.x + 6, AT.tim.y, 114, day.ochre, '#8a5a1c');
  blanket(d);
  for (const [x, y, rx] of [[62, 786, 46], ...BITS.map(([, x, y]) => [x, y + 15, 38])]) d.patch(d.oval(x, y, rx, 7, 10, 0.1), SHADE, { opacity: 0.3 });
  return d;
}

/** Pom's eyelids, shown for a moment when she blinks. In the units of her figure. */
function lids() {
  const d = drawing('pom-lids', { day, seed: 40 });
  for (const [x, y, r, high] of [[24.3, -171, 12.5, 18], [60, -169.5, 17.5, 20.5]]) {
    const T = place(x, y);
    d.patch(T(d.oval(0, 0, r, high)), POM_FUR).line(T([[-r * 0.72, 2], [0, 9], [r * 0.72, 2]]), 4);
  }
  return d;
}

// --- the page -----------------------------------------------------------------------------------------------------------

/** The room, moved up, ends just above the foot of the page: paper under the last strip of its floor. */
const paper = drawing('paper', { day }).patch([[0, 700], [600, 700], [600, 800], [0, 800]], day.paper, { sharp: true });

/** From back to front, each with its place and the sheet it comes from. */
const STACK = [
  [WHO.tim.figure, AT.tim, 'characters/tim.svg#pose-sit, arms up as in tim-poses.svg#pose-tumble'],
  [WHO.benny.figure, AT.benny, 'characters/benny.svg#pose-sit, arms up as in benny-poses.svg#pose-tumble'],
  [WHO.pom.figure, AT.pom, 'characters/pom-cuddle.svg#with-jimmy'],
  [WHO.jimmy.figure, AT.jimmy, 'characters/jimmy-poses.svg#pose-lap'],
  [WHO.pom.arm, AT.pom, 'characters/pom-cuddle.svg#with-jimmy'],
  [eggShells(), PAGE],
];
const layers = [[attic({ day, things: false }), ROOM], [nest(), PAGE], ...STACK];
const [room, cushions, ...figures] = layers.map(([d, at], i) =>
  d.svg({ attrs: at === PAGE ? '' : attrs(at), hiddenBy: layers.slice(i + 1).map(([o, from]) => over(o, from, at)) }),
);
const shadows = [[WHO.tim.shadow, AT.tim], [WHO.benny.shadow, AT.benny], [WHO.jimmy.shadow, { ...AT.jimmy, y: AT.pom.y }], [WHO.pom.shadow, AT.pom]];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${room}</g>
<g id="midground">${cushions}
${shadows.map(([d, at]) => d.svg({ attrs: attrs(at) })).join('\n')}</g>
<g id="subject">
${figures.map((figure, i) => (STACK[i][2] ? `<!-- from ${STACK[i][2]} -->\n` : '') + figure).join('\n')}
${lids().svg({ attrs: `class="blink" ${attrs(AT.pom)}` })}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
