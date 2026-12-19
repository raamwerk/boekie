// Builds cover.svg: "Het was een wonder!" The two bears and the two sharks together, happy, on the turquoise of
// page 1 and the back cover. The bears are sticky with jam and chocolate (as on page 4), the sharks wear the lemon
// trousers they sewed (page 3). The title is HTML (Chewy) in the top third, so that zone holds only the page colour
// and one big light shape.
// Run: node src/app/books/it-was-a-wonder/art/generators/cover.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Krabbel, smooth } from './krabbel.mjs';
import { bearPose } from './bears.mjs';
import { sharkPose } from './sharks.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);
const k = new Krabbel('cv', { seed: 23 });
const FLOOR_Y = 640;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p1}"/>`);
// one big light shape behind the title, cropped by the top and the left edge
bg.push(k.flat([[-30, -30], [640, -30], [640, 120], [590, 150], [520, 236], [430, 262], [330, 250], [240, 282], [140, 270], [60, 300], [-30, 290]], C.p1Light, 'bg-light'));
// confetti only below the title zone, in the gaps around the heads
const confetti = [
  [300, 300, 11, C.p1Confetti], [42, 330, 9, C.lemon], [560, 316, 12, C.p1Confetti], [580, 470, 6, C.lemon],
  [34, 420, 7, C.p1Confetti], [572, 410, 8, C.lemon], [250, 330, 5, C.p1Light],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[352, 312, 0.5, 20], [70, 372, -0.6, 18], [520, 372, 1.0, 18]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p1Light }));
}
// floor
const floorPts = [[-30, FLOOR_Y + 6], [150, FLOOR_Y - 4], [330, FLOOR_Y + 4], [480, FLOOR_Y - 3], [640, FLOOR_Y + 5], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p1Floor}" d="${smooth(floorPts, true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 2], [140, FLOOR_Y - 6], [300, FLOOR_Y + 1]], { sw: 6 }));
bg.push(k.stroke([[360, FLOOR_Y + 1], [500, FLOOR_Y - 6], [620, FLOOR_Y + 2]], { sw: 6 }));
for (const [x, y, l] of [[268, 782, 40], [30, 700, 30]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p1Contact, wob: 1 }));

// ---------------------------------------------------------------- characters
// The sharks stand behind at the sides, turned in towards the bears, their faces above the bears' heads and their
// fins free against the wall; the bears stand in front in the middle, so the near trouser leg and the tail of each
// shark show on the outside of the bears. Each pair keeps one scale; the sharks are a little smaller because they
// stand further back.
const BEAR_S = 0.7;
const SHARK_S = 0.66;
const place = (x, y, s, comment, g) => `<!-- ${comment} --><g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
const subj = [];
subj.push(place(160, 650, SHARK_S, 'from characters/sharks.svg#pose-peri-turn + expression-peri-happy',
  sharkPose('turn', { shark: 'peri', expression: 'happy', shadow: C.p1Contact, k, id: 'shark-peri' })));
subj.push(place(440, 650, SHARK_S, 'from characters/sharks.svg#pose-lilac-turn + expression-lilac-cheeky',
  sharkPose('turn', { shark: 'lilac', expression: 'cheeky', facing: 'left', shadow: C.p1Contact, k, id: 'shark-lilac' })));
subj.push(place(214, 788, BEAR_S, 'from characters/bears.svg#pose-brown-stand + expression-brown-happy (sticky)',
  bearPose('stand', { bear: 'brown', expression: 'happy', turn: 0.3, sticky: true, shadow: C.p1Contact, k, id: 'bear-brown' })));
subj.push(place(386, 788, BEAR_S, 'from characters/bears.svg#pose-honey-stand + expression-honey-sticky',
  bearPose('stand', { bear: 'honey', expression: 'sticky', turn: -0.3, sticky: true, shadow: C.p1Contact, k, id: 'bear-honey' })));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.join('\n')}
  </defs>
  <g id="background">${bg.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
