// Builds characters/sharks.svg (the model sheet of both sharks) and exports sharkPose() and sharkHead() for page
// generators. The sharks are the periwinkle shark and the lilac shark: exactly the same size and construction, told
// apart only by colour. The design is the approved sketch A (clean side profile): a chubby bean of head and torso
// standing upright on two short legs with toeless feet, the cream belly on the front edge, the dorsal fin on the
// back, the flipper hanging from the shoulder, and the tail coming out of the rear end through a stitched hole in
// the seat of the lemon trousers.
//
//   import { sharkPose } from './sharks.mjs';
//   subj.push(`<g transform="translate(180 640)">${sharkPose('turn', { shark: 'peri', expression: 'happy', k })}</g>`);
//
// Run directly to rebuild the sheet: node src/app/books/it-was-a-wonder/art/generators/sharks.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly, r1, LINE, compact, unwrap } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../characters/sharks.svg', import.meta.url);

export const SHARKS = {
  peri: { base: C.sharkA, shade: C.sharkAShade, light: C.sharkALight, fin: C.sharkAFin, finShade: C.sharkAFinShade },
  lilac: { base: C.sharkB, shade: C.sharkBShade, light: C.sharkBLight, fin: C.sharkBFin, finShade: C.sharkBFinShade },
};
export const SHARK_POSES = ['stand', 'turn', 'sit', 'startled'];
export const SHARK_EXPRESSIONS = ['happy', 'concentrating', 'surprised', 'cheeky'];
const POSE_CODE = { stand: 's', turn: 't', sit: 'i', startled: 'o' };
const EXPR_CODE = { happy: 'h', concentrating: 'c', surprised: 'o', cheeky: 'k' };
const POSE_SEED = { stand: 1, turn: 2, sit: 3, startled: 4, head: 5 };
const OWN_EXPRESSION = { stand: 'happy', turn: 'happy', sit: 'concentrating', startled: 'surprised' };

// ---------------------------------------------------------------- the two views
// Local coordinates: origin on the ground between the feet, +x towards the snout, y up is negative.

/** Side profile (the approved sketch). */
const SIDE = {
  body: [[-20, -565], [50, -560], [112, -538], [160, -502], [194, -466], [204, -442], [192, -422], [172, -410], [168, -386], [160, -350], [154, -290], [152, -228], [140, -168], [112, -122], [56, -100], [0, -96], [-60, -102], [-108, -126], [-130, -178], [-134, -258], [-126, -350], [-104, -446], [-70, -522]],
  // the body's line runs from the back of the waist over the head to the front of the waist (trousers close it)
  lineFrom: [-132, -222], lineStart: [-134, -258], lineEnd: [152, -228], lineTo: [148, -216],
  belly: [[150, -372], [152, -320], [152, -262], [146, -214], [100, -222], [70, -262], [72, -320], [100, -362]],
  fin: [[-90, -440], [-140, -458], [-226, -492], [-200, -420], [-168, -352], [-118, -312]],
  tail: [[-124, -180], [-176, -186], [-222, -222], [-262, -276], [-262, -210], [-240, -160], [-276, -110], [-212, -120], [-166, -134], [-124, -138]],
  hole: [-121, -159, 11, 31], stitches: [[-110, -186], [-104, -158], [-110, -130]],
  gills: [36, 18, 0],
  // the bust for head close-ups: the bean above the shoulders, closed with a soft curve
  bust: [[-20, -565], [50, -560], [112, -538], [160, -502], [194, -466], [204, -442], [192, -422], [172, -410], [168, -386], [160, -350], [122, -318], [30, -306], [-60, -312], [-116, -332], [-126, -350], [-104, -446], [-70, -522]],
  bustBelly: [[150, -372], [158, -346], [140, -322], [100, -318], [74, -336], [100, -362]],
};

/** Three-quarter view, turned towards the reader: the snout is rounder, the belly wider and nearer the middle. */
const THREE = {
  body: [[-14, -562], [52, -556], [110, -534], [154, -498], [180, -460], [186, -430], [178, -404], [166, -384], [160, -350], [156, -290], [154, -228], [142, -168], [114, -122], [58, -100], [0, -96], [-60, -102], [-106, -126], [-128, -178], [-132, -258], [-124, -350], [-102, -446], [-68, -520]],
  lineFrom: [-130, -222], lineStart: [-132, -258], lineEnd: [154, -228], lineTo: [150, -216],
  belly: [[60, -368], [110, -378], [154, -366], [158, -320], [156, -262], [150, -216], [100, -222], [48, -226], [30, -280], [36, -336]],
  fin: [[-80, -440], [-126, -460], [-200, -492], [-180, -422], [-152, -356], [-108, -316]],
  tail: [[-108, -184], [-168, -188], [-206, -220], [-236, -266], [-238, -206], [-218, -160], [-248, -112], [-194, -122], [-158, -134], [-108, -138]],
  hole: [-125, -161, 7, 27], stitches: [[-114, -184], [-108, -160], [-114, -136]],
  gills: [12, -4, -20],
  // without trousers: the cream belly runs on down to the lap (the hips and the thighs are plain body)
  bellyBare: [[60, -368], [110, -378], [154, -366], [158, -320], [156, -262], [150, -228], [138, -168], [110, -126], [56, -106], [22, -116], [30, -176], [42, -230], [30, -280], [36, -336]],
  bust: [[-14, -562], [52, -556], [110, -534], [154, -498], [180, -460], [186, -430], [178, -404], [166, -384], [160, -350], [122, -316], [30, -306], [-60, -312], [-114, -334], [-124, -350], [-102, -446], [-68, -520]],
  bustBelly: [[60, -368], [110, -378], [154, -366], [160, -342], [132, -318], [70, -316], [40, -330], [36, -350]],
};

// ---------------------------------------------------------------- the trousers' cloth
// Default: plain lemon. 'A' and 'B' are the two pairs sewn on page 3: tomato with cream dots (yellow thread) and
// sunny yellow with cobalt stripes (jam-red thread). Like there, their waistband is plain and their hem is one line.
const LEMON = { fill: C.lemon, shade: C.lemonShade };
const PANTS = {
  A: { fill: C.pantsA, shade: C.pantsAShade, thread: C.pantsB, dots: C.pantsADot },
  B: { fill: C.pantsB, shade: C.pantsBShade, thread: C.jam, stripes: C.pantsBStripe },
};
// The patterns as worn in three-quarter view (local coordinates of THREE, dy = 0). `near`: seat, waist and near leg;
// `far`: the far leg. They follow the cloth: rows bend with the waist, columns run down the legs, and everything gets
// narrower towards the edges, where the cloth turns away from the reader. Dots: [x, y, rx]; stripes: [x, y, width].
const DOTS = {
  near: [[-118, -184, 7], [-78, -178, 11], [-14, -170, 12], [52, -170, 12], [120, -182, 9], [-100, -144, 9], [-42, -138, 12], [24, -134, 12], [88, -142, 11], [-40, -98, 11], [2, -100, 11], [-18, -70, 11]],
  far: [[46, -88, 8]],
};
const STRIPES = {
  near: [
    [[-110, -212, 12], [-114, -188, 12], [-103, -148, 13], [-80, -112, 13], [-62, -84, 12]],
    [[-32, -198, 17], [-33, -160, 17], [-34, -105, 15], [-35, -50, 14]],
    [[46, -198, 17], [42, -165, 17], [22, -115, 15], [4, -84, 14], [0, -50, 14]],
    [[126, -212, 13], [124, -178, 13], [104, -132, 13], [74, -92, 13]],
  ],
  far: [[[44, -130, 12], [43, -90, 12], [40, -54, 12]]],
};

const shift = (pts, dy, dx = 0) => pts.map(([a, b]) => [a + dx, b + dy]);
/** Rotate points around (cx, cy) by deg (positive: clockwise on screen, before mirroring). */
const rot = (pts, [cx, cy], deg) => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
};

/**
 * A drawing context: Scribbles for the body, the face and the open flipper lines, with their own seeds (so the body
 * does not change when the expression changes), and a point mapping (origin, scale, facing) applied before shading.
 */
function context(prefix, shark, seed, { x = 0, y = 0, s = 1, facing = 'right' } = {}) {
  const col = SHARKS[shark];
  // the same seeds for both sharks: the same construction, the same shading defs (shared when both are on a page)
  const k = new Scribble(prefix, { seed: 3000 + seed });
  const kf = new Scribble(`${prefix}f`, { seed: 3500 + seed });
  const kj = new Scribble(`${prefix}j`, { seed: 3900 + seed });
  const kp = new Scribble(`${prefix}p`, { seed: 3700 + seed }); // the pattern on the trousers
  const f = facing === 'left' ? -1 : 1;
  const G = (lx, ly) => [x + f * lx * s, y + ly * s];
  const Gp = (pts) => pts.map(([a, b]) => G(a, b));
  const B = (kk, cx, cy, rx, ry, opt) => Gp(blob(kk.rnd, cx, cy, rx, ry, opt));
  return { k, kf, kj, kp, cloth: LEMON, col, s, f, G, Gp, B, defs: () => [...k.defs, ...kf.defs, ...kj.defs] };
}

// ---------------------------------------------------------------- body parts

/** Head and torso in one bean, the cream belly, the open body line, and the gills. */
function torso(c, V, dy, bare = false) {
  const { k, col, Gp, s, f } = c;
  let g = k.part(`${c.name}-body`, Gp(shift(V.body, dy)), col.base, { line: false, off: 8, shade: col.shade, light: col.light });
  g += k.part(`${c.name}-belly`, Gp(shift(bare ? V.bellyBare : V.belly, dy)), C.sharkBelly, { line: false, off: 0, shade: C.sharkBellyShade, depth: 8 * s, shrink: 1 });
  const at = ([a, b]) => V.body.findIndex(([u, v]) => u === a && v === b);
  // without trousers nothing closes the line at the waist: it runs all the way round the body
  const line = bare
    ? [...V.body.slice(at(V.lineStart)), ...V.body.slice(0, at(V.lineStart) + 2)]
    : [V.lineFrom, ...V.body.slice(at(V.lineStart)), ...V.body.slice(0, at(V.lineEnd) + 1), V.lineTo];
  g += k.stroke(Gp(shift(line, dy)).map(([px, py]) => [px + 2 * f, py + 3]), { sw: 7, wob: 2.5 });
  g += gills(c, V, dy);
  return g;
}

function gills(c, V, dy) {
  return V.gills.map((x) => c.k.stroke(c.Gp([[x, -440 + dy], [x - 8, -418 + dy], [x - 4, -396 + dy]]), { sw: 4.5, wob: 0.8 })).join('');
}

/** The dorsal fin: rises from the upper back and sweeps backwards (its base hides behind the body). */
function fin(c, V, dy) {
  const { k, col, Gp, s } = c;
  return k.part(`${c.name}-fin`, Gp(shift(V.fin, dy)), col.fin, { sw: 7, off: 6, shade: col.finShade, depth: 11 * s });
}

/** The stitched hole in the seat of the trousers. */
function tailHole(c, V, dy) {
  const { k, Gp, B } = c;
  const [hx, hy, hrx, hry] = V.hole;
  let g = k.part(`${c.name}-tail-hole`, B(k, hx, hy + dy, hrx, hry, { n: 8, noise: 0.05 }), C.ink, { line: false, off: 0, shrink: 1 });
  for (const [a, b] of V.stitches) g += k.stroke(Gp([[a, b + dy], [a + 10, b + dy]]), { sw: 3.5, wob: 0.3, col: c.cloth.thread });
  return g;
}

/** The tail fin; deg tilts it around the hole (startled: stiff and up). */
function tailFin(c, V, dy, deg = 0) {
  const { k, col, Gp, s } = c;
  const [hx, hy] = V.hole;
  return k.part(`${c.name}-tail`, Gp(rot(shift(V.tail, dy), [hx, hy + dy], deg)), col.fin, { sw: 7, off: 4, shade: col.finShade, depth: 8 * s });
}

/**
 * The tail through the seat of the trousers. Side view: the rear is on the silhouette edge, so the hole shows and
 * the tail comes out of it. Three-quarter view: the rear faces away from the reader, so the tail is drawn behind
 * the body and only the edge of the hole shows on the trousers (draw tailFin first, tailHole after the trousers).
 */
function tail(c, V, dy) {
  return tailHole(c, V, dy) + tailFin(c, V, dy);
}

/** A tube (thigh, trouser leg) whose ink line is open at the root, so it grows out of what it is attached to. */
function openTube(c, id, spine, w, fill, shade, { sw = 7, depth = 7 } = {}) {
  const { k, kj, Gp, s } = c;
  const t = tube(Gp(spine), w.map((v) => v * s));
  const g = k.part(id, t, fill, { sw, off: 3, shade, depth: depth * s, line: false, shrink: 1 });
  const n = spine.length;
  const line = kj.stroke(t.slice(0, 2 * n + 1).map(([x, y]) => [x + 1.5, y + 1.5]), { sw, wob: 1.5 });
  return g.replace(/<\/g>$/, `${line}</g>`);
}

/**
 * A flipper: a tapering paddle along a spine from the shoulder to the tip. The ink line is left open at the
 * shoulder, so the flipper grows out of the body instead of lying on top of it.
 */
function flipper(c, id, spine, w = [50, 46, 32, 14]) {
  const { k, kj, col, Gp, s } = c;
  const t = tube(Gp(spine), w.map((v) => v * s));
  const g = k.part(id, t, col.fin, { sw: 6, off: 4, shade: col.finShade, depth: 7 * s, line: false });
  const n = spine.length;
  const line = kj.stroke(t.slice(0, 2 * n + 1).map(([x, y]) => [x + 1.5, y + 1.5]), { sw: 6, wob: 1.5 });
  return g.replace(/<\/g>$/, `${line}</g>`);
}

/** A leg: a clean tube in the body colour, no knee shapes. */
function leg(c, id, pts, w = [60, 54, 50]) {
  const { k, col, Gp, s } = c;
  return k.part(id, tube(Gp(pts), w.map((v) => v * s)), col.base, { sw: 7, off: 4, shade: col.shade, depth: 6 * s });
}

/** A smooth rounded foot without toes, in the body colour (both feet the same), pointing forward. */
function foot(c, id, [lx, ly], { rx = 46, ry = 21, tilt = 0 } = {}) {
  const { k, col, B, s } = c;
  return k.part(id, B(k, lx, ly, rx, ry, { n: 9, noise: 0.04, rot: tilt }), col.base, { sw: 6, off: 3, shade: col.shade, depth: 5 * s });
}

/** A waistband (top and bottom edge as three points each) with its stitches. */
function waistband(c, top, bottom) {
  const { k, Gp } = c;
  let g = k.flat(Gp([...top, ...[...bottom].reverse()]), c.cloth.shade);
  g += k.stroke(Gp(bottom), { sw: 4, wob: 0.4 });
  if (c.cloth !== LEMON) return g;
  const [a, m, b] = top;
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const x = a[0] + (b[0] - a[0]) * t;
    const yTop = t < 0.5 ? a[1] + (m[1] - a[1]) * t * 2 : m[1] + (b[1] - m[1]) * (t - 0.5) * 2;
    g += k.stroke(Gp([[x - 6, yTop + 10], [x + 7, yTop + 10]]), { sw: 3.5, wob: 0.4 });
  }
  return g;
}

/** The pattern of the trousers, clipped to the cloth of the part that was drawn last. */
function pattern(c, piece, dy) {
  const { k, kp, Gp, G, s, cloth } = c;
  let g = '';
  if (cloth.dots) for (const [x, y, rx] of DOTS[piece]) g += kp.flat(blob(kp.rnd, ...G(x, y + dy), rx * s, 11 * s, { n: 7, noise: 0.08 }), cloth.dots);
  if (cloth.stripes) {
    for (const stripe of STRIPES[piece]) {
      const side = (d) => stripe.map(([x, y, w]) => [x + (d * w) / 2, y + dy]);
      g += `<path fill="${cloth.stripes}" d="${smooth(Gp(side(-1)), false)}${smooth(Gp(side(1).reverse()), false).replace('M', 'L')}Z"/>`;
    }
  }
  return g && `<g clip-path="url(#${k.prefix}-s${k.n}-c)">${g}</g>`;
}

/** Hem stitches across a trouser leg (from x0, three dashes). */
function hem(c, x0, y, step = 22) {
  let g = '';
  for (let i = 0; i < 3; i++) g += c.k.stroke(c.Gp([[x0 + i * step, y], [x0 + 9 + i * step, y]]), { sw: 3.5, wob: 0.4 });
  return g;
}

/**
 * Side-view trousers: in a pure side view the legs are one behind the other, so only the near trouser leg shows,
 * with the far one peeking out a little behind it. The side seam runs down the middle of the near trouser leg.
 */
function trousersSide(c) {
  const { k, Gp, s } = c;
  let g = k.part(`${c.name}-trouser-far`, Gp(roundedPoly([[-52, -124], [8, -124], [2, -64], [-46, -64]], 10)), C.lemon, { sw: 6, off: 3, shade: C.lemonShade, depth: 8 * s, shrink: 1 });
  g += k.part(`${c.name}-trousers`, Gp([[-122, -224], [10, -228], [140, -224], [139, -176], [124, -138], [96, -116], [64, -104], [58, -62], [-26, -62], [-34, -98], [-70, -114], [-108, -128], [-125, -176]]), C.lemon, { sw: 7, off: 3, gap: 'over', shade: C.lemonShade, depth: 10 * s, shrink: 1 });
  g += waistband(c, [[-122, -224], [10, -228], [140, -224]], [[-123, -200], [10, -204], [140, -201]]);
  g += k.stroke(Gp([[20, -198], [17, -140], [15, -68]]), { sw: 4, wob: 0.5 });
  g += hem(c, -14, -75);
  return g;
}

/**
 * Three-quarter trousers, turned exactly as far as the body: the near trouser leg on the viewer's left, the far one
 * half behind it and peeking out on the right; the front seam runs down the middle of the belly side (right of
 * centre) to the crotch, the side seam down the near side; the seat with the hole is round the back (left edge).
 */
function trousersThree(c, dy) {
  const { k, Gp, s, cloth } = c;
  // the far trouser leg behind, then seat, waist and near trouser leg as one piece
  let g = k.part(`${c.name}-trouser-far`, Gp(shift(roundedPoly([[4, -126], [64, -118], [60, -62], [14, -64]], 10), dy)), cloth.fill, { sw: 6, off: 3, shade: cloth.shade, depth: 8 * s, shrink: 1 });
  g += pattern(c, 'far', dy);
  const pts = shift([[-130, -228], [10, -214], [154, -230], [152, -178], [136, -136], [104, -112], [60, -100], [26, -92], [20, -58], [-58, -58], [-66, -100], [-102, -128], [-124, -158], [-132, -192]], dy);
  g += k.part(`${c.name}-trousers`, Gp(pts), cloth.fill, { sw: 7, off: 3, gap: 'over', shade: cloth.shade, depth: 10 * s, shrink: 1 });
  g += pattern(c, 'near', dy);
  g += waistband(c, shift([[-130, -228], [10, -214], [154, -230]], dy), shift([[-131, -205], [10, -190], [154, -207]], dy));
  g += k.stroke(Gp(shift([[98, -194], [88, -146], [60, -108], [28, -94]], dy)), { sw: 4, wob: 0.5 });
  if (cloth !== LEMON) {
    // the side seam in dashes of the thread it was sewn with, and a hem line round each trouser leg, as on page 3
    for (let y = -192; y < -84; y += 20) g += k.stroke(Gp(shift([[-66 + (y + 192) * 0.06, y], [-65 + (y + 192) * 0.06, y + 10]], dy)), { sw: 5, col: cloth.thread, wob: 0.3 });
    return g + k.stroke(Gp(shift([[-60, -76], [-20, -72], [22, -76]], dy)), { sw: 4, wob: 0.4 }) + k.stroke(Gp(shift([[27, -78], [44, -77], [60, -80]], dy)), { sw: 4, wob: 0.4 });
  }
  g += k.stroke(Gp(shift([[-64, -194], [-60, -130], [-54, -66]], dy)), { sw: 4, wob: 0.5 });
  g += hem(c, -46, -71 + dy, 20) + hem(c, 30, -75 + dy, 11);
  return g;
}

/** A sewing needle (eye to point) with its thread running from the eye through local points. */
function needle(c, id, eye, point, threadPts, thread) {
  const { k, Gp } = c;
  const [e, p] = Gp([eye, point]);
  const dx = p[0] - e[0];
  const dy = p[1] - e[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const P = (t, w) => [e[0] + ux * t - uy * w, e[1] + uy * t + ux * w];
  // the thread, from the eye along the given local points
  let g = k.stroke(Gp(threadPts), { sw: 4.5, col: thread, wob: 0.5 });
  g += `<path fill="${C.steel}" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" d="M${r1(P(-3, 0)[0])} ${r1(P(-3, 0)[1])}C${r1(P(-3, -6)[0])} ${r1(P(-3, -6)[1])} ${r1(P(8, -6)[0])} ${r1(P(8, -6)[1])} ${r1(P(12, -4)[0])} ${r1(P(12, -4)[1])}L${r1(p[0])} ${r1(p[1])}L${r1(P(12, 4)[0])} ${r1(P(12, 4)[1])}C${r1(P(8, 6)[0])} ${r1(P(8, 6)[1])} ${r1(P(-3, 6)[0])} ${r1(P(-3, 6)[1])} ${r1(P(-3, 0)[0])} ${r1(P(-3, 0)[1])}Z"/>`;
  g += k.flat(blob(k.rnd, ...P(3, 0), 3.2, 1.8, { n: 6, noise: 0.05, rot: Math.atan2(uy, ux) }), C.cream);
  g += k.stroke([P(16, -1.5), P(l - 12, -1)], { sw: 2, col: C.steelLight, wob: 0.2 });
  return `<g id="${id}">${g}</g>`;
}

// ---------------------------------------------------------------- faces

/** Cream triangles hanging from the upper lip, at the given local points. */
function teeth(c, pts, h = 18) {
  const { Gp } = c;
  return pts
    .map(([x, y]) => {
      const [a, b, d] = Gp([[x + 10, y - 1], [x, y + h], [x - 10, y - 1]]);
      return `<path fill="${C.cream}" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}L${r1(d[0])} ${r1(d[1])}Z"/>`;
    })
    .join('');
}

/** y on a polyline at x (for teeth along a lip). */
const along = (line, x) => {
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const lo = Math.min(a[0], b[0]);
    const hi = Math.max(a[0], b[0]);
    if (x >= lo && x <= hi) return a[1] + ((x - a[0]) / (b[0] - a[0] || 1)) * (b[1] - a[1]);
  }
  return line[0][1];
};

/** The mouth: a filled shape, an optional tongue inside, teeth along the upper lip, the lip line on top. */
function mouthParts(c, dy, { shape, tongue, lip, toothX = [], toothH = 18, tongueOut, crease }) {
  const { kf: k, Gp } = c;
  const Y = (pts) => Gp(shift(pts, dy));
  let g = '';
  if (shape) g += k.part(`${c.name}-mouth`, Y(shape), C.mouth, { sw: 5, off: 0, gap: 'none', shrink: 1 });
  if (tongue) g += k.flat(Y(tongue), C.tongue);
  if (toothX.length) g += teeth(c, toothX.map((x) => [x, along(lip, x) + dy]), toothH);
  if (tongueOut) {
    // the tongue starts inside the mouth on the lower jaw and lies over the lower lip: attached, never floating
    g += k.flat(Y(tongueOut.fill), C.tongue, `${c.name}-tongue`);
    g += k.stroke(Y(tongueOut.edge), { sw: 4.5, wob: 0 });
    g += k.stroke(Y(tongueOut.crease), { sw: 3.5, col: C.mouth, wob: 0 });
  }
  g += k.stroke(Y(lip), { sw: 5, wob: 0 });
  if (crease) g += k.stroke(Y(crease), { sw: 4, wob: 0 });
  return g;
}

const SIDE_FACE = {
  eye: [106, -466],
  brows: {
    happy: [[74, -512], [106, -530], [138, -515]],
    concentrating: [[74, -518], [106, -514], [138, -500]],
    surprised: [[72, -520], [104, -538], [136, -524]],
    cheeky: [[74, -504], [106, -518], [138, -512]],
  },
  eyes: {
    happy: { rx: 30, ry: 35, look: [0.7, -0.15], pupil: 0.6 },
    concentrating: { rx: 29, ry: 33, look: [0.65, 0.7], pupil: 0.58, lid: 0.32 },
    surprised: { rx: 32, ry: 38, look: [0.3, -0.1], pupil: 0.42 },
    cheeky: { rx: 28, ry: 32, look: [0.7, 0], pupil: 0.62, lid: 0.38 },
  },
  mouths: {
    happy: {
      shape: [[184, -422], [140, -412], [84, -416], [92, -388], [118, -366], [148, -364], [164, -392]],
      tongue: [[108, -380], [138, -388], [160, -380], [148, -368], [118, -368]],
      lip: [[186, -423], [140, -413], [84, -417]], toothX: [170, 148, 126, 104],
    },
    concentrating: {
      // closed, the tip of the tongue poking out at the front between the lips
      tongueOut: { fill: [[170, -421], [188, -423], [200, -414], [198, -402], [186, -400], [176, -410]], edge: [[176, -410], [186, -400], [198, -402], [201, -414]], crease: [[188, -418], [190, -406]] },
      lip: [[188, -424], [160, -418], [130, -414], [100, -416], [82, -421]], toothX: [150, 124], toothH: 11,
      crease: [[82, -421], [76, -413]],
    },
    surprised: {
      shape: [[186, -424], [140, -414], [84, -418], [88, -392], [108, -362], [140, -350], [166, -360], [178, -390]],
      tongue: [[110, -372], [140, -366], [160, -372], [150, -358], [120, -360]],
      lip: [[188, -425], [140, -415], [84, -419]], toothX: [170, 148, 126, 104], toothH: 15,
    },
    cheeky: {
      shape: [[184, -422], [140, -412], [84, -416], [92, -388], [118, -366], [148, -364], [164, -392]],
      lip: [[186, -423], [140, -413], [84, -417]], toothX: [170, 148, 104],
      tongueOut: { fill: [[116, -384], [150, -392], [178, -386], [200, -362], [196, -338], [174, -336], [154, -360], [118, -372]], edge: [[154, -362], [174, -336], [196, -338], [201, -362], [184, -386]], crease: [[168, -376], [186, -350]] },
    },
  },
  cheeks: [[72, -398, 20, 13]],
  nostrils: [[180, -470]],
};

const THREE_FACE = {
  eyesAt: [[68, -468, 27, 33], [140, -472, 19, 30]],
  brows: {
    happy: [[[44, -514], [70, -528], [96, -518]], [[124, -516], [142, -526], [158, -515]]],
    concentrating: [[[44, -512], [70, -514], [96, -504]], [[122, -504], [140, -514], [158, -513]]],
    surprised: [[[42, -520], [70, -538], [98, -526]], [[122, -524], [142, -538], [160, -524]]],
    cheeky: [[[42, -520], [70, -536], [98, -526]], [[122, -506], [142, -510], [160, -505]]],
  },
  eyes: {
    happy: { look: [0.55, -0.1], pupil: 0.6 },
    concentrating: { look: [0.55, 0.75], pupil: 0.58, lid: 0.32 },
    surprised: { look: [0.25, -0.05], pupil: 0.42, grow: 3 },
    cheeky: { look: [0.7, 0], pupil: 0.62, lid: 0.38 },
  },
  mouths: {
    happy: {
      shape: [[46, -414], [80, -418], [112, -420], [146, -418], [180, -412], [172, -396], [146, -376], [110, -368], [76, -376], [56, -394]],
      tongue: [[84, -382], [112, -392], [146, -388], [134, -374], [100, -372]],
      lip: [[44, -413], [80, -419], [112, -421], [146, -419], [182, -411]], toothX: [62, 86, 110, 134, 158],
    },
    concentrating: {
      tongueOut: { fill: [[134, -416], [156, -416], [164, -402], [158, -390], [144, -390], [136, -402]], edge: [[136, -404], [144, -390], [158, -390], [165, -403]], crease: [[150, -412], [151, -398]] },
      lip: [[48, -408], [80, -414], [112, -412], [146, -416], [178, -406]], toothX: [78, 102], toothH: 11,
      crease: [[48, -408], [42, -400]],
    },
    surprised: {
      shape: [[80, -412], [116, -418], [154, -410], [160, -390], [146, -364], [116, -352], [88, -364], [74, -390]],
      tongue: [[96, -366], [116, -372], [138, -366], [128, -358], [104, -358]],
      lip: [[78, -411], [116, -419], [156, -409]], toothX: [96, 116, 136], toothH: 14,
    },
    cheeky: {
      shape: [[48, -412], [84, -416], [118, -418], [150, -418], [180, -416], [174, -402], [150, -388], [112, -382], [76, -390], [56, -400]],
      lip: [[46, -411], [84, -417], [118, -419], [150, -419], [182, -415]], toothX: [66, 90, 136], toothH: 15,
      tongueOut: { fill: [[118, -392], [150, -402], [172, -396], [180, -372], [172, -352], [154, -352], [146, -372], [122, -384]], edge: [[146, -374], [154, -352], [172, -352], [181, -372], [174, -396]], crease: [[160, -390], [163, -364]] },
    },
  },
  cheeks: [[30, -398, 18, 11]],
  nostrils: [[152, -446], [168, -441]],
};

/** The face for a view ('side' or 'three') and an expression; dy moves it with the body. */
function face(c, view, dy, expression) {
  const { kf: k, col, G, Gp, B, s } = c;
  const F = view === 'side' ? SIDE_FACE : THREE_FACE;
  const Y = (pts) => Gp(shift(pts, dy));
  let g = '';
  for (const [x, y, rx, ry] of F.cheeks) g += k.flat(B(k, x, y + dy, rx, ry, { n: 7, noise: 0.08 }), C.pinkLight);
  for (const [x, y] of F.nostrils) g += k.flat(B(k, x, y + dy, 5, 4.2, { n: 6, noise: 0.1 }), C.ink);
  const e = F.eyes[expression];
  const eyes = view === 'side' ? [[...F.eye, e.rx, e.ry]] : F.eyesAt.map(([x, y, rx, ry]) => [x, y, rx + (e.grow ?? 0), ry + (e.grow ?? 0)]);
  eyes.forEach(([x, y, rx, ry], i) => {
    g += k.eye(`${c.name}-eye-${i}`, ...G(x, y + dy), { rx: rx * s, ry: ry * s, look: [e.look[0] * c.f, e.look[1]], pupil: e.pupil, lid: e.lid ?? 0, lidFill: col.base });
  });
  const brows = view === 'side' ? [F.brows[expression]] : F.brows[expression];
  for (const b of brows) g += k.stroke(Y(b), { sw: 8, wob: 0 });
  g += mouthParts(c, dy, F.mouths[expression]);
  return g;
}

// ---------------------------------------------------------------- poses
// Each returns its parts in drawing order (or layers for `sit` with `layers: true`); origins as in the manifest.

const POSES = {
  // side profile, standing upright: the approved sketch
  stand(c, o) {
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(16, 4), 150 * c.s, 14 * c.s, o.shadow));
    p.push(fin(c, SIDE, 0));
    // pure side view: the near leg and foot cover the far ones almost completely, the far heel peeks out behind
    for (const [s, hx, ax, fy] of [['far', -10, -14, -22], ['near', 10, 8, -18]]) {
      p.push(leg(c, `${c.name}-leg-${s}`, [[hx, -118], [(hx + ax) / 2, -70], [ax, -30]]));
      p.push(foot(c, `${c.name}-foot-${s}`, [ax + 26, fy]));
    }
    p.push(torso(c, SIDE, 0), trousersSide(c), tail(c, SIDE, 0));
    p.push(flipper(c, `${c.name}-flipper`, [[0, -346], [40, -308], [72, -268], [96, -238]]));
    p.push(face(c, 'side', 0, o.expression));
    return p;
  },

  // three-quarter view, turned towards the reader: belly and both eyes towards us, the fin and the tail still on
  // the back (on the viewer's left), the near flipper on the near side, the tip of the far one in front of the chest
  turn(c, o) {
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(20, 2), 150 * c.s, 14 * c.s, o.shadow));
    p.push(fin(c, THREE, 0), tailFin(c, THREE, 0));
    p.push(flipper(c, `${c.name}-flipper-far`, [[124, -344], [156, -306], [176, -272], [188, -246]], [44, 38, 26, 12]));
    // turned as far as the body: the far leg half behind the near one, a little higher, its foot peeking out ahead
    p.push(leg(c, `${c.name}-leg-far`, [[30, -118], [32, -76], [34, -34]]), foot(c, `${c.name}-foot-far`, [58, -26], { rx: 42, ry: 19 }));
    p.push(leg(c, `${c.name}-leg-near`, [[-16, -118], [-18, -74], [-20, -30]]), foot(c, `${c.name}-foot-near`, [8, -18], { rx: 44, ry: 21 }));
    p.push(torso(c, THREE, 0), trousersThree(c, 0), tailHole(c, THREE, 0));
    p.push(flipper(c, `${c.name}-flipper-near`, [[-34, -348], [-4, -306], [20, -266], [36, -236]], [52, 46, 32, 14]));
    p.push(face(c, 'three', 0, o.expression));
    return p;
  },

  // three-quarter view sitting on a stool (seat top through the origin), the lower legs dangling over the front
  // edge; with `sew` at the sewing table: the near flipper pulls the needle and thread up, the far flipper holds
  // the work, both in front of the chest
  sit(c, o) {
    const dy = 98;
    const p = { body: [], hold: [], sew: [] };
    const sew = o.sew;
    p.body.push(fin(c, THREE, dy));
    if (!sew) p.body.push(flipper(c, `${c.name}-flipper-far`, [[124, -246], [154, -210], [170, -178], [178, -154]], [44, 38, 26, 12]));
    // turned as far as the body: the thighs point forward (to the right, a little towards the reader), the far
    // thigh half behind the near one; the shins dangle from the knees, the feet point forward
    p.body.splice(1, 0, tailFin(c, THREE, dy));
    p.body.push(leg(c, `${c.name}-shin-far`, [[200, -36], [203, 10], [206, 54]], [52, 48, 44]), foot(c, `${c.name}-foot-far`, [226, 68], { rx: 40, ry: 19 }));
    // bare (trousers: false): the thighs and the hips are plain body, no seat, waistband or hole; the tail comes out
    // from behind the body at the back
    const bare = o.trousers === false;
    const [thighFill, thighShade] = bare ? [c.col.base, c.col.shade] : [C.lemon, C.lemonShade];
    p.body.push(c.k.part(`${c.name}-thigh-far`, c.Gp(tube([[60, -52], [130, -44], [200, -38]], [64, 62, 60])), thighFill, { sw: 6, off: 3, shade: thighShade, depth: 8 * c.s, shrink: 1 }));
    if (!bare) p.body.push(c.k.stroke(c.Gp([[212, -62], [216, -40], [212, -14]]), { sw: 3.5, wob: 0.4 })); // the far hem
    p.body.push(torso(c, THREE, dy, bare));
    if (!bare) {
      p.body.push(c.k.part(`${c.name}-trousers`, c.Gp([[-130, -130], [10, -116], [154, -132], [158, -96], [150, -60], [110, -30], [60, 4], [0, 6], [-60, 2], [-112, -24], [-132, -76]]), C.lemon, { sw: 7, off: 3, gap: 'over', shade: C.lemonShade, depth: 10 * c.s, shrink: 1 }));
      p.body.push(waistband(c, shift([[-130, -228], [10, -214], [154, -230]], dy), shift([[-131, -205], [10, -190], [154, -207]], dy)));
      p.body.push(c.k.stroke(c.Gp([[98, -96], [92, -70], [70, -48]]), { sw: 4, wob: 0.5 })); // the front seam
      p.body.push(tailHole(c, THREE, dy));
    }
    p.body.push(leg(c, `${c.name}-shin-near`, [[150, -24], [154, 22], [158, 66]], [56, 50, 46]), foot(c, `${c.name}-foot-near`, [180, 82], { rx: 44, ry: 21 }));
    p.body.push(openTube(c, `${c.name}-thigh-near`, [[10, -40], [80, -30], [152, -22]], [74, 72, 68], thighFill, thighShade, { depth: 8 }));
    if (!bare) p.body.push(c.k.stroke(c.Gp([[150, -52], [156, -22], [150, 8]]), { sw: 3.5, wob: 0.4 })); // the near hem
    p.body.push(face(c, 'three', dy, o.expression));
    if (sew) {
      const work = sew.work ?? [168, -174];
      p.hold.push(flipper(c, `${c.name}-flipper-hold`, [[156, -246], [186, -216], [206, -188], [218, -162]], [40, 36, 26, 12]));
      // the needle goes into the work (point down), the thread loops up from its eye and back down into the work
      p.sew.push(needle(c, `${c.name}-needle`, [64, -212], [124, -160], [[64, -212], [58, -246], [100, -264], [150, -230], work], sew.thread ?? C.jam));
      p.sew.push(flipper(c, `${c.name}-flipper-needle`, [[-34, -250], [8, -224], [52, -200], [92, -182]], [52, 46, 32, 14]));
    } else {
      p.hold.push(flipper(c, `${c.name}-flipper-near`, [[-34, -250], [-10, -210], [16, -176], [34, -152]], [52, 46, 32, 14]));
    }
    if (o.layers) return p;
    return [...p.body, ...p.hold, ...p.sew];
  },

  // three-quarter view, jumping up in fright: both feet off the ground, the flippers flung up and forward, the
  // tail stiff and up
  startled(c, o) {
    const dy = -26;
    const p = [];
    if (o.shadow) p.push(c.k.contact(...c.G(22, 2), 125 * c.s, 11 * c.s, o.shadow));
    p.push(fin(c, THREE, dy), tailFin(c, THREE, dy, 16));
    p.push(flipper(c, `${c.name}-flipper-far`, [[124, -370], [174, -384], [212, -408], [236, -440]], [44, 38, 26, 12]));
    p.push(leg(c, `${c.name}-leg-far`, [[30, -118 + dy], [33, -76 + dy], [36, -36 + dy]]), foot(c, `${c.name}-foot-far`, [52, -24 + dy], { rx: 40, ry: 19, tilt: 0.5 }));
    p.push(leg(c, `${c.name}-leg-near`, [[-16, -118 + dy], [-17, -74 + dy], [-16, -32 + dy]]), foot(c, `${c.name}-foot-near`, [2, -16 + dy], { rx: 42, ry: 20, tilt: 0.5 }));
    p.push(torso(c, THREE, dy), trousersThree(c, dy), tailHole(c, THREE, dy));
    p.push(flipper(c, `${c.name}-flipper-near`, [[-34, -372], [6, -360], [44, -366], [74, -384]], [52, 46, 32, 14]));
    p.push(face(c, 'three', dy, o.expression));
    return p;
  },
};

/**
 * One shark in one pose, as a group around the pose's origin (see the manifest).
 *   shark: 'peri' | 'lilac'; expression: one of SHARK_EXPRESSIONS (default: the pose's own);
 *   facing: 'right' (default) | 'left', mirrored before shading;
 *   shadow: contact-shadow colour (the page's contact colour), or none;
 *   k: the page's Scribble: the defs go into k.defs (otherwise the group carries its own <defs>);
 *   turn and startled only: pants: 'A' (tomato, cream dots) or 'B' (sunny yellow, cobalt stripes): the pairs sewn on
 *   page 3, instead of the lemon trousers;
 *   sit only: trousers: false for a bare shark (default true: lemon trousers on);
 *   sit only: sew { work, thread, armClass } for the sewing table, and layers: true to get { defs, body, hold, sew }
 *   strings to put the table and the work between them.
 */
export function sharkPose(pose, opts = {}) {
  const { shark = 'peri', facing = 'right', k: shared = null } = opts;
  if (!POSES[pose]) throw new Error(`unknown shark pose ${pose}`);
  const expression = opts.expression ?? OWN_EXPRESSION[pose];
  const own = expression === OWN_EXPRESSION[pose];
  const id = opts.id ?? `shark-${shark}-${pose}${own ? '' : `-${expression}`}${facing === 'left' ? '-left' : ''}`;
  const key = opts.key ?? `${shark[0]}${POSE_CODE[pose]}${own ? '' : EXPR_CODE[expression]}${facing === 'left' ? 'l' : ''}`;
  const c = context(`shk${key.slice(1)}`, shark, POSE_SEED[pose], { facing });
  c.name = key;
  c.shark = shark;
  if (opts.pants) {
    if (!PANTS[opts.pants]) throw new Error(`unknown trousers ${opts.pants}`);
    if (pose !== 'turn' && pose !== 'startled') throw new Error(`the page 3 trousers have no pattern for pose ${pose}`);
    c.cloth = PANTS[opts.pants];
  }
  const out = POSES[pose](c, { ...opts, expression });
  const defs = c.defs().map(compact);
  if (shared) for (const d of defs) if (!shared.defs.includes(d)) shared.defs.push(d);
  const own_defs = !shared && defs.length ? `<defs>${defs.join('')}</defs>` : '';
  const ink = (g) => `<g ${LINE}>${unwrap(compact(g))}</g>`;
  if (opts.layers && !Array.isArray(out)) {
    const sew = opts.sew;
    return {
      defs: own_defs,
      body: `<g id="${id}-body">${ink(out.body.join(''))}</g>`,
      hold: `<g id="${id}-holding">${ink(out.hold.join(''))}</g>`,
      sew: sew ? `<g id="${id}-sewing"><g class="${sew.armClass ?? 'sew'}">${ink(out.sew.join(''))}</g></g>` : '',
    };
  }
  return `<g id="${id}">${own_defs}${ink(out.join(''))}</g>`;
}

/**
 * A head close-up: the bust above the shoulders, origin at the bottom of the bust; s scales it. No dorsal fin here:
 * cut off at the shoulders, it would look like a fin on the head.
 */
export function sharkHead(expression, opts = {}) {
  const { shark = 'peri', facing = 'right', k: shared = null, view = 'three' } = opts;
  const id = opts.id ?? `shark-${shark}-head-${expression}${view === 'side' ? '-side' : ''}`;
  const key = opts.key ?? `${shark[0]}h${EXPR_CODE[expression]}${view === 'side' ? 's' : ''}`;
  const c = context(`shk${key.slice(1)}`, shark, POSE_SEED.head, { facing, s: opts.s ?? 1 });
  c.name = key;
  const V = view === 'side' ? SIDE : THREE;
  const dy = 306;
  let g = c.k.part(`${key}-bust`, c.Gp(shift(V.bust, dy)), c.col.base, { sw: 7, off: 6, gap: 'over', shade: c.col.shade, light: c.col.light });
  g += c.k.part(`${key}-bust-belly`, c.Gp(shift(V.bustBelly, dy)), C.sharkBelly, { line: false, off: 0, shade: C.sharkBellyShade, depth: 8 * c.s, shrink: 1 });
  g += gills(c, V, dy);
  g += face(c, view, dy, expression);
  const defs = c.defs().map(compact);
  if (shared) for (const d of defs) if (!shared.defs.includes(d)) shared.defs.push(d);
  return `<g id="${id}">${!shared && defs.length ? `<defs>${defs.join('')}</defs>` : ''}<g ${LINE}>${unwrap(compact(g))}</g></g>`;
}

// ---------------------------------------------------------------- the sheet

function buildSheet() {
  const W = 2040;
  const H = 2100;
  const k = new Scribble('sheet', { seed: 9 });
  const bg = [`<rect width="${W}" height="${H}" fill="${C.cream}"/>`];
  const subj = [];
  const shadow = C.p3Contact;
  const colsX = [300, 770, 1230, 1760];
  const stool = (x, seatY) => {
    let g = k.contact(x + 10, seatY + 150, 110, 10, shadow);
    for (const [lx, w] of [[x - 92, 20], [x + 90, 20]]) {
      g += k.part(`stool-${x}-${seatY}-leg-${lx}`, tube([[lx, seatY + 14], [lx + (lx < x ? -8 : 8), seatY + 146]], [w, w * 0.85]), C.lemon, { sw: 6, off: 3, shade: C.lemonShade, depth: 6 });
    }
    g += k.part(`stool-${x}-${seatY}-rung`, tube([[x - 100, seatY + 110], [x + 100, seatY + 110]], [12, 12]), C.lemonShade, { sw: 5, off: 2 });
    g += k.part(`stool-${x}-${seatY}-seat`, roundedPoly([[x - 122, seatY], [x + 122, seatY], [x + 118, seatY + 24], [x - 118, seatY + 24]], 9), C.lilac, { sw: 7, off: 4, gap: 'over', shade: C.lilacShade, depth: 6, shrink: 1 });
    return `<g id="stool-${x}-${seatY}">${g}</g>`;
  };
  ['peri', 'lilac'].forEach((shark, row) => {
    const top = row * 1050;
    const ground = top + 700;
    const seat = ground - 150;
    // a band behind each shark's rows, in the light tints of its two pages
    bg.push(k.flat(roundedPoly([[24, top + 24], [W - 24, top + 24], [W - 24, top + 1026], [24, top + 1026]], 30), row ? C.p6Light : C.p3Light, `band-${shark}`));
    bg.push(`<g ${LINE}>${compact(stool(colsX[2] - 10, seat))}</g>`);
    const at = (x, y, g, label) => `<!-- ${label} --><g transform="translate(${x} ${y})">${g}</g>`;
    subj.push(at(colsX[0], ground, sharkPose('stand', { shark, shadow, k, id: `pose-${shark}-stand` }), `${shark}: stand (side profile)`));
    subj.push(at(colsX[1], ground, sharkPose('turn', { shark, shadow, k, id: `pose-${shark}-turn` }), `${shark}: turn (three-quarter view)`));
    subj.push(at(colsX[2], seat, sharkPose('sit', { shark, k, sew: {}, id: `pose-${shark}-sit` }), `${shark}: sit, sewing (on a stool)`));
    subj.push(at(colsX[3], ground, sharkPose('startled', { shark, shadow, k, id: `pose-${shark}-startled` }), `${shark}: startled`));
    // the expressions: the periwinkle shark shows them in three-quarter view, the lilac shark in side view
    const view = row ? 'side' : 'three';
    SHARK_EXPRESSIONS.forEach((ex, i) => {
      subj.push(at(colsX[i], top + 1016, sharkHead(ex, { shark, k, view, s: 1.1, id: `expression-${shark}-${ex}` }), `${shark}: ${ex} (${view === 'side' ? 'side view' : 'three-quarter view'})`));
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
