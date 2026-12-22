// Builds art/text-03.svg: the text page left of page-03. Only the background of page 3 continues over the fold: the
// pink wall with the wavy light band at the top and the dark pink floor (no table). The verse sits on the one even
// light pink of the band; its wavy edge stays above y 140. The seam shapes reuse page-03.mjs's own points, shifted by
// one page width (600), so they meet exactly.
// Run: node src/app/books/it-was-a-wonder/art/generators/text-03.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, smooth } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../text-03.svg', import.meta.url);
const k = new Scribble('t3', { seed: 103 });
/** A path of page-03, placed where it lies as seen from this page. */
const fromPage = (d, fill, id) => `<path id="${id}" transform="translate(600 0)" ${fill} d="${d}"/>`;

// ---------------------------------------------------------------- wall
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p3}"/>`);
// the wavy light band (page-03's bg-blob-1) running on across this page
const band = [[-40, 150], [60, 132], [150, 150], [250, 118], [350, 138], [452, 112], [540, 138], [640, 124], [640, 700], [-40, 700]];
bg.push(fromPage(smooth(band), `fill="${C.p3Light}"`, 'seam-band'));
bg.push(`<path id="band" fill="${C.p3Light}" d="M-30 134C20 118 70 112 130 126C190 140 240 112 310 114C370 116 404 136 450 134C500 132 545 86 600 104C608 107 614 112 616 120L616 700L-30 700Z"/>`);
// the small light shape that starts in page-03's top left corner (its bg-blob-3), closed in the right margin
const cornerBlob = [[-40, 20], [70, 8], [120, 40], [96, 86], [20, 96], [-40, 80]];
bg.push(fromPage(smooth(cornerBlob), `fill="${C.p3Light}"`, 'seam-blob'));
bg.push(k.flat([[614, 9], [592, 10], [566, 5], [540, -28], [486, -30], [500, 24], [536, 72], [584, 93], [614, 86]], C.p3Light, 'seam-blob-left'));
// a few confetti dots, only above the band
for (const [i, [x, y, r, c]] of [[58, 58, 11, C.lemon], [268, 46, 8, C.aquaLight], [452, 70, 9, C.lemon]].entries()) {
  bg.push(k.dot(x, y, r, c, `confetti-${i}`));
}

// ---------------------------------------------------------------- floor
// page-03's floor edge at its x = 0 is y 651.0, rising to the right (slope -0.19); here it dips below the verse
const subj = [];
const pageFloor = [[-30, 664], [150, 656], [330, 665], [480, 657], [640, 664], [640, 830], [-30, 830]];
const edge = 'M-30 668C50 674 140 676 240 670C330 665 420 675 500 670C545 667 570 656.8 600 651';
subj.push(`<path id="floor" fill="${C.p3Floor}" d="${edge}C610 649 620 648.5 640 648.5L640 830L-30 830Z"/>`);
subj.push(fromPage(smooth(pageFloor), `fill="${C.p3Floor}"`, 'seam-floor'));
// one unbroken ink line across the page, running into page-03's first floor stroke, which starts at its x = -19.4 (here 580.6)
subj.push('<path fill="none" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M-20 669C20 672 65 675 110 675C157 675 205 671 252 670C283 669.3 313 671 344 670C394 668 442 675 500 672C540 670 555 663 580.6 662.1"/>');
subj.push(fromPage('M-19.4 662.1C8.7 661 95.6 655.9 149.2 655.8', `fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"`, 'seam-line'));
for (const [x, y, l] of [[62, 746, 40], [496, 728, 36]]) subj.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p3Contact, wob: 1 }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <g id="background">${bg.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
