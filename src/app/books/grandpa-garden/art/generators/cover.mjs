// Builds cover.svg: opa and the child, small in the lower half, looking up at the sunflower in full bloom, with the
// picket fence behind them. Left to right they climb in height (child, opa, flower), and the flower turns its head
// down towards them. The HTML title sits over the sky at the top (y 40-300), so the flower head stays below it.
// Run: node src/app/books/grandpa-garden/art/generators/cover.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, tube, leaf, waxFilter, paperDefs, paperBase, paper, bbox } from './crayon.mjs';
import { childPose } from './child.mjs';
import { opaPose } from './opa.mjs';
import { sunflower } from './sunflower.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);
const c = new Crayon('cv');
c.defs.push(
  waxFilter('cv-wax'),
  ...paperDefs('cv-paper'),
  `<linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.5" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);

// Placement (one scale for everyone, as the manifest asks): ground about y 700-745.
const S = 0.84;
const FLOWER = [448, 736];
const OPA = [262, 748];
const CHILD = [116, 774];

// ---------- background: sky, sun, far hedge ----------
const background = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 548], [470, 540], [300, 552], [140, 542], [-20, 550]], { tension: 0.4 });
const sun = () => {
  const R = 74;
  const rays = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2) * 0.9 + 0.08;
    const len = i % 2 ? 28 : 38;
    return leaf([-14 + Math.cos(a) * (R + 10), -14 + Math.sin(a) * (R + 10)], [-14 + Math.cos(a) * (R + 10 + len), -14 + Math.sin(a) * (R + 10 + len)], 11);
  }).join('');
  return `<g id="sun">` +
    c.form(rays, { fill: C.sun, shade: C.sunShade, line: null, depth: 4, shadeOpacity: 0.3, texOpacity: 0.25 }) +
    c.form(roundForm(-14, -14, R, R, { n: 12, wobble: 0.02, seed: 4 }), {
      fill: C.sun, shade: C.sunShade, light: C.sunLight, line: null, depth: 14, shadeOpacity: 0.3, texOpacity: 0.3,
    }) +
    `</g>`;
};
background.push(
  `<g id="sky" filter="url(#cv-wax)">` +
    `<path d="${skyD}" fill="url(#cv-sky)"/>` +
    c.hatched(skyD, C.skyStroke, 'sky', 0.3) +
    sun() +
    `</g>`,
);

// Far hedge and tree crowns: lumpy, blue-green, no outline, little contrast.
const hr = rng(19);
const hedge = [];
for (let x = -30; x < 640; x += 44 + hr() * 34) hedge.push([x, 470 + hr() * 24]);
const crowns = [[6, 446, 62, 50], [606, 452, 58, 46]]; // two tree crowns rising above the hedge
const hedgeTop = hedge.flatMap(([x, y]) => [[x, y], [x + 24, y + 14 + hr() * 6]]);
const hedgeD = smooth([...hedgeTop, [660, 580], [-40, 580]], { tension: 0.9 });
background.push(
  `<g id="far-hedge" filter="url(#cv-wax)">` +
    c.form(crowns.map(([x, y, rx, ry], i) => roundForm(x, y, rx, ry, { n: 11, wobble: 0.09, seed: 40 + i })).join(''), {
      fill: C.far, shade: C.farShade, depth: 14, shadeOpacity: 0.4, texOpacity: 0.25,
    }) +
    c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 14, shadeOpacity: 0.45, texOpacity: 0.3 }) +
    `</g>`,
);

// ---------- midground: fence, lawn, the flower bed ----------
const mid = [];
const fence = [];
const fr = rng(6);
const wood = { fill: C.wood, shade: C.woodShade, line: C.woodLine, lw: 1.9, shadeOpacity: 0.4, texOpacity: 0.25 };
fence.push(c.form(tube([[-20, 536], [620, 528]], 12), { ...wood, depth: 6 }));
fence.push(c.form(tube([[-20, 578], [620, 572]], 12), { ...wood, depth: 6 }));
const pickets = [];
for (let x = 14; x < 620; x += 44 + fr() * 4) {
  const top = 496 + fr() * 10;
  const lean = (fr() - 0.5) * 4;
  const w = 14 + fr() * 2;
  pickets.push(smooth(
    [[x - w + lean, top + 15], [x - w * 0.55 + lean, top + 3], [x + lean, top - 4], [x + w * 0.6 + lean, top + 4], [x + w + lean, top + 15],
      [x + w, 620], [x - w, 620]],
    { tension: 0.55 },
  ));
}
fence.push(c.form(pickets.join(''), { ...wood, light: C.woodLight, depth: 8 }));
mid.push(`<g id="fence" filter="url(#cv-wax)">${fence.join('')}</g>`);

const grassD = smooth([[-20, 606], [140, 598], [300, 606], [460, 596], [620, 602], [620, 820], [-20, 820]], { tension: 0.5 });
const grassFarD = smooth([[-20, 606], [140, 598], [300, 606], [460, 596], [620, 602], [620, 652], [300, 646], [-20, 654]], { tension: 0.5 });
const grassNearD = smooth([[-20, 774], [160, 766], [330, 780], [480, 772], [620, 778], [620, 820], [-20, 820]], { tension: 0.5 });
// the bed the sunflower grows in
const br = rng(12);
const bedPts = [];
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const k = 1 + (br() - 0.5) * 0.12;
  bedPts.push([FLOWER[0] + 8 + Math.cos(a) * 118 * k, FLOWER[1] + 4 + Math.sin(a) * 26 * k]);
}
const crumbs = () => {
  const cr = rng(31);
  const bits = [];
  for (let i = 0; i < 12; i++) {
    const a = cr() * Math.PI * 2;
    const x = FLOWER[0] + 8 + Math.cos(a) * (50 + cr() * 60);
    const y = FLOWER[1] + 4 + Math.sin(a) * (10 + cr() * 12);
    bits.push(roundForm(x, y, 3 + cr() * 3, 2 + cr() * 2, { n: 6, wobble: 0.2, seed: i }));
  }
  return `<path d="${bits.join('')}" fill="${C.soilShade}" opacity="0.6"/>`;
};
mid.push(
  `<g id="ground" filter="url(#cv-wax)">` +
    `<path d="${grassD}" fill="${C.grass}"/>` +
    c.hatched(grassD, C.grassShade, 'tex', 0.3) +
    c.hatched(grassFarD, C.grassLight, 'light', 0.6) +
    c.hatched(grassNearD, C.grassShade, 'shade', 0.4) +
    // occlusion where the fence stands in the grass
    c.hatched(smooth([[-20, 600], [300, 596], [620, 598], [620, 622], [300, 618], [-20, 624]], { tension: 0.5 }), C.grassShade, 'shade', 0.5) +
    c.form(smooth(bedPts), { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilShade, lw: 1.8, depth: 8, lightDepth: 14, shadeOpacity: 0.45, texOpacity: 0.45 }) +
    crumbs() +
    `</g>`,
);

// ---------- subject: the sunflower, opa and the child ----------
const place = ([x, y], body) => `<g transform="translate(${x} ${y}) scale(${S})">${body}</g>`;
const flower = sunflower('bloom', { facing: 'left', c, id: 'sunflower' });
const subject = [
  `<!-- from characters/sunflower.svg#pose-bloom -->`,
  place(FLOWER, flower),
  `<!-- from characters/opa.svg#pose-look-up + expression-proud -->`,
  place(OPA, opaPose('look-up', { crayon: c, id: 'opa' })),
  `<!-- from characters/child.svg#pose-look-up + expression-wonder -->`,
  place(CHILD, childPose('look-up', { c, id: 'child' })),
];

// The nod pivots at the top of the stem: (16, -378) in the bloom's frame, mirrored for facing left. With
// transform-box: fill-box the origin is relative to the head's own box, so convert the pivot to percentages of it.
const headMarkup = flower.slice(flower.indexOf('<g id="sunflower-head">'));
const headIds = new Set([...headMarkup.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]));
const headDs = [
  ...c.defs.flatMap((d) => {
    const m = d.match(/^<path id="([^"]+)" d="([^"]+)"/);
    return m && headIds.has(m[1]) ? [m[2]] : [];
  }),
];
const boxes = headDs.map(bbox);
const hx0 = Math.min(...boxes.map(([x]) => x));
const hy0 = Math.min(...boxes.map(([, y]) => y));
const hx1 = Math.max(...boxes.map(([x, , w]) => x + w));
const hy1 = Math.max(...boxes.map(([, y, , h]) => y + h));
const pivot = [-16, -378];
const origin = `${r(((pivot[0] - hx0) / (hx1 - hx0)) * 100)}% ${r(((pivot[1] - hy0) / (hy1 - hy0)) * 100)}%`;

// ---------- foreground: grass tufts low in the corners ----------
const tuft = (x, y, h, seed) => {
  const rand = rng(seed);
  const blades = [];
  for (let i = 0; i < 7; i++) {
    const bx = x + (i - 3) * 6 + (rand() - 0.5) * 4;
    const tip = [bx + (i - 3) * 5 + (rand() - 0.5) * 10, y - h * (0.6 + rand() * 0.4)];
    blades.push(leaf([bx, y + 4], tip, 7 + rand() * 3, { bend: (rand() - 0.5) * 0.3, fat: 0.25 }));
  }
  return blades.join('');
};
const fg = [
  `<g id="tufts" filter="url(#cv-wax)">` +
    c.form(tuft(30, 800, 62, 1) + tuft(250, 806, 40, 2) + tuft(574, 798, 58, 3), {
      fill: C.grass, shade: C.grassShade, light: C.grassLight, line: C.grassLine, lw: 2, depth: 6,
    }) +
    `</g>`,
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
<style>
#sunflower-head { transform-box: fill-box; transform-origin: ${origin}; animation: nod 4s ease-in-out infinite alternate; }
@keyframes nod { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<g id="background">${background.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${fg.join('')}</g>
<g id="texture">${paper('cv-paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
