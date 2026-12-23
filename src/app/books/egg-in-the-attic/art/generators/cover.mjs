// The cover of egg-in-the-attic, "Wie zit daar?": the egg on its blanket, two eyes in the crack, the three young bears
// close around it. The top quarter stays calm for the title. The eyes blink now and then, dust drifts in the light.
import { writeFileSync } from 'node:fs';
import { benny } from '../../../../series/bear-brothers/art/generators/benny.mjs';
import { drawing, place } from '../../../../series/bear-brothers/art/generators/ink.mjs';
import { DAY, WHITE } from '../../../../series/bear-brothers/art/generators/palette.mjs';
import { pom } from '../../../../series/bear-brothers/art/generators/pom.mjs';
import { tim } from '../../../../series/bear-brothers/art/generators/tim.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);
const day = DAY.afternoon;

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const FLOOR = { base: '#e7bd72', dark: '#7a4a22' };
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
const HOLLOW = { base: '#2e1e30', dark: '#100a16' };

// --- the attic (after the style sample) --------------------------------------- ------------------------------

function attic() {
  const d = drawing('attic', { day, seed: 11 });
  d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
  d.wash([[-20, -20], [300, -30], [620, -20], [620, 610], [300, 620], [-20, 610]], { base: day.cream }, { under: false, shade: 0, edge: 0, opacity: 0.85 });
  const stain = { under: false, shade: 0, edge: 0.04 };
  d.wash([[108, 88], [196, 66], [262, 100], [240, 176], [156, 196], [104, 158]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.12 });
  d.wash([[338, 150], [430, 170], [452, 232], [384, 254], [316, 226]], { base: '#f3d69c', dark: '#c99a4a' }, { ...stain, opacity: 0.12 });

  const planks = [-10, 74, 160, 250, 344, 432, 520, 612];
  for (let i = 0; i < planks.length - 1; i++) {
    const [a, b] = [planks[i], planks[i + 1]];
    const top = 312 + d.jit(5);
    d.wash([[a + 3, top], [(a + b) / 2, top - 3], [b - 3, top + 2], [b - 1, 460], [b - 4, 604], [(a + b) / 2, 608], [a + 2, 602], [a + 4, 450]], { base: day.mist, dark: day.deep }, { under: false, miss: 4, shade: 0, edge: 0.3, opacity: 0.74 + (i % 2) * 0.2 });
    d.line([[b + d.jit(3), 314], [b + d.jit(4), 450], [b + d.jit(3), 598]], 2.4, 0.45);
  }
  // cross beam
  d.wash([[20, 296], [200, 288], [420, 290], [584, 282], [590, 308], [420, 318], [200, 316], [14, 322]], WOOD, { under: false, shade: 6, edge: 0.45 });
  d.line([[16, 296], [250, 288], [420, 292], [588, 282]], 4).line([[14, 322], [230, 315], [430, 319], [592, 308]], 5);
  d.line([[96, 306], [180, 303]], 2, 0.6).line([[380, 307], [436, 304], [480, 307]], 2, 0.6);

  d.seed(1869800478);
  d.wash([[-20, 596], [200, 592], [400, 600], [620, 590], [620, 820], [-20, 820]], FLOOR, { under: false, miss: 4, shade: 0, edge: 0.3, bloom: false });
  d.line([[-10, 597], [190, 593], [390, 601], [610, 592]], 3.4, 0.8);
  for (const [a, b] of [[40, -90], [160, 90], [262, 250], [356, 390], [462, 540], [560, 690]]) d.line([[a, 600], [(a + b) / 2 + d.jit(4), 706], [b, 808]], 2.2, 0.45);

  // old things at the back
  d.seed(1187255738);
  const old = (p, base, dark) => d.part(p, { base, dark }, { opacity: 0.78, miss: 4 }, 3.2);
  d.line([[42, 390], [44, 500], [40, 598]], 4.4, 0.85);
  old([[22, 344], [44, 338], [64, 346], [78, 396], [44, 404], [8, 396]], day.ochre, '#8a5a1c');
  old([[500, 530], [548, 524], [598, 530], [598, 596], [550, 602], [500, 596]], '#c99a5e', '#6a3f20');
  old([[510, 474], [552, 470], [590, 478], [588, 528], [548, 532], [508, 526]], day.teal, '#123f4a');
  d.line([[522, 532], [521, 598]], 2.6).line([[580, 532], [581, 597]], 2.6).line([[510, 498], [550, 501], [588, 498]], 2.2, 0.7);

  // sloping roof on both sides
  d.seed(431639502);
  const roof = (p) => d.wash(p, WOOD, { under: false, miss: 4, shade: 0, edge: 0.5, opacity: 0.82, bloom: false });
  roof([[-30, -30], [100, -30], [182, -12], [104, 130], [42, 240], [-8, 326], [-30, 310]]);
  roof([[630, -30], [486, -30], [392, -10], [462, 112], [532, 236], [582, 326], [618, 380], [630, 300]]);
  d.line([[184, -6], [112, 120], [52, 226], [-6, 326]], 6).line([[208, -6], [134, 124], [68, 240], [-6, 366]], 2.6, 0.55);
  d.line([[390, -6], [460, 110], [530, 234], [606, 370]], 6).line([[366, -6], [440, 122], [506, 248], [566, 352]], 2.6, 0.55);
  for (const [a, b] of [[[-6, 108], [70, -6]], [[-6, 214], [132, -6]], [[470, -6], [606, 206]], [[540, -6], [606, 96]]]) d.line([a, [(a[0] + b[0]) / 2 + d.jit(3), (a[1] + b[1]) / 2 + d.jit(3)], b], 2.4, 0.5);
  d.hatch(8, 250, 5, 26, -58, 9, 1.8, 0.55);

  // skylight, in the plane of the roof: its long sides run along the slope, the page cuts off a corner
  d.seed(114772732);
  const S = (p) => place(524, 190, 1.6, 0.85)(p.map(([x, y]) => [x - 464, y - 156]));
  d.part(S([[464, 156], [466, 144], [493, 127], [517, 110], [530, 114], [561, 170], [595, 225], [593, 238], [568, 254], [545, 271], [533, 268], [500, 214]]), { base: '#8d5830', dark: '#3a1c0e' }, { miss: 2 }, 4);
  const pane = S([[478, 154], [520, 126], [582, 229], [540, 258]]);
  d.patch(pane, '#cfe9df', { sharp: true });
  d.wash(S([[500, 160], [530, 142], [570, 214], [546, 236]]), { base: '#8cc0c4', dark: day.teal }, { under: false, shade: 0, edge: 0.2, opacity: 0.75 });
  d.patch(S([[506, 178], [518, 168], [528, 180], [542, 186], [540, 200], [524, 196], [512, 192]]), WHITE, { opacity: 0.9 });
  pane.forEach((p, i) => d.line([p, pane[(i + 1) % 4]], 4.6));
  d.line(S([[499, 140], [530, 192], [561, 244]]), 3.6);

  // beam of light onto the egg
  d.beam('M538 192L587 276Q520 560 468 700Q350 760 214 700Q340 430 538 192Z', '#ffe58f', 0.34);
  d.beam('M552 221L578 265Q480 520 406 696Q340 716 280 696Q400 460 552 221Z', '#fff6c4', 0.3);
  d.line([[528, 214], [430, 340], [370, 420]], 2, 0.3, '#b8862a').line([[578, 296], [528, 450], [500, 540]], 2, 0.3, '#b8862a');
  return d;
}

/** The blanket under the egg, a cushion behind it, flicks of paint and the egg's own shadow. */
function nest() {
  const d = drawing('nest', { day, seed: 236823253 });
  for (const [x, y, color, n] of [[84, 424, day.teal, 9], [520, 396, day.ochre, 8], [560, 760, '#b8662e', 7]]) d.spatter(x, y, color, n);

  d.seed(1247960539);
  const pillow = (p, base, dark) => d.part(p, { base, dark }, { shade: 14 }, 4);
  pillow([[388, 632], [470, 606], [548, 618], [612, 604], [620, 690], [540, 700], [452, 690], [396, 686]], day.ochre, '#8a5a1c');
  pillow([[-18, 622], [56, 602], [142, 614], [216, 606], [228, 660], [150, 678], [62, 668], [-16, 682]], '#f1d9a0', '#9a6a24');

  // the blanket, spread under everything
  d.part([[34, 688], [130, 664], [250, 678], [360, 662], [470, 684], [566, 668], [596, 730], [620, 790], [480, 780], [352, 802], [220, 782], [96, 800], [-12, 778], [20, 736]], { base: '#2c747a', dark: '#0f3540' }, { shade: 18 });
  for (const s of [0, 24]) d.line([[24, 736 + s], [150, 722 + s], [300, 744 + s], [450, 726 + s], [594, 746 + s]], 6, 0.9, day.ochre);
  d.line([[132, 678], [150, 700], [140, 716]], 2.8).line([[470, 692], [456, 712]], 2.8).hatch(520, 772, 4, 20, 62, 9, 2);

  d.seed(1844930118);
  d.patch(d.oval(326, 722, 142, 24, 12, 0.08), '#4a2a1c', { opacity: 0.34 });
  d.hatch(206, 724, 4, 20, -22, 11, 2, 0.55).hatch(404, 724, 4, 20, -22, 11, 2, 0.55);
  return d;
}

// --- the egg ----------------------------------------------------------------------------------------------------------

/** Points along the outline of the egg. */
const EGG = [[320, 392], [362, 402], [400, 436], [428, 488], [448, 552], [454, 614], [440, 668], [404, 708], [360, 724], [318, 728], [274, 724], [232, 706], [200, 668], [188, 614], [194, 552], [212, 490], [240, 436], [278, 402]];

/** The gap: the jagged upper lip left to right, then the lower one back. */
const UPPER = [[214, 516], [236, 494], [252, 506], [272, 470], [293, 488], [317, 458], [340, 484], [364, 466], [384, 500], [405, 492], [427, 520]];
const LOWER = [[398, 552], [380, 540], [362, 570], [340, 554], [316, 578], [295, 558], [270, 572], [252, 546], [232, 550]];

/** The eyes: centre and half the size. */
const EYES = [[288, 521, 30, 32], [353, 518, 28, 30]];

function egg() {
  const d = drawing('egg', { day, seed: 40347 });
  d.wash(EGG, SHELL, { opacity: 0.94, shade: 26 }).outline(EGG, 5.6);
  d.hatch(212, 640, 4, 20, 52, 9, 2, 0.6).hatch(246, 690, 3, 17, 48, 9, 2, 0.6);
  d.patch(d.oval(378, 436, 9, 17, 7, 0.1), WHITE, { opacity: 0.8 }).patch(d.oval(391, 462, 4, 5, 6), WHITE, { opacity: 0.8 });

  const gap = [...UPPER, ...LOWER];
  d.patch(gap, HOLLOW.base, { sharp: true });
  gap.forEach((a, i) => {
    const b = gap[(i + 1) % gap.length];
    d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], 4.6);
  });
  // the crack runs on beside the gap
  d.line([[214, 516], [204, 530], [209, 540], [192, 552]], 4).line([[427, 520], [436, 508], [447, 530]], 4);
  d.line([[317, 458], [325, 442], [313, 430], [320, 418]], 3.6).line([[316, 578], [308, 592], [318, 602]], 3.6);

  // two big round eyes in the dark
  for (const [x, y, rx, ry] of EYES) {
    const eye = d.oval(x, y, rx, ry, 9, 0.02);
    d.patch(eye, WHITE).outline(eye, 3.6);
    const [px, py] = [x + (x < 320 ? 4 : -4), y + 3];
    d.blot(d.oval(px, py, 16, 18, 8, 0.02));
    d.patch(d.oval(px + 5, py - 7, 6, 6, 7), WHITE).patch(d.oval(px - 6, py + 7, 2.8, 2.8, 6), WHITE);
  }
  return d;
}

/** Small strokes: something is looking. */
function motion() {
  const d = drawing('motion', { day, seed: 318046604 });
  d.line([[408, 384], [420, 368], [432, 359]], 4.4).line([[428, 410], [445, 399], [461, 396]], 4.4).line([[382, 364], [387, 348], [388, 336]], 4);
  return d;
}

/** The eyes shut: they are gone in the dark for a moment. A little larger than the eyes. */
function lids() {
  const d = drawing('lids', { day, seed: 40 });
  for (const [x, y, rx, ry] of EYES) {
    d.patch(d.oval(x, y, rx + 2.6, ry + 2.6, 12, 0), HOLLOW.base);
    d.line([[x - rx * 0.7, y + 3], [x, y + 12], [x + rx * 0.7, y + 3]], 4, 0.9, day.mist);
  }
  return d;
}

/** Dust in the beam of light. */
function dust() {
  const d = drawing('dust', { day, seed: 77 });
  for (const [x, y, r] of [[508, 262, 2.6], [474, 300, 2], [530, 318, 2.2], [490, 352, 2.8], [446, 340, 1.8], [512, 392, 2], [470, 414, 2.4], [540, 366, 1.7]]) d.patch(d.oval(x, y, r, r, 6, 0.12), '#fff6c4', { opacity: 0.95 });
  return d;
}

// --- the bears --------------------------------------------------------------------------------------------------------

const S = 1.16;
const at = (x, y) => ({ attrs: `transform="translate(${x} ${y}) scale(${S})"` });

/** Each bear with his place on the page. */
const BEARS = {
  tim: { at: at(166, 600), ...tim('think', { day, id: 'tim' }) },
  pom: { at: at(182, 712), ...pom('cuddle', { day, id: 'pom' }) },
  benny: { at: at(524, 752), ...benny('lean', { day, facing: 'left', face: 'grinning', id: 'benny' }) },
};

const scenery = [attic(), nest()];
const theEgg = egg();
const EGG_AT = 'transform="translate(320 728) scale(1.06) translate(-320 -728)"';
const { tim: t, pom: p, benny: b } = BEARS;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<style>
.blink { opacity: 0; animation: blink 6s linear infinite; }
.drift { animation: drift 9s ease-in-out infinite alternate; }
@keyframes blink { 0%, 95%, 100% { opacity: 0; } 96%, 98.5% { opacity: 1; } }
@keyframes drift { from { transform: translate(0px, 0px); } to { transform: translate(-14px, 20px); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${scenery[0].svg()}
${dust().svg({ attrs: 'class="drift"' })}</g>
<g id="midground">${scenery[1].svg()}
${Object.values(BEARS).map((bear) => bear.shadow.svg(bear.at)).join('\n')}
</g>
<g id="subject">
<!-- from characters/tim-poses.svg#pose-think -->
${t.figure.svg(t.at)}
<!-- from characters/pom-cuddle.svg#pose-cuddle, the egg in Jimmy's place -->
${p.figure.svg(p.at)}
${theEgg.svg({ attrs: EGG_AT })}
${lids().svg({ attrs: `class="blink" ${EGG_AT}` })}
${p.arm.svg(p.at)}
<!-- from characters/benny-lean.svg#pose-lean + expression-grinning -->
${b.figure.svg(b.at)}
</g>
<g id="foreground">${motion().svg()}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
