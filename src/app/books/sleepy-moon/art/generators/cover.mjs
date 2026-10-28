// Builds cover.svg: the moon, large and awake, in a starry night sky above soft rolling hills.
// The title is HTML at the top (about y 40–300), so that zone stays dark and even, and the moon sits below it.
// Run: node src/app/books/sleepy-moon/art/generators/cover.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  hill, smooth, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);

// Palette (style guide, "Deep night" key).
const C = {
  skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a', horizon: '#56508f',
  bloomViolet: '#5a4796', bloomTeal: '#2a5c8c',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillMid: '#222f69', hillMidLit: '#46549a',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 300, y: 440, s: 1.1 }; // the moon: slightly below centre, below the title
const R = MOON_R * M.s;

// A horizontal light gradient for a hill: brightest under the moon, darker towards both edges.
const litGradient = (id, dark, lit, spread = 0.22) =>
  `<linearGradient id="${id}" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
  `<stop offset="0" stop-color="${dark}"/><stop offset="${0.5 - spread}" stop-color="${dark}"/>` +
  `<stop offset="0.5" stop-color="${lit}"/><stop offset="${0.5 + spread}" stop-color="${dark}"/>` +
  `<stop offset="1" stop-color="${dark}"/></linearGradient>`;

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 700, [[0, C.skyTop], [0.4, C.skyMid], [0.78, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 290, C.glow, 0.26),
  glowGradient('glow-halo', M.x, M.y, R * 1.55, C.halo, 0.7),
  glowGradient('bloom-violet', 70, 520, 250, C.bloomViolet, 0.5),
  glowGradient('bloom-teal', 560, 400, 220, C.bloomTeal, 0.4),
  litGradient('far-lit', C.hillFar, C.hillFarLit, 0.3),
  litGradient('mid-lit', C.hillMid, C.hillMidLit, 0.26),
  litGradient('near-lit', C.hillNear, C.hillNearLit, 0.24),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 3 }),
  softFilter('mist-blur', 7),
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow ----------
const titleZone = (x, y) => y < 318 && x > 64 && x < 536;
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 46;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [70, 410, 10, 0.12, 0],
  [548, 318, 9, -0.2, -1.6],
  [118, 548, 7.5, 0.3, -2.7],
  [492, 560, 8.5, -0.1, -0.9],
  [34, 150, 6.5, 0.2, -3.3],
  [566, 96, 7, -0.25, -2.1],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 34);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">` +
    starfield({ seed: 12, count: 66, x0: 16, x1: 584, y0: 10, y1: 610, keepOut: (x, y) => titleZone(x, y) || nearMoon(x, y) || nearBright(x, y), fill: C.star }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: far and middle hills, with mist between them ----------
// The ridges dip into a soft valley under the moon, so the hills frame her.
const farRidge = [[-20, 590], [60, 572], [150, 596], [240, 624], [320, 630], [400, 612], [480, 586], [560, 566], [620, 574]];
const midRidge = [[-20, 626], [80, 610], [190, 640], [300, 668], [390, 676], [470, 658], [550, 638], [620, 644]];
const midground = [
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x, y + 8]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 628], [110, 610], [300, 640], [480, 618], [640, 612], [640, 652], [420, 650], [200, 664], [-30, 656]])}" fill="${C.mist}" opacity="0.38" filter="url(#mist-blur)"/>`,
  `<g id="hill-mid" filter="url(#wash)">` +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x, y + 9]))}" fill="${C.hillMid}"/>` +
    `</g>`,
];

// ---------- subject: the moon, awake ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-awake -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('awake')}</g>` +
    `</g>`,
];

// ---------- foreground: the near hill ----------
const nearRidge = [[-20, 680], [70, 670], [170, 692], [290, 726], [400, 724], [500, 706], [620, 712]];
const foreground = [
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="url(#near-lit)"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x, y + 8]))}" fill="${C.hillNear}"/>` +
    `</g>`,
];

const style = `
#moon-float { transform-box: fill-box; transform-origin: center; animation: float 6s ease-in-out infinite; }
@keyframes float { 50% { transform: translateY(-6px); } }
.twinkle { animation: twinkle 4.2s ease-in-out infinite; }
@keyframes twinkle { 50% { opacity: 0.55; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${defs.join('\n')}
</defs>
<style>${style}</style>
<g id="background">${background.join('')}</g>
<g id="midground">${midground.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${foreground.join('')}</g>
<g id="texture">${paper('paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
