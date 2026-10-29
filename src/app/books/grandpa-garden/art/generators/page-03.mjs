// Builds page-03.svg: "Een grijze wolk laat regen vallen op het bergje aarde met het zaadje."
// Medium-close, overcast rain key: a grey cloud above the mound (cut open to show the seed in its pocket), rain
// falling on it; the text sits on the sand at the bottom (y 600-760). The mound comes from mound.mjs (shared with
// page 4).
// Run: node src/app/books/grandpa-garden/art/generators/page-03.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';
import { sunflower } from './sunflower.mjs';
import { mound, MOUND } from './mound.mjs';

const OUT = process.argv[2] ?? new URL('../page-03.svg', import.meta.url);
const c = new Crayon('p3', { light: [-0.6, -0.8] });
c.defs.push(
  waxFilter('p3-wax'),
  ...paperDefs('p3-paper'),
  `<linearGradient id="p3-sky" x1="0" y1="0" x2="0" y2="400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.skyRain}"/><stop offset="1" stop-color="${C.cloudLight}"/></linearGradient>`,
);

// ---------- helpers ----------

/** A lumpy cloud outline: the union of elliptical lobes, traced by rays from a centre, with a flattened belly. */
function cloudD([cx, cy], lobes, belly, n = 72) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    let t = 0;
    for (const [ex, ey, rx, ry] of lobes) {
      // ray-ellipse intersection, farthest root
      const ox = (cx - ex) / rx, oy = (cy - ey) / ry, ux = dx / rx, uy = dy / ry;
      const A = ux * ux + uy * uy, B = 2 * (ox * ux + oy * uy), Cc = ox * ox + oy * oy - 1;
      const disc = B * B - 4 * A * Cc;
      if (disc >= 0) t = Math.max(t, (-B + Math.sqrt(disc)) / (2 * A));
    }
    if (dy > 0) t = Math.min(t, (belly(cx + dx * t) - cy) / dy);
    pts.push([cx + dx * t, cy + dy * t]);
  }
  return smooth(pts, { tension: 0.85 });
}

/** A raindrop: round below, pointed on top. Centre at (x, y), `s` scale. */
const dropD = (x, y, s) => {
  const h = 11 * s, w = 8 * s;
  return `M${r(x)} ${r(y - h)}C${r(x + w * 0.2)} ${r(y - h * 0.45)} ${r(x + w * 0.62)} ${r(y)} ${r(x + w * 0.55)} ${r(y + h * 0.3)}` +
    `C${r(x + w * 0.48)} ${r(y + h * 0.66)} ${r(x - w * 0.48)} ${r(y + h * 0.66)} ${r(x - w * 0.55)} ${r(y + h * 0.3)}` +
    `C${r(x - w * 0.62)} ${r(y)} ${r(x - w * 0.2)} ${r(y - h * 0.45)} ${r(x)} ${r(y - h)}Z`;
};

// ---------- background: rain sky, a far cloud bank, the far hedge ----------
const background = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 400], [300, 404], [-20, 400]], { tension: 0.3 });
const bank = rng(3);
// a pale bank of cloud hanging from the top edge, scalloped below
const bankPts = [[-30, -30], [630, -30]];
for (let x = 640; x > -40; ) {
  const w = 80 + bank() * 70;
  const bot = 78 + bank() * 46;
  bankPts.push([x, 50 + bank() * 14], [x - w * 0.18, bot - 12], [x - w * 0.5, bot], [x - w * 0.82, bot - 10]);
  x -= w;
}
const bankD = smooth(bankPts, { tension: 0.75 });
const hr = rng(9);
const hedge = [];
for (let x = -30; x < 640; x += 44 + hr() * 30) hedge.push([x, 318 + hr() * 26], [x + 24, 340 + hr() * 10]);
const hedgeD = smooth([...hedge, [660, 420], [-40, 420]], { tension: 0.9 });
background.push(
  `<g filter="url(#p3-wax)">` +
    `<path d="${skyD}" fill="url(#p3-sky)"/>` +
    c.hatched(skyD, C.cloud, 'sky', 0.3) +
    `<g id="cloud-bank">` + c.form(bankD, { fill: C.cloudLight, shade: C.cloud, depth: 22, shadeOpacity: 0.7, texOpacity: 0.4 }) + `</g>` +
    `<g id="far-hedge">` + c.form(hedgeD, { fill: C.far, shade: C.farShade, tex: C.farShade, depth: 12, shadeOpacity: 0.5, texOpacity: 0.75 }) +
      // rain haze: the far plane fades into the grey
      `<path d="${hedgeD}" fill="${C.skyRain}" opacity="0.5"/>` + c.hatched(hedgeD, C.cloudLight, "sky", 0.5) + `</g>` +
    `</g>`,
);

// ---------- midground: the soil bands ----------
const m = mound(c, { overcast: true });
const mid = [`<g filter="url(#p3-wax)">${m.bands}</g>`];

// ---------- subject: the mound with the seed, the cloud, the rain ----------
const subject = [];
// rain soaking into the top of the mound: a band of darker strokes along the surface
const xs = Array.from({ length: 23 }, (_, i) => -30 + i * 30);
const wetD = smooth([...xs.map((x) => [x, m.surfaceAt(x) + 3]), ...xs.reverse().map((x, i) => [x, m.surfaceAt(x) + 24 + (i % 3) * 4])], { tension: 0.8 });
const P = MOUND.pocket;
subject.push(
  `<g filter="url(#p3-wax)">${m.topsoil}${c.hatched(wetD, C.soilShade, 'shade', 0.75)}</g>`,
  `<!-- from characters/sunflower.svg#pose-seed-soil -->`,
  `<g transform="translate(${P[0]} ${P[1]}) scale(${MOUND.pocketScale})">${sunflower('seed-soil', { c, size: MOUND.seedSize, overcast: true, id: 'seed' })}</g>`,
);

// the cloud: big, grey, a heavy flat belly, over the mound
const CC = [330, 140];
const lobes = [
  [175, 168, 62, 44], [238, 122, 66, 58], [318, 92, 78, 66], [402, 112, 64, 54], [468, 150, 58, 44], [300, 168, 150, 44],
];
const belly = (x) => 206 + Math.pow((x - 320) / 190, 2) * -14 + Math.sin(x / 31) * 2.5;
const cloud = cloudD(CC, lobes, belly);
const lobeLines = [
  smooth([[208, 150], [222, 132], [244, 124]], { closed: false }),
  smooth([[300, 120], [316, 104], [342, 98]], { closed: false }),
  smooth([[392, 140], [410, 128], [432, 128]], { closed: false }),
].map((d) => c.line(d, C.cloudShade, 2, ' opacity="0.6"')).join('');
subject.push(
  `<g id="cloud" filter="url(#p3-wax)">` +
    c.form(cloud, {
      fill: C.cloud, shade: C.cloudShade, line: C.cloudLine, lw: 2.4, depth: 16, shadeOpacity: 0.4, texOpacity: 0.35,
      under: c.hatched(`M100 180C250 172 400 176 560 170V240H100Z`, C.cloudShade, 'shade', 0.45),
      extra: lobeLines,
    }) +
    `</g>`,
);

// raindrops: base positions are the middle of each drop's fall (the resting frame); they fall 60 units
// (a drop at x may rest no lower than the ground at x minus about 45, so it never falls into the soil)
const drops = [
  [178, 262, 1.5], [214, 312, 1.35], [240, 244, 1.6], [272, 282, 1.3], [302, 236, 1.55], [336, 240, 1.45],
  [368, 236, 1.6], [398, 262, 1.35], [430, 240, 1.5], [452, 296, 1.3], [486, 254, 1.45], [520, 310, 1.3],
  [150, 318, 1.3], [246, 316, 1.2],
];
// faint streaks between the drops: the rest of the shower
const streaks = [
  [196, 232, 26], [226, 268, 30], [288, 236, 22], [318, 262, 18], [384, 290, 0], [414, 228, 24], [470, 230, 26], [504, 270, 30],
  [164, 270, 28], [540, 250, 30], [352, 266, 0],
].filter(([, , len]) => len > 0);
const streakG = streaks.map(([x, y, len], i) =>
  `<g class="drop d${(i + 2) % 5}">${c.line(`M${x} ${y}L${x} ${y + len}`, C.rain, 2.2, ' opacity="0.45"')}</g>`,
).join('');
const rainG = streakG + drops.map(([x, y, s], i) =>
  `<g class="drop d${i % 5}">` +
    c.form(dropD(x, y, s), { fill: C.rain, shade: C.birdShade, line: C.birdShade, lw: 1.6, depth: 3, texOpacity: 0, shadeOpacity: 0.5 }) +
    `<path d="${smooth([[x - 3.6 * s, y - 1 * s], [x - 2.4 * s, y - 4.8 * s], [x - 1.2 * s, y - 1.6 * s], [x - 2.2 * s, y + 1.4 * s]])}" fill="${C.paper}" opacity="0.8"/>` +
    `</g>`,
).join('');
// splashes where drops land on the mound: "plik, plak, plok"
const splash = (x) => {
  const y = m.surfaceAt(x) - 2;
  return [[-14, -9], [-5, -17], [5, -17], [14, -9]].map(([dx, dy]) => c.line(`M${r(x + dx * 0.3)} ${r(y - 3)}L${r(x + dx)} ${r(y + dy)}`, C.rain, 2.6)).join('') +
    `<path d="${smooth([[x - 4, y - 26], [x - 1, y - 30], [x + 1, y - 25], [x - 2, y - 23]])}" fill="${C.rain}"/>`;
};
subject.push(
  `<g id="rain" filter="url(#p3-wax)">${rainG}</g>`,
  `<g id="splashes" filter="url(#p3-wax)">${splash(286) + splash(372) + splash(452)}</g>`,
);

const style = `<style>
.drop{animation:p3-fall 1.4s linear infinite;transform-box:fill-box;transform-origin:50% 50%}
.d1{animation-delay:-0.3s}.d2{animation-delay:-0.6s}.d3{animation-delay:-0.9s}.d4{animation-delay:-1.15s}
@keyframes p3-fall{0%{transform:translateY(-30px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(30px);opacity:0}}
@media (prefers-reduced-motion: reduce){*{animation:none !important}}
</style>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
${style}
<g id="background">${background.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="texture">${paper('p3-paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
