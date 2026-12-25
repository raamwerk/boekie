// The text page left of page 15, by the recipe at the top of text-01.mjs, in the gold of the evening as text-12.mjs. What page 15
// shows at its left edge (the roof, the open attic door, the floor) comes over the fold. The ink motif is a few pieces
// of the eggshell that still lie on the attic floor: a shard, a hollow piece and a splinter.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-15.svg', import.meta.url);
const day = DAY.evening;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const [SHELL, HOLLOW] = ['#f4e4bd', '#b98f55'];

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

/** A shard on its hollow side, round on the left and broken on the right; a small piece on its back, so that we look into it; and a splinter. */
const SHARD = [[-20, 14], [-27, 3], [-24, -10], [-13, -19], [2, -21], [14, -17], [6, -6], [22, -3], [11, 5], [20, 14], [2, 9]];
const DISH = [[-25, -9], [-14, -3], [-5, -16], [5, -4], [17, -13], [25, -3], [17, 10], [0, 14], [-17, 9]];
const HOLE = [[-22, -6], [-14, 0], [-5, -12], [5, 0], [17, -9], [21, -3], [11, 4], [-1, 6], [-13, 4]];
const SPLINTER = [[-10, 5], [-3, -8], [10, -4], [5, 7]];

/** Pieces of eggshell on the floor, as on page 15. */
function shells() {
  const d = drawing('shells', { day, seed: 66 });
  const list = [[424, 755, -4, 26, SHARD], [494, 760, 5, 22, DISH, HOLE], [459, 773, 8, 10, SPLINTER]];
  for (const [x, y, , r] of list) d.patch(d.oval(x - 3, y + (r > 10 ? 12 : 5), r, r * 0.24, 8, 0.05), thin(WOOD, 0.4));
  for (const [x, y, turn, , piece, hole] of list) {
    const T = place(x, y, turn);
    const edge = T(piece);
    d.patch(edge, thin(SHELL, 0.4), { sharp: true });
    if (hole) d.patch(T(hole), thin(HOLLOW, 0.45), { sharp: true });
    // the outside of the shard is round, the breaks stay sharp
    const round = piece === SHARD ? 6 : 1;
    const w = piece === SPLINTER ? 2.2 : 2.8;
    if (round > 1) d.line(edge.slice(0, round), 3);
    [...edge.slice(round - 1), edge[0]].forEach((p, i, all) => i && d.line([all[i - 1], p], w));
  }
  return d;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${shells().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
