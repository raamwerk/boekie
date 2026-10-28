// Builds page-06.svg: "Een wolkje brengt een zachte grijze deken naar de maan."
// Medium: the little cloud (carry pose, with the blanket) drifts up and to the right towards the moon, who is small
// and awake in the upper right, looking down at it. Below them a sea of night cloud banks in three planes.
// Text zone: bottom (about y 570–745), kept on the dark, even near cloud bank. Sleepy colour key.
// Left page of the 6|7 spread: the moon stays clear of the spine (x = 600); the cloud moves towards the page turn,
// where page 7 shows the moon tucked in under the blanket.
// Run: node src/app/books/sleepy-moon/art/generators/page-06.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import {
  r, rng, smooth, mark, roundForm, starfield, glowStar, washFilter, paperDefs, paper, glowGradient, verticalGradient,
} from './paint.mjs';
import { moon, MOON_R } from './moon.mjs';
import { cloudPose } from './cloud.mjs';

const OUT = process.argv[2] ?? new URL('../page-06.svg', import.meta.url);

// Palette (style guide, "Sleepy" key: plum sky, stronger violet bloom, no teal, wider and dimmer glow).
const C = {
  skyTop: '#0c1438', skyMid: '#2a2766', skyLow: '#4a3f86', horizon: '#6a5294',
  bloomViolet: '#5a4796',
  hillFar: '#38457f', hillFarLit: '#6672b0',
  hillMid: '#222f69', hillMidLit: '#46549a',
  hillNear: '#131b46', hillNearLit: '#27326e',
  mist: '#9d98d2', glow: '#ffe49a', halo: '#fff1c1', star: '#fbe9b4',
  cloudLight: '#c9cbe8',
};

const M = { x: 448, y: 178, s: 0.6, turn: -16 }; // the moon: small, upper right, clear of the spine, looking down-left
const R = MOON_R * M.s;
const W = { x: 222, y: 432, s: 1.3 }; // the little cloud: bottom centre; in front, so larger than the far moon

// ---------- cloud banks (page-local helper; banks are scenery, not the cloud character) ----------
/**
 * A bank of cumulus lumps along baseline `y`: overlapping irregular lumps of varied size, drawn back to front, each
 * a lit wash with its base wash offset away from the moon (down-left), so every lump gets a lit rim on its moon side.
 * A flat body closes the bank down to `bottom` in the base colour.
 */
function bank(seed, { y, rMin, rMax, lift = 0.5, x0 = -50, x1 = 650, bottom = 820, lit, base, shift = [-5, 8] }) {
  const rand = rng(seed);
  const lumps = [];
  let x = x0;
  while (x < x1) {
    const k = rand();
    const rx = rMin + k * k * (rMax - rMin); // mostly small lumps, now and then a big dome
    const ry = rx * (0.6 + rand() * 0.18);
    lumps.push([x, y - (0.2 + 0.8 * k) * ry * lift, rx, ry, Math.round(rand() * 1000)]);
    x += rx * (1.15 + rand() * 0.5);
  }
  lumps.sort((a, b) => a[1] - b[1]);
  const [dx, dy] = shift;
  const out = lumps.map(([cx, cy, rx, ry, sd]) => {
    const d = roundForm(cx, cy, rx, ry, { n: 9, wobble: 0.06, seed: sd });
    return `<path d="${d}" fill="${lit}"/><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/>`;
  });
  out.push(`<path d="M${x0} ${r(y)}H${x1}V${bottom}H${x0}Z" fill="${base}"/>`);
  return out.join('');
}

// A horizontal light gradient for a bank: brightest under the moon (at x = cx), darker towards both edges.
const litGradient = (id, dark, lit, cx, spread) => {
  const c = cx / 600;
  return (
    `<linearGradient id="${id}" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${dark}"/><stop offset="${Math.max(0, c - spread).toFixed(2)}" stop-color="${dark}"/>` +
    `<stop offset="${Math.min(1, c).toFixed(2)}" stop-color="${lit}"/><stop offset="1" stop-color="${lit}"/></linearGradient>`
  );
};

// ---------- defs ----------
const defs = [
  verticalGradient('sky', 0, 640, [[0, C.skyTop], [0.4, C.skyMid], [0.8, C.skyLow], [1, C.horizon]]),
  glowGradient('glow-wide', M.x, M.y, 250 * 1.2, C.glow, 0.24 * 0.8),
  glowGradient('glow-halo', M.x, M.y, R * 1.7 * 1.2, C.halo, 0.6 * 0.8),
  glowGradient('bloom-violet', 90, 430, 300, C.bloomViolet, 0.55),
  litGradient('far-lit', C.hillFar, C.hillFarLit, M.x, 0.5),
  litGradient('mid-lit', C.hillMid, C.hillMidLit, M.x, 0.55),
  litGradient('near-lit', C.hillNear, C.hillNearLit, M.x, 0.6),
  `<radialGradient id="star-halo"><stop offset="0" stop-color="${C.glow}" stop-opacity="0.5"/><stop offset="0.3" stop-color="${C.glow}" stop-opacity="0.15"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>`,
  washFilter('wash', { scale: 7, blur: 0.8, seed: 9 }),
  `<filter id="mist-blur" filterUnits="userSpaceOnUse" x="-60" y="440" width="720" height="160"><feGaussianBlur stdDeviation="7"/></filter>`,
  `<filter id="wisp-blur" filterUnits="userSpaceOnUse" x="-40" y="300" width="360" height="260"><feGaussianBlur stdDeviation="4"/></filter>`,
  ...paperDefs('paper'),
];

// ---------- background: sky, bloom, stars, glow ----------
const nearMoon = (x, y) => Math.hypot(x - M.x, y - M.y) < R + 40;
const nearCloud = (x, y) => x > W.x - 150 && x < W.x + 175 && y > W.y - 175 && y < W.y + 100;
const bright = [
  // [x, y, size, rotation, twinkle delay in s]
  [96, 118, 7, 0.1, -0.7],
  [292, 64, 6, -0.2, -2.3],
  [548, 356, 6.5, 0.25, -3.6],
  [36, 300, 5, -0.1, -1.5],
];
const nearBright = (x, y) => bright.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30);
const background = [
  `<rect width="600" height="800" fill="url(#sky)"/>`,
  `<rect width="600" height="800" fill="url(#bloom-violet)"/>`,
  `<g id="stars">` +
    starfield({
      seed: 26, count: 55, x0: 12, x1: 588, y0: 14, y1: 500,
      keepOut: (x, y) => nearMoon(x, y) || nearCloud(x, y) || nearBright(x, y), fill: C.star,
    }) +
    bright.map(([x, y, s, rot, d]) => `<g class="twinkle" style="animation-delay:${d}s">${glowStar(x, y, s, rot, C.star, 'star-halo')}</g>`).join('') +
    `</g>`,
  `<rect width="600" height="800" fill="url(#glow-wide)"/>`,
  `<rect width="600" height="800" fill="url(#glow-halo)"/>`,
];

// ---------- midground: far and middle cloud banks with mist between them; the cloud's drift wisps ----------
const farBank = { y: 524, rMin: 20, rMax: 58, lit: 'url(#far-lit)', base: C.hillFar };
const midBank = { y: 576, rMin: 30, rMax: 86, lit: 'url(#mid-lit)', base: C.hillMid, shift: [-6, 9] };
const midground = [
  `<g id="bank-far" filter="url(#wash)">${bank(3, farBank)}</g>`,
  `<path id="mist" d="${smooth([[-30, 540], [140, 532], [310, 548], [480, 530], [640, 524], [640, 560], [440, 566], [220, 570], [-30, 566]])}" fill="${C.mist}" opacity="0.3" filter="url(#mist-blur)"/>`,
  `<g id="bank-mid" filter="url(#wash)">${bank(14, midBank)}</g>`,
  // Drift wisps: soft tapered trails behind the little cloud, showing it is on its way up to the moon.
  `<g id="drift-wisps" fill="${C.cloudLight}" filter="url(#wisp-blur)">` +
    `<path d="${mark([W.x - 116, W.y - 40], [W.x - 236, W.y + 2], 4, 9)}" opacity="0.2"/>` +
    `<path d="${mark([W.x - 110, W.y - 10], [W.x - 200, W.y + 26], 3, 6)}" opacity="0.16"/>` +
    `<path d="${mark([W.x - 104, W.y - 80], [W.x - 182, W.y - 58], 3, 5)}" opacity="0.13"/>` +
    `</g>`,
];

// ---------- subject: the moon, awake, and the little cloud carrying the blanket ----------
const subject = [
  `<g id="moon-float">` +
    `<!-- from characters/moon.svg#expression-awake -->` +
    `<g transform="translate(${M.x} ${M.y}) scale(${M.s})">${moon('awake', { small: true, turn: M.turn })}</g>` +
    `</g>`,
  `<g id="cloud-drift">` +
    `<!-- from characters/cloud.svg#pose-carry + expression-caring -->` +
    `<g transform="translate(${W.x} ${W.y}) scale(${W.s})">${cloudPose('carry', { light: 'right' })}</g>` +
    `</g>`,
];

// ---------- foreground: the near cloud bank, dark and even under the text ----------
const nearBank = { y: 664, rMin: 80, rMax: 150, lift: 0.22, lit: 'url(#near-lit)', base: C.hillNear, shift: [-5, 7] };
const foreground = [
  `<g id="bank-near" filter="url(#wash)">${bank(21, nearBank)}</g>`,
];

const style = `
#moon-float { transform-box: fill-box; transform-origin: center; animation: float 6s ease-in-out infinite; }
@keyframes float { 50% { transform: translateY(-6px); } }
#cloud-drift { transform-box: fill-box; transform-origin: center; animation: drift 9s ease-in-out infinite; }
@keyframes drift { 50% { transform: translate(6px, -3px); } }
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
