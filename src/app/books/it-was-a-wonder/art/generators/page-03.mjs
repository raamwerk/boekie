// Builds page-03.svg: "Ik zag twee haaien broekjes naaien". The reader sits across a wide aqua table; the periwinkle
// shark and the lilac shark sit side by side behind it on two tangerine stools (both turned the same way, the
// approved `sit` pose with `sew`), WITHOUT trousers (they wear the pairs they sew on page 6). Each pulls a needle and
// a thread through its own big pair of trousers lying flat on the table: the periwinkle shark's are tomato red with
// cream dots (yellow thread), the lilac shark's sunny yellow with cobalt stripes (red thread). Two spools of thread
// lie at the left end of the table.
// Run: node src/app/books/it-was-a-wonder/art/generators/page-03.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly, scalePts, r1 } from './scribble.mjs';
import { sharkPose } from './sharks.mjs';

const OUT = process.argv[2] ?? new URL('../page-03.svg', import.meta.url);
const k = new Scribble('p3', { seed: 33 });
const FLOOR_Y = 660;
const S = 0.7; // both sharks at the same scale (manifest: 0.7..1.2)
const SEAT_Y = 525; // seat tops
const SHARKS = [
  { shark: 'peri', x: 184, armClass: 'sew', pants: 'A', thread: C.pantsB },
  { shark: 'lilac', x: 380, armClass: 'sew late', pants: 'B', thread: C.jam },
];
// local shark point -> page
const PX = (sh, lx) => sh.x + lx * S;
const PY = (ly) => SEAT_Y + ly * S;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p3}"/>`);
// the big light shape behind the sharks' heads (the lilac shark needs the lighter pink behind it), cropped by the edges
bg.push(k.flat([[-40, 150], [60, 132], [150, 150], [250, 118], [350, 138], [452, 112], [540, 138], [640, 124], [640, 700], [-40, 700]], C.p3Light, 'bg-blob-1'));
// a smaller one in the top right corner, and a low one on the left
bg.push(k.flat([[430, -30], [640, -30], [640, 70], [590, 74], [552, 52], [500, 58], [462, 34]], C.p3Light, 'bg-blob-2'));
bg.push(k.flat([[-40, 20], [70, 8], [120, 40], [96, 86], [20, 96], [-40, 80]], C.p3Light, 'bg-blob-3'));
// confetti: lumpy dots in lemon and light aqua, short dashes in the light pink
const confetti = [
  [64, 190, 11, C.lemon], [330, 74, 8, C.aquaLight], [516, 200, 13, C.lemon], [250, 36, 9, C.lemon], [560, 120, 9, C.aquaLight],
  [140, 60, 7, C.aquaLight], [30, 292, 8, C.aquaLight], [572, 300, 8, C.lemon], [462, 60, 7, C.lemon], [356, 152, 6, C.aquaLight],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[200, 90, -0.4, 24], [430, 150, 0.6, 20], [90, 130, 0.9, 18], [560, 250, -0.5, 22]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p3Light }));
}
// floor
const floorPts = [[-30, FLOOR_Y + 4], [150, FLOOR_Y - 4], [330, FLOOR_Y + 5], [480, FLOOR_Y - 3], [640, FLOOR_Y + 4], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p3Floor}" d="${smooth(floorPts, true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 1], [150, FLOOR_Y - 6], [300, FLOOR_Y + 2]], { sw: 6 }));
bg.push(k.stroke([[360, FLOOR_Y + 2], [500, FLOOR_Y - 5], [620, FLOOR_Y + 1]], { sw: 6 }));
for (const [x, y, l] of [[56, 722, 40], [520, 770, 36], [300, 786, 44]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p3Contact, wob: 1 }));

// ---------------------------------------------------------------- furniture
const mid = []; // stools and the back legs of the table
const subj = []; // sharks, table, work

// the table: seen from the reader's side, slightly from above, with a deep top for the big trousers. The sharks'
// flippers rest on it at about page y 400..415 (local -160..-180), so its back edge sits at y 346 and its front edge
// at y 482 (just above the sharks' thighs).
const TB = 346; // back edge
const TF = 482; // front edge
const T = { bl: [14, TB], br: [586, TB], fr: [618, TF], fl: [-18, TF], apron: 15 };

function tableLegs() {
  let g = '';
  // back legs (mostly hidden behind the stools and the sharks)
  for (const x of [66, 534]) {
    g += k.contact(x + 6, 716, 24, 7, C.p3Contact);
    g += k.part(`table-back-leg-${x}`, tube([[x, TF - 20], [x + 1, 600], [x, 712]], [20, 18, 16]), C.aqua, { sw: 6, off: 3, shade: C.aquaShade, depth: 6 });
  }
  return `<g id="table-back-legs">${g}</g>`;
}
function tableFront() {
  let g = '';
  const fy = TF + T.apron - 4;
  for (const x of [16, 592]) {
    g += k.contact(x + 8, 758, 28, 8, C.p3Contact);
    g += k.part(`table-leg-${x}`, tube([[x, fy], [x + 1, 620], [x - 1, 754]], [26, 24, 21]), C.aqua, { sw: 6, off: 3, shade: C.aquaShade, depth: 7 });
  }
  const ap = roundedPoly([[T.fl[0] - 2, T.fl[1]], [T.fr[0] + 2, T.fr[1]], [T.fr[0] - 4, T.fr[1] + T.apron], [T.fl[0] + 4, T.fl[1] + T.apron]], 5);
  g += k.part('table-apron', ap, C.aquaShade, { sw: 7, off: 3, gap: 'over', shrink: 1 });
  const top = roundedPoly([T.bl, T.br, T.fr, T.fl], 14);
  g += k.part('table-top', top, C.aqua, { sw: 7, off: 5, gap: 'over', shade: C.aquaShade, depth: 5, shrink: 0.985 });
  // polka dots, foreshortened
  for (const [x, y, r] of [[34, 372, 6], [196, 368, 5], [200, 446, 6], [404, 362, 6], [406, 426, 5], [330, 472, 6], [150, 474, 6], [30, 458, 7], [596, 368, 6], [596, 440, 6], [262, 352, 5], [454, 476, 5], [100, 366, 5]]) {
    g += k.flat(blob(k.rnd, x, y, r, r * 0.55, { n: 6, noise: 0.08 }), C.aquaLight);
  }
  return `<g id="table">${g}</g>`;
}

// the same stool for both sharks (only the legs and the seat show under the table)
function stool(id, x) {
  let g = k.contact(x + 10, 746, 74, 9, C.p3Contact);
  for (const [lx, w] of [[x - 62, 18], [x + 62, 18]]) {
    g += k.part(`${id}-leg-${lx}`, tube([[lx, SEAT_Y + 10], [lx + (lx < x ? -7 : 7), 744]], [w, w * 0.85]), C.tangerine, { sw: 6, off: 3, shade: C.tangerineShade, depth: 6 });
  }
  g += k.part(`${id}-rung`, tube([[x - 68, 682], [x + 68, 682]], [11, 11]), C.tangerineShade, { sw: 5, off: 2 });
  g += k.part(`${id}-seat`, roundedPoly([[x - 88, SEAT_Y], [x + 88, SEAT_Y], [x + 85, SEAT_Y + 19], [x - 85, SEAT_Y + 19]], 8), C.tangerineLight, { sw: 7, off: 4, gap: 'over', shade: C.tangerine, depth: 6, shrink: 1 });
  return `<g id="${id}">${g}</g>`;
}

// ---------------------------------------------------------------- trousers and thread
// A pair of trousers lying flat on the table, seen from slightly above: waist at the back, the legs towards the
// reader. (cx, cy): centre; sc: size; kind: 'A' (tomato, cream dots) or 'B' (sunny yellow, cobalt stripes); thread:
// the colour of the stitches. The right leg's seam is sewn, the left one is half sewn with the chalk line still to go.
const PANTS = {
  A: { fill: C.pantsA, shade: C.pantsAShade, light: C.pantsALight },
  B: { fill: C.pantsB, shade: C.pantsBShade, light: C.pantsBLight },
};
const SHAPE = [[-54, -35], [54, -35], [61, 36], [10, 39], [4, 4], [-4, 39], [-59, 36]];
function trousers(id, cx, cy, sc, kind, thread) {
  const col = PANTS[kind];
  const P = (pts) => pts.map(([x, y]) => [cx + x * sc, cy + y * sc]);
  let g = k.contact(cx + 10, cy + 40 * sc, 62 * sc, 7 * sc, C.aquaShade);
  g += k.part(`${id}-cloth`, P(roundedPoly(SHAPE, 6)), col.fill, { sw: 6, off: 2.5, gap: 'over', shade: col.shade, depth: 7 * sc, shrink: 1 });
  // the pattern, clipped to the cloth (a little inside its line)
  const inner = scalePts(P(roundedPoly(SHAPE, 6)), cx, cy, 0.95);
  k.defs.push(`<clipPath id="${id}-clip"><path d="${smooth(inner, true)}"/></clipPath>`);
  let pat = '';
  if (kind === 'A') {
    for (const [y, xs] of [[-17, [-40, -14, 14, 40]], [3, [-50, 50]], [23, [-40, -14, 14, 40]]]) {
      for (const x of xs) pat += k.flat(blob(k.rnd, cx + x * sc, cy + y * sc, 4.6 * sc, 4 * sc, { n: 7, noise: 0.08 }), C.pantsADot);
    }
  } else {
    for (const x of [-44, -15, 15, 44]) {
      const q = P([[x - 3.2, -40], [x + 3.2, -40], [x + 3.6, 44], [x - 3.6, 44]]);
      pat += `<path fill="${C.pantsBStripe}" d="M${q.map(([a, b]) => `${r1(a)} ${r1(b)}`).join('L')}Z"/>`;
    }
  }
  g += `<g clip-path="url(#${id}-clip)">${pat}</g>`;
  // the waistband, and a hem line round each trouser leg
  g += k.part(`${id}-waist`, P(roundedPoly([[-54, -35], [54, -35], [55, -22], [-55, -22]], 3)), col.shade, { sw: 4, off: 0, gap: 'none', shrink: 1 });
  g += k.stroke(P([[10, 26], [36, 28], [60, 26]]), { sw: 3.5, wob: 0.3 }) + k.stroke(P([[-59, 26], [-34, 28], [-5, 28]]), { sw: 3.5, wob: 0.3 });
  // stitches: dashes of thread down the middle of each leg
  const dash = (x, y0, y1) => {
    let s = '';
    for (let y = y0; y < y1 - 2; y += 8) s += k.stroke(P([[x, y], [x + 0.4, Math.min(y + 4.5, y1)]]), { sw: 3.6, col: thread, wob: 0.2 });
    return s;
  };
  g += dash(SEAM, -16, 22);
  g += dash(-SEAM, -16, 4);
  // the chalk line still to sew
  for (let y = 11; y < 24; y += 6) g += k.stroke(P([[-SEAM, y], [-SEAM, y + 2.5]]), { sw: 2.8, col: kind === 'A' ? C.pantsADot : C.pantsBShade, wob: 0.1 });
  return `<g id="${id}">${g}</g>`;
}
const SEAM = 26; // where the seams run (local trousers x)

// a spool of thread standing on the table
function spool(id, x, by, { thread, shade, light }) {
  let g = k.contact(x + 9, by + 3, 26, 5, C.aquaShade);
  g += k.part(`${id}-base`, roundedPoly([[x - 22, by - 9], [x + 22, by - 9], [x + 22, by], [x - 22, by]], 4), C.handle, { sw: 5, off: 2, shade: C.handleShade, depth: 3, shrink: 1 });
  g += k.part(`${id}-thread`, roundedPoly([[x - 16, by - 42], [x + 16, by - 42], [x + 16, by - 9], [x - 16, by - 9]], 3), thread, { sw: 5, off: 2, gap: 'over', shade, depth: 6, shrink: 1 });
  for (const y of [-33, -24, -15]) g += k.stroke([[x - 14, by + y + 2], [x, by + y - 1], [x + 14, by + y + 2]], { sw: 2.6, col: light, wob: 0.3 });
  g += k.part(`${id}-top`, roundedPoly([[x - 22, by - 52], [x + 22, by - 52], [x + 22, by - 42], [x - 22, by - 42]], 4), C.handle, { sw: 5, off: 2, shade: C.handleShade, depth: 3, shrink: 1 });
  g += k.flat(blob(k.rnd, x - 3, by - 51, 9, 2.4, { n: 6, noise: 0.05 }), C.lemonLight);
  // the loose end of the thread curls off over the table
  g += k.stroke([[x + 16, by - 20], [x + 30, by - 12], [x + 34, by - 2], [x + 46, by + 4], [x + 60, by + 1]], { sw: 4, col: thread, wob: 0.5 });
  return `<g id="${id}">${g}</g>`;
}

// ---------------------------------------------------------------- compose
// both sharks (without trousers: they wear the pairs on page 6), the pose pieces apart
const parts = SHARKS.map((sh, i) =>
  sharkPose('sit', { shark: sh.shark, expression: 'concentrating', k, layers: true, sew: { work: [112, -166], thread: sh.thread, armClass: sh.armClass }, trousers: false, id: `shark-${sh.shark}` }),
);
const at = (sh, g) => `<g transform="translate(${sh.x} ${SEAT_Y}) scale(${S})">${g}</g>`;

mid.push(stool('stool-lilac', SHARKS[1].x - 7), stool('stool-peri', SHARKS[0].x - 7));

// bodies: the lilac shark behind, the periwinkle shark in front of it
subj.push('<!-- from characters/sharks.svg#pose-lilac-sit + expression-lilac-concentrating -->');
subj.push(at(SHARKS[1], parts[1].body));
subj.push('<!-- from characters/sharks.svg#pose-peri-sit + expression-peri-concentrating -->');
subj.push(at(SHARKS[0], parts[0].body));
subj.push(tableFront());
// the work on the table: the needle point (local [124, -160]) goes into the half-sewn seam of each pair
const SC = 1.35;
const WORK_CY = PY(-160) - 8;
SHARKS.forEach((sh) => subj.push(trousers(`work-${sh.shark}`, PX(sh, 124) + SEAM * SC, WORK_CY, SC, sh.pants, sh.thread)));
subj.push(spool('spool-red', 64, 438, { thread: C.jam, shade: C.jamShade, light: C.jamLight }));
subj.push(spool('spool-yellow', 128, 452, { thread: C.pantsB, shade: C.pantsBShade, light: C.pantsBLight }));
subj.push(at(SHARKS[1], parts[1].hold), at(SHARKS[0], parts[0].hold));
subj.push(at(SHARKS[1], parts[1].sew), at(SHARKS[0], parts[0].sew));

const style = `
    .sew { transform-box: fill-box; transform-origin: 0% 0%; animation: sew 0.9s ease-in-out infinite alternate; }
    .late { animation-delay: -0.45s; }
    @keyframes sew { from { transform: rotate(-5deg); } to { transform: rotate(3deg); } }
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
