// The text page left of page 15, by the recipe at the top of text-01.mjs, in the gold of the evening as text-12.mjs. What page 15
// shows at its left edge (the roof, the open attic door, the floor) comes over the fold. The ink motif is three berries that
// have rolled this far.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-15.svg', import.meta.url);
const day = DAY.evening;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const [RED, BLUE, LEAF] = ['#8c2443', '#5747a0', '#6f9a3c'];

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

/** The light of the evening, even behind the text. */
function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.gold, 0.88), { sharp: true });
}

/** The roof at the left edge of page 15, and the open door below it; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 150], [596, 156], [576, 184], [570, 260], [573, 350], [569, 430], [574, 500], [590, 540], [640, 552]], thin(WOOD, 0.62));
  fade(d, WOOD,
    [[270, -40], [640, -40], [640, 172], [602, 168], [566, 150], [530, 118], [478, 102], [430, 70], [366, 54], [306, 18]],
    [[446, -40], [640, -40], [640, 158], [604, 154], [578, 128], [552, 90], [512, 64], [472, 22]]);
  return d;
}

/** The floor, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 540], [598, 544], [574, 566], [562, 606], [540, 646], [490, 672], [390, 682], [250, 684], [110, 682], [-40, 692], [-40, 840], [640, 840]],
    [[640, 548], [602, 554], [586, 580], [576, 622], [554, 664], [506, 696], [416, 714], [276, 728], [116, 740], [-40, 750], [-40, 840], [640, 840]]);
  return d;
}

/** Three berries on the floor, one with a leaf, as on page 15. */
function berries() {
  const d = drawing('berries', { day, seed: 66 });
  const list = [[418, 762, 12.5, BLUE], [452, 752, 11.5, RED, true], [492, 766, 13, BLUE]];
  for (const [x, y, r] of list) d.patch(d.oval(x - 3, y + r * 0.86, r * 1.25, r * 0.34, 8, 0.05), thin(WOOD, 0.4));
  for (const [x, y, r, color, leaf] of list) {
    const P = place(x, y, 0, r / 10);
    if (leaf) d.patch(P([[1, -8], [6, -17], [16, -20], [25, -17], [19, -9], [9, -6]]), thin(LEAF, 0.4), { line: 2.6 }).line(P([[3, -9], [12, -13], [20, -16]]), 2, 0.8);
    d.patch(d.oval(x, y, r, r * 0.97, 9, 0.02), thin(color, 0.4), { line: 3 });
    d.patch(P([[-6.4, -3.4], [-4.4, -3.8], [-3.6, -5.8], [-2.4, -4], [-0.6, -3.6], [-2, -2.2], [-2.2, -0.4], [-3.8, -1.6], [-5.6, -1.2], [-5, -2.6]]), day.ink, { sharp: true, opacity: 0.75 });
    d.patch(P(d.oval(3.6, -4.2, 2.7, 2.1, 6)), day.paper);
  }
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${berries().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
