// Builds characters/child.svg (the child's model sheet) and exports childPose() for page generators.
// Run: node src/app/books/grandpa-garden/art/generators/child.mjs [out.svg]
//
// The child is built from a small skeleton (hip, lean, legs, arms, head tilt), drawn facing right in a
// three-quarter view. `facing: 'left'` mirrors every point before the forms are shaded, so the light stays
// in the upper left. Origin: on the ground between the feet; for `sit-eat` on the bench seat under the hips.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, roundForm, tube, windTubeWay, waxFilter, paperDefs, paper } from './crayon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/child.svg', import.meta.url);
const deg = Math.PI / 180;

// ---------- proportions (scale 1) ----------
const THIGH = 27, SHIN = 26, ANKLE = 12; // ankle height above the sole
const UPPER = 24, FORE = 22;
// torso-local points (origin at the hip centre, the middle of the shorts)
const HIP_NEAR = [-11, 6], HIP_FAR = [12, 6];
const SH_NEAR = [-22, -70], SH_FAR = [17, -70];
const NECK = [2, -84]; // head pivot (bottom of the chin, top of the neck)

// ---------- poses ----------
// lean: torso rotation (deg, + leans forward/right). tilt: head rotation (- looks up).
// legs: thigh/shin angle from straight down (+ forward), foot angle (+ toe down).
// arms: { up, fore } angles from straight down (+ forward), or a wrist target with the elbow's bend side (+1 / -1):
// { to: [x, y] } in pose space, { toHead: [x, y] } in head-local space, { at: 'near' | 'far', off } on that knee.
// kneeFront: draw the near leg over the shirt (squatting). thighK: thigh length factor (sitting: the thighs come towards the viewer and need to clear the belly).
// hand: relax | point | reach | pinch | cup.
const POSES = {
  walk: {
    expr: 'happy', lean: 8, tilt: 0,
    near: { thigh: 36, shin: 22, foot: -22 }, far: { thigh: -28, shin: -54, foot: 40 },
    armNear: { up: -36, fore: -22, hand: 'relax' }, armFar: { up: 36, fore: 72, hand: 'relax' },
  },
  crouch: {
    expr: 'concentrating', lean: 18, tilt: 20, kneeFront: true, thighK: 1.25,
    near: { thigh: 104, shin: -22, foot: 0 }, far: { thigh: 92, shin: -14, foot: 0 },
    armNear: { to: [42, -16], bend: -1, hand: 'reach' }, armFar: { at: 'far', off: [4, -6], bend: -1, hand: 'relax' },
  },
  point: {
    expr: 'delighted', lean: 7, tilt: 9,
    near: { thigh: 9, shin: 4, foot: 0 }, far: { thigh: -9, shin: -7, foot: 0 },
    armNear: { up: -18, fore: 6, hand: 'relax' }, armFar: { up: 62, fore: 70, hand: 'point' },
  },
  'look-up': {
    expr: 'wonder', lean: -5, tilt: -17,
    near: { thigh: 4, shin: 2, foot: 0 }, far: { thigh: -5, shin: -3, foot: 0 },
    armNear: { up: -10, fore: -2, hand: 'relax' }, armFar: { up: 12, fore: 26, hand: 'relax' },
  },
  'sit-eat': {
    expr: 'happy', lean: -6, tilt: -3, seat: true, thighK: 1.4,
    near: { thigh: 84, shin: 6, foot: 16 }, far: { thigh: 80, shin: -4, foot: 12 },
    armNear: { toHead: [26, -12], bend: 1, hand: 'pinch' }, armFar: { at: 'far', off: [-8, -9], bend: 1, hand: 'cup' },
  },
};

// ---------- expressions (head-local: origin at the head pivot, facing right) ----------
// eyes: open | down | arcs; mouth: smile | o | closed-tongue | grin. tilt: only for the close-ups.
const EXPRESSIONS = {
  happy: {
    tilt: 0, eyes: 'open', eye: [[13, -55, 5.4, 7], [39, -57, 4.4, 6.6]],
    brows: [[[6, -67], [13, -70], [20, -68.5]], [[34, -69.5], [40, -72], [45, -69.5]]],
    mouth: 'smile', cheek: 0.55,
  },
  wonder: {
    tilt: -14, eyes: 'open', eye: [[13, -57, 5.7, 8], [39, -59, 4.6, 7.6]],
    brows: [[[6, -72], [13, -77], [21, -75]], [[34, -76], [40, -79], [46, -75.5]]],
    mouth: 'o', cheek: 0.5,
  },
  concentrating: {
    tilt: 16, eyes: 'down', eye: [[13, -53, 5.3, 5.6], [39, -55, 4.4, 5.2]],
    brows: [[[6, -66], [13, -67.5], [20, -65.5]], [[34, -66.5], [40, -68], [45, -66.5]]],
    mouth: 'closed-tongue', cheek: 0.5,
  },
  delighted: {
    tilt: -5, eyes: 'arcs', eye: [[13, -55, 6.2, 5.4], [39, -57, 5, 5]],
    brows: [[[6, -70], [13, -74], [20, -72.5]], [[34, -73], [40, -76], [45, -73]]],
    mouth: 'grin', cheek: 0.7,
  },
};

// ---------- geometry helpers ----------
const rot = ([x, y], a, [cx, cy] = [0, 0]) => {
  const c = Math.cos(a * deg), s = Math.sin(a * deg);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
const add = ([a, b], [c, d]) => [a + c, b + d];
const sub = ([a, b], [c, d]) => [a - c, b - d];
const mul = ([a, b], k) => [a * k, b * k];
const len = ([a, b]) => Math.hypot(a, b);
/** Direction of a limb at `a` degrees from straight down (+ forward). */
const down = (a) => [Math.sin(a * deg), Math.cos(a * deg)];
/** Hand-drawn oval as points (rotated by `a`), so it can be mapped like any other shape. */
const ovalPts = (cx, cy, rx, ry, a = 0, n = 8, seed = 1, wobble = 0.04) => {
  const rand = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + (rand() * 2 - 1) * wobble;
    return rot([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k], a, [cx, cy]);
  });
};
/** Two-bone IK: the elbow for a shoulder, a wrist target and the bend side (+1 / -1). */
function elbowFor(s, t, l1, l2, bend) {
  const d = sub(t, s);
  const dist = Math.min(len(d), l1 + l2 - 0.01);
  const a = Math.acos((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)) / deg;
  const u = mul(d, 1 / (len(d) || 1));
  return add(s, mul(rot(u, bend * a), l1));
}

// ---------- the drawing ----------
/** One child drawing around its origin into Crayon `c`. Returns the body svg (no defs). */
function drawChild(c, p, exprName, { mirror = false, closeUp = false } = {}) {
  const ex = EXPRESSIONS[exprName];
  const F = mirror ? ([x, y]) => [-x, y] : ([x, y]) => [x, y];
  // closed shapes all run the same way round as tube(), so merged multi-part forms never cut holes where they overlap
  const S = (pts, o) => smooth(windTubeWay(pts.map(F)), o);
  const Tb = (pts, w, o) => tube(pts.map(F), w, o);
  const L = (pts, colour, w, extra = '') => c.line(smooth(pts.map(F), { closed: false }), colour, w, extra);

  const skin = { fill: C.skin, shade: C.skinShade, light: C.skinLight, line: C.skinLine, lw: 2.4, depth: 7, shadeOpacity: 0.5 };
  const skinSmall = { ...skin, light: null, depth: 4 };
  const hair = { fill: C.hair, shade: C.hairShade, light: C.hairLight, line: C.hairLine, lw: 2.4, depth: 9 };
  const shirt = { fill: C.shirt, shade: C.shirtShade, line: C.shirtLine, lw: 2.6, depth: 10, shadeOpacity: 0.45 };
  const denim = { fill: C.denim, shade: C.denimShade, light: C.denimLight, line: C.denimLine, lw: 2.6, depth: 8 };
  const boot = { fill: C.boot, shade: C.bootShade, light: C.bootLight, line: C.bootLine, lw: 2.6, depth: 7 };

  // --- skeleton: legs first (relative to the hip), then place the hip so the feet stand on y = 0 ---
  const tilt = closeUp ? ex.tilt : p.tilt;
  const lean = closeUp ? 0 : p.lean;
  const TL = (pt) => rot(pt, lean); // torso-local to hip-relative
  const leg = (hipLocal, { thigh, shin, foot }) => {
    const h = TL(hipLocal);
    const k = add(h, mul(down(thigh), THIGH * (p.thighK ?? 1)));
    const a = add(k, mul(down(shin), SHIN));
    return { h, k, a, thigh, shin, foot };
  };
  const legN = leg(HIP_NEAR, p.near);
  const legF = leg(HIP_FAR, p.far);
  const sole = (lg) => [-7, 12, 21, 26].map((x, i) => add(lg.a, rot([x, [12, 12, 12, 7][i]], lg.foot))[1]);
  let hip;
  if (closeUp) hip = [0, -76];
  else if (p.seat) hip = [0, -18];
  else {
    const ground = Math.max(...sole(legN), ...sole(legF));
    hip = [-(legN.a[0] + legF.a[0]) / 2 - 6, -ground];
  }
  const P = (pt) => add(hip, pt); // hip-relative to pose space
  const Tm = (pt) => P(TL(pt)); // torso-local to pose space
  const pivot = Tm(NECK);
  const Hm = (pt) => add(pivot, rot(pt, lean + tilt)); // head-local to pose space
  const Hs = (pts) => pts.map(Hm);

  const stripes = (y0, y1, map) => {
    const bands = [];
    for (let y = y0; y < y1; y += 15) {
      const [a, b, e, d, g, h] = [[-62, y + 1], [0, y - 2], [62, y + 1], [62, y + 7.5], [0, y + 4.5], [-62, y + 8]].map(map).map(F).map(([x, yy]) => `${r(x)} ${r(yy)}`);
      bands.push(`M${a}Q${b} ${e}L${d}Q${g} ${h}Z`);
    }
    const sid = c.id('stripes');
    c.defs.push(`<path id="${sid}" d="${bands.join('')}"/>`);
    return `<use href="#${sid}" fill="${C.stripe}"/>`;
  };
  const shirtStripes = closeUp ? '' : stripes(-130, 20, Tm);

  // --- parts ---
  const legSvg = (lg, far) => {
    const out = [];
    const H = P(lg.h), K = P(lg.k), A = P(lg.a);
    const dK = down(lg.shin);
    // skin: thigh end and knee (the shorts cover the top, the boot the shin)
    out.push(c.form(Tb([H, K, add(K, mul(dK, 8))], [15, 14, 13.5]), far ? skinSmall : { ...skin, light: null }));
    // rubber boot: shaft along the shin, foot along the foot angle
    const n = [Math.cos(lg.shin * deg), -Math.sin(lg.shin * deg)]; // forward perpendicular to the shin
    const top = add(K, mul(dK, 5));
    const ft = (x, y) => add(A, rot([x, y], lg.foot));
    const pts = [
      add(top, mul(n, -10.5)), add(top, mul(n, 10.5)), add(add(A, mul(n, 10)), mul(dK, -7)),
      ft(13, -4), ft(22, 0.5), ft(26.5, 6.5), ft(21, 12), ft(4, 12.5), ft(-7, 12), ft(-11, 4), add(add(A, mul(n, -10.5)), mul(dK, -6)),
    ];
    out.push(
      c.form(S(pts, { tension: 0.75 }), {
        ...boot, light: far ? null : boot.light,
        extra: L([add(add(top, mul(n, -9)), mul(dK, 5)), add(top, mul(dK, 6.5)), add(add(top, mul(n, 9)), mul(dK, 5))], C.bootLine, 1.8, ' opacity="0.6"'),
      }),
    );
    // shorts leg over the thigh
    const s0 = P(TL(add(lg === legN ? HIP_NEAR : HIP_FAR, [0, -6])));
    const s1 = add(H, mul(sub(K, H), 0.55));
    out.push(c.form(Tb([s0, add(s0, mul(sub(s1, s0), 0.5)), s1], [25, 25, 23.5], { capEnd: 0.15 }), { ...denim, light: null }));
    return out.join('');
  };

  const handShape = (W, dir, kind) => {
    const a = Math.atan2(dir[1], dir[0]) / deg;
    const M = (pts) => pts.map((pt) => add(W, rot(pt, a)));
    const out = [];
    // light pencil lines suggest the fingers and the thumb inside the one silhouette
    const crease = (pts, o = 0.55) => out.push(L(M(pts), C.skinLine, 1.1, ` opacity="${o}"`));
    let d;
    if (kind === 'point') {
      d = S(M([[-1, -5.5], [6, -7], [11, -5], [12.5, 0.5], [10, 6], [3, 6.8], [-1, 5]]), { tension: 0.85 }) + Tb(M([[7, -2.5], [14, -3.2], [20.5, -2.6]]), [5.4, 4.4]);
      crease([[5, -5.2], [10, -5.6]]);
      crease([[9, -0.2], [12.2, 0]]);
    } else if (kind === 'reach') {
      d = S(M([[-1, -5.5], [5, -7.5], [9, -11], [12.5, -10.5], [11.5, -6], [16.5, -5.5], [20, -3], [17.5, -0.5], [20, 1.8], [17.5, 3.8], [18.5, 6.5], [14, 7.8], [7, 7.2], [1, 6], [-1, 5]]), { tension: 0.8 });
      crease([[6, -5.2], [10.5, -5.8]]);
      crease([[17.2, -0.5], [13.5, -0.4]]);
      crease([[17.2, 3.8], [13.5, 3.5]]);
    } else if (kind === 'pinch') {
      d = S(M([[-1, -5.5], [6, -7], [11.5, -6], [14, -1.5], [11.5, 5], [4, 6.8], [-1, 5]]), { tension: 0.85 });
      // a striped seed held between thumb and finger
      const seed = M([[12, -6.5], [15.5, -9.5], [20.5, -10], [21.5, -7.5], [17, -4.5]]);
      out.push(`<path d="${S(seed, { tension: 0.9 })}" fill="${C.seed}" stroke="${C.diskShade}" stroke-width="1.2"/>`);
      out.push(L(M([[14.5, -7.5], [19.5, -8.4]]), C.seedLight, 1.2));
      crease([[8, -6.2], [11.5, -4]]);
    } else {
      // relax / cup: a mitten with a thumb
      const cup = kind === 'cup';
      d = S(M([[-1, -5], [4, -6.5], [7.5, -9.5], [10.5, -8.8], [11.5, -5.5], [14.5, -2.5], [15, 1], [13, 4.8], [9, 6.8], [3, 6.5], [-1, 5]]), { tension: 0.85 });
      crease([[5, -5], [8.5, -5.4], [11, -4.4]]);
      if (!cup) crease([[14.6, 0.8], [11.8, 1]], 0.45);
      if (cup) {
        const seeds = [[9, 1.5, 0.3], [12.5, -1.5, -0.4], [6, -2, 0.9]].map(([x, y, t]) => S(M(ovalPts(x, y, 2.6, 1.6, t / deg, 6, Math.round(x)))));
        out.push(`<path d="${seeds.join('')}" fill="${C.seed}"/>`);
      }
    }
    return { d, extra: out.join('') };
  };

  const armSvg = (arm, shLocal, far) => {
    const Sh = Tm(shLocal);
    let E, W;
    if (arm.to || arm.toHead || arm.at) {
      W = arm.to ?? (arm.toHead ? Hm(arm.toHead) : add(P((arm.at === 'far' ? legF : legN).k), arm.off));
      E = elbowFor(Sh, W, UPPER, FORE, arm.bend);
    } else {
      E = add(Sh, mul(down(arm.up + lean * 0.5), UPPER));
      W = add(E, mul(down(arm.fore + lean * 0.5), FORE));
    }
    const dir = sub(W, E);
    const u = mul(dir, 1 / len(dir));
    const Wh = add(W, mul(u, -1)); // the hand starts just inside the wrist
    const out = [];
    const aStyle = far && arm.hand !== 'point' ? skinSmall : { ...skin, light: null, depth: 5 };
    // arm and hand are one form; in hand-local, x runs along the forearm and y- is the thumb side
    const hand = handShape(Wh, u, arm.hand);
    // merged: one outline round the outside, so no seam at the wrist or round the thumb and fingers
    out.push(c.form(Tb([Sh, E, W], [12.5, 11, 9.5]) + hand.d, { ...aStyle, merged: true, extra: hand.extra }));
    // short sleeve, striped, over the shoulder
    const e = sub(E, Sh);
    const s1 = add(Sh, mul(e, 0.52));
    out.push(c.form(Tb([add(Sh, mul(e, -0.15)), add(Sh, mul(e, 0.2)), s1], [25, 25, 22], { capEnd: 0.2 }), { ...shirt, depth: 7, under: shirtStripes }));
    return out.join('');
  };

  const out = [];
  if (!closeUp) {
    out.push(armSvg(p.armFar, SH_FAR, true));
    out.push(legSvg(legF, true));
  }
  // pelvis of the shorts
  if (!closeUp) out.push(c.form(S([[-28, -30], [25, -31], [30, -10], [27, 8], [9, 15], [-10, 15], [-28, 8], [-32, -10]].map(Tm), { tension: 0.75 }), { ...denim, light: null }));
  if (!closeUp && !p.kneeFront) out.push(legSvg(legN, false));
  // neck (under the collar)
  out.push(c.form(Tb([Tm([1, -74]), add(pivot, rot([0, -8], lean + tilt))], 19), { ...skinSmall }));
  // torso: striped t-shirt, straighter back, rounder belly
  if (!closeUp) out.push(
    c.form(S([[-13, -86], [11, -87], [27, -78], [34, -58], [37, -34], [31, -14], [0, -10], [-30, -13], [-35, -34], [-34, -64], [-29, -79]].map(Tm), { tension: 0.8 }), {
      ...shirt, under: shirtStripes,
      extra: L([[-9, -85], [2, -79], [13, -84]].map(Tm), C.shirtLine, 2, ' opacity="0.8"'),
    }),
  );

  // a squat: the near knee comes up in front of the belly
  if (!closeUp && p.kneeFront) out.push(legSvg(legN, false));

  // --- head ---
  const head = [];
  head.push(
    c.form(S(Hs([[-46, -56], [-38, -90], [-10, -106], [22, -100], [44, -80], [52, -56], [56, -43], [50, -30], [38, -10], [16, 0], [-8, 0], [-30, -10], [-44, -30]])), {
      ...skin, depth: 10,
    }),
  );
  head.push(
    c.form(
      S(Hs([[-52, -40], [-56, -72], [-42, -102], [-14, -118], [20, -114], [44, -96], [55, -74], [49, -80], [43, -72], [35, -83], [25, -75], [15, -85], [4, -78], [-8, -86], [-17, -70], [-26, -55], [-32, -36], [-42, -24]]), { tension: 0.75 }) +
        S(Hs([[-10, -114], [-8, -130], [4, -138], [12, -132], [6, -128], [0, -124], [0, -114]]), { tension: 0.8 }),
      hair,
    ),
  );
  head.push(c.form(S(Hs([[-26, -48], [-17, -51], [-14, -41], [-17, -32], [-25, -33], [-28, -40]])), { ...skinSmall, extra: L(Hs([[-19, -45], [-23, -41], [-20, -37]]), C.skinLine, 1.6) }));

  // face
  const Fp = (pt) => F(Hm(pt));
  const glint = (cx, cy, rx, ry) => `<path d="${roundForm(cx - rx * 0.3, cy - ry * 0.4, rx * 0.42, ry * 0.32, { n: 6, seed: 2 })}" fill="${C.glint}"/>`;
  const [[n1x, n1y, n1rx, n1ry], [n2x, n2y, n2rx, n2ry]] = ex.eye;
  head.push(`<path d="${S(Hs(ovalPts(14, -32, 9, 6, 0, 7, 4)))}${S(Hs(ovalPts(46, -33, 5, 5, 0, 6, 5)))}" fill="${C.cheek}" opacity="${ex.cheek}"/>`);
  for (const [x, y, rx, ry] of [[n1x, n1y, n1rx, n1ry], [n2x, n2y, n2rx, n2ry]]) {
    const [cx, cy] = Fp([x, y]);
    if (ex.eyes === 'open') {
      head.push(`<path d="${S(Hs(ovalPts(x, y, rx, ry, 0, 8, Math.round(x))))}" fill="${C.eye}"/>` + glint(cx, cy, rx, ry));
    } else if (ex.eyes === 'down') {
      // looking down: the lower half of the eye under a heavy lid
      head.push(`<path d="${S(Hs([[x - rx, y - ry * 0.1], [x - rx * 0.5, y - ry * 0.55], [x + rx * 0.5, y - ry * 0.55], [x + rx, y - ry * 0.1], [x + rx * 0.7, y + ry * 0.7], [x, y + ry], [x - rx * 0.7, y + ry * 0.7]]), { tension: 0.8 })}" fill="${C.eye}"/>`);
    } else {
      // squeezed into happy arcs
      head.push(L(Hs([[x - rx, y + ry * 0.45], [x - rx * 0.45, y - ry * 0.5], [x + rx * 0.45, y - ry * 0.5], [x + rx, y + ry * 0.45]]), C.eye, 2.9));
    }
  }
  ex.brows.forEach((b, i) => head.push(L(Hs(b), C.brow, i ? 2.2 : 2.4)));
  if (ex.mouth === 'smile') {
    head.push(`<path d="${S(Hs([[21, -29], [33, -30], [45, -33], [42, -23], [33, -18.5], [25, -21]]), { tension: 0.8 })}" fill="${C.mouth}"/>`);
    head.push(`<path d="${S(Hs([[27, -22], [34, -24.5], [40, -23.5], [35, -19.5]]))}" fill="${C.tongue}"/>`);
  } else if (ex.mouth === 'o') {
    head.push(`<path d="${S(Hs(ovalPts(34, -23, 4.6, 6, -8, 8, 3)))}" fill="${C.mouth}"/>`);
    head.push(`<path d="${S(Hs([[31, -20], [35, -21.5], [38, -19.5], [34.5, -17.5]]))}" fill="${C.tongue}"/>`);
  } else if (ex.mouth === 'closed-tongue') {
    head.push(`<path d="${S(Hs(ovalPts(40.5, -22.2, 3.4, 2.8, 20, 7, 6)))}" fill="${C.tongue}" stroke="${C.mouth}" stroke-width="1.2"/>`);
    head.push(L(Hs([[24, -26], [32, -24.5], [41, -26.5]]), C.mouth, 2.4));
  } else {
    head.push(`<path d="${S(Hs([[18, -31.5], [32, -32], [47, -36], [45, -24], [35, -16.5], [24, -19]]), { tension: 0.8 })}" fill="${C.mouth}"/>`);
    head.push(`<path d="${S(Hs([[25, -21], [34, -25], [42, -24], [36, -18.5]]))}" fill="${C.tongue}"/>`);
  }

  out.push(...head);
  if (!closeUp) out.push(armSvg(p.armNear, SH_NEAR, false));
  return out.join('');
}

/**
 * Smaller markup for the same picture (the sheet has to stay within the 150 KB budget): whole-unit path data
 * (the wax wobble is larger than the rounding), no ids on the form wrappers, and the round line joins set once
 * on the character's group (they inherit through <use>). Only touches this character's own markup and defs.
 */
const compact = (svg) =>
  svg
    .replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n) || 0))}"`)
    .replace(/<g id="[^"]+-form">/g, '<g>')
    .replace(/ stroke-linejoin="round"/g, '');
const compactDefs = (defs, from) => {
  for (let i = from; i < defs.length; i++) if (!defs[i].startsWith('<pattern')) defs[i] = compact(defs[i]);
};

const regionFor = (p) => (p.seat ? [-130, -290, 300, 390] : [-150, -330, 320, 380]);

/**
 * A pose as a self-contained group with its own <defs>, origin at the feet (for `sit-eat`: on the seat).
 *   childPose('walk'), childPose('point', { expression: 'happy', facing: 'left' })
 * Pass `c` (a page's Crayon) to put the defs in the page's defs and share its stroke patterns.
 * Place it with a wrapping <g transform="translate(x y) scale(s)">.
 */
export function childPose(name, { expression, facing, id = `child-${name}${expression ? `-${expression}` : ''}${facing ? `-${facing}` : ''}`, c: shared = null, shadow = true } = {}) {
  const p = POSES[name];
  if (!p) throw new Error(`Unknown child pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  if (expression && !EXPRESSIONS[expression]) throw new Error(`Unknown child expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(', ')}`);
  if (facing && facing !== 'left' && facing !== 'right') throw new Error(`facing must be "left" or "right", not "${facing}"`);
  const mirror = facing === 'left';
  const c = shared ?? new Crayon(id);
  const from = c.defs.length;
  const body = drawChild(c, p, expression ?? p.expr, { mirror });
  c.defs.push(waxFilter(`${id}-wax`, { region: regionFor(p).map((v, i) => (i === 0 && mirror ? -v - regionFor(p)[2] : v)), wobble: 1.6, tooth: 0.4, seed: 5 }));
  const contact = shadow && !p.seat ? c.contact(name === 'walk' ? 4 : 0, 0, name === 'crouch' ? 50 : 44, 6, C.contact, 0.55) : '';
  compactDefs(c.defs, from);
  const inner = compact(`${contact}<g filter="url(#${id}-wax)" stroke-linejoin="round">${body}</g>`);
  if (shared) return `<g id="${id}">${inner}</g>`;
  return `<g id="${id}"><defs>${c.defs.join('')}</defs>${inner}</g>`;
}

/** Head close-up for the sheet: head, neck and collar with the expression's own tilt, fading out below. */
function closeUp(name, c) {
  const id = `expression-${name}`;
  const from = c.defs.length;
  const body = compact(drawChild(c, POSES['look-up'], name, { closeUp: true }));
  compactDefs(c.defs, from);
  c.defs.push(
    waxFilter(`${id}-wax`, { region: [-110, -320, 220, 250], wobble: 1.6, tooth: 0.4, seed: 5 }),
    `<linearGradient id="${id}-fadeg" x1="0" y1="-166" x2="0" y2="-150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`,
    `<mask id="${id}-fade" maskUnits="userSpaceOnUse" x="-110" y="-320" width="220" height="250"><path d="M-110 -320H110V-70H-110Z" fill="url(#${id}-fadeg)"/></mask>`,
  );
  return { body: `<g mask="url(#${id}-fade)"><g filter="url(#${id}-wax)" stroke-linejoin="round">${body}</g></g>` };
}

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1600, H = 840;
  const sheetC = new Crayon('k');
  const POSE_SCALE = 1.25, EXPR_SCALE = 1.75;
  const GY = 470;
  const layout = { walk: [170, GY], crouch: [480, GY], point: [790, GY], 'look-up': [1100, GY], 'sit-eat': [1390, GY - 92] };
  const exprAt = { happy: [300, 920], wonder: [640, 920], concentrating: [980, 920], delighted: [1320, 920] };

  const groups = [];
  for (const [name, [x, y]] of Object.entries(layout)) {
    const g = childPose(name, { id: `pose-${name}`, c: sheetC });
    groups.push(g.replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y}) scale(${POSE_SCALE})">`));
  }
  for (const [name, [x, y]] of Object.entries(exprAt)) {
    const { body } = closeUp(name, sheetC);
    groups.push(`<g id="expression-${name}" transform="translate(${x} ${y}) scale(${EXPR_SCALE}) translate(0 76)">${body}</g>`);
  }

  // context: a strip of lawn under the standing poses, a bench seat under the sitting pose
  const bg = [];
  const lawn = smooth([[-20, GY - 14], [400, GY - 20], [900, GY - 12], [1250, GY - 18], [1620, GY - 14], [1620, GY + 40], [-20, GY + 40]], { tension: 0.5 });
  bg.push(sheetC.form(lawn, { fill: C.grass, shade: C.grassShade, depth: 8, texOpacity: 0.3, shadeOpacity: 0.3 }));
  const sx = 1390, sy = GY - 92;
  const seat = smooth([[sx - 110, sy - 2], [sx + 110, sy - 4], [sx + 112, sy + 14], [sx - 112, sy + 16]], { tension: 0.25 });
  const legB = smooth([[sx + 60, sy + 10], [sx + 76, sy + 10], [sx + 78, GY - 10], [sx + 60, GY - 10]], { tension: 0.2 });
  const legB2 = smooth([[sx - 76, sy + 10], [sx - 60, sy + 10], [sx - 60, GY - 10], [sx - 78, GY - 10]], { tension: 0.2 });
  const wood = { fill: C.wood, shade: C.woodShade, light: C.woodLight, line: C.woodLine, lw: 2, depth: 6, shadeOpacity: 0.4, texOpacity: 0.25 };
  bg.push(sheetC.form(legB, wood), sheetC.form(legB2, wood), sheetC.form(seat, wood));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- Child model sheet. Poses: origin on the ground between the feet (sit-eat: on the seat under the hips), facing right in three-quarter view; light from the upper left. Expressions: head close-ups. -->
<defs>
${[waxFilter('sheet-wax', { region: [-20, -20, W + 40, H + 40] }), ...paperDefs('paper'), ...sheetC.defs].join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="${C.paper}"/><g filter="url(#sheet-wax)">${bg.join('')}</g></g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture"><rect width="${W}" height="${H}" filter="url(#paper-tooth)" opacity="0.14"/></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
