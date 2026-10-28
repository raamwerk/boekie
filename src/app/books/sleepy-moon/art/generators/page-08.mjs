// Builds page-08.svg: "De zon komt op. De maan slaapt in de wolken."
// Wide dawn shot: the sun (no face) rising at the horizon on the left, the moon small and asleep (dawn key),
// still under the tucked blanket, resting in a bed of dawn clouds with the little cloud asleep beside her.
// Top text zone (about y 50–230) stays dawn sky top #2c2f6e for the cream text.
// Run: node src/app/books/sleepy-moon/art/generators/page-08.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { r, rng, hill, smooth, roundForm, mark, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient } from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';
import { cloudPose, blanket } from './cloud.mjs';

const OUT = process.argv[2] ?? new URL('../page-08.svg', import.meta.url);

// Palette (style guide, "Dawn" key).
const C = {
  skyTop: '#2c2f6e', lilac: '#5d4f94', rose: '#c98aa8', peach: '#f4b48c', horizon: '#ffd9a0',
  sun: '#ffc85a', sunCore: '#ffe7a8', sunGlow: '#ffd27a',
  hillFar: '#8a6fa6', hillMid: '#5c4a87', hillNear: '#3a3170',
  cloudLight: '#f2c9cf', cloudShadow: '#a38bbd',
  light: '#fdf3d8',
};

const SUN = { x: 150, y: 628, r: 50 };
const M = { x: 404, y: 420, s: 0.44 }; // the moon: small, asleep, right of centre
const MR = MOON_R * M.s;
const LIT = SUN.x / 600; // where the sunlight peaks on the ridges, as a gradient offset

// A horizontal light gradient for a ridge: brightest towards the sun, darker away from it.
const litGradient = (id, dark, lit, spread) =>
  `<linearGradient id="${id}" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
  `<stop offset="0" stop-color="${lit}" stop-opacity="0.75"/>` +
  `<stop offset="${r(LIT * 100) / 100}" stop-color="${lit}"/>` +
  `<stop offset="${r(Math.min(0.98, LIT + spread) * 100) / 100}" stop-color="${dark}"/>` +
  `<stop offset="1" stop-color="${dark}"/></linearGradient>`;

// A cloud bank: overlapping lumps of varied size, one silhouette, shaded with the page's dawn gradients.
// lumps: [cx, cy, rx, ry, seed]; drawn back to front, each later lump occluding the one behind it a little.
const bank = (id, lumps, { fill, rim, occl = 0.35 }) =>
  `<g id="${id}" filter="url(#wash)">` +
  lumps
    .map(([x, y, rx, ry, s], i) =>
      (i ? `<path d="${roundForm(x + 4, y - 3, rx * 1.08, ry * 1.1, { seed: s, wobble: 0.05 })}" fill="${C.cloudShadow}" opacity="${occl}" filter="url(#ao-blur)"/>` : '') +
      `<path d="${roundForm(x, y, rx, ry, { seed: s, wobble: 0.05 })}" fill="url(#${fill})"/>` +
      (rim ? `<path d="${roundForm(x, y, rx, ry, { seed: s, wobble: 0.05 })}" fill="url(#${rim})"/>` : ''),
    )
    .join('') +
  `</g>`;

// A long, thin streak of cloud: a lumpy top edge over a flat, soft bottom.
const streak = (x0, x1, y, h, seed) => {
  const rand = rng(seed);
  const pts = [[x0, y]];
  const n = 5;
  for (let i = 1; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y - h * (0.5 + rand() * 0.6)]);
  pts.push([x1, y], [x1 - (x1 - x0) * 0.2, y + h * 0.35], [x0 + (x1 - x0) * 0.25, y + h * 0.3]);
  return smooth(pts);
};

// A tapered "Z" sleep mark, `s` high, centred at x,y.
const zed = (x, y, s) => {
  const w = s * 0.8;
  const [a, b, c, d] = [[x - w / 2, y - s / 2], [x + w / 2, y - s / 2 + s * 0.04], [x - w / 2, y + s / 2 - s * 0.03], [x + w / 2 + s * 0.06, y + s / 2]];
  return `<path d="${mark(a, b, -0.4, s * 0.16)}${mark(b, c, 0.3, s * 0.18)}${mark(c, d, 0.4, s * 0.15)}"/>`;
};

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 640, [[0, C.skyTop], [0.37, C.skyTop], [0.55, C.lilac], [0.75, C.rose], [0.88, C.peach], [1, C.horizon]]),
  glowGradient('sun-glow', SUN.x, SUN.y, 320, C.sunGlow, 0.45),
  glowGradient('bloom', 540, 70, 230, C.lilac, 0.4),
  glowGradient('sun-halo', SUN.x, SUN.y, SUN.r * 2.2, C.sunGlow, 0.9),
  `<radialGradient id="sun-body" cx="${SUN.x - 12}" cy="${SUN.y - 14}" r="${SUN.r * 1.1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sunCore}"/><stop offset="0.2" stop-color="${C.sunCore}"/><stop offset="0.65" stop-color="${C.sun}"/></radialGradient>`,
  glowGradient('moon-glow', M.x, M.y, MR * 2.2, C.light, 0.35),
  litGradient('far-lit', C.hillFar, C.peach, 0.5),
  litGradient('mid-lit', C.hillMid, C.hillFar, 0.45),
  litGradient('near-lit', C.hillNear, C.hillMid, 0.4),
  // dawn clouds: lit from the sun low on the left (rose, peach underside), lilac shade on the upper right
  `<linearGradient id="bed" x1="230" y1="540" x2="560" y2="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.cloudLight}"/><stop offset="0.35" stop-color="${C.cloudLight}"/><stop offset="1" stop-color="${C.cloudShadow}"/></linearGradient>`,
  `<linearGradient id="bed-rim" x1="0" y1="440" x2="0" y2="556" gradientUnits="userSpaceOnUse"><stop offset="0.6" stop-color="${C.peach}" stop-opacity="0"/><stop offset="1" stop-color="${C.peach}" stop-opacity="0.8"/></linearGradient>`,
  `<linearGradient id="streak" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.peach}"/><stop offset="0.5" stop-color="${C.rose}"/><stop offset="1" stop-color="${C.cloudShadow}"/></linearGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 3 }),
  softFilter('mist-blur', 7),
  softFilter('ao-blur', 3),
  ...paperDefs('paper'),
];

// ---------- background: sky, sun, far streaks, far hills, mist ----------
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom)"/>`,
  `<rect width="600" height="800" fill="url(#sun-glow)"/>`,
  `<g id="streaks" filter="url(#wash)" opacity="0.7">` +
    `<path d="${streak(-30, 250, 500, 16, 4)}" fill="url(#streak)"/>` +
    `<path d="${streak(360, 640, 566, 12, 9)}" fill="url(#streak)" opacity="0.8"/>` +
    `<path d="${streak(-20, 104, 560, 8, 13)}" fill="${C.horizon}" opacity="0.7"/>` +
    `</g>`,
  `<rect width="600" height="800" fill="url(#sun-halo)"/>`,
  `<path id="sun" d="${roundForm(SUN.x, SUN.y, SUN.r, SUN.r * 0.99, { n: 12, wobble: 0.01, seed: 2 })}" fill="url(#sun-body)"/>`,
];
const farRidge = [[-20, 646], [80, 634], [190, 642], [300, 626], [410, 636], [510, 620], [620, 632]];
background.push(
  `<g id="hill-far" filter="url(#wash)">` +
    `<path d="${hill(farRidge)}" fill="url(#far-lit)"/>` +
    `<path d="${hill(farRidge.map(([x, y]) => [x + 5, y + 9]))}" fill="${C.hillFar}"/>` +
    `</g>`,
  `<path id="mist" d="${smooth([[-30, 660], [140, 650], [320, 656], [480, 644], [640, 650], [640, 682], [420, 678], [200, 688], [-30, 682]])}" fill="${C.cloudLight}" opacity="0.35" filter="url(#mist-blur)"/>`,
);

// ---------- midground: middle hill, the back of the cloud bed ----------
const midRidge = [[-20, 700], [100, 686], [220, 696], [340, 680], [460, 692], [560, 676], [620, 682]];
const bedBack = [
  [466, 460, 48, 36, 21],
  [328, 472, 50, 32, 22],
  [248, 512, 44, 22, 24],
];
const midground = [
  `<g id="hill-mid" filter="url(#wash)">` +
    `<path d="${hill(midRidge)}" fill="url(#mid-lit)"/>` +
    `<path d="${hill(midRidge.map(([x, y]) => [x + 5, y + 9]))}" fill="${C.hillMid}"/>` +
    `</g>`,
  `<rect width="600" height="800" fill="url(#moon-glow)"/>`,
  bank('bed-back', bedBack, { fill: 'bed', rim: 'bed-rim' }),
];

// ---------- subject: the moon asleep under the blanket, the little cloud asleep beside her ----------
const subject = [
  `<g id="moon">` +
    `<!-- from characters/moon.svg#expression-asleep -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('asleep', { small: true, key: 'dawn' })}` +
    `<!-- from characters/cloud.svg#pose-blanket-tucked -->${blanket('tucked', { light: 'left' })}</g>` +
    `</g>`,
  `<g id="little-cloud">` +
    `<!-- from characters/cloud.svg#pose-asleep + expression-asleep -->` +
    `<g transform="translate(534 494) scale(${M.s})">${cloudPose('asleep', { key: 'dawn', facing: 'left', light: 'left' })}</g>` +
    `</g>`,
  `<g id="sleep-marks" fill="${C.light}" opacity="0.8">${zed(474, 350, 26)}${zed(506, 314, 19)}${zed(530, 286, 14)}</g>`,
];

// ---------- foreground: the front of the cloud bed, the near hill ----------
const bedFront = [
  [222, 548, 40, 18, 30],
  [318, 518, 50, 36, 31],
  [400, 528, 62, 38, 32],
  [478, 516, 50, 36, 33],
  [550, 524, 48, 30, 34],
];
const nearRidge = [[-20, 760], [110, 748], [240, 756], [360, 742], [480, 752], [620, 740]];
const foreground = [
  bank('bed-front', bedFront, { fill: 'bed', rim: 'bed-rim', occl: 0.3 }),
  `<g id="hill-near" filter="url(#wash)">` +
    `<path d="${hill(nearRidge)}" fill="url(#near-lit)"/>` +
    `<path d="${hill(nearRidge.map(([x, y]) => [x + 5, y + 8]))}" fill="${C.hillNear}"/>` +
    `</g>`,
];

const style = `
#sleep-marks { animation: zzz 5s ease-in-out infinite; }
@keyframes zzz { 50% { opacity: 0.45; } }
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
