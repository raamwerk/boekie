// Builds text-05.svg: the calm text page left of page-05 (the wolves play minigolf). Only the orange sky with its light
// shapes and the orange ground, continuing over the fold: the course stops at the fold, no characters or animation.
// Continuity: x = 600 here is x = 0 of page-05 (light shape from y 372 down to the ground, ground edge at y 642,
// ground line at y 654). The verse stands at about x 30-570, y 150-650: the big shapes and every mark stay outside it.
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../text-05.svg', import.meta.url);
const k = new Scribble('t5', { seed: 59 });

// ---------------------------------------------------------------- sky
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p5}"/>`);
bg.push(k.flat([[-30, -30], [430, -30], [404, 44], [332, 94], [248, 80], [176, 126], [86, 116], [-30, 156]], C.p5Light, 'bg-blob-1'));
// the start of page-05's left-hand shape: it crosses the fold at y 372 with the same slope and widens into a soft foot
// on the ground, beside the verse
bg.push(`<path id="bg-blob-2" fill="${C.p5Light}" d="M630 396C620 392 612 382.6 600 371.6C589 361.4 578 353 568 362C556 374 560 400 570 424C582 452 588 478 578 505C566 537 548 550 545 585C542 618 528 642 502 668L630 668Z"/>`);
[[522, 62, 10, C.p5Confetti], [468, 122, 7, C.p5Confetti2], [16, 300, 8, C.p5Confetti2], [18, 540, 7, C.p5Confetti]]
  .forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));

// ---------------------------------------------------------------- ground
const subj = [];
subj.push(`<path id="floor" fill="${C.p5Floor}" d="M-30 660C30 653 100 654 170 657C240 660 300 662 370 658C440 654 500 662 540 659C562 657 575 644 600 642C620 640.4 630 641 650 640L650 830L-30 830Z"/>`);
subj.push(k.stroke([[-20, 661], [150, 658], [330, 662], [480, 657], [566, 658], [600, 654], [622, 652]], { sw: 6, wob: 0 }));
for (const [x, y, l] of [[120, 764, 40], [428, 742, 34]]) subj.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p5Contact, wob: 1 }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <g id="background">${bg.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
