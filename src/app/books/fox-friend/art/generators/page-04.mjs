// Generator for src/app/books/fox-friend/art/page-04.svg
// Page 4: "Daar is Egel! 'Wil jij mijn vriendje zijn?' 'Au!' zegt Vos. Egel prikt."
// Medium-close: Fox (left, facing right) has just touched Hedgehog's spines and recoils (pose-ouch); Hedgehog (right of centre,
// facing left towards Fox) is startled, spines up. A tiny burst between paw and spines marks the prick. The text (HTML)
// sits over y 40-250. Left page of the 4|5 spread: horizon at y 600, morning key, the spine side (right edge) stays quiet.
// Forest helpers come from forest.mjs; Fox comes from foxPose() in
// fox.mjs; Hedgehog's pose-startled group (and the defs it uses) is copied unchanged from characters/hedgehog.svg.
import { readFileSync, writeFileSync } from 'node:fs';
import { foxPose } from './fox.mjs';
import { f, tuft, stem, leaf, fern, forest } from './forest.mjs';

const OUT = process.argv[2] ?? new URL('../page-04.svg', import.meta.url);
const HEDGEHOG_SHEET = new URL('../characters/hedgehog.svg', import.meta.url);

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
  shadow: '#5b4f7a', contact: '#3a3350', ouch: '#b0493c',
};

const defs = [];
const { foliage, trunk, barkMarks, flower } = forest(P, defs);

const lens = (x0, x1, y, h) => `M${f(x0)} ${f(y)} C${f(x0 + (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1 - (x1 - x0) * 0.25)} ${f(y - h)} ${f(x1)} ${f(y)} C${f(x1 - (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0 + (x1 - x0) * 0.25)} ${f(y + h * 0.8)} ${f(x0)} ${f(y)} Z`;
const midTree = (id, x, yb, w, seed) => `<g id="${id}">${trunk(x, yb, -20, w * 1.35, w * 0.85, seed, { fill: P.midTrunk, shadeColour: P.midTrunkShade, fade: 'mid-fade' })}${barkMarks(x, yb, w, seed)}<path d="${lens(x - w * 1.3, x + w * 1.1, yb + 2, 7)}" fill="${P.shadow}" opacity="0.3"/></g>`;

// ── composition ──
const HORIZON = 600; // shared with page 5 (facing page) and pages 2-3
const S = 1.4; // medium-close: one scale for both characters (their sheets share a base scale)
const FOX = { x: 304, y: 738 }; // feet of Fox
const HEDGEHOG = { x: 448, y: 738 }; // feet of Hedgehog
const PRICK = { x: 406, y: 632 }; // between Fox's lifted paw and Hedgehog's front spines

// ── background: sky, sun glow, far trunks, far bushes, haze, sun shaft ──
const bg = [];
defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${HORIZON}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="0.55" stop-color="${P.skyMid}"/><stop offset="1" stop-color="${P.skyLow}"/></linearGradient>`);
defs.push(`<radialGradient id="sun-glow" cx="580" cy="110" r="480" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`);
defs.push(`<linearGradient id="far-fade" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.6" stop-color="${P.haze}" stop-opacity="0.94"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0.2"/></linearGradient>`);
defs.push(`<linearGradient id="mid-fade" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}"/><stop offset="0.5" stop-color="${P.haze}" stop-opacity="0.95"/><stop offset="0.65" stop-color="${P.haze}" stop-opacity="0.5"/><stop offset="0.8" stop-color="${P.haze}" stop-opacity="0.12"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="horizon-haze" x1="0" y1="430" x2="0" y2="630" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="0.7" stop-color="${P.haze}" stop-opacity="0.75"/><stop offset="1" stop-color="${P.haze}" stop-opacity="0"/></linearGradient>`);
defs.push(`<linearGradient id="shaft" x1="600" y1="0" x2="340" y2="740" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.sun}" stop-opacity="0.9"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></linearGradient>`);

bg.push(`<rect width="600" height="800" fill="url(#sky)"/>`, `<rect width="600" height="800" fill="url(#sun-glow)"/>`);
bg.push('<g id="far-trunks">');
[[18, 8, 596], [164, 7, 598], [306, 9, 594], [398, 6, 598], [486, 8, 596], [584, 7, 594]].forEach(([x, w, yb], i) => {
  bg.push(trunk(x, yb, -20, w * 1.4, w, 80 + i, { fill: P.farTrunk, shadeColour: P.farTrunkShade, fade: 'far-fade' }));
});
bg.push('</g>');
bg.push('<g id="far-bushes">');
[[60, 596, 92, 26], [236, 598, 84, 22], [600, 596, 70, 24]].forEach(([x, y, rx, ry], i) => {
  bg.push(foliage(x, y, rx, ry, 130 + i, { base: P.far, shade: P.farShade, light: null, n: 26, flat: 0.9 }));
});
bg.push('</g>');
bg.push('<rect y="430" width="600" height="200" fill="url(#horizon-haze)"/>');
bg.push('<path id="sun-shaft" d="M600 -10 L520 -10 L320 740 L470 740 Z" fill="url(#shaft)"/>');
bg.push('<path id="sun-shaft-thin" d="M600 170 L582 150 L530 700 L566 700 Z" fill="url(#shaft)" opacity="0.5"/>');

// ── midground: ground, light pool, path, mid trunks, bushes, leaves, tufts ──
const mid = [];
defs.push(`<linearGradient id="ground-g" x1="0" y1="${HORIZON}" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundTop}"/><stop offset="1" stop-color="${P.groundLow}"/></linearGradient>`);
defs.push(`<radialGradient id="light-pool" cx="0" cy="0" r="1" gradientTransform="translate(370 ${FOX.y - 6}) scale(250 64)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.groundLight}"/><stop offset="0.6" stop-color="${P.groundLight}" stop-opacity="0.6"/><stop offset="1" stop-color="${P.groundLight}" stop-opacity="0"/></radialGradient>`);
mid.push(`<path id="ground" d="M-10 ${HORIZON + 2} C90 ${HORIZON - 4} 200 ${HORIZON + 2} 300 ${HORIZON} C420 ${HORIZON - 4} 520 ${HORIZON + 4} 610 ${HORIZON} V810 H-10 Z" fill="url(#ground-g)"/>`);
mid.push('<rect y="600" width="600" height="210" fill="url(#light-pool)"/>');
// the worn path from page 3 runs on behind the two of them, into the wood
mid.push(`<path id="path" d="M-10 668 C60 652 140 644 220 640 C300 636 380 630 450 618 C490 611 520 606 540 604 L560 604 C530 612 500 622 470 632 C400 652 300 662 220 668 C140 674 60 684 -10 700 Z" fill="${P.groundLight}" opacity="0.5"/>`);
mid.push(midTree('tree-mid-left', 92, 630, 40, 14));
mid.push(midTree('tree-mid-back', 206, 616, 16, 16));
mid.push(midTree('tree-mid-right', 572, 616, 18, 15));
mid.push(foliage(40, 636, 76, 26, 46, { n: 28, flat: 0.9 }));
mid.push(foliage(606, 626, 50, 18, 47, { n: 22, flat: 0.9, light: null }));
{
  let d = '';
  [[130, 700, 10, 20], [470, 690, 9, -30], [560, 760, 11, 60], [40, 742, 9, 140], [250, 784, 10, 160]].forEach(([x, y, l, a]) => { d += leaf(x, y, l, a, l * 0.35); });
  mid.push(`<g id="fallen-leaves" fill="${P.fallen}">${d}</g>`);
}
mid.push(`<g id="dapples" fill="${P.groundLight}" opacity="0.8"><path d="${lens(500, 556, 704, 6)}"/><path d="${lens(150, 210, 772, 8)}"/></g>`);
mid.push(`<path d="${tuft(30, 690, 12, 23) + tuft(200, 652, 9, 24, 4) + tuft(520, 676, 11, 25) + tuft(332, 626, 8, 27, 4)}" fill="${P.grassLight}"/>`);

// ── subject: Fox, Hedgehog and the prick ──
const subj = [];
const fox = foxPose('ouch').replace(/^<g id="([^"]*)">/, `<g id="$1" transform="translate(${FOX.x} ${FOX.y}) scale(${S})">`);
subj.push(`<!-- from characters/fox.svg#pose-ouch + expression-ouch (placed and scaled only) -->\n    ${fox}`);
const hedgehogSheet = readFileSync(HEDGEHOG_SHEET, 'utf8').split('\n');
const hedgehogPose = hedgehogSheet.find((l) => l.startsWith('<g id="pose-startled"'));
if (!hedgehogPose) throw new Error('pose-startled not found in characters/hedgehog.svg');
// the defs that pose uses (its shapes, clips and contact gradient), copied unchanged
hedgehogSheet.filter((l) => /^<path id="startled-|^<radialGradient id="hedgehog-contact"/.test(l)).forEach((l) => defs.push(l));
subj.push(`<!-- from characters/hedgehog.svg#pose-startled (placed and scaled only) -->\n    ${hedgehogPose.replace(/^<g id="pose-startled" transform="[^"]*">/, `<g id="pose-startled" transform="translate(${HEDGEHOG.x} ${HEDGEHOG.y}) scale(${S})">`)}`);
{
  // a tiny burst of tapered dashes around the spot where paw met spines (no lettering)
  let d = '';
  [[-150, 1], [-105, 1.15], [-60, 1], [-15, 0.8], [165, 0.8]].forEach(([a, k]) => {
    const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), r0 = 10, r1 = 10 + 15 * k, w = 2.6;
    const x0 = PRICK.x + c * r0, y0 = PRICK.y + s * r0, x1 = PRICK.x + c * r1, y1 = PRICK.y + s * r1;
    d += `M${f(x0 - s * w * 0.4)} ${f(y0 + c * w * 0.4)} L${f(x1 - s * w)} ${f(y1 + c * w)} C${f(x1 + c * 2)} ${f(y1 + s * 2)} ${f(x1 + c * 2)} ${f(y1 + s * 2)} ${f(x1 + s * w)} ${f(y1 - c * w)} L${f(x0 + s * w * 0.4)} ${f(y0 - c * w * 0.4)} Z`;
  });
  subj.push(`<path id="ouch-burst" d="${d}" fill="${P.ouch}"/>`);
}

// ── foreground: darker ground band, ferns at the outer edge, grass, a flower ──
const fg = [];
defs.push(`<linearGradient id="fg-ground" x1="0" y1="740" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.fgTop}"/><stop offset="1" stop-color="${P.fgLow}"/></linearGradient>`);
fg.push(`<path d="M-10 770 C60 760 140 770 200 788 C220 795 232 804 238 812 H-10 Z" fill="url(#fg-ground)"/>`);
fg.push(`<path d="M610 770 C570 768 530 778 506 794 C500 800 498 806 498 812 H610 Z" fill="url(#fg-ground)"/>`);
fg.push('<g id="fg-plants">');
fg.push(`<g id="ferns-left">${fern(-24, 812, 150, -40, 32, 41, P.grassAlt)}${fern(-12, 818, 108, -66, 20, 42, P.grass)}</g>`);
fg.push(`<path d="${tuft(FOX.x - 70, FOX.y + 8, 20, 43, 5) + tuft(HEDGEHOG.x + 70, HEDGEHOG.y + 6, 18, 44, 5) + tuft(330, 806, 28, 45, 5) + tuft(580, 804, 24, 46, 4)}" fill="${P.grass}"/>`);
fg.push(`<g fill="${P.leafShade}"><path d="${stem(140, 800, 136, 760, 4, 2.2)}"/>${leaf(138, 782, 18, -150, 5)}</g>`);
fg.push(flower(136, 758, 10, -8, P.rose, P.roseShade, 48, 0.8));
fg.push('</g>');
// ── texture: one paper grain (style guide) ──
defs.push(`<filter id="grain-f" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.2  0 0 0 0 0.32  0 0 0 -2.4 1.4"/></filter>`);
defs.push(`<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" filter="url(#grain-f)"/></pattern>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- Vos zoekt een vriendje: page 4. Fox touches Hedgehog and pricks himself on the spines ("Au!"). Light from the upper right, warm late morning. The text (HTML) covers y 40-250. -->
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
    ${subj.join('\n    ')}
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
