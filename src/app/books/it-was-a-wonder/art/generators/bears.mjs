// Builds characters/bears.svg (the model sheet of both bears) and exports bearPose() and bearHead() for page
// generators. The bears are the brown bear and the honey bear: exactly the same size and construction, told
// apart only by colour. Construction, sizes and faces follow the approved style sample (style-sample.mjs):
// head 212 x 176, seat to ear tips about 400, the same ears, tuft, muzzle, belly, paws and soles.
//
//   import { bearPose } from './bears.mjs';
//   subj.push(`<g transform="translate(172 596)">${bearPose('sit', { bear: 'brown', expression: 'concentrating', k })}</g>`);
//
// Run directly to rebuild the sheet: node src/app/books/it-was-a-wonder/art/generators/bears.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Scribble, blob, tube, roundedPoly, LINE, compact, unwrap } from './scribble.mjs';

export { compact };

const OUT = process.argv[2] ?? new URL('../characters/bears.svg', import.meta.url);

export const BEARS = {
  brown: { fur: C.bearA, shade: C.bearAShade, light: C.bearALight, ear: C.bearAEar, cheek: C.bearACheek },
  honey: { fur: C.bearB, shade: C.bearBShade, light: C.bearBLight, ear: C.bearBEar, cheek: C.bearBCheek },
};
export const BEAR_POSES = ['stand', 'turn', 'sit', 'sit-floor'];
export const BEAR_EXPRESSIONS = ['happy', 'concentrating', 'surprised', 'sticky'];
const POSE_CODE = { stand: 's', turn: 't', sit: 'i', 'sit-floor': 'f' };
const EXPR_CODE = { happy: 'h', concentrating: 'c', surprised: 'o', sticky: 'x' };
const POSE_SEED = { stand: 1, turn: 2, sit: 3, 'sit-floor': 4, head: 5 };
const OWN_EXPRESSION = { stand: 'happy', turn: 'happy', sit: 'concentrating', 'sit-floor': 'surprised' };

// The body is drawn in "seat coordinates" (as in the style sample): y = 0 is the bottom of the body. Each pose
// moves the body by dy so its own origin (feet on the ground, or the seat top) is at (0, 0).
const BODY = [[-55, -235], [0, -246], [55, -235], [84, -178], [104, -95], [99, -36], [62, 0], [0, 7], [-62, 0], [-99, -36], [-104, -95], [-84, -178]];
const HEAD = [[0, -386], [48, -380], [84, -352], [98, -306], [95, -276], [106, -262], [90, -254], [98, -238], [70, -220], [30, -210], [-30, -210], [-70, -220], [-98, -238], [-90, -254], [-106, -262], [-95, -276], [-98, -306], [-84, -352], [-48, -380]];

/**
 * A drawing context: three Scribbles (body, face, spread) with their own seeds, so the body does not change when
 * the expression or the stickiness changes, and a point mapping (origin, scale, facing) applied before shading.
 */
function context(prefix, bear, seed, { x = 0, y = 0, s = 1, facing = 'right' } = {}) {
  const col = BEARS[bear];
  // the same seeds for both bears: the same construction, the same shading defs (shared when both are on a page)
  const k = new Scribble(prefix, { seed: 1000 + seed });
  const kf = new Scribble(`${prefix}f`, { seed: 1500 + seed });
  const kx = new Scribble(`${prefix}x`, { seed: 1900 + seed });
  const kj = new Scribble(`${prefix}j`, { seed: 2300 + seed }); // the open arm lines
  const f = facing === 'left' ? -1 : 1;
  const G = (lx, ly) => [x + f * lx * s, y + ly * s];
  const Gp = (pts) => pts.map(([a, b]) => G(a, b));
  const B = (kk, cx, cy, rx, ry, opt) => Gp(blob(kk.rnd, cx, cy, rx, ry, opt));
  return { k, kf, kx, kj, col, s, f, G, Gp, B, defs: () => [...k.defs, ...kf.defs, ...kx.defs] };
}

// ---------------------------------------------------------------- body parts (seat coordinates + dy)

function body(c, dy, { yaw = 0, turn = 0 } = {}) {
  const { k, col, Gp, B, s } = c;
  const sx = 1 - yaw * 0.08;
  const pts = BODY.map(([a, b]) => [a * sx + yaw * 6, b + dy]);
  let g = k.part(`${c.name}-body`, Gp(pts), col.fur, { sw: 7, off: 7, gap: 'over', shade: col.shade, light: col.light });
  g += k.part(`${c.name}-belly`, B(k, turn * 10 + yaw * 30, -118 + dy, 60 - yaw * 12, 72, { n: 9, noise: 0.06 }), C.muzzle, { sw: 4, off: 3, shade: C.muzzleShade, depth: 9 * s });
  g += k.stroke(Gp([[-92 * sx + yaw * 6, -150 + dy], [-102 * sx + yaw * 6, -142 + dy], [-96 * sx + yaw * 6, -132 + dy]]), { sw: 4, wob: 0.6 });
  if (yaw < 0.5) g += k.stroke(Gp([[94, -168 + dy], [103, -160 + dy], [97, -150 + dy]]), { sw: 4, wob: 0.6 });
  return g;
}

/** Ears, head, tuft and face. yaw 0..1 turns the head towards the facing side (three-quarter view at 1). */
function head(c, dy, { yaw = 0, turn = 0, expression = 'happy', sticky = false, clean = false } = {}) {
  const { k, col, Gp, B, s } = c;
  const hx = turn * 6 + yaw * 4;
  let g = '';
  for (const side of [-1, 1]) {
    // in three-quarter view both ears move to the back of the head; the near one more
    const ex = side * 70 - yaw * (side < 0 ? 6 : 26);
    g += k.part(`${c.name}-ear-${side}`, B(k, hx + ex, -372 + dy, 32 - (side > 0 ? yaw * 3 : 0), 30, { n: 7, noise: 0.06 }), col.fur, { sw: 7, off: 5, gap: side < 0 ? 'over' : 'open', shade: col.shade, depth: 7 * s });
    g += k.flat(B(k, hx + ex - side * 2 + turn * 2 + yaw * 3, -368 + dy, 15 - (side < 0 ? yaw * 3 : 0), 14, { n: 6, noise: 0.08 }), col.ear);
  }
  // three-quarter: the near (right) side of the head flattens and loses its cheek tuft, so the muzzle sticks out
  const hp = HEAD.filter(([a, b]) => !(yaw > 0.5 && a > 0 && b > -265 && b < -235))
    .map(([a, b]) => [a > 0 ? a * (1 - yaw * 0.12) : a * (1 + yaw * 0.04), b])
    .map(([a, b]) => [a + hx, b + dy]);
  g += k.part(`${c.name}-head`, Gp(hp), col.fur, { sw: 7, off: 6, shade: col.shade, light: col.light, depth: 16 * s });
  g += k.stroke(Gp([[hx - 12 + yaw * 8, -380 + dy], [hx - 6 + yaw * 8, -398 + dy], [hx + 2 + yaw * 8, -384 + dy]]), { sw: 4.5, wob: 0.5 });
  g += k.stroke(Gp([[hx + 4 + yaw * 8, -383 + dy], [hx + 14 + yaw * 8, -396 + dy], [hx + 16 + yaw * 8, -380 + dy]]), { sw: 4.5, wob: 0.5 });
  g += face(c, dy, { yaw, turn, expression, sticky, clean });
  return g;
}

function face(c, dy, { yaw, turn, expression, sticky, clean }) {
  const { kf: k, col, G, Gp, B, s } = c;
  const hx = turn * 10 + yaw * 38;
  const Y = (v) => v + dy;
  let g = '';
  // cheeks (in three-quarter view the near cheek sits behind the muzzle, the far one shrinks)
  const cheeks = () => {
    let out = '';
    for (const side of [-1, 1]) {
      const cx = yaw > 0.5 ? (side < 0 ? hx - 52 : hx + 54) : hx + side * 66;
      out += k.flat(B(k, cx, Y(-266), side < 0 ? 14 - yaw * 3 : 14, 9, { n: 6, noise: 0.08 }), col.cheek);
    }
    return out;
  };
  // muzzle: in three-quarter view it moves forward and pokes out past the near side of the head
  g += k.part(`${c.name}-muzzle`, B(k, hx + yaw * 20, Y(-262 + yaw * 2), 50 - yaw * 4, 37 - yaw * 2, { n: 9, noise: 0.05 }), C.muzzle, { sw: 4.5, off: 3, gap: 'over', shade: C.muzzleShade, depth: 7 * s });
  g += cheeks();
  // eyes and brows
  const looks = {
    happy: [-0.35 * turn + yaw * 0.5, 0.1],
    concentrating: [0.75 * (turn || yaw), 0.75],
    surprised: [yaw * 0.4, -0.05],
  };
  const look = looks[expression] ?? [0, 0];
  const eyeX = (side) => hx * 0.8 + side * (35 - yaw * 5);
  for (const side of [-1, 1]) {
    const far = side < 0 ? 1 - yaw * 0.15 : 1;
    const [ex, ey] = G(eyeX(side), Y(-318));
    if (expression === 'sticky') {
      // giggling: eyes squeezed shut into arcs
      g += k.stroke(Gp([[eyeX(side) - 14 * far, Y(-312)], [eyeX(side), Y(-330)], [eyeX(side) + 14 * far, Y(-312)]]), { sw: 5.5, wob: 0.3 });
      continue;
    }
    const big = expression === 'surprised';
    g += k.eye(`${c.name}-eye-${side}`, ex, ey, {
      rx: (big ? 17 : 15) * s * far, ry: (big ? 22 : 19) * s, look,
      pupil: expression === 'concentrating' ? 0.58 : big ? 0.5 : 0.64, rim: 3.5,
      lid: expression === 'concentrating' ? 0.3 : 0, lidFill: col.fur,
    });
  }
  const brow = (pts) => k.stroke(Gp(pts.map(([a, b]) => [a + hx, Y(b)])), { sw: 5, wob: 0.4 });
  if (expression === 'concentrating') {
    g += brow([[-52, -344], [-36, -347], [-20, -342]]) + brow([[20, -346], [36, -358], [52, -356]]);
  } else if (expression === 'surprised') {
    g += brow([[-52, -360], [-37, -378], [-20, -370]]) + brow([[20, -370], [37, -378], [52, -360]]);
  } else {
    g += brow([[-50, -350], [-35, -363], [-19, -360]]) + brow([[19, -360], [35, -363], [50, -350]]);
  }
  // nose: rounded triangle with a glint
  const nx = hx + turn * 4 + yaw * 30;
  g += k.flat(Gp([[nx - 18, Y(-286)], [nx, Y(-290)], [nx + 18, Y(-286)], [nx + 13, Y(-276)], [nx, Y(-268)], [nx - 13, Y(-276)]]), C.ink, `${c.name}-nose`);
  g += k.flat(Gp([[nx - 9, Y(-285)], [nx - 2, Y(-286)], [nx - 5, Y(-281)]]), C.cream);
  g += k.stroke(Gp([[nx, Y(-268)], [nx, Y(-258)]]), { sw: 3.5, wob: 0.3 });
  if (expression === 'concentrating') {
    // a lopsided closed mouth, tongue poking out of the corner towards the work
    const ts = Math.sign(turn || yaw) || 1;
    g += k.stroke(Gp([[nx - 26, Y(-252)], [nx - 12, Y(-248)], [nx, Y(-257)], [nx + 12, Y(-249)], [nx + 24, Y(-253)]]), { sw: 4, wob: 0.3 });
    const t = [[nx + ts * 16, -251], [nx + ts * 30, -252], [nx + ts * 36, -240], [nx + ts * 28, -230], [nx + ts * 17, -238]];
    g += k.part(`${c.name}-tongue`, Gp(t.map(([a, b]) => [a, Y(b)])), C.tongue, { sw: 3.5, off: 0, gap: 'none' });
    g += k.stroke(Gp([[nx + ts * 25, Y(-248)], [nx + ts * 27, Y(-238)]]), { sw: 2.5, col: C.mouth, wob: 0.2 });
  } else if (expression === 'surprised') {
    // a small round "oh"
    g += k.part(`${c.name}-mouth`, B(k, nx, Y(-240), 11, 14, { n: 7, noise: 0.05 }), C.mouth, { sw: 4, off: 0, gap: 'none' });
    g += k.flat(B(k, nx + 1, Y(-233), 6, 4.5, { n: 6, noise: 0.05 }), C.tongue);
  } else if (expression === 'sticky') {
    // giggling grin, the tongue licking jam off the corner of the muzzle
    const m = [[nx - 32, -258], [nx - 14, -253], [nx, -257], [nx + 14, -253], [nx + 32, -258], [nx + 26, -234], [nx, -220], [nx - 26, -234]];
    g += k.part(`${c.name}-mouth`, Gp(m.map(([a, b]) => [a, Y(b)])), C.mouth, { sw: 4, off: 0, gap: 'none' });
    const t = [[nx + 16, -242], [nx + 28, -256], [nx + 37, -262], [nx + 43, -254], [nx + 36, -243], [nx + 23, -235]];
    g += k.part(`${c.name}-tongue`, Gp(t.map(([a, b]) => [a, Y(b)])), C.tongue, { sw: 3.5, off: 0, gap: 'none' });
    g += k.stroke(Gp([[nx + 26, Y(-243)], [nx + 35, Y(-254)]]), { sw: 2.5, col: C.mouth, wob: 0.2 });
  } else {
    // big open grin with a tongue
    const m = [[nx - 30, -258], [nx - 14, -254], [nx, -258], [nx + 14, -254], [nx + 30, -258], [nx + 24, -236], [nx, -222], [nx - 24, -236]];
    g += k.part(`${c.name}-mouth`, Gp(m.map(([a, b]) => [a, Y(b)])), C.mouth, { sw: 4, off: 0, gap: 'none' });
    g += k.flat(Gp([[nx - 16, Y(-232)], [nx, Y(-242)], [nx + 16, Y(-232)], [nx + 6, Y(-224)], [nx - 6, Y(-224)]]), C.tongue);
  }
  if (!clean && (sticky || expression === 'sticky')) {
    // jam and chocolate on the muzzle and cheek, a blob of jam on the head
    const jamOnFur = c.bear === 'honey';
    g += splat(c, `${c.name}-face-jam`, hx - 40, Y(-276), 10, 'jam', { drip: 12 });
    g += splat(c, `${c.name}-face-choc`, hx + 30, Y(-282), 9, 'choc');
    g += splat(c, `${c.name}-cheek-${jamOnFur ? 'jam' : 'choc'}`, hx - 70 + yaw * 20, Y(-296), 10, jamOnFur ? 'jam' : 'choc', { drip: 8 });
    g += splat(c, `${c.name}-head-jam`, hx + 36 - yaw * 20, Y(-366), 13, 'jam', { drip: 16 });
  }
  return g;
}

/** A blob of jam or chocolate spread, optionally with a drip running down, a small shine on the upper left. */
function splat(c, id, lx, ly, r, kind, { drip = 0 } = {}) {
  const { kx: k, Gp, B } = c;
  const fill = kind === 'jam' ? C.jam : C.choc;
  const shade = kind === 'jam' ? C.jamShade : C.chocShade;
  const light = kind === 'jam' ? C.jamLight : C.chocLight;
  const pts = blob(k.rnd, lx, ly, r, r * 0.86, { n: 8, noise: 0.14 });
  if (drip) {
    // replace the bottom point (index 2: straight down) with a drip
    pts.splice(2, 1, [lx + r * 0.38, ly + r * 0.8], [lx + r * 0.3, ly + r + drip * 0.7], [lx + r * 0.12, ly + r + drip], [lx - r * 0.12, ly + r + drip * 0.75], [lx - r * 0.2, ly + r * 0.85]);
  }
  const dd = Math.max(2.5, r * 0.24);
  let g = k.flat(Gp(pts.map(([x, y]) => [x + dd * 0.5, y + dd * 0.45])), shade);
  g += k.part(id, Gp(pts.map(([x, y]) => [x - dd * 0.5, y - dd * 0.45])), fill, { sw: 3.5, off: 2, gap: 'over', shrink: 1 });
  g += k.flat(B(k, lx - r * 0.35, ly - r * 0.35, r * 0.28, r * 0.2, { n: 6, noise: 0.05 }), light);
  return g;
}

/** Arm: a tapering tube from shoulder to wrist. */
/**
 * The ink line is left open at the shoulder, so the arm grows out of the body instead of lying on top of it.
 * (The closed outline is still generated and thrown away, so the random sequence of everything drawn after the
 * arm, such as the approved knife paws, stays the same.)
 */
function arm(c, id, pts) {
  const { k, kj, col, Gp, s } = c;
  const t = tube(Gp(pts), [54 * s, 48 * s, 42 * s]);
  const g = k.part(id, t, col.fur, { sw: 7, off: 4, gap: 'over', shade: col.shade, depth: 7 * s, line: false });
  k.outline(t, { sw: 7, gap: 'over', wob: 3.5 });
  // tube points: left side (shoulder to wrist), wrist cap, right side (wrist to shoulder), shoulder cap
  const n = pts.length;
  const open = t.slice(0, 2 * n + 1);
  const line = kj.stroke(open.map(([x, y]) => [x + 1.5, y + 1.5]), { sw: 7, wob: 2.5 });
  return g.replace(/<\/g>$/, `${line}</g>`);
}

/** Leg: a clean tube from hip to ankle, no extra shapes on the knee. */
function leg(c, id, pts, w = [62, 58, 52]) {
  const { k, col, Gp, s } = c;
  return k.part(id, tube(Gp(pts), w.map((v) => v * s)), col.fur, { sw: 7, off: 4, shade: col.shade, depth: 8 * s });
}

/** A sole or an open palm towards the viewer: fur, a cream pad and three toe beans. */
function sole(c, id, [lx, ly], side, size = 1) {
  const { k, col, B, s } = c;
  const z = size;
  let g = k.part(id, B(k, lx, ly, 34 * z, 31 * z, { n: 8, noise: 0.05 }), col.fur, { sw: 7, off: 4, gap: 'over', shade: col.shade, depth: 7 * s });
  g += k.part(`${id}-pad`, B(k, lx + side, ly + 7 * z, 17 * z, 13 * z, { n: 7, noise: 0.06 }), C.muzzle, { sw: 3.5, off: 0 });
  for (const t of [-1, 0, 1]) g += k.flat(B(k, lx + t * 13 * z, ly - 15 * z + Math.abs(t) * 3 * z, 6 * z, 5.5 * z, { n: 6, noise: 0.06 }), C.muzzle);
  return g;
}

/** A standing foot: front view (toes towards the viewer) or side view (dir: toes to the right). */
function foot(c, id, lx, { side = false } = {}) {
  const { k, col, Gp, B, s } = c;
  let g = '';
  if (side) {
    g += k.part(id, B(k, lx + 18, -22, 48, 23, { n: 9, noise: 0.05 }), col.fur, { sw: 7, off: 4, gap: 'over', shade: col.shade, depth: 7 * s });
    for (const t of [0, 1]) g += k.stroke(Gp([[lx + 50 + t * 9, -14], [lx + 52 + t * 9, -4]]), { sw: 3.5, wob: 0.3 });
  } else {
    g += k.part(id, B(k, lx, -23, 42, 25, { n: 9, noise: 0.05 }), col.fur, { sw: 7, off: 4, gap: 'over', shade: col.shade, depth: 7 * s });
    for (const t of [-1, 1]) g += k.stroke(Gp([[lx + t * 12, -12], [lx + t * 13, -2]]), { sw: 3.5, wob: 0.3 });
  }
  return g;
}

/** A hanging paw (front or side view), finger lines at the bottom. */
function hangPaw(c, id, [lx, ly]) {
  const { k, col, Gp, B, s } = c;
  let g = k.part(id, B(k, lx, ly, 26, 28, { n: 8, noise: 0.05 }), col.fur, { sw: 6, off: 3, gap: 'over', shade: col.shade, depth: 5 * s });
  for (const t of [-1, 0, 1]) g += k.stroke(Gp([[lx + t * 10, ly + 12], [lx + t * 11, ly + 25]]), { sw: 3.5, wob: 0.3 });
  return g;
}

/** A paw lying flat (on the lap or on a table), seen from above, fingers forward (as in the style sample). */
function flatPaw(c, id, [lx, ly]) {
  const { k, col, G } = c;
  const [px, py] = G(lx, ly);
  let g = k.part(`${id}-shape`, [[px - 24, py - 10], [px - 8, py - 18], [px + 10, py - 18], [px + 26, py - 8], [px + 26, py + 8], [px + 12, py + 14], [px - 12, py + 14], [px - 26, py + 6]], col.fur, { sw: 6, off: 3, gap: 'over', shade: col.shade, depth: 5 });
  for (const t of [-1, 0, 1]) g += k.stroke([[px + t * 11, py + 3], [px + t * 12, py + 13]], { sw: 3.5, wob: 0.3 });
  return `<g id="${id}">${g}</g>`;
}

/** The table knife from the style sample, in canvas coordinates, tip to grip. */
function knife(c, id, tip, grip, spread) {
  const { k } = c;
  const dx = grip[0] - tip[0];
  const dy = grip[1] - tip[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const P = (t, w) => [tip[0] + ux * t - uy * w, tip[1] + uy * t + ux * w];
  const bladeL = 62;
  let g = k.part(`${id}-blade`, [P(-4, 0), P(4, -11), P(bladeL, -9), P(bladeL + 4, 0), P(bladeL, 8), P(6, 11)], C.steel, { sw: 5, off: 2, gap: 'over', shade: C.steelShade, depth: 4, shrink: 1 });
  g += k.stroke([P(10, -4), P(bladeL - 8, -4)], { sw: 3, col: C.steelLight, wob: 0.3 });
  g += k.flat(blob(k.rnd, ...P(10, 3), 12, 8, { n: 7, noise: 0.12, rot: Math.atan2(uy, ux) }), spread);
  g += k.part(`${id}-handle`, [P(bladeL + 2, -7), P(l + 30, -9), P(l + 37, 0), P(l + 30, 9), P(bladeL + 2, 7)], C.handle, { sw: 5, off: 2, gap: 'over', shade: C.handleShade, depth: 4, shrink: 1 });
  return `<g id="${id}">${g}</g>`;
}

/** Sticky blobs on the body: belly, paws, fur (page 4). Positions in seat coordinates. */
function stickyBody(c, dy, spots) {
  return spots.map(([lx, ly, r, kind, drip]) => splat(c, `${c.name}-spread-${(c.nSplat = (c.nSplat ?? 0) + 1)}`, lx, ly + dy, r, kind, { drip })).join('');
}

// ---------------------------------------------------------------- poses
// Each returns { parts } in drawing order; local origin as in the manifest.

const POSES = {
  // standing, front view, arms hanging a little out; origin between the soles
  stand(c, o) {
    const dy = -150;
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(8, 0), 112 * c.s, 13 * c.s, o.shadow));
    for (const side of [-1, 1]) {
      p.push(leg(c, `${c.name}-leg-${side}`, [[side * 46, -160], [side * 50, -110], [side * 54, -40]]));
      p.push(foot(c, `${c.name}-foot-${side}`, side * 56));
    }
    p.push(body(c, dy, o));
    for (const side of [-1, 1]) {
      p.push(arm(c, `${c.name}-arm-${side}`, [[side * 72, -344], [side * 110, -288], [side * 120, -224]]));
      p.push(hangPaw(c, `${c.name}-paw-${side}`, [side * 121, -210]));
    }
    p.push(head(c, dy, o));
    if (o.sticky) p.push(stickyBody(c, dy, [[-22, -120, 15, 'choc', 14], [30, -84, 11, 'jam', 0], [18, -160, 9, 'choc', 0]]));
    return p;
  },

  // standing, three-quarter view facing right, near leg a little forward; origin between the soles
  turn(c, o) {
    const dy = -150;
    const q = { ...o, yaw: 1, turn: 0 };
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(22, 0), 104 * c.s, 13 * c.s, o.shadow));
    // far arm and leg behind the body
    // turned to the right, the bear's right side comes towards us: the near arm and leg are on the viewer's left,
    // the far arm hangs in front of the chest on the right, mostly behind the body
    p.push(arm(c, `${c.name}-arm-far`, [[58, -344], [94, -290], [112, -234]]));
    p.push(hangPaw(c, `${c.name}-paw-far`, [116, -220]));
    p.push(leg(c, `${c.name}-leg-far`, [[36, -160], [42, -110], [48, -40]]));
    p.push(foot(c, `${c.name}-foot-far`, 46, { side: true }));
    p.push(leg(c, `${c.name}-leg-near`, [[-30, -160], [-36, -110], [-40, -40]]));
    p.push(foot(c, `${c.name}-foot-near`, -40, { side: true }));
    p.push(body(c, dy, q));
    p.push(arm(c, `${c.name}-arm-near`, [[-50, -346], [-70, -290], [-52, -228]]));
    p.push(hangPaw(c, `${c.name}-paw-near`, [-48, -214]));
    p.push(head(c, dy, q));
    if (o.sticky) p.push(stickyBody(c, dy, [[0, -120, 15, 'choc', 14], [44, -86, 11, 'jam', 0]]));
    return p;
  },

  // sitting on a stool, front view, the lower legs dangling with the soles towards us; origin on the seat top
  // under the middle of the body. Paws on the lap, or with `spread` at the table with the knife.
  sit(c, o) {
    const dy = -4;
    const p = { legs: [], body: [], hold: [], knifeArm: [] };
    for (const side of [-1, 1]) {
      const lean = o.kickSide === side ? side * 4 : 0;
      let g = leg(c, `${c.name}-shin-${side}`, [[side * 50, -10 + dy], [side * 54 + lean, 50 + dy], [side * 58 + lean * 2, 104 + dy]], [56, 50, 46]);
      g += sole(c, `${c.name}-sole-${side}`, [side * 60 + lean * 2, 122 + dy], side);
      p.legs.push(o.kickSide === side ? `<g class="${o.kickClass ?? 'kick'}">${g}</g>` : g);
    }
    p.body.push(body(c, dy, o), head(c, dy, o));
    if (o.sticky) p.body.push(stickyBody(c, dy, [[-24, -124, 15, 'choc', 14], [28, -90, 11, 'jam', 0]]));
    const sp = o.spread;
    if (sp) {
      // exactly the style sample's grip: the knife paw is the same flat paw as the holding paw, lying on the knife
      const ks = sp.side ?? -1;
      const a = ((sp.angle ?? -168) * Math.PI) / 180;
      const tipL = sp.tip;
      const gripL = [tipL[0] + Math.cos(a) * 94, tipL[1] + Math.sin(a) * 94];
      p.hold.push(arm(c, `${c.name}-arm-hold`, [[-ks * 70, -196 + dy], [-ks * 112, -118 + dy], sp.hold]), flatPaw(c, `${c.name}-paw-hold`, sp.hold));
      p.knifeArm.push(
        arm(c, `${c.name}-arm-knife`, [[ks * 70, -196 + dy], [ks * 110, -122 + dy], gripL]),
        knife(c, `${c.name}-knife`, c.G(...tipL), c.G(...gripL), sp.colour ?? C.jam),
        flatPaw(c, `${c.name}-paw-knife`, gripL),
      );
    } else {
      for (const side of [-1, 1]) {
        p.hold.push(arm(c, `${c.name}-arm-${side}`, [[side * 70, -196 + dy], [side * 104, -112 + dy], [side * 50, -30 + dy]]));
        p.hold.push(flatPaw(c, `${c.name}-paw-${side}`, [side * 50, -26 + dy]));
      }
      if (o.sticky) p.hold.push(stickyBody(c, dy, [[-56, -32, 8, 'jam', 0], [46, -24, 8, 'choc', 0]]));
    }
    if (o.layers) return p;
    return [...p.legs, ...p.body, ...p.hold, ...p.knifeArm];
  },

  // sitting on the floor (or in a tub), front view, legs forward with the soles towards us, paws up in surprise;
  // origin on the ground under the soles
  'sit-floor'(c, o) {
    const dy = -44;
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(8, -6), 132 * c.s, 13 * c.s, o.shadow));
    for (const side of [-1, 1]) {
      p.push(arm(c, `${c.name}-arm-${side}`, [[side * 76, -196 + dy], [side * 134, -232 + dy], [side * 146, -300 + dy]]));
      p.push(sole(c, `${c.name}-palm-${side}`, [side * 146, -318 + dy], side, 0.86));
    }
    p.push(body(c, dy, o));
    for (const side of [-1, 1]) {
      p.push(leg(c, `${c.name}-leg-${side}`, [[side * 48, -40 + dy], [side * 70, -6 + dy], [side * 84, 22 + dy]], [64, 60, 56]));
      p.push(sole(c, `${c.name}-sole-${side}`, [side * 90, -22], side, 1.05));
    }
    p.push(head(c, dy, o));
    if (o.sticky) {
      p.push(stickyBody(c, dy, [[-26, -126, 16, 'choc', 16], [28, -92, 12, 'jam', 10], [22, -168, 9, 'choc', 0], [-58, -60, 8, 'jam', 0]]));
      p.push(stickyBody(c, 0, [[-160, -360, 9, 'jam', 0], [150, -376, 8, 'choc', 0], [104, -30, 9, 'jam', 0]]));
      if (c.bear === 'honey') p.push(stickyBody(c, dy, [[-110, -200, 9, 'jam', 8], [92, -150, 10, 'jam', 0]]));
      else p.push(stickyBody(c, dy, [[-104, -196, 9, 'jam', 8]]));
    }
    return p;
  },
};

/**
 * One bear in one pose, as a group around the pose's origin (see the manifest).
 *   bear: 'brown' | 'honey'; expression: one of BEAR_EXPRESSIONS (default: the pose's own);
 *   facing: 'right' (default) | 'left', mirrored before shading; turn: -1..1, face turned a little (front poses);
 *   sticky: jam and chocolate blobs on muzzle, belly, paws and fur (page 4);
 *   shadow: contact-shadow colour (the page's contact colour), or none;
 *   k: the page's Scribble: the defs go into k.defs (otherwise the group carries its own <defs>);
 *   sit only: spread { side, tip, angle, hold, colour } (local points, as in the style sample) and
 *   layers: true to get { legs, body, hold, knifeArm } strings to put the table between them;
 *   kickSide / kickClass: wrap one dangling leg in a class for the kick animation.
 */
export function bearPose(pose, opts = {}) {
  const { bear = 'brown', facing = 'right', k: shared = null } = opts;
  if (!POSES[pose]) throw new Error(`unknown bear pose ${pose}`);
  const expression = opts.expression ?? OWN_EXPRESSION[pose];
  const own = expression === OWN_EXPRESSION[pose];
  const id = opts.id ?? `bear-${bear}-${pose}${own ? '' : `-${expression}`}${opts.sticky ? '-sticky' : ''}${facing === 'left' ? '-left' : ''}`;
  // short prefix for the inner ids and defs (keeps files small); pass key when one bear appears twice in one pose
  const key = opts.key ?? `${bear[0]}${POSE_CODE[pose]}${own ? '' : EXPR_CODE[expression]}${opts.sticky ? 'x' : ''}${facing === 'left' ? 'l' : ''}`;
  const c = context(`bear${key.slice(1)}`, bear, POSE_SEED[pose], { facing });
  c.name = key;
  c.bear = bear;
  const out = POSES[pose](c, { ...opts, expression });
  const defs = c.defs().map(compact);
  if (shared) for (const d of defs) if (!shared.defs.includes(d)) shared.defs.push(d);
  const own_defs = !shared && defs.length ? `<defs>${defs.join('')}</defs>` : '';
  const ink = (g) => `<g ${LINE}>${unwrap(compact(g))}</g>`;
  if (opts.layers && !Array.isArray(out)) {
    const sp = opts.spread;
    return {
      defs: own_defs,
      legs: `<g id="${id}-legs">${ink(out.legs.join(''))}</g>`,
      body: `<g id="${id}-upper">${ink(out.body.join(''))}</g>`,
      hold: `<g id="${id}-holding">${ink(out.hold.join(''))}</g>`,
      knifeArm: sp ? `<g id="${id}-spreading"><g class="${sp.armClass ?? 'spread'}">${ink(out.knifeArm.join(''))}</g></g>` : '',
    };
  }
  return `<g id="${id}">${own_defs}${ink(out.join(''))}</g>`;
}

/** A head close-up (ears, head, face) around the bottom of the chin, for expressions; s scales it. */
export function bearHead(expression, opts = {}) {
  const { bear = 'brown', facing = 'right', k: shared = null, turn = 0, yaw = 0, sticky = false, clean = false } = opts;
  const id = opts.id ?? `bear-${bear}-head-${expression}`;
  const key = opts.key ?? `${bear[0]}h${EXPR_CODE[expression]}`;
  const c = context(`bear${key.slice(1)}`, bear, POSE_SEED.head, { facing, s: opts.s ?? 1 });
  c.name = key;
  c.bear = bear;
  const g = head(c, 210, { expression, turn, yaw, sticky, clean });
  const defs = c.defs().map(compact);
  if (shared) for (const d of defs) if (!shared.defs.includes(d)) shared.defs.push(d);
  return `<g id="${id}">${!shared && defs.length ? `<defs>${defs.join('')}</defs>` : ''}<g ${LINE}>${unwrap(compact(g))}</g></g>`;
}

// ---------------------------------------------------------------- the sheet

function buildSheet() {
  const W = 1400;
  const H = 1960;
  const k = new Scribble('sh', { seed: 5 });
  const bg = [`<rect width="${W}" height="${H}" fill="${C.cream}"/>`];
  const subj = [];
  const shadow = C.muzzleShade;
  const colsX = [190, 530, 870, 1210];
  const stool = (x, seatY) => {
    let g = k.contact(x + 10, seatY + 194, 110, 10, shadow);
    for (const [lx, w] of [[x - 92, 20], [x + 90, 20]]) {
      g += k.part(`stool-${x}-${seatY}-leg-${lx}`, tube([[lx, seatY + 14], [lx + (lx < x ? -8 : 8), seatY + 190]], [w, w * 0.85]), C.lemon, { sw: 6, off: 3, shade: C.lemonShade, depth: 6 });
    }
    g += k.part(`stool-${x}-${seatY}-rung`, tube([[x - 100, seatY + 146], [x + 100, seatY + 146]], [12, 12]), C.lemonShade, { sw: 5, off: 2 });
    g += k.part(`stool-${x}-${seatY}-seat`, roundedPoly([[x - 122, seatY], [x + 122, seatY], [x + 118, seatY + 24], [x - 118, seatY + 24]], 9), C.lemon, { sw: 7, off: 4, gap: 'over', shade: C.lemonShade, depth: 6, shrink: 1 });
    return `<g id="stool-${x}-${seatY}">${g}</g>`;
  };
  ['brown', 'honey'].forEach((bear, row) => {
    const top = row * 980;
    const ground = top + 640;
    const seat = top + 640 - 194;
    // band behind each bear's rows, in a light tint of a page colour
    bg.push(k.flat(roundedPoly([[24, top + 24], [W - 24, top + 24], [W - 24, top + 956], [24, top + 956]], 30), row ? C.p4Light : C.p1Light, `band-${bear}`));
    bg.push(`<g ${LINE}>${compact(stool(colsX[2], seat))}</g>`);
    const at = (x, y, g, label) => `<!-- ${label} --><g transform="translate(${x} ${y})">${g}</g>`;
    subj.push(at(colsX[0], ground, bearPose('stand', { bear, shadow, k, id: `pose-${bear}-stand` }), `${bear}: stand (front view)`));
    subj.push(at(colsX[1], ground, bearPose('turn', { bear, shadow, k, id: `pose-${bear}-turn` }), `${bear}: turn (three-quarter view)`));
    subj.push(at(colsX[2], seat, bearPose('sit', { bear, k, id: `pose-${bear}-sit` }), `${bear}: sit (on a stool)`));
    subj.push(at(colsX[3], ground, bearPose('sit-floor', { bear, shadow, k, sticky: true, id: `pose-${bear}-sit-floor` }), `${bear}: sit-floor, sticky`));
    BEAR_EXPRESSIONS.forEach((ex, i) => {
      subj.push(at(colsX[i], top + 920, bearHead(ex, { bear, k, s: 1.1, turn: ex === 'concentrating' ? 0.35 : 0, id: `expression-${bear}-${ex}` }), `${bear}: ${ex}`));
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <defs>
${k.defs.map(compact).join('\n')}
  </defs>
  <g id="background">${compact(bg.join(''))}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const svg = buildSheet();
  writeFileSync(OUT, svg);
  console.log(`${(svg.length / 1024).toFixed(1)} KB`);
}
