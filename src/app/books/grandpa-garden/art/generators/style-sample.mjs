// Builds characters/style-sample.svg: a garden corner (sky, sun, fence, grass, a soil bed), a sunflower in
// full bloom and the child looking up at it. It proves the palette, the crayon shading, edges and texture.
// Run: node src/app/books/grandpa-garden/art/generators/style-sample.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, tube, leaf, heartLeaf, turn, waxFilter, paperDefs, paperBase, paper } from './crayon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/style-sample.svg', import.meta.url);
const c = new Crayon('ss');
c.defs.push(
  waxFilter('ss-wax'),
  ...paperDefs('ss-paper'),
  `<linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.sky}"/><stop offset="0.45" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.skyLow}"/></linearGradient>`,
);

// ---------- background: sky, sun, far hedge ----------
const background = [paperBase(C.paper)];
const skyD = smooth([[-20, -20], [620, -20], [620, 548], [470, 540], [300, 552], [140, 542], [-20, 550]], { tension: 0.4 });
background.push(
  `<g filter="url(#ss-wax)">` +
    `<path d="${skyD}" fill="url(#ss-sky)"/>` +
    c.hatched(skyD, C.skyStroke, 'sky', 0.35) +
    // the sun, cropped by the corner, rays as tapered crayon strokes
    `<g id="sun">` +
    Array.from({ length: 7 }, (_, i) => {
      const a = (i / 6) * (Math.PI / 2) + 0.04;
      const len = i % 2 ? 46 : 62;
      return `<path d="${leaf([-12 + Math.cos(a) * 112, -12 + Math.sin(a) * 112], [-12 + Math.cos(a) * (112 + len), -12 + Math.sin(a) * (112 + len)], 13)}" fill="${C.sun}"/>`;
    }).join('') +
    c.form(roundForm(-12, -12, 100, 100, { n: 12, wobble: 0.02, seed: 4 }), {
      fill: C.sun, shade: C.sunShade, light: C.sunLight, line: null, depth: 16, shadeOpacity: 0.35, texOpacity: 0.3,
    }) +
    `</g></g>`,
);

// Far hedge and tree crowns: lumpy, blue-green, no outline, little contrast.
const hedge = [];
const hr = rng(9);
for (let x = -30; x < 640; x += 46 + hr() * 30) hedge.push([x, 486 + hr() * 30]);
const hedgeTop = hedge.flatMap(([x, y], i) => [[x, y], [x + 26, y + 16 + hr() * 6]]);
const hedgeD = smooth([...hedgeTop, [660, 600], [-40, 600]], { tension: 0.9 });
background.push(
  `<g id="far-hedge" filter="url(#ss-wax)">` +
    c.form(hedgeD, { fill: C.far, shade: C.farShade, depth: 14, shadeOpacity: 0.45, texOpacity: 0.3 }) +
    `</g>`,
);

// ---------- midground: fence, grass, soil bed ----------
const mid = [];
const fence = [];
const fr = rng(4);
fence.push(c.form(tube([[-20, 540], [620, 532]], 13), { fill: C.wood, shade: C.woodShade, line: C.woodLine, lw: 1.8, depth: 6, shadeOpacity: 0.4, texOpacity: 0.25 }));
fence.push(c.form(tube([[-20, 586], [620, 580]], 13), { fill: C.wood, shade: C.woodShade, line: C.woodLine, lw: 1.8, depth: 6, shadeOpacity: 0.4, texOpacity: 0.25 }));
for (let x = 8; x < 620; x += 47) {
  const top = 498 + fr() * 10;
  const lean = (fr() - 0.5) * 4;
  const w = 15 + fr() * 2;
  const d = smooth(
    [[x - w + lean, top + 16], [x - w * 0.55 + lean, top + 3], [x + lean, top - 3], [x + w * 0.6 + lean, top + 4], [x + w + lean, top + 16],
      [x + w, 630], [x - w, 630]],
    { tension: 0.55 },
  );
  fence.push(c.form(d, { fill: C.wood, shade: C.woodShade, light: C.woodLight, line: C.woodLine, lw: 1.8, depth: 9, shadeOpacity: 0.4, texOpacity: 0.25 }));
}
mid.push(`<g id="fence" filter="url(#ss-wax)">${fence.join('')}</g>`);

const grassD = smooth([[-20, 612], [120, 604], [260, 610], [420, 600], [620, 608], [620, 820], [-20, 820]], { tension: 0.5 });
const grassFarD = smooth([[-20, 612], [120, 604], [260, 610], [420, 600], [620, 608], [620, 650], [300, 646], [-20, 652]], { tension: 0.5 });
const grassNearD = smooth([[-20, 735], [160, 728], [330, 742], [480, 734], [620, 740], [620, 820], [-20, 820]], { tension: 0.5 });
const br = rng(12);
const bedPts = [];
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const k = 1 + (br() - 0.5) * 0.12;
  bedPts.push([462 + Math.cos(a) * 140 * k, 702 + Math.sin(a) * 30 * k]);
}
const bedD = smooth(bedPts);
const moundD = smooth([[388, 708], [404, 694], [424, 676], [450, 662], [476, 666], [500, 684], [520, 706], [490, 714], [452, 716], [416, 714]], { tension: 0.9 });
const crumbs = () => {
  const cr = rng(31);
  const bits = [];
  for (let i = 0; i < 14; i++) {
    const a = cr() * Math.PI * 2;
    const x = 462 + Math.cos(a) * (60 + cr() * 75);
    const y = 702 + Math.sin(a) * (14 + cr() * 14);
    bits.push(roundForm(x, y, 3 + cr() * 3, 2 + cr() * 2, { n: 6, wobble: 0.2, seed: i }));
  }
  return `<path d="${bits.join('')}" fill="${C.soilShade}" opacity="0.6"/>`;
};
mid.push(
  `<g id="ground" filter="url(#ss-wax)">` +
    `<path d="${grassD}" fill="${C.grass}"/>` +
    c.hatched(grassD, C.grassShade, 'tex', 0.3) +
    c.hatched(grassFarD, C.grassLight, 'light', 0.6) +
    c.hatched(grassNearD, C.grassShade, 'shade', 0.4) +
    // occlusion where the fence stands in the grass
    c.hatched(smooth([[-20, 606], [300, 602], [620, 604], [620, 624], [300, 620], [-20, 626]], { tension: 0.5 }), C.grassShade, 'shade', 0.5) +
    c.form(bedD, { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilShade, lw: 1.8, depth: 9, lightDepth: 16, shadeOpacity: 0.45, texOpacity: 0.45 }) +
    c.form(moundD, { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilShade, lw: 1.8, depth: 12, lightDepth: 18, shadeOpacity: 0.55 }) +
    crumbs() +
    `</g>`,
);

// ---------- subject: sunflower and child ----------
const subject = [];

function sunflower() {
  const out = [];
  const H = [430, 352];
  // stem, leaves
  const stem = tube([[454, 694], [452, 610], [444, 520], [436, 430], [431, 370]], [17, 11]);
  const leaves = [
    { at: [451, 616], base: [430, 604], tip: [318, 600], w: 66, droop: 0.22 },
    { at: [447, 552], base: [468, 538], tip: [572, 540], w: 60, droop: 0.2 },
    { at: [440, 478], base: [424, 466], tip: [350, 462], w: 46, droop: 0.18 },
  ];
  out.push(c.form(stem, { fill: C.leaf, shade: C.leafShade, light: C.leafLight, line: C.leafLine, lw: 2.4, depth: 7 }));
  for (const { at, base, tip, w, droop } of leaves) {
    const len = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
    const mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2 + droop * len * 0.25 - 4];
    const end = [base[0] + (tip[0] - base[0]) * 0.85, base[1] + (tip[1] - base[1]) * 0.85 + droop * len * 0.72];
    out.push(c.form(tube([at, [(at[0] + base[0]) / 2, (at[1] + base[1]) / 2 - 3], base], [6, 5]), { fill: C.leaf, shade: C.leafShade, line: C.leafLine, lw: 2, depth: 4 }));
    out.push(
      c.form(heartLeaf(base, tip, w, { droop }), {
        fill: C.leaf, shade: C.leafShade, light: C.leafLight, line: C.leafLine, lw: 2.4, depth: 12,
        extra: c.line(`M${r(base[0])} ${r(base[1])}Q${r(mid[0])} ${r(mid[1])} ${r(end[0])} ${r(end[1])}`, C.leafLine, 2, ' opacity="0.7"'),
      }),
    );
  }
  // petals: a back ring and a front ring, each one multi-part form
  const ring = (n, r0, len, w, phase, seed) => {
    const rand = rng(seed);
    const parts = [];
    for (let i = 0; i < n; i++) {
      const a = phase + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.12;
      const L = len * (0.9 + rand() * 0.2);
      const sx = 1, sy = 0.9; // the head is turned a little down towards the child
      const base = [H[0] + Math.cos(a) * r0 * sx, H[1] + Math.sin(a) * r0 * sy];
      const tip = [H[0] + Math.cos(a) * (r0 + L) * sx, H[1] + Math.sin(a) * (r0 + L) * sy];
      parts.push(leaf(base, tip, w * (0.9 + rand() * 0.2), { bend: (rand() - 0.5) * 0.16, fat: 0.45 }));
    }
    return parts.join('');
  };
  out.push(c.form(ring(17, 36, 62, 25, 0.18, 3), { fill: C.petalShade, shade: C.petalLine, line: C.petalLine, lw: 2, depth: 10, shadeOpacity: 0.4 }));
  out.push(c.form(ring(19, 34, 54, 24, 0, 5), { fill: C.petal, shade: C.petalShade, light: C.petalLight, line: C.petalLine, lw: 2.2, depth: 10 }));
  // disk with seeds in a sunflower spiral
  const disk = roundForm(H[0], H[1], 47, 43, { n: 12, wobble: 0.03, seed: 8 });
  const seeds = [];
  for (let i = 1; i < 120; i++) {
    const a = i * 2.39996;
    const rr = 3.9 * Math.sqrt(i);
    if (rr > 40) break;
    const x = H[0] + Math.cos(a) * rr;
    const y = H[1] + Math.sin(a) * rr * 0.92;
    const s = 1.4 + rr * 0.03;
    seeds.push(roundForm(x, y, s, s * 1.2, { n: 5, wobble: 0.1, seed: i, rotate: a }));
  }
  out.push(
    c.form(disk, {
      fill: C.disk, shade: C.diskShade, light: C.diskLight, line: C.diskShade, lw: 2.4, depth: 14, shadeOpacity: 0.6,
      under: `<path d="${seeds.join('')}" fill="${C.seed}" opacity="0.7"/>`,
    }),
  );
  return `<g id="sunflower">${c.contact(452, 694, 40, 7, C.contact, 0.5)}${out.join('')}</g>`;
}

// The child, facing right and looking up, with the far arm pointing. Local origin at the feet.
function child() {
  const out = [];
  const skin = { fill: C.skin, shade: C.skinShade, light: C.skinLight, line: C.skinLine, lw: 2.4, depth: 7, shadeOpacity: 0.5 };
  const hair = { fill: C.hair, shade: C.hairShade, light: C.hairLight, line: C.hairLine, lw: 2.4, depth: 9 };
  const shirt = { fill: C.shirt, shade: C.shirtShade, line: C.shirtLine, lw: 2.6, depth: 10, shadeOpacity: 0.45 };
  const denim = { fill: C.denim, shade: C.denimShade, light: C.denimLight, line: C.denimLine, lw: 2.6, depth: 8 };
  const boot = { fill: C.boot, shade: C.bootShade, light: C.bootLight, line: C.bootLine, lw: 2.6, depth: 7 };
  const stripes = (y0, y1) => {
    const s = [];
    for (let y = y0; y < y1; y += 15) s.push(`M-60 ${y}Q0 ${y - 2} 60 ${y + 1}L60 ${y + 6.5}Q0 ${y + 4.5} -60 ${y + 7}Z`);
    return `<path d="${s.join('')}" fill="${C.stripe}"/>`;
  };

  // far arm (raised, pointing at the flower), behind the body
  out.push(c.form(tube([[18, -150], [38, -170], [54, -194]], [13, 10]), skin));
  out.push(c.form(tube([[62, -204], [69, -213], [75, -221]], [5.5, 4.5]), skin));
  out.push(c.form(smooth([[50, -190], [53, -201], [61, -207], [68, -203], [69, -195], [64, -187], [56, -184]], { tension: 0.9 }), skin));
  out.push(c.form(roundForm(22, -150, 14, 12, { n: 8, seed: 3, rotate: -0.6 }), { ...shirt, under: stripes(-170, -130) }));
  // legs and boots: far, then near
  out.push(c.form(tube([[11, -64], [13, -32]], 14), skin));
  out.push(c.form(smooth([[3, -41], [22, -42], [23, -21], [35, -13], [38, -3], [31, 1], [4, 1], [1, -13]], { tension: 0.7 }), boot));
  out.push(c.form(tube([[-10, -64], [-12, -32]], 15), skin));
  out.push(c.form(smooth([[-21, -41], [-1, -42], [0, -21], [13, -13], [16, -3], [9, 1], [-19, 1], [-22, -13]], { tension: 0.7 }), boot));
  // shorts
  out.push(c.form(smooth([[-28, -110], [24, -110], [29, -82], [28, -57], [4, -54], [1, -68], [-2, -55], [-28, -55], [-32, -82]], { tension: 0.6 }), denim));
  // torso: striped t-shirt
  out.push(
    c.form(smooth([[-13, -168], [11, -169], [27, -160], [34, -140], [37, -116], [31, -96], [0, -92], [-30, -95], [-35, -116], [-34, -146], [-29, -161]], { tension: 0.8 }), {
      ...shirt, under: stripes(-168, -90),
    }),
  );
  // near arm (down, in front)
  out.push(c.form(tube([[-25, -150], [-33, -126], [-33, -104]], [13, 10]), skin));
  out.push(c.form(roundForm(-33, -98, 8, 9, { n: 8, seed: 6, rotate: 0.4 }), skin));
  out.push(c.form(smooth([[-36, -162], [-18, -166], [-14, -146], [-22, -134], [-38, -134], [-42, -150]], { tension: 0.8 }), { ...shirt, under: stripes(-170, -130) }));

  // head, tilted back to look up
  const T = (pts) => turn(pts, -11, [2, -166]);
  const head = [];
  head.push(c.form(tube([[0, -180], [2, -160]], 20), skin));
  head.push(
    c.form(smooth(T([[-44, -222], [-36, -256], [-8, -272], [24, -266], [46, -246], [54, -222], [58, -209], [52, -196], [40, -176], [18, -166], [-6, -166], [-28, -176], [-42, -196]])), {
      ...skin, depth: 10,
    }),
  );
  // hair: a tousled cap with a pointed fringe and one cowlick curl
  head.push(
    c.form(
      smooth(T([[-50, -206], [-54, -238], [-40, -268], [-12, -284], [22, -280], [46, -262], [57, -238], [50, -241], [44, -230], [36, -242], [26, -233], [16, -244], [5, -236], [-6, -246], [-14, -230], [-24, -220], [-30, -202], [-40, -190]]), { tension: 0.75 }),
      hair,
    ),
  );
  head.push(c.form(smooth(T([[-8, -280], [-6, -296], [6, -304], [14, -298], [8, -294], [2, -290], [2, -280]]), { tension: 0.8 }), hair));
  // ear
  head.push(c.form(smooth(T([[-24, -214], [-15, -217], [-12, -207], [-15, -198], [-23, -199], [-26, -206]])), { ...skin, depth: 4, extra: c.line(smooth(T([[-17, -211], [-21, -207], [-18, -203]]), { closed: false }), C.skinLine, 1.6) }));
  // face: eyes looking up, brows raised, open smile, cheeks
  const P = (x, y) => T([[x, y]])[0];
  const eye = (x, y, rx, ry) => {
    const [ex, ey] = P(x, y);
    return `<path d="${roundForm(ex, ey, rx, ry, { n: 8, wobble: 0.04, seed: Math.round(x) })}" fill="${C.eye}"/>` +
      `<path d="${roundForm(ex - rx * 0.3, ey - ry * 0.4, rx * 0.42, ry * 0.32, { n: 6, seed: 2 })}" fill="${C.glint}"/>`;
  };
  const [c1x, c1y] = P(16, -198);
  const [c2x, c2y] = P(48, -199);
  head.push(`<path d="${roundForm(c1x, c1y, 9, 6, { n: 7, seed: 4 })}${roundForm(c2x, c2y, 5, 5, { n: 6, seed: 5 })}" fill="${C.cheek}" opacity="0.55"/>`);
  head.push(eye(15, -222, 5.4, 7.2) + eye(41, -224, 4.4, 6.8));
  head.push(c.line(smooth(T([[8, -236], [15, -240], [22, -238]]), { closed: false }), C.brow, 2.4));
  head.push(c.line(smooth(T([[36, -240], [42, -242], [47, -239]]), { closed: false }), C.brow, 2.2));
  head.push(`<path d="${smooth(T([[24, -193], [36, -195], [45, -197], [42, -187], [33, -183], [27, -186]]), { tension: 0.8 })}" fill="${C.mouth}"/>`);
  head.push(`<path d="${smooth(T([[29, -187], [35, -190], [40, -188], [36, -184]]))}" fill="${C.tongue}"/>`);
  out.push(...head);

  return `<g id="child" transform="translate(188 752)">${c.contact(2, 0, 44, 6, C.contact, 0.55)}<g filter="url(#ss-wax-child)">${out.join('')}</g></g>`;
}
c.defs.push(waxFilter('ss-wax-child', { region: [-120, -340, 260, 380], wobble: 1.6, tooth: 0.4, seed: 5 }));

subject.push(`<g filter="url(#ss-wax)">${sunflower()}</g>`, child());

// ---------- foreground: grass tufts and a few small flowers, kept low ----------
const fg = [];
const tuft = (x, y, h, seed) => {
  const rand = rng(seed);
  const blades = [];
  for (let i = 0; i < 7; i++) {
    const bx = x + (i - 3) * 6 + (rand() - 0.5) * 4;
    const tip = [bx + (i - 3) * 5 + (rand() - 0.5) * 10, y - h * (0.6 + rand() * 0.4)];
    blades.push(leaf([bx, y + 4], tip, 7 + rand() * 3, { bend: (rand() - 0.5) * 0.3, fat: 0.25 }));
  }
  return blades.join('');
};
fg.push(
  `<g id="tufts" filter="url(#ss-wax)">` +
    c.form(tuft(40, 790, 70, 1) + tuft(110, 800, 52, 2) + tuft(560, 796, 64, 3), {
      fill: C.grass, shade: C.grassShade, light: C.grassLight, line: C.grassLine, lw: 2, depth: 6,
    }) +
    `</g>`,
);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs>
${c.defs.join('\n')}
</defs>
<g id="background">${background.join('')}</g>
<g id="midground">${mid.join('')}</g>
<g id="subject">${subject.join('')}</g>
<g id="foreground">${fg.join('')}</g>
<g id="texture">${paper('ss-paper')}</g>
</svg>
`;
writeFileSync(OUT, svg);
