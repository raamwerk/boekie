// Generator for src/app/books/fox-friend/art/cover.svg
// Fox alone in the sunlit beech wood, looking hopefully up and to the right. The title (HTML) sits over y 30-330.
// Forest helpers come from forest.mjs; Fox is copied from characters/fox.svg#pose-look-up.
import { readFileSync, writeFileSync } from 'node:fs';
import { f, tuft, stem, leaf, fern, forest } from './forest.mjs';

const OUT = process.argv[2] ?? new URL('../cover.svg', import.meta.url);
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
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, 7)}" fill="${P.shadow}" opacity="0.3"/></g>`;

// ── composition ──
const FOX = { x: 288, y: 738, s: 1.32 }; // feet of Fox on the forest floor
const HORIZON = 612;

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shaft ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="580" cy="110" r="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.65" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.8" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="440" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.7" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="600" y1="0" x2="260" y2="720" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[64, 8, 606], [196, 9, 604], [300, 6, 608], [392, 8, 606], [470, 6, 610], [596, 7, 608]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 50 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[40, 604, 80, 28], [180, 610, 86, 26], [330, 606, 76, 24], [470, 608, 90, 30], [590, 602, 70, 32]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 100 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="440" width="600" height="200" fill="url(#horizon-haze)"/>');
bg.push('<path id="sun-shaft" d="M600 -10 L500 -10 L200 720 L330 720 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M600 90 L572 70 L420 700 L456 700 Z" fill="url(#shaft)" opacity="0.5"/>');

// ── midground: ground, light pool, path, mid trunks, bushes, flowers, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(${FOX.x + 10} ${FOX.y - 6}) scale(250 70)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C90 ${HORIZON - 8} 200 ${HORIZON - 4} 300 ${HORIZON} C420 ${HORIZON + 6} 520 ${HORIZON - 4} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect y="600" width="600" height="210" fill="url(#light-pool)"/>');
mid.push(`<path id="path" d="M560 812 C520 776 470 752 410 736 C360 722 330 704 360 680 C384 662 430 640 470 622 L486 622 C452 642 412 664 402 682 C392 702 430 716 470 728 C530 746 590 776 610 800 V812 Z" fill="${P.groundLight}" opacity="0.6"/>`);
mid.push(midTree('tree-mid-left', 36, 640, 30, 9));
mid.push(midTree('tree-mid-right', 556, 644, 30, 8));
mid.push(foliage(118, 646, 74, 26, 41, { n: 30, flat: 0.9 }));
mid.push(foliage(560, 648, 76, 28, 42, { n: 30, flat: 0.9 }));
{
  let d = '';
  [[118, 712, 10, 20], [420, 690, 9, -30], [520, 724, 11, 60], [205, 678, 8, 110], [330, 772, 10, 160]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(80, 128, 690, 7)}"/><path d="${lens(470, 520, 676, 7)}"/><path d="${lens(150, 214, 770, 9)}"/></g>`);
mid.push(`<g fill="${P.leafShade}"><path d="${stem(446, 688, 444, 664, 3, 1.6) + stem(458, 684, 462, 670, -2, 1.6) + stem(84, 680, 88, 662, 2, 1.6)}"/></g>`);
mid.push(flower(444, 662, 7, -8, P.rose, P.roseShade, 1));
mid.push(flower(462, 669, 5.5, 10, P.butter, P.butterShade, 2));
mid.push(flower(88, 661, 6, 6, P.rose, P.roseShade, 3));
mid.push(`<path d="${tuft(60, 690, 16, 3) + tuft(250, 650, 11, 4) + tuft(400, 700, 15, 5) + tuft(540, 690, 18, 6) + tuft(352, 652, 10, 15, 4) + tuft(196, 720, 12, 16, 4)}" fill="${P.grassLight}"/>`);

// ── subject: Fox, copied from the approved model sheet ──
const sheet = readFileSync(SHEET, 'utf8');
const start = sheet.indexOf('<g id="pose-look-up"');
const end = sheet.indexOf('\n', start);
if (start < 0 || end < 0) throw new Error('pose-look-up not found in characters/fox.svg');
const pose = sheet.slice(start, end).trimEnd()
  .replace(/^<g id="pose-look-up" transform="[^"]*">/, `<g id="fox" transform="translate(${FOX.x} ${FOX.y}) scale(${FOX.s})">`);
const subject = `<!-- from characters/fox.svg#pose-look-up (placed and scaled only) -->\n    ${pose}`;

// ── foreground: framing trunk, darker ground band, ferns, a flower, the swaying leaf spray ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="740" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 762 C60 748 140 764 210 786 C240 796 264 804 280 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 770 C566 766 530 780 512 796 C506 802 504 808 504 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push('<g id="fg-plants">');
fg.push(fern(-24, 806, 196, -28, 42, 15, P.grass));
fg.push(fern(-14, 812, 150, -44, 32, 11, P.grassAlt));
fg.push(fern(28, 816, 112, -66, 20, 12, P.grassAlt));
fg.push(`<g id="ferns-right">${fern(626, 808, 184, -154, -40, 16, P.grass)}${fern(616, 812, 140, -140, -32, 13, P.grassAlt)}${fern(592, 820, 100, -116, -18, 14, P.grassAlt)}</g>`);
fg.push(`<path d="${tuft(470, 806, 40, 8, 6) + tuft(170, 808, 34, 10, 5)}" fill="${P.grass}"/>`);
fg.push(`<g fill="${P.leafShade}"><path d="${stem(126, 808, 120, 752, 5, 2.4)}"/>${leaf(123, 786, 22, -150, 6)}</g>`);
fg.push(flower(120, 749, 12, -10, P.rose, P.roseShade, 4, 0.8));
fg.push('</g>');
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: cover. Light from the upper right, warm late morning. The title (HTML) covers y 30-330. -->
  <defs>
    ${defs.join('\n    ')}
  </defs>
  <style>
    #ferns-right { transform-box: fill-box; transform-origin: 100% 100%; animation: sway 6s ease-in-out infinite alternate; }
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
