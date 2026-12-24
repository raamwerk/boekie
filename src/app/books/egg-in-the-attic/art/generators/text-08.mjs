// The text page left of page 8, by the recipe at the top of text-01.mjs, in the afternoon: what page 8 shows at its left edge
// (the roof, the pale planks, the floor, the striped blanket) comes over the fold, thinned with paper. The ink motif is a
// piece of the eggshell that flew this far.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-08.svg', import.meta.url);
const day = DAY.afternoon;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const SHELL = '#f4e4bd';
const HOLLOW = '#b98f55';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.cream, 0.4), { sharp: true });
}

/** The roof and the wall at the left edge of page 8; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 300], [598, 310], [576, 322], [566, 372], [563, 440], [566, 500], [578, 532], [640, 540]], thin(day.mist, 0.42));
  fade(d, WOOD,
    [[250, -40], [640, -40], [640, 318], [600, 322], [576, 276], [566, 210], [548, 158], [500, 128], [420, 104], [330, 72], [272, 26]],
    [[410, -40], [640, -40], [640, 318], [600, 321], [586, 262], [577, 190], [558, 130], [508, 90], [440, 50]]);
  return d;
}

/** The floor below the text, with the blanket that lies over the fold. */
function floor() {
  const d = drawing('floor', { day });
  fade(d, FLOOR,
    [[640, 534], [598, 537], [574, 560], [562, 612], [530, 648], [440, 668], [280, 678], [120, 684], [-40, 694], [-40, 840], [640, 840]],
    [[640, 534], [600, 538], [582, 566], [572, 622], [540, 664], [450, 690], [300, 706], [130, 716], [-40, 734], [-40, 840], [640, 840]]);
  d.patch([[640, 694], [598, 702], [552, 716], [514, 738], [496, 766], [504, 800], [520, 840], [640, 840]], thin('#2c747a', 0.5));
  for (const s of [0, 26]) d.line([[508 - s * 0.3, 766 + s], [548, 750 + s], [610, 732 + s]], 6, 0.9, thin(day.ochre, 0.4));
  return d;
}

/** A broken piece of the shell, lying on the floor, and a splinter of it. */
function piece() {
  const d = drawing('piece', { day, seed: 58 });
  const bit = (p, inside) => {
    d.patch(p, thin(SHELL, 0.4), { sharp: true });
    if (inside) d.patch(inside, thin(HOLLOW, 0.45), { sharp: true });
    p.forEach((a, i) => d.line([a, p[(i + 1) % p.length]], 3));
  };
  d.patch(d.oval(86, 768, 34, 6, 10, 0.05), thin(WOOD, 0.5));
  bit([[54, 738], [66, 746], [76, 730], [88, 745], [101, 732], [114, 742], [110, 758], [94, 769], [74, 768], [58, 757]], [[57, 741], [66, 750], [77, 736], [88, 750], [101, 737], [111, 744], [98, 753], [76, 754]]);
  bit([[134, 760], [146, 752], [152, 766], [140, 770]]);
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${floor().svg()}</g>
<g id="subject">${piece().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
