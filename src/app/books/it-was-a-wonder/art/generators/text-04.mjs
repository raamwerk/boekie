// Builds text-04.svg: the calm text page left of page-04 (the badgers wash the bears). Only the lilac wall with its
// light shapes and the floor, continuing over the fold: no bath, bubbles, characters or animation.
// Continuity: x = 600 here is x = 0 of page-04 (light edge at y 212, floor edge at y 653, floor line at y 659).
// The verse stands at about x 30-570, y 150-650: the big shapes and every mark stay outside it.
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, smooth } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../text-04.svg', import.meta.url);
const k = new Scribble('t4', { seed: 43 });

// ---------------------------------------------------------------- wall
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p4}"/>`);
// the big light shape along the top; its lowest lobe crosses the fold into page-04's shape
bg.push(`<path id="bg-blob-1" fill="${C.p4Light}" d="M-30 -30L640 -30L640 196C630 208 615 210.4 600 212C585 213.6 573 212 564 197C553 178 552 150 526 135C495 118 455 140 405 134C355 128 350 90 290 96C240 101 228 130 170 124C115 118 118 76 70 82C35 86 10 104 -30 94Z"/>`);
// a small one peeping in from the outer edge
bg.push(k.flat([[-30, 372], [6, 398], [22, 452], [8, 504], [20, 556], [-30, 612]], C.p4Light, 'bg-blob-2'));
[[52, 50, 10, C.p4Confetti], [330, 40, 8, C.p4Confetti2], [16, 244, 7, C.p4Confetti2], [584, 470, 7, C.p4Confetti]]
  .forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));

// ---------------------------------------------------------------- floor
const subj = [];
subj.push(`<path id="floor" fill="${C.p4Floor}" d="M-30 662C30 655 100 655 170 658C240 661 300 664 370 659C440 655 500 660 540 658C565 656.5 575 655.3 600 653C620 651.2 630 652 650 651L650 830L-30 830Z"/>`);
subj.push(k.stroke([[-20, 663], [150, 660], [330, 665], [480, 660], [568, 662], [600, 659], [622, 658]], { sw: 6, wob: 0 }));
for (const [x, y, l] of [[96, 752, 42], [410, 778, 36]]) subj.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p4Contact, wob: 1 }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <g id="background">${bg.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
