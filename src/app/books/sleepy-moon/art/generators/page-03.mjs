// Builds page-03.svg: "Een uil op een tak zingt een liedje voor de maan."
// Medium shot: the owl sings on a foreground branch at the right, facing left and up towards the moon,
// who is small, awake and listening in the sky at the upper left. Soft night hills far below.
// Text zone: bottom (about y 570–745), kept on the dark, even near hill.
// Page 3 faces page 2 (the moon large in the lower half): same deep-night sky key, the owl faces the spine.
// Run: node src/app/books/sleepy-moon/art/generators/page-03.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  hill, smooth, mark, roundForm, starfield, glowStar, washFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';
import { owlPose } from './owl.mjs';

const OUT = process.argv[2] ?? new URL('../page-03.svg', import.meta.url);

// Palette (style guide, "Deep night" key).
const C = {
  skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a', horizon: '#56508f',
  bloomViolet: '#5a4796', bloomTeal: '#2a5c8c',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillMid: '#222f69', hillMidLit: '#46549a',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
  tree: '#1a2459', treeLit: '#34418a',
};

const M = { x: 172, y: 176, s: 0.6 }; // the moon: small, upper left, away from the spine
const R = MOON_R * M.s;
const O = { x: 414, y: 446, s: 1.2 }; // the owl: feet on the branch top

// A horizontal light gradient for a hill: brightest towards the moon (left), darker to the right.
const litGradient = (id, dark, lit, x0 = 0, x1 = 600) =>
  `<linearGradient id="${id}" x1="${x0}" x2="${x1}" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
  `<stop offset="0" stop-color="${lit}"/><stop offset="0.45" stop-color="${dark}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 640, [[0, C.skyTop], [0.42, C.skyMid], [0.8, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 250, C.glow, 0.24),
  glowGradient('glow-halo', M.x, M.y, R * 1.7, C.halo, 0.6),
  glowGradient('bloom-violet', 520, 300, 260, C.bloomViolet, 0.45),
  glowGradient('bloom-teal', 60, 470, 220, C.bloomTeal, 0.4),
  litGradient('far-lit', C.hillFar, C.hillFarLit, -40, 520),
  litGradient('mid-lit', C.hillMid, C.hillMidLit, -40, 560),
  `<linearGradient id="branch-g" x1="600" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.hillNear}"/><stop offset="1" stop-color="${C.tree}"/></linearGradient>`,
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 3 }),
  washFilter('wash-branch', { scale: 6, blur: 0.7, seed: 8 }),
  // The mist blur gets a user-space region: paint.mjs's softFilter (percent region) made resvg panic in the grey render here.
  `<filter id="mist-blur" filterUnits="userSpaceOnUse" x="-60" y="470" width="720" height="120"><feGaussianBlur stdDeviation="7"/></filter>`,
  `<filter id="owl-occlusion" filterUnits="userSpaceOnUse" x="320" y="420" width="200" height="70"><feGaussianBlur stdDeviation="4"/></filter>`,
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow, far hills ----------
const textZone = (x, y) => y > 540;
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 40;
const nearOwl = (x, y) => x > 270 && x < 600 && y > 200 && y < 560;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [520, 90, 8.5, 0.15, 0],
  [36, 330, 7, -0.2, -1.8],
  [330, 150, 6.5, 0.3, -3.1],
  [574, 168, 7.5, -0.1, -0.7],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);

const farRidge = [[-20, 514], [80, 504], [180, 518], [290, 536], [400, 532], [500, 518], [620, 526]];
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">` +
    starfield({ seed: 31, count: 56, x0: 12, x1: 588, y0: 10, y1: 500, keepOut: (x, y) => textZone(x, y) || nearMoon(x, y) || nearOwl(x, y) || nearBright(x, y), fill: C.star }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x + 3, y + 8]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `</g>`,
];

// ---------- midground: mist, the middle hill with a few soft trees, the near hill (text zone) ----------
const midRidge = [[-20, 552], [100, 543], [220, 555], [340, 566], [460, 560], [620, 556]];
const nearRidge = [[-20, 592], [120, 582], [260, 594], [400, 604], [520, 598], [620, 602]];
// Soft poplars on the middle hill: [x, base y, height, width].
const trees = [[30, 551, 70, 12], [54, 549, 50, 10], [86, 548, 22, 18]];
const poplar = ([x, y, h, w]) =>
  smooth([[x - w * 0.8, y + 4], [x - w, y - h * 0.3], [x - w * 0.6, y - h * 0.72], [x - w * 0.12, y - h], [x + w * 0.45, y - h * 0.74], [x + w, y - h * 0.3], [x + w * 0.85, y + 4]]);
const poplarLit = ([x, y, h, w]) =>
  smooth([[x - w * 0.8, y + 2], [x - w, y - h * 0.3], [x - w * 0.6, y - h * 0.72], [x - w * 0.14, y - h * 0.97], [x - w * 0.2, y - h * 0.7], [x - w * 0.35, y - h * 0.3], [x - w * 0.3, y + 2]]);
const midground = [
  `<path id="mist" d="${smooth([[-14, 534], [120, 524], [300, 546], [470, 536], [614, 534], [614, 556], [420, 562], [200, 564], [-14, 556]])}" fill="${C.mist}" opacity="0.34" filter="url(#mist-blur)"/>`,
  `<g id="hill-mid" filter="url(#wash)">` +
    trees.map((t) => `<path d="${poplar(t)}" fill="${C.tree}"/><path d="${poplarLit(t)}" fill="${C.treeLit}" opacity="0.8"/>`).join('') +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x + 3, y + 8]))}" fill="${C.hillMid}"/>` +
    `</g>`,
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="${C.hillNearLit}"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x + 3, y + 7]))}" fill="${C.hillNear}"/>` +
    `</g>`,
];

// ---------- subject: the moon (listening), the song, the owl on its branch ----------
// The branch: comes in thick from the right edge, its top running through the owl's feet, tapering to the left.
// Built from an open top and bottom edge, so the ends stay as drawn.
const band = (top, bottom) => smooth(top, { closed: false }) + smooth(bottom, { closed: false }).replace(/^M/, 'L') + 'Z';
const branchTop = [[624, 414], [540, 428], [O.x, O.y], [310, 460], [220, 474], [150, 484], [104, 490]];
const branchBottom = [[104, 492], [150, 495], [220, 498], [310, 499], [O.x, 496], [540, 493], [624, 496]];
const branchPath = band(branchTop, branchBottom);
// Lit flank along the top (the moon is upper left), shade along the underside.
const branchLit = band(branchTop, [[104, 491], [150, 488], [220, 481], [310, 470], [O.x, 457], [540, 440], [624, 427]]);
// Where the owl sits it blocks the moonlight: a soft occlusion shadow on the branch top under its body and tail.
const occlusion = smooth([[352, 452], [392, 444], [440, 441], [486, 442], [500, 452], [470, 464], [410, 466], [362, 462]]);
const branchShade = band([[624, 470], [540, 470], [O.x, 476], [310, 484], [220, 489], [150, 493]], [[150, 495], [220, 498], [310, 499], [O.x, 496], [540, 493], [624, 496]]);
// A short broken stub on the far side, and a twig dipping from the tip with tapered leaves.
const stub = mark([538, 436], [560, 402], -1.2, 9.5);
const twig = mark([196, 478], [150, 506], 2, 2.6);
// Leaves: [x, y, length, angle in degrees, width, bend].
const leaves = [
  [104, 490, 36, 158, 12, 2], [118, 488, 40, -148, 12, -2.5], [150, 506, 42, 128, 13, 2],
  [152, 504, 36, 68, 11.5, -2], [178, 482, 34, -120, 11, 2.5], [560, 404, 36, -48, 12, 2.5],
];
const leaf = ([x, y, len, a, w, bend]) => {
  const t = (a * Math.PI) / 180;
  return mark([x, y], [x + Math.cos(t) * len, y + Math.sin(t) * len], bend, w);
};
// The lit half of a leaf: a thinner mark along the side facing the moon.
const leafLit = ([x, y, len, a, w, bend]) => {
  const t = (a * Math.PI) / 180;
  return mark([x, y], [x + Math.cos(t) * len * 0.92, y + Math.sin(t) * len * 0.92], bend - Math.sign(Math.cos(t) || 1) * w * 0.22, w * 0.42);
};

// Song: three soft notes rising in an arc from the beak towards the moon, smaller as they go.
const note = (x, y, s, rot, op) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}">` +
  `<path d="${roundForm(4, -12, 26, 26, { n: 8, wobble: 0.06, seed: Math.round(y) })}" fill="url(#star-halo)"/>` +
  `<path d="${roundForm(0, 0, 8, 6, { n: 8, wobble: 0.05, seed: Math.round(x), rotate: -0.4 })}"/>` +
  `<path d="${mark([6.5, -2], [7.5, -33], -0.6, 1.8)}"/>` +
  `<path d="${mark([7.5, -33], [18, -17], 2.2, 2)}"/>` +
  `</g>`;
const notes = [note(298, 292, 1.15, -10, 1), note(256, 244, 0.95, -4, 0.9), note(216, 272, 0.76, 10, 0.75)];

const subject = [
  `<g id="moon-sky">` +
    `<!-- from characters/moon.svg#expression-awake -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('awake', { small: true, turn: 14, tilt: 6 })}</g>` +
    `</g>`,
  `<g id="song" fill="${C.glow}">${notes.join('')}</g>`,
  `<g id="branch" filter="url(#wash-branch)">` +
    `<path d="${stub}" fill="${C.tree}"/><path d="${twig}" fill="${C.tree}"/>` +
    leaves.map((l) => `<path d="${leaf(l)}" fill="${C.tree}"/>`).join('') +
    `<path d="${branchPath}" fill="url(#branch-g)"/>` +
    `<path d="${branchLit}" fill="${C.treeLit}"/>` +
    `<path d="${branchShade}" fill="${C.hillNear}" opacity="0.7"/>` +
    `<path d="${occlusion}" fill="${C.skyTop}" opacity="0.75" filter="url(#owl-occlusion)"/>` +
    leaves.map((l) => `<path d="${leafLit(l)}" fill="${C.treeLit}"/>`).join('') +
    `</g>`,
  `<g id="owl">` +
    `<!-- from characters/owl.svg#pose-sing + expression-singing -->` +
    `<g transform="translate(${O.x} ${O.y}) scale(${O.s})">${owlPose('sing')}</g>` +
    `</g>`,
];

const style = `
.twinkle { animation: twinkle 4.2s ease-in-out infinite; }
@keyframes twinkle { 50% { opacity: 0.55; } }
#song { transform-box: fill-box; transform-origin: center; animation: drift 5s ease-in-out infinite; }
@keyframes drift { 50% { transform: translate(-3px, -5px); } }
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
<g id="texture">${paper('paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
