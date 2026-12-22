// Builds page-04.svg: "Ik zag twee dassen beren wassen". The two bears of page 1 (brown bear on the left, honey bear
// on the right, the same size, still sticky with jam and chocolate spread) sit side by side in one wide aqua tub,
// facing the reader, with soap foam on their heads and shoulders. Two badgers (one-page characters, drawn here) stand
// on the floor in front of the tub at its two ends and are clearly SMALLER than the bears (head 0.6 of a bear's head,
// body 0.55): the left one scrubs the brown bear's belly with a sponge, the right one the honey bear's belly with a
// handled brush. Soap bubbles float up.
//
// POSE SPEC (decided before drawing; see references/anatomy-and-facing.md)
//   Bears (bears.mjs, `sit-floor`, front view, sticky, scale 0.75): sitting in the tub with the legs forward (hidden
//     by the tub front), both paws up. Brown bear: giggling face (`sticky`), face turned a little to the left, towards
//     its badger. Honey bear: `surprised` face, turned a little to the right, towards its badger.
//   Badger A (left): facing RIGHT, three-quarter view, towards the brown bear. Head turned the same way as the torso
//     (a little more: looking at the sponge), torso and hips three-quarter, feet point right. Near side = its right
//     side = the viewer's left. Near arm (viewer's left of the torso): hangs, hand `relax` (paw with three finger
//     lines). Far arm (comes out from behind the torso on the viewer's right): reaches forward and up, hand `grip` on a
//     sponge: forearm in line with the sponge, the paw lies on the sponge's back end, thumb on top pointing to the
//     sponge, finger lines on the lower edge (fingers wrap under). Far leg and foot: behind the near ones, a little
//     higher and ahead (toe peeking out right). Tail: short tuft behind him on the left.
//   Badger B (right): the same construction, facing LEFT (mirrored as a whole before shading), towards the honey bear.
//     Near side = its LEFT side = the viewer's right (a left-facing 3/4 view). Both hands on the brush handle: the near arm crosses the front
//     of the chest to the butt end (hand `grip`), the far arm comes out from behind the torso to the middle of the
//     handle (hand `grip`, thumbs towards the brush head). Feet point left, tail on the right.
//   HANDS (decided per arm, before drawing). hand(shape, view, side) are three independent parameters: the outline is
//   drawn once (right hand, back view, thumb on the negative side of the wrist frame, thumb and palm ONE outline), and
//   side and view only flip it in the wrist frame: mirrored = (side is left) XOR (view is palm).
//   Rule for the back view, as seen on the page: the RIGHT hand has its thumb on the left of the direction of travel
//   (along the fingers), the LEFT hand on the right of it; the palm view is the other way round.
//     Badger A, RIGHT arm = near arm (viewer's left, near shoulder): hangs, forearm down and a little forward, back of
//       the hand towards us ('relax', back view: finger lines and claws at the fingertips, no pad or palm lines), thumb
//       a short stub pointing FORWARD (page right), elbow behind.
//     Badger A, LEFT arm = far arm (from behind the torso, far shoulder). Skeleton, vectors (x right, y UP, z to the
//       viewer), page pixels; leftArmSkeleton() computes these and stops the drawing if the thumb side disagrees:
//         shoulder S = (99.1, -599.3, -8)  wrist W = (148, -583, 0)  upper arm 42, forearm 40
//         elbow direction (bend plane normal to the page): out to his left and back, AWAY from the viewer, a little down:
//           e = (-0.15, -0.30, -0.94)  ->  elbow E = (132.1, -596.9, -34.0); on the page the elbow only sags 9 px
//         forearm axis a = unit(W - E) = (0.40, 0.35, 0.85)  (it comes towards the viewer; page direction (0.75, -0.66))
//         inside of the bend (palm when fully supinated) = (-0.88, -0.13, 0.46), medial (towards the right shoulder)
//           = (-0.90, 0, 0.44). Pronation takes the palm from 'inside' through 'medial' to 'outside' = away from the
//           viewer, which is where the sponge and the belly are (palm pressing the sponge onto the belly), so the
//           forearm is pronated: 160 of 180 degrees (a palm facing away from the viewer can NOT be reached from an
//           elbow that points down in the picture: that was the first attempt's mistake)
//         palm normal n = (0.73, 0.44, -0.52)  -> n.z < 0: we see the BACK of the hand
//         left hand: thumb = n x a = (0.55, -0.83, 0.08)  -> on the page (0.55, 0.83): down and to the right,
//           the right of travel along the page direction of the fingers (up and right): consistent with the back-view rule
//     Badger B (faces left): NOTE a left-facing 3/4 view shows the badger's LEFT side to us, so its near arm (viewer's
//       right) is its LEFT arm and its far arm (viewer's left, out from behind the torso) is its RIGHT arm. Both hands
//       lie on the handle with the back towards us, fingers wrapping under it. Paws are the first approved version
//       (flat paw along the forearm, thumb on the side of the tool): left hand (near, page right) thumb on the upper
//       side of the handle; right hand (far, page left) Y-flipped in its wrist frame (outline and thumb swap side:
//       thumb now a little lower, finger lines on the upper side).
//
// Run: node src/app/books/it-was-a-wonder/art/generators/page-04.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly, LINE, compact, r1 } from './scribble.mjs';
import { bearPose } from './bears.mjs';

const OUT = process.argv[2] ?? new URL('../page-04.svg', import.meta.url);
const k = new Scribble('p4', { seed: 41 });
const FLOOR_Y = 662;
const BEAR_S = 0.75;
const BEAR_G = 668; // the bears' ground (tub bottom) in the page
const BEAR_X = [166, 434];
const RIM_TOP = 612;
const TUB_BASE = 716;
const BADGER_Y = 748; // the badgers' ground
const S = 0.52; // badger scale: head 0.6 of the bears' head
const deg = (a) => (a * Math.PI) / 180;

// A form with a drifting line, for small things: the line wobbles less than Scribble.part's fixed wobble.
function part(kk, id, pts, fill, { sw = 5.5, off = 4, wob = 2, gap = 'over', ...rest } = {}) {
  const g = kk.part(id, pts, fill, { ...rest, sw, off, gap, line: false });
  const a = kk.rnd() * Math.PI * 2;
  const m = off * (0.7 + kk.rnd() * 0.6) * 0.6;
  return g.replace(/<\/g>$/, `${kk.outline(pts, { sw, gap, ox: Math.cos(a) * m, oy: Math.sin(a) * m, wob })}</g>`);
}
const ink = (g) => `<g ${LINE}>${compact(g)}</g>`;
const bboxOf = (svg) => {
  const xs = [];
  const ys = [];
  for (const [, d] of svg.matchAll(/ d="([^"]+)"/g)) {
    const n = d.match(/-?\d*\.?\d+/g).map(Number);
    for (let i = 0; i + 1 < n.length; i += 2) {
      xs.push(n[i]);
      ys.push(n[i + 1]);
    }
  }
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
};
const originOf = (box, [px, py]) => `${r1(((px - box.x0) / (box.x1 - box.x0)) * 100)}% ${r1(((py - box.y0) / (box.y1 - box.y0)) * 100)}%`;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p4}"/>`);
bg.push(k.flat([[-30, -30], [330, -30], [350, 40], [300, 96], [236, 88], [200, 138], [120, 140], [70, 188], [-30, 196]], C.p4Light, 'bg-blob-1'));
bg.push(k.flat([[440, -30], [640, -30], [640, 330], [590, 346], [560, 290], [500, 270], [496, 200], [452, 150], [470, 70]], C.p4Light, 'bg-blob-2'));
const confetti = [
  [286, 60, 10, C.p4Confetti], [60, 270, 12, C.p4Confetti2], [540, 420, 9, C.p4Confetti], [330, 330, 8, C.p4Confetti2],
  [20, 450, 8, C.p4Confetti], [250, 200, 7, C.p4Confetti2], [400, 60, 9, C.p4Confetti2], [572, 200, 7, C.p4Confetti],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[110, 120, -0.5, 24], [380, 260, 0.6, 22], [580, 470, -0.3, 18], [18, 360, 0.9, 20]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p4Light }));
}
// the floor: one band with a loose line along its top (seen left and right of the tub) and a few marks
const floorPts = [[-30, FLOOR_Y + 5], [150, FLOOR_Y - 4], [330, FLOOR_Y + 4], [480, FLOOR_Y - 3], [640, FLOOR_Y + 5], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p4Floor}" d="${smooth(floorPts, true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 2], [6, FLOOR_Y - 2], [20, FLOOR_Y + 1]], { sw: 6 }));
bg.push(k.stroke([[580, FLOOR_Y + 1], [600, FLOOR_Y - 3], [620, FLOOR_Y + 2]], { sw: 6 }));
for (const [x, y, l] of [[200, 770, 40], [350, 784, 46], [520, 776, 34], [24, 790, 30]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p4Contact, wob: 1 }));

// ---------------------------------------------------------------- the tub (midground: drawn further down, under the bears)
const mid = [];

// ---------------------------------------------------------------- foam
// suds: overlapping round bubbles of foam, the lower ones in front; rows of smaller ones heap up on top
function suds(id, cx, baseY, w, { rows = 2, rMin = 11, rMax = 19, extras = 0 } = {}) {
  let out = '';
  for (let i = 0; i < extras; i++) {
    const r = rMin * 0.8 + k.rnd() * (rMax - rMin) * 0.5;
    out += part(k, `${id}-x${i}`, blob(k.rnd, cx - w / 2 + 20 + k.rnd() * (w - 40), baseY - rMax * 1.05 - k.rnd() * 6, r, r * 0.9, { n: 8, noise: 0.07 }), C.foam, { sw: 4, off: 1.5, wob: 1, shade: C.foamShade, depth: Math.max(3, r * 0.25), shrink: 1 });
  }
  for (let row = rows - 1; row >= 0; row--) {
    const n = Math.max(2, Math.round(w / ((rMin + rMax) * 0.8)) - row);
    for (let i = 0; i < n; i++) {
      const r = rMin + k.rnd() * k.rnd() * 1.6 * (rMax - rMin) - row * 2;
      const x = cx - w / 2 + (i + 0.5 + row * 0.35) * (w / n) + k.jit(5);
      const y = baseY - r * 0.4 - row * rMax * 0.85 + k.jit(4);
      out += part(k, `${id}-${row}-${i}`, blob(k.rnd, x, y, r, r * 0.9, { n: 8, noise: 0.07 }), C.foam, { sw: 4, off: 1.5, wob: 1, shade: C.foamShade, depth: Math.max(3, r * 0.25), shrink: 1 });
    }
  }
  return out;
}
const bubbleDots = (cx, cy, list) => list.map(([dx, dy, r], i) => part(k, `sd-${Math.round(cx)}-${Math.round(cy)}-${i}`, blob(k.rnd, cx + dx, cy + dy, r, r * 0.92, { n: 8, noise: 0.06 }), C.foam, { sw: 3.5, off: 1, wob: 0.8, shade: C.foamShade, depth: 2.5, shrink: 1 })).join('');

// ---------------------------------------------------------------- the badgers
// Design units (like the bears': head about 200 wide, standing height about 480), origin on the ground between the
// feet, y up is negative, facing right; S maps them to the page. Lines keep their canvas width.
const BODY = [[-16, -322], [34, -320], [70, -294], [88, -238], [86, -170], [62, -124], [8, -104], [-48, -112], [-82, -142], [-92, -202], [-82, -264], [-56, -302]];
const HEAD = [[-6, -468], [40, -462], [76, -440], [90, -408], [108, -392], [114, -372], [102, -352], [78, -340], [38, -328], [-14, -328], [-56, -340], [-82, -368], [-84, -408], [-58, -444]];
const SHOULDER_NEAR = [-62, -282];
const SHOULDER_FAR = [56, -286];

/** Two-bone arm: the elbow for a shoulder, a wrist target and two segment lengths; `pick` scores the two candidates. */
function elbowFor(a, b, l1, l2, pick) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dist = Math.hypot(dx, dy);
  const d = Math.min(dist, l1 + l2 - 1);
  const ux = dx / dist;
  const uy = dy / dist;
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const cands = [[a[0] + ux * x - uy * h, a[1] + uy * x + ux * h], [a[0] + ux * x + uy * h, a[1] + uy * x - ux * h]];
  return pick(cands[0]) >= pick(cands[1]) ? cands[0] : cands[1];
}

function badger(o) {
  const { name, bx, by, f, seed, expression } = o;
  const kb = new Scribble(name, { seed });
  const kf = new Scribble(`${name}f`, { seed: seed + 500 });
  const kj = new Scribble(`${name}j`, { seed: seed + 900 });
  const G = (lx, ly) => [bx + f * lx * S, by + ly * S];
  const Gp = (pts) => pts.map(([a, b]) => G(a, b));
  const B = (kk, cx, cy, rx, ry, opt) => Gp(blob(kk.rnd, cx, cy, rx, ry, opt));
  const defs = () => [...kb.defs, ...kf.defs, ...kj.defs];
  const parts = {};

  // contact shadow
  parts.shadow = kb.contact(...G(14, 0), 78 * S * 1.45, 11, C.p4Contact, `${name}-contact`);

  // tail: a short tuft behind the hips
  parts.tail = part(kb, `${name}-tail`, Gp([[-84, -186], [-104, -196], [-118, -180], [-110, -156], [-90, -148]]), C.badger, { sw: 5, off: 3, shade: C.badgerShade, depth: 4 });

  // legs: the far leg behind and a little ahead, the near leg in front; feet point the way the hips face
  const leg = (id, pts) => part(kb, id, tube(Gp(pts), [74 * S, 68 * S, 62 * S]), C.badger, { sw: 5, off: 3, shade: C.badgerShade, depth: 5 });
  const foot = (id, dx, dy) => {
    const sole = [[-58, -40], [-26, -52], [12, -50], [44, -38], [62, -20], [50, -3], [10, 2], [-34, 0], [-62, -12]].map(([a, b]) => [a + dx, b + dy]);
    let g = part(kb, id, Gp(sole), C.badger, { sw: 5, off: 3, shade: C.badgerShade, depth: 4 });
    for (const [a, b, c, d] of [[54, -33, 66, -30], [57, -22, 68, -19], [52, -11, 62, -8]]) g += kb.stroke(Gp([[a + dx, b + dy], [c + dx, d + dy]]), { sw: 3, wob: 0.2 });
    return g;
  };
  parts.legFar = leg(`${name}-leg-far`, [[44, -130], [48, -84], [54, -38]]) + foot(`${name}-foot-far`, 90, -8);
  parts.legNear = leg(`${name}-leg-near`, [[-40, -134], [-44, -86], [-38, -40]]) + foot(`${name}-foot-near`, -2, 0);

  // torso with the lighter belly panel on the front (the side it faces)
  let body = part(kb, `${name}-body`, Gp(BODY), C.badger, { sw: 5.5, off: 6, shade: C.badgerShade, light: C.badgerLight, depth: 8 });
  body += part(kb, `${name}-belly`, B(kb, 30, -196, 46, 74, { n: 9, noise: 0.05 }), C.badgerBelly, { sw: 3.5, off: 2, shade: C.badgerBellyShade, depth: 5, shrink: 1 });
  body += kb.stroke(Gp([[-86, -190], [-98, -180], [-92, -166]]), { sw: 3.2, wob: 0.3 });
  body += kb.stroke(Gp([[-80, -236], [-91, -226], [-85, -214]]), { sw: 3.2, wob: 0.3 });
  parts.body = body;

  // head: ears behind, cream head with the two dark stripes (clipped to the head), eyes on the stripes
  let head = '';
  head += part(kb, `${name}-ear-near`, B(kb, -52, -450, 32, 30, { n: 7, noise: 0.06 }), C.badgerStripe, { sw: 5, off: 3, shade: C.badgerStripeShade, depth: 4 });
  head += kb.flat(B(kb, -50, -446, 14, 13, { n: 6, noise: 0.08 }), C.badgerFace);
  head += part(kb, `${name}-ear-far`, B(kb, 86, -444, 24, 24, { n: 7, noise: 0.06 }), C.badgerStripe, { sw: 5, off: 3, shade: C.badgerStripeShade, depth: 3 });
  head += kb.flat(B(kb, 86, -441, 10, 10, { n: 6, noise: 0.08 }), C.badgerFace);
  const headSvg = part(kb, `${name}-head`, Gp(HEAD), C.badgerFace, { sw: 5.5, off: 5, shade: C.badgerFaceShade, depth: 8 });
  const clip = `${kb.prefix}-s${kb.n}-c`;
  const stripes =
    kb.flat(tube(Gp([[-6, -490], [10, -430], [22, -366], [30, -312]]), [64 * S, 58 * S, 48 * S, 40 * S]), C.badgerStripe) +
    kb.flat(tube(Gp([[46, -484], [64, -432], [76, -380], [82, -336]]), [44 * S, 38 * S, 32 * S, 26 * S]), C.badgerStripe);
  head += headSvg.replace('</g>', `</g><g clip-path="url(#${clip})">${stripes}</g>`);

  // face (on register: no drift)
  let face = '';
  face += kf.flat(B(kf, -8, -362, 18, 11, { n: 6, noise: 0.08 }), C.bearBCheek);
  const eyeNear = G(16, -404);
  const eyeFar = G(66, -406);
  const look = [0.7 * f, 0.35];
  if (expression === 'concentrating') {
    face += kf.eye(`${name}-eye-near`, ...eyeNear, { rx: 12.5, ry: 15, look: [look[0], 0.6], pupil: 0.62, rim: 3 });
    face += kf.eye(`${name}-eye-far`, ...eyeFar, { rx: 9.5, ry: 14, look: [look[0], 0.6], pupil: 0.62, rim: 3 });
    face += kf.stroke(Gp([[-6, -436], [14, -440], [36, -434]]), { sw: 3.6, col: C.cream, wob: 0.3 });
    face += kf.stroke(Gp([[52, -434], [66, -440], [80, -436]]), { sw: 3.6, col: C.cream, wob: 0.3 });
    // closed mouth, tongue poking out of the front corner
    face += kf.stroke(Gp([[62, -346], [76, -340], [90, -344], [104, -352]]), { sw: 3.5, wob: 0.2 });
    face += part(kf, `${name}-tongue`, Gp([[88, -344], [102, -346], [108, -332], [100, -322], [90, -328]]), C.tongue, { sw: 3, off: 0, wob: 0.2, gap: 'none' });
    face += kf.stroke(Gp([[98, -342], [100, -330]]), { sw: 2.2, col: C.mouth, wob: 0.2 });
  } else {
    face += kf.eye(`${name}-eye-near`, ...eyeNear, { rx: 13, ry: 16, look, pupil: 0.62, rim: 3 });
    face += kf.eye(`${name}-eye-far`, ...eyeFar, { rx: 9.8, ry: 15, look, pupil: 0.62, rim: 3 });
    face += kf.stroke(Gp([[-6, -438], [16, -448], [40, -446]]), { sw: 3.6, col: C.cream, wob: 0.3 });
    face += kf.stroke(Gp([[50, -446], [66, -450], [82, -440]]), { sw: 3.6, col: C.cream, wob: 0.3 });
    // an open smile with a tongue
    face += part(kf, `${name}-mouth`, Gp([[66, -352], [84, -348], [104, -354], [100, -336], [86, -324], [70, -334]]), C.mouth, { sw: 3.5, off: 0, wob: 0.3, gap: 'none' });
    face += kf.flat(Gp([[76, -334], [86, -342], [96, -336], [90, -328], [80, -328]]), C.tongue);
  }
  // nose: a rounded blob at the tip of the snout, with a glint
  const [nx, ny] = G(110, -378);
  face += kf.flat(blob(kf.rnd, nx, ny, 9, 6.6, { n: 7, noise: 0.05 }), C.ink, `${name}-nose`);
  face += kf.flat(blob(kf.rnd, nx - 3, ny - 2, 2.4, 1.8, { n: 6, noise: 0.05 }), C.cream);
  parts.head = head + face;

  // ---- arms: tubes with the ink line left open at the shoulder (they grow out of the body)
  const L1 = 42;
  const L2 = 40;
  // pick: which elbow candidate wins. Hanging arm: the elbow behind (the forearm folds forwards); reaching arm: lowest.
  const behind = ([x]) => -f * x;
  const lowest = ([, y]) => y;
  const arm = (id, shoulder, wrist, { pick = lowest, endOver = 8, elbow = null } = {}) => {
    const s = G(...shoulder);
    const e = elbow ?? elbowFor(s, wrist, L1, L2, pick);
    const dx = wrist[0] - e[0];
    const dy = wrist[1] - e[1];
    const l = Math.hypot(dx, dy);
    const end = [wrist[0] + (dx / l) * endOver, wrist[1] + (dy / l) * endOver];
    const t = tube([s, e, end], [28, 25, 22]);
    const g = part(kb, id, t, C.badger, { sw: 5, off: 3, shade: C.badgerShade, depth: 4, line: false });
    const line = kj.stroke(t.slice(0, 7).map(([x, y]) => [x + 1, y + 1]), { sw: 5, wob: 1.2 });
    return { svg: g.replace(/<\/g>$/, `${line}</g>`), elbow: e, dir: [dx / l, dy / l] };
  };

  // THE hand. Three INDEPENDENT parameters: shape ('relax' open paw | 'grip' closed round an object), view ('back' |
  // 'palm') and side ('right' | 'left'). The outlines are drawn once, for the RIGHT hand seen from the BACK, in the wrist
  // frame: origin at the wrist, x along the forearm to the fingertips, the thumb on the NEGATIVE y side. One outline
  // holds palm and thumb together: the thumb base widens out of the wrist side of the palm, and only the tip and the web
  // towards the index finger are notched. The side and the view only flip the GEOMETRY in the wrist frame:
  //   mirrored = (side is left) XOR (view is palm)      (a right palm seen from the front looks like a left back)
  // The shape decides what is drawn on it (finger lines, thumb crease on the back; pad and toe beans on the palm), so a
  // holding left hand and an empty right hand, or a palm on one side and a back on the other, are just different arguments.
  const HANDS = {
    relax: {
      outline: [[-5, -8], [3, -12], [10, -16], [17, -18], [23, -16], [24, -12], [20, -10], [26, -10], [32, -8], [35, -3], [32, 1], [36, 5], [34, 9], [28, 11], [21, 12], [12, 12], [2, 11], [-5, 7], [-6, 0]],
      lines: [[[24, -2], [32, -2]], [[24, 4.5], [32, 5]]],
      nails: [[31, -5], [32, 3], [30, 8]],
      pad: [14, 1, 9, 8],
      beans: [[27, -5], [29, 2], [26, 8]],
    },
    grip: {
      outline: [[-5, -8], [3, -12], [11, -15], [19, -16], [26, -14], [30, -9], [32, -3], [33, 3], [31, 9], [25, 12], [14, 13], [3, 11], [-5, 7], [-6, 0]],
      lines: [[[23, -6], [31, -6]], [[23, 0], [32, 0]], [[23, 6], [31, 6]]],
      nails: [],
      pad: [14, 2, 9, 8],
      beans: [[27, -5], [29, 2], [26, 8]],
    },
  };
  const hand = (id, W, dirIn, { side, view = 'back', shape = 'relax', sc = 0.98 }) => {
    const l = Math.hypot(...dirIn);
    const dir = [dirIn[0] / l, dirIn[1] / l];
    const mirrored = (side === 'left') !== (view === 'palm');
    const m = mirrored ? -1 : 1;
    const n = [-dir[1], dir[0]]; // local +y on the page: dir rotated a quarter turn clockwise (y down)
    const Q = ([x, y]) => [W[0] + (dir[0] * x + n[0] * y * m) * sc, W[1] + (dir[1] * x + n[1] * y * m) * sc];
    const H = HANDS[shape];
    let g = part(kb, `${id}-hand`, H.outline.map(Q), C.badger, { sw: 4.5, off: 2, wob: 1, shade: C.badgerShade, depth: 3 });
    if (view === 'back') {
      for (const [a, b] of H.lines) g += kb.stroke([Q(a), Q(b)], { sw: 3, wob: 0.2 });
      for (const [nx0, ny0] of H.nails) g += kb.flat(blob(kb.rnd, 0, 0, 3.4, 2.5, { n: 6, noise: 0.05 }).map(([x, y]) => Q([x + nx0, y + ny0])), C.cream);
    } else {
      const [px, py, rx, ry] = H.pad;
      g += part(kb, `${id}-pad`, blob(kb.rnd, 0, 0, rx, ry, { n: 7, noise: 0.06 }).map(([x, y]) => Q([x + px, y + py])), C.muzzle, { sw: 3, off: 0, wob: 0.3, gap: 'none', shrink: 1 });
      for (const [bx0, by0] of H.beans) g += kb.flat(blob(kb.rnd, 0, 0, 3, 2.6, { n: 6, noise: 0.05 }).map(([x, y]) => Q([x + bx0, y + by0])), C.muzzle);
    }
    return g;
  };
  // the side of the hand axis the thumb ends up on, on the page: +1 = local +y (a quarter turn clockwise from dir)
  const thumbSide = (side, view) => ((side === 'left') !== (view === 'palm') ? 1 : -1);

  // Badger B's paws are the construction the human approved on the first version of this page: kept exactly as they
  // were (a flat paw laid on the tool along the forearm direction, thumb on the upper side).
  const PS = 0.56;
  const legacyGripPaw = (id, hand, d, flipY = false) => {
    let n = [-d[1], d[0]];
    if (n[1] < 0) n = [-n[0], -n[1]];
    const fy = flipY ? -1 : 1; // a Y-flip in the wrist frame: outline, thumb and finger lines all swap side of the handle
    const Q = (u, v, f2 = fy) => [hand[0] + (d[0] * u + n[0] * v * f2) * PS, hand[1] + (d[1] * u + n[1] * v * f2) * PS];
    const outline = [[-24, -10], [-8, -18], [10, -18], [26, -8], [26, 8], [12, 14], [-12, 14], [-26, 6]].map(([u, v]) => Q(u, v));
    const thumb = [[-18, -10], [-27, -14], [-35, -12], [-39, -6], [-35, 0], [-24, 3], [-16, 1]].map(([u, v]) => Q(u, v));
    let g = part(kb, `${id}-thumb`, thumb, C.badger, { sw: 4, off: 1.5, wob: 0.8, shade: C.badgerShade, depth: 2, shrink: 1 });
    g += part(kb, `${id}-shape`, outline, C.badger, { sw: 4.5, off: 2, wob: 1, shade: C.badgerShade, depth: 3 });
    for (const t of [-1, 0, 1]) g += kb.stroke([Q(t * 11, 3), Q(t * 12, 13)], { sw: 3, wob: 0.2 });
    return g;
  };

  return { name, G, Gp, B, kb, kf, kj, parts, defs, arm, hand, thumbSide, legacyGripPaw, behind, lowest, f, bx, by };
}

// ---------------------------------------------------------------- tools
/** The sponge: a lemon slab with pores and a thick lower edge, long axis along u, centre c. */
function sponge(kk, id, c, u) {
  const v = [-u[1], u[0]];
  const Pt = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b];
  const face = roundedPoly([Pt(-30, -19), Pt(30, -19), Pt(30, 19), Pt(-30, 19)], 11);
  const sideDown = (pts) => pts.map(([x, y]) => [x + 4, y + 6]);
  let g = part(kk, `${id}-side`, sideDown(face), C.lemonShade, { sw: 5, off: 1.5, wob: 1, shrink: 1 });
  g += part(kk, `${id}-face`, face, C.lemon, { sw: 5, off: 2, wob: 1.2, shade: C.lemonShade, light: C.lemonLight, depth: 5, shrink: 1 });
  for (const [a, b, r] of [[-12, -8, 3.2], [8, -10, 2.6], [16, 4, 3.4], [-6, 8, 2.8], [-20, 6, 2.2], [2, 0, 2.4]]) g += kk.flat(blob(kk.rnd, ...Pt(a, b), r, r * 0.8, { n: 6, noise: 0.1 }), C.lemonShade);
  return g;
}

/** The brush: a handle along u from the butt to the neck N, a tangerine plate across it and lemon bristles beyond. */
function brush(kk, id, butt, neck, u) {
  const v = [-u[1], u[0]];
  const P = (o, a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
  const len = Math.hypot(neck[0] - butt[0], neck[1] - butt[1]);
  let g = part(kk, `${id}-handle`, tube([butt, [(butt[0] + neck[0]) / 2, (butt[1] + neck[1]) / 2], neck], [13, 12, 12]), C.tangerine, { sw: 5, off: 1.5, wob: 1, shade: C.tangerineShade, depth: 3, shrink: 1 });
  const plate = roundedPoly([P(neck, -4, -31), P(neck, 13, -31), P(neck, 13, 31), P(neck, -4, 31)], 8);
  g += part(kk, `${id}-plate`, plate, C.tangerine, { sw: 5, off: 2, wob: 1, shade: C.tangerineShade, light: C.tangerineLight, depth: 4, shrink: 1 });
  // bristles: a lemon band with a scalloped far edge
  const bris = [P(neck, 11, -29), P(neck, 26, -29), P(neck, 31, -22), P(neck, 26, -15), P(neck, 32, -7), P(neck, 26, 0), P(neck, 32, 7), P(neck, 26, 15), P(neck, 31, 22), P(neck, 26, 29), P(neck, 11, 29)];
  g += part(kk, `${id}-bristles`, bris, C.lemon, { sw: 4.5, off: 1.5, wob: 0.8, shade: C.lemonShade, depth: 3, shrink: 1 });
  for (const b of [-20, -10, 0, 10, 20]) g += kk.stroke([P(neck, 16, b), P(neck, 26, b)], { sw: 2.6, wob: 0.2 });
  return { g, len };
}

// ---------------------------------------------------------------- the skeleton of badger A's LEFT arm
// Vectors are (x right, y UP, z towards the viewer); screen = (x, -y). Lengths in page pixels.
const V = {
  sub: (a, b) => a.map((x, i) => x - b[i]),
  add: (a, b) => a.map((x, i) => x + b[i]),
  mul: (a, t) => a.map((x) => x * t),
  dot: (a, b) => a.reduce((t, x, i) => t + x * b[i], 0),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(...a),
  norm: (a) => V.mul(a, 1 / Math.hypot(...a)),
};
function leftArmSkeleton(b) {
  const L1 = 42;
  const L2 = 40;
  const SFs = b.G(...SHOULDER_FAR);
  const SNs = b.G(...SHOULDER_NEAR);
  const S = [SFs[0], -SFs[1], -8]; // far shoulder, a little behind the picture plane
  const W2 = [148, 583];
  const W = [W2[0], -W2[1], 0]; // wrist, on the sponge (in the picture plane)
  // elbow direction: out to the badger's left and back, i.e. AWAY from the viewer, and a little down
  const eHat = V.norm([-0.15, -0.3, -0.94]);
  const sw = V.sub(W, S);
  const d = V.len(sw);
  const swU = V.norm(sw);
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(L1 * L1 - x * x);
  const eh = V.norm(V.sub(eHat, V.mul(swU, V.dot(eHat, swU)))); // the elbow direction perpendicular to the shoulder-wrist line
  const E = V.add(V.add(S, V.mul(swU, x)), V.mul(eh, h));
  const a = V.norm(V.sub(W, E)); // forearm axis, elbow to wrist (the fingers point this way)
  const out = V.norm(V.sub(eh, V.mul(a, V.dot(eh, a)))); // the outside of the bend, perpendicular to the forearm
  const inside = V.mul(out, -1); // the palm faces this when the forearm is fully supinated
  const medial = V.norm([SNs[0] - SFs[0], 0, 30]); // from the left shoulder towards the right one: the way the thumb goes when pronated
  const spin = V.cross(a, inside);
  const sgn = Math.sign(V.dot(spin, medial)); // pronation turns the palm from 'inside' through 'medial' to 'outside'
  const rho = (160 * Math.PI) / 180; // pronation, from 0 (palm on the inside of the bend) to 180 (palm on the outside)
  const n = V.add(V.mul(inside, Math.cos(rho)), V.mul(spin, sgn * Math.sin(rho))); // palm normal
  const thumb = V.cross(n, a); // LEFT hand: thumb = palm normal x finger direction (a RIGHT hand: finger direction x palm normal)
  const view = n[2] < 0 ? 'back' : 'palm'; // the palm faces away from the viewer: we see the back of the hand
  const dir2 = V.norm([a[0], -a[1], 0]).slice(0, 2); // forearm axis on the page
  const thumb2 = [thumb[0], -thumb[1]];
  const perp2 = [-dir2[1], dir2[0]];
  const side = Math.sign(thumb2[0] * perp2[0] + thumb2[1] * perp2[1]); // which side of the axis the thumb is on, on the page
  const E2 = [E[0], -E[1]];
  const sk = { S, E, W, E2, W2, a, inside, medial, n, thumb, thumb2, dir2, view, rho, sgn, side, SFs };
  if (view !== 'back') throw new Error('left hand should show its back');
  if (b.thumbSide('left', view) !== side) throw new Error(`thumb side mismatch: frame ${b.thumbSide('left', view)} derived ${side}`);
  if (process.env.PAGE4_LOG) console.log(JSON.stringify(sk, (k2, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));
  return sk;
}

// ---------------------------------------------------------------- compose
const subj = [];
const at = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;

// the tub: wall, feet, a stadium-shaped rim seen from a little above, and the dark inside (midground, under the bears)
function tub() {
  let g = k.contact(304, TUB_BASE + 26, 268, 12, C.p4Contact, 'tub-contact');
  for (const x of [128, 454]) g += part(k, `tub-foot-${x}`, roundedPoly([[x - 26, TUB_BASE - 10], [x + 26, TUB_BASE - 10], [x + 22, TUB_BASE + 22], [x - 22, TUB_BASE + 22]], 8), C.lemon, { sw: 6, off: 3, shade: C.lemonShade, depth: 5, shrink: 1 });
  g += part(k, 'tub-wall', roundedPoly([[22, 620], [578, 620], [566, TUB_BASE], [34, TUB_BASE]], 26), C.aqua, { sw: 7, off: 5, shade: C.aquaShade, depth: 9, shrink: 1 });
  for (const [x, y, r] of [[96, 676, 8], [168, 698, 6], [250, 670, 7], [330, 698, 8], [404, 672, 6], [500, 694, 8], [60, 704, 5], [540, 668, 5], [214, 706, 5]]) g += k.dot(x, y, r, C.aquaLight);
  g += part(k, 'tub-rim', roundedPoly([[14, 444], [586, 444], [586, 646], [14, 646]], 66), C.aquaLight, { sw: 7, off: 3, shade: C.aqua, depth: 7, shrink: 1 });
  g += part(k, 'tub-inside', roundedPoly([[34, 466], [566, 466], [566, 614], [34, 614]], 52), C.aquaShade, { sw: 6, off: 2, shrink: 1 });
  g += k.stroke([[60, 632], [130, 630]], { sw: 4, col: C.cream, wob: 0.5 });
  return `<g id="tub">${ink(g)}</g>`;
}
mid.push(tub());

// the bears, cut off at the foam line inside the tub
const bearA = bearPose('sit-floor', { bear: 'brown', expression: 'sticky', sticky: true, turn: -0.45, k });
const bearB = bearPose('sit-floor', { bear: 'honey', expression: 'surprised', sticky: true, turn: 0.45, k });
subj.push(`<g id="bears" clip-path="url(#above-foam)"><!-- from characters/bears.svg#pose-brown-sit-floor + expression-brown-sticky (giggling) -->${at(BEAR_X[0], BEAR_G, BEAR_S, bearA)}<!-- from characters/bears.svg#pose-honey-sit-floor + expression-honey-surprised -->${at(BEAR_X[1], BEAR_G, BEAR_S, bearB)}</g>`);

// foam: a hat and heaps on the bears, then the foam bank in the tub that hides where the bears are cut off
let fm = '';
fm += suds('fh-a', 166, 354, 96, { rows: 2, rMin: 13, rMax: 20 });
fm += suds('fs-a', 222, 476, 50, { rows: 2, rMin: 9, rMax: 14 });
fm += suds('fs-b', 392, 480, 50, { rows: 2, rMin: 9, rMax: 14 });
fm += suds('fc-b', 486, 362, 50, { rows: 2, rMin: 9, rMax: 14 });
fm += suds('fb', 300, 612, 548, { rows: 1, rMin: 11, rMax: 19, extras: 7 });
subj.push(`<g id="foam">${ink(fm)}</g>`);

// ---- badger A (left): sponge on the brown bear's belly
const bA = badger({ name: 'ba', bx: 70, by: BADGER_Y, f: 1, seed: 601, expression: 'happy' });
const kt = new Scribble('p4t', { seed: 77 }); // tools
let beltA = '';
{
  // LEFT arm (far), derived from the skeleton (see the numbers in the comment at the top; the asserts below stop the
  // drawing if the hand's thumb side on the page disagrees with the derivation).
  const sk = leftArmSkeleton(bA);
  const W = sk.W2;
  const u = sk.dir2;
  const armA = bA.arm('ba-arm-far', SHOULDER_FAR, W, { elbow: sk.E2 });
  const c = [W[0] + u[0] * 22, W[1] + u[1] * 22];
  // suds on the belly around the sponge, then the moving arm: tube, sponge, hand (left), suds on its edge
  beltA += suds('sa', 178, 600, 60, { rows: 1, rMin: 8, rMax: 13 });
  let g = armA.svg + sponge(kt, 'sponge', c, u) + bA.hand('ba-hand-left', W, u, { side: 'left', view: sk.view, shape: 'relax' });
  g += bubbleDots(c[0] + 26, c[1] + 18, [[0, 0, 7], [11, 5, 5], [-9, 8, 5], [6, -10, 4]]);
  bA.scrub = `<g id="badger-a-scrubbing"><g class="scrub-a">${ink(g)}</g></g>`;
  bA.scrubBox = bboxOf(g);
  bA.scrubOrigin = originOf(bA.scrubBox, bA.G(...SHOULDER_FAR));
  // RIGHT arm (near): hangs, back of the hand towards us, thumb forward (to the right), elbow behind (unchanged)
  const wn = bA.G(-74, -128);
  const armN = bA.arm('ba-arm-near', SHOULDER_NEAR, wn, { pick: bA.behind });
  bA.near = armN.svg + bA.hand('ba-hand-right', wn, [0.14, 0.99], { side: 'right', view: 'back', shape: 'relax' });
  bA.sk = sk;
}
subj.push(`<g id="foam-belly-a">${ink(beltA)}</g>`);
subj.push('<!-- badger A: facing right, three-quarter view, sponge in the far hand -->');
subj.push(`<g id="badger-a">${ink(bA.parts.shadow)}${bA.scrub}${ink(bA.parts.tail + bA.parts.legFar + bA.parts.legNear + bA.parts.body + bA.parts.head + bA.near)}</g>`);

// ---- badger B (right): handled brush on the honey bear's belly, held in both hands
const bB = badger({ name: 'bb', bx: 530, by: BADGER_Y, f: -1, seed: 602, expression: 'concentrating' });
let beltB = '';
{
  const butt = [524, 628];
  const neck = [434, 576];
  const lenH = Math.hypot(neck[0] - butt[0], neck[1] - butt[1]);
  const u = [(neck[0] - butt[0]) / lenH, (neck[1] - butt[1]) / lenH];
  const handNear = [butt[0] + u[0] * 8, butt[1] + u[1] * 8];
  const handFar = [butt[0] + u[0] * 62, butt[1] + u[1] * 62];
  beltB += suds('sb', 432, 602, 56, { rows: 1, rMin: 8, rMax: 13 });
  const farArm = bB.arm('bb-arm-far', SHOULDER_FAR, handFar, { endOver: 8 });
  const nearArm = bB.arm('bb-arm-near', SHOULDER_NEAR, handNear, { endOver: 8 });
  const br = brush(kt, 'brush', butt, neck, u);
  const back = [-u[0], -u[1]];
  let g = br.g + bB.legacyGripPaw('bb-paw-near', handNear, back) + bB.legacyGripPaw('bb-paw-far', handFar, back, true);
  g += bubbleDots(neck[0] - 24, neck[1] - 2, [[0, 0, 7], [-10, 8, 5], [3, -13, 5], [-4, 17, 4.5], [-18, -6, 4]]);
  bB.scrub = `<g id="badger-b-scrubbing"><g class="scrub-b">${ink(g)}</g></g>`;
  bB.farArm = farArm.svg;
  bB.nearArm = nearArm.svg;
}
subj.push(`<g id="foam-belly-b">${ink(beltB)}</g>`);
subj.push('<!-- badger B: facing left (mirrored as a whole), three-quarter view, brush in both hands -->');
subj.push(`<g id="badger-b">${ink(bB.parts.shadow + bB.farArm + bB.parts.tail + bB.parts.legFar + bB.parts.legNear + bB.parts.body + bB.parts.head + bB.nearArm)}${bB.scrub}</g>`);

// ---------------------------------------------------------------- soap bubbles (foreground): each its own rising group
const fg = [];
const rise = [];
const bubbles = [
  // [x, y, r, class]
  [76, 252, 15, 0], [128, 164, 10, 2], [214, 214, 19, 1], [300, 126, 11, 3], [348, 262, 14, 4], [388, 192, 9, 0], [470, 148, 18, 2], [540, 250, 12, 1], [562, 96, 9, 3], [350, 70, 24, 2], [96, 70, 21, 4], [300, 300, 9, 4], [36, 392, 8, 1], [566, 330, 10, 0],
];
bubbles.forEach(([x, y, r, d], i) => {
  const cream = i % 3 === 2;
  let g = part(k, `bubble-${i}`, blob(k.rnd, x, y, r, r * 0.95, { n: 9, noise: 0.04 }), cream ? C.cream : C.p4Light, { sw: 3.6, off: 1, wob: 0.8, shrink: 1 });
  g += k.stroke([[x - r * 0.58, y + r * 0.05], [x - r * 0.42, y - r * 0.5], [x - r * 0.02, y - r * 0.64]], { sw: 3, col: cream ? C.p4Light : C.cream, wob: 0.2 });
  g += k.flat(blob(k.rnd, x + r * 0.45, y + r * 0.42, 2.3, 2.1, { n: 6, noise: 0.05 }), cream ? C.p4Light : C.cream);
  fg.push(`<g id="bubble-fall-${i}"><g class="rise d${d}">${ink(g)}</g></g>`);
});

// ---------------------------------------------------------------- animation
const style = `
    .scrub-a, .scrub-b, .rise { transform-box: fill-box; }
    .scrub-a { transform-origin: ${bA.scrubOrigin}; animation: scrub-a 0.9s ease-in-out infinite alternate; }
    .scrub-b { transform-origin: 50% 50%; animation: scrub-b 0.9s ease-in-out infinite alternate -0.45s; }
    .rise { transform-origin: 50% 50%; animation: rise 4.2s ease-in-out infinite; }
    .d1 { animation-delay: -0.9s; animation-duration: 3.6s; } .d2 { animation-delay: -1.8s; animation-duration: 4.8s; }
    .d3 { animation-delay: -2.6s; animation-duration: 3.9s; } .d4 { animation-delay: -3.4s; animation-duration: 4.4s; }
    @keyframes scrub-a { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
    @keyframes scrub-b { from { transform: translate(4px, 2.4px); } to { transform: translate(-4px, -2.4px); } }
    @keyframes rise {
      0% { transform: translate(0px, 18px); opacity: 0; }
      14% { opacity: 1; }
      55% { transform: translate(6px, -26px); }
      86% { opacity: 1; }
      100% { transform: translate(-4px, -64px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;

const defs = [...k.defs, ...bA.defs(), ...bB.defs(), ...kt.defs].map(compact);
defs.push('<clipPath id="above-foam"><path d="M-10 -10H610V612H-10Z"/></clipPath>');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${defs.join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${mid.join('')}</g>
  <g id="subject">${subj.join('')}</g>
  <g id="foreground">${fg.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
if (process.env.PAGE4_DEBUG) {
  const sk = bA.sk;
  const arrow = (p, v, len, col) => { const q = [p[0] + v[0] * len, p[1] + v[1] * len]; const nx = -v[1]; const ny = v[0]; return `<path fill="none" stroke="${col}" stroke-width="2.5" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${q[0] - v[0] * 7 + nx * 4} ${q[1] - v[1] * 7 + ny * 4}L${q[0]} ${q[1]}L${q[0] - v[0] * 7 - nx * 4} ${q[1] - v[1] * 7 - ny * 4}"/>`; };
  let o = `<path fill="none" stroke="#ff0000" stroke-width="2.5" d="M${sk.SFs[0]} ${sk.SFs[1]}L${sk.E2[0]} ${sk.E2[1]}L${sk.W2[0]} ${sk.W2[1]}"/>`;
  const t2 = V.norm([...sk.thumb2, 0]);
  o += arrow(sk.W2, [t2[0], t2[1]], 34, '#00a000') + arrow(sk.W2, sk.dir2, 34, '#0000ff');
  // test strip: relax and grip, right and left, back and palm
  let y = 40;
  for (const shape of ['relax', 'grip']) {
    let x = 30;
    for (const [side, view] of [['right', 'back'], ['left', 'back'], ['right', 'palm'], ['left', 'palm']]) { o += bA.hand(`dbg-${shape}-${side}-${view}`, [x, y], [1, 0], { side, view, shape, sc: 1.6 }); x += 90; }
    y += 60;
  }
  writeFileSync(process.env.PAGE4_DEBUG, svg.replace('</svg>', `<g id="debug"><g ${LINE}>${o}</g></g></svg>`));
}
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
