// Builds art/text-01.svg: the text page left of page-01. Only the background of page 1 continues over the fold: the
// turquoise wall with its light shape and the floor (no table). The verse sits on one even turquoise (about x 30..570,
// y 150..650). The seam shapes reuse page-01.mjs's own points, shifted by one page width (600), so they meet exactly.
// Run: node src/app/books/it-was-a-wonder/art/generators/text-01.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, smooth } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../text-01.svg', import.meta.url);
const k = new Scribble('t1', { seed: 101 });
/** A path of page-01, placed where it lies as seen from this page. */
const fromPage = (d, fill, id) => `<path id="${id}" transform="translate(600 0)" ${fill} d="${d}"/>`;

// ---------------------------------------------------------------- wall
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p1}"/>`);
// the light shape that starts on page 1 (its bg-blob-2), closed in the right margin
const wallBlob = [[-30, 200], [40, 214], [92, 262], [84, 330], [118, 372], [70, 418], [-30, 410]];
bg.push(fromPage(smooth(wallBlob), `fill="${C.p1Light}"`, 'seam-blob'));
bg.push(k.flat([[612, 210], [582, 214], [556, 250], [560, 304], [544, 356], [566, 400], [592, 409], [612, 408], [622, 310]], C.p1Light, 'seam-blob-left'));
// one more soft shape in the top left corner, above the verse
bg.push(k.flat([[-40, -30], [262, -30], [238, 44], [176, 66], [132, 108], [58, 100], [-40, 128]], C.p1Light, 'corner-blob'));
// a few confetti dots, only outside the text
for (const [i, [x, y, r, c]] of [[60, 62, 12, C.p1Confetti], [452, 74, 9, C.lemon], [566, 540, 8, C.p1Confetti]].entries()) {
  bg.push(k.dot(x, y, r, c, `confetti-${i}`));
}

// ---------------------------------------------------------------- floor
// page-01's floor edge at its x = 0 is y 652.8, rising to the right (slope -0.19); here it dips below the verse
const subj = [];
const pageFloor = [[-30, 666], [150, 656], [330, 664], [480, 657], [640, 665], [640, 830], [-30, 830]];
const edge = 'M-30 674C60 668 150 669 250 673C340 677 430 668 500 669C545 670 570 658.7 600 652.8';
subj.push(`<path id="floor" fill="${C.p1Floor}" d="${edge}C610 650.8 620 650 640 650L640 830L-30 830Z"/>`);
subj.push(fromPage(smooth(pageFloor), `fill="${C.p1Floor}"`, 'seam-floor'));
// one unbroken ink line across the page, running into page-01's first floor stroke, which starts at its x = -21.8 (here 578.2)
subj.push('<path fill="none" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M-20 674C18 672 60 669 100 669C145 669 190 674 236 674C268 674 298 674.5 330 674C380 672 440 669 494 670C536 671 553 661.5 578.2 660.2"/>');
subj.push(fromPage('M-21.8 660.2C5.4 658.9 87.8 652.3 141.3 652.4', `fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"`, 'seam-line'));
for (const [x, y, l] of [[44, 738, 40], [508, 762, 36]]) subj.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p1Contact, wob: 1 }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <g id="background">${bg.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
