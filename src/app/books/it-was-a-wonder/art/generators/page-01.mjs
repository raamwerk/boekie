// Builds art/page-01.svg ("Ik zag twee beren broodjes smeren"): the approved style-sample scene, with the bears from
// bears.mjs (pose 'sit' with spread). Two bears of the same size sit side by side behind a pink table, on lilac
// stools, each spreading a slice of bread that lies flat on the table (brown bear: jam, honey bear: chocolate).
// Run: node src/app/books/it-was-a-wonder/art/generators/page-01.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly } from './scribble.mjs';
import { bearPose } from './bears.mjs';

const OUT = process.argv[2] ?? new URL('../page-01.svg', import.meta.url);
const k = new Scribble('ss', { seed: 11 });
const FLOOR_Y = 660;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p1}"/>`);
// big soft light shapes, cropped by the page edge (never a closed balloon in the middle of the wall)
bg.push(k.flat([[300, -30], [640, -30], [640, 250], [585, 236], [560, 180], [500, 168], [452, 120], [380, 112], [330, 70], [286, 30]], C.p1Light, 'bg-blob-1'));
bg.push(k.flat([[-30, 200], [40, 214], [92, 262], [84, 330], [118, 372], [70, 418], [-30, 410]], C.p1Light, 'bg-blob-2'));
// confetti: lumpy dots and short marker dashes, varied in size and angle
const confetti = [
  [110, 70, 13, C.p1Confetti], [250, 150, 9, C.lemon], [560, 330, 15, C.p1Confetti], [380, 250, 8, C.p1Confetti],
  [40, 120, 10, C.lemon], [300, 50, 7, C.p1Confetti], [520, 470, 9, C.lemon], [190, 260, 7, C.p1Light],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[60, 160, -0.5, 26], [420, 60, 0.6, 22], [330, 360, -0.3, 18], [570, 210, 1.1, 20]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p1Light }));
}
// floor
const floorPts = [[-30, FLOOR_Y + 6], [150, FLOOR_Y - 4], [330, FLOOR_Y + 4], [480, FLOOR_Y - 3], [640, FLOOR_Y + 5], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p1Floor}" d="${smooth(floorPts, true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 2], [140, FLOOR_Y - 6], [300, FLOOR_Y + 1]], { sw: 6 }));
bg.push(k.stroke([[360, FLOOR_Y + 1], [500, FLOOR_Y - 6], [620, FLOOR_Y + 2]], { sw: 6 }));
for (const [x, y, l] of [[40, 720, 40], [520, 745, 36], [290, 785, 44]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p1Contact, wob: 1 }));

// ---------------------------------------------------------------- furniture
const mid = []; // furniture
const subj = []; // bears, bread, knives, jars

// the table: seen from the reader's side, slightly from above: a wide top, a front apron, four legs.
// The bears sit behind it; under the table top you see their dangling legs and the stools.
const T = { bl: [52, 494], br: [548, 494], fr: [588, 614], fl: [12, 614], apron: 28 };
function table() {
  let g = '';
  const fy = T.fl[1] + T.apron - 6;
  const legs = [[T.bl[0] + 20, 706, 20], [T.br[0] - 20, 706, 20], [T.fl[0] + 32, 786, 26], [T.fr[0] - 32, 786, 26]];
  // contact shadows of the legs, then back legs (mostly hidden), then front legs
  for (const [x, y1, w] of legs) g += k.contact(x + 6, y1 + 2, w, w * 0.3, C.p1Contact);
  for (const [x, y1, w] of legs) {
    g += k.part(`table-leg-${x}`, tube([[x, fy], [x + 1, (fy + y1) / 2], [x - 1, y1]], [w, w * 0.92, w * 0.78]), C.pink, { sw: 6, off: 3, shade: C.pinkShade, depth: 7 });
  }
  // apron (front face)
  const ap = roundedPoly([[T.fl[0] - 2, T.fl[1]], [T.fr[0] + 2, T.fr[1]], [T.fr[0] - 4, T.fr[1] + T.apron], [T.fl[0] + 4, T.fl[1] + T.apron]], 6);
  g += k.part('table-apron', ap, C.pinkShade, { sw: 7, off: 4, gap: 'over', shrink: 1 });
  // top
  const top = roundedPoly([T.bl, T.br, T.fr, T.fl], 16);
  g += k.part('table-top', top, C.pink, { sw: 7, off: 6, gap: 'over', shade: C.pinkShade, depth: 6, shrink: 0.98 });
  // polka dots on the top, foreshortened
  for (const [x, y, r] of [[84, 512, 6], [150, 506, 5], [300, 510, 6], [446, 506, 5], [520, 516, 6], [62, 584, 8], [292, 596, 8], [536, 590, 8], [258, 560, 6], [350, 572, 7], [96, 548, 6], [506, 552, 7], [400, 512, 5], [196, 512, 5]]) {
    g += k.flat(blob(k.rnd, x, y, r, r * 0.5, { n: 6, noise: 0.08 }), C.pinkLight);
  }
  // a jam drip running over the front edge
  g += k.part('jam-drip', [[150, 610], [178, 608], [176, 624], [173, 650], [166, 656], [161, 648], [160, 626]], C.jam, { sw: 4, off: 2, gap: 'over', shrink: 1, shade: C.jamShade, depth: 3 });
  return `<g id="table">${g}</g>`;
}

// the same stool for both bears; only the legs show, under the table
function stool(id, x, seatY) {
  let g = k.contact(x + 10, 788, 66, 9, C.p1Contact);
  for (const [lx, w] of [[x - 50, 18], [x + 48, 18]]) {
    g += k.part(`${id}-leg-${lx}`, tube([[lx, seatY + 10], [lx + (lx < x ? -8 : 8), 786]], [w, w * 0.85]), C.lilac, { sw: 6, off: 3, shade: C.lilacShade, depth: 6 });
  }
  g += k.part(`${id}-rung`, tube([[x - 56, 742], [x + 56, 742]], [12, 12]), C.lilacShade, { sw: 5, off: 2 });
  g += k.part(`${id}-seat`, roundedPoly([[x - 72, seatY], [x + 72, seatY], [x + 72, seatY + 20], [x - 72, seatY + 20]], 9), C.lilac, { sw: 7, off: 4, gap: 'over', shade: C.lilacShade, depth: 6, shrink: 1 });
  return `<g id="${id}">${g}</g>`;
}

// ---------------------------------------------------------------- sandwiches and jars
// a slice of bread lying flat: plan shape (u across, v from the back -1 to the front +1), foreshortened
const SLICE = [[-0.95, 0.05], [-1.05, -0.55], [-0.6, -1.05], [0, -0.78], [0.6, -1.05], [1.05, -0.55], [0.95, 0.05], [0.9, 0.95], [0, 1.02], [-0.9, 0.95]];
function slice(name, cx, cy, w, spread, spreadLight, smearDir) {
  const sq = 0.45;
  const P = (u, v) => [cx + u * w, cy + v * w * sq];
  const top = SLICE.map(([u, v]) => P(u, v));
  let g = '';
  g += k.contact(cx + 12, cy + w * sq + 10, w * 1.05, 10, C.pinkShade);
  // thickness: the slice shifted down, in the crust shade
  g += k.flat(top.map(([x, y]) => [x, y + 11]), C.crustShade);
  g += k.part(`${name}-crust`, top, C.crust, { sw: 6, off: 4, gap: 'over', shrink: 1 });
  const crumb = SLICE.map(([u, v]) => P(u * 0.8, v * 0.78 - 0.04));
  g += k.part(`${name}-crumb`, crumb, C.bread, { line: false, shade: C.breadShade, depth: 5, off: 0 });
  // pores in the crumb
  for (const [u, v] of [[-0.55, -0.4], [0.5, 0.45], [-0.35, 0.55], [0.62, -0.45]]) g += k.dot(...P(u, v), 2.6, C.breadShade);
  // the spread: a lumpy patch with smear lines that follow the knife
  const sp = blob(k.rnd, ...P(-0.08 * smearDir, -0.05), w * 0.55, w * sq * 0.58, { n: 10, noise: 0.16 });
  g += k.part(`${name}-spread`, sp, spread, { sw: 3.5, off: 2, gap: 'open', shrink: 1 });
  g += k.stroke([P(-0.45 * smearDir, -0.15), P(-0.1 * smearDir, -0.28), P(0.25 * smearDir, -0.2)], { sw: 4, col: spreadLight, wob: 0.8 });
  g += k.stroke([P(-0.35 * smearDir, 0.22), P(0.05 * smearDir, 0.12)], { sw: 3.5, col: spreadLight, wob: 0.8 });
  return `<g id="${name}">${g}</g>`;
}

function jar(name, cx, by, sc, fill, fillLight, lid, lidShade, mark) {
  const J = (pts) => pts.map(([x, y]) => [cx + x * sc, by + y * sc]);
  let g = k.contact(cx + 8 * sc, by + 3, 40 * sc, 6, C.pinkShade);
  const body = J([[-30, -70], [30, -70], [37, -40], [34, -6], [26, 2], [-26, 2], [-34, -6], [-37, -40]]);
  g += k.part(`${name}-jar`, body, fill, { sw: 5, off: 3, gap: 'over', shade: C.chocShade, depth: 6, light: fillLight });
  g += k.part(`${name}-lid`, J([[-30, -92], [30, -92], [34, -71], [-34, -71]]), lid, { sw: 5, off: 2, shade: lidShade, depth: 4 });
  g += k.flat(blob(k.rnd, cx + 2 * sc, by - 34 * sc, 19 * sc, 16 * sc, { n: 7, noise: 0.06 }), C.cream, `${name}-label`);
  g += mark(cx + 2 * sc, by - 34 * sc);
  return `<g id="${name}">${g}</g>`;
}
const strawberry = (x, y) =>
  k.flat([[x - 8, y - 5], [x, y - 7], [x + 8, y - 5], [x + 5, y + 4], [x, y + 9], [x - 5, y + 4]], C.jam) +
  k.flat([[x - 6, y - 7], [x, y - 11], [x + 6, y - 7], [x, y - 5]], C.p6Floor);
const hazelnut = (x, y) =>
  k.flat([[x - 8, y + 2], [x - 5, y - 6], [x, y - 9], [x + 5, y - 6], [x + 8, y + 2], [x, y + 8]], C.choc) +
  k.flat([[x - 7, y - 4], [x, y - 8], [x + 7, y - 4], [x, y - 2]], C.chocLight);

// ---------------------------------------------------------------- compose
// The reader sits across the table: the two bears side by side behind it, the same size, each with a slice
// lying flat on the table in front of it. Both hold the knife in the paw on the viewer's left. The bears come
// from bears.mjs (pose 'sit' with spread, the approved knife grip); table, stools, slices and jars are the
// style sample's, as approved.
const sliceA = { cx: 172, cy: 566, w: 66 };
const sliceB = { cx: 428, cy: 568, w: 66 };
const KNIFE = -168;

const bearA = bearPose('sit', {
  bear: 'brown', expression: 'concentrating', turn: 0.35, k, layers: true, kickSide: 1,
  spread: { side: -1, tip: [34, -30], hold: [68, -18], angle: KNIFE, colour: C.jam, armClass: 'spread' },
});
const bearB = bearPose('sit', {
  bear: 'honey', expression: 'happy', turn: -0.35, k, layers: true,
  spread: { side: -1, tip: [34, -28], hold: [68, -16], angle: KNIFE, colour: C.choc, armClass: 'spread late' },
});
const at = (x, y, g) => `<g transform="translate(${x} ${y})">${g}</g>`;
const A = (part) => at(172, 596, bearA[part]);
const B = (part) => at(428, 596, bearB[part]);

mid.push(stool('stool-a', 172, 596), stool('stool-b', 428, 596));
subj.push('<!-- from characters/bears.svg#pose-brown-sit + expression-brown-concentrating -->', A('body'));
subj.push('<!-- from characters/bears.svg#pose-honey-sit + expression-honey-happy -->', B('body'), A('legs'), B('legs'));
subj.push(table());
subj.push(slice('slice-a', sliceA.cx, sliceA.cy, sliceA.w, C.jam, C.jamLight, 1));
subj.push(slice('slice-b', sliceB.cx, sliceB.cy, sliceB.w, C.choc, C.chocLight, 1));
// crumbs on the table
for (const [x, y, r, c] of [[292, 600, 4, C.crust], [302, 606, 3, C.crust], [318, 560, 3.5, C.crust], [372, 600, 4, C.choc], [520, 604, 3, C.crust], [344, 590, 3, C.crust]]) subj.push(k.dot(x, y, r, c));
subj.push(A('hold'), B('hold'), A('knifeArm'), B('knifeArm'));
// the jars stand at the front corners, beside each bear's slice
subj.push(jar('jam-jar', 44, 606, 0.72, C.jam, C.jamLight, C.lemon, C.lemonShade, strawberry));
subj.push(jar('choc-jar', 544, 606, 0.72, C.choc, C.chocLight, C.p1Confetti, C.pinkShade, hazelnut));

const style = `
    .spread { transform-box: fill-box; transform-origin: 40% 0%; animation: spread 0.9s ease-in-out infinite alternate; }
    .late { animation-delay: -0.45s; }
    .kick { transform-box: fill-box; transform-origin: 50% 0%; animation: kick 1.3s ease-in-out infinite alternate; }
    @keyframes spread { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
    @keyframes kick { from { transform: rotate(-8deg); } to { transform: rotate(10deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${mid.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
