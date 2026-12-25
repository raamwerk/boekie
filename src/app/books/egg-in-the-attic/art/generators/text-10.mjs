// The text page left of page 10, by the recipe at the top of text-01.mjs, in the afternoon: what page 10 shows at its left edge
// (the roof, the beam, the pale planks beside the door, the floor) comes over the fold, thinned with paper. The ink motif is
// one of the old bags. This is the longest text of the book: everything stays out of x 54 to 546, y 80 to 720.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-10.svg', import.meta.url);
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

/** The roof, the beam and the wall at the left edge of page 10; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 184], [592, 186], [572, 208], [566, 290], [564, 380], [567, 450], [572, 496], [640, 498]], thin(day.mist, 0.42));
  d.patch([[640, 155], [596, 156], [568, 160], [557, 169], [566, 180], [596, 186], [640, 185]], thin(WOOD, 0.42));
  fade(d, WOOD,
    [[210, -40], [640, -40], [640, 152], [602, 148], [576, 118], [548, 76], [506, 60], [440, 58], [370, 42], [290, 30]],
    [[420, -40], [640, -40], [640, 150], [603, 146], [584, 112], [562, 66], [524, 40], [476, 24]]);
  return d;
}

/** The floor below the text; beside it only a narrow strip along the fold. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 494], [599, 495], [579, 512], [569, 560], [566, 630], [562, 690], [546, 726], [440, 735], [280, 731], [120, 736], [-40, 730], [-40, 840], [640, 840]],
    [[640, 494], [601, 496], [587, 518], [579, 570], [576, 640], [572, 700], [548, 742], [440, 752], [280, 754], [120, 764], [-40, 762], [-40, 840], [640, 840]]);
  return d;
}

/** The flat bag from the middle of the stack of old bags. */
function bag() {
  const d = drawing('bag', { day, seed: 61 });
  const at = (pts) => pts.map(([x, y]) => [498 + x, 768 + y]);
  d.patch(at([[-44, 18], [0, 14], [42, 17], [50, 21], [0, 25], [-50, 22]]), thin(WOOD, 0.4));
  const body = at([[-38, -17], [-34, -21], [0, -23], [32, -20], [37, -16], [37, 2], [35, 16], [31, 19], [0, 21], [-32, 19], [-37, 16], [-39, 0]]);
  d.patch(body, thin(day.teal, 0.5)).outline(body, 3);
  d.line(at([[-13, -23], [-10, -33], [10, -33], [13, -22]]), 3);
  return d.line(at([[-37, -4], [0, -1], [36, -4]]), 2, 0.7);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${bag().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
