// Builds page-08.svg: "Opa en het kind zitten op een bankje en eten zonnebloempitjes. Een vogeltje kijkt mee."
// Medium shot in the late-afternoon warm key: a wooden garden bench across the lower half; the child on the left
// (sit-eat, facing right) and grandpa on the right (sit, facing left), turned towards each other; the ripe seed head
// on the seat between them; the little bird on the left end of the bench, watching. Text zone: top (y 40-260), sky.
// Run: node src/app/books/grandpa-garden/art/generators/page-08.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, rng, smooth, roundForm, leaf, tube, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { childPose } from './child.mjs';
import { grandpaPose } from './grandpa.mjs';
import { sunflower } from './sunflower.mjs';
import { birdPose } from './bird.mjs';

const OUT = process.argv[2] ?? new URL('../page-08.svg', import.meta.url);
const P = 'p8';
const c = new Crayon(P);
c.defs.push(
  waxFilter(`${P}-wax`),
  ...paperDefs(`${P}-paper`),
  // warm key: the sky warms to the late-afternoon horizon below the text zone
  `<linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.5" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyWarm}"/></linearGradient>`,
);
const wax = (id, body) => `<g id="${id}" filter="url(#${P}-wax)">${body}</g>`;

// Placement (see characters/manifest.md): grandpa and the child at the same scale, the bench seat top through
// grandpa's y = -110 and the child's origin.
const S = 1.08;
const GROUND = 756; // grandpa's feet
const SEAT = GROUND - 110 * S; // seat top under the hips
const GRANDPA = [490, GROUND];
const KID = [180, SEAT];
const HEAD = [338, SEAT - 50]; // seed head: disk centre
const BIRD = [66, SEAT - 6];
const BENCH = [30, 574]; // left and right end of the seat

// ---------- background: sky, sun, far trees and hedge, lawn ----------
const bg = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 470], [430, 466], [220, 474], [-20, 468]], { tension: 0.4 });
bg.push(wax('sky', `<path d="${skyD}" fill="url(#${P}-sky)"/>` + c.hatched(skyD, C.skyStroke, 'sky', 0.26)));

// The sun, cropped by the top-left corner as on page 1; its rays run along the page edges, clear of the text.
const SUN = [-16, -16];
const rays = [3, 23, 67, 87].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const r0 = 80;
  const len = i === 1 || i === 2 ? 30 : 52;
  return leaf([SUN[0] + Math.cos(a) * r0, SUN[1] + Math.sin(a) * r0], [SUN[0] + Math.cos(a) * (r0 + len), SUN[1] + Math.sin(a) * (r0 + len)], 12);
});
bg.push(
  wax(
    'sun',
    c.form(rays.join(''), { fill: C.sun, shade: C.sunShade, depth: 4, shadeOpacity: 0.3, texOpacity: 0.25 }) +
      c.form(roundForm(SUN[0], SUN[1], 68, 68, { n: 10, wobble: 0.02, seed: 4 }), {
        fill: C.sun, shade: C.sunShade, light: C.sunLight, depth: 12, shadeOpacity: 0.3, texOpacity: 0.3,
      }),
  ),
);

// Far tree crowns and the hedge: lumpy, blue-green, no outline.
const crown = (cx, base, w, h, seed) => {
  const rand = rng(seed);
  const pts = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const k = 0.86 + rand() * 0.22;
    pts.push([cx + Math.cos(a) * w * k, base - 40 + Math.sin(a) * h * k]);
  }
  return smooth([...pts, [cx + w, base + 20], [cx - w, base + 20]], { tension: 0.85 });
};
const farTrees = crown(40, 452, 104, 92, 5) + crown(584, 456, 110, 84, 8);
const hr = rng(12);
const hedgeTop = [];
for (let x = -40; x < 660; x += 40 + hr() * 26) hedgeTop.push([x, 446 + hr() * 18], [x + 22, 460 + hr() * 8]);
const hedgeD = smooth([...hedgeTop, [680, 540], [-60, 540]], { tension: 0.85 });
bg.push(
  wax(
    'far',
    c.form(farTrees, { fill: C.far, shade: C.farShade, depth: 16, shadeOpacity: 0.4, texOpacity: 0.25 }) +
      c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.45, texOpacity: 0.3 }),
  ),
);

// The lawn: paler towards the hedge, a denser shade band in front.
const lawnD = smooth([[-20, 486], [160, 480], [340, 488], [500, 480], [620, 486], [620, 820], [-20, 820]], { tension: 0.5 });
const lawnFarD = smooth([[-20, 486], [160, 480], [340, 488], [500, 480], [620, 486], [620, 540], [-20, 544]], { tension: 0.5 });
const lawnNearD = smooth([[-20, 760], [160, 754], [330, 766], [480, 756], [620, 762], [620, 820], [-20, 820]], { tension: 0.5 });
bg.push(
  wax(
    'lawn',
    `<path d="${lawnD}" fill="${C.grass}"/>` +
      c.hatched(lawnD, C.grassShade, 'tex', 0.28) +
      c.hatched(lawnFarD, C.grassLight, 'light', 0.55) +
      c.hatched(lawnNearD, C.grassShade, 'shade', 0.32),
  ),
);

// ---------- midground: the bench and its shadow ----------
const woodStyle = { fill: C.wood, shade: C.woodShade, light: C.woodLight, line: C.woodLine, lw: 2.2, depth: 8, shadeOpacity: 0.45, texOpacity: 0.28 };
const [BL, BR] = BENCH;
const slab = (x0, x1, top, bottom, lean = 0) =>
  smooth([[x0, top + 2], [x0 + 6, top], [(x0 + x1) / 2, top - 1.5 + lean], [x1 - 6, top + 1], [x1, top + 3], [x1, bottom - 2], [x1 - 6, bottom], [(x0 + x1) / 2, bottom + 1], [x0 + 6, bottom], [x0, bottom - 2]], { tension: 0.4 });
const leg = (x, top, foot, w) => smooth([[x - w / 2, top], [x + w / 2, top], [x + w / 2 + 1, foot], [x - w / 2 - 1, foot]], { tension: 0.2 });

// shadow on the lawn: long, to the right (late afternoon)
const benchShadow = smooth([[BL + 30, GROUND - 6], [300, GROUND - 14], [BR + 60, GROUND - 12], [640, GROUND - 6], [640, GROUND + 14], [BR + 40, GROUND + 18], [300, GROUND + 14], [BL + 20, GROUND + 6]], { tension: 0.7 });
const k = (v) => v * S; // bench heights follow the characters' scale
const backLegs = leg(BL + 44, SEAT - 4, GROUND - k(22), 13) + leg(BR - 44, SEAT - 4, GROUND - k(22), 13);
const backPosts = leg(BL + 30, SEAT - k(132), SEAT, 15) + leg(BR - 30, SEAT - k(132), SEAT, 15);
const backSlats = slab(BL + 8, BR - 8, SEAT - k(126), SEAT - k(102), 1) + slab(BL + 8, BR - 8, SEAT - k(82), SEAT - k(60), -1);
const seatTop = slab(BL - 4, BR + 4, SEAT - k(12), SEAT + 2);
const seatFront = slab(BL - 2, BR + 2, SEAT + 1, SEAT + k(20));
const frontLegs = leg(BL + 22, SEAT + k(16), GROUND - 6, 18) + leg(BR - 22, SEAT + k(16), GROUND - 6, 18);
const mid = [
  `<g opacity="0.5"><path d="${benchShadow}" fill="${C.contact}" opacity="0.45" filter="url(#${P}-soft)"/>${c.hatched(benchShadow, C.contact, 'shade', 0.8)}</g>`,
  wax(
    'bench',
    c.form(backLegs, { ...woodStyle, fill: C.woodShade, shade: C.woodLine, light: null, lw: 1.8, depth: 5, shadeOpacity: 0.3 }) +
      c.form(backPosts, { ...woodStyle, light: null, depth: 6 }) +
      c.form(backSlats, { ...woodStyle, depth: 8, lightDepth: 6 }) +
      c.form(frontLegs, { ...woodStyle, light: null, depth: 7 }) +
      c.form(seatTop, { ...woodStyle, fill: C.woodLight, shade: C.wood, light: C.paper, depth: 4, lightDepth: 5, texOpacity: 0.2 }) +
      c.form(seatFront, { ...woodStyle, depth: 9, lightDepth: 5 }),
  ),
];
// Contact shadows on the seat (clipped to it), falling a little to the right: under the child's hips, the
// seed head and the bird. Grandpa's hips are hidden by his own legs.
c.defs.push(`<clipPath id="${P}-seat"><path d="${seatTop}"/></clipPath>`);
mid.push(
  `<g id="seat-shadows" clip-path="url(#${P}-seat)">` +
    c.contact(KID[0] + 26, SEAT - 3, 58, 7, C.contact, 0.5) +
    c.contact(HEAD[0] + 22, SEAT - 3, 56, 7, C.contact, 0.5) +
    c.contact(BIRD[0] + 8, SEAT - 5, 22, 4, C.contact, 0.45) +
    `</g>`,
);

// ---------- subject: the child, the seed head, grandpa, the bird ----------
const subject = [
  `<g transform="translate(${KID[0]} ${KID[1]}) scale(${S})">` +
    `<!-- from characters/child.svg#pose-sit-eat + expression-happy -->` +
    childPose('sit-eat', { expression: 'happy', c }) +
    `</g>`,
  `<g transform="translate(${HEAD[0]} ${HEAD[1]}) scale(0.8)">` +
    `<!-- from characters/sunflower.svg#pose-seedhead-cut -->` +
    sunflower('seedhead-cut', { c }) +
    `</g>`,
  `<g transform="translate(${GRANDPA[0]} ${GRANDPA[1]}) scale(${S})">` +
    `<!-- from characters/grandpa.svg#pose-sit + expression-chewing -->` +
    grandpaPose('sit', { expression: 'chewing', facing: 'left', crayon: c }) +
    `</g>`,
  `<g transform="translate(${BIRD[0]} ${BIRD[1]}) scale(1.15)">` +
    `<!-- from characters/bird.svg#pose-cock -->` +
    birdPose('cock') +
    `</g>`,
];

// ---------- foreground: grass tufts in the bottom corners ----------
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
    c.form(tuft(26, 802, 62, 2) + tuft(572, 804, 56, 4) + tuft(250, 806, 30, 6, 5), {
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
