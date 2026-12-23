// The text page left of page 1: the same morning wood, thinned out until only air is left behind the text.
//
// The recipe for a text page:
// 1. one even wash behind the text (x 50-550, y 170-630), from the light colours of the day part;
// 2. what page NN shows at its left edge comes over the fold in flat, pale shapes around the text; the large ones `fade` in
//    two layers, the narrow ones beside the text (x 550-600) are one;
// 3. at most one small ink motif from the scene, in a corner.
// Every colour is thinned with at least 40 % paper. No facets, so no `wash` or `part`: only `patch`.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-01.svg', import.meta.url);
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

/** The tree, the bush and the crown at the left edge of page 1; x = 600 is the fold. */
function wood() {
  const d = drawing('wood', { day });
  d.patch([[568, -30], [640, -30], [640, 600], [558, 600], [563, 420], [569, 260], [566, 120]], thin(WOOD, 0.5));
  d.patch([[640, 440], [608, 455], [592, 462], [586, 484], [572, 490], [567, 512], [557, 522], [558, 548], [552, 572], [556, 610], [560, 680], [640, 680]], thin(day.mint, 0.45));
  fade(d, day.leaf,
    [[262, -40], [640, -40], [640, 96], [590, 127], [546, 112], [506, 126], [462, 98], [414, 102], [374, 66], [322, 58], [284, 22]],
    [[424, -40], [640, -40], [640, 94], [590, 123], [560, 106], [540, 80], [506, 86], [470, 58], [440, 18]]);
  return d;
}

/** The grass and the path, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, day.leaf,
    [[640, 604], [590, 618], [540, 638], [470, 650], [350, 658], [190, 664], [-40, 684], [-40, 840], [640, 840]],
    [[640, 604], [592, 622], [530, 652], [430, 680], [300, 706], [180, 760], [120, 840], [640, 840]]);
  d.patch([[640, 640], [590, 651], [500, 676], [390, 712], [290, 760], [230, 840], [640, 840]], thin(day.peach, 0.4));
  return d;
}

/** A leaf from its stalk at x, y, as on page 1. */
const leafShape = (x, y, len, width, deg) =>
  place(x, y, deg)([[0, 0], [len * 0.22, -width * 0.42], [len * 0.55, -width * 0.5], [len * 0.86, -width * 0.2], [len, 0], [len * 0.99, 1], [len * 0.8, width * 0.26], [len * 0.5, width * 0.5], [len * 0.2, width * 0.36]]);

/** A fern frond, as on page 1. */
function frond(d, x, y, len, deg, bend, color, n = 7) {
  const T = place(x, y, deg);
  const at = (t) => [len * t, bend * t * t];
  for (let i = 1; i <= n; i++) {
    const t = 0.16 + (i / n) * 0.8;
    const size = len * 0.34 * (1.08 - t) + 5;
    const turn = (Math.atan2(2 * bend * t, len) * 180) / Math.PI;
    for (const side of [-1, 1]) d.patch(T(leafShape(...at(t), size, size * 0.42, turn + side * (58 - t * 18))), color, { line: 2 });
  }
  return d.line(T([at(0), at(0.35), at(0.7), at(1.04)]), 3);
}

function fern() {
  const d = drawing('fern', { day, seed: 44 });
  frond(d, 40, 824, 118, -58, 20, thin(day.mint, 0.4));
  frond(d, 26, 826, 132, -92, 16, thin(day.leaf, 0.4));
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
