// Builds text-02.svg: the calm background of the text page left of page 2. The neat, trimmed hedge of page 2 runs on
// over the fold at the same height (top at 92) as one green surface for the verse to stand on, with the lemon sky
// above it and the lawn below, with the grass and fallen leaves of page 2 under the foot of the hedge.
// Run: node src/app/books/it-was-a-wonder/art/generators/text-02.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, roundedPoly, LINE, compact } from './scribble.mjs';
import { fallenLeaf, tuft } from './page-02-lawn.mjs';

const OUT = process.argv[2] ?? new URL('../text-02.svg', import.meta.url);
const k = new Scribble('t2', { seed: 23 });
// the first shape of page 2, from the same seed: its cloud that crosses the fold, identical point for point
const page = new Scribble('p2', { seed: 23 });
const FOLD_CLOUD = blob(page.rnd, 30, 2, 84, 84 * 0.82, { n: 9, noise: 0.05 }).map(([x, y]) => [x + 600, y]);

// ---------------------------------------------------------------- background: sky
const bg = [`<rect width="600" height="800" fill="${C.p2}"/>`];
for (const [x, y, r] of [[20, -6, 66], [112, -26, 70]]) bg.push(k.flat(blob(k.rnd, x, y, r, r * 0.82, { n: 9, noise: 0.05 }), C.p2Light));
bg.push(k.flat(FOLD_CLOUD, C.p2Light));
[[206, 44, 9, C.p2Confetti], [392, 34, 8, C.p2Confetti2], [30, 772, 8, C.p2Confetti]].forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));

// ---------------------------------------------------------------- subject: hedge and lawn
const TOP = 92; // page 2's neat hedge
const BOTTOM = 666;
const outline = [
  [-40, TOP + 1], [130, TOP + 2.5], [290, TOP], [430, TOP + 2], [540, TOP + 0.5], [600, TOP + 1], [640, TOP + 1],
];
const body = `${smooth(outline, false)}L640 ${BOTTOM}L-40 ${BOTTOM}Z`;
k.defs.push(`<clipPath id="t2-hedge"><path d="${body}"/></clipPath>`);

let hedge = `<path fill="${C.hedge}" d="${body}"/>`;
// cel shade along the foot (light from the upper left)
let inside = k.flat([[-40, 661], [200, 660], [420, 661], [540, 659], [578, 655], [600, 654], [640, 654], [640, 700], [-40, 700]], C.hedgeShade);
// the flat top, seen from a little above, as on page 2
inside += k.flat(roundedPoly([[-30, TOP + 6], [660, TOP + 6], [660, TOP + 40], [-30, TOP + 40]], 14), C.hedgeTop);
inside += k.stroke([[-20, TOP + 45], [140, TOP + 43], [300, TOP + 46], [450, TOP + 43], [560, TOP + 45], [600, TOP + 44], [620, TOP + 44]], { sw: 5, col: C.hedgeDeep, wob: 0.6 });
// page 2's clean cuts that reach the fold end just over it
for (const y of [318, 470, 620]) inside += k.stroke([[580, y], [600, y], [620, y + 1]], { sw: 5.5, col: C.hedgeLight, wob: 0.3 });
hedge += `<g clip-path="url(#t2-hedge)">${inside}</g>`;
hedge += k.stroke(outline.map(([x, y]) => [x, y + 1]), { sw: 7, wob: 0.8 });

// the lawn, with the hedge's foot line of page 2
let lawn = `<path id="floor" fill="${C.p2Floor}" d="${smooth([[-30, BOTTOM], [180, BOTTOM - 2], [400, BOTTOM + 1], [600, BOTTOM - 1], [640, BOTTOM]], false)}L640 830L-40 830Z"/>`;
lawn += k.stroke([[-20, 667], [130, 668], [300, 666], [470, 668], [600, 667], [620, 667]], { sw: 5, wob: 0.4 });
lawn += k.stroke([[-20, 670], [110, 674], [260, 669], [420, 675], [540, 672], [600, 672.5], [620, 672]], { sw: 7, col: C.p2Contact, wob: 0.5 });
// grass and fallen leaves as on page 2, fewer, all below the foot of the hedge
[[176, 716, 22, -0.4, C.hedge], [204, 736, 18, 0.8, C.hedgeShade], [452, 722, 21, 0.3, C.hedgeShade], [330, 782, 20, -0.9, C.hedge]].forEach(([x, y, len, a, c], i) => {
  lawn += fallenLeaf(k, `t2-fallen-${i}`, x, y, len, a, c);
});
for (const [x, y, h] of [[58, 752, 27], [268, 772, 23], [396, 718, 20], [548, 768, 28]]) lawn += tuft(k, x, y, h);
for (const [x, y, l] of [[96, 780, 36], [468, 776, 42]]) lawn += k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p2Contact, wob: 1 });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.map((d) => compact(d)).join('\n')}
  </defs>
  <g id="background">${bg.join('')}</g>
  <g id="subject"><g ${LINE}>${compact(hedge + lawn, { digits: 1 })}</g></g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
