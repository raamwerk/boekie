// The text page left of page 9, by the recipe at the top of text-01.mjs, in the afternoon: what page 9 shows at its left edge
// (the roof, the beam, the pale planks, the floor, the striped blanket) comes over the fold, thinned with paper.
// The ink motif is the round top of the eggshell. The text is long: everything stays out of x 54 to 546, y 110 to 690.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-09.svg', import.meta.url);
const day = DAY.afternoon;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const SHELL = '#f4e4bd';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.cream, 0.4), { sharp: true });
}

/** The roof, the beam and the wall at the left edge of page 9; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 184], [598, 188], [574, 204], [564, 260], [561, 330], [564, 410], [576, 456], [640, 466]], thin(day.mist, 0.42));
  fade(d, WOOD,
    [[430, -40], [640, -40], [640, 134], [600, 138], [566, 104], [530, 76], [480, 50], [440, 14]],
    [[510, -40], [640, -40], [640, 134], [600, 137], [578, 92], [550, 48], [520, 10]]);
  d.patch([[640, 156], [600, 157], [574, 161], [562, 172], [576, 183], [602, 186], [640, 186]], thin(WOOD, 0.5));
  return d;
}

/** The floor below the text, with the blanket that lies over the fold. */
function floor() {
  const d = drawing('floor', { day });
  fade(d, FLOOR,
    [[640, 460], [598, 463], [576, 486], [564, 560], [558, 650], [532, 698], [420, 710], [280, 712], [120, 716], [-40, 722], [-40, 840], [640, 840]],
    [[640, 460], [600, 464], [584, 492], [574, 566], [566, 650], [530, 706], [440, 726], [300, 734], [130, 742], [-40, 754], [-40, 840], [640, 840]]);
  d.patch([[640, 698], [598, 701], [560, 708], [532, 726], [520, 758], [526, 800], [540, 840], [640, 840]], thin('#2c747a', 0.5));
  for (const s of [0, 26]) d.line([[532 - s * 0.2, 744 + s], [560, 730 + s], [612, 725 + s]], 6, 0.9, thin(day.ochre, 0.4));
  return d;
}

/** The round top of the shell, lying on its broken edge. */
function piece() {
  const d = drawing('piece', { day, seed: 59 });
  const T = place(462, 754, -6, 0.95);
  const cap = T([[-37, 10], [-34, -8], [-24, -23], [-8, -31], [10, -31], [25, -22], [34, -7], [38, 9], [27, 3], [17, 15], [6, 4], [-6, 16], [-16, 4], [-27, 14]]);
  d.patch(d.oval(462, 769, 42, 6, 10, 0.05), thin(WOOD, 0.5));
  d.patch(cap, thin(SHELL, 0.4), { sharp: true });
  d.line(cap.slice(0, 8), 3);
  [...cap.slice(7), cap[0]].forEach((a, i, edge) => i && d.line([edge[i - 1], a], 3));
  d.line(T([[8, -30], [3, -21], [10, -15], [6, -7]]), 2.2, 0.8);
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
