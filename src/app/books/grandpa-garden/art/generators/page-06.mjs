// Builds page-06.svg: "Drie plantjes naast elkaar: klein, groter en nog groter."
// Medium-wide: three sunflower plants side by side in one long bed, small, medium and large, growing from left to
// right towards the page turn (page 7's giant continues the series). The picket fence and far hedge sit behind them.
// Ground line about y 640, shared with page 7. Text zone: top (y 40-300), sky only; the tallest bud stays below it.
// Run: node src/app/books/grandpa-garden/art/generators/page-06.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, rng, smooth, roundForm, tube, leaf, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { sunflower } from './sunflower.mjs';

const OUT = process.argv[2] ?? new URL('../page-06.svg', import.meta.url);
const P = 'p6';
const c = new Crayon(P);
c.defs.push(
  waxFilter(`${P}-wax`),
  ...paperDefs(`${P}-paper`),
  `<linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.6" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);
const wax = (id, body) => `<g id="${id}" filter="url(#${P}-wax)">${body}</g>`;

// Placement (see characters/manifest.md): all three at scale 1 on the ground line, nudged to 1.01:
// at exactly 1, resvg crashes on the plants' wax filters inside the review tool's greyscale view (400 px wide).
const GROUND = 640;
const PLANTS = [
  ['small', 112, GROUND + 2, 1.01],
  ['medium', 290, GROUND, 1.01],
  ['large', 470, GROUND - 2, 1.01],
];

// ---------- background: sky, far hedge and tree crowns ----------
const bg = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 520], [430, 512], [220, 520], [-20, 514]], { tension: 0.4 });
bg.push(wax('sky', `<path d="${skyD}" fill="url(#${P}-sky)"/>` + c.hatched(skyD, C.skyStroke, 'sky', 0.3)));

const hr = rng(23);
const hedgeTop = [];
for (let x = -30; x < 640; x += 42 + hr() * 30) hedgeTop.push([x, 448 + hr() * 22], [x + 22, 464 + hr() * 8]);
const hedgeD = smooth([...hedgeTop, [680, 600], [-60, 600]], { tension: 0.85 });
const crowns = [[-6, 420, 96, 78], [604, 404, 90, 86]].map(([x, y, rx, ry], i) => roundForm(x, y, rx, ry, { n: 11, wobble: 0.09, seed: 50 + i })).join('');
bg.push(
  wax(
    'far',
    c.form(crowns, { fill: C.far, shade: C.farShade, depth: 14, shadeOpacity: 0.4, texOpacity: 0.25 }) +
      c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.45, texOpacity: 0.3 }),
  ),
);

// ---------- midground: fence, lawn, the long bed ----------
const mid = [];
const fr = rng(8);
// the fence stands back: thin shade-coloured outline and soft shading, so the plants read in front of it
const wood = { fill: C.wood, shade: C.woodShade, line: C.woodShade, lw: 1.6, shadeOpacity: 0.3, texOpacity: 0.2 };
const FENCE_TOP = 546;
const FENCE_FOOT = 618;
const rails = tube([[-20, 570], [620, 565]], 10) + tube([[-20, 600], [620, 596]], 10);
const pickets = [];
for (let x = 18; x < 620; x += 43 + fr() * 5) {
  const top = FENCE_TOP + fr() * 10;
  const lean = (fr() - 0.5) * 4;
  const w = 12 + fr() * 2;
  pickets.push(smooth(
    [[x - w + lean, top + 14], [x - w * 0.55 + lean, top + 3], [x + lean, top - 4], [x + w * 0.6 + lean, top + 4], [x + w + lean, top + 14],
      [x + w, FENCE_FOOT], [x - w, FENCE_FOOT]],
    { tension: 0.55 },
  ));
}
mid.push(
  wax(
    'fence',
    c.form(rails, { ...wood, depth: 5 }) + c.form(pickets.join(''), { ...wood, light: C.woodLight, depth: 8 }),
  ),
);

const lawnD = smooth([[-20, 606], [140, 600], [300, 608], [460, 598], [620, 604], [620, 820], [-20, 820]], { tension: 0.5 });
const lawnFarD = smooth([[-20, 606], [140, 600], [300, 608], [460, 598], [620, 604], [620, 630], [-20, 632]], { tension: 0.5 });
const lawnNearD = smooth([[-20, 760], [160, 752], [330, 766], [480, 756], [620, 762], [620, 820], [-20, 820]], { tension: 0.5 });
const occlusionD = smooth([[-20, 604], [300, 602], [620, 600], [620, 622], [300, 624], [-20, 626]], { tension: 0.5 });
// the bed: one long strip of dug soil, its top edge just behind the plants, a rounded front lip below them
// with a low earthed-up hump around each plant's foot
const bedD = smooth(
  [[-30, 628], [40, 624], [84, 622], [112, 614], [142, 622], [210, 626], [256, 620], [290, 610], [326, 619], [410, 622], [434, 616], [470, 606],
    [508, 614], [630, 618], [630, 664], [500, 670], [360, 666], [220, 673], [90, 668], [-30, 672]],
  { tension: 0.6 },
);
const crumbs = () => {
  const cr = rng(37);
  const bits = [];
  for (let i = 0; i < 26; i++) {
    const x = -10 + cr() * 620;
    const y = 630 + cr() * 32;
    bits.push(roundForm(x, y, 3 + cr() * 3.5, 2 + cr() * 2, { n: 6, wobble: 0.2, seed: i + 3 }));
  }
  return `<path d="${bits.join('')}" fill="${C.soilShade}" opacity="0.55"/>`;
};
mid.push(
  wax(
    'lawn',
    `<path d="${lawnD}" fill="${C.grass}"/>` +
      c.hatched(lawnD, C.grassShade, 'tex', 0.3) +
      c.hatched(lawnFarD, C.grassLight, 'light', 0.6) +
      c.hatched(occlusionD, C.grassShade, 'shade', 0.5) +
      c.hatched(lawnNearD, C.grassShade, 'shade', 0.35),
  ),
  wax(
    'bed',
    c.form(bedD, {
      fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 1.8, depth: 10, lightDepth: 22, shadeOpacity: 0.4, texOpacity: 0.35,
    }) + crumbs(),
  ),
);

// ---------- subject: the three plants ----------
const subject = PLANTS.map(([stage, x, y, s]) =>
  `<!-- from characters/sunflower.svg#pose-${stage} -->` +
  `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${sunflower(stage, { c, id: `plant-${stage}` })}</g>`,
);

// ---------- foreground: grass tufts low in the corners ----------
const tuft = (x, y, h, seed, n = 7) => {
  const rand = rng(seed);
  const blades = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const bx = x + k * 6 + (rand() - 0.5) * 4;
    const tip = [bx + k * 5 + (rand() - 0.5) * 10, y - h * (0.6 + rand() * 0.4)];
    blades.push(leaf([bx, y + 4], tip, 7 + rand() * 3, { bend: (rand() - 0.5) * 0.3, fat: 0.25 }));
  }
  return blades.join('');
};
const fg = [
  wax(
    'tufts',
    c.form(tuft(34, 802, 64, 1) + tuft(212, 806, 38, 4, 5) + tuft(566, 800, 58, 3), {
      fill: C.grass, shade: C.grassShade, light: C.grassLight, line: C.grassLine, lw: 2, depth: 6,
    }),
  ),
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
<g id="background">${bg.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${fg.join('')}</g>
<g id="texture">${paper(`${P}-paper`)}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
