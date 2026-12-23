// The text page left of page 3, by the recipe at the top of text-01.mjs: what page 3 shows at its left edge (a tree, a
// crown, a bush, the grass, the path) comes over the fold, thinned with paper. It carries the longest text so far, so
// everything keeps to the edges. The ink motif is a fern, at the fold.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { frond } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../text-03.svg', import.meta.url);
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

/** The tree, the bush and the crown at the left edge of page 3; x = 600 is the fold. */
function wood() {
  const d = drawing('wood', { day });
  d.patch([[572, -30], [640, -30], [640, 400], [566, 400], [568, 300], [574, 180], [570, 90]], thin(WOOD, 0.5));
  d.patch([[640, 262], [612, 264], [598, 274], [588, 272], [576, 286], [572, 306], [560, 316], [560, 340], [553, 356], [556, 380], [553, 412], [580, 424], [640, 424]], thin(day.pine, 0.45));
  fade(d, day.leaf,
    [[318, -40], [640, -40], [640, 104], [596, 114], [556, 100], [514, 98], [472, 80], [436, 80], [396, 56], [352, 54], [326, 18]],
    [[446, -40], [640, -40], [640, 104], [598, 112], [566, 98], [542, 68], [506, 66], [474, 30]]);
  return d;
}

/** The flat top of the hill beside the text, and the path below it. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, day.leaf,
    [[640, 392], [598, 394], [574, 410], [562, 460], [560, 560], [558, 640], [532, 690], [440, 712], [240, 726], [-40, 722], [-40, 840], [640, 840]],
    [[640, 392], [600, 394], [584, 412], [576, 470], [573, 560], [568, 646], [540, 706], [440, 736], [280, 754], [120, 768], [-40, 788], [-40, 840], [640, 840]]);
  d.patch([[640, 552], [602, 560], [589, 590], [580, 650], [556, 716], [470, 752], [370, 774], [300, 800], [280, 840], [640, 840]], thin(day.peach, 0.4));
  return d;
}

function fern() {
  const d = drawing('fern', { day, seed: 52 });
  frond(d, 556, 826, 80, -114, -12, thin(day.pine, 0.42));
  frond(d, 564, 828, 78, -74, 12, thin(day.leaf, 0.4));
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${wood().svg()}
${ground().svg()}</g>
<g id="subject">${fern().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
