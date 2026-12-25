// Page 3 of egg-in-the-attic: the top of a gentle little hill, at the edge of the same wood. In front Tim counts his plan off on his
// fingers, with his back to the others. Behind him Benny pushes the egg over the top; Pom eats her apple and sees it.
// The meadow and the path go on past the egg and slope down gently, to the page right. The egg wobbles a little, a fern sways.
//
// Pose spec.
// Tim:   `count`, front view, so the egg is behind him; head 3/4 to the page left, eyes on his fingers. Both feet on the
//        path. His right hand, page left: `two`, elbow down, forearm up beside him, palm view, thumb on the page right,
//        folded over the palm; forefinger and middle finger up, little finger curled. His left hand, page right:
//        `indicate`, back view, thumb up; elbow down, forearm across his bib, the forefinger points at the other paw.
// Benny: `lean`, body from the side, facing right, head 3/4, eyes on the egg. His right leg, near, pushes off behind him, the
//        left stands ahead. Right hand, near, `relax`, back view, thumb up; left hand, far, higher, `relax`, back view, thumb
//        down. Both paws lie on the blunt end of the egg.
// Pom:   `eat`, front view, eyes open and to the page right, at the egg (`watching`). Left hand, page right, `grip` around the
//        front of the apple, back view, the thumb behind it; elbow down and out. Right hand `rest`, hanging, back view.
// Egg:   lies just past the top, its pointed end down the gentle slope; the blunt end has come off the ground.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { eggOutline, shell } from './egg.mjs';
import { bush, frond, tuft } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../page-03.svg', import.meta.url);
const day = DAY.morning;

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const MINT = { base: day.mint, dark: '#1f5f58' };
const PINE = { base: day.pine, dark: '#1c4a52' };
const LEAF = { base: day.leaf, dark: '#3f7a4a' };
const MIST = { base: day.mist, dark: day.pine };
const PATH = { base: day.peach, dark: '#b98a86' };
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

/** The scale of Benny, Pom and the egg, who are together on top of the hill. Tim stands closer to us. */
const SIZE = 0.96;
const at = ([x, y], s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });
const BENNY = [244, 432];
/** The egg of page 2, as large against the bears as there. */
const EGG = eggOutline(440, 303, { size: 1.07 * SIZE, turn: 126, wide: 0.9 });
/** Where the egg rests, just past the top, and how the ground slopes there, in degrees. */
const REST = [474, 416];
const FALL = 17;

const BEARS = {
  pom: { at: at([80, 426], SIZE), ...pom('eat', { face: 'watching', day, id: 'pom' }) },
  benny: { at: at(BENNY, SIZE), ...benny('lean', { face: 'pushing', day, id: 'benny' }) },
  tim: { at: at([214, 788], 1.13), ...tim('count', { facing: 'left', day, id: 'tim' }) },
};
const { tim: t, benny: b, pom: p } = BEARS;

// --- the hill ---------------------------------------------------------------------------------------------------------

/** The top of the hill against the background: level on the left, gently down to the page right. */
const CREST = [[-24, 394], [120, 386], [300, 384], [400, 386], [470, 400], [550, 427], [640, 468], [720, 512]];

function distance() {
  const d = drawing('distance', { day, seed: 21 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 720], [300, 730], [-20, 720]], MIST, { under: false, shade: 0, edge: 0, opacity: 0.72 });
  d.patch([[330, -20], [470, -30], [620, -20], [620, 250], [540, 262], [430, 250], [356, 190], [340, 90]], day.peach, { opacity: 0.85 });
  // bushes further on, pale
  const pale = { w: 2.6, opacity: 0.8, shade: 0 };
  bush(d, 528, 424, 84, 92, MIST, { ...pale, marks: 0, lobes: 7 });
  bush(d, 612, 440, 74, 74, MIST, { ...pale, marks: 2, lobes: 6 });
  return d;
}

/** The edge of the wood: far trunks, two big trees and bushes, on the left. */
function trees() {
  const d = drawing('trees', { day, seed: 38 });
  const far = { under: false, shade: 0, edge: 0.14, opacity: 0.5, bloom: false };
  for (const [x, w, lean] of [[206, 24, 5], [272, 18, -4]]) {
    d.wash([[x - w / 2 + lean, -20], [x + w / 2 + lean, -20], [x + w / 2, 200], [x + w * 0.8, 400], [x - w * 0.8, 400], [x - w / 2, 200]], MINT, far);
    d.line([[x - w / 2 + lean, -10], [x - w / 2, 200], [x - w * 0.75, 394]], 2.4, 0.4).line([[x + w / 2 + lean, -10], [x + w / 2, 200], [x + w * 0.75, 394]], 2.8, 0.45);
  }
  const bark = (q) => d.part(q, WOOD, { shade: 14, opacity: 0.84 }, 4.6);
  bark([[122, -30], [164, -30], [161, 90], [165, 220], [176, 330], [196, 404], [150, 412], [104, 404], [120, 330], [127, 220], [125, 90]]);
  d.line([[146, 50], [142, 130], [147, 200]], 2.6, 0.6);
  bark([[-40, -30], [16, -30], [20, 100], [24, 250], [36, 360], [54, 420], [-44, 424]]);
  d.line([[0, 100], [6, 170], [2, 240]], 2.6, 0.6);
  bush(d, 66, 398, 142, 136, PINE, { lobes: 9, marks: 0 });
  bush(d, 236, 388, 96, 62, MINT, { lobes: 7, marks: 3, w: 3.4 });
  return d;
}

/** The meadow, with the path that comes from the front, passes under the egg and goes on to the page right. */
function meadow() {
  const d = drawing('meadow', { day, seed: 5 });
  d.wash([...CREST, [720, 840], [-24, 840]], LEAF, { shade: 0, edge: 0.1, opacity: 0.86 });
  d.line(CREST.slice(2), 3, 0.6);
  const [far, near] = [
    [[-24, 560], [80, 536], [200, 500], [300, 448], [380, 418], [464, 416], [550, 444], [640, 490], [720, 540]],
    [[290, 840], [308, 734], [350, 660], [418, 612], [490, 594], [564, 604], [640, 640], [720, 686]],
  ];
  d.wash([...far, ...[...near].reverse(), [-24, 840]], PATH, { shade: 0, edge: 0.08, bloom: false, opacity: 0.95 });
  d.line(far.slice(0, 5), 3.4, 0.8).line(far.slice(5), 3.4, 0.8).line(near, 3.8);
  // the lie of the path
  d.line([[420, 474], [490, 478], [566, 508]], 2.4, 0.4).line([[336, 590], [388, 548], [446, 530]], 2.4, 0.4);
  for (const [x, y, r] of [[392, 516, 8], [408, 524, 5], [62, 700, 7]]) d.part(d.oval(x, y, r * 1.3, r, 8, 0.1), MINT, { shade: 3, bloom: false, miss: 0.6 }, 2.6);
  for (const [x, y, s] of [[548, 664, 16], [470, 690, 15], [574, 762, 18], [28, 498, 15]]) tuft(d, x, y, s, 2.6, 0.75);
  return d;
}

function crowns() {
  const d = drawing('crowns', { day, seed: 90 });
  const crown = (q, color) => d.part(q, color, { shade: 16, bloom: false }, 4.4);
  crown([[180, -40], [420, -40], [424, 14], [396, 46], [364, 44], [340, 74], [300, 70], [270, 92], [230, 78], [190, 60]], MINT);
  crown([[-40, -40], [262, -40], [270, 22], [244, 56], [212, 54], [190, 92], [146, 100], [114, 76], [84, 112], [38, 122], [6, 98], [-40, 116]], LEAF);
  for (const [x, y, r] of [[30, 72, 12], [56, 58, 9], [150, 52, 12], [174, 42, 8], [226, 18, 10], [300, 38, 10], [344, 24, 9]]) d.line([[x - r, y - r * 0.4], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.5]], 2.4, 0.5);
  return d;
}

function light() {
  const d = drawing('light', { day, seed: 3 });
  d.beam('M480 -10L610 -10L610 80Q520 260 430 420L290 420Q420 220 480 -10Z', '#ffe58f', 0.2);
  d.beam('M540 -10L610 -10L610 40Q510 240 420 410L350 410Q480 200 540 -10Z', '#fff6c4', 0.24);
  return d;
}

// --- the egg ----------------------------------------------------------------------------------------------------------

/** What the egg throws on the ground, along the slope: dark where it rests, pale under the end that has come up. */
function under() {
  const d = drawing('under', { day, seed: 71 });
  const flat = (x, rx, ry, turn) => place(...REST, turn)(d.oval(x, 1, rx, ry, 12, 0.05));
  d.patch(flat(-26, 78, 12, FALL * 0.4), SHADE, { opacity: 0.2 });
  d.patch(flat(0, 36, 7, FALL * 0.7), SHADE, { opacity: 0.3 });
  return d;
}

/** The egg, with what Benny's paws throw on the shell. */
function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG);
  d.patch(d.oval(341, 330, 17, 13, 8, 0.05), SHADE, { opacity: 0.2 }).patch(d.oval(358, 298, 14, 10, 8, 0.05), SHADE, { opacity: 0.2 });
  d.patch(d.oval(500, 268, 7, 15, 7, 0.1).map(([x, y]) => [x + (y - 268) * 0.9, y]), WHITE, { opacity: 0.8 });
  return d;
}

/** The end that comes up. */
function wobble() {
  const d = drawing('wobble', { day, seed: 72 });
  d.line([[330, 196], [344, 181], [362, 171]], 3.4).line([[322, 182], [337, 166], [356, 156]], 3);
  return d;
}

// --- in front ---------------------------------------------------------------------------------------------------------

/** The fern beside the path, that sways. */
function sway() {
  const d = drawing('sway', { day, seed: 47 });
  frond(d, 398, 826, 128, -108, -20, day.pine, { n: 8 });
  frond(d, 408, 828, 116, -66, 20, day.leaf, { n: 8 });
  frond(d, 392, 828, 84, -152, 14, day.mint);
  return d;
}

function front() {
  const d = drawing('front', { day, seed: 45 });
  frond(d, 20, 826, 104, -100, -14, day.pine);
  frond(d, 26, 828, 92, -58, 14, day.leaf);
  d.part([[-20, 784], [16, 776], [48, 788], [70, 820], [-20, 824]], LEAF, { shade: 5, bloom: false }, 3.6);
  d.part([[340, 824], [364, 798], [410, 790], [452, 800], [476, 824]], LEAF, { shade: 5, bloom: false }, 3.6);
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.sway { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 5s ease-in-out infinite alternate; }
@keyframes sway { from { transform: rotate(-2deg); } to { transform: rotate(2.5deg); } }
.wobble { transform-origin: ${REST.map((v) => `${v.toFixed(0)}px`).join(' ')}; animation: wobble 1.6s ease-in-out infinite alternate; }
@keyframes wobble { from { transform: rotate(-0.5deg); } to { transform: rotate(0.8deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${distance().svg()}
${trees().svg()}
${meadow().svg()}
${crowns().svg()}
${light().svg()}</g>
<g id="midground">${under().svg()}
${[p, b, t].map((bear) => bear.shadow.svg(bear.at)).join('\n')}
</g>
<g id="subject">
<!-- from characters/pom-watching.svg#pose-eat -->
${p.figure.svg(p.at)}
${egg().svg({ attrs: 'class="wobble"' })}
${wobble().svg()}
<!-- from characters/benny-pushing.svg#pose-lean -->
${b.figure.svg(b.at)}
<!-- from characters/tim-count.svg#pose-count -->
${t.figure.svg(t.at)}
</g>
<g id="foreground">${sway().svg({ attrs: 'class="sway"' })}
${front().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
