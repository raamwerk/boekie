// Builds text-06.svg: the calm background of the text page left of page 6. The sea, in turquoise, for the verse to
// stand on, meeting the green land of page 6 along a curved shore at the fold. The land carries page 6's light shape,
// its hill line, its front line and the tip of the tangerine snake's shadow, so they run on unbroken over the fold.
// Run: node src/app/books/it-was-a-wonder/art/generators/text-06.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, smooth, LINE, compact } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../text-06.svg', import.meta.url);
const k = new Scribble('t6', { seed: 66 });

// ---------------------------------------------------------------- background: the sea
const bg = [`<rect width="600" height="800" fill="${C.p1}"/>`];
/** A scribbled wave: `n` rounded crests from x, each `w` wide. */
const wave = (x, y, n, w, h, col, sw) => {
  const pts = Array.from({ length: n * 2 + 1 }, (_, i) => [x + (i * w) / 2, y + (i % 2 ? -h : h * 0.3)]);
  return k.stroke(pts, { sw, col, wob: 1.2 });
};
// only above and below the verse
bg.push(wave(48, 66, 3, 46, 11, C.p1Light, 9), wave(300, 98, 2, 46, 10, C.p1Light, 8), wave(372, 46, 2, 40, 9, C.p1Floor, 7));
bg.push(wave(70, 724, 3, 48, 11, C.p1Light, 9), wave(310, 768, 3, 46, 10, C.p1Light, 8), wave(356, 700, 2, 40, 9, C.p1Floor, 7));
[[238, 38, 9, C.p1Confetti], [26, 118, 7, C.p6Confetti2], [236, 772, 8, C.p6Confetti2]].forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));

// ---------------------------------------------------------------- subject: the shore and the land of page 6
// narrow beside the verse, wider above and below it
const SHORE = [[498, -30], [528, 56], [566, 140], [577, 250], [570, 345], [574, 470], [577, 590], [556, 672], [522, 732], [506, 830]];
const SHALLOWS = [30, 30, 14, 9, 9, 9, 9, 22, 34, 34]; // the width of the light water along the shore
const land = `${smooth(SHORE, false)}L660 830L660 -30Z`;
k.defs.push(`<clipPath id="t6-land"><path d="${land}"/></clipPath>`);
const shallows = `<path fill="${C.p1Light}" d="${smooth(SHORE.map(([x, y], i) => [x - SHALLOWS[i], y]), false)}L660 830L660 -30Z"/>`;

// page 6's own lines, moved one page to the right (its HILL and FRONT start at x -30), run on to the shore
const HILL = [[470, 362], [570, 352], [670, 338], [790, 330]];
const FRONT = [[470, 655], [570, 650], [720, 640], [890, 652]];
const line = (pts) => k.stroke(pts.slice(0, 3).map(([x, y]) => [x + 3, y - 3]), { sw: 6, wob: 0.5 });
let ground = `<path fill="${C.p6}" d="${land}"/>`;
ground += k.flat([[570, 60], [630, 52], [662, 96], [640, 150], [570, 160]], C.p6Light);
ground += `<path fill="${C.p6Hill}" d="${smooth(HILL, false)}L790 830L470 830Z"/>` + line(HILL);
ground += `<path fill="${C.p6Floor}" d="${smooth(FRONT, false)}L890 830L470 830Z"/>` + line(FRONT);
ground += k.contact(710, 388, 122, 19, C.p6Contact); // the tip of the tangerine snake's shadow

let coast = shallows + `<g clip-path="url(#t6-land)">${ground}</g>`;
coast += k.stroke(SHORE.map(([x, y]) => [x + 1, y]), { sw: 7, wob: 1 });

const ink = (g) => `<g ${LINE}>${compact(g, { digits: 1 })}</g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.map((d) => compact(d)).join('\n')}
  </defs>
  <g id="background">${ink(bg.join(''))}</g>
  <g id="subject">${ink(coast)}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
