// The text page left of page 2, by the recipe at the top of text-01.mjs: what page 2 shows at its left edge (a tree, a
// crown, a bush, the grass) comes over the fold, thinned with paper. The ink motif is a fern, at the fold.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { frond } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../text-02.svg', import.meta.url);
const day = DAY.morning;
const WOOD = '#b07a48';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.66)).patch(near, thin(color, 0.42));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.mist, 0.42), { sharp: true });
}

/** The grass, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, day.leaf,
    [[640, 612], [560, 622], [450, 640], [330, 648], [180, 668], [-40, 662], [-40, 840], [640, 840]],
    [[640, 612], [590, 620], [520, 642], [420, 680], [280, 704], [130, 724], [-40, 764], [-40, 840], [640, 840]]);
  return d;
}

/** The tree, the bush and the crown at the left edge of page 2; x = 600 is the fold. */
function wood() {
  const d = drawing('wood', { day });
  d.patch([[572, -30], [640, -30], [640, 560], [553, 560], [564, 420], [571, 260], [569, 120]], thin(WOOD, 0.5));
  d.patch([[640, 470], [612, 474], [598, 490], [586, 488], [574, 502], [570, 524], [558, 532], [557, 556], [551, 572], [554, 596], [552, 618], [580, 624], [640, 622]], thin(day.pine, 0.45));
  fade(d, day.leaf,
    [[330, -40], [640, -40], [640, 92], [590, 98], [552, 116], [510, 102], [478, 108], [440, 76], [398, 74], [366, 40], [340, 22]],
    [[452, -40], [640, -40], [640, 92], [592, 96], [562, 86], [540, 58], [508, 56], [478, 26]]);
  return d;
}

function fern() {
  const d = drawing('fern', { day, seed: 52 });
  frond(d, 538, 826, 112, -118, -16, thin(day.mint, 0.4));
  frond(d, 548, 828, 124, -84, 18, thin(day.leaf, 0.4));
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${ground().svg()}
${wood().svg()}</g>
<g id="subject">${fern().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
