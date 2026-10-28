// Builds page-02.svg: "De maan zucht diep tussen de sterren."
// Medium-close: the moon large in the lower half, sighing, among the stars; the text sits in the top zone (y 50–230).
// Left page of the 2|3 spread: the moon stays away from the spine and turns right, towards the owl on page 3.
// Run: node src/app/books/sleepy-moon/art/generators/page-02.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  hill, smooth, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';

const OUT = process.argv[2] ?? new URL('../page-02.svg', import.meta.url);

// Palette (style guide, "Deep night" key).
const C = {
  skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a', horizon: '#56508f',
  bloomViolet: '#5a4796', bloomTeal: '#2a5c8c',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 240, y: 530, s: 1.4, turn: 12 }; // the moon: large, lower half, left of the spine, looking right
const R = MOON_R * M.s;

// A horizontal light gradient for a hill: brightest under the moon (at x = cx), darker towards both edges.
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
  verticalGradient('sky', 0, 760, [[0, C.skyTop], [0.36, C.skyMid], [0.78, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 320, C.glow, 0.26),
  glowGradient('glow-halo', M.x, M.y, R * 1.5, C.halo, 0.7),
  glowGradient('bloom-violet', 520, 620, 260, C.bloomViolet, 0.5),
  glowGradient('bloom-teal', 70, 380, 200, C.bloomTeal, 0.4),
  litGradient('far-lit', C.hillFar, C.hillFarLit, M.x, 0.26),
  litGradient('near-lit', C.hillNear, C.hillNearLit, M.x, 0.3),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 5 }),
  softFilter('mist-blur', 7),
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow ----------
// Stars thin out towards the text zone, so the starfield has no ruled top edge.
const textZone = (x, y) => y < 244 || (y < 320 && ((x * 7.31 + y * 3.17) % 1) > (y - 244) / 76);
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 40;
const breathZone = (x, y) => x > M.x && x < M.x + 250 && y > 500 && y < 640;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [468, 322, 11, 0.12, 0],
  [92, 296, 8, -0.2, -1.6],
  [560, 462, 8.5, 0.3, -2.7],
  [318, 280, 5.5, -0.1, -0.9],
  [544, 628, 6.5, 0.2, -3.3],
  [36, 520, 7, -0.25, -2.1],
  [196, 286, 4.5, 0.18, -1.2],
  [404, 420, 5, -0.15, -3.8],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 34);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">` +
    starfield({ seed: 22, count: 86, x0: 14, x1: 586, y0: 244, y1: 700, keepOut: (x, y) => textZone(x, y) || nearMoon(x, y) || breathZone(x, y) || nearBright(x, y), fill: C.star }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: far hills and mist, low behind the moon ----------
const farRidge = [[-20, 690], [70, 704], [170, 718], [270, 722], [370, 704], [460, 680], [540, 668], [620, 676]];
const midground = [
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x, y + 8]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 726], [130, 716], [300, 738], [470, 712], [640, 704], [640, 742], [440, 748], [220, 760], [-30, 754]])}" fill="${C.mist}" opacity="0.26" filter="url(#mist-blur)"/>`,
];

// ---------- subject: the moon, sighing ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-sigh -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('sigh', { turn: M.turn })}</g>` +
    `</g>`,
];

// ---------- foreground: the near hill ----------
const nearRidge = [[-20, 744], [90, 738], [200, 752], [320, 760], [430, 748], [530, 736], [620, 742]];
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
