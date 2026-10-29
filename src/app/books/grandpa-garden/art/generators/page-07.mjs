// Builds page-07.svg: "Een enorme zonnebloem, nog groter dan opa. Opa en het kind kijken omhoog."
// Tall, low-angle view: the camera sits low in the lawn, so the far hedge is low (its foot on the y 640 ground line
// that runs across the spread from page 6) and the sky is big. The sunflower in bloom stands a step forward on the
// right and towers over opa and the child, who stand a little further back on the left and look up at it. The flower
// turns its head down towards them (facing left). The text sits over the sky at the top (y 40-260); the head top
// stays below it (about y 280) and nods +-2 degrees around the stem top.
// The sun and the far hedge are drawn like the cover's (cover.mjs); they live here, not in a shared module, because
// the shared modules are frozen while other pages are drawn in parallel.
// Run: node src/app/books/grandpa-garden/art/generators/page-07.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, leaf, waxFilter, paperDefs, paperBase, paper, bbox } from './crayon.mjs';
import { childPose } from './child.mjs';
import { opaPose } from './opa.mjs';
import { sunflower } from './sunflower.mjs';

const OUT = process.argv[2] ?? new URL('../page-07.svg', import.meta.url);
const c = new Crayon('p7');
c.defs.push(
  waxFilter('p7-wax'),
  ...paperDefs('p7-paper'),
  `<linearGradient id="p7-sky" x1="0" y1="0" x2="0" y2="650" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.55" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);

// Placement. The flower stands a step nearer the camera than the people (its foot lower on the page, a slightly
// larger scale): with the low camera this perspective step is what makes it tower.
const GROUND = 640; // the lawn meets the far hedge here, as on page 6
const FLOWER = [470, 742];
const FLOWER_S = 0.92;
const OPA = [272, 700];
const CHILD = [128, 710];
const PEOPLE_S = 0.76; // 0.75 crashes resvg's grey render (filter size mismatch)

// ---------- background: sky, sun, far hedge ----------
const background = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, GROUND + 10], [300, GROUND + 12], [-20, GROUND + 10]], { tension: 0.4 });
const sun = () => {
  const R = 66;
  const rays = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2) * 0.9 + 0.08;
    const len = i % 2 ? 24 : 34;
    return leaf([-16 + Math.cos(a) * (R + 10), -16 + Math.sin(a) * (R + 10)], [-16 + Math.cos(a) * (R + 10 + len), -16 + Math.sin(a) * (R + 10 + len)], 10);
  }).join('');
  return `<g id="sun">` +
    c.form(rays, { fill: C.sun, shade: C.sunShade, line: null, depth: 4, shadeOpacity: 0.3, texOpacity: 0.25 }) +
    c.form(roundForm(-16, -16, R, R, { n: 12, wobble: 0.02, seed: 4 }), {
      fill: C.sun, shade: C.sunShade, light: C.sunLight, line: null, depth: 14, shadeOpacity: 0.3, texOpacity: 0.3,
    }) +
    `</g>`;
};
background.push(
  `<g id="sky" filter="url(#p7-wax)">` +
    `<path d="${skyD}" fill="url(#p7-sky)"/>` +
    c.hatched(skyD, C.skyStroke, 'sky', 0.3) +
    sun() +
    `</g>`,
);

// Far hedge and two tree crowns: low (the camera is low), lumpy, blue-green, no outline, little contrast.
const hr = rng(23);
const hedge = [];
for (let x = -30; x < 640; x += 40 + hr() * 30) hedge.push([x, GROUND - 52 + hr() * 18]);
const hedgeTop = hedge.flatMap(([x, y]) => [[x, y], [x + 22, y + 12 + hr() * 6]]);
const hedgeD = smooth([...hedgeTop, [660, GROUND + 30], [-40, GROUND + 30]], { tension: 0.9 });
const crowns = [[30, GROUND - 74, 66, 48], [574, GROUND - 66, 52, 40]];
background.push(
  `<g id="far-hedge" filter="url(#p7-wax)">` +
    c.form(crowns.map(([x, y, rx, ry], i) => roundForm(x, y, rx, ry, { n: 11, wobble: 0.09, seed: 50 + i })).join(''), {
      fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.4, texOpacity: 0.25,
    }) +
    c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.45, texOpacity: 0.3 }) +
    `</g>`,
);

// ---------- midground: the lawn and the flower bed ----------
const mid = [];
const grassD = smooth([[-20, GROUND + 2], [150, GROUND - 4], [320, GROUND + 3], [470, GROUND - 3], [620, GROUND + 1], [620, 820], [-20, 820]], { tension: 0.5 });
const grassFarD = smooth([[-20, GROUND + 2], [150, GROUND - 4], [320, GROUND + 3], [470, GROUND - 3], [620, GROUND + 1], [620, GROUND + 40], [300, GROUND + 34], [-20, GROUND + 42]], { tension: 0.5 });
const grassNearD = smooth([[-20, 748], [160, 740], [330, 754], [480, 746], [620, 752], [620, 820], [-20, 820]], { tension: 0.5 });
// the bed the sunflower grows in
const br = rng(14);
const bedPts = [];
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const k = 1 + (br() - 0.5) * 0.12;
  bedPts.push([FLOWER[0] + 4 + Math.cos(a) * 134 * k, FLOWER[1] + 2 + Math.sin(a) * 28 * k]);
}
const crumbs = () => {
  const cr = rng(37);
  const bits = [];
  for (let i = 0; i < 12; i++) {
    const a = cr() * Math.PI * 2;
    const x = FLOWER[0] + 4 + Math.cos(a) * (50 + cr() * 64);
    const y = FLOWER[1] + 2 + Math.sin(a) * (9 + cr() * 11);
    bits.push(roundForm(x, y, 3 + cr() * 3, 2 + cr() * 2, { n: 6, wobble: 0.2, seed: i }));
  }
  return `<path d="${bits.join('')}" fill="${C.soilShade}" opacity="0.6"/>`;
};
mid.push(
  `<g id="ground" filter="url(#p7-wax)">` +
    `<path d="${grassD}" fill="${C.grass}"/>` +
    c.hatched(grassD, C.grassShade, 'tex', 0.3) +
    c.hatched(grassFarD, C.grassLight, 'light', 0.6) +
    c.hatched(grassNearD, C.grassShade, 'shade', 0.4) +
    // occlusion where the hedge stands in the grass
    c.hatched(smooth([[-20, GROUND - 2], [300, GROUND - 4], [620, GROUND - 2], [620, GROUND + 14], [300, GROUND + 12], [-20, GROUND + 15]], { tension: 0.5 }), C.grassShade, 'shade', 0.45) +
    c.form(smooth(bedPts), { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilShade, lw: 1.8, depth: 8, lightDepth: 14, shadeOpacity: 0.45, texOpacity: 0.45 }) +
    crumbs() +
    `</g>`,
);

// ---------- subject: opa and the child behind, the sunflower in front ----------
const place = ([x, y], s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const flower = sunflower('bloom', { facing: 'left', c, id: 'sunflower' });
const subject = [
  `<!-- from characters/child.svg#pose-look-up + expression-wonder -->`,
  place(CHILD, PEOPLE_S, childPose('look-up', { c, id: 'child' })),
  `<!-- from characters/opa.svg#pose-look-up + expression-proud -->`,
  place(OPA, PEOPLE_S, opaPose('look-up', { crayon: c, id: 'opa' })),
  `<!-- from characters/sunflower.svg#pose-bloom -->`,
  place(FLOWER, FLOWER_S, flower),
];

// The nod pivots at the top of the stem: (16, -378) in the bloom's frame, mirrored for facing left. With
// transform-box: fill-box the origin is relative to the head's own box, so convert the pivot to percentages of it.
const headMarkup = flower.slice(flower.indexOf('<g id="sunflower-head">'));
const headIds = new Set([...headMarkup.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]));
const headDs = c.defs.flatMap((d) => {
  const m = d.match(/^<path id="([^"]+)" d="([^"]+)"/);
  return m && headIds.has(m[1]) ? [m[2]] : [];
});
const boxes = headDs.map(bbox);
const hx0 = Math.min(...boxes.map(([x]) => x));
const hy0 = Math.min(...boxes.map(([, y]) => y));
const hx1 = Math.max(...boxes.map(([x, , w]) => x + w));
const hy1 = Math.max(...boxes.map(([, y, , h]) => y + h));
const pivot = [-16, -378];
const origin = `${r(((pivot[0] - hx0) / (hx1 - hx0)) * 100)}% ${r(((pivot[1] - hy0) / (hy1 - hy0)) * 100)}%`;

// ---------- foreground: big grass tufts close to the low camera, cropped by the bottom edge ----------
const tuft = (x, y, h, n, seed) => {
  const rand = rng(seed);
  const blades = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const bx = x + k * 9 + (rand() - 0.5) * 6;
    const tip = [bx + k * 8 + (rand() - 0.5) * 16, y - h * (0.55 + rand() * 0.45)];
    blades.push(leaf([bx, y + 6], tip, 16 + rand() * 6, { bend: (rand() - 0.5) * 0.35, fat: 0.3 }));
  }
  return blades.join('');
};
const fg = [
  `<g id="tufts" filter="url(#p7-wax)">` +
    c.form(tuft(20, 814, 124, 7, 5) + tuft(262, 818, 48, 5, 6) + tuft(592, 816, 104, 6, 7), {
      fill: C.grass, shade: C.grassShade, light: C.grassLight, line: C.grassLine, lw: 2.2, depth: 7,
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
<g id="texture">${paper('p7-paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
