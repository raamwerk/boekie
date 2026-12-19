// Generator for src/app/books/fox-friend/art/page-01.svg
// Page 1, "Dit is Vos. Vos woont in het bos. Maar Vos is alleen." Wide shot: Fox small and alone among tall beech
// trunks, facing right along a worn path. Morning light from the upper right. The text card (HTML) covers y 40-250.
// Forest helpers come from forest.mjs; Fox is copied from characters/fox.svg#pose-stand.
import { readFileSync, writeFileSync } from 'node:fs';
import { f, tuft, stem, leaf, fern, forest } from './forest.mjs';

const OUT = process.argv[2] ?? new URL('../page-01.svg', import.meta.url);
const SHEET = new URL('../characters/fox.svg', import.meta.url);

// ── palette (style guide) ──
const P = {
  skyTop: '#f5ead0', skyMid: '#f2e7ca', skyLow: '#e6e2c4', sun: '#fff3d4', haze: '#f3e8cc',
  far: '#cdd4bb', farShade: '#bcc6b4', farTrunk: '#b9bba3', farTrunkShade: '#a9ae9d',
  midTrunk: '#b3a496', midTrunkShade: '#958590', barkMark: '#7d6b72',
  leaf: '#87a07a', leafShade: '#5e7e74', leafLight: '#a3b885',
  bark: '#8a7466', barkMid: '#6e5b5a', barkDark: '#433848',
  groundTop: '#bdb67e', groundLow: '#9c9a64', groundLight: '#d8cd92', groundShade: '#8e9468',
  fgTop: '#7f8a60', fgLow: '#5f7458', fallen: '#c9a76a',
  grass: '#4f6f5c', grassLight: '#7d9a6a', grassAlt: '#5d7d64',
  rose: '#e48f8a', roseShade: '#b5677a', butter: '#f1cf6e', butterShade: '#c99a5e', butterCentre: '#d98a4a',
  shadow: '#5b4f7a', contact: '#3a3350',
};

const defs = [];
const { foliage, trunk, barkMarks, flower } = forest(P, defs);

const lens = (x0, x1, y, h) => `M${f(x0)} ${f(y)} C${f(x0 + (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1 - (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1)} ${f(y)} C${f(x1 - (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0 + (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0)} ${f(y)} Z`;

// ── composition ──
// Fox stands small at the left third on the worn path, facing right along it into the open, sunlit wood.
const FOX = { x: 196, y: 654, s: 0.54 }; // feet of Fox on the forest floor
const HORIZON = 584;

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shafts ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="590" cy="90" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.45" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.62" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.8" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="424" x2="0" y2="614" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.72" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="600" y1="0" x2="220" y2="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[22, 6, 582], [96, 8, 584], [166, 5, 580], [236, 7, 583], [282, 5, 581], [352, 8, 584], [404, 5, 580], [468, 7, 583], [520, 5, 581], [586, 8, 584]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 60 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[30, 580, 70, 22], [150, 584, 64, 18], [262, 581, 80, 20], [400, 583, 70, 22], [520, 579, 88, 26]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 120 + i, { base: P.far, shade: P.farShade, light: null, n: 24, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="424" width="600" height="190" fill="url(#horizon-haze)"/>');
bg.push('<path id="sun-shaft" d="M600 -10 L512 -10 L168 700 L296 700 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M600 120 L578 104 L400 640 L432 640 Z" fill="url(#shaft)" opacity="0.5"/>');

// ── midground: ground, light pool, path, mid trunks, bushes, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(${FOX.x + 14} ${FOX.y - 4}) scale(200 56)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C100 ${HORIZON - 6} 220 ${HORIZON - 2} 320 ${HORIZON + 1} C430 ${HORIZON + 5} 530 ${HORIZON - 3} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect y="584" width="600" height="226" fill="url(#light-pool)"/>');
// the worn path runs from the bottom edge to Fox's feet and on, narrowing, to the right into the light
mid.push(`<path id="path" d="M300 812 C250 760 132 708 144 668 C156 634 270 622 360 607 C392 605 424 596 440 587 L450 587 C444 597 420 608 390 616 C320 634 262 650 258 672 C254 704 380 760 470 812 Z" fill="${P.groundLight}" opacity="0.6"/>`);
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, w * 0.24)}" fill="${P.shadow}" opacity="0.3"/></g>`;
mid.push(midTree('tree-mid-2', 330, 618, 17, 22));
mid.push(midTree('tree-mid-3', 470, 632, 22, 23));
mid.push(midTree('tree-mid-4', 588, 654, 28, 24));
// a soft shaft of morning light over the mid trunks, from the upper right towards Fox
mid.push('<path id="sun-shaft-mid" d="M600 30 L560 -10 L250 650 L330 650 Z" fill="url(#shaft)" opacity="0.45"/>');
mid.push(foliage(468, 640, 76, 22, 51, { n: 30, flat: 0.9 }));
mid.push(foliage(64, 626, 54, 17, 52, { n: 24, flat: 0.9 }));
{
  let d = '';
  [[300, 700, 8, 20], [118, 728, 9, -40], [470, 686, 8, 70], [372, 744, 9, 150], [560, 730, 9, 110]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(410, 456, 664, 6)}"/><path d="${lens(520, 574, 700, 7)}"/><path d="${lens(56, 102, 686, 6)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(296, 680, 294, 664, 2, 1.3) + stem(306, 678, 309, 668, -2, 1.3)}"/></g>`);
mid.push(flower(294, 663, 4.6, -8, P.butter, P.butterShade, 1));
mid.push(flower(309, 667, 3.8, 10, P.rose, P.roseShade, 2));
mid.push(`<path d="${tuft(86, 668, 12, 3) + tuft(250, 630, 8, 4, 4) + tuft(410, 652, 10, 5) + tuft(530, 690, 14, 6) + tuft(326, 700, 9, 15, 4)}" fill="${P.grassLight}"/>`);

// ── subject: Fox, copied from the approved model sheet ──
const sheet = readFileSync(SHEET, 'utf8');
const start = sheet.indexOf('<g id="pose-stand"');
const end = sheet.indexOf('\n', start);
if (start < 0 || end < 0) throw new Error('pose-stand not found in characters/fox.svg');
const pose = sheet.slice(start, end).trimEnd()
  .replace(/^<g id="pose-stand" transform="[^"]*">/, `<g id="fox" transform="translate(${FOX.x} ${FOX.y}) scale(${FOX.s})">`);
const subject = `<!-- from characters/fox.svg#pose-stand (placed and scaled only) -->\n    ${pose}`;

// ── foreground: framing trunk at the left edge, darker ground, ferns ──
const fg = [];
defs.push(`<linearGradient id="fg-fade" x1="0" y1="0" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="0.32" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="fg-ground" x1="0" y1="740" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<g id="tree-front">${trunk(6, 830, -20, 92, 52, 31, { lean: -14, fill: P.bark, shadeColour: P.barkMid, fade: 'fg-fade' })}${barkMarks(16, 830, 56, 31)}</g>`);
fg.push(`<path d="M-10 752 C70 740 150 754 214 780 C238 790 254 802 262 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 764 C570 760 536 774 516 794 L508 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push(`<g id="ferns-right">${fern(628, 812, 120, -146, -26, 16, P.grassAlt)}${fern(614, 818, 86, -122, -16, 14, P.grass)}</g>`);
fg.push('<g id="fg-plants">');
fg.push(`<g id="ferns-left">${fern(-20, 810, 176, -30, 38, 15, P.grass)}${fern(-10, 814, 130, -48, 28, 11, P.grassAlt)}${fern(34, 818, 96, -70, 18, 12, P.grassAlt)}</g>`);
fg.push(`<path d="${tuft(180, 806, 30, 10, 5) + tuft(470, 808, 26, 8, 5)}" fill="${P.grass}"/>`);
fg.push('</g>');
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 1. Wide shot, light from the upper right, warm late morning. The text card (HTML) covers y 40-250. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
  <style>
    #ferns-left { transform-box: fill-box; transform-origin: 0% 100%; animation: sway 6s ease-in-out infinite alternate; }
    @keyframes sway { from { transform: rotate(-1.5deg); } to { transform: rotate(1.5deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g id="background">
    ${bg.join('\n    ')}
  </g>
  <g id="midground">
    ${mid.join('\n    ')}
  </g>
  <g id="subject">
    ${subject}
  </g>
  <g id="foreground">
    ${fg.join('\n    ')}
  </g>
  <g id="texture">
    <rect id="paper-grain" width="600" height="800" fill="url(#grain)" opacity="0.22" style="mix-blend-mode:multiply"/>
  </g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT instanceof URL ? OUT.pathname : OUT}: ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
