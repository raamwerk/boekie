// The text page left of page 13, by the recipe at the top of text-01.mjs, in the evening: gold, thinned with paper. What page 13
// shows at its left edge (the violet wall, the steps) comes over the fold. The ink motif is a twig with a few berries, from the
// bushes behind the window.
import { writeFileSync } from 'node:fs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-13.svg', import.meta.url);
const day = DAY.evening;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const LEAF = '#6f9a4e';
/** The two kinds of berries of page 15. */
const BERRIES = ['#8c2443', '#5747a0'];

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

/** The light of the evening, even behind the text. `patch` adds a little more gold. */
function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.gold, 0.88), { sharp: true });
}

/** The wall of the staircase, down along the fold; x = 600 is the fold. */
function wall() {
  const d = drawing('wall', { day });
  return fade(d, day.mauve,
    [[640, -40], [330, -40], [388, 8], [470, 30], [534, 60], [562, 120], [570, 260], [566, 420], [572, 580], [560, 700], [640, 730]],
    [[640, -40], [450, -40], [500, 2], [556, 24], [580, 76], [587, 180], [583, 330], [588, 500], [580, 640], [584, 720], [640, 730]]);
}

/** The steps, below the text. */
function steps() {
  const d = drawing('steps', { day });
  fade(d, FLOOR,
    [[640, 690], [560, 694], [500, 712], [410, 716], [340, 734], [230, 738], [130, 756], [-40, 762], [-40, 840], [640, 840]],
    [[640, 718], [580, 722], [520, 738], [440, 742], [350, 760], [240, 764], [120, 782], [-40, 788], [-40, 840], [640, 840]]);
  return d;
}

/** A twig of the berry bush, lying at the bottom of the page. */
function twig() {
  const d = drawing('twig', { day, seed: 66 });
  const T = place(462, 748, -7, 1);
  d.patch(T([[-58, 14], [0, 10], [58, 12], [66, 18], [0, 22], [-60, 20]]), thin(WOOD, 0.4));
  const leaf = (x, y, turn, s) => {
    const L = (pts) => T(place(x, y, turn, s)(pts));
    const shape = L([[0, 0], [9, -10], [24, -12], [38, -2], [25, 8], [10, 8]]);
    d.patch(shape, thin(LEAF, 0.4)).outline(shape, 2.8);
    d.line(L([[2, -0.5], [16, -1.5], [30, -2]]), 2, 0.7);
  };
  d.line(T([[-62, 6], [-30, 0], [6, 2], [40, -6]]), 3.6);
  leaf(-34, 0, -48, 0.86);
  leaf(8, 2, -62, 0.9);
  leaf(38, -6, -14, 0.95);
  for (const [i, [x, y, sx, sy]] of [[-14, -22, -10, 1], [-6, 14, -2, 2], [28, 12, 22, -2]].entries()) {
    d.line(T([[sx, sy], [(sx + x) / 2 + 1, (sy + y) / 2], [x, y]]), 2.2);
    const berry = T(d.oval(x, y, 7.5, 7.5, 8, 0.04));
    d.patch(berry, thin(BERRIES[i % 2], 0.4)).outline(berry, 2.6);
  }
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${wall().svg()}
${steps().svg()}</g>
<g id="subject">${twig().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
