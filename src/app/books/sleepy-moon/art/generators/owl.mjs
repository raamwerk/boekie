// Builds characters/owl.svg (the owl's model sheet) and exports owlPose() for page generators.
// Run: node src/app/books/sleepy-moon/art/generators/owl.mjs [out.svg]
//
// The owl is drawn facing left, with the light coming from the upper left: the owl always looks
// towards the moon, and the moon is the light. `facing: 'right'` mirrors the drawing before it is
// shaded, so the lit side stays on the side the owl looks to. Origin: at the feet, on the branch top.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { r, smooth, roundForm, mark, washFilter, softFilter, paperDefs, paper, verticalGradient } from './paint.mjs';

const OUT = process.argv[2] ?? new URL('../characters/owl.svg', import.meta.url);

// Palette (style guide: the owl, features, night).
const C = {
  body: '#8a6a7e', shadow: '#5d4466', lit: '#b08a8e', disc: '#f1dcc0', iris: '#f2b33d', beak: '#e8a24a',
  warmShade: '#a58bc0', coolShade: '#131b46', cheek: '#f29a8c', feature: '#33224d', brow: '#b27265', mouth: '#7c3b55',
  glint: '#fdf3d8', branch: '#1a2459', branchLit: '#34418a', skyTop: '#0c1438', skyMid: '#1b2869', skyLow: '#34408a',
};

// tilt: head rotation in degrees (negative = looking up towards the moon); lean: body lean back;
// stretch: extra height (chest up); wing: how far the near wing is lifted, in degrees.
const POSES = {
  perch: { tilt: -16, lean: 0, stretch: 0, wing: 0, expr: 'listening' },
  sing: { tilt: -28, lean: 5, stretch: 6, wing: 34, expr: 'singing' },
};

// eyes: open | half | closed. look: pupil offset towards the moon. brows: [inner lift, outer lift].
// tilt is only used for the head close-ups on the sheet; in a pose the pose's tilt wins.
const EXPRESSIONS = {
  listening: { eyes: 'open', look: [-4, -5], beak: 'closed', brows: [3, 0], tilt: -8 },
  singing: { eyes: 'half', look: [-1, 1], beak: 'open', brows: [2, 2], tilt: -16 },
  sleepy: { eyes: 'closed', look: [0, 0], beak: 'closed', brows: [0, -4], tilt: 9 },
};

const deg = Math.PI / 180;

/** Point mappers for one drawing: H for the head (fully turned), B for the body outline (turn fades out at the neck). */
function mappers(p, mirror) {
  const s = mirror ? -1 : 1;
  const k = 1 + p.stretch / 170;
  const piv = [0, -100 * k];
  const rot = ([x, y], a, [cx, cy]) => {
    const c = Math.cos(a), sn = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * c];
  };
  const out = ([x, y]) => [s * x, y];
  const lean = (pt) => rot(pt, p.lean * deg, [0, 0]);
  const H = ([x, y]) => out(lean(rot([x, y * k], p.tilt * deg, piv)));
  const B = ([x, y]) => {
    const w = Math.min(1, Math.max(0, (-y - 84) / 36));
    return out(lean(rot([x, y * k], p.tilt * deg * w, piv)));
  };
  // the face slides up and towards the moon as the head turns up: a three-quarter upward look
  const Hf = ([x, y]) => H([x + p.tilt * 0.1, y + p.tilt * 0.35]);
  const L = ([x, y]) => out(lean([x, y * k])); // body parts that do not turn with the head
  const F = ([x, y]) => out([x, y]); // feet: fixed on the branch
  const wingAt = (pt, [sx, sy], a) => L(rot(pt, a * deg, [sx, sy]));
  return { H, Hf, B, L, F, s, wingAt };
}

const pts = (map, list) => list.map(map);
const P = ([x, y]) => `${r(x)} ${r(y)}`;

/** One owl drawing around its origin. Returns { defs, body }; ids are prefixed with `id`. */
function drawOwl(id, p, exprName, { mirror = false } = {}) {
  const ex = EXPRESSIONS[exprName];
  const { H: Hh, Hf: H, B, L, F, s, wingAt } = mappers(p, mirror);
  const q = (n) => `${id}-${n}`;
  const defs = [];

  // ---- shapes ----
  const pear = smooth(pts(B, [
    [4, -3], [36, -9], [58, -30], [64, -60], [57, -94], [55, -126], [42, -156], [6, -168],
    [-36, -162], [-58, -132], [-56, -100], [-62, -62], [-56, -26], [-34, -7],
  ]));
  const tufts = [
    smooth(pts(Hh, [[-48, -146], [-53, -164], [-58, -182], [-41, -168], [-26, -160]])),
    smooth(pts(Hh, [[12, -164], [28, -173], [37, -186], [42, -168], [38, -152]])),
  ];
  const tail = smooth(pts(L, [[20, -12], [42, -10], [54, 4], [53, 13], [40, 5], [26, 0]]));
  const farWing = smooth(pts(L, [[30, -102], [56, -86], [68, -52], [64, -18], [58, 6], [44, -12], [28, -44], [24, -78]]));
  const nearWingRaw = [[-38, -96], [-56, -80], [-64, -48], [-58, -18], [-46, 2], [-38, -18], [-32, -50], [-30, -80]];
  const nearWing = smooth(nearWingRaw.map((pt) => wingAt(pt, [-40, -92], p.wing)));
  const discPts = [
    [-8, -144], [-28, -158], [-50, -150], [-60, -128], [-52, -106], [-32, -96], [-10, -101],
    [12, -96], [32, -104], [40, -126], [34, -148], [14, -156],
  ];
  const disc = smooth(pts(H, discPts));

  // ---- defs ----
  const [lx, ly] = L([-80, -190]);
  defs.push(
    washFilter(q('wash'), { scale: 2.5, blur: 0.4, seed: 8, region: [-150, -250, 300, 310] }),
    softFilter(q('soft'), 3),
    `<clipPath id="${q('body-clip')}"><path d="${pear}"/>${tufts.map((d) => `<path d="${d}"/>`).join('')}</clipPath>`,
    `<radialGradient id="${q('lit')}" cx="${r(lx)}" cy="${r(ly)}" r="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.lit}" stop-opacity="0.6"/><stop offset="0.6" stop-color="${C.lit}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${q('shade')}" cx="${r(lx)}" cy="${r(ly)}" r="270" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="${C.shadow}" stop-opacity="0"/><stop offset="0.8" stop-color="${C.shadow}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.shadow}" stop-opacity="0.9"/></radialGradient>`,
    `<linearGradient id="${q('ground')}" x1="0" y1="-40" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.coolShade}" stop-opacity="0"/><stop offset="1" stop-color="${C.coolShade}" stop-opacity="0.45"/></linearGradient>`,
  );
  const [dx, dy] = H([-44, -156]);
  defs.push(
    `<radialGradient id="${q('disc-shade')}" cx="${r(dx)}" cy="${r(dy)}" r="115" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="${C.warmShade}" stop-opacity="0"/><stop offset="1" stop-color="${C.warmShade}" stop-opacity="0.55"/></radialGradient>`,
    `<radialGradient id="${q('cheek')}"><stop offset="0" stop-color="${C.cheek}" stop-opacity="0.8"/><stop offset="0.5" stop-color="${C.cheek}" stop-opacity="0.4"/><stop offset="1" stop-color="${C.cheek}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${q('iris')}" cx="0.4" cy="0.62" r="0.62"><stop offset="0.45" stop-color="${C.iris}"/><stop offset="1" stop-color="${C.beak}"/></radialGradient>`,
  );

  // ---- body wash (filtered) ----
  const shift = (d) => `<path d="${d}" transform="translate(${9 * s} 6)"/>`;
  const nearWingShift = `<path d="${nearWing}" fill="${C.body}" transform="translate(${5 * s} 3)"/>`;
  const chevrons = [[-34, -72], [-12, -78], [-26, -50], [-4, -56], [-16, -30]]
    .map(([x, y], i) => {
      const a = L([x - 6, y - 3]), b = L([x, y + 2]), c = L([x + 6, y - 3]);
      return `<path d="${mark(a, b, 0.6 * s, 1.3)}"/><path d="${mark(b, c, 0.6 * s, 1.3)}"/>`;
    }).join('');
  const featherTips = (list) => list.map(([a, b]) => `<path d="${mark(a, b, 0.8 * s, 1.4)}"/>`).join('');
  const nearTips = [[[-58, -26], [-50, -6]], [[-52, -34], [-44, -12]], [[-46, -40], [-40, -20]]]
    .map(([a, b]) => [wingAt(a, [-40, -92], p.wing), wingAt(b, [-40, -92], p.wing)]);
  const farTips = [[[60, -26], [54, -2]], [[52, -34], [48, -12]]].map(([a, b]) => [L(a), L(b)]);

  const contact = roundForm(...F([10, 2]), 52, 6, { n: 8, wobble: 0.05, seed: 3 });
  const body =
    `<path d="${contact}" fill="${C.coolShade}" opacity="0.6" filter="url(#${q('soft')})"/>` +
    `<g filter="url(#${q('wash')})">` +
    `<path d="${tail}" fill="${C.shadow}"/>` +
    `<path d="${mark(L([30, -6]), L([56, 14]), 1.5 * s, 1.6)}" fill="${C.body}" opacity="0.6"/>` +
    `<g clip-path="url(#${q('body-clip')})">` +
    `<path d="M-200 -300H200V100H-200Z" fill="${C.lit}"/>` +
    `<g fill="${C.body}">${shift(pear)}${tufts.map(shift).join('')}</g>` +
    `<path d="M-200 -300H200V100H-200Z" fill="url(#${q('lit')})"/>` +
    `<path d="${roundForm(...L([-14, -52]), 34, 40, { n: 8, wobble: 0.05, seed: 6 })}" fill="${C.lit}" opacity="0.35"/>` +
    `<g fill="${C.shadow}" opacity="0.5">${chevrons}</g>` +
    `<path d="M-200 -300H200V100H-200Z" fill="url(#${q('shade')})"/>` +
    `<path d="M-200 -60H200V100H-200Z" fill="url(#${q('ground')})"/>` +
    `<path d="${pear}" fill="none" stroke="${C.shadow}" stroke-width="5" opacity="0.35"/>` +
    `</g>` +
    `<path d="${farWing}" fill="${C.shadow}"/>` +
    `<g fill="${C.body}" opacity="0.7">${featherTips(farTips)}</g>` +
    `<clipPath id="${q('wing-clip')}"><path d="${nearWing}"/></clipPath>` +
    `<path d="${nearWing}" fill="${C.lit}"/>` +
    `<g clip-path="url(#${q('wing-clip')})">${nearWingShift}<path d="${nearWing}" fill="none" stroke="${C.shadow}" stroke-width="4" opacity="0.3"/></g>` +
    `<g fill="${C.shadow}" opacity="0.55">${featherTips(nearTips)}</g>` +
    `<path d="${disc}" fill="${C.disc}"/>` +
    `<path d="${disc}" fill="url(#${q('disc-shade')})"/>` +
    `<path d="${disc}" fill="none" stroke="${C.shadow}" stroke-width="2" opacity="0.3"/>` +
    // feet: three toes each, curling over the front of the branch
    [-22, 10].map((fx) => [-5, 0, 5].map((o) => `<path d="${mark(F([fx + o, -7]), F([fx + o - 1.5, 7]), 1.6 * s, 2.6)}"/>`).join('')).join('')
      .replace(/<path /g, `<path fill="${C.beak}" `) +
    `</g>`;

  // ---- face (crisp, outside the filter) ----
  const eyes = [
    { c: [-30, -128], rx: 16, ry: 16.5 },
    { c: [13, -128], rx: 13.5, ry: 15.5 },
  ];
  let face = '';
  eyes.forEach((e, i) => {
    const [cx, cy] = e.c;
    const ri = e.ry;
    const cheekAt = H([cx + (i ? 6 : -8), cy + 22]);
    face += `<path d="${roundForm(...cheekAt, i ? 8 : 10, i ? 5.5 : 6.5, { n: 8, wobble: 0.05, seed: 9 + i })}" fill="url(#${q('cheek')})"/>`;
    // brows: soft feather marks above each eye; inner end towards the beak
    const [inner, outer] = ex.brows;
    const bIn = i ? [cx - e.rx + 3, cy - ri - 7 - inner] : [cx + e.rx - 3, cy - ri - 7 - inner];
    const bOut = i ? [cx + e.rx + 1, cy - ri - 5 - outer] : [cx - e.rx - 1, cy - ri - 5 - outer];
    face += `<path d="${mark(H(bIn), H(bOut), (i ? -2 : 2) * s, 2)}" fill="${C.brow}"/>`;
    if (ex.eyes === 'closed') {
      face += `<path d="${mark(H([cx - e.rx, cy + 1]), H([cx + e.rx, cy + 1]), 3.2 * s, 2.3)}" fill="${C.feature}"/>`;
      return;
    }
    const center = H(e.c);
    const shape = roundForm(...center, e.rx, ri, { n: 10, wobble: 0.015, seed: 2 + i, rotate: p.tilt * deg });
    const [px, py] = H([cx + ex.look[0], cy + ex.look[1]]);
    const pr = ri * 0.56;
    face += `<path d="${shape}" fill="url(#${q('iris')})"/>`;
    face += `<path d="${roundForm(px, py, pr, pr, { n: 8, wobble: 0.02, seed: 4 })}" fill="${C.feature}"/>`;
    face += `<path d="${roundForm(px - s * pr * 0.42, py - pr * 0.42, pr * 0.42, pr * 0.42, { n: 6, wobble: 0.04, seed: 5 })}" fill="${C.glint}"/>`;
    face += `<path d="${roundForm(px + s * pr * 0.45, py + pr * 0.45, pr * 0.18, pr * 0.18, { n: 5, wobble: 0.04, seed: 6 })}" fill="${C.glint}" opacity="0.8"/>`;
    if (ex.eyes === 'half') {
      // upper lid down past the middle, with a soft downward curve: content, singing
      const lidY = cy - ri * 0.22;
      const a = H([cx - e.rx - 3, lidY + 1]), b = H([cx + e.rx + 3, lidY + 1]);
      const mid = H([cx, lidY + ri * 0.3]);
      const ctl = [2 * mid[0] - (a[0] + b[0]) / 2, 2 * mid[1] - (a[1] + b[1]) / 2];
      const lid = `M${P(a)}Q${P(ctl)} ${P(b)}L${P(H([cx + e.rx + 4, cy - ri - 4]))}L${P(H([cx - e.rx - 4, cy - ri - 4]))}Z`;
      face += `<clipPath id="${q(`eye${i}`)}"><path d="${shape}"/></clipPath>`;
      face += `<g clip-path="url(#${q(`eye${i}`)})"><path d="${lid}" fill="${C.disc}"/><path d="${lid}" fill="${C.warmShade}" opacity="0.15"/></g>`;
      const la = H([cx - e.rx * 0.97, lidY + 1.5]), lb = H([cx + e.rx * 0.97, lidY + 1.5]);
      face += `<path d="${mark(la, lb, ri * 0.16 * s, 1.6)}" fill="${C.feature}"/>`;
      // a small upturned lash flick at the outer corner keeps the half-closed eye happy, not tired
      const o = i ? 1 : -1;
      face += `<path d="${mark(H([cx + o * e.rx * 0.9, lidY + 1.5]), H([cx + o * (e.rx + 5), lidY - 4]), 0.6 * o * s, 1.2)}" fill="${C.feature}"/>`;
    }
  });
  // beak, pointing down and a little towards the moon
  if (ex.beak === 'open') {
    // a round "oo" under a short upper beak: singing
    face += `<path d="${roundForm(...H([-9, -105]), 6.5, 7.5, { n: 8, wobble: 0.04, seed: 12, rotate: p.tilt * deg })}" fill="${C.mouth}"/>`;
    face += `<path d="${mark(H([-13, -100]), H([-5, -100]), 1.2 * s, 1.1)}" fill="${C.cheek}" opacity="0.7"/>`;
    face += `<path d="${smooth(pts(H, [[-16, -123], [-1, -123], [-4, -115], [-9, -109], [-15, -115]]))}" fill="${C.beak}"/>`;
    face += `<path d="${smooth(pts(H, [[-8, -122], [-1, -123], [-4, -115], [-9, -109]]))}" fill="${C.warmShade}" opacity="0.45"/>`;
  } else {
    face += `<path d="${smooth(pts(H, [[-16, -122], [-1, -122], [-4, -111], [-10, -101], [-15, -111]]))}" fill="${C.beak}"/>`;
    face += `<path d="${smooth(pts(H, [[-8, -121], [-1, -122], [-4, -111], [-10, -101]]))}" fill="${C.warmShade}" opacity="0.45"/>`;
  }

  return { defs, body: body + `<g id="${q('face')}">${face}</g>` };
}

/**
 * A pose as a self-contained group with its own <defs>, origin at the feet on the branch top.
 * owlPose('sing'), owlPose('perch', { expression: 'sleepy', facing: 'right' }).
 * Place it with a wrapping <g transform="translate(x y) scale(s)">.
 */
export function owlPose(name, { expression, facing, id = `owl-${name}${expression ? `-${expression}` : ''}${facing ? `-${facing}` : ''}` } = {}) {
  const p = POSES[name];
  if (!p) throw new Error(`Unknown owl pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  if (expression && !EXPRESSIONS[expression]) {
    throw new Error(`Unknown owl expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(', ')}`);
  }
  if (facing && facing !== 'left' && facing !== 'right') throw new Error(`facing must be "left" or "right", not "${facing}"`);
  const { defs, body } = drawOwl(id, p, expression ?? p.expr, { mirror: facing === 'right' });
  return `<g id="${id}"><defs>${defs.join('')}</defs>${body}</g>`;
}

/** Head close-up for the sheet: the perch body with the expression's own head tilt, fading out below the head. */
function closeUp(name) {
  const id = `owl-x-${name}`;
  const ex = EXPRESSIONS[name];
  const { defs, body } = drawOwl(id, { ...POSES.perch, tilt: ex.tilt }, name);
  defs.push(
    `<radialGradient id="${id}-fadeg" cx="-8" cy="-134" r="88" gradientUnits="userSpaceOnUse"><stop offset="0.72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`,
    `<mask id="${id}-fade" maskUnits="userSpaceOnUse" x="-150" y="-250" width="300" height="300"><path d="M-150 -250H150V50H-150Z" fill="url(#${id}-fadeg)"/></mask>`,
  );
  return { defs, body: `<g mask="url(#${id}-fade)">${body}</g>` };
}

/** Context branch for the sheet (pages draw their own): top edge at y=0 around the origin, lit along the top. */
function branch(x, y, sc) {
  const top = [[-150, 8], [-80, 2], [0, 0], [80, 3], [150, 10]];
  const d = smooth([...top, [150, 30], [60, 28], [-40, 30], [-150, 38]]);
  const lit = smooth([...top, [150, 15], [80, 9], [0, 7], [-80, 9], [-150, 15]]);
  return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#sheet-wash)"><path d="${d}" fill="${C.branch}"/><path d="${lit}" fill="${C.branchLit}"/></g>`;
}

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1200, Hh = 800;
  const POSE_SCALE = 1.9, EXPR_SCALE = 1.7;
  const layout = { perch: [200, 560], sing: [520, 560] };
  const exprAt = { listening: [835, 250], singing: [1065, 250], sleepy: [950, 590] };

  const groups = [];
  for (const [name, [x, y]] of Object.entries(layout)) {
    const g = owlPose(name, { id: `pose-${name}` });
    groups.push(g.replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y}) scale(${POSE_SCALE})">`));
  }
  for (const [name, [x, y]] of Object.entries(exprAt)) {
    const { defs, body } = closeUp(name);
    groups.push(`<g id="expression-${name}" transform="translate(${x} ${y}) scale(${EXPR_SCALE}) translate(8 128)"><defs>${defs.join('')}</defs>${body}</g>`);
  }

  const sheetDefs = [
    verticalGradient('sheet-sky', 0, Hh, [[0, C.skyTop], [0.55, C.skyMid], [1, C.skyLow]]),
    washFilter('sheet-wash', { scale: 3, blur: 0.5, seed: 3, region: [-170, -20, 340, 70] }),
    ...paperDefs('paper'),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}">
<!-- Owl model sheet. Poses: origin at the feet on the branch top (0,0), facing left; light from the upper left (the moon, where the owl looks). Expressions: head close-ups. -->
<defs>
${sheetDefs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${Hh}" fill="url(#sheet-sky)"/>${Object.values(layout).map(([x, y]) => branch(x, y, POSE_SCALE)).join('')}</g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture">${paper('paper')}<g transform="translate(600 0)">${paper('paper')}</g></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
