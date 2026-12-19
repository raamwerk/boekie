// Builds page-01.svg: "Opa zwaait bij het hekje van zijn tuin. Het kind loopt naar hem toe."
// Wide shot: the picket fence with its little gate across the page, grandpa behind the gate waving (facing left),
// the child walking in from the left along a sandy path towards him. Text zone: top (y 40-260), sky only.
// Run: node src/app/books/grandpa-garden/art/generators/page-01.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, leaf, tube, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { childPose } from './child.mjs';
import { grandpaPose } from './grandpa.mjs';

const OUT = process.argv[2] ?? new URL('../page-01.svg', import.meta.url);
const P = 'p1';
const c = new Crayon(P);
c.defs.push(
  waxFilter(`${P}-wax`),
  ...paperDefs(`${P}-paper`),
  `<linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.55" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);
const wax = (id, body) => `<g id="${id}" filter="url(#${P}-wax)">${body}</g>`;

// Placement (see characters/manifest.md): both at the same scale.
const S = 0.88;
const GRANDPA = [432, 652]; // behind the gate
const KID = [208, 746]; // on the path, outside the fence
const FENCE_TOP = 548;
const FENCE_FOOT = 664;
const GATE = [356, 488]; // gate posts (centres)

// ---------- background: sky, sun, far trees and hedge, the garden behind the fence ----------
const bg = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 492], [430, 486], [220, 494], [-20, 488]], { tension: 0.4 });
bg.push(
  wax(
    'sky',
    `<path d="${skyD}" fill="url(#${P}-sky)"/>` + c.hatched(skyD, C.skyStroke, 'sky', 0.3),
  ),
);

// The sun, cropped by the top-left corner (the light comes from there). Its rays run along the page edges,
// clear of the text, which starts at about (48, 42).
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

// Far tree crowns: lumpy, blue-green, no outline.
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
const farTrees = crown(78, 470, 120, 96, 3) + crown(560, 476, 92, 72, 6);
const hr = rng(9);
const hedgeTop = [];
for (let x = -40; x < 660; x += 40 + hr() * 26) hedgeTop.push([x, 470 + hr() * 18], [x + 22, 484 + hr() * 8]);
const hedgeD = smooth([...hedgeTop, [680, 560], [-60, 560]], { tension: 0.85 });
bg.push(
  wax(
    'far',
    c.form(farTrees, { fill: C.far, shade: C.farShade, depth: 16, shadeOpacity: 0.4, texOpacity: 0.25 }) +
      c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.45, texOpacity: 0.3 }),
  ),
);

// The garden lawn behind the fence: paler than the front lawn, and palest towards the hedge.
const gardenD = smooth([[-20, 506], [160, 500], [340, 506], [500, 498], [620, 504], [620, 700], [-20, 700]], { tension: 0.5 });
const gardenFarD = smooth([[-20, 506], [160, 500], [340, 506], [500, 498], [620, 504], [620, 540], [-20, 544]], { tension: 0.5 });
bg.push(
  wax(
    'garden',
    `<path d="${gardenD}" fill="${C.grass}"/>` +
      c.hatched(gardenD, C.grassShade, 'sparse', 0.25) +
      c.hatched(gardenD, C.grassLight, 'light', 0.35) +
      c.hatched(gardenFarD, C.grassLight, 'light', 0.6),
  ),
);

// ---------- midground: the fence with its gate, the lawn and path in front of it ----------
const mid = [];
const fenceShapes = []; // everything that hides grandpa: also used for his mask
const woodStyle = { fill: C.wood, shade: C.woodShade, light: C.woodLight, line: C.woodLine, lw: 1.9, depth: 8, shadeOpacity: 0.4, texOpacity: 0.25 };

// rails (behind the pickets), left and right of the gate
const rails = [
  tube([[-20, 582], [GATE[0], 579]], 11), tube([[-20, 630], [GATE[0], 628]], 11),
  tube([[GATE[1], 580], [620, 584]], 11), tube([[GATE[1], 628], [620, 632]], 11),
];
// the gate's own frame: top and bottom rail and a brace from the hinge foot (left) to the latch top (right)
const gateFrame = [
  tube([[GATE[0] + 8, 574], [GATE[1] - 8, 574]], 11),
  tube([[GATE[0] + 8, 634], [GATE[1] - 8, 634]], 11),
  tube([[GATE[0] + 16, 630], [GATE[1] - 16, 578]], 10),
];
const picket = (x, top, w, lean, foot = FENCE_FOOT) =>
  smooth(
    [[x - w + lean, top + 13], [x - w * 0.5 + lean, top + 3], [x + lean, top - 3], [x + w * 0.5 + lean, top + 3], [x + w + lean, top + 13],
      [x + w, foot], [x - w, foot]],
    { tension: 0.55 },
  );
const fr = rng(4);
const pickets = [];
for (let x = 14; x < 620; x += 41 + fr() * 4) {
  if (x > GATE[0] - 26 && x < GATE[1] + 26) continue;
  pickets.push(picket(x, FENCE_TOP + fr() * 10, 11 + fr() * 1.6, (fr() - 0.5) * 4));
}
// gate pickets: their tops rise in a gentle arch, so the gate reads as a gate
const gatePickets = [];
const gn = 3;
for (let i = 0; i < gn; i++) {
  const x = GATE[0] + 31 + (i * (GATE[1] - GATE[0] - 62)) / (gn - 1);
  const t = (i + 0.5) / gn;
  gatePickets.push(picket(x, FENCE_TOP - 6 - Math.sin(Math.PI * t) * 16, 9.5, (fr() - 0.5) * 2, 646));
}
// gate posts: taller than the pickets, with a rounded cap
const post = (x) => smooth([[x - 13, 662], [x - 13, 528], [x - 10, 518], [x, 513], [x + 10, 518], [x + 13, 528], [x + 13, 662]], { tension: 0.4 });
const posts = [post(GATE[0]), post(GATE[1])];
const latch = smooth([[GATE[1] - 30, 598], [GATE[1] - 14, 596], [GATE[1] - 14, 606], [GATE[1] - 30, 607]], { tension: 0.3 });
fenceShapes.push(...rails, ...gateFrame, ...pickets, ...gatePickets, ...posts);

mid.push(
  wax(
    'fence',
    c.form(rails.join(''), { ...woodStyle, light: null, depth: 5 }) +
      `<g id="gate">` +
      c.form(gatePickets.join(''), woodStyle) +
      c.form(gateFrame.join(''), { ...woodStyle, light: null, depth: 5 }) +
      c.form(latch, { fill: C.woodShade, shade: C.woodLine, line: C.woodLine, lw: 1.4, depth: 3, texOpacity: 0 }) +
      `</g>` +
      c.form(pickets.join(''), woodStyle) +
      c.form(posts.join(''), { ...woodStyle, depth: 10, lightDepth: 10 }),
  ),
);

// The lawn outside the fence and the sandy path from the lower left to the gate.
const lawnD = smooth([[-20, 652], [120, 648], [260, 654], [420, 646], [620, 652], [620, 820], [-20, 820]], { tension: 0.5 });
const lawnNearD = smooth([[-20, 742], [160, 736], [330, 750], [480, 740], [620, 746], [620, 820], [-20, 820]], { tension: 0.5 });
const occlusionD = smooth([[-20, 650], [300, 646], [620, 650], [620, 670], [300, 666], [-20, 672]], { tension: 0.5 });
const pathD = smooth(
  [[GATE[0] + 18, 654], [GATE[1] - 18, 653], [GATE[1] - 22, 668], [420, 694], [350, 724], [280, 760], [230, 820], [20, 820], [90, 772], [190, 718], [290, 680], [GATE[0] + 10, 664]],
  { tension: 0.75 },
);
fenceShapes.push(lawnD);
mid.push(
  wax(
    'lawn',
    `<path d="${lawnD}" fill="${C.grass}"/>` +
      c.hatched(lawnD, C.grassShade, 'tex', 0.3) +
      c.hatched(lawnNearD, C.grassShade, 'shade', 0.35) +
      c.hatched(occlusionD, C.grassShade, 'shade', 0.5) +
      c.form(pathD, { fill: C.sand, shade: C.sandShade, light: C.paper, depth: 9, lightDepth: 12, shadeOpacity: 0.5, texOpacity: 0.35 }),
  ),
);

// ---------- subject: grandpa behind the gate, the child on the path ----------
// Grandpa stands behind the fence: a mask cuts him off where the fence and the front lawn are (with a margin for
// the crayon wobble), so his legs only show between the pickets.
c.defs.push(
  `<mask id="${P}-behind-fence" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="800"><rect width="600" height="800" fill="#fff"/>` +
    `<g fill="#000" stroke="#000" stroke-width="4" stroke-linejoin="round">${fenceShapes.map((d) => `<path d="${d}"/>`).join('')}</g></mask>`,
);
const subject = [
  `<g mask="url(#${P}-behind-fence)"><g transform="translate(${GRANDPA[0]} ${GRANDPA[1]}) scale(${S})">` +
    `<!-- from characters/grandpa.svg#pose-wave + expression-smile -->` +
    grandpaPose('wave', { expression: 'smile', facing: 'left', crayon: c }) +
    `</g></g>`,
  `<g transform="translate(${KID[0]} ${KID[1]}) scale(${S})">` +
    `<!-- from characters/child.svg#pose-walk + expression-happy -->` +
    childPose('walk', { expression: 'happy', c }) +
    `</g>`,
];

// ---------- foreground: grass tufts in the bottom corners and at the fence foot ----------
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
    c.form(tuft(30, 800, 66, 1) + tuft(560, 802, 60, 3) + tuft(504, 806, 40, 5, 5), {
      fill: C.grass, shade: C.grassShade, light: C.grassLight, line: C.grassLine, lw: 2, depth: 6,
    }) +
      c.form(tuft(60, 668, 24, 7, 5) + tuft(318, 672, 20, 8, 5) + tuft(560, 668, 26, 9, 5), {
        fill: C.grass, shade: C.grassShade, line: C.grassLine, lw: 1.6, depth: 4, texOpacity: 0,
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
