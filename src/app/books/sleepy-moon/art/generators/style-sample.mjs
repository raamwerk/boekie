// Builds characters/style-sample.svg: the moon's face, night sky, glow, a bit of landscape and the paper texture.
// Run: node src/app/books/sleepy-moon/art/generators/style-sample.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  r, roundForm, hill, mark, smooth, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';

const OUT = process.argv[2] ?? new URL('../characters/style-sample.svg', import.meta.url);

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
  moonCore: '#fff6da', moonBase: '#fbe4a2', moonWarm: '#f0c27e', moonEdge: '#dda08c', moonShadow: '#a58bc0',
  crater: '#ebc58f', craterRim: '#d7a56f', moonRim: '#d9975f',
  cheek: '#f29a8c', feature: '#33224d', brow: '#b27265', mouth: '#7c3b55', glint: '#fdf3d8',
  glow: '#ffe49a', star: '#fbe9b4',
};

const M = { x: 372, y: 288, R: 118 }; // the moon

// ---------- defs ----------
const moonShape = roundForm(0, 0, M.R, M.R * 0.985, { n: 12, wobble: 0.012, seed: 4 });
const defs = [
  verticalGradient('sky', 0, 640, [[0, C.skyTop], [0.42, C.skyMid], [0.78, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 330, C.glow, 0.3),
  glowGradient('glow-halo', M.x, M.y, 175, '#fff1c1', 0.75),
  glowGradient('bloom-violet', 110, 400, 270, C.bloomViolet, 0.5),
  glowGradient('bloom-teal', 540, 90, 250, C.bloomTeal, 0.45),
  `<linearGradient id="far-lit" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.hillFar}"/><stop offset="0.62" stop-color="${C.hillFarLit}"/><stop offset="1" stop-color="${C.hillFar}"/></linearGradient>`,
  `<linearGradient id="mid-lit" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.hillMid}"/><stop offset="0.6" stop-color="${C.hillMidLit}"/><stop offset="1" stop-color="${C.hillMid}"/></linearGradient>`,
  `<linearGradient id="near-lit" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.hillNear}"/><stop offset="0.65" stop-color="${C.hillNearLit}"/><stop offset="1" stop-color="${C.hillNear}"/></linearGradient>`,
  `<path id="moon-shape" d="${moonShape}"/>`,
  `<clipPath id="moon-clip"><use href="#moon-shape"/></clipPath>`,
  // Moon body: warm core towards the upper left, rose edge, lavender shadow wash on the lower right.
  `<radialGradient id="moon-fill" cx="-30" cy="-38" r="165" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.moonCore}"/><stop offset="0.5" stop-color="${C.moonBase}"/><stop offset="0.86" stop-color="${C.moonWarm}"/><stop offset="1" stop-color="${C.moonEdge}"/></radialGradient>`,
  // Pigment pooling: a thin, slightly darker warm band just inside the edge, as where a wash dries.
  `<radialGradient id="moon-pool" cx="0" cy="0" r="${M.R}" gradientUnits="userSpaceOnUse"><stop offset="0.9" stop-color="${C.moonRim}" stop-opacity="0"/><stop offset="0.975" stop-color="${C.moonRim}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.moonRim}" stop-opacity="0.1"/></radialGradient>`,
  `<radialGradient id="moon-shade" cx="-62" cy="-74" r="250" gradientUnits="userSpaceOnUse"><stop offset="0.7" stop-color="${C.moonShadow}" stop-opacity="0"/><stop offset="0.9" stop-color="${C.moonShadow}" stop-opacity="0.32"/><stop offset="1" stop-color="${C.moonShadow}" stop-opacity="0.55"/></radialGradient>`,
  `<radialGradient id="cheek"><stop offset="0" stop-color="${C.cheek}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${C.cheek}" stop-opacity="0.5"/><stop offset="1" stop-color="${C.cheek}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 3 }),
  washFilter('wash-fine', { scale: 2.5, blur: 0.4, seed: 8 }),
  washFilter('wash-moon', { scale: 2.5, blur: 0.4, seed: 8, region: [-140, -140, 280, 280] }),
  softFilter('mist-blur', 7),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  ...paperDefs('paper'),
];

// ---------- background: sky, blooms, stars, glow, far hills, mist ----------
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < M.R + 40;
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-teal)"/>`,
  `<g id="stars">${starfield({ seed: 7, count: 46, y1: 470, keepOut: nearMoon, fill: C.star })}` +
    glowStar(118, 128, 12, 0.12, C.star, 'star-halo') + glowStar(212, 400, 8, -0.2, C.star, 'star-halo') + glowStar(548, 210, 9.5, 0.3, C.star, 'star-halo') + `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];
const farRidge = [[-20, 500], [70, 470], [170, 486], [270, 462], [380, 474], [470, 452], [560, 470], [620, 462]];
background.push(
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x - 4, y + 7]))}" fill="${C.hillFar}" opacity="0.85"/>` +
    `<path d="${hill(farRidge)}" fill="none" stroke="${C.hillNear}" stroke-width="2" opacity="0.25"/></g>`,
  `<path id="mist" d="${smooth([[-30, 520], [120, 500], [300, 512], [470, 494], [640, 508], [640, 548], [420, 540], [200, 552], [-30, 545]])}" fill="${C.mist}" opacity="0.42" filter="url(#mist-blur)"/>`,
);

// ---------- midground: mid hill with two sleeping houses and soft trees ----------
const midRidge = [[-20, 552], [80, 530], [190, 540], [300, 522], [400, 530], [500, 515], [620, 528]];
const house = (id, x, y, w, h, roofH, flip = false) => {
  // x,y = bottom-left on the ridge; the moonlit side is the right side (moon is upper right).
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
    `<path d="M${P(w * 0.2, -h * 0.55)}h${s * w * 0.18}v${r(h * 0.24)}h${-s * w * 0.18}Z" fill="${C.window}"/>` +
    `<path d="M${P(w * 0.72, -h * 0.6)}h${s * w * 0.15}v${r(h * 0.22)}h${-s * w * 0.15}Z" fill="${C.window}" opacity="0.8"/>` +
    `<path d="M${P(w * 0.08, 4)}v${-r(h * 0.42)}h${s * w * 0.13}v${r(h * 0.42)}Z" fill="${C.window}"/>` +
    `</g>`
  );
};
const tree = (id, x, y, h, w, seed) => {
  // Poplar-like soft flame: a narrow top, a full belly, moonlight on the right flank.
  const pts = [[x, y - h], [x + w * 0.42, y - h * 0.62], [x + w * 0.52, y - h * 0.22], [x + w * 0.2, y], [x - w * 0.24, y + 1], [x - w * 0.5, y - h * 0.25], [x - w * 0.34, y - h * 0.66]];
  const lit = [[x + w * 0.06, y - h * 0.9], [x + w * 0.4, y - h * 0.6], [x + w * 0.48, y - h * 0.25], [x + w * 0.24, y - h * 0.18], [x + w * 0.2, y - h * 0.55]];
  return (
    `<g id="${id}" filter="url(#wash-fine)">` +
    `<path d="${smooth(pts)}" fill="${C.tree}"/>` +
    `<path d="${smooth(lit)}" fill="${C.treeLit}" opacity="0.95"/>` +
    `<path d="${mark([x + 1, y + 6], [x, y - h * 0.15], 0.5, 1.6)}" fill="${C.roof}"/>` +
    `</g>`
  );
};
const midground = [
  `<g id="hill-mid" filter="url(#wash)">` +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x - 5, y + 9]))}" fill="${C.hillMid}"/>` +
    `</g>`,
  tree('tree-1', 92, 536, 62, 30, 1),
  tree('tree-2', 116, 540, 40, 22, 2),
  house('house-1', 168, 541, 44, 30, 22),
  house('house-2', 232, 535, 34, 24, 18),
  tree('tree-3', 470, 524, 52, 26, 3),
  // Ambient occlusion where the houses meet the hill.
  `<path d="${smooth([[160, 546], [220, 538], [282, 540], [282, 548], [220, 548], [160, 552]])}" fill="${C.hillNear}" opacity="0.45" filter="url(#mist-blur)"/>`,
];

// ---------- subject: the moon, awake ----------
const crater = (x, y, rx, ry, seed) =>
  `<path d="${roundForm(x, y, rx, ry, { n: 7, wobble: 0.12, seed })}" fill="${C.crater}" stroke="${C.craterRim}" stroke-width="1.4" stroke-opacity="0.6" opacity="0.45"/>`;
const eye = (x, y, rx, ry, lean) =>
  `<path d="${roundForm(x, y, rx, ry, { n: 8, wobble: 0.02, seed: 2, rotate: lean })}" fill="${C.feature}"/>` +
  `<path d="${roundForm(x - rx * 0.32, y - ry * 0.36, rx * 0.34, rx * 0.34, { n: 6, wobble: 0.04, seed: 5 })}" fill="${C.glint}"/>` +
  `<path d="${roundForm(x + rx * 0.35, y + ry * 0.38, rx * 0.15, rx * 0.15, { n: 5, wobble: 0.04, seed: 6 })}" fill="${C.glint}" opacity="0.8"/>`;
// Face turned a little to the left: features shifted left of centre, far (right) eye a touch narrower.
const face = [
  `<path d="${roundForm(-76, 40, 30, 20, { n: 8, wobble: 0.05, seed: 9 })}" fill="url(#cheek)"/>`,
  `<path d="${roundForm(40, 40, 26, 19, { n: 8, wobble: 0.05, seed: 10 })}" fill="url(#cheek)"/>`,
  eye(-46, 10, 15, 19.5, 0),
  eye(20, 10, 13.5, 19, 0),
  // lashes: one small flick at each outer corner
  `<path d="${mark([-59, 1], [-71, -7], 0.8, 2)}" fill="${C.feature}"/>`,
  `<path d="${mark([32, 1], [43, -7], -0.8, 1.9)}" fill="${C.feature}"/>`,
  // brows: soft, a little raised (awake)
  `<path d="${mark([-62, -24], [-32, -27], -3, 2.4)}" fill="${C.brow}"/>`,
  `<path d="${mark([6, -27], [33, -23], -3, 2.2)}" fill="${C.brow}"/>`,
  // nose: a small warm curve
  `<path d="${mark([-16, 27], [-9, 35], -1.8, 1.5)}" fill="${C.brow}" opacity="0.85"/>`,
  // mouth: a small, gentle closed smile
  `<path d="${mark([-30, 50], [2, 51], 4, 2.6)}" fill="${C.mouth}"/>`,
];
const subject = [
  `<g id="moon" transform="translate(${M.x} ${M.y})">` +
    `<g id="moon-body" filter="url(#wash-moon)">` +
    `<use href="#moon-shape" fill="url(#moon-fill)"/>` +
    `<g clip-path="url(#moon-clip)">` +
    crater(46, -72, 22, 15, 1) + crater(82, -38, 9, 7, 2) + crater(-70, -70, 11, 8, 3) + crater(78, 58, 14, 11, 4) +
    `<use href="#moon-shape" fill="url(#moon-shade)"/>` +
    `</g>` +
    `<use href="#moon-shape" fill="url(#moon-pool)"/>` +
    `</g>` +
    `<g id="moon-face">${face.join('')}</g>` +
    `</g>`,
];

// ---------- foreground: near hill (calm, dark: the bottom text zone) ----------
const nearRidge = [[-20, 612], [100, 596], [230, 606], [360, 590], [480, 600], [620, 588]];
const foreground = [
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="url(#near-lit)"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x - 5, y + 8]))}" fill="${C.hillNear}"/>` +
    `</g>`,
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${defs.join('\n')}
</defs>
<g id="background">${background.join('')}</g>
<g id="midground">${midground.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${foreground.join('')}</g>
<g id="texture">${paper('paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
