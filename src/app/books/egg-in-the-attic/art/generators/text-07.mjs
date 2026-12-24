// The text page left of page 7, by the recipe at the top of text-01.mjs, in the afternoon: what page 7 shows at its left edge
// (the roof, the beam, the planks with the light from the egg, the wooden floor) comes over the fold, thinned with paper. The
// wash behind the text is the cream of the gable. The ink motif is one of the cushions of the nest, on the floor.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-07.svg', import.meta.url);
const day = DAY.afternoon;
const WOOD = '#b07a48';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.48));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.cream, 0.42), { sharp: true });
}

/** The attic at the left edge of page 7; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  // the planks, and the light on them
  d.patch([[640, 252], [600, 253], [574, 262], [562, 300], [558, 400], [560, 500], [566, 592], [600, 598], [640, 598]], thin(day.mist, 0.4));
  d.patch([[640, 232], [600, 242], [580, 268], [569, 320], [576, 372], [600, 398], [640, 406]], thin('#ffe58f', 0.45));
  // the beam and the roof above it
  d.patch([[640, 228], [600, 229], [566, 231], [555, 234], [554, 250], [564, 255], [600, 257], [640, 258]], thin(WOOD, 0.45));
  fade(d, WOOD,
    [[270, -40], [640, -40], [640, 176], [600, 172], [540, 138], [470, 100], [396, 60], [330, 20]],
    [[440, -40], [640, -40], [640, 176], [602, 168], [566, 122], [524, 70], [480, 14]]);
  return d;
}

/** The floor, below the text. */
function floor() {
  const d = drawing('floor', { day });
  fade(d, '#e7bd72',
    [[640, 590], [600, 590], [566, 600], [548, 636], [500, 664], [400, 676], [240, 680], [100, 692], [-40, 690], [-40, 840], [640, 840]],
    [[640, 590], [600, 590], [578, 606], [566, 644], [530, 680], [450, 706], [320, 728], [180, 760], [80, 800], [40, 840], [640, 840]]);
  return d;
}

/** A cushion that lies on the floor, beside the nest. */
function cushion() {
  const d = drawing('cushion', { day, seed: 71 });
  const edge = [[392, 716], [440, 706], [500, 714], [556, 704], [566, 734], [556, 768], [500, 764], [440, 774], [390, 764], [382, 738]];
  d.patch(d.oval(476, 770, 92, 9, 10, 0.04), thin('#4a2a1c', 0.72));
  d.patch(edge, thin('#7fb6ab', 0.4)).outline(edge, 3.4);
  return d.line([[546, 712], [532, 724], [528, 738]], 2.4, 0.7).line([[400, 758], [410, 746], [424, 742]], 2.4, 0.7);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${floor().svg()}</g>
<g id="subject">${cushion().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
