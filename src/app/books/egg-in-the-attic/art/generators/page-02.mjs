// Page 2 of egg-in-the-attic: a few steps further into the same wood lies an egg among the ferns, nearly as large as
// Pom. Benny stands on it as if it were a rock, Pom listens to it, Tim looks on in surprise. A fern sways in front.
//
// Pose spec.
// Benny: `rock` (`hips` with his feet closer together), front view, on top of the egg, both feet on the shell. Both paws `rest`, closed on his hips, backs to us,
//        elbows out, no thumb shown. Gaze: at us, proud.
// Pom:   `listen`, body 3/4 to the right, leaning to the egg, head from the front, tilted: her left ear (page right) and
//        that side of her head lie against the shell. Left hand, far, `open`, flat on the shell, back view, fingers up
//        and to the page right, thumb on the page right, below; elbow down. Right hand, near, `rest`, hanging, back
//        view, no thumb shown. Gaze: at the egg. Weight on both feet.
// Tim:   `quarter`, facing left, a few steps back, partly behind the egg. Both hands `rest`, hanging, backs to us, no
//        thumb shown. Feet to the left, on the grass. Gaze: down and to the left, at the egg.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE, mix } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { eggOutline, shell } from './egg.mjs';
import { bush, frond, tuft } from './wood.mjs';

const OUT = process.argv[2] ?? new URL('../page-02.svg', import.meta.url);
const day = DAY.morning;

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const MINT = { base: day.mint, dark: '#1f5f58' };
const PINE = { base: day.pine, dark: '#1c4a52' };
const LEAF = { base: day.leaf, dark: '#3f7a4a' };
const MIST = { base: day.mist, dark: day.pine };
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

/** The scale of the page. Tim stands further back. */
const SIZE = 1.26;
const POM = [90, 782];
/** The egg, in the place where Pom's `listen` wants it: its edge runs along her `press`. */
const EGG = eggOutline(POM[0] + 178.4 * SIZE, POM[1] - 136.8 * SIZE, { size: 1.07 * SIZE, turn: 112, wide: 0.88 });
/** Where Benny stands: the middle between his feet. Both feet are a little on our side of the highest line of the egg. */
const ROCK = [277, 478];
const BOTTOM = Math.max(...EGG.map(([, y]) => y));
const at = ([x, y], s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });

const BEARS = {
  tim: { at: at([507, 706], 1.14), ...tim('quarter', { face: 'surprised', facing: 'left', day, id: 'tim' }) },
  benny: { at: at(ROCK, SIZE), ...benny('rock', { day, id: 'benny' }) },
  pom: { at: at(POM, SIZE), ...pom('listen', { day, id: 'pom' }) },
};
const { tim: t, benny: b, pom: p } = BEARS;

// --- the wood ---------------------------------------------------------------------------------------------------------

function distance() {
  const d = drawing('distance', { day, seed: 21 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 520], [300, 530], [-20, 520]], MIST, { under: false, shade: 0, edge: 0, opacity: 0.72 });
  // the light comes in between the trees
  d.patch([[356, -20], [480, -30], [620, -20], [620, 440], [520, 452], [410, 440], [380, 300], [392, 130]], day.peach, { opacity: 0.85 });
  const far = { under: false, shade: 0, edge: 0.14, opacity: 0.5, bloom: false };
  for (const [x, w, lean] of [[214, 24, 5], [296, 17, -4], [404, 20, 4], [498, 25, -5], [576, 18, 4]]) {
    d.wash([[x - w / 2 + lean, -20], [x + w / 2 + lean, -20], [x + w / 2, 220], [x + w * 0.8, 440], [x - w * 0.8, 440], [x - w / 2, 220]], MINT, far);
    d.line([[x - w / 2 + lean, -10], [x - w / 2, 220], [x - w * 0.75, 434]], 2.4, 0.4).line([[x + w / 2 + lean, -10], [x + w / 2, 220], [x + w * 0.75, 434]], 2.8, 0.45);
  }
  return d;
}

function ground() {
  const d = drawing('ground', { day, seed: 5 });
  d.wash([[-24, 470], [120, 444], [300, 436], [440, 440], [600, 436], [660, 440], [660, 640], [624, 820], [300, 830], [-24, 820]], LEAF, { shade: 0, edge: 0.1, opacity: 0.8 });
  d.line([[150, 442], [300, 437], [430, 441], [610, 437]], 3, 0.6);
  // the shade under the trees and under the egg
  d.wash([[-24, 640], [150, 600], [330, 610], [620, 600], [624, 700], [420, 730], [200, 720], [-24, 740]], MINT, { under: false, shade: 0, edge: 0.05, opacity: 0.45, bloom: false });
  for (const [x, y, s] of [[590, 764, 18], [22, 716, 16], [566, 752, 13]]) tuft(d, x, y, s, 2.4, 0.7);
  return d;
}

/** Two big trees on the left and the bushes behind the bears. */
function trees() {
  const d = drawing('trees', { day, seed: 38 });
  const bark = (q) => d.part(q, WOOD, { shade: 16, opacity: 0.84 }, 5);
  bark([[96, -30], [146, -30], [144, 110], [148, 250], [156, 380], [176, 470], [128, 478], [78, 470], [94, 380], [100, 240], [98, 100]]);
  d.line([[124, 60], [120, 160], [126, 240]], 2.6, 0.6).line([[112, 280], [114, 340], [106, 400]], 2.6, 0.6);
  bark([[-40, -30], [26, -30], [30, 120], [34, 290], [46, 420], [68, 520], [-44, 530]]);
  d.line([[6, 90], [12, 170], [8, 250]], 2.6, 0.6).line([[20, 270], [22, 350], [32, 420]], 2.6, 0.6);

  bush(d, 612, 596, 112, 150, MINT, { lobes: 8, marks: 4 });
  bush(d, 44, 596, 118, 128, PINE, { lobes: 8, marks: 4 });
  return d;
}

/** The crowns, hanging into the picture at the top. */
function crowns() {
  const d = drawing('crowns', { day, seed: 90 });
  const crown = (q, color) => d.part(q, color, { shade: 16, bloom: false }, 4.4);
  const leaves = (list) => {
    for (const [x, y, r] of list) d.line([[x - r, y - r * 0.4], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y - r * 0.5]], 2.4, 0.5);
  };
  crown([[640, -40], [640, 126], [604, 116], [580, 86], [548, 88], [524, 54], [488, 52], [470, 22], [446, 14], [440, -40]], MINT);
  crown([[-40, -40], [252, -40], [262, 16], [234, 46], [204, 42], [184, 78], [142, 86], [112, 64], [84, 104], [38, 116], [6, 92], [-40, 110]], LEAF);
  leaves([[30, 70, 12], [54, 58, 9], [150, 44, 12], [172, 36, 8], [222, 14, 10], [96, 22, 9], [536, 34, 10], [566, 46, 8], [600, 74, 10]]);
  return d;
}

function light() {
  const d = drawing('light', { day, seed: 3 });
  d.beam('M470 -10L600 -10L600 90Q470 330 330 560L170 560Q370 280 470 -10Z', '#ffe58f', 0.2);
  d.beam('M530 -10L600 -10L600 40Q470 290 380 540L300 540Q440 250 530 -10Z', '#fff6c4', 0.24);
  return d;
}

// --- the egg and the ferns --------------------------------------------------------------------------------------------

/** Ferns further back, pale. */
function farFerns() {
  const d = drawing('far-ferns', { day: { ...day, ink: mix(day.ink, day.mint, 0.5) }, seed: 66 });
  const pale = mix(day.mint, day.leaf, 0.4);
  frond(d, 384, 530, 96, -106, -10, pale);
  frond(d, 386, 534, 84, -84, 8, pale);
  frond(d, 206, 520, 96, -104, -10, pale);
  return d;
}

/** Everything the egg and the bears throw on the grass. */
function under() {
  const d = drawing('under', { day, seed: 71 });
  d.patch(d.oval(306, BOTTOM - 4, 118, 18, 10, 0.05), SHADE, { opacity: 0.3 });
  return d;
}

/** The egg, with what the bears on and against it throw on the shell. */
function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG);
  // Benny's feet, Pom's head and Pom's paw
  for (const x of [-34, 30]) d.patch(d.oval(ROCK[0] + x * SIZE, ROCK[1] + 2, 30, 6, 10, 0.05), SHADE, { opacity: 0.3 });
  d.patch([[176, 662], [190, 640], [204, 606], [214, 606], [224, 640], [226, 652], [204, 650], [188, 668]], SHADE, { opacity: 0.16 });
  d.hatch(214, 672, 4, 20, 52, 9, 2, 0.6).hatch(262, 712, 3, 17, 48, 9, 2, 0.6);
  d.patch(d.oval(372, 520, 7, 17, 7, 0.1).map(([x, y]) => [x + (y - 520) * 0.8, y]), WHITE, { opacity: 0.8 });
  return d;
}

/** Ferns in front of the egg, at its foot. */
function ferns() {
  const d = drawing('ferns', { day, seed: 44 });
  frond(d, 316, 812, 116, -112, -16, day.leaf);
  frond(d, 330, 816, 128, -74, 20, day.pine, { n: 8 });
  frond(d, 300, 818, 84, -152, 14, day.mint);
  frond(d, 205, 806, 104, -104, -12, day.pine);
  frond(d, 213, 808, 88, -62, 14, day.leaf);
  return d;
}

/** The fern in the corner, that sways. */
function sway() {
  const d = drawing('sway', { day, seed: 47 });
  frond(d, 508, 822, 150, -112, -26, day.pine, { n: 8 });
  frond(d, 520, 826, 130, -66, 22, day.leaf, { n: 8 });
  frond(d, 500, 826, 100, -156, 16, day.mint);
  return d;
}

function front() {
  const d = drawing('front', { day, seed: 45 });
  d.part([[-20, 780], [10, 774], [30, 788], [44, 816], [-20, 820]], LEAF, { shade: 5, bloom: false }, 3.6);
  d.part([[412, 818], [440, 784], [500, 772], [560, 778], [620, 764], [620, 820]], LEAF, { shade: 5, bloom: false }, 3.6);
  tuft(d, 14, 786, 22, 3.4);
  return d;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.sway { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 5s ease-in-out infinite alternate; }
@keyframes sway { from { transform: rotate(-2deg); } to { transform: rotate(2.5deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${distance().svg()}
${ground().svg()}
${trees().svg()}
${crowns().svg()}
${light().svg()}</g>
<g id="midground">${farFerns().svg()}
${under().svg()}
${[t, p].map((bear) => bear.shadow.svg(bear.at)).join('\n')}
</g>
<g id="subject">
<!-- from characters/tim.svg#pose-quarter + characters/tim-surprised.svg#pose-quarter -->
${t.figure.svg(t.at)}
${egg().svg()}
<!-- from characters/benny-rock.svg#pose-rock -->
${b.figure.svg(b.at)}
<!-- from characters/pom-listen.svg#pose-listen -->
${p.figure.svg(p.at)}
</g>
<g id="foreground">${ferns().svg()}
${sway().svg({ attrs: 'class="sway"' })}
${front().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
