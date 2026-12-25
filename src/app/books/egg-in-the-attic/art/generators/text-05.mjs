// The text page left of page 5, by the recipe at the top of text-01.mjs: what page 5 shows at its left edge (the plank wall, the rail of
// the banister, the lowest steps with the painted boards, the arm of uncle Willem's chair) comes over the fold, thinned with paper.
// The steps go on down below the text. The ink motif is the end of the banister, at the fold: the first post with its knob.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-05.svg', import.meta.url);
const day = DAY.morning;
const WOOD = '#b07a48';
const TREAD = '#e7bd72';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);
const flat = (d, p, color) => d.patch(p, color, { sharp: true });

/** The wall, even behind the text. */
function air() {
  const d = drawing('air', { day });
  return flat(d, [[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.mist, 0.42));
}

/** The near front corners of the steps below the text, from the fold down to the left; as long as those of page 5, a little lower. */
const STEPS = [0, 1, 2, 3, 4].map((k) => [430 - 142 * k, 684 + 25 * k]);
const LONG = 142;

/** The boards and the tops of the steps. x = 600 is the fold, where the step of page 5 comes in at y 434 to 474. */
function steps() {
  const d = drawing('steps', { day });
  const side = [[640, 474], [572, 474], [572, 684], ...STEPS.flatMap(([x, y], k) => [[x + LONG, y], [x, y], ...(k === 4 ? [[x, 840]] : [])]), [640, 840]];
  flat(d, side, thin(day.mint, 0.5));
  const top = ([x, y], long, deep) => flat(d, [[x - 4, y], [x + long, y], [x + long - deep * 0.6, y - deep], [x - 4 - deep * 0.6, y - deep]], thin(TREAD, 0.46));
  for (const step of [...STEPS].reverse()) {
    const [x, y] = step;
    flat(d, [[x, y], [x, y + 27], [x - 11, y + 9], [x - 11, y - 10]], thin(WOOD, 0.56));
    top(step, LONG, 18);
    flat(d, [[step[0] - 4, step[1]], [step[0] + LONG, step[1]], [step[0] + LONG, step[1] + 8], [step[0] - 4, step[1] + 8]], thin(WOOD, 0.5));
  }
  top([572, 464], 80, 30);
  flat(d, [[568, 464], [640, 464], [640, 474], [568, 474]], thin(WOOD, 0.45));
  return d;
}

/** The arm of the chair. */
function chair() {
  const d = drawing('chair', { day });
  return d.patch([[650, 676], [606, 677], [586, 688], [579, 712], [584, 740], [583, 780], [586, 850], [650, 850]], thin(mix(day.shadow, day.paper, 0.3), 0.42));
}

/** The first post of the banister with its knob, and the rail that goes on over the fold. */
function post() {
  const d = drawing('post', { day, seed: 52 });
  const wood = thin(WOOD, 0.42);
  flat(d, [[578, 264], [604, 257], [604, 275], [578, 282]], wood);
  d.line([[584, 263], [604, 257]], 2.4, 0.6).line([[584, 281], [604, 275]], 2.4, 0.6);
  flat(d, [[569, 254], [587, 254], [587, 446], [569, 446]], wood);
  d.line([[569, 254], [570, 350], [569, 446]], 2.6, 0.6).line([[587, 254], [586, 350], [587, 446]], 2.6, 0.6);
  d.line([[564, 254], [578, 252], [592, 254]], 3, 0.6);
  const knob = [[578, 226], [588, 230], [591, 240], [587, 249], [578, 252], [569, 249], [565, 240], [568, 230]];
  return d.patch(knob, wood).outline(knob, 2.6, 0.6);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${steps().svg()}
${chair().svg()}</g>
<g id="subject">${post().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
