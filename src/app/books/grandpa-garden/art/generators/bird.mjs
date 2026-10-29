// Builds characters/bird.svg (the little bird's small model sheet, page 8) and exports birdPose() for page generators.
// Run: node src/app/books/grandpa-garden/art/generators/bird.mjs [out.svg]
//
// A small round songbird: blue cap, back, wing and tail, cream face and breast, a small dark beak, thin dark legs.
// Drawn facing right with the light from the upper left; `facing: 'left'` mirrors the points before the forms are
// shaded, so the light stays on the upper left. Origin: at the feet, on the perch or ground (y = 0).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Crayon, r, smooth, roundForm, leaf, tube, turn, mirror, bbox, waxFilter, paperDefs } from './crayon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/bird.svg', import.meta.url);

// tilt: head rotation (degrees, negative = beak up); lean: body lean around the feet (negative = more upright);
// tail: tail angle change (positive = flicked up); step: the far foot's offset along the perch.
const POSES = {
  perch: { tilt: 0, lean: 0, tail: 0, step: 0 },
  cock: { tilt: -24, lean: -3, tail: 20, step: 3 },
};

const NECK = [5, -27]; // the head turns around this point

/** All the bird's forms for one pose, facing right before `facing` is applied. */
function drawBird(id, p, { facing = 'right' } = {}) {
  const c = new Crayon(id);
  const m = facing === 'left' ? mirror : (pts) => pts;
  // B: body points (lean around the feet); H: head points (lean, then the head tilt around the neck);
  // w blends the head tilt into the body along the neck.
  const B = (pts) => m(turn(pts, p.lean, [0, -5]));
  const H = (pts, w = 1) => m(turn(pts.map(([x, y]) => turn([[x, y]], p.tilt * w, NECK)[0]), p.lean, [0, -5]));
  const outline = [
    ...H([[17, -37], [13, -42.5], [6, -45.5], [-2.5, -43], [-7, -36.5]]),
    ...H([[-11, -31]], 0.4),
    ...B([[-16, -24], [-20.5, -17], [-22, -12], [-17.5, -7.5], [-8, -4.5], [3.5, -6.5], [12, -13], [16.5, -21]]),
    ...H([[18.5, -27.5]], 0.6),
    ...H([[18.5, -31.5]]),
  ];
  const body = smooth(outline, { tension: 0.95 });

  const out = [];
  // legs and toes (thin dark tubes), far leg first, toes pointing forward
  const legs = (x0, x1) => {
    const leg = tube(m([[x0, -6], [x0 + 0.6, -3], [x1, 0]]), [2, 1.6]);
    const toes = tube(m([[x1 - 2.5, 0.2], [x1 + 1.5, 0.4], [x1 + 4.5, 0.9]]), [1.6, 1.1]);
    return leg + toes;
  };
  out.push(c.form(legs(-5.5, -4 + p.step) + legs(1.5, 2), { fill: C.beak, shade: null, line: null, texOpacity: 0 }));
  // tail: behind the body, tapered, pointing down and back
  const tailTip = turn([[-31.5, -3]], p.tail, [-15, -14])[0];
  const tail = leaf(...B([[-14, -15], tailTip]), 11, { bend: 0.06, fat: 0.3, tipW: 1.5 });
  out.push(c.form(tail, { fill: C.bird, shade: C.birdShade, line: C.birdLine, lw: 1.5, depth: 4, texOpacity: 0.3 }));
  // body and head: one form, blue; the cream face and breast are laid in, clipped to it, with their own shading
  const sid = `${id}-body`;
  const cream = smooth(
    [
      ...H([[26, -40], [15, -38.6], [8.5, -37.2]]),
      ...H([[3, -33]], 0.6),
      ...B([[-1, -26], [-6, -17], [-13, -9], [-19, -2], [26, 4]]),
    ],
    { tension: 0.6 },
  );
  c.defs.push(`<clipPath id="${sid}-c"><use href="#${sid}"/></clipPath>`);
  const breast = c.form(cream, { fill: C.stripe, shade: C.whiteShade, line: null, lw: 1.8, depth: 6, shadeOpacity: 0.5, texOpacity: 0.3 });
  const heavy = `<g mask="url(#${sid}-m)"><use href="#${sid}" fill="none" stroke="${C.birdLine}" stroke-width="3.1" stroke-linejoin="round"/></g>`;
  out.push(
    c.form(body, {
      id: sid, fill: C.bird, shade: C.birdShade, light: C.denimLight, line: C.birdLine, lw: 1.8, depth: 7, lightDepth: 6,
      texOpacity: 0.3, extra: `<g clip-path="url(#${sid}-c)">${breast}</g>${heavy}`,
    }),
  );
  // folded wing over the side, pointing back towards the tail, with two feather breaks
  const wing = leaf(...B([[2, -26], [-22, -12]]), 12.5, { bend: -0.1, fat: 0.36, tipW: 0 });
  const feathers = [
    [[-6, -16.5], [-11, -15], [-16, -13]],
    [[-4, -21], [-10, -18.5], [-16.5, -15]],
  ].map((pts) => c.line(smooth(B(pts), { closed: false }), C.birdLine, 1.1, ' opacity="0.7"'));
  out.push(c.form(wing, { fill: C.bird, shade: C.birdShade, light: C.denimLight, line: C.birdLine, lw: 1.5, depth: 5, lightDepth: 4, texOpacity: 0.3, extra: feathers.join('') }));
  // beak: a small dark taper
  const beak = smooth(H([[16.5, -37.2], [21, -35.6], [25.5, -33.4], [21, -32.4], [17, -31.2]]), { tension: 0.7 });
  out.push(c.form(beak, { fill: C.beak, shade: C.eye, line: null, depth: 2, texOpacity: 0 }));
  // eye: a dark oval with a glint towards the light (upper left)
  const [ex, ey] = H([[10.5, -34.2]])[0];
  const gx = ex - 0.6;
  out.push(
    `<path d="${roundForm(ex, ey, 2, 2.5, { n: 7, wobble: 0.04, seed: 3, rotate: (p.tilt * Math.PI) / 180 })}" fill="${C.eye}"/>` +
      `<path d="${roundForm(gx, ey - 0.9, 0.75, 0.65, { n: 5, seed: 2 })}" fill="${C.glint}"/>`,
  );

  c.defs.push(waxFilter(`${id}-wax`, { region: [-48, -62, 96, 74], wobble: 1.1, tooth: 0.35, seed: 9 }));
  const contact = c.contact(-1, 0.6, 12, 2.2, C.contact, 0.5);
  return { defs: c.defs, body: `${contact}<g filter="url(#${id}-wax)">${out.join('')}</g>` };
}

/**
 * A pose as a self-contained group with its own <defs>, origin at the feet on the perch (y = 0).
 * birdPose('perch'), birdPose('cock', { facing: 'left' }). Place it with a wrapping <g transform="translate(x y) scale(s)">.
 */
export function birdPose(name, { facing = 'right', id = `bird-${name}${facing === 'left' ? '-left' : ''}` } = {}) {
  const p = POSES[name];
  if (!p) throw new Error(`Unknown bird pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  if (facing !== 'left' && facing !== 'right') throw new Error(`facing must be "left" or "right", not "${facing}"`);
  const { defs, body } = drawBird(id, p, { facing });
  return `<g id="${id}"><defs>${defs.join('')}</defs>${body}</g>`;
}

/** Bounds of a pose at scale 1 (from its path data; control points included, so a little generous). */
export function birdBounds(name, facing = 'right') {
  const g = birdPose(name, { facing, id: 'b' });
  const ds = [...g.slice(g.indexOf('</defs>')).matchAll(/ d="([^"]+)"/g), ...g.matchAll(/<path id="[^"]+" d="([^"]+)"/g)].map((x) => x[1]);
  const [x, y, w, h] = bbox(ds.join(' '));
  return [r(x), r(x + w), r(y), r(y + h)];
}

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1000, Hh = 560;
  const BIG = 4;
  const big = { perch: [270, 400], cock: [690, 400] };
  // actual size (scale 1), both facings, on a bench plank
  const small = [['perch', 'right', 410, 500], ['cock', 'right', 470, 500], ['perch', 'left', 530, 500], ['cock', 'left', 590, 500]];

  const c = new Crayon('sheet');
  const plank = (x, y, w, h) => {
    const d = smooth([[x - w / 2, y], [x, y - 1], [x + w / 2, y + 1], [x + w / 2, y + h], [x, y + h + 1], [x - w / 2, y + h]], { tension: 0.3 });
    return c.form(d, { fill: C.wood, shade: C.woodShade, light: C.woodLight, line: C.woodLine, lw: 2, depth: 8, shadeOpacity: 0.4, texOpacity: 0.25 });
  };
  const groups = [];
  for (const [name, [x, y]] of Object.entries(big)) {
    const g = birdPose(name, { id: `pose-${name}` });
    groups.push(g.replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y}) scale(${BIG})">`));
  }
  for (const [name, facing, x, y] of small) {
    const g = birdPose(name, { facing, id: `size-${name}-${facing}` });
    groups.push(g.replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y})">`));
  }
  const planks = plank(480, 400, 760, 22) + plank(500, 500, 260, 14);
  c.defs.push(waxFilter('sheet-wax', { region: [0, 0, W, Hh] }), ...paperDefs('paper'));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}">
<!-- Bird model sheet (page 8). Poses at scale ${BIG} (top) and at actual size, both facings (bottom). Origin at the feet (0,0), facing right; light from the upper left. -->
<defs>
${c.defs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${Hh}" fill="${C.paper}"/><g filter="url(#sheet-wax)">${planks}</g></g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture"><rect width="${W}" height="${Hh}" filter="url(#paper-tooth)" opacity="0.14"/></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
  for (const name of Object.keys(POSES)) console.log(`${name}: x ${birdBounds(name).slice(0, 2).join('..')}, y ${birdBounds(name).slice(2).join('..')}`);
}
