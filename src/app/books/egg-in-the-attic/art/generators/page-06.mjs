// Page 6 of egg-in-the-attic: the attic in the afternoon, the wall with the attic door. The egg is tucked in under the
// striped blanket in a nest of cushions. Pom listens to it, Tim calls down the stairs that it is only Benny, and Benny
// is indignant. Dust drifts in the light, small ticks beside the egg come and go.
//
// Pose spec.
// Pom:   `listen`, body 3/4 to the right, leaning to the egg, head from the front, tilted: her left ear (page right) lies
//        against the shell. Left hand, far, `open`, flat on the egg, back view, fingers up and to the page right, thumb on
//        the page right, below; elbow down. Right hand, near, `rest`, hanging, back view, no thumb shown. Weight on both
//        feet, on the floor. Gaze: at the egg.
// Tim:   `call`, facing left, 3/4, at the open door. Near arm = his right on the sheet; facing left it is mirrored and is his
//        left one, on the page right: the paw upright beside his mouth, back view, fingers up, little finger next to the mouth,
//        thumb on the page right, towards his ear; elbow down. The other paw `rest`, hanging, back view, no thumb shown. Feet to the left. Gaze: through the door.
// Benny: `sit`, front, on the floor, legs wide, soles to us, face `indignant`, facing left: his eyes go to the page left,
//        to Tim. Both paws `rest` on the floor beside him, backs to us, no thumb shown.
import { writeFileSync } from 'node:fs';
import { attic, bags, chest, lamp } from '../../../../series/three-bears/art/generators/attic.mjs';
import { benny } from '../../../../series/three-bears/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/three-bears/art/generators/ink.mjs';
import { DAY, WHITE } from '../../../../series/three-bears/art/generators/palette.mjs';
import { pom } from '../../../../series/three-bears/art/generators/pom.mjs';
import { capeCorner } from '../../../../series/three-bears/art/generators/superbear.mjs';
import { tim } from '../../../../series/three-bears/art/generators/tim.mjs';
import { eggOutline, shell } from './egg.mjs';

const OUT = process.argv[2] ?? new URL('../page-06.svg', import.meta.url);
const day = DAY.afternoon;
const SHADE = '#4a2a1c';

// --- where they are ---------------------------------------------------------------------------------------------------

/** The room comes a little closer than in the style sample: its scale, and how far it moves. */
const ROOM = [1.15, -45, -130];
/** Points of the room on the page. */
const room = (pts) => pts.map(([x, y]) => [x * ROOM[0] + ROOM[1], y * ROOM[0] + ROOM[2]]);

const SIZE = 1.08;
/** Tim stands at the back, by the door. */
const BACK = 0.84;
const POM = [96, 784];
/** The egg, where Pom's `listen` wants it: its left side runs along her `press`. */
const EGG = eggOutline(POM[0] + 165 * SIZE, POM[1] - 178 * SIZE, { size: 1.07 * SIZE });
/** The middle of the chest, on the floor, and its scale. */
const CHEST = [500, 507, 0.72];

const at = ([x, y], s) => ({ x, y, s, attrs: `transform="translate(${x} ${y}) scale(${s})"` });
const BEARS = {
  tim: { at: at([262, 524], BACK), ...tim('call', { facing: 'left', day, id: 'tim' }) },
  pom: { at: at(POM, SIZE), ...pom('listen', { day, id: 'pom' }) },
  benny: { at: at([447, 780], SIZE), ...benny('sit', { face: 'indignant', facing: 'left', day, id: 'benny' }) },
};
const { tim: t, pom: p, benny: b } = BEARS;

/** What a drawing placed at `from` hides of a drawing placed at `to`, for `hiddenBy`. */
const PAGE = { x: 0, y: 0, s: 1 };
const over = (drawn, from, to = PAGE) => ({
  covers: () =>
    drawn.covers().map(({ poly, box }) => {
      const move = ([x, y]) => [(x * from.s + from.x - to.x) / to.s, (y * from.s + from.y - to.y) / to.s];
      return { poly: poly.map(move), box: [...move(box.slice(0, 2)), ...move(box.slice(2))] };
    }),
});

// --- the back of the attic --------------------------------------------------------------------------------------------

/** Old things along the wall, and the box of the chest. */
function oldThings() {
  const d = drawing('old-things', { day, seed: 612 });
  const [x, y, s] = CHEST;
  lamp(d, (pts) => place(556, 0)(pts.map(([px, py]) => [(px - 46) * 1.1, py * 1.02 - 72])));
  bags(d, (pts) => room(pts.map(([px, py]) => [px - 62, py])));
  d.patch(d.oval(x - 4, y + 2, 98, 9, 10, 0.05), SHADE, { opacity: 0.3 });
  return chest(d, x, y, { scale: s, only: 'box' });
}

function redCloth() {
  return capeCorner(drawing('red-cloth', { day, seed: 9 }), 0, 0, { turn: 5 });
}
/** Far under the lid, so that only the tip hangs out. */
const CLOTH = { x: CHEST[0] + 31, y: 384, s: 0.7 };

/** The lid of the chest, and the shade of the roof over that corner. */
function lid() {
  const d = drawing('lid', { day, seed: 613 });
  const [x, y, s] = CHEST;
  chest(d, x, y, { scale: s, only: 'lid' });
  d.patch([[508, 340], [620, 330], [620, 520], [560, 514], [506, 510], [496, 440]], day.deep, { opacity: 0.32 });
  return d;
}

/** The light from the skylight, down to the egg. */
function light() {
  const d = drawing('light', { day, seed: 31 });
  d.beam('M507 52L576 164Q486 380 440 700Q310 752 150 700Q330 330 507 52Z', '#ffe58f', 0.34);
  d.beam('M528 91L564 151Q450 400 372 706Q300 720 226 700Q380 380 528 91Z', '#fff6c4', 0.3);
  d.line([[492, 90], [410, 230], [352, 340]], 2, 0.3, '#b8862a').line([[560, 206], [512, 320], [482, 430]], 2, 0.3, '#b8862a');
  return d;
}

function dust() {
  const d = drawing('dust', { day, seed: 77 });
  for (const [x, y, r] of [[520, 150, 2.6], [470, 206, 2], [506, 236, 2.2], [440, 262, 2.8], [476, 300, 1.8], [398, 318, 2.4], [428, 372, 2], [374, 372, 1.8], [350, 420, 2.4]]) d.patch(d.oval(x, y, r, r, 6, 0.12), '#fff6c4', { opacity: 0.95 });
  return d;
}

// --- the nest ---------------------------------------------------------------------------------------------------------

const BLANKET = { base: '#2c747a', dark: '#0f3540' };
const pillow = (d, pts, base, dark) => d.part(pts, { base, dark }, { shade: 14 }, 4);

/** The cushions behind and beside the egg. */
function nest() {
  const d = drawing('nest', { day, seed: 23 });
  pillow(d, [[14, 640], [70, 622], [150, 632], [232, 618], [256, 670], [240, 726], [150, 742], [66, 732], [16, 742], [4, 690]], '#7fb6ab', day.deep);
  pillow(d, [[318, 588], [376, 572], [470, 590], [578, 570], [592, 630], [582, 712], [480, 716], [370, 724], [322, 660]], day.ochre, '#8a5a1c');
  d.line([[30, 640], [48, 654], [54, 674]], 2.6, 0.7).line([[566, 582], [548, 600], [544, 624]], 2.6, 0.7);
  // at the foot of the egg, under the blanket
  pillow(d, [[196, 722], [270, 736], [350, 716], [404, 730], [398, 796], [310, 788], [216, 802], [190, 764]], '#f1d9a0', '#9a6a24');
  return d;
}

function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  shell(d, EGG);
  // what Pom's head and paw throw on the shell
  d.patch([[158, 628], [166, 590], [176, 556], [188, 556], [194, 594], [196, 616], [180, 622], [172, 640]], SHADE, { opacity: 0.16 });
  d.patch(d.oval(332, 498, 9, 18, 7, 0.1).map(([x, y]) => [x + (y - 498) * 0.45, y]), WHITE, { opacity: 0.8 });
  d.patch(d.oval(349, 530, 4, 5, 6), WHITE, { opacity: 0.8 });
  return d;
}

/** The blanket, tucked in around the egg, and the cushion at its foot. */
function blanket() {
  const d = drawing('blanket', { day, seed: 1247 });
  const top = [[140, 668], [172, 676], [214, 690], [262, 692], [312, 676], [356, 646], [394, 612]];
  d.part([...top, [418, 640], [430, 690], [436, 744], [382, 752], [330, 742], [276, 764], [222, 752], [170, 772], [112, 762], [122, 710]], BLANKET, { shade: 18 });
  for (const s of [28, 48]) d.line([[134, 672 + s], [200, 692 + s], [262, 694 + s], [330, 672 + s], [380, 640 + s], [416, 612 + s * 1.4]], 6, 0.9, day.ochre);
  // the edge, turned over
  d.part([...top, [404, 632], [364, 668], [316, 699], [262, 715], [212, 712], [168, 698], [136, 688]], { base: '#7fb6ab', dark: day.deep }, { shade: 5 }, 4);
  return d;
}

/** Tik, tik, tik: strokes beside the top of the egg. */
function ticks() {
  const d = drawing('ticks', { day, seed: 318 });
  d.line([[340, 451], [350, 438], [361, 430]], 3.8).line([[361, 478], [375, 468], [389, 463]], 4.2).line([[377, 508], [392, 502], [405, 501]], 3.8);
  return d;
}

/** Under the room, which ends just above the lower edge of the page. */
const paper = drawing('paper', { day }).patch([[0, 700], [600, 700], [600, 800], [0, 800]], day.paper, { sharp: true });
const floor = drawing('floor', { day, seed: 88 });
floor.patch(floor.oval(280, 776, 178, 22, 12, 0.05), SHADE, { opacity: 0.3 });

const [things, cloth, top, beam, cushions, theEgg, cover] = [oldThings(), redCloth(), lid(), light(), nest(), egg(), blanket()];
const pomOver = over(p.figure, p.at);
const bennyOver = over(b.figure, b.at);
const timOver = over(t.figure, t.at);
const front = [cushions, theEgg, cover, pomOver, bennyOver];
const inRoom = { s: ROOM[0], x: ROOM[1], y: ROOM[2] };

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.drift { animation: drift 9s ease-in-out infinite alternate; }
.tick { animation: tick 3.6s linear infinite; }
@keyframes drift { from { transform: translate(0px, 0px); } to { transform: translate(-14px, 20px); } }
@keyframes tick { 0%, 40%, 100% { opacity: 1; } 48%, 52% { opacity: 0; } 60%, 64% { opacity: 1; } 70%, 74% { opacity: 0; } 82% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${paper.svg()}
${attic({ day, door: true, things: false, beam: false }).svg({
  attrs: `transform="translate(${ROOM[1]} ${ROOM[2]}) scale(${ROOM[0]})"`,
  hiddenBy: [things, top, timOver, ...front].map((d) => over(d, PAGE, inRoom)),
})}
${things.svg({ hiddenBy: [over(cloth, CLOTH), top, timOver, ...front] })}
${cloth.svg({ attrs: `transform="translate(${CLOTH.x} ${CLOTH.y}) scale(${CLOTH.s})"`, hiddenBy: [over(top, PAGE, CLOTH)] })}
${top.svg()}
${beam.svg()}
${dust().svg({ attrs: 'class="drift"' })}</g>
<g id="midground">${floor.svg()}
${Object.values(BEARS).map((bear) => bear.shadow.svg(bear.at)).join('\n')}
${cushions.svg({ hiddenBy: front.slice(1) })}</g>
<g id="subject">
<!-- from characters/tim-poses.svg#pose-call -->
${t.figure.svg({ ...t.at, hiddenBy: front.map((d) => over(d, PAGE, t.at)) })}
${theEgg.svg({ hiddenBy: [cover, pomOver, bennyOver] })}
${cover.svg({ hiddenBy: [pomOver, bennyOver] })}
<!-- from characters/pom-listen.svg#pose-listen -->
${p.figure.svg(p.at)}
<!-- from characters/benny.svg#pose-sit + characters/benny-poses.svg#expression-indignant -->
${b.figure.svg(b.at)}
</g>
<g id="foreground">${ticks().svg({ attrs: 'class="tick"' })}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
