// The text page left of page 11, by the recipe at the top of text-01.mjs, in the afternoon: what page 11 shows at its left
// edge (the roof, the wall behind the door, the floor, the end of the blanket) comes over the fold, thinned with paper. The
// ink motif is the lid of the pot Benny catches, which rolled this far. The text is long: between y 76 and 722 nothing comes further than x 550.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-11.svg', import.meta.url);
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

/** The roof at the left edge of page 11, and the wall below it; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 120], [592, 122], [574, 150], [568, 250], [566, 360], [568, 460], [572, 500], [640, 500]], thin(day.mist, 0.42));
  fade(d, WOOD,
    [[270, -40], [640, -40], [640, 150], [600, 148], [572, 126], [552, 84], [520, 60], [460, 48], [390, 34], [320, 8]],
    [[450, -40], [640, -40], [640, 140], [602, 138], [582, 112], [564, 70], [530, 42], [480, 12]]);
  return d;
}

/** The floor below the text, and the end of Pom's blanket at the fold. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 488], [598, 489], [580, 506], [570, 560], [566, 640], [558, 702], [520, 728], [430, 736], [280, 738], [120, 736], [-40, 742], [-40, 840], [640, 840]],
    [[640, 488], [600, 490], [588, 512], [580, 580], [576, 660], [566, 716], [520, 744], [420, 754], [280, 762], [120, 768], [-40, 774], [-40, 840], [640, 840]]);
  return d.patch([[640, 700], [606, 716], [592, 744], [578, 780], [582, 788], [606, 788], [640, 788]], thin('#2c747a', 0.42));
}

/** The lid of the cream pot of page 11, flat on the floor. */
function lid() {
  const d = drawing('lid', { day, seed: 61 });
  const P = place(478, 768, -7, 0.8);
  d.patch(P([[-62, 20], [0, 13], [54, 14], [60, 20], [0, 27], [-58, 27]]), thin(WOOD, 0.4));
  const rim = P(d.oval(0, 4, 50, 15, 12, 0));
  const dome = P([[-41, 1], [-28, -13], [0, -18], [28, -13], [41, 1], [24, 9], [0, 11], [-24, 9]]);
  const knob = P([[-5, -16], [-10, -26], [0, -31], [10, -26], [5, -16], [0, -14]]);
  d.patch(rim, thin(day.teal, 0.4)).outline(rim, 3);
  d.patch(dome, thin('#f0dfb8', 0.4)).outline(dome, 2.6);
  return d.patch(knob, thin('#5b6770', 0.4)).outline(knob, 2.6);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${lid().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
