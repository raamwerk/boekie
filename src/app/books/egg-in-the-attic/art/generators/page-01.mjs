// Page 1 of egg-in-the-attic: a morning walk. A path winds from the front left into the distance on the right; Pom comes
// last, Tim points the way, Benny runs far ahead. Something large and round lies between the bushes on the right.
// The ladybird shuffles on its leaf now and then, a twig sways at the top.
//
// Pose spec. All three walk to the page right, along the same path; near side = the bear's own right.
// Pom:   `walk`, body from the side, head 3/4 and bent down. Feet to the right, weight on the near foot.
//        Right hand, near, `rest`, back view, hanging, elbow back, no thumb shown. Left hand, far, the same, a little ahead.
//        Gaze: down and ahead, about 55 degrees, onto the ladybird (LADYBIRD).
// Tim:   `walk`, body from the side, head 3/4. Feet to the right, weight on the near foot.
//        Right hand, near, `rest`, back view, swinging back, no thumb shown.
//        Left hand, far, `point`, from the thumb side, forefinger on top to the page right, thumb folded over the curled
//        fingers; elbow almost straight. He points along the path, well above the egg. Gaze: ahead.
// Benny: `cheer`, 3/4, running to the right, just off the ground. Both hands `open`, palms to us, thumbs towards his head:
//        right hand, near, page left, thumb page right; left hand, far, page right, thumb page left. Eyes shut, laughing.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../page-01.svg', import.meta.url);
const day = DAY.morning;

const WOOD = { base: '#b07a48', dark: '#4a2413' };
/** As on the cover. */
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const MINT = { base: day.mint, dark: '#1f5f58' };
const PINE = { base: day.pine, dark: '#1c4a52' };
const LEAF = { base: day.leaf, dark: '#3f7a4a' };
const MIST = { base: day.mist, dark: day.pine };

/** Where the ladybird sits, on its leaf. Pom looks here. */
const LADYBIRD = [292, 690];

// --- plants -----------------------------------------------------------------------------------------------------------

/** A leaf from its stalk at x, y, `len` long towards `deg`, with a pointed tip. `bend` curves it. */
const leafShape = (x, y, len, width, deg, bend = 0) =>
  place(x, y, deg)([[0, 0], [len * 0.22, -width * 0.42 + bend * 0.3], [len * 0.55, -width * 0.5 + bend * 0.8], [len * 0.86, -width * 0.2 + bend], [len, bend * 1.1], [len * 0.99, bend * 1.1 + 1], [len * 0.8, width * 0.26 + bend], [len * 0.5, width * 0.5 + bend * 0.8], [len * 0.2, width * 0.36 + bend * 0.3]]);

/** The top of a bush, from left to right: lobes of leaves along an arch. */
function bushTop(d, x, y, rx, ry, lobes) {
  const p = [];
  for (let i = 0; i < lobes; i++) {
    const at = (t, r) => {
      const a = Math.PI * (1 + (i + t) / lobes);
      return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
    };
    const r = 1 + d.jit(0.09);
    p.push(at(0.04, 0.88), at(0.28, r * 1.03), at(0.68, r * 1.05), at(0.96, 0.92));
  }
  return p;
}

/** A bit of leafy edge inside a bush or a crown. */
const lobe = (d, x, y, r) => d.line([[x - r, y + r * 0.5], [x - r * 0.5, y - r * 0.5], [x + r * 0.3, y - r * 0.6], [x + r, y + r * 0.3]], 2.4, 0.5);

/** A bush with a few leaf strokes. It has no line at the bottom: it grows out of the grass. */
function bush(d, x, y, rx, ry, color, { lobes = 6, w = 4.2, opacity = 0.86, marks = 5, shade = 14 } = {}) {
  const top = bushTop(d, x, y, rx, ry, lobes);
  d.wash([...top, [x + rx * 0.92, y + 14], [x + rx * 0.3, y + 20], [x - rx * 0.4, y + 18], [x - rx * 0.94, y + 12]], color, { shade, opacity, bloom: false, edge: 0.2 });
  d.line([[x - rx * 0.95, y + 10], ...top, [x + rx * 0.93, y + 12]], w);
  for (const t of [-0.62, 0.05, 0.6]) if (w > 3) tuft(d, x + rx * t, y + 21, 15, 2.6, 0.75);
  for (let i = 0; i < marks; i++) {
    const [px, py] = [x + rx * (-0.5 + (i / marks) * 1.15) + d.jit(5), y - ry * (0.28 + d.rand() * 0.36)];
    lobe(d, px, py, 9);
  }
  return d;
}

/** A fern frond: a bent stem with flat leaflets that get smaller towards the tip. */
function frond(d, x, y, len, deg, bend, color, { n = 7, w = 3 } = {}) {
  const T = place(x, y, deg);
  const at = (t) => [len * t, bend * t * t];
  for (let i = 1; i <= n; i++) {
    const t = 0.16 + (i / n) * 0.8;
    const size = len * 0.34 * (1.08 - t) + 5;
    const turn = (Math.atan2(2 * bend * t, len) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      const [bx, by] = at(t);
      d.patch(T(leafShape(bx, by, size, size * 0.42, turn + side * (58 - t * 18))), color, { line: 2 });
    }
  }
  d.line(T([at(0), at(0.35), at(0.7), at(1.04)]), w);
  return d;
}

/** A tuft of grass. */
function tuft(d, x, y, size, w = 3, opacity = 0.8) {
  for (const [dx, h] of [[-0.5, 0.7], [-0.1, 1], [0.35, 0.8]]) d.line([[x + dx * size * 0.4, y], [x + dx * size * 0.7, y - h * size * 0.6], [x + dx * size * 1.3, y - h * size]], w, opacity);
  return d;
}

// --- the wood ---------------------------------------------------------------------------------------------------------

const PATH = [
  [620, 330], [512, 335], [416, 362], [370, 440], [354, 510], [322, 566], [206, 606], [60, 636], [-24, 676], [-24, 820],
  [296, 820], [352, 744], [432, 690], [474, 612], [512, 540], [522, 484], [552, 442], [620, 420],
];

function distance() {
  const d = drawing('distance', { day, seed: 21 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 420], [300, 430], [-20, 420]], MIST, { under: false, shade: 0, edge: 0, opacity: 0.72 });
  // the clearing where the light comes in
  d.patch([[330, -20], [470, -30], [620, -20], [620, 330], [520, 352], [420, 340], [352, 250], [372, 120]], day.peach, { opacity: 0.85 });

  // far trees: pale trunks and crowns
  const far = { under: false, shade: 0, edge: 0.14, opacity: 0.5, bloom: false };
  for (const [x, w, lean] of [[116, 22, 4], [270, 26, -5], [352, 17, 5], [412, 15, -3], [566, 22, 5]]) {
    d.wash([[x - w / 2 + lean, -20], [x + w / 2 + lean, -20], [x + w / 2, 180], [x + w * 0.8, 350], [x - w * 0.8, 350], [x - w / 2, 180]], MINT, far);
    d.line([[x - w / 2 + lean, -10], [x - w / 2, 180], [x - w * 0.75, 344]], 2.4, 0.4).line([[x + w / 2 + lean, -10], [x + w / 2, 180], [x + w * 0.75, 344]], 2.8, 0.45);
  }
  bush(d, 330, 352, 74, 58, MIST, { w: 2.6, opacity: 0.8, marks: 3, shade: 0 });
  bush(d, 596, 344, 58, 50, MIST, { w: 2.6, opacity: 0.8, marks: 2, shade: 0, lobes: 5 });
  return d;
}

function ground() {
  const d = drawing('ground', { day, seed: 5 });
  // the meadow under the trees, and the path
  d.wash([[-24, 372], [120, 346], [300, 340], [440, 344], [620, 334], [624, 820], [300, 830], [-24, 820]], LEAF, { shade: 0, edge: 0.1, opacity: 0.8 });
  d.line([[-10, 372], [120, 347], [300, 341], [430, 345]], 3, 0.6);
  d.wash([[-24, 500], [150, 470], [330, 480], [380, 540], [200, 600], [-24, 640]], MINT, { under: false, shade: 0, edge: 0.05, opacity: 0.45, bloom: false });
  d.wash([[500, 480], [620, 440], [624, 820], [330, 820], [400, 730], [500, 640]], MINT, { under: false, shade: 0, edge: 0.05, opacity: 0.45, bloom: false });
  d.patch(PATH, day.peach).outline(PATH, 3.6);
  // the shade of the trees falls across it
  d.patch([[-24, 690], [60, 648], [150, 630], [210, 640], [150, 672], [60, 700], [-24, 740]], '#c98a86', { opacity: 0.2 });
  // ruts, pebbles
  d.line([[40, 720], [150, 690], [250, 668]], 2.2, 0.35).line([[440, 610], [464, 550], [462, 500]], 2.2, 0.35).line([[450, 430], [490, 404], [560, 392]], 1.8, 0.35);
  for (const [x, y, r] of [[60, 668, 6], [226, 742, 7], [246, 752, 4], [424, 648, 5]]) d.part(d.oval(x, y, r * 1.5, r, 7, 0.1), { base: day.mist, dark: day.pine }, { shade: 2, bloom: false, miss: 1 }, 2.2);
  for (const [x, y, s] of [[392, 366, 13], [366, 420, 16], [300, 552, 18], [566, 470, 14]]) tuft(d, x, y, s, 2.4, 0.7);
  return d;
}

/** Two big trees and the bushes behind the bears. */
function trees() {
  const d = drawing('trees', { day, seed: 38 });
  const bark = (p) => d.part(p, WOOD, { shade: 16, opacity: 0.84 }, 5);
  bark([[-34, -30], [30, -30], [40, 120], [44, 290], [60, 420], [84, 476], [-40, 480]]);
  d.line([[8, 40], [14, 130], [10, 210]], 2.6, 0.6).line([[26, 230], [28, 310], [38, 380]], 2.6, 0.6);
  bark([[168, -30], [230, -30], [226, 110], [230, 250], [240, 360], [262, 424], [208, 430], [150, 424], [168, 350], [174, 230], [172, 100]]);
  d.line([[206, 60], [202, 150], [208, 220]], 2.6, 0.6).line([[190, 250], [192, 310], [184, 370]], 2.6, 0.6).line([[214, 300], [220, 350], [230, 390]], 2.6, 0.6);

  bush(d, 118, 470, 132, 116, PINE, { lobes: 8, marks: 5 });
  bush(d, 268, 494, 96, 92, MINT, { lobes: 7, marks: 4 });
  bush(d, 6, 540, 72, 84, MINT, { lobes: 6, marks: 3 });
  return d;
}

/** The crowns, hanging into the picture at the top. */
function crowns() {
  const d = drawing('crowns', { day, seed: 90 });
  const crown = (p, color) => d.part(p, color, { shade: 16, bloom: false }, 4.4);
  crown([[300, -40], [420, -40], [424, 10], [398, 34], [366, 30], [350, 54], [310, 56], [292, 34], [262, 40], [248, 0]], MINT);
  crown([[-40, -40], [290, -40], [300, 26], [272, 62], [236, 58], [214, 92], [168, 98], [140, 74], [112, 112], [62, 122], [30, 96], [-10, 124], [-40, 110]], LEAF);
  for (const [x, y, r] of [[36, 74, 12], [62, 66, 9], [170, 50, 12], [194, 44, 8], [252, 24, 11], [336, 20, 10], [112, 24, 9]]) d.line([[x - r, y - r * 0.4], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.5]], 2.4, 0.5);
  crown([[640, -40], [640, 92], [606, 84], [580, 56], [548, 58], [524, 30], [496, 26], [488, -40]], LEAF);
  for (const [x, y, r] of [[552, 22, 10], [578, 28, 8]]) d.line([[x - r, y - r * 0.4], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.5]], 2.4, 0.5);
  return d;
}

/** Soft morning light from the upper right, over the wood and behind the bears. */
function light() {
  const d = drawing('light', { day, seed: 3 });
  d.beam('M470 -10L600 -10L600 90Q430 370 240 556L110 556Q340 280 470 -10Z', '#ffe58f', 0.2);
  d.beam('M530 -10L600 -10L600 40Q440 320 290 520L225 520Q420 250 530 -10Z', '#fff6c4', 0.24);
  return d;
}

// --- something round --------------------------------------------------------------------------------------------------

/** The blunt end of the egg, lying down in the green. Only a curve shows: bushes in front of it on both sides. */
function hideaway() {
  const d = drawing('hideaway', { day, seed: 61 });
  bush(d, 590, 588, 66, 76, PINE, { lobes: 6, marks: 2 });
  const egg = place(556, 652, -16)([[-70, 8], [-67, -28], [-46, -57], [-12, -71], [24, -67], [54, -46], [70, -10], [72, 24], [48, 56], [0, 64], [-48, 48]]);
  d.wash(egg, SHELL, { opacity: 0.94, shade: 24, bloom: false }).outline(egg, 4);
  d.hatch(508, 632, 3, 14, 56, 7, 1.8, 0.5);
  bush(d, 608, 704, 62, 92, MINT, { lobes: 6, marks: 2 });
  bush(d, 500, 706, 60, 68, PINE, { lobes: 6, marks: 3 });
  frond(d, 552, 716, 104, -84, 14, day.leaf);
  frond(d, 556, 718, 74, -118, -14, day.leaf, { n: 6 });
  return d;
}

// --- the ladybird -----------------------------------------------------------------------------------------------------

/** A plant beside the path; its largest leaf bows towards Pom. */
function plant() {
  const d = drawing('plant', { day, seed: 17 });
  const [x, y] = LADYBIRD;
  const blade = (p, vein, color = LEAF) => {
    d.part(p, color, { shade: 9, bloom: false }, 4);
    d.line(vein, 2.6, 0.8);
  };
  d.line([[372, 830], [368, 770], [350, 724]], 6);
  blade(leafShape(370, 790, 92, 40, -28, -8), [[374, 788], [410, 766], [446, 744]], MINT);
  blade(leafShape(368, 796, 84, 38, 206, 8), [[362, 792], [330, 776], [300, 758]], MINT);
  // the leaf with the ladybird: from its stalk at the right to its tip at the left, seen a little from above
  blade([[352, 726], [336, 700], [304, y + 5], [268, y + 5], [238, 706], [222, 722], [223, 723], [252, 730], [290, 734], [326, 734]], [[350, 726], [310, 716], [266, 714], [232, 720]]);
  d.line([[318, 716], [310, 704]], 2, 0.6).line([[290, 714], [280, 703]], 2, 0.6).line([[312, 718], [308, 729]], 2, 0.6).line([[280, 716], [272, 725]], 2, 0.6);
  return d;
}

/** The ladybird, from the side and a little from above, on its way to the tip of the leaf. */
function ladybird() {
  const d = drawing('ladybird', { day, seed: 8 });
  const T = place(LADYBIRD[0], LADYBIRD[1], -4, 1.1);
  for (const lx of [-9, 1, 11]) d.line(T([[lx, 8], [lx - 3, 13], [lx - 5, 16]]), 2.6);
  d.blot(T([[-15, 9], [-23, 6], [-25, -2], [-20, -9], [-12, -9], [-9, 2]]));
  d.line(T([[-22, -6], [-27, -13], [-32, -14]]), 2.2).line(T([[-18, -9], [-20, -17], [-25, -20]]), 2.2);
  d.part(T([[-16, 9], [-15, -4], [-7, -14], [5, -16], [16, -9], [21, 3], [20, 10], [4, 12]]), { base: day.red, dark: '#8a1f3a' }, { shade: 4, miss: 1, opacity: 1, edge: 0.15 }, 3.2);
  d.line(T([[-9, -12], [4, -5], [20, 5]]), 2.2);
  for (const [sx, sy, r] of [[-7, 1, 3.4], [5, 5, 3], [7, -11, 2.6]]) d.blot(T(d.oval(sx, sy, r, r * 0.9, 7)));
  d.patch(T(d.oval(-2, -10, 2.6, 1.7, 6)), WHITE);
  return d;
}

// --- in front ---------------------------------------------------------------------------------------------------------

function front() {
  const d = drawing('front', { day, seed: 44 });
  frond(d, 566, 822, 130, -118, -26, day.pine, { n: 8 });
  frond(d, 590, 826, 128, -84, 22, day.pine, { n: 8 });
  frond(d, 540, 826, 100, -150, 18, day.mint);
  d.part([[-20, 772], [14, 766], [40, 782], [58, 816], [-20, 820]], LEAF, { shade: 5, bloom: false }, 3.6);
  tuft(d, 14, 780, 26, 3.4);
  // Benny is off in a hurry
  d.line([[447, 300], [433, 305], [421, 306]], 3).line([[448, 314], [437, 319], [428, 320]], 2.6);
  return d;
}

/** A twig that hangs from the crowns. */
function twig() {
  const d = drawing('twig', { day, seed: 12 });
  d.line([[92, -14], [98, 60], [90, 138]], 4);
  for (const [x, y, a, l] of [[97, 74, 30, 40], [96, 92, 150, 40], [93, 120, 42, 36], [91, 134, 104, 38]]) d.part(leafShape(x, y, l, 19, a), MINT, { shade: 5, miss: 2, bloom: false }, 3.2);
  return d;
}

// --- the bears --------------------------------------------------------------------------------------------------------

const at = (x, y, s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });

/** From far to near, each on the path. */
const BEARS = {
  benny: { at: at(486, 372, 0.62), ...benny('cheer', { day, id: 'benny' }) },
  tim: { at: at(325, 654, 1.14), ...tim('walk', { day, id: 'tim' }) },
  pom: { at: at(114, 762, 1.3), ...pom('walk', { day, id: 'pom' }) },
};
const { benny: b, tim: t, pom: p } = BEARS;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.shuffle { transform-box: fill-box; transform-origin: 50% 90%; animation: shuffle 7s ease-in-out infinite; }
.sway { transform-box: fill-box; transform-origin: 50% 0%; animation: sway 5s ease-in-out infinite alternate; }
@keyframes shuffle { 0%, 40%, 100% { transform: translate(0px, 0px); } 48%, 88% { transform: translate(-7px, 1px); } }
@keyframes sway { from { transform: rotate(-2.5deg); } to { transform: rotate(3deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${distance().svg()}
${ground().svg()}
${trees().svg()}
${crowns().svg()}
${light().svg()}</g>
<g id="midground">${hideaway().svg()}
${Object.values(BEARS).map((bear) => bear.shadow.svg(bear.at)).join('\n')}
</g>
<g id="subject">
<!-- from characters/benny-poses.svg#pose-cheer -->
${b.figure.svg(b.at)}
<!-- from characters/tim-poses.svg#pose-walk -->
${t.figure.svg(t.at)}
<!-- from characters/pom-poses.svg#pose-walk -->
${p.figure.svg(p.at)}
${plant().svg()}
${ladybird().svg({ attrs: 'class="shuffle"' })}
</g>
<g id="foreground">${front().svg()}
${twig().svg({ attrs: 'class="sway"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
