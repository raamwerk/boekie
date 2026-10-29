// Builds page-02.svg: "Twee handen leggen een piepklein zaadje in een kuiltje in de aarde."
// A close-up of the dug bed: the soil fills the lower two thirds, a small hole sits near the left third, the child's
// small hand (striped sleeve, from the left) lays the seed in it and opa's big hand (orange-red cuff, from the right)
// steadies the soil beside it. Text sits at the top (y 40-260) on light sky.
// Run: node src/app/books/grandpa-garden/art/generators/page-02.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, tube, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { opaHand } from './opa.mjs';
import { sunflower } from './sunflower.mjs';

const OUT = process.argv[2] ?? new URL('../page-02.svg', import.meta.url);
const c = new Crayon('p2');
c.defs.push(
  waxFilter('p2-wax'),
  waxFilter('p2-wax-child', { region: [-20, 340, 380, 290], wobble: 1.6, tooth: 0.4, seed: 5 }),
  ...paperDefs('p2-paper'),
  `<linearGradient id="p2-sky" x1="0" y1="0" x2="0" y2="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.6" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);

// ---------- key points ----------
const HOLE = [250, 598]; // centre of the hole's opening
const SEED = [242, 560]; // the seed, pinched by the child just above the hole
const OPA = [340, 596]; // opa's fingertips on the soil at the hole's right rim (opaHand origin)
const OPA_SIZE = 4;
const OPA_ANGLE = 230; // fingers down-left, the arm comes in from the upper right (below the text zone)
const DEG = Math.PI / 180;
const add = ([x, y], [dx, dy]) => [x + dx, y + dy];
const mul = ([x, y], k) => [x * k, y * k];

/** Closed shapes wound the same way as tube(), so merged multi-part forms never cut holes (as in child.mjs). */
const windTubeWay = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  return a > 0 ? [...pts].reverse() : pts;
};

/** A soft hatched cast shadow on the soil (contact colour). */
const cast = (d, opacity) =>
  `<g opacity="${opacity}"><path d="${d}" fill="${C.contact}" opacity="0.55" filter="url(#p2-soft)"/>${c.hatched(d, C.contact, 'shade')}</g>`;

// ---------- background: sky, far hedge, a strip of lawn ----------
const background = [paperBase(C.paper)];
const skyD = 'M-20 -20H620V340H-20Z';
background.push(`<g filter="url(#p2-wax)"><path d="${skyD}" fill="url(#p2-sky)"/>${c.hatched(skyD, C.skyStroke, 'sky', 0.3)}</g>`);

const hr = rng(12);
const hedgeTop = [];
for (let x = -40; x < 660; x += 40 + hr() * 34) hedgeTop.push([x, 268 + hr() * 16], [x + 22, 282 + hr() * 8]);
const hedgeD = smooth([...hedgeTop, [680, 360], [-60, 360]], { tension: 0.9 });
background.push(`<g id="far-hedge" filter="url(#p2-wax)">${c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 12, shadeOpacity: 0.4, texOpacity: 0.3 })}</g>`);

const lawnD = smooth([[-30, 302], [150, 299], [330, 304], [480, 300], [630, 302], [630, 360], [-30, 360]], { tension: 0.5 });
background.push(
  `<g id="lawn" filter="url(#p2-wax)">` +
    c.form(lawnD, { fill: C.grass, shade: null, texOpacity: 0.25, tex: C.grassShade }) +
    c.hatched(lawnD, C.grassLight, 'sparse', 0.6) +
    `</g>`,
);

// ---------- midground: the dug bed, clods, crumbs, pebbles, the hole, cast shadows ----------
const mid = [];
// the back edge of the bed: small heaped lumps
const br = rng(31);
const edge = [];
for (let x = -40; x < 660; x += 26 + br() * 22) edge.push([x, 318 + br() * 6], [x + 13, 310 + br() * 6]);
const soilD = smooth([...edge, [660, 820], [-60, 820]], { tension: 0.8 });
mid.push(
  `<g id="bed" filter="url(#p2-wax)">` +
    c.form(soilD, { fill: C.soil, shade: null, line: C.soilLine, lw: 2, texOpacity: 0.35 }) +
    // the far part of the bed catches more light and haze, the near part is deeper in colour
    c.hatched('M-20 300H620V400C460 410 140 404 -20 412Z', C.soilLight, 'sparse', 0.55) +
    c.hatched('M-20 690C160 700 420 684 620 694V820H-20Z', C.soilShade, 'sparse', 0.35) +
    `</g>`,
);

// clods: lumpy, flattened by the perspective, bigger towards the viewer, kept off the hole.
// Far clods have no outline and little contrast; near ones get the full crayon treatment.
const cr = rng(7);
const farClods = [];
const nearClods = [];
for (let i = 0; i < 52; i++) {
  const y = 336 + Math.pow(cr(), 0.8) * 460;
  const x = -20 + cr() * 640;
  if (Math.hypot((x - HOLE[0]) / 1.7, y - HOLE[1]) < 78) continue;
  const k = (y - 300) / 500;
  const rx = 4 + k * 20 + cr() * 9 * (0.3 + k);
  const d = roundForm(x, y, rx, rx * (0.48 + cr() * 0.18), { n: 7, wobble: 0.3, seed: i + 3, rotate: (cr() - 0.5) * 0.5 });
  (y < 470 ? farClods : nearClods).push(d);
}
mid.push(
  `<g id="clods" filter="url(#p2-wax)">` +
    c.form(farClods.join(''), { fill: C.soil, shade: C.soilShade, line: null, depth: 4, shadeOpacity: 0.45, texOpacity: 0.25 }) +
    c.form(nearClods.join(''), { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 1.8, depth: 6, lightDepth: 5, shadeOpacity: 0.55 }) +
    `</g>`,
);
// crumbs: tiny dark specks, denser around the hole
const crumbs = [];
const kr = rng(19);
for (let i = 0; i < 120; i++) {
  const near = i < 50;
  const x = near ? HOLE[0] + (kr() - 0.5) * 220 : kr() * 600;
  const y = near ? HOLE[1] + (kr() - 0.5) * 110 : 330 + kr() * 470;
  const s = 1.2 + kr() * 2.2 + (y - 300) / 200;
  crumbs.push(roundForm(x, y, s, s * 0.7, { n: 5, wobble: 0.2, seed: i }));
}
mid.push(`<g id="crumbs" filter="url(#p2-wax)"><path d="${crumbs.join('')}" fill="${C.soilLine}" opacity="0.7"/></g>`);
// a few pebbles
const pebbles = [[86, 690, 15], [520, 470, 10], [452, 742, 13], [140, 420, 7]].map(([x, y, s], i) =>
  roundForm(x, y, s, s * 0.62, { n: 7, wobble: 0.1, seed: 40 + i, rotate: 0.3 }),
);
mid.push(
  `<g id="pebbles" filter="url(#p2-wax)">` +
    c.form(pebbles.join(''), { fill: C.sand, shade: C.sandShade, line: C.soilLine, lw: 1.6, depth: 5, texOpacity: 0.3 }) +
    `</g>`,
);

// the hole: a heaped rim of loose soil, a dark opening, the far inner wall lit on the right (light from the upper left)
const [hx, hy] = HOLE;
const HS = 1.3;
const at = (pts) => pts.map(([x, y]) => [hx + x * HS, hy + y * HS]);
const rimD = smooth(at([[-84, 4], [-74, -18], [-40, -32], [0, -36], [44, -31], [76, -16], [88, 2], [72, 22], [30, 33], [-24, 34], [-66, 24]]), { tension: 0.9 });
const openD = smooth(at([[-46, 2], [-32, -13], [0, -18], [34, -14], [48, 0], [32, 13], [0, 17], [-32, 13]]), { tension: 0.9 });
const wallD = smooth(at([[-14, -15], [14, -15], [36, -9], [46, 1], [38, 6], [22, -2], [0, -6], [-16, -9]]), { tension: 0.9 });
const deepD = smooth(at([[-38, 4], [-22, -6], [0, -4], [14, 4], [6, 12], [-20, 12]]), { tension: 0.9 });
// the dug-out soil lies heaped round the opening in loose lumps, more at the back; front lumps overlap the lip
const lr = rng(53);
const backLumps = [];
const frontLumps = [];
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2 + (lr() - 0.5) * 0.5;
  const behind = Math.sin(a) < 0.15;
  if (!behind && lr() < 0.3) continue; // gaps in the front lip
  const heap = behind && Math.cos(a) > 0.2 ? 7 : 0; // most of the dug soil was thrown to the back right
  const size = (behind ? 12 : 8) + heap + lr() * 11;
  const [lx, ly] = at([[Math.cos(a) * (60 + lr() * 18 + heap), Math.sin(a) * (24 + lr() * 8) + (behind ? -4 - heap : 4)]])[0];
  (behind ? backLumps : frontLumps).push([ly, roundForm(lx, ly, size, size * (0.55 + lr() * 0.15), { n: 7, wobble: 0.22, seed: 60 + i, rotate: lr() })]);
}
const lumpStyle = { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 1.9, depth: 6, lightDepth: 6, shadeOpacity: 0.55 };
// each lump is its own form, drawn back to front, so overlapping lumps hide each other's outlines
const lumps = (list) => list.sort((a, b) => a[0] - b[0]).map(([, d]) => c.form(d, lumpStyle)).join('');
mid.push(
  `<g id="hole" filter="url(#p2-wax)">` +
    c.form(rimD, { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: null, depth: 12, lightDepth: 14, shadeOpacity: 0.45 }) +
    lumps(backLumps) +
    c.form(openD, { fill: C.soilShade, shade: null, line: C.soilLine, lw: 2.2, texOpacity: 0.45, tex: C.soilLine }) +
    c.form(wallD, { fill: C.soil, shade: null, line: null, texOpacity: 0.3 }) +
    c.hatched(wallD, C.soilLight, 'light', 0.7) +
    `<path d="${deepD}" fill="${C.soilLine}" opacity="0.6" filter="url(#p2-soft)"/>` +
    lumps(frontLumps) +
    `</g>`,
);

// cast shadows of the arms on the soil (light from the upper left: they fall to the lower right)
const back = [-Math.sin(OPA_ANGLE * DEG), Math.cos(OPA_ANGLE * DEG)];
const opaAt = (k, lift) => add(add(OPA, mul(back, k)), [lift * 0.35, lift * 0.8]);
mid.push(
  cast(tube([opaAt(-4, 0), opaAt(60, 14), opaAt(160, 34), opaAt(420, 60)], [20, 56, 64, 92]), 0.42),
  c.contact(OPA[0] - 2, OPA[1] + 4, 20, 6, C.contact, 0.5),
);

// ---------- subject: the child's hand with the seed, opa's hand ----------
// The child's hand at close-up size: the child's construction (arm and hand one form, short striped sleeve) and
// colours from child.mjs, drawn at real size so the strokes keep the book's scale.
function childHand() {
  const K = 1.3; // the hand's drawing size (its shape is designed at 1)
  const dir = [Math.cos(32 * DEG), Math.sin(32 * DEG)]; // along the hand, towards the fingertips
  const nrm = [-dir[1], dir[0]]; // across the hand; + is the thumb side (lower, towards the viewer)
  const W = add(add(SEED, mul(dir, -52 * K)), mul(nrm, -17 * K)); // wrist
  const H = ([u, v]) => add(add(W, mul(dir, u * K)), mul(nrm, v * K));
  const fore = [Math.cos(22 * DEG), Math.sin(22 * DEG)];
  const E = add(W, mul(fore, -84)); // elbow
  const up = [Math.cos(28 * DEG), Math.sin(28 * DEG)];
  const S0 = add(E, mul(up, -112)); // shoulder, off the page
  const skin = { fill: C.skin, shade: C.skinShade, light: C.skinLight, line: C.skinLine, lw: 2.4, depth: 11, lightDepth: 11, shadeOpacity: 0.5 };
  const out = [];
  // the index finger, curled down to the seed, behind the back of the hand
  out.push(c.form(tube([[24, -6], [37, -2], [46, 5], [49, 13]].map(H), [13, 12, 11, 10].map((w) => w * K)), { ...skin, depth: 7, light: null }));
  // arm and the back of the hand (fingers curled under) as one form
  const backOfHand = smooth(windTubeWay([[-2, -15], [12, -17], [24, -16.5], [33, -12.5], [38, -5], [36.5, 2], [31, 7], [22, 12], [10, 14], [-2, 14]].map(H)), { tension: 0.85 });
  out.push(
    c.form(tube([S0, E, add(W, mul(dir, 4))], [46, 40, 34]) + backOfHand, {
      ...skin,
      extra:
        c.line(smooth([[27, -14], [33, -9], [35, -3]].map(H), { closed: false }), C.skinLine, 1.8, ' opacity="0.7"') +
        c.line(smooth([[22, -8], [28, -4], [29, 1]].map(H), { closed: false }), C.skinLine, 1.6, ' opacity="0.6"'),
    }),
  );
  // the thumb, in front
  out.push(c.form(tube([[5, 10], [20, 16], [33, 19], [44, 18]].map(H), [16, 14, 12, 11].map((w) => w * K)), { ...skin, depth: 8, light: null }));
  // the seed between the thumb and the index finger
  const [sx, sy] = H([52, 17]);
  out.push(`<!-- from characters/sunflower.svg#pose-seed --><g transform="translate(${r(sx)} ${r(sy)})">${sunflower('seed', { size: 24, c, id: 'seed' })}</g>`);
  // short sleeve at the page edge: blue with cream stripes running round it
  const sleeveAxis = [add(S0, mul(up, -100)), S0, add(S0, mul(up, 34))];
  const sN = [-up[1], up[0]];
  const bands = [];
  for (let t = -96; t < 40; t += 30) {
    const p = add(S0, mul(up, t));
    const q = (k, w) => add(add(p, mul(up, w)), mul(sN, k));
    const pts = [q(-44, 0), q(0, -5), q(44, 0), q(44, 13), q(0, 8), q(-44, 13)].map(([x, y]) => `${r(x)} ${r(y)}`);
    bands.push(`M${pts[0]}Q${pts[1]} ${pts[2]}L${pts[3]}Q${pts[4]} ${pts[5]}Z`);
  }
  const hem = sleeveAxis[2];
  out.push(
    c.form(tube(sleeveAxis, [70, 70, 64], { capEnd: 0.15 }), {
      fill: C.shirt, shade: C.shirtShade, line: C.shirtLine, lw: 2.6, depth: 13, shadeOpacity: 0.45,
      under: `<path d="${bands.join('')}" fill="${C.stripe}"/>`,
      extra: c.line(smooth([add(add(hem, mul(sN, -28)), mul(up, -5)), add(hem, mul(up, -9)), add(add(hem, mul(sN, 28)), mul(up, -6))], { closed: false }), C.shirtLine, 1.8, ' opacity="0.6"'),
    }),
  );
  return { svg: `<g id="child-hand" filter="url(#p2-wax-child)">${out.join('')}</g>`, W, E };
}
const child = childHand();
// the child's hand floats above the soil: its shadow falls a little lower right, apart from the hand
mid.push(cast(tube([add(child.E, [20, 46]), add(child.W, [18, 40]), add(SEED, [12, 34])], [40, 34, 20]), 0.32));

const subject = [
  `<!-- from characters/opa.svg#hand-place (seed: false) --><g transform="translate(${OPA[0]} ${OPA[1]})">${opaHand('place', { id: 'opa-hand', crayon: c, size: OPA_SIZE, angle: OPA_ANGLE, seed: false })}</g>`,
  `<!-- the child's hand: drawn at close-up size from characters/child.svg (construction and colours) -->${child.svg}`,
];

// ---------- foreground: a few big clods at the bottom edge ----------
const fgClods = [roundForm(30, 806, 58, 30, { n: 8, wobble: 0.1, seed: 2 }), roundForm(560, 800, 70, 34, { n: 8, wobble: 0.1, seed: 5, rotate: 0.2 })];
const fg = [
  `<g id="near-clods" filter="url(#p2-wax)">${c.form(fgClods.join(''), { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 2.2, depth: 12, lightDepth: 10 })}</g>`,
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
<g id="background">${background.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${fg.join('')}</g>
<g id="texture">${paper('p2-paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
