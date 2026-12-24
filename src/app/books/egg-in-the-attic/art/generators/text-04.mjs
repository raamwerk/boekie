// The text page left of page 4, by the recipe at the top of text-01.mjs: what page 4 shows at its left edge (a crown, the top of the
// hill, the path) comes over the fold, thinned with paper. The hill goes on beside the text, so that the spread starts high on
// it. The ink motif is a tuft of grass, at the fold.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { tuft } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../text-04.svg', import.meta.url);
const day = DAY.morning;

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.66)).patch(near, thin(color, 0.42));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.mist, 0.42), { sharp: true });
}

/** The crown at the left edge of page 4; x = 600 is the fold. */
function crown() {
  const d = drawing('crown', { day });
  fade(d, day.leaf,
    [[330, -40], [640, -40], [640, 96], [596, 104], [556, 92], [512, 92], [474, 74], [438, 74], [398, 50], [358, 48], [336, 14]],
    [[452, -40], [640, -40], [640, 98], [600, 102], [568, 90], [544, 62], [508, 60], [478, 26]]);
  return d;
}

/** The hill beside and below the text, and the path at the bottom. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, day.leaf,
    [[640, 243], [598, 243], [574, 262], [563, 330], [560, 440], [558, 580], [534, 650], [440, 682], [240, 698], [-40, 696], [-40, 840], [640, 840]],
    [[640, 243], [600, 244], [585, 266], [577, 340], [574, 460], [570, 590], [544, 668], [440, 706], [280, 726], [120, 738], [-40, 754], [-40, 840], [640, 840]]);
  // the path, which runs out below the text
  d.patch([[640, 596], [600, 597], [582, 604], [567, 628], [540, 668], [480, 706], [396, 734], [300, 752], [226, 766], [306, 772], [400, 764], [490, 744], [550, 712], [582, 684], [600, 672], [640, 670]], thin(day.peach, 0.4));
  return d;
}

function grass() {
  const d = drawing('grass', { day, seed: 52 });
  tuft(d, 552, 782, 20, 2.6, 0.55);
  return tuft(d, 578, 756, 13, 2.2, 0.5);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${crown().svg()}
${ground().svg()}</g>
<g id="subject">${grass().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
