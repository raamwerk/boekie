// The text page left of page 16, by the recipe at the top of text-01.mjs, in the lamplight of the kitchen: cream with a
// little gold, so that the blue, green and purple voices stay easy to read. What page 16 shows at its left edge (the beam,
// the wall, the floor) comes over the fold. The ink motifs are a few pancakes and the berries that go with them.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-16.svg', import.meta.url);
const day = DAY.lamplight;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const PANCAKE = '#e9ab52';
const BERRY = ['#5747a0', '#8c2443'];

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

/** The light of the lamp, even behind the text. */
function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.gold, 0.88), { sharp: true });
}

/** The beam and the wall at the left edge of page 16; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 40], [596, 50], [572, 110], [566, 200], [571, 300], [565, 390], [572, 470], [640, 480]], thin(day.gold, 0.62));
  fade(d, WOOD,
    [[180, -40], [640, -40], [640, 62], [600, 61], [540, 62], [460, 57], [380, 50], [310, 34], [240, 6]],
    [[380, -40], [640, -40], [640, 60], [602, 59], [550, 56], [490, 44], [430, 16]]);
  return d;
}

/** The floor, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 470], [598, 473], [576, 490], [566, 540], [560, 600], [546, 650], [500, 676], [400, 686], [260, 688], [120, 684], [-40, 694], [-40, 840], [640, 840]],
    [[640, 470], [600, 475], [584, 496], [576, 560], [572, 620], [556, 670], [510, 700], [420, 716], [280, 728], [120, 742], [-40, 750], [-40, 840], [640, 840]]);
  return d;
}

/** Three pancakes on top of each other, and three berries beside them. */
function treat() {
  const d = drawing('treat', { day, seed: 61 });
  const [x, y] = [484, 758];
  d.patch(d.oval(x - 8, y + 9, 66, 11, 10, 0.03), thin(WOOD, 0.4));
  [[0, 44], [2, 41], [-2, 43]].forEach(([dx, r], i) => {
    const [cx, cy, ry] = [x + dx, y - i * 9, r * 0.3];
    const side = [[cx - r, cy], [cx - r * 0.72, cy - ry * 0.72], [cx, cy - ry], [cx + r * 0.72, cy - ry * 0.72], [cx + r, cy], [cx + r * 0.99, cy + 6], [cx + r * 0.72, cy + ry * 0.72 + 6], [cx, cy + ry + 6], [cx - r * 0.72, cy + ry * 0.72 + 6], [cx - r * 0.99, cy + 6]];
    d.patch(side, thin(PANCAKE, 0.62)).patch(d.oval(cx, cy, r * 0.93, ry * 0.88, 8, 0.02), thin(PANCAKE, 0.4)).outline(side, 3);
  });
  for (const [bx, by, kind] of [[414, 764, 0], [398, 771, 1], [420, 775, 0]]) {
    const berry = d.oval(bx, by, 8, 7.6, 8, 0.03);
    d.patch(berry, thin(BERRY[kind], 0.4)).outline(berry, 2.6).patch(d.oval(bx + 2.4, by - 2.6, 2, 1.8, 6), WHITE);
  }
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<g id="background">${air().svg()}
${room().svg()}
${ground().svg()}</g>
<g id="subject">${treat().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
