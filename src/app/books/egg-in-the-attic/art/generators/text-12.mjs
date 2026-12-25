// The text page left of page 12, by the recipe at the top of text-01.mjs, and the first one in the evening: gold, thinned so
// far with paper that the blue and purple voices stay easy to read. What page 12 shows at its left edge (the roof, the
// mauve wall, the floor) comes over the fold. The ink motif is a sock that Jimmy has not eaten yet.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-12.svg', import.meta.url);
const day = DAY.evening;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const SOCK = '#e3b04b';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

/** The light of the evening, even behind the text. `patch` adds a little more gold. */
function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.gold, 0.88), { sharp: true });
}

/** The roof at the left edge of page 12, and the wall below it; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 120], [596, 124], [574, 150], [567, 220], [570, 300], [566, 370], [572, 424], [640, 432]], thin(day.mauve, 0.62));
  fade(d, WOOD,
    [[250, -40], [640, -40], [640, 152], [600, 150], [562, 138], [524, 114], [470, 102], [420, 72], [350, 56], [290, 20]],
    [[430, -40], [640, -40], [640, 142], [602, 138], [574, 116], [548, 82], [506, 60], [462, 22]]);
  return d;
}

/** The floor, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 420], [598, 422], [576, 440], [565, 500], [560, 580], [546, 640], [500, 668], [400, 680], [260, 684], [120, 680], [-40, 690], [-40, 840], [640, 840]],
    [[640, 420], [600, 424], [584, 446], [576, 520], [572, 600], [556, 660], [510, 694], [420, 712], [280, 726], [120, 740], [-40, 748], [-40, 840], [640, 840]]);
  return d;
}

/** A sock on the floor, as on page 12. */
function sock() {
  const d = drawing('sock', { day, seed: 66 });
  // lying down, the foot to the left and its toe up
  const S = (pts) => place(452, 757, 84, 0.9)(pts.map(([x, y]) => [-x, y]));
  d.patch([[374, 766], [420, 762], [464, 766], [474, 772], [424, 779], [370, 775]], thin(WOOD, 0.4));
  const shape = S([[-13, -8], [0, -10], [13, -8], [14, 16], [14, 36], [24, 46], [38, 52], [42, 64], [32, 74], [12, 74], [-6, 66], [-14, 50], [-14, 20]]);
  d.patch(shape, thin(SOCK, 0.4));
  for (const y of [12, 26]) d.line(S([[-12, y], [0, y + 3], [12, y]]), 4.2, 1, day.paper);
  d.outline(shape, 3);
  return d.line(S([[25, 48], [22, 60], [28, 73]]), 2.2, 0.8).line(S([[-13, 48], [-4, 50], [0, 60]]), 2.2, 0.8);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${sock().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
