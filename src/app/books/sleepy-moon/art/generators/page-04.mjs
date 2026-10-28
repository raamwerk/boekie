// Builds page-04.svg: "De maan kijkt met grote, ronde ogen."
// Close-up: the moon's wide-eyed face fills the upper two thirds; the text sits in the bottom zone (y 570–745) on the dark near hill.
// Left page of the 4|5 spread: the moon stays left of the spine and looks right, towards the stars on page 5.
// Run: node src/app/books/sleepy-moon/art/generators/page-04.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  hill, smooth, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';

const OUT = process.argv[2] ?? new URL('../page-04.svg', import.meta.url);

// Palette (style guide, "Deep night" key).
const C = {
  skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a', horizon: '#56508f',
  bloomViolet: '#5a4796', bloomTeal: '#2a5c8c',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillMid: '#222f69', hillMidLit: '#46549a',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 280, y: 266, s: 1.85, turn: 15 }; // the moon: close, upper two thirds, left of the spine, looking right
const R = MOON_R * M.s;

// A horizontal light gradient for a hill: brightest under the moon (at x = cx), darker towards both edges.
// (Same as page-02's local helper; kept local so the shared modules stay untouched.)
const litGradient = (id, dark, lit, cx, spread) => {
  const c = cx / 600;
  return (
    `<linearGradient id="${id}" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${dark}"/><stop offset="${Math.max(0, c - spread).toFixed(2)}" stop-color="${dark}"/>` +
    `<stop offset="${c.toFixed(2)}" stop-color="${lit}"/><stop offset="${Math.min(1, c + spread).toFixed(2)}" stop-color="${dark}"/>` +
    `<stop offset="1" stop-color="${dark}"/></linearGradient>`
  );
};

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 600, [[0, C.skyTop], [0.4, C.skyMid], [0.8, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 420, C.glow, 0.24),
  glowGradient('glow-halo', M.x, M.y, R * 1.32, C.halo, 0.7),
  glowGradient('bloom-violet', 560, 120, 240, C.bloomViolet, 0.45),
  glowGradient('bloom-teal', 30, 470, 220, C.bloomTeal, 0.4),
  litGradient('far-lit', C.hillFar, C.hillFarLit, M.x, 0.3),
  litGradient('mid-lit', C.hillMid, C.hillMidLit, M.x, 0.32),
  litGradient('near-lit', C.hillNear, C.hillNearLit, M.x, 0.34),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 9 }),
  softFilter('mist-blur', 7),
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow ----------
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 30;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [548, 62, 9, 0.15, 0],
  [40, 92, 7, -0.2, -1.8],
  [566, 392, 7.5, 0.25, -2.9],
  [30, 300, 5.5, -0.1, -1.1],
  [528, 210, 5, 0.2, -3.4],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">` +
    starfield({ seed: 47, count: 46, x0: 14, x1: 586, y0: 28, y1: 520, keepOut: (x, y) => nearMoon(x, y) || nearBright(x, y), fill: C.star }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: far and middle hills, with mist between them ----------
const farRidge = [[-20, 536], [60, 522], [150, 530], [250, 546], [350, 540], [440, 524], [530, 518], [620, 530]];
const midRidge = [[-20, 548], [90, 560], [200, 556], [320, 566], [430, 552], [520, 558], [620, 546]];
const midground = [
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x, y + 8]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 542], [120, 538], [290, 552], [460, 538], [640, 536], [640, 558], [430, 560], [220, 566], [-30, 560]])}" fill="${C.mist}" opacity="0.32" filter="url(#mist-blur)"/>`,
  `<g id="hill-mid" filter="url(#wash)">` +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x, y + 7]))}" fill="${C.hillMid}"/>` +
    `</g>`,
];

// ---------- subject: the moon, wide-eyed ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-wide -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('wide', { turn: M.turn })}</g>` +
    `</g>`,
];

// ---------- foreground: the near hill under the text ----------
const nearRidge = [[-20, 578], [110, 588], [240, 582], [360, 594], [480, 584], [620, 590]];
const foreground = [
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="url(#near-lit)"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x, y + 7]))}" fill="${C.hillNear}"/>` +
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
