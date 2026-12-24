// The text page left of page 6, by the recipe at the top of text-01.mjs, in the afternoon: what page 6 shows at its left edge
// (the roof, the planks of the wall, the floor, a cushion) comes over the fold, thinned with paper. The ink motif
// is one of the old bags, in the corner.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-06.svg', import.meta.url);
const day = DAY.afternoon;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.66)).patch(near, thin(color, 0.42));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.cream, 0.4), { sharp: true });
}

/** The roof at the left edge of page 6, and the wall below it; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 120], [592, 122], [572, 150], [566, 250], [564, 360], [566, 460], [570, 500], [640, 500]], thin(day.mist, 0.42));
  fade(d, WOOD,
    [[250, -40], [640, -40], [640, 150], [600, 148], [560, 140], [524, 118], [470, 104], [420, 74], [350, 58], [290, 20]],
    [[430, -40], [640, -40], [640, 140], [602, 138], [572, 118], [548, 84], [506, 62], [462, 22]]);
  return d;
}

/** The floor below the text, and the cushion at the fold. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 488], [598, 489], [576, 506], [566, 560], [556, 620], [520, 654], [430, 672], [280, 682], [120, 680], [-40, 690], [-40, 840], [640, 840]],
    [[640, 488], [600, 490], [584, 512], [576, 570], [564, 634], [520, 674], [420, 700], [280, 720], [120, 738], [-40, 748], [-40, 840], [640, 840]]);
  d.patch([[640, 630], [600, 634], [576, 646], [562, 668], [560, 700], [570, 728], [600, 742], [640, 742]], thin('#7fb6ab', 0.42));
  return d;
}

/** The smallest of the old bags. */
function bag() {
  const d = drawing('bag', { day, seed: 61 });
  const [x, y] = [470, 758];
  const at = (pts) => pts.map(([px, py]) => [x + px, y + py]);
  d.patch(at([[-42, 24], [0, 18], [44, 22], [52, 28], [0, 32], [-50, 30]]), thin(WOOD, 0.4));
  const body = at([[-38, -26], [-34, -30], [0, -33], [34, -30], [38, -25], [39, 2], [36, 23], [32, 26], [0, 27], [-32, 26], [-37, 22], [-40, 0]]);
  d.patch(body, thin(day.ochre, 0.4)).outline(body, 3);
  d.line(at([[-14, -32], [-11, -45], [11, -45], [15, -32]]), 3);
  return d.line(at([[-38, -8], [0, -5], [38, -8]]), 2, 0.7);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${bag().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
