// Builds page-05.svg: "De sterren komen dichterbij en twinkelen zacht."
// Medium: the moon awake in the lower half, star characters large and close around her, awake and twinkling softly
// (glow swelling, a glint flaring on one arm tip, staggered; no on/off);
// the text sits in the top zone (y 50–230). Sleepy colour key.
// Right page of the 4|5 spread: the moon stays away from the spine (x = 0) and looks left, back towards page 4.
// Run: node src/app/books/sleepy-moon/art/generators/page-05.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  hill, smooth, roundForm, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';
import { star, STAR_SIZES, STAR_TWINKLE_CSS } from './stars.mjs';

const OUT = process.argv[2] ?? new URL('../page-05.svg', import.meta.url);

// Palette (style guide, "Sleepy" key: plum sky, stronger violet bloom, no teal, wider and dimmer glow).
const C = {
  skyTop: '#0c1438', skyMid: '#2a2766', skyLow: '#4a3f86', horizon: '#6a5294',
  bloomViolet: '#5a4796',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', moonShadow: '#a58bc0', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 335, y: 572, s: 1.05, turn: -10 }; // the moon: lower half, right of the spine, looking left
const R = MOON_R * M.s;

// The star characters, close around her.
// [id, x, y, page scale, pose, size, expression, seed, twinkle delay in s, glint direction in deg (null: towards the moon)]
// Glints sit on arm tips that point into open sky, never over the moon.
const STARS = [
  ['star-a', 132, 418, 1.45, 'tilt-right', 'large', 'open', 5, 0, -8],
  ['star-b', 446, 350, 1.15, 'tilt-left', 'medium', 'smile', 17, -2.1, 183],
  ['star-c', 74, 636, 1.25, 'float', 'medium', 'smile', 23, -3.6, null],
  ['star-d', 432, 690, 1.4, 'float', 'large', 'open', 41, -1.2, -15],
  ['star-e', 216, 728, 1.3, 'tilt-left', 'small', 'open', 31, -4.3, null],
];
const TWINKLE_PERIOD = 5.2;
// The light comes from the moon: each star's lit side faces her centre.
const lightTowardsMoon = (x, y) => Math.round((Math.atan2(M.y - y, M.x - x) * 180) / Math.PI);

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
  glowGradient('glow-wide', M.x, M.y, 320 * 1.2, C.glow, 0.26 * 0.8),
  glowGradient('glow-halo', M.x, M.y, R * 1.5 * 1.2, C.halo, 0.7 * 0.8),
  glowGradient('bloom-violet', 110, 690, 280, C.bloomViolet, 0.55),
  litGradient('far-lit', C.hillFar, C.hillFarLit, M.x, 0.26),
  litGradient('near-lit', C.hillNear, C.hillNearLit, M.x, 0.3),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 6 }),
  softFilter('mist-blur', 7),
  softFilter('occlusion-blur', 9),
  `<clipPath id="moon-disc"><circle cx="${M.x}" cy="${M.y}" r="${Math.round(R * 0.99)}"/></clipPath>`,
  ...paperDefs('paper'),
];

// ---------- background: sky, bloom, stars, glow ----------
// Stars thin out towards the text zone, so the starfield has no ruled top edge.
const textZone = (x, y) => y < 244 || (y < 320 && ((x * 7.31 + y * 3.17) % 1) > (y - 244) / 76);
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 36;
const nearCharacter = (x, y) =>
  STARS.some(([, sx, sy, s, , size]) => Math.hypot(x - sx, y - sy) < STAR_SIZES[size] * s * 1.25);
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [300, 312, 7, 0.1, -0.7],
  [556, 492, 7.5, -0.2, -2.3],
  [44, 512, 5.5, 0.25, -3.6],
  [566, 300, 5, -0.1, -1.5],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<g id="stars">` +
    starfield({
      seed: 25, count: 60, x0: 14, x1: 586, y0: 244, y1: 720,
      keepOut: (x, y) => textZone(x, y) || nearMoon(x, y) || nearCharacter(x, y) || nearBright(x, y), fill: C.star,
    }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: far hills and mist, low behind the moon ----------
const farRidge = [[-20, 716], [80, 728], [190, 742], [300, 744], [410, 730], [500, 712], [620, 718]];
const midground = [
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x, y + 8]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 748], [140, 740], [310, 760], [480, 738], [640, 732], [640, 766], [440, 772], [220, 780], [-30, 774]])}" fill="${C.mist}" opacity="0.24" filter="url(#mist-blur)"/>`,
];

// ---------- subject: the moon, awake, and the stars around her ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-awake -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('awake', { turn: M.turn })}</g>` +
    // A soft lavender occlusion shadow on her where the nearest star passes in front of her.
    `<path id="star-d-occlusion" d="${roundForm(STARS[3][1] - 6, STARS[3][2] - 6, 64, 60, { n: 9, wobble: 0.06, seed: 4 })}" fill="${C.moonShadow}" opacity="0.6" clip-path="url(#moon-disc)" filter="url(#occlusion-blur)"/>` +
    `</g>`,
  ...STARS.map(
    ([id, x, y, s, pose, size, expression, seed, delay, glint]) =>
      `<!-- from characters/stars.svg#pose-${pose} + expression-${expression} -->` +
      `<g transform="translate(${x} ${y}) scale(${s})">` +
      star(pose, {
        expression, size, seed, light: lightTowardsMoon(x, y), twinkle: { delay, period: TWINKLE_PERIOD }, glint: glint ?? undefined, id,
      }) +
      `</g>`,
  ),
];

// ---------- foreground: the near hill, a sliver along the bottom ----------
const nearRidge = [[-20, 772], [100, 766], [220, 778], [340, 786], [450, 776], [540, 764], [620, 770]];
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
${STAR_TWINKLE_CSS}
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
