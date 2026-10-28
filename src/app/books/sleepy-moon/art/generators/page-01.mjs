// Builds page-01.svg: "Een slapend dorpje in de nacht, met de maan hoog in de lucht."
// Wide establishing shot: the sleeping village on the middle hills, the moon small and high (awake),
// and the dark near hill below as the bottom text zone (about y 570–745).
// Run: node src/app/books/sleepy-moon/art/generators/page-01.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  r, hill, smooth, roundForm, mark, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient,
  verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';

const OUT = process.argv[2] ?? new URL('../page-01.svg', import.meta.url);

// Palette (style guide, "Deep night" key).
const C = {
  skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a', horizon: '#56508f',
  bloomViolet: '#5a4796', bloomTeal: '#2a5c8c',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillMid: '#222f69', hillMidLit: '#46549a',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2',
  wall: '#2c3672', wallLit: '#4a5596', roof: '#1c2358', window: '#10173f',
  tree: '#1a2459', treeLit: '#34418a',
  glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 418, y: 158, s: 0.44 }; // the moon: small and high, upper right
const R = MOON_R * M.s;
const LIT = M.x / 600; // where the moonlight peaks on the hills, as a gradient offset

// A horizontal light gradient for a hill: brightest under the moon, darker towards both edges.
const litGradient = (id, dark, lit, spread) =>
  `<linearGradient id="${id}" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
  `<stop offset="0" stop-color="${dark}"/><stop offset="${r(Math.max(0.05, LIT - spread) * 100) / 100}" stop-color="${dark}"/>` +
  `<stop offset="${r(LIT * 100) / 100}" stop-color="${lit}"/><stop offset="${r(Math.min(0.98, LIT + spread) * 100) / 100}" stop-color="${dark}"/>` +
  `<stop offset="1" stop-color="${dark}"/></linearGradient>`;

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 520, [[0, C.skyTop], [0.38, C.skyMid], [0.78, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 250, C.glow, 0.24),
  glowGradient('glow-halo', M.x, M.y, R * 1.9, C.halo, 0.7),
  glowGradient('bloom-violet', 90, 330, 260, C.bloomViolet, 0.45),
  glowGradient('bloom-teal', 560, 40, 230, C.bloomTeal, 0.4),
  litGradient('far-lit', C.hillFar, C.hillFarLit, 0.42),
  litGradient('mid-lit', C.hillMid, C.hillMidLit, 0.4),
  litGradient('near-lit', C.hillNear, C.hillNearLit, 0.34),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 3 }),
  washFilter('wash-fine', { scale: 2.5, blur: 0.4, seed: 8 }),
  softFilter('mist-blur', 7),
  softFilter('ao-blur', 3),
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow, far hills, mist ----------
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 44;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [86, 92, 10, 0.12, 0],
  [214, 230, 7.5, -0.2, -1.6],
  [548, 318, 8, 0.3, -2.7],
  [300, 48, 6.5, -0.1, -0.9],
  [44, 300, 7, 0.2, -3.3],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">` +
    starfield({ seed: 34, count: 70, x0: 20, x1: 572, y0: 10, y1: 410, keepOut: (x, y) => nearMoon(x, y) || nearBright(x, y), fill: C.star }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

const farRidge = [[-20, 448], [70, 430], [170, 442], [270, 422], [370, 432], [460, 414], [540, 428], [620, 420]];
background.push(
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x - 4, y + 10]))}" fill="${C.hillFar}" opacity="0.8"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 466], [110, 452], [290, 462], [460, 444], [640, 454], [640, 492], [420, 486], [200, 498], [-30, 490]])}" fill="${C.mist}" opacity="0.4" filter="url(#mist-blur)"/>`,
);

// ---------- midground: the middle hill with the sleeping village ----------
const midRidge = [[-20, 500], [80, 484], [180, 492], [270, 476], [360, 484], [450, 470], [540, 482], [620, 474]];
// Height of a ridge at x (linear between the hand-placed points; close enough to the smooth curve).
const ridgeY = (ridge, x) => {
  for (let i = 0; i < ridge.length - 1; i++) {
    const [x0, y0] = ridge[i];
    const [x1, y1] = ridge[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return ridge[ridge.length - 1][1];
};

// House and poplar after style-sample.mjs (not yet in a shared module). The moonlit side is the right.
const house = (id, x, y, w, h, roofH, flip = false) => {
  // x,y = bottom-left on the ground
  const s = flip ? -1 : 1;
  const ox = flip ? x + w : x;
  const P = (dx, dy) => `${r(ox + s * dx)} ${r(y + dy)}`;
  const side = w * 0.38;
  return (
    `<g id="${id}" filter="url(#wash-fine)">` +
    `<path d="M${P(-2, 6)}L${P(-1, -h)}L${P(w * 0.62, -h - 1)}L${P(w * 0.62, 6)}Z" fill="${C.wall}"/>` +
    `<path d="M${P(w * 0.62, 6)}L${P(w * 0.62, -h - 1)}L${P(w * 0.62 + side, -h + 2)}L${P(w * 0.62 + side, 6)}Z" fill="${C.wallLit}"/>` +
    `<path d="M${P(-6, -h + 2)}L${P(w * 0.31, -h - roofH)}L${P(w * 0.68, -h + 1)}Z" fill="${C.roof}"/>` +
    `<path d="M${P(w * 0.31, -h - roofH)}L${P(w * 0.31 + side + 4, -h - roofH + 4)}L${P(w * 0.62 + side + 4, -h + 4)}L${P(w * 0.68, -h + 1)}Z" fill="${C.hillMid}"/>` +
    `<path d="M${P(w * 0.2, -h * 0.55)}h${r(s * w * 0.18)}v${r(h * 0.24)}h${r(-s * w * 0.18)}Z" fill="${C.window}"/>` +
    `<path d="M${P(w * 0.72, -h * 0.6)}h${r(s * w * 0.15)}v${r(h * 0.22)}h${r(-s * w * 0.15)}Z" fill="${C.window}" opacity="0.8"/>` +
    `<path d="M${P(w * 0.08, 4)}v${-r(h * 0.42)}h${r(s * w * 0.13)}v${r(h * 0.42)}Z" fill="${C.window}"/>` +
    `</g>`
  );
};
// The moonlit flank faces the moon: on the right of trees left of her, on the left of trees right of her.
const facing = (x) => (x > M.x ? -1 : 1);
const tree = (id, x, y, h, w) => {
  // Poplar-like soft flame: a narrow top, a full belly, moonlight on the flank towards the moon.
  const pts = [[x, y - h], [x + w * 0.42, y - h * 0.62], [x + w * 0.52, y - h * 0.22], [x + w * 0.2, y], [x - w * 0.24, y + 1], [x - w * 0.5, y - h * 0.25], [x - w * 0.34, y - h * 0.66]];
  const lit = [[x + w * 0.06, y - h * 0.9], [x + w * 0.4, y - h * 0.6], [x + w * 0.48, y - h * 0.25], [x + w * 0.24, y - h * 0.18], [x + w * 0.2, y - h * 0.55]];
  const m = (pp) => pp.map(([px, py]) => [x + (px - x) * facing(x), py]);
  return (
    `<g id="${id}" filter="url(#wash-fine)">` +
    `<path d="${smooth(m(pts))}" fill="${C.tree}"/>` +
    `<path d="${smooth(m(lit))}" fill="${C.treeLit}" opacity="0.95"/>` +
    `<path d="${mark([x + 1, y + 6], [x, y - h * 0.15], 0.5, 1.6)}" fill="${C.roof}"/>` +
    `</g>`
  );
};
// Soft occlusion where a building or tree meets the hill.
const ao = (x0, x1, y) =>
  `<path d="${smooth([[x0, y + 2], [(x0 + x1) / 2, y - 2], [x1, y + 1], [x1, y + 7], [(x0 + x1) / 2, y + 8], [x0, y + 7]])}" fill="${C.hillNear}" opacity="0.5" filter="url(#ao-blur)"/>`;

// A low bush of three soft lumps; the lump towards the moon catches a little light.
const bush = (id, x, y, w, h, seed) => {
  const X = (k) => x + k * w * facing(x);
  const body = [[X(-0.5), y + 2], [X(-0.47), y - h * 0.45], [X(-0.3), y - h * 0.7], [X(-0.14), y - h * 0.6], [X(0.02), y - h], [X(0.22), y - h * 0.9],
    [X(0.34), y - h * 0.62], [X(0.48), y - h * 0.4], [X(0.5), y + 2]];
  const lit = [[X(0.06), y - h * 0.9], [X(0.22), y - h * 0.84], [X(0.36), y - h * 0.56], [X(0.46), y - h * 0.3], [X(0.3), y - h * 0.42], [X(0.16), y - h * 0.66]];
  return (
    `<g id="${id}" filter="url(#wash-fine)">` +
    `<path d="${smooth(body)}" fill="${C.tree}"/>` +
    `<path d="${smooth(lit)}" fill="${C.treeLit}" opacity="${r(0.6 + (seed % 3) * 0.08)}"/>` +
    `</g>`
  );
};

// [kind, id, x, width, height, roof height, extra sink]; houses are placed by their left edge, trees by their centre.
const back = [
  ['tree', 'poplar-1', 46, 20, 58],
  ['house', 'house-1', 62, 40, 28, 20],
  ['tree', 'poplar-2', 124, 16, 42],
  ['house', 'house-2', 140, 50, 34, 24],
  ['house', 'house-3', 214, 36, 26, 18],
  ['tree', 'poplar-3', 264, 22, 68],
  ['tree', 'poplar-4', 282, 15, 42],
  ['house', 'house-4', 300, 44, 31, 22],
  ['house', 'house-5', 368, 34, 24, 17],
  ['tree', 'poplar-5', 424, 18, 48],
  ['tree', 'poplar-6', 524, 20, 54],
  ['tree', 'poplar-7', 540, 14, 34],
];
const front = [
  // a second row lower on the slope, overlapping the first
  ['bush', 'bush-1', 96, 34, 15, 0, 22],
  ['house', 'house-6', 102, 44, 30, 21, 22],
  ['tree', 'poplar-8', 186, 24, 56, 0, 24],
  ['house', 'house-7', 222, 46, 32, 22, 28],
  ['bush', 'bush-2', 294, 30, 13, 0, 30],
  ['house', 'house-8', 326, 38, 27, 19, 22],
  ['bush', 'bush-3', 392, 36, 14, 0, 20],
  ['bush', 'bush-4', 470, 28, 12, 0, 10],
];
const place = ([kind, id, x, w, h, roofH, sink = 0], i) => {
  if (kind === 'house') {
    const y = ridgeY(midRidge, x + w / 2) + 6 + sink;
    return ao(x - 6, x + w + 4, y + 4) + house(id, x, y, w, h, roofH);
  }
  const y = ridgeY(midRidge, x) + 6 + sink;
  return ao(x - w * 0.5, x + w * 0.5, y) + (kind === 'tree' ? tree(id, x, y, h, w) : bush(id, x, y, w, h, i));
};
const midground = [
  `<g id="hill-mid" filter="url(#wash)">` +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x - 5, y + 9]))}" fill="${C.hillMid}"/>` +
    `</g>`,
  `<g id="village">${back.map(place).join('')}${front.map(place).join('')}</g>`,
];

// ---------- subject: the moon, awake, looking down at the village ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-awake -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('awake', { small: true, turn: -14 })}</g>` +
    `</g>`,
];

// ---------- foreground: the near hill (calm and dark: the bottom text zone) ----------
const nearRidge = [[-20, 566], [90, 550], [210, 560], [330, 546], [450, 556], [540, 542], [620, 550]];
const foreground = [
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="url(#near-lit)"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x - 5, y + 8]))}" fill="${C.hillNear}"/>` +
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
