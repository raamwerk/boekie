// Page 8 of egg-in-the-attic: the egg breaks open. Jimmy stands in the middle between the broken shells, a piece of shell on
// his head, his mouth wide open. The three bears have tumbled over backwards, away from him. The style sample of the series
// is this scene with stand-ins; the room, the cushions, the blanket and the shells come from there.
//
// Pose spec. Everyone is an approved pose from the sheets, unchanged, in front view; a bear is only tilted as a whole, away from
// Jimmy. Pom has `facing: 'left'`, so that her own lean goes that way too.
// Jimmy: `hatch`, upright between the two halves of the shell, tail to the page right, behind Benny. Hands: two claws, no thumb.
// Tim:   `tumble`, startled, falls to the page left, behind Jimmy. Pom: `tumble`, delighted, falls to the page left, in front.
// Benny: `tumble`, startled, falls to the page right, in front of Jimmy's tail.
//        All three: arms flung up and out, elbows out; both hands `open`, palms to us, thumbs up, towards their head; empty.
//        Both soles to us. Their seats are on a cushion or the blanket.
// From back to front: Tim, Jimmy, the shells, Benny, Pom.
import { writeFileSync } from 'node:fs';
import { attic } from '../../../../series/three-bears/art/generators/attic.mjs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../page-08.svg', import.meta.url);
const day = DAY.afternoon;

// --- where they are ---------------------------------------------------------------------------------------------------

/** One scale for all four; Tim is a touch smaller, so that he fits between the page edge and Jimmy with both soles free. */
const S = 0.94;
const AT = {
  tim: { x: 196, y: 563, turn: -37, s: 0.9 },
  jimmy: { x: 300, y: 642, turn: 0, s: S },
  benny: { x: 429, y: 781, turn: 7, s: S },
  pom: { x: 143, y: 780, turn: -7, s: S },
};
const FIGURES = {
  tim: tim('tumble', { day, id: 'tim' }).figure,
  jimmy: jimmy('hatch', { day, id: 'jimmy', shell: true }).figure,
  benny: benny('tumble', { day, id: 'benny' }).figure,
  pom: pom('tumble', { day, id: 'pom', face: 'delighted', facing: 'left' }).figure,
};
const PAGE = { x: 0, y: 0, turn: 0, s: 1 };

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

// --- the egg ----------------------------------------------------------------------------------------------------------

const POM_FUR = '#d8a05c';
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const HOLLOW = { base: '#b98f55', dark: '#5a3d20' };

/** A piece of eggshell; `inside` is the hollow behind its rim. */
function shell(d, p, inside) {
  d.wash(p, SHELL, { opacity: 0.8, shade: 13 });
  if (inside) d.wash(inside, HOLLOW, { under: false, opacity: 0.75, shade: 0 }).line([...inside, inside[0]], 2.6);
  // edge by edge, so the breaks stay sharp
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], 4);
  });
}

function eggShells() {
  const d = drawing('egg-shells', { day, seed: 40347220 });
  const L = place(-2, -18);
  shell(
    d,
    L([[190, 652], [210, 678], [228, 646], [246, 680], [266, 654], [282, 704], [264, 734], [232, 744], [202, 728], [186, 694]]),
    L([[194, 656], [210, 672], [228, 652], [246, 674], [264, 660], [254, 678], [226, 684], [202, 676]]),
  );
  const R = place(-42, -24);
  shell(
    d.seed(183183061),
    R([[336, 678], [358, 660], [372, 684], [394, 652], [406, 676], [417, 668], [418, 706], [404, 734], [376, 742], [346, 718]]),
    R([[342, 678], [358, 666], [372, 690], [394, 660], [405, 682], [414, 676], [408, 692], [378, 704], [352, 696]]),
  );
  shell(d, [[296, 728], [320, 714], [332, 740], [310, 746]]);
  shell(d, [[312, 770], [336, 760], [348, 782], [326, 780]]);
  return d;
}

// --- cushions and the blanket -----------------------------------------------------------------------------------------

const SHADE = '#4a2a1c';

function nest() {
  const d = drawing('nest', { day, seed: 236823253 });
  for (const [x, y, color, n] of [[92, 372, day.teal, 9], [452, 318, day.ochre, 8]]) d.spatter(x, y, color, n);

  d.seed(1247960539);
  const pillow = (p, base, dark) => d.part(p, { base, dark }, { shade: 14 }, 4);
  pillow([[14, 574], [66, 550], [152, 557], [244, 549], [262, 600], [236, 648], [128, 642], [36, 654], [8, 622]], '#7fb6ab', day.deep);
  d.line([[34, 590], [56, 602], [60, 626]], 2.6, 0.7);
  pillow([[398, 618], [470, 600], [540, 610], [604, 596], [612, 668], [560, 686], [480, 678], [408, 684], [388, 650]], day.ochre, '#8a5a1c');
  d.part([[-20, 706], [60, 682], [150, 700], [236, 690], [286, 726], [262, 764], [300, 792], [180, 790], [90, 814], [-20, 800]], { base: '#2c747a', dark: '#0f3540' }, { shade: 18 });
  for (const s of [0, 26]) d.line([[-10, 734 + s], [60, 714 + s], [150, 736 + s], [262, 726 + s]], 6, 0.9, day.ochre);
  d.line([[40, 694], [54, 712], [46, 726]], 2.8);
  pillow([[370, 716], [440, 700], [530, 704], [618, 694], [626, 788], [540, 784], [440, 792], [362, 784], [380, 750]], '#f1d9a0', '#9a6a24');

  d.seed(1844930118);
  for (const [x, y, rx, ry] of [[300, 652, 100, 13], [234, 718, 52, 8], [350, 712, 52, 8], [186, 580, 70, 11], [431, 783, 78, 12], [138, 782, 74, 11]]) {
    d.patch(d.oval(x, y, rx, ry, 10, 0.1), SHADE, { opacity: 0.3 });
    d.hatch(x - rx * 0.9, y + 4, 3, 18, -22, 11, 2, 0.55).hatch(x + rx * 0.7, y + 4, 3, 18, -22, 11, 2, 0.55);
  }
  return d;
}

// --- movement ---------------------------------------------------------------------------------------------------------

/** Movement: what flies backwards, and Jimmy's shout. */
function motion() {
  const d = drawing('motion', { day, seed: 318046604 });
  // Tim
  d.line([[138, 387], [143, 373], [154, 363]], 4).line([[151, 398], [155, 386], [163, 378]], 3.4);
  // Benny
  d.line([[551, 606], [567, 610], [579, 624]], 4).line([[546, 621], [556, 623], [564, 631]], 3.4);
  // Jimmy
  for (const [a, b] of [[[362, 366], [373, 346]], [[373, 379], [389, 366]], [[380, 396], [395, 391]]]) d.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2], b], 4.4);
  return d;
}

/** Pom's eyelids, shown for a moment when she blinks. Her eyes are at 92, 644 and 130, 631 on the page. */
function lids() {
  const d = drawing('pom-lids', { day, seed: 40 });
  for (const [x, y] of [[92, 644], [130, 631]]) {
    const T = place(x, y, -18);
    d.patch(T(d.oval(0, 0, 18, 21)), POM_FUR).line(T([[-13, 2], [0, 9], [13, 2]]), 4);
  }
  return d;
}

// --- the page ---------------------------------------------------------------------------------------------------------

const shells = eggShells();
/** From back to front, each with its place. */
const STACK = [['tim', FIGURES.tim, AT.tim], ['jimmy', FIGURES.jimmy, AT.jimmy], ['shells', shells, PAGE], ['benny', FIGURES.benny, AT.benny], ['pom', FIGURES.pom, AT.pom]];
const layers = [attic({ day }), nest()].map((d) => [d, PAGE]).concat(STACK.map(([, d, at]) => [d, at]));
const [room, cushions, ...figures] = layers.map(([d, at], i) =>
  d.svg({ attrs: at === PAGE ? '' : attrs(at), hiddenBy: layers.slice(i + 1).map(([o, from]) => over(o, from, at)) }),
);
const FROM = { tim: 'characters/tim-poses.svg#pose-tumble', jimmy: 'characters/jimmy-poses.svg#pose-hatch', benny: 'characters/benny-poses.svg#pose-tumble', pom: 'characters/pom.svg#pose-tumble + expression-delighted' };

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.blink { opacity: 0; animation: blink 5.5s linear infinite; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${room}</g>
<g id="midground">${cushions}</g>
<g id="subject">
${figures.map((figure, i) => (FROM[STACK[i][0]] ? `<!-- from ${FROM[STACK[i][0]]} -->\n` : '') + figure).join('\n')}
${lids().svg({ attrs: 'class="blink"' })}
</g>
<g id="foreground">${motion().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
