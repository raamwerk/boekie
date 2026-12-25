// The text page left of page 14, by the recipe at the top of text-01.mjs, in the evening: what page 14 shows at its left edge
// (the cross beam, the mauve wall, the floor) comes over the fold, thinned with paper. The ink motif is the smallest of the
// old bags, which stand on this side of the chest, as on page 12.
import { writeFileSync } from 'node:fs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, mix } from '../../../../series/three-bears/art/generators/palette.mjs';

const OUT = process.argv[2] ?? new URL('../text-14.svg', import.meta.url);
const day = DAY.evening;
const WOOD = '#b07a48';
const FLOOR = '#e7bd72';
const BAG = '#e3b04b';

/** A colour with `paper` (0.4 or more) of the paper in it. */
const thin = (color, paper) => mix(color, day.paper, paper);

/** A shape that comes over the fold: a pale layer that reaches far, and a stronger one close to the fold. */
const fade = (d, color, far, near) => d.patch(far, thin(color, 0.72)).patch(near, thin(color, 0.5));

/** The light of the evening, even behind the text. `patch` adds a little more gold. */
function air() {
  const d = drawing('air', { day });
  return d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], thin(day.gold, 0.88), { sharp: true });
}

/** The wall and the end of the cross beam at the left edge of page 14; x = 600 is the fold. */
function room() {
  const d = drawing('room', { day });
  d.patch([[640, 132], [592, 136], [573, 170], [566, 250], [570, 350], [564, 450], [569, 560], [566, 610], [582, 640], [640, 646]], thin(day.mauve, 0.62));
  fade(d, WOOD,
    [[640, 90], [600, 93], [540, 91], [470, 97], [424, 110], [412, 122], [430, 134], [480, 143], [546, 146], [600, 148], [640, 148]],
    [[640, 90], [600, 93], [566, 95], [534, 104], [522, 119], [534, 134], [566, 144], [600, 148], [640, 148]]);
  return d;
}

/** The floor, below the text. */
function ground() {
  const d = drawing('ground', { day });
  fade(d, FLOOR,
    [[640, 630], [600, 634], [578, 642], [556, 660], [500, 676], [400, 684], [260, 688], [120, 684], [-40, 692], [-40, 840], [640, 840]],
    [[640, 632], [600, 638], [584, 654], [560, 682], [510, 702], [420, 716], [280, 728], [120, 740], [-40, 748], [-40, 840], [640, 840]]);
  return d;
}

/** The smallest of the old bags, on the floor. */
function bag() {
  const d = drawing('bag', { day, seed: 66 });
  d.patch([[440, 779], [486, 774], [536, 775], [556, 781], [520, 788], [462, 787]], thin(WOOD, 0.4));
  const shape = [[454, 738], [462, 733], [495, 731], [530, 734], [538, 740], [539, 758], [536, 778], [528, 782], [495, 783], [462, 781], [455, 776], [453, 758]];
  d.patch(shape, thin(BAG, 0.4)).outline(shape, 3);
  d.line([[480, 731], [483, 718], [495, 715], [507, 718], [511, 731]], 2.6);
  return d.line([[455, 752], [495, 756], [537, 752]], 2.2, 0.8);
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
