// Builds page-04.svg: "De zon schijnt. Onder de grond wordt het zaadje warm."
// Medium-close, the same mound and camera as page 3 (mound.mjs), now sunny: the sun in the upper left (cropped by
// the corner), faint sunbeams slanting down to the mound, and the seed in its pocket with a warm glow. The text
// sits on the sand at the bottom (y 600-760).
// Run: node src/app/books/grandpa-garden/art/generators/page-04.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, leaf, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { sunflower } from './sunflower.mjs';
import { mound, MOUND } from './mound.mjs';

const OUT = process.argv[2] ?? new URL('../page-04.svg', import.meta.url);
const P = 'p4';
const c = new Crayon(P, { light: [-0.6, -0.8] });
const POCKET = MOUND.pocket;
c.defs.push(
  waxFilter(`${P}-wax`),
  ...paperDefs(`${P}-paper`),
  `<linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.5" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
  // the warmth spreading through the soil around the seed (the style guide allows a gradient for this glow)
  `<radialGradient id="${P}-warm" cx="${POCKET[0]}" cy="${POCKET[1]}" r="112" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sun}" stop-opacity="0.75"/><stop offset="0.45" stop-color="${C.sunShade}" stop-opacity="0.36"/><stop offset="1" stop-color="${C.sunShade}" stop-opacity="0"/></radialGradient>`,
);
const wax = (id, body) => `<g id="${id}" filter="url(#${P}-wax)">${body}</g>`;

// ---------- background: sky, sun, sunbeams, the far hedge ----------
const background = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 400], [300, 404], [-20, 400]], { tension: 0.3 });
background.push(wax('sky', `<path d="${skyD}" fill="url(#${P}-sky)"/>` + c.hatched(skyD, C.skyStroke, 'sky', 0.3)));

// Sunbeams: long, faint wedges from the sun to the mound, drawn before the sun and the hedge.
const SUN = [16, 18];
const SUN_R = 118;
// aimed at the seed (about 47° from the sun's centre); their ends run under the mound and are covered by the soil
const beams = [[40, 0.3], [47.5, 0.32], [55, 0.28]].map(([deg, spread]) => {
  const a = (deg * Math.PI) / 180;
  const r0 = SUN_R + 40;
  const r1 = 486;
  const w0 = 6, w1 = r1 * spread * 0.18;
  const [cx, cy] = [Math.cos(a), Math.sin(a)];
  const [nx, ny] = [-cy, cx];
  return smooth([
    [SUN[0] + cx * r0 + nx * w0, SUN[1] + cy * r0 + ny * w0],
    [SUN[0] + cx * r1 + nx * w1, SUN[1] + cy * r1 + ny * w1],
    [SUN[0] + cx * r1 - nx * w1, SUN[1] + cy * r1 - ny * w1],
    [SUN[0] + cx * r0 - nx * w0, SUN[1] + cy * r0 - ny * w0],
  ], { tension: 0.2 });
});
// The sun, cropped by the top-left corner; tapered rays all round its visible side.
// rays clear of the page edges (no tangents along the top or left edge)
const rays = [9, 21, 33, 45, 57, 69, 81].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const len = i % 2 ? 40 : 62;
  const r0 = SUN_R + 8;
  return leaf([SUN[0] + Math.cos(a) * r0, SUN[1] + Math.sin(a) * r0], [SUN[0] + Math.cos(a) * (r0 + len), SUN[1] + Math.sin(a) * (r0 + len)], i % 2 ? 13 : 17);
});
background.push(
  wax(
    'sun',
    c.form(rays.join(''), { fill: C.sun, shade: C.sunShade, depth: 4, shadeOpacity: 0.3, texOpacity: 0.25 }) +
      c.form(roundForm(SUN[0], SUN[1], SUN_R, SUN_R, { n: 10, wobble: 0.02, seed: 4 }), {
        fill: C.sun, shade: C.sunShade, light: C.sunLight, depth: 14, lightDepth: 18, shadeOpacity: 0.3, texOpacity: 0.3,
      }),
  ),
);

// The far hedge, as on page 3 (same seed and line), in full sun: no haze.
const hr = rng(9);
const hedge = [];
for (let x = -30; x < 640; x += 44 + hr() * 30) hedge.push([x, 318 + hr() * 26], [x + 24, 340 + hr() * 10]);
const hedgeD = smooth([...hedge, [660, 420], [-40, 420]], { tension: 0.9 });
background.push(
  wax('far-hedge', c.form(hedgeD, { fill: C.far, shade: C.farShade, tex: C.farShade, depth: 12, shadeOpacity: 0.5, texOpacity: 0.75 })),
);

background.push(
  wax('sunbeams', `<path d="${beams.join('')}" fill="${C.sunLight}" opacity="0.5"/>` + c.hatched(beams.join(''), C.sun, 'sparse', 0.35)),
);

// ---------- midground: the soil bands ----------
const m = mound(c, { overcast: false });
const mid = [wax('soil-bands', m.bands)];

// ---------- subject: the mound, the warmth in the soil, the seed ----------
const warmD = roundForm(POCKET[0], POCKET[1] + 4, 112, 96, { n: 10, wobble: 0.06, seed: 12 });
// keep the warmth under the ground: clip it to the soil below the surface line
const soilClip = `M200 ${r(m.surfaceAt(200) + 6)}` +
  Array.from({ length: 29 }, (_, i) => 210 + i * 10).map((x) => `L${x} ${r(m.surfaceAt(x) + 6)}`).join('') + 'L490 530L200 530Z';
c.defs.push(`<clipPath id="${P}-under"><path d="${soilClip}"/></clipPath>`);
const subject = [
  `<g filter="url(#${P}-wax)">${m.topsoil}` +
    `<g id="warmth" clip-path="url(#${P}-under)"><path d="${warmD}" fill="url(#${P}-warm)"/>${c.hatched(warmD, C.sun, 'sparse', 0.22)}</g></g>`,
  `<!-- from characters/sunflower.svg#pose-seed-soil -->`,
  `<g transform="translate(${POCKET[0]} ${POCKET[1]}) scale(${MOUND.pocketScale})">${sunflower('seed-soil', { c, size: MOUND.seedSize, glow: true, id: 'seed' })}</g>`,
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
<style>
@media (prefers-reduced-motion: reduce){*{animation:none !important}}
</style>
<g id="background">${background.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="texture">${paper(`${P}-paper`)}</g>
</svg>
`;
writeFileSync(OUT, svg);
