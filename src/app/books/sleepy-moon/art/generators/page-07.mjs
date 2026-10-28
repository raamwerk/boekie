// Builds page-07.svg: "De maan geeuwt, ingestopt onder de wolkendeken."
// Close-medium: the moon yawning in the lower half, tucked in under the blanket, which runs off both page edges
// like a bed. The little cloud (who brought the blanket on page 6) peeks over the right shoulder of the blanket,
// tucking her in; it stays secondary. The text sits in the top zone (y 50–230). Sleepy colour key.
// Right page of the 6|7 spread: the moon stays away from the spine (x = 0).
// Run: node src/app/books/sleepy-moon/art/generators/page-07.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  rng, smooth, roundForm, starfield, glowStar, washFilter, softFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';
import { cloudPose, blanket } from './cloud.mjs';

const OUT = process.argv[2] ?? new URL('../page-07.svg', import.meta.url);

// Palette (style guide, "Sleepy" key: plum sky, stronger violet bloom, no teal, wider and dimmer glow).
const C = {
  skyTop: '#0c1438', skyMid: '#2a2766', skyLow: '#4a3f86', horizon: '#6a5294',
  bloomViolet: '#5a4796',
  cloudLight: '#c9cbe8', cloudBase: '#a3a8d6', cloudShadow: '#7b7cb4',
  moonShadow: '#a58bc0', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
};

const M = { x: 300, y: 505, s: 1.65 }; // the moon: large, in the lower half; at this scale the blanket's shoulders run off both edges
const R = MOON_R * M.s;
const CL = { x: 545, y: 700, s: 1.25 }; // the little cloud, behind the blanket's right shoulder, facing her

// A soft cloud bank: lumps of varied size along a baseline, closed below. Points go along the top edge.
function bank(x0, x1, base, h, seed, bottom = 820) {
  const rand = rng(seed);
  const pts = [[x0, base + h * 0.2]];
  let x = x0;
  while (x < x1) {
    const w = h * (0.9 + rand() * 0.9);
    const top = base - h * (0.7 + rand() * 0.3);
    // shoulders and a shallow valley, so neighbouring lumps meet in a soft dip, not a V
    pts.push([x + w * 0.2, top + h * 0.12], [x + w * 0.5, top], [x + w * 0.8, top + h * 0.12], [x + w, base - h * 0.48]);
    x += w;
  }
  pts.push([x1 + 20, base]);
  return `${smooth(pts, { closed: false })}L${x1 + 20} ${bottom}L${x0} ${bottom}Z`;
}

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 800, [[0, C.skyTop], [0.34, C.skyMid], [0.72, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 330 * 1.2, C.glow, 0.26 * 0.8),
  glowGradient('glow-halo', M.x, M.y, R * 1.45 * 1.2, C.halo, 0.7 * 0.8),
  glowGradient('bloom-violet', 470, 420, 300, C.bloomViolet, 0.6),
  `<linearGradient id="bank-far" x1="0" y1="540" x2="0" y2="760" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.cloudShadow}" stop-opacity="0.5"/><stop offset="1" stop-color="${C.skyLow}" stop-opacity="0.2"/></linearGradient>`,
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 7 }),
  softFilter('soft-blur', 8),
  `<clipPath id="moon-disc"><circle cx="${M.x}" cy="${M.y}" r="${Math.round(R * 0.99)}"/></clipPath>`,
  ...paperDefs('paper'),
];

// ---------- background: sky, bloom, stars, glow ----------
const textZone = (x, y) => y < 250 || (y < 320 && ((x * 7.31 + y * 3.17) % 1) > (y - 250) / 70);
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 40;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [520, 330, 6.5, 0.15, -0.8],
  [62, 352, 5.5, -0.2, -2.6],
  [566, 470, 4.5, 0.05, -1.7],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<g id="stars">` +
    starfield({
      seed: 71, count: 34, x0: 12, x1: 588, y0: 250, y1: 600,
      keepOut: (x, y) => textZone(x, y) || nearMoon(x, y) || nearBright(x, y), fill: C.star,
    }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: soft cloud banks low behind her ----------
const midground = [
  `<g id="cloud-banks" filter="url(#wash)">` +
    // lit top band towards the moon, then the body of the bank a few units lower
    `<path d="${bank(-30, 630, 612, 78, 4)}" fill="${C.cloudBase}" opacity="0.3"/>` +
    `<path d="${bank(-30, 630, 620, 78, 4)}" fill="url(#bank-far)"/>` +
    `</g>`,
];

// The cloud runs off the right edge. resvg panics on its wash filter when that filter's region crosses the page
// edge at some render sizes (the grey and silhouette views), so the region is trimmed to end at the page edge;
// nothing beyond it is visible anyway. Only the region changes, not the drawing.
const cloudGroup = cloudPose('float', { expression: 'caring', facing: 'left', light: 'left', id: 'cloud' }).replace(
  /(<filter id="cloud-wash" filterUnits="userSpaceOnUse" x="(-?[\d.]+)" y="-?[\d.]+" width=")[\d.]+"/,
  (_, head, x) => `${head}${Math.ceil((600 - CL.x) / CL.s - Number(x))}"`,
);

// ---------- subject: the moon yawning, the little cloud beside her, the blanket over both ----------
// The cloud sits in front of her lower right and behind the blanket, so it reads as tucking her in.
const subject = [
  `<!-- from characters/moon.svg#expression-yawn -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('yawn')}</g>`,
  // a soft lavender occlusion shadow on her where the cloud leans against her lower right
  `<path id="cloud-occlusion" d="${roundForm(CL.x - 58, CL.y - 66, 70, 58, { n: 9, wobble: 0.06, seed: 9 })}" fill="${C.moonShadow}" opacity="0.55" clip-path="url(#moon-disc)" filter="url(#soft-blur)"/>`,
  `<!-- from characters/cloud.svg#pose-float + expression-caring -->` +
    `<g transform="translate(${CL.x} ${CL.y}) scale(${CL.s})">${cloudGroup}</g>`,
  `<!-- from characters/cloud.svg#pose-blanket-tucked -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${blanket('tucked')}</g>`,
];

const style = `
.twinkle { animation: twinkle 4.6s ease-in-out infinite; }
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
<g id="texture">${paper('paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
