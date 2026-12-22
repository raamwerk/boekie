// Builds cover.svg: "Het was een wonder!" Only the heads of the two bears, side by side, giggling and clean (no jam
// or chocolate stains), on the turquoise of page 1 and the back cover, among abstract candy shapes in the
// Scribble style (blobs, zigzags, waves, dots, confetti). The title is HTML (Chewy) in the top third, so that zone
// holds only the page colour and one big light shape.
// Run: node src/app/books/it-was-a-wonder/art/generators/cover.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, r1 } from './scribble.mjs';
import { bearHead } from './bears.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);
const k = new Scribble('cv', { seed: 23 });

// ---------------------------------------------------------------- helpers for the abstract shapes
/** A sharp zigzag stroke from (x, y) along angle a: n teeth of amplitude amp over length len. */
const zigzag = (x, y, len, amp, n, a, col, sw = 9) => {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  let d = '';
  for (let i = 0; i <= n * 2; i++) {
    const t = (i / (n * 2)) * len;
    const o = i % 2 ? -amp : amp;
    const px = x + ca * t - sa * o + k.jit(1.5);
    const py = y + sa * t + ca * o + k.jit(1.5);
    d += `${i ? 'L' : 'M'}${r1(px)} ${r1(py)}`;
  }
  return `<path fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
};
/** A soft wave stroke from (x, y) along angle a. */
const wave = (x, y, len, amp, n, a, col, sw = 9) => {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const pts = [];
  for (let i = 0; i <= n * 2; i++) {
    const t = (i / (n * 2)) * len;
    const o = i % 2 ? -amp : amp;
    pts.push([x + ca * t - sa * o, y + sa * t + ca * o]);
  }
  return k.stroke(pts, { sw, col, wob: 1.5 });
};
/** A short confetti dash. */
const dash = (x, y, a, l, col, sw = 7) =>
  k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 3], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw, col, wob: 1 });

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p1}"/>`);
// one big light shape behind the title, cropped by the top and the side edges
bg.push(k.flat([[-30, -30], [640, -30], [640, 120], [590, 150], [520, 236], [430, 262], [330, 250], [240, 282], [140, 270], [60, 300], [-30, 290]], C.p1Light, 'bg-light'));

// ---------------------------------------------------------------- abstract shapes (midground)
const mid = [];
// big shapes cropped by the page edges, framing the heads
mid.push(k.part('blob-lilac', blob(k.rnd, -24, 470, 64, 84, { n: 9, noise: 0.1 }), C.lilac, { sw: 6, off: 6, shade: C.lilacShade, light: C.lilacLight }));
mid.push(k.part('blob-tangerine', blob(k.rnd, 630, 572, 62, 74, { n: 9, noise: 0.1 }), C.tangerine, { sw: 6, off: 6, shade: C.tangerineShade, light: C.tangerineLight }));
// the bottom: a big pink wave cropped by the page edge, with cream polka dots
const hill = [[-40, 712], [40, 690], [120, 706], [200, 684], [290, 702], [380, 680], [470, 700], [560, 678], [650, 696], [650, 840], [-40, 840]];
mid.push(k.part('wave-pink', hill, C.pink, { sw: 7, off: 6, shade: C.pinkShade, depth: 14 }));
for (const [x, y, r] of [[46, 754, 11], [150, 780, 9], [252, 742, 12], [356, 772, 10], [470, 746, 11], [560, 776, 9], [104, 734, 7], [410, 734, 7]]) {
  mid.push(k.dot(x, y, r, C.pinkLight));
}
// a lemon blob in the lower left and a small lilac one on the right, sitting on the wave
mid.push(k.part('blob-lemon', blob(k.rnd, 60, 690, 46, 38, { n: 8, noise: 0.12 }), C.lemon, { sw: 6, off: 5, shade: C.lemonShade, light: C.lemonLight }));
mid.push(k.part('blob-lilac-small', blob(k.rnd, 540, 676, 34, 30, { n: 8, noise: 0.12 }), C.lilac, { sw: 6, off: 4, shade: C.lilacShade }));
// zigzags and waves between the title zone and the heads, and below the chins
mid.push(zigzag(34, 340, 110, 11, 4, 0.12, C.lemon));
mid.push(zigzag(470, 316, 100, 10, 4, -0.1, C.pink));
mid.push(wave(186, 650, 230, 9, 4, 0.02, C.lemon, 9));
mid.push(zigzag(250, 312, 90, 9, 3, 0.05, C.lilacLight, 8));
// confetti: dots and dashes in the gaps, none in the title zone
const confetti = [
  [300, 360, 10, C.lemon], [36, 420, 8, C.pinkLight], [574, 360, 9, C.lemon], [566, 600, 8, C.pinkLight],
  [30, 612, 7, C.lemon], [160, 300, 6, C.pinkLight], [420, 300, 6, C.lemon], [300, 630, 7, C.pinkLight],
];
confetti.forEach(([x, y, r, c]) => mid.push(k.dot(x, y, r, c)));
for (const [x, y, a, l, c] of [[130, 374, 0.6, 22, C.pink], [458, 372, -0.7, 22, C.lilac], [98, 640, -0.4, 20, C.pink], [488, 640, 0.5, 20, C.lemon], [556, 540, 1.3, 18, C.lemon]]) {
  mid.push(dash(x, y, a, l, c));
}

// ---------------------------------------------------------------- the bears' heads
// Head close-ups from the sheet, both at the same scale, side by side and tilted towards each other as if
// giggling together. Origin at the bottom of the chin.
const HEAD_S = 1.12;
const place = (x, y, rot, comment, g) => `<!-- ${comment} --><g transform="translate(${x} ${y}) rotate(${rot})">${g}</g>`;
const subj = [];
subj.push(place(160, 630, 7, 'from characters/bears.svg#expression-brown-happy',
  bearHead('happy', { bear: 'brown', s: HEAD_S, turn: 0.35, clean: true, k, id: 'bear-brown-head' })));
subj.push(place(440, 616, -6, 'from characters/bears.svg#expression-honey-sticky (no jam)',
  bearHead('sticky', { bear: 'honey', s: HEAD_S, turn: -0.35, clean: true, k, id: 'bear-honey-head' })));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.join('\n')}
  </defs>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${mid.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
