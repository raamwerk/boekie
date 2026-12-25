// Page 14 of egg-in-the-attic: the attic in the evening, seen closer. Jimmy stands on the old chest of page 10, so that he is
// as tall as uncle Willem. Face to face with a clear gap between their noses (they stood too close at first), both
// screaming with their mouths wide open and their arms in the air: the same pose, mirrored. Now and then they tremble together, and so do the strokes around their heads.
//
// Pose spec. Both at the same scale and distance, bodies from the side and upright, heads tipped back 6 degrees.
// Willem: the approved `scream-side`, facing right, on the floor beside the chest, clear of it, but with both arms
//         thrown up and back, side by side: in front of him there is no room for an arm between the two heads. Near side = his
//         right. Right arm, near: elbow back and a little up, forearm up and back, `open`, palm to us, fingers up and to the page
//         left, thumb on the page right, towards his head. Left arm, far: steeper, so that its sleeve, cuff, forearm and paw show
//         between the near arm and his head: `open`, back to us, fingers up and to the page left, thumb on the page right. Gaze: at
//         Jimmy.
// Jimmy:  the approved `scream`, facing left, both feet on the lid, his tail curled up closer to him, so that all of it is on
//         the page. Near side = his left (he is mirrored). Both arms up and back, as Willem's: the near one from his shoulder
//         over his back, the far one just above it, from behind his neck. Two claws on each hand, no thumb. Gaze: at Willem.
// What lies over what: Willem and Jimmy do not touch. Willem's near arm over the far one, his head over the roots of both;
// Jimmy's feet over the lid; his near arm, neck and head over his far arm.
import { writeFileSync } from 'node:fs';
import { chest } from '../../../../series/three-bears/art/generators/attic.mjs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { jimmy, POSES as JIMMY } from '../../../../series/three-bears/art/generators/jimmy.mjs';
import { DAY, WHITE } from '../../../../series/three-bears/art/generators/palette.mjs';
import { willem, POSES as WILLEM } from '../../../../series/three-bears/art/generators/willem.mjs';

const OUT = process.argv[2] ?? new URL('../page-14.svg', import.meta.url);
const day = DAY.evening;
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

const PAGE = { x: 0, y: 0, s: 1 };
/** The room, closer than on page 12: the wall meets the floor at y 640, and the skylight is above Jimmy. */
const ROOM = { x: -484, y: -378, s: 1.9 };
const SIZE = 1.04;
const FLOOR = 772;
/** The chest of page 10, an eighth larger: with it Jimmy's nose comes as high as Willem's. x is past the middle, so its right end is off the page. */
const CHEST = { x: 479, y: FLOOR - 4, s: SIZE * 1.12 };
const AT = {
  willem: { x: 202, y: FLOOR, s: SIZE },
  jimmy: { x: 489, y: CHEST.y - 164 * CHEST.s, s: SIZE },
};
const room = (pts) => pts.map(([x, y]) => [x * ROOM.s + ROOM.x, y * ROOM.s + ROOM.y]);
const attrs = ({ x, y, s }) => `transform="translate(${x} ${y}) scale(${s})"`;

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- the figures ------------------------------------------------------------------------------------------------------

const SCREAM = {
  willem: {
    ...WILLEM['scream-side'],
    near: { ...WILLEM['scream-side'].near, elbow: [-48, -198], paw: [-87, -236] },
    far: { ...WILLEM['scream-side'].far, lift: [-10, -12], elbow: [-31, -239], paw: [-60, -291] },
    head: { at: [2, -272], tilt: -6 },
  },
  jimmy: { ...JIMMY.scream, arms: { near: [[-41, -100], [-63, -120]], far: [[-44, -126], [-62, -153]] }, head: { at: [6, -198], tilt: -6 }, tail: [[-16, -62], [-56, -50], [-77, -68], [-87, -103], [-90, -140]] },
};
const W = willem(SCREAM.willem, { day, id: 'willem' });
const J = jimmy(SCREAM.jimmy, { facing: 'left', day, id: 'jimmy' });

// --- things -----------------------------------------------------------------------------------------------------------

const WOOD = { base: '#b07a48', dark: '#4a2413' };

/**
 * The part of `attic` behind them, at the same places in the room but with lines of the weight of page 12: the wall of planks
 * to the right of the attic door, the cross beam, the gable and the floor; `roof` is the roof with the skylight. `attic` itself would
 * have washes that lie wholly outside the page here, which the renderer cannot draw.
 */
function attic() {
  const d = drawing('attic', { day, seed: 11 });
  const plain = { under: false, shade: 0, bloom: false };
  d.wash([[-20, -20], [300, -24], [620, -20], [620, 160], [300, 166], [-20, 160]], { base: day.gold }, { ...plain, edge: 0, opacity: 0.85 });
  d.wash([[60, 16], [170, 4], [260, 26], [240, 66], [130, 76], [66, 52]], { base: '#f3d69c', dark: '#c99a4a' }, { ...plain, edge: 0.05, opacity: 0.16 });
  // the wall: the planks of the room from the door to the right
  const seams = [160, 250, 344, 432, 520, 612].map((x) => x * ROOM.s + ROOM.x);
  const [top, foot] = [268, 536].map((y) => y * ROOM.s + ROOM.y);
  for (let i = 0; i < seams.length - 1; i++) {
    const [a, b] = [Math.max(-30, seams[i]), Math.min(630, seams[i + 1])];
    d.wash([[a + 3, top], [(a + b) / 2, top - 3], [b - 3, top + 2], [b - 1, 380], [b - 4, foot + 14], [(a + b) / 2, foot + 16], [a + 2, foot + 12], [a + 4, 390]], { base: day.mauve, dark: day.night }, { under: false, miss: 4, shade: 0, edge: 0.3, opacity: 0.7 + (i % 2) * 0.16 });
    if (b < 600) d.line([[b + d.jit(3), top], [b + d.jit(4), 390], [b + d.jit(3), foot]], 3, 0.42);
  }
  // the floor
  d.wash([[-20, foot], [200, foot - 5], [400, foot + 5], [620, foot - 5], [620, 830], [-20, 830]], { base: '#e7bd72', dark: '#7a4a22' }, { ...plain, miss: 4, edge: 0.3 });
  d.line([[-10, foot + 1], [190, foot - 4], [390, foot + 5], [610, foot - 4]], 4, 0.8);
  for (const [a, b] of [[60, -20], [190, 150], [330, 330], [470, 520]]) d.line([[a, foot + 4], [(a + b) / 2 + d.jit(4), 725], [b, 806]], 2.6, 0.45);
  // the cross beam
  d.wash([[-30, 94], [200, 84], [420, 88], [630, 80], [630, 137], [420, 143], [200, 139], [-30, 147]], WOOD, { under: false, shade: 8, edge: 0.45 });
  d.line([[-10, 93], [200, 83], [420, 88], [610, 79]], 5).line([[-10, 148], [200, 139], [420, 144], [610, 136]], 6);
  return d.line([[70, 112], [180, 107]], 2.4, 0.6).line([[270, 116], [340, 111], [396, 115]], 2.4, 0.6);
}

/** The roof on the right with the skylight, over the beam of light, which comes out from under it. */
function roof() {
  const d = drawing('roof', { day, seed: 23 });
  d.wash([[382, -30], [500, -40], [640, -30], [650, 180], [640, 396], [606, 340], [556, 256], [506, 176], [454, 94], [402, 12]], WOOD, { shade: 0, bloom: false, miss: 1.5, edge: 0.5, opacity: 0.9 });
  d.line([[390, -6], [454, 94], [530, 215], [610, 346]], 7).line([[588, 160], [597, 176], [610, 196]], 2.6, 0.5);
  d.hatch(560, 214, 4, 26, -32, 10, 2, 0.5);
  d.part(room([[464, 156], [466, 144], [493, 127], [517, 110], [530, 114], [561, 170], [595, 225], [593, 238], [568, 254], [545, 271], [533, 268], [500, 214]]), { base: '#8d5830', dark: '#3a1c0e' }, { miss: 2 }, 4.6);
  const pane = room([[478, 154], [520, 126], [582, 229], [540, 258]]);
  d.patch(pane, '#ffe3b0', { sharp: true });
  d.wash(room([[500, 160], [530, 142], [570, 214], [546, 236]]), { base: '#f3a978', dark: day.mauve }, { under: false, shade: 0, edge: 0.2, opacity: 0.75 });
  d.patch(room([[506, 178], [518, 168], [528, 180], [542, 186], [540, 200], [524, 196], [512, 192]]), WHITE, { opacity: 0.9 });
  pane.forEach((p, i) => d.line([p, pane[(i + 1) % 4]], 5));
  return d.line(room([[499, 140], [530, 192], [561, 244]]), 4.2);
}

function oldChest() {
  const d = drawing('chest', { day, seed: 613 });
  const { x, y, s } = CHEST;
  d.patch(d.oval(x - 6, y + 2, 138 * s, 13, 12, 0.04), SHADE, { opacity: 0.34 });
  return chest(d, x, y, { scale: s, line: 4.2, opacity: 0.88 });
}

function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M452 60L640 380L620 720Q440 800 170 764Q250 400 452 60Z', '#ffe58f', 0.34);
  return d.beam('M500 130L640 380L600 640Q440 710 262 664Q330 380 500 130Z', '#fff6c4', 0.3);
}

/** Their screams: strokes around both heads, alike on both sides. */
function screamStrokes() {
  const d = drawing('scream', { day, seed: 318 });
  // drawn around figures of size 1.2, standing at `from`; they move and shrink along with the figure
  const burst = (list, w, from, at) =>
    list.forEach((stroke) => {
      const [[ax, ay], [bx, by]] = stroke.map(([x, y]) => [((x - from[0]) * at.s) / 1.2 + at.x, ((y - from[1]) * at.s) / 1.2 + at.y]);
      d.line([[ax, ay], [(ax + bx) / 2 + 1, (ay + by) / 2 - 1], [bx, by]], w);
    });
  burst([[[188, 199], [177, 178]], [[219, 188], [217, 161]], [[250, 193], [259, 169]], [[275, 208], [290, 190]]], 5, [226, 772], AT.willem);
  burst([[[420, 232], [406, 212]], [[447, 218], [440, 192]], [[477, 216], [481, 190]], [[505, 225], [513, 205]]], 5, [476, 547.6], AT.jimmy);
  return d;
}

const paper = drawing('paper', { day }).patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
const [box, beam, slope] = [oldChest(), light(), roof()];
/** What falls outside the page. */
const outside = {
  covers: () =>
    [[-2900, -2900, -8, 2900], [608, -2900, 2900, 2900], [-2900, -2900, 2900, -8], [-2900, 808, 2900, 2900]].map(([l, t, r, b]) => ({ poly: [[l, t], [r, t], [r, b], [l, b]], box: [l, t, r, b] })),
};
const STACK = [[box, PAGE], [W.figure, AT.willem], [J.figure, AT.jimmy]];
const above = (i, to) => [[outside, PAGE], ...STACK.slice(i)].map(([d, from]) => over(d, from, to));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.tremble { animation: tremble 3.6s linear infinite; }
@keyframes tremble { 0%, 46%, 100% { transform: translate(0px, 0px); } 4%, 16%, 28%, 40% { transform: translate(-1.5px, 0.4px); } 10%, 22%, 34% { transform: translate(1.5px, -0.4px); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${attic().svg({ hiddenBy: [slope, ...above(0, PAGE)] })}
${beam.svg()}
${slope.svg({ hiddenBy: above(0, PAGE) })}</g>
<g id="midground">${W.shadow.svg({ attrs: attrs(AT.willem) })}
${box.svg({ hiddenBy: above(1, PAGE) })}
${J.shadow.svg({ attrs: attrs(AT.jimmy) })}</g>
<g id="subject">
<!-- from characters/willem-poses.svg#pose-scream-side -->
<g class="tremble">${W.figure.svg({ attrs: attrs(AT.willem), hiddenBy: above(2, AT.willem) })}</g>
<!-- from characters/jimmy-poses.svg#pose-scream -->
<g class="tremble">${J.figure.svg({ attrs: attrs(AT.jimmy) })}</g>
</g>
<g id="foreground">${screamStrokes().svg({ attrs: 'class="tremble"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
