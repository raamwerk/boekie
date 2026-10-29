// Builds page-05.svg: "Het kind wijst blij naar een klein groen plantje dat uit de grond komt."
// Medium shot, sunny late morning: the child (lower left, `point` + `delighted`, facing right) points at the sprout
// coming out of the mound in the right third. The mound is the one from pages 3-4 (mound.mjs), now seen whole from
// the outside on the lawn: its profile is the same SURFACE curve, scaled down into the right third. Text zone: top
// (y 40-260), sky only.
// Run: node src/app/books/grandpa-garden/art/generators/page-05.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, leaf, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { childPose } from './child.mjs';
import { sunflower } from './sunflower.mjs';
import { MOUND, surfaceAt } from './mound.mjs';

const OUT = process.argv[2] ?? new URL('../page-05.svg', import.meta.url);
const P = 'p5';
const c = new Crayon(P);
c.defs.push(
  waxFilter(`${P}-wax`),
  ...paperDefs(`${P}-paper`),
  `<linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.55" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);
const wax = (id, body) => `<g id="${id}" filter="url(#${P}-wax)">${body}</g>`;

// ---------- placement ----------
// The mound: pages 3-4 coordinates mapped with peak -> MPEAK, scaled by MK.
const MK = 1;
const MPEAK = [462, 636];
const toPage = ([x, y]) => [MPEAK[0] + (x - MOUND.peak[0]) * MK, MPEAK[1] + (y - MOUND.peak[1]) * MK];
const BASE_Y = toPage([0, MOUND.ground])[1]; // where the mound meets the lawn at its ends
// The sprout comes up where the seed lay (above the pocket), a little in front of the crest.
const SPROUT_X = toPage([MOUND.pocket[0], 0])[0];
const SPROUT = [SPROUT_X, toPage([0, surfaceAt(MOUND.pocket[0])])[1] + 12];
const SPROUT_S = 1.4;
// The child, lower left, at the manifest's page-5 scale.
const KID = [188, 760];
const KID_S = 1.2; // note: (186, 760) at 1.2 crashes resvg's displacement map (filter size mismatch)
const HORIZON = 446; // top of the lawn behind the hedge

// ---------- background: sky, far hedge and a tree crown, lawn ----------
const bg = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 520], [430, 514], [220, 522], [-20, 516]], { tension: 0.4 });
bg.push(wax('sky', `<path d="${skyD}" fill="url(#${P}-sky)"/>` + c.hatched(skyD, C.skyStroke, 'sky', 0.28)));

// A far tree crown: a cluster of round lobes (one form, so the shading reads as one mass), its foot hidden by the hedge.
const crown = (cx, base, w, h, seed) => {
  const rand = rng(seed);
  const lobes = [roundForm(cx, base - h * 0.35, w * 0.8, h * 0.5, { n: 10, wobble: 0.06, seed })];
  for (let i = 0; i < 5; i++) {
    const t = (i / 4 - 0.5) * 1.5;
    const lr = w * (0.36 + rand() * 0.12);
    lobes.push(roundForm(cx + t * w * 0.6, base - h * (0.62 + (1 - Math.abs(t)) * 0.32) + lr * 0.5, lr, lr * 0.9, { n: 9, wobble: 0.07, seed: seed * 10 + i }));
  }
  return lobes.join('');
};
const hr = rng(17);
const hedgeTop = [];
for (let x = -40; x < 660; x += 40 + hr() * 28) hedgeTop.push([x, HORIZON - 34 + hr() * 18], [x + 22, HORIZON - 20 + hr() * 8]);
const hedgeD = smooth([...hedgeTop, [680, HORIZON + 40], [-60, HORIZON + 40]], { tension: 0.85 });
bg.push(
  wax(
    'far',
    c.form(crown(584, HORIZON + 8, 96, 156, 3) + crown(4, HORIZON + 10, 78, 124, 11), { fill: C.far, shade: C.farShade, depth: 16, shadeOpacity: 0.4, texOpacity: 0.25 }) +
      c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.45, texOpacity: 0.3 }),
  ),
);

const lawnD = smooth([[-20, HORIZON + 4], [160, HORIZON - 2], [340, HORIZON + 6], [500, HORIZON - 1], [620, HORIZON + 4], [620, 820], [-20, 820]], { tension: 0.5 });
const lawnFarD = smooth([[-20, HORIZON + 4], [160, HORIZON - 2], [340, HORIZON + 6], [500, HORIZON - 1], [620, HORIZON + 4], [620, HORIZON + 84], [380, HORIZON + 96], [160, HORIZON + 80], [-20, HORIZON + 90]], { tension: 0.5 });
// the far lawn lightens towards the hedge in two wavy bands (the sprout's leaves sit against the lighter one)
const lawnMidD = smooth([[-20, HORIZON + 4], [160, HORIZON - 2], [340, HORIZON + 6], [500, HORIZON - 1], [620, HORIZON + 4], [620, 618], [520, 626], [400, 612], [280, 622], [140, 610], [-20, 616]], { tension: 0.6 });
const lawnNearD = smooth([[-20, 764], [160, 756], [330, 770], [480, 760], [620, 766], [620, 820], [-20, 820]], { tension: 0.5 });
bg.push(
  wax(
    'lawn',
    `<path d="${lawnD}" fill="${C.grass}"/>` +
      c.hatched(lawnD, C.grassShade, 'tex', 0.28) +
      c.hatched(lawnFarD, C.grassLight, 'light', 0.55) +
      // a sunny patch of lawn behind the mound's crest, so the sprout's dark leaves stand out
      c.hatched(lawnMidD, C.grassLight, 'light', 0.5) +
      c.hatched(lawnNearD, C.grassShade, 'shade', 0.32),
  ),
);

// ---------- midground: the mound, seen from outside ----------
// Its top is the shared SURFACE profile; its foot is a shallow curve, a little lower in the middle (seen from
// slightly above, the near edge of a round mound bulges towards us).
const xsTop = [];
for (let x = 196; x <= 560; x += 14) xsTop.push(x);
const top = xsTop.map((x) => toPage([x, surfaceAt(x)]));
const foot = [[560, MOUND.ground - 3], [470, MOUND.ground + 12], [360, MOUND.ground + 19], [260, MOUND.ground + 14], [196, MOUND.ground + 2]].map(toPage);
const moundD = smooth([...top, ...foot], { tension: 0.8 });
const [mx0] = toPage([196, 0]);
const [mx1] = toPage([560, 0]);
// cast shadow on the lawn to the lower right, and grass occlusion along the foot
const castD = smooth([[mx0 + 60, BASE_Y + 6], [MPEAK[0] + 40, BASE_Y + 22], [mx1 + 20, BASE_Y + 4], [mx1 + 20, BASE_Y + 22], [MPEAK[0] + 30, BASE_Y + 36], [mx0 + 40, BASE_Y + 22]], { tension: 0.8 });
// crumbs and small clods on the mound's face, denser near the crest; none right at the sprout
const cr = rng(29);
const clods = [];
for (let i = 0; i < 40; i++) {
  const x = 210 + cr() * 330;
  const sTop = surfaceAt(x) + 8;
  const y = sTop + Math.pow(cr(), 1.3) * (MOUND.ground + 6 - sTop);
  const [px, py] = toPage([x, y]);
  if (Math.hypot(px - SPROUT[0], (py - SPROUT[1]) * 1.6) < 30) continue;
  clods.push(roundForm(px, py, 2 + cr() * 2.6, 1.4 + cr() * 1.5, { n: 6, wobble: 0.25, seed: i, rotate: cr() * 3 }));
}
const pebbles = [[-58, 52, 7, 4.8, 0.2], [64, 40, 6, 4, -0.3], [118, 70, 5, 3.4, 0.1]]
  .map(([dx, dy, rx, ry, rot], i) => roundForm(MPEAK[0] + dx, MPEAK[1] + dy, rx, ry, { n: 7, wobble: 0.14, seed: 70 + i, rotate: rot }));
// where the sprout broke through: a small crack with the soil pushed up around it
const [sx, sy] = SPROUT;
const crackD = smooth([[sx - 15, sy + 1], [sx - 7, sy - 3], [sx + 2, sy - 2.5], [sx + 13, sy], [sx + 6, sy + 4], [sx - 6, sy + 4.5]], { tension: 0.8 });
const lipD = roundForm(sx - 12, sy - 3, 6, 3.6, { n: 7, wobble: 0.15, seed: 81, rotate: -0.25 }) + roundForm(sx + 12, sy - 2, 5, 3.2, { n: 7, wobble: 0.15, seed: 82, rotate: 0.3 });
const mid = [
  `<g opacity="0.5"><path d="${castD}" fill="${C.contact}" opacity="0.45" filter="url(#${P}-soft)"/>${c.hatched(castD, C.contact, 'shade', 0.8)}</g>`,
  wax(
    'mound',
    c.form(moundD, {
      fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 2, depth: 13, lightDepth: 26, shadeOpacity: 0.5, texOpacity: 0.4,
    }) +
      `<path d="${clods.join('')}" fill="${C.soilLine}" opacity="0.4"/>` +
      c.form(pebbles.join(''), { fill: C.soilShade, shade: C.soilLine, line: C.soilLine, lw: 1.4, depth: 3, texOpacity: 0, shadeOpacity: 0.5 }) +
      `<path d="${crackD}" fill="${C.soilLine}" opacity="0.75"/>` +
      c.form(lipD, { fill: C.soil, shade: null, tex: C.soilShade, light: C.soilLight, line: C.soilShade, lw: 1, depth: 2, lightDepth: 3, texOpacity: 0.2, shadeOpacity: 0.3 }),
  ),
];

// ---------- subject: the sprout and the child ----------
const LC = [sx + 2, sy - 36 * SPROUT_S]; // centre of the leaves
const LOOK = [-150, -112, -74, -38, 0].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const r0 = 46 + (i % 2) * 6;
  const len = 18 + (i % 2 ? 0 : 6);
  return leaf([LC[0] + Math.cos(a) * r0, LC[1] + Math.sin(a) * r0], [LC[0] + Math.cos(a) * (r0 + len), LC[1] + Math.sin(a) * (r0 + len)], 4.2);
}).join('');
const subject = [
  // short sun-yellow 'look!' marks radiating around the sprout's leaves (an emphasis device, like the sun's rays)
  wax('look', c.form(LOOK, { fill: C.sun, shade: C.sunShade, line: C.sunShade, lw: 1.1, depth: 3, texOpacity: 0, shadeOpacity: 0.4 })),
  `<!-- from characters/sunflower.svg#pose-sprout -->`,
  `<g transform="translate(${r(sx)} ${r(sy)}) scale(${SPROUT_S})">${sunflower('sprout', { c, id: 'sprout' })}</g>`,
  `<!-- from characters/child.svg#pose-point + expression-delighted -->`,
  `<g transform="translate(${KID[0]} ${KID[1]}) scale(${KID_S})">${childPose('point', { expression: 'delighted', c, id: 'child' })}</g>`,
];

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
    c.form(tuft(30, 804, 56, 2) + tuft(352, 806, 34, 5, 5) + tuft(574, 802, 60, 9), {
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
