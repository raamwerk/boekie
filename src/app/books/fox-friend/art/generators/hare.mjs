// Generator for characters/hare.svg: Hare, Fox's new friend. Redesign "round and soft" (2026-12-29).
//
// THE RIG
//   A body part is a function of a transform `f`, applied to its points before shading, so the light
//   (upper right) never turns with the body. Arms and legs are limbs through joints; the paw is drawn in the
//   wrist frame as the end of the arm's own outline; the foot in a heel frame.
//   Near side = Hare's LEFT side (page right). Far side = its RIGHT side (page left). The upright ear is the
//   right one, the folded ear the left one. Three fingers and a thumb; hind feet show three toes.
//   thumb direction = palm normal x forearm for a left hand, flipped for a right hand (x right, y up, z to viewer).
//
// POSE SPECS (all 3/4 left, near = left = page right, unless stated)
//   greet  Sits on the bottom, hind legs forward (page left, to the viewer): soles show, heels down, toes up.
//          Head tipped 5 degrees to the raised paw. Gaze page left, at Fox.
//          Far arm, RIGHT paw: 'open', PALM view, raised in a wave, empty; elbow down and out; thumb page RIGHT.
//          Near arm, LEFT paw: 'rest', BACK view, on the belly, empty; elbow down and out (page right); thumb UP.
//   sit    Same seat and legs, head straight. Both arms relaxed, paws palm down on the thighs.
//          Far arm, RIGHT paw: 'rest', BACK view, on the far thigh; elbow out (page left); thumb page RIGHT (inner).
//          Near arm, LEFT paw: 'rest', BACK view, on the near thigh; elbow out (page right); thumb page LEFT (inner).
//   play   A hop towards page left, just off the ground. Trunk upright, tipped 9 degrees forwards (page left). Both
//          hind legs together under the hips, knees forwards, feet trailing: toes last off the ground, pointing
//          down and a little left; we see the top of the feet, soles face back (page right).
//          Far arm, RIGHT paw: 'open', PALM view, thrown up and out (page left); elbow down; thumb page RIGHT.
//          Near arm, LEFT paw: 'open', PALM view, thrown up and out (page right); elbow down; thumb page LEFT.
//          The ears lag behind the jump and swing to page right. Eyes closed, laughing.
//   view-front  Stands, arms hang. Both paws 'rest', BACK view, thumbs on the inner side. Feet to the viewer.
//   view-34     Stands, arms hang. Near LEFT paw 'rest', BACK view, thumb page LEFT (forwards).
//               Far RIGHT paw 'rest', PALM view (palm to the thigh), thumb page LEFT (forwards), half behind the trunk.
//   view-side   Side left. Near arm bent, elbow back (page right), LEFT paw 'rest', BACK view, on the belly, thumb UP. Far arm hidden.
//   Order, back to front: contact, tail, far arm, trunk, (sit: far leg, far arm), legs, near arm, chest tuft, ears, head.
import { writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../characters/hare.svg', import.meta.url);

const COL = {
  fur: '#d6ae80', furSh: '#a67c6c', furLt: '#e8c99c',
  cream: '#f8ecd8', creamSh: '#d3bfc0',
  pink: '#eab7a8', pinkSh: '#c08a8a', nose: '#b5677a', mouth: '#7d3f52', tongue: '#e48f8a',
  dark: '#2e2a38', hi: '#fbf4e6', ao: '#5b4f7a', contact: '#3a3350', bg: '#f5ead0',
};
const SHIFT = { head: [4, -6], body: [4, -7], limb: [4, -3.5], ear: [3.5, -3], foot: [3, -4] };

// ─── geometry helpers ────────────────────────────────────────────────────────
const r = (n) => Math.round(n * 10) / 10 || 0;
const xf = ({ t = [0, 0], rot = 0, s = 1 } = {}) => {
  const a = (rot * Math.PI) / 180, c = Math.cos(a) * s, n = Math.sin(a) * s;
  return ([x, y]) => [t[0] + x * c - y * n, t[1] + x * n + y * c];
};
const id = (p) => p;
/** Points are [x, y] (smooth) or [x, y, 1] (corner). Always wound the same way, so parts can be joined in one path. */
function outline(pts, f = id) {
  let P = pts.map((p) => [...f(p), p[2] ?? 0]);
  const area = P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  if (area < 0) P = P.reverse();
  const n = P.length, at = (i) => P[(i + n) % n];
  const h = (i) => (at(i)[2] ? [0, 0] : [(at(i + 1)[0] - at(i - 1)[0]) / 6, (at(i + 1)[1] - at(i - 1)[1]) / 6]);
  let d = `M${r(P[0][0])} ${r(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = at(i), b = at(i + 1), ha = h(i), hb = h(i + 1);
    d += `C${r(a[0] + ha[0])} ${r(a[1] + ha[1])} ${r(b[0] - hb[0])} ${r(b[1] - hb[1])} ${r(b[0])} ${r(b[1])}`;
  }
  return d + 'Z';
}
/** Open smooth stroke. */
function curve(pts, f = id) {
  const P = pts.map(f), at = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
  let d = `M${r(P[0][0])} ${r(P[0][1])}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = at(i), b = at(i + 1), k = 6;
    d += `C${r(a[0] + (b[0] - at(i - 1)[0]) / k)} ${r(a[1] + (b[1] - at(i - 1)[1]) / k)} ${r(b[0] - (at(i + 2)[0] - a[0]) / k)} ${r(b[1] - (at(i + 2)[1] - a[1]) / k)} ${r(b[0])} ${r(b[1])}`;
  }
  return d;
}
/**
 * Limb through joints [x, y, halfWidth]: one tapering form, round at the start. The end is `tip` (points of a hand or foot)
 * or a round cap. Points of the inner edge that fall inside the limb at a sharp bend are dropped, so the outline never
 * crosses itself; `crease` is that inner edge, from the start to the bend.
 */
function limb(J, tip, soften = 0) {
  const S = [];
  const g = (i) => J[Math.max(0, Math.min(J.length - 1, i))];
  for (let i = 0; i < J.length - 1; i++) for (let k = 0; k < 4 || (i === J.length - 2 && k === 4); k++) {
    const u = k / 4, [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    S.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u ** 3)));
  }
  const cap = [], A = [], B = [];
  let T;
  S.forEach((p, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    T = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (i === 0) for (const a of [60, 30, 0, -30, -60]) {
      const c = Math.cos((a * Math.PI) / 180) * p[2], n = Math.sin((a * Math.PI) / 180) * p[2];
      cap.push([p[0] - T[0] * c + T[1] * n, p[1] - T[1] * c - T[0] * n]);
    }
    A.push([p[0] - T[1] * p[2], p[1] + T[0] * p[2]]);
    B.push([p[0] + T[1] * p[2], p[1] - T[0] * p[2]]);
  });
  const free = (q) => S.every((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) > p[2] - (soften ? 1.5 : 0.7));
  let crease;
  const [sideA, sideB] = [A, B].map((side) => {
    const bend = side.findIndex((q) => !free(q));
    if (bend > 0) crease = side.slice(0, bend);
    return side.filter(free);
  });
  // soften: rounds off the change from a wide thigh to a narrow shank; the end at the foot stays put
  const smooth = (q) => { let v = q; for (let k = 0; k < soften; k++) v = v.map((p, i) => (i === 0 || i === v.length - 1 ? p : [0, 1].map((c) => (v[i - 1][c] + 2 * p[c] + v[i + 1][c]) / 4))); return v; };
  const e = S.at(-1), near = smooth([...cap, ...sideA]), back = smooth([cap[0], ...sideB]).slice(1);
  return Object.assign([...near, ...(tip ?? [[e[0] + T[0] * e[2] * 0.8, e[1] + T[1] * e[2] * 0.8]]), ...back.reverse()], { crease, spine: S, A });
}

// ─── cel-shaded part: the lit form, and over it the crescent the form shifted towards the light leaves free ────
let DEFS = [];
/**
 * regions: other-coloured areas { d, base, shade }. calm: area where the crescent is left out (a joint that runs on).
 * shadeFrom: a simpler outline to take the crescent from, so toes and tufts don't break it up.
 */
function part(pid, d, { base = COL.fur, shade = COL.furSh, shift, regions = [], calm, shadeFrom, extra = '' }) {
  const n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  const [x0, y0] = [Math.floor(Math.min(...xs)) - 2, Math.floor(Math.min(...ys)) - 2];
  const box = `x="${x0}" y="${y0}" width="${Math.ceil(Math.max(...xs)) + 2 - x0}" height="${Math.ceil(Math.max(...ys)) + 2 - y0}"`;
  const move = `fill="#000" transform="translate(${r(shift[0])} ${r(shift[1])})"`;
  DEFS.push(`<path id="${pid}-s" d="${d}"/><clipPath id="${pid}-c"><use href="#${pid}-s"/></clipPath>`);
  DEFS.push(`<mask id="${pid}-m"><rect ${box} fill="#fff"/>${shadeFrom ? `<path d="${shadeFrom}" ${move}/>` : `<use href="#${pid}-s" ${move}/>`}</mask>`);
  const crescent = (colour) => `<rect ${box} fill="${colour}" mask="url(#${pid}-m)"/>`;
  let inner = regions.map((g, i) => `<use href="#${pid}-r${i}" fill="${g.base}"/>`).join('') + crescent(shade);
  regions.forEach((g, i) => {
    DEFS.push(`<path id="${pid}-r${i}" d="${g.d}"/><clipPath id="${pid}-q${i}"><use href="#${pid}-r${i}"/></clipPath>`);
    inner += `<g clip-path="url(#${pid}-q${i})">${crescent(g.shade)}</g>`;
  });
  if (calm) inner += fill(calm, base);
  return `<g id="${pid}"><use href="#${pid}-s" fill="${base}"/><g clip-path="url(#${pid}-c)">${inner}${extra}</g></g>`;
}
const CREAM = { base: COL.cream, shade: COL.creamSh };
const fill = (d, c, a = '') => `<path d="${d}" fill="${c}"${a}/>`;
const line = (d, c, w, a = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r(w)}" stroke-linecap="round" stroke-linejoin="round"${a}/>`;

// ─── paw: wrist frame, x along the forearm, thumb at negative y before the side/view flip ────
const PAWS = {
  open: {
    form: [[5, -10.5], [10, -16], [15, -20.5], [20, -19.5], [20.5, -14.5], [18.5, -11.5], [25, -12.5], [30, -10], [30, -6], [27, -4.5, 1], [32.5, -3.8], [35, 0], [33, 3.8], [28, 4.5, 1], [31, 7], [28.5, 11.5], [20, 14], [8, 11.5]],
    mitten: [[5, -10.5], [10, -16], [15, -20.5], [20, -19.5], [20.5, -14.5], [18.5, -11.5], [25, -12.5], [31, -9], [34.5, -1], [32, 7], [28.5, 11.5], [20, 14], [8, 11.5]],
    palm: [[6, -5], [14, -7], [20, -4], [22, 2], [19, 8], [11, 8], [6, 3]],
    lines: [[[27, -4.5], [23, -3.7]], [[28, 4.5], [24, 4]]],
  },
  rest: {
    form: [[5, -11], [8, -14.5], [13, -15.5], [16, -12.5], [17, -9.6], [22, -9], [25, -6.4], [25, -3.4], [27.4, -1.6], [27.4, 2], [25.2, 3.8], [24.6, 7], [20.5, 10.2], [13, 11.4], [5, 10.5]],
    mitten: [[5, -11], [8, -14.5], [13, -15.5], [16, -12.5], [17, -9.6], [22, -9], [26.4, -5], [27.4, 0], [25.6, 5.5], [20.5, 10.2], [13, 11.4], [5, 10.5]],
    palm: null,
    lines: [[[24.6, -3.4], [19.5, -3]], [[24.6, 3.8], [19.5, 3.4]]],
  },
};
function paw({ side, view, shape, wrist, angle, s = 1, thumb }) {
  const flip = (side === 'right') === (view === 'palm') ? -1 : 1;
  const w = xf({ t: wrist, rot: angle, s });
  const f = ([x, y]) => w([x, y * flip]);
  const o = f([0, 0]), th = f([0, -10]);
  const ok = { right: th[0] > o[0], left: th[0] < o[0], up: th[1] < o[1], down: th[1] > o[1] }[thumb];
  if (!ok) throw new Error(`${side} paw: thumb is not on the ${thumb} side of the page`);
  const P = PAWS[shape];
  const tip = (pts) => { const q = pts.map((p) => [...f(p), p[2] ?? 0]); return flip < 0 ? q : q.reverse(); };
  return { tip: tip(P.form), mitten: tip(P.mitten), palm: P.palm && outline(P.palm, f), lines: P.lines.map((l) => curve(l, f)) };
}
/** On the inside of a sharply bent elbow a tapering fold replaces the crescent. calm: points of an area without crescent. */
function arm(pid, joints, hand, calm) {
  const [a, b] = joints.slice(-2);
  const p = paw({ ...hand, wrist: b.slice(0, 2), angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + (hand.bend ?? 0) });
  const form = limb(joints, p.tip);
  if (hand.fold) form.crease = form.A.slice(0, hand.fold); // a soft bend: how far the fold runs
  let fold = '', quiet = calm && outline(calm);
  if (form.crease) {
    // fold: from the inner edge towards the middle of the limb: nothing at the shoulder, fullest halfway, a point past the elbow
    const E = [form.crease[0]]; // the edge up to where it starts to curl round the elbow
    for (const q of form.crease.slice(1)) {
      const [o, p] = [E.at(-2), E.at(-1)], v = [q[0] - p[0], q[1] - p[1]];
      if (Math.hypot(...v) < 2.2) continue;
      if (o && Math.abs(Math.atan2((p[0] - o[0]) * v[1] - (p[1] - o[1]) * v[0], (p[0] - o[0]) * v[0] + (p[1] - o[1]) * v[1])) > 0.6) break;
      E.push(q);
    }
    const n = E.length - 1;
    const inward = (i, w) => {
      const [q, c] = [E[i], form.spine[form.crease.indexOf(E[i])]], l = Math.hypot(c[0] - q[0], c[1] - q[1]);
      return [q[0] + ((c[0] - q[0]) / l) * w, q[1] + ((c[1] - q[1]) / l) * w];
    };
    const l = Math.hypot(E[n][0] - E[n - 1][0], E[n][1] - E[n - 1][1]), end = [E[n][0] + ((E[n][0] - E[n - 1][0]) / l) * 4, E[n][1] + ((E[n][1] - E[n - 1][1]) / l) * 4];
    const back = (w) => { const q = inward(0, w); return [q[0] - (E[1][0] - E[0][0]) * 2, q[1] - (E[1][1] - E[0][1]) * 2]; };
    const far = [2 * end[0] - E[n][0], 2 * end[1] - E[n][1]];
    quiet = outline([back(-3), ...E.map((_, i) => inward(i, -3)), far, ...E.map((_, i) => inward(i, 9)).reverse(), back(9)]);
    fold = fill(outline([...E.map((_, i) => inward(i, -1)), [...end, 1], ...E.map((_, i) => inward(i, 4.4 * Math.sin((Math.PI * (i + 0.6)) / (n + 1)) - 0.4)).reverse()]), COL.furSh);
  }
  return part(pid, outline(form), {
    shift: SHIFT.limb,
    shadeFrom: outline(limb(joints, p.mitten)),
    calm: quiet,
    extra: fold + (p.palm ? fill(p.palm, COL.pink) : '') + p.lines.map((l) => line(l, COL.furSh, 1.8)).join(''),
  });
}

// ─── hind leg with a big soft foot (foot frame: heel at the origin, toes at negative y) ────
const FOOT = [[2, 2], [-10, -1], [-15, -13], [-17, -30], [-16, -42], [-11, -49], [-6, -47.5], [-5, -43, 1], [-3.8, -50], [0, -52.5], [4, -50], [5, -43.5, 1], [7, -48], [12, -48.5], [17, -40], [18, -26], [15, -10], [10, 0]];
const SOLE = [[-1, -3], [-10, -7], [-12.5, -20], [-12, -31], [-3, -35], [8, -32], [10, -21], [7, -8]];
// Returns [leg, foot], so that an arm can go between them.
function hindLeg(pid, leg, { heel, rot, s = 1 }) {
  const f = xf({ t: heel, rot, s });
  return [part(pid, outline(leg), { shift: SHIFT.body }),
    part(`${pid}-foot`, outline(FOOT, f), {
      shift: SHIFT.foot,
      shadeFrom: outline(FOOT.filter(([x, y, c]) => !c && y !== -47.5 && y !== -50 && y !== -48), f),
      regions: [{ d: outline(SOLE, f), ...CREAM }],
      extra: [[[-5, -43], [-4.6, -38.5]], [[5, -43.5], [4.8, -39]]].map((l) => line(curve(l, f), COL.furSh, 1.8)).join(''),
    })];
}
// ─── standing and hopping legs: leg joints [x, y, halfWidth], ending in a foot that shows its top; one outline ────
// foot frame: ankle at the origin, toes at negative x, sole on y = 17. Listed from the instep round the toes to the heel.
const FLAT = [[-15, -4], [-25, -2.5], [-35, 0.5], [-41, 6], [-41, 13], [-35.5, 17.5], [-18, 18], [-2, 18], [9, 17.5], [14, 13], [14.5, 6]];
const FLAT_TOES = [[[-40.5, 5.8], [-33.5, 5]], [[-40.5, 12.2], [-32.5, 11.4]]];
// the same foot in the air, stretched: more of its top is turned to us and the heel runs on into the shank
const AIR = [...FLAT.slice(0, 8).map(([x, y]) => [x, y * 1.25]), [5, 19]];
const AIR_TOES = [[[-41.5, 9.6], [-31, 8.6]], [[-41, 15.8], [-30.5, 14.8]]];
// the same foot seen from the front, toes to the viewer
const FRONT = [[-16.5, 5], [-17.5, 11], [-15, 16.5], [-8, 18.5], [8, 18.5], [15, 16.5], [17.5, 11], [16.5, 5]];
const FRONT_TOES = [[[-5.8, 18], [-5.4, 11]], [[5.8, 18], [5.4, 11]]];
const TAPER = 9; // outline points over which the shadow thins
function leg(pid, joints, { rot = 0, s = 1, shape = 'flat' }) {
  const f = xf({ t: joints.at(-1).slice(0, 2), rot, s });
  const [foot, toes] = { flat: [FLAT, FLAT_TOES], air: [AIR, AIR_TOES], front: [FRONT, FRONT_TOES] }[shape];
  const form = limb(joints, foot.map((p) => f(p)), 3);
  let calm;
  if (shape === 'flat') {
    // the shadow down the front of the leg thins out to nothing before the instep
    const F = form.slice(0, form.indexOf(form.find((p) => p[0] === f(foot[0])[0]))).slice(-TAPER), n = F.length - 1;
    calm = outline([...F.map(([x, y]) => [x + 6 * (1 - (y - F[0][1]) / (F[n][1] - 5 - F[0][1])) - 0.6, y]), [F[n][0] - 3, F[n][1] + 5, 1], [F[n][0] + 16, F[n][1] + 5, 1], [F[0][0] + 16, F[0][1], 1]]);
  }
  return part(pid, outline(form), { shift: SHIFT.limb, calm, extra: toes.map((l) => line(curve(l, f), COL.furSh, 1.8)).join('') });
}

// ─── heads, origin in the middle of the head. '34' is the sketch's head; 'front' and 'side' are built to match ────
const mirror = (half) => [...half, ...half.filter(([x]) => x > 0).reverse().map(([x, y, c]) => [-x, y, c ?? 0])];
const EARS = {
  far: [[-31, -30], [-37, -62], [-39, -92], [-33, -117], [-26, -125], [-18, -116], [-11, -92], [-9, -62], [-9, -32]],
  farIn: [[-25, -34], [-30, -62], [-32, -90], [-27, -112], [-22, -108], [-17, -88], [-16, -62], [-17, -34]],
  near: [[7, -36], [9, -62], [17, -84], [30, -96], [44, -92], [45, -74], [38, -56], [32, -32]],
  nearIn: [[14, -38], [16, -62], [24, -80], [36, -84], [38, -72], [31, -54], [25, -34]],
  flap: [[18, -84], [28, -97], [43, -99], [58, -88], [69, -70], [74, -50], [70, -36], [62, -36], [51, -46], [41, -62], [31, -75]],
  flapShade: [[10, -96], [30, -90], [50, -60], [54, -36], [40, -46], [30, -62], [18, -72], [6, -74]],
};
const HEADS = {
  34: {
    skull: [[-19, -44], [-12, -47], [-9, -52.5], [-3, -50], [3, -58, 1], [9, -48], [32, -37], [47, -14], [51, 6], [53, 13], [58, 21, 1], [50, 23], [49, 26], [50, 32, 1], [40, 33], [28, 38], [14, 42], [-14, 43], [-38, 35], [-53, 18], [-52, 2], [-48, -14], [-38, -33]],
    mask: [[-70, 12], [-46, 9], [-32, 10], [-25, 2], [-19, -8], [-13, 2], [-4, 9], [12, 14], [22, 26], [20, 60], [-70, 60]],
    light: [[8, -48], [32, -38], [46, -16], [36, -27], [22, -37]],
    tuft: [56, 18, 6, 6],
    eyes: [{ x: 9, rx: 9.4, ry: 12, hx: 3.2, big: [3, 3.3], small: [-3, 5.5, 1.5, 1.6], w: 7 }, { x: -36.5, rx: 7, ry: 11.2, hx: 1.7, big: [2.3, 2.9], small: [-2.5, 5, 1.2, 1.4], w: 5.5 }],
    brows: [[[3, -25.5], [7, -28], [12, -28.4], [17, -26]], [[-42, -24.5], [-38.5, -27], [-34, -27.2], [-31, -25.5]]],
    blush: [[27, 17, 9, 5]],
    muzzle: (p) => p,
    earFar: id, earNear: id,
  },
  front: {
    skull: [[-9, -48], [-6, -53], [-1, -50], [4, -58, 1], [9, -48], [30, -39], [45, -20], [50, 0], [52, 12], [57.5, 21, 1], [49.5, 23], [48.5, 26], [49.5, 32, 1], [40, 33], [26, 39], [10, 43], [-10, 43], [-26, 39], [-40, 33], [-49.5, 32, 1], [-48.5, 26], [-49.5, 23], [-57.5, 21, 1], [-52, 12], [-50, 0], [-45, -20], [-30, -39]],
    mask: mirror([[0, -8], [6, 2], [15, 9], [28, 14], [36, 26], [36, 60]]),
    light: [[8, -48], [31, -38], [45, -17], [35, -28], [22, -37]],
    tuft: [55.5, 18, 6, 6],
    eyes: [{ x: 23.5, rx: 8.8, ry: 11.8, hx: 2.8, big: [2.8, 3.2], small: [-2.8, 5.4, 1.4, 1.6], w: 6.5 }, { x: -23.5, rx: 8.8, ry: 11.8, hx: 2.8, big: [2.8, 3.2], small: [-2.8, 5.4, 1.4, 1.6], w: 6.5 }],
    brows: [[[17, -26], [21, -28.4], [26, -28], [30, -25.5]], [[-17, -26], [-21, -28.4], [-26, -28], [-30, -25.5]]],
    blush: [[39, 15, 7, 5], [-39, 15, 7, 5]],
    muzzle: ([x, y, c]) => [x + 21, y, c],
    earFar: ([x, y, c]) => [x - 5, y, c], earNear: ([x, y, c]) => [x + 4, y, c],
  },
  side: {
    skull: [[-22, -43], [-10, -48], [-6, -53], [0, -50], [6, -58, 1], [12, -48], [30, -40], [43, -20], [47, 2], [44, 20], [34, 33], [18, 40], [-4, 42], [-26, 40], [-41, 35], [-50, 28], [-57, 20], [-59, 11], [-55, 3], [-49, -8], [-45, -22], [-36, -35]],
    mask: [[-80, 0], [-54, 1], [-48, -7], [-43, -4], [-36, 6], [-22, 12], [-8, 16], [2, 27], [2, 60], [-80, 60]],
    light: [[10, -48], [30, -40], [43, -20], [33, -30], [21, -39]],
    eyes: [{ x: -22, rx: 7.6, ry: 11.8, hx: 2.2, big: [2.5, 3.1], small: [-2.6, 5.2, 1.3, 1.5], w: 6 }],
    brows: [[[-30, -25.5], [-26, -28], [-21, -28.4], [-16, -26]]],
    blush: [[-3, 17, 8, 5]],
    muzzle: null,
    earFar: ([x, y, c]) => [x * 0.8 + 12, y, c], earNear: ([x, y, c]) => [x * 0.8 + 6, y, c],
  },
};
// expression: eyes 'open' | 'smile' (closed), brow lift per brow [near, far], mouth. Mouths sit on the 3/4 muzzle, nose at x = -21.
const FACES = {
  friendly: { eyes: 'open', brow: [0, 0], mouth: 'smile' },
  happy: { eyes: 'smile', brow: [-2, -2], mouth: 'laugh' },
  curious: { eyes: 'open', brow: [-5, -1], mouth: 'oh' },
};
const MOUTHS = {
  smile: { form: [[-36, 19, 1], [-28, 22.5], [-21, 20, 1], [-13, 23], [-3, 19, 1], [-7, 29], [-19, 34], [-31, 29]], lip: [[-37.5, 17.5], [-36, 19.3], [-28, 22.5], [-21, 20], [-13, 23], [-3, 19.3], [-1, 17]], tongue: [-18, 34, 10, 6], teeth: 1 },
  laugh: { form: [[-37, 18, 1], [-28, 22], [-21, 20, 1], [-13, 22.5], [-1, 18, 1], [-5, 30], [-18, 37], [-32, 30]], lip: [[-38.5, 16.3], [-37, 18.3], [-28, 22], [-21, 20], [-13, 22.5], [-1, 18.3], [1, 16]], tongue: [-18, 36.5, 11, 7], teeth: 1 },
  oh: { form: [[-27.5, 21.9, 1], [-24.5, 21.8], [-21, 20, 1], [-17.5, 21.8], [-14.5, 21.9, 1], [-16, 27.5], [-21, 30.5], [-26, 27.5]], lip: [[-31, 20], [-27.5, 21.9], [-24.5, 21.8], [-21, 20], [-17.5, 21.8], [-14.5, 21.9], [-11, 20]], tongue: [-21, 31, 4.5, 3], teeth: 0 },
};
/** ears: { far, near } swing in degrees about the ear's root, flap: extra swing of the folded tip about the fold. */
function head(pid, { t, rot = 0, s = 1, view = '34', face = 'friendly', ears = {} }) {
  const V = HEADS[view], F = FACES[face];
  const f = xf({ t, rot, s }), o = (p) => outline(p, f), sh = (k) => SHIFT[k].map((v) => v * s);
  const oval = (cx, cy, rx, ry) => o([[cx, cy - ry], [cx + rx * 0.78, cy - ry * 0.62], [cx + rx, cy + ry * 0.1], [cx + rx * 0.66, cy + ry * 0.8], [cx, cy + ry], [cx - rx * 0.7, cy + ry * 0.76], [cx - rx, cy], [cx - rx * 0.74, cy - ry * 0.7]]);
  const st = (pts, c, w, a) => line(curve(pts, f), c, w * s, a);
  const about = (pts, place, [px, py], deg) => { const g = xf({ rot: deg }); return pts.map((p) => { const [x, y, c] = place(p), [u, v] = g([x - px, y - py]); return [u + px, v + py, c ?? 0]; }); };
  const rootFar = V.earFar([-20, -34]), rootNear = V.earNear([20, -36]);
  const far = (pts) => about(pts, V.earFar, rootFar, ears.far ?? 0);
  const near = (pts) => about(pts, V.earNear, rootNear, ears.near ?? 0);
  const fold = near([[30, -88]])[0];
  const flap = (pts) => about(near(pts), id, fold, ears.flap ?? 0);
  const inEar = (pts) => ({ d: o(pts), base: COL.pink, shade: COL.pinkSh });
  let g = part(`${pid}-ear-far`, o(far(EARS.far)), { shift: sh('ear'), regions: [inEar(far(EARS.farIn))] });
  g += part(`${pid}-ear-near`, o(near(EARS.near)), { shift: sh('ear'), regions: [inEar(near(EARS.nearIn))], extra: fill(o(flap(EARS.flapShade)), COL.ao, ' opacity=".3"') });
  g += part(`${pid}-ear-flap`, o(flap(EARS.flap)), { shift: sh('ear') });
  g += part(`${pid}-skull`, o(V.skull), {
    shift: sh('head'),
    calm: oval(-9, -52, 6, 6) + (V.tuft ? oval(...V.tuft) : ''), // no shadow specks in the points of the fur
    regions: [{ d: o(V.mask), ...CREAM }],
    extra: fill(o(V.light), COL.furLt) + V.blush.map((b) => fill(oval(...b), COL.tongue, ' opacity=".45"')).join(''),
  });
  if (V.muzzle) {
    // mouth under the nose, on the centre line of the face
    const m = (pts) => pts.map(V.muzzle), M = MOUTHS[F.mouth];
    const [tx, ty] = V.muzzle(M.tongue);
    DEFS.push(`<clipPath id="${pid}-mouth"><path d="${o(m(M.form))}"/></clipPath>`);
    g += fill(o(m(M.form)), COL.mouth) + `<g clip-path="url(#${pid}-mouth)">${fill(oval(tx, ty, M.tongue[2], M.tongue[3]), COL.tongue)}${M.teeth ? fill(o(m([[-26, 18, 1], [-15, 18, 1], [-15.5, 26], [-20.5, 26, 1], [-25.5, 26]])), COL.hi) : ''}</g>`;
    g += st(m([[-21, 14], [-21, 20]]), COL.furSh, 1.8) + st(m(M.lip), COL.mouth, 1.8);
    g += fill(o(m([[-28, 8], [-21, 6.5], [-14, 8], [-16, 13], [-21, 16], [-26, 13]])), COL.nose);
  } else {
    // profile: the nose caps the tip of the muzzle, the smile runs back from it into the cheek
    const mouth = [[-52, 21, 1], [-44, 23.5], [-32, 19, 1], [-35, 27], [-43, 30.5], [-49, 27]];
    DEFS.push(`<clipPath id="${pid}-mouth"><path d="${o(mouth)}"/></clipPath>`);
    g += fill(o(mouth), COL.mouth) + `<g clip-path="url(#${pid}-mouth)">${fill(oval(-42, 31, 7, 4.5), COL.tongue)}${fill(o([[-52, 18, 1], [-46, 20, 1], [-46.2, 26], [-51, 25.5]]), COL.hi)}</g>`;
    g += st([[-55.5, 14], [-52, 20.8], [-44, 23.5], [-32, 19.2], [-30, 16.8]], COL.mouth, 1.8);
    g += fill(o([[-60, 7], [-55, 2.5], [-49, 4.5], [-50, 10], [-55, 14], [-60, 12]]), COL.nose);
  }
  for (const [i, e] of V.eyes.entries()) {
    g += F.eyes === 'open'
      ? fill(oval(e.x, -5, e.rx, e.ry), COL.dark) + fill(oval(e.x + e.hx, -9.4, ...e.big), COL.hi) + fill(oval(e.x + e.small[0], -5 + e.small[1], e.small[2], e.small[3]), COL.hi)
      : st([[e.x - e.w * 1.25, -1.5], [e.x - e.w * 0.65, -6.8], [e.x, -8.6], [e.x + e.w * 0.65, -6.8], [e.x + e.w * 1.25, -1.5]], COL.dark, 3.4);
    g += st(V.brows[i].map(([x, y]) => [x, y + F.brow[i]]), COL.furSh, i ? 2.2 : 2.4);
  }
  return `<g id="${pid}-head">${g}</g>`;
}

// ─── trunk, 3/4 left (origin on the ground under the seat when sitting) ────
const TORSO = [[-6, -106], [-27, -96], [-34, -78], [-41, -52], [-43, -26], [-34, -4], [4, 2], [42, -3], [55, -24], [52, -50], [42, -76], [33, -95], [16, -106]];
const BELLY = [[-20, -100], [-29, -78], [-37, -50], [-38, -24], [-28, -6], [0, -4], [16, -20], [17, -48], [10, -76], [6, -100]];
const TUFT = [[-30, -98], [-33, -86], [-28.5, -79.5], [-24.5, -79], [-20.5, -71.5, 1], [-15, -76], [-9, -67.5, 1], [-4, -75.5], [2, -72, 1], [6, -80], [11.5, -80], [13, -88], [16, -98]];
const TAIL = [[50, -26], [56, -35], [65, -35], [70, -32, 1], [78, -34], [84, -28], [84, -21, 1], [89, -15], [86, -7], [79, -5, 1], [73, 0], [62, 0], [52, -6]];
const torso = (pid, f = id, form = TORSO, belly = BELLY, calm) => part(`${pid}-torso`, outline(form, f), { shift: SHIFT.body, calm, regions: [{ d: outline(belly, f), ...CREAM }] });
const tuft = (pid, f = id, form = TUFT) => part(`${pid}-tuft`, outline(form, f), { ...CREAM, shift: [1.2, -4.6] });
const tail = (pid, f = id) => part(`${pid}-tail`, outline(TAIL, f), { ...CREAM, shift: [6, -8] });
const contact = (pid, cx, w, h = 9, o = 0.5) => {
  DEFS.push(`<radialGradient id="${pid}-cg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${cx} 1) scale(${w} ${h})"><stop offset="0" stop-color="${COL.contact}" stop-opacity="${o}"/><stop offset=".6" stop-color="${COL.contact}" stop-opacity="${o * 0.4}"/><stop offset="1" stop-color="${COL.contact}" stop-opacity="0"/></radialGradient>`);
  return `<path id="${pid}-contact" d="M${cx - w} 1C${cx - w} ${-h - 2} ${cx + w} ${-h - 2} ${cx + w} 1C${cx + w} ${h + 4} ${cx - w} ${h + 4} ${cx - w} 1Z" fill="url(#${pid}-cg)"/>`;
};
const J = (joints, f) => joints.map(([x, y, w]) => [...f([x, y]), w]);

// ─── seated poses ────────────────────────────────────────────────────────────
const seatFar = (p) => hindLeg(`${p}-leg-far`, [[-8, -36], [-26, -38], [-46, -33], [-62, -22], [-60, -5], [-40, -1], [-14, 0], [-2, -16]], { heel: [-60, 1], rot: -14, s: 0.94 });
const seatNear = (p) => hindLeg(`${p}-leg-near`, [[53, -28], [47, -42], [33, -49], [14, -46], [-3, -36], [-10, -18], [-4, -2], [16, 2], [38, 1], [51, -10]], { heel: [-10, 5], rot: -8 });

function greet(p) {
  return contact(p, -4, 98) + tail(p) +
    arm(`${p}-arm-far`, [[-20, -84, 13], [-44, -80, 12], [-66, -92, 11], [-82, -126, 10]], { side: 'right', view: 'palm', shape: 'open', thumb: 'right', bend: 4 }) +
    torso(p) + seatFar(p).join('') + seatNear(p).join('') +
    arm(`${p}-arm-near`, [[21, -92, 14], [37, -78, 13.5], [40, -63, 12.5], [28, -56, 11], [12, -57, 10]], { side: 'left', view: 'back', shape: 'rest', thumb: 'up' }) +
    tuft(p) + head(p, { t: [-4, -137], rot: -5 });
}
function sit(p) {
  const [farLeg, farFoot] = seatFar(p);
  return contact(p, -4, 98) + tail(p) + torso(p) + farLeg +
    arm(`${p}-arm-far`, [[-22, -86, 12], [-38, -75, 12], [-48, -60, 11.5], [-46, -46, 10]], { side: 'right', view: 'back', shape: 'rest', thumb: 'right', bend: 4 }, [[-34, -84], [-12, -84], [-8, -68], [-32, -66]]) +
    farFoot + seatNear(p).join('') +
    arm(`${p}-arm-near`, [[21, -92, 14], [39, -78, 13.5], [49, -61, 12.5], [45, -47, 11], [33, -41, 10]], { side: 'left', view: 'back', shape: 'rest', thumb: 'left', fold: 9 }) +
    tuft(p) + head(p, { t: [-4, -137] });
}

// ─── the hop: the standing trunk, lifted and tipped, legs together under the hips ────
function play(p) {
  const f = xf({ t: [-4, -58], rot: -9 }); // seat of the trunk above the ground
  return contact(p, 10, 62, 7, 0.4) + tail(p, f) +
    arm(`${p}-arm-far`, J([[-20, -86, 13], [-44, -84, 12], [-67, -96, 11], [-86, -126, 10]], f), { side: 'right', view: 'palm', shape: 'open', thumb: 'right', bend: 4 }) +
    leg(`${p}-leg-far`, J([[-14, -22, 22], [-21, -4, 17], [-7, 10, 12]], f), { rot: -100, s: 0.94, shape: 'air' }) +
    torso(p, f) +
    leg(`${p}-leg-near`, J([[26, -26, 25], [17, -5, 18], [32, 9, 13]], f), { rot: -100, shape: 'air' }) +
    arm(`${p}-arm-near`, J([[27, -92, 13], [48, -86, 13], [71, -94, 11.5], [88, -124, 10]], f), { side: 'left', view: 'palm', shape: 'open', thumb: 'left' }, [[8, -112], [26, -106], [56, -92], [66, -83.5], [50, -79], [34, -72], [6, -72]].map(f)) +
    tuft(p, f) + head(p, { t: f([-4, -137]), rot: -5, face: 'happy', ears: { far: 14, near: 8, flap: -30 } });
}

// ─── turnaround: standing, arms hanging, ears, eyes, shoulders, hips and ground at the same heights ────
const UP = 24; // the seated trunk stands this much higher
function view34(p) {
  const f = ([x, y]) => [x, y - UP];
  return contact(p, -8, 74) + tail(p, f) +
    arm(`${p}-arm-far`, J([[-20, -88, 13], [-38, -74, 12], [-46, -56, 11], [-48, -40, 10]], f), { side: 'right', view: 'palm', shape: 'rest', thumb: 'left' }) +
    leg(`${p}-leg-far`, [[-14, -44, 22], [-18, -29, 16], [-17, -18, 12]], { rot: -4, s: 0.9 }) +
    torso(p, f) +
    leg(`${p}-leg-near`, [[28, -46, 25], [25, -27, 17], [26, -14, 13]], { rot: -4, s: 0.95 }) +
    arm(`${p}-arm-near`, J([[21, -92, 14], [38, -78, 13.5], [46, -60, 12.5], [44, -42, 10.5]], f), { side: 'left', view: 'back', shape: 'rest', thumb: 'left' }) +
    tuft(p, f) + head(p, { t: [-4, -137 - UP] });
}
function viewFront(p) {
  const form = mirror([[0, -131], [18, -128], [33, -112], [42, -84], [49, -56], [45, -32], [28, -20], [0, -17]]);
  const belly = mirror([[0, -128], [16, -122], [22, -96], [29, -66], [27, -38], [14, -23], [0, -20]]);
  const chest = [[-22, -122], [-24, -110], [-19, -103.5], [-14, -103], [-10.5, -96, 1], [-5, -100], [0, -91.5, 1], [5, -100], [10.5, -96, 1], [14, -103], [19, -103.5], [24, -110], [22, -122]];
  const hind = (side, k) => leg(`${p}-leg-${side}`, [[k * 24, -44, 24], [k * 25, -27, 17.5], [k * 25, -16, 14]], { shape: 'front' });
  const hang = (side, k, thumb) => arm(`${p}-arm-${side}`, [[k * 24, -115, 14], [k * 42, -101, 13], [k * 54, -84, 12], [k * 58, -65, 10.5]], { side, view: 'back', shape: 'rest', thumb });
  return contact(p, -4, 74) + torso(p, id, form, belly, 'M-60-120L-30-120L-34-70L-34-44L-60-44ZM36-70L60-70L60-34L36-34Z') + hind('right', -1) + hind('left', 1) +
    hang('right', -1, 'right') + hang('left', 1, 'left') + tuft(p, id, chest) + head(p, { t: [0, -137 - UP], view: 'front' });
}
function viewSide(p) {
  const form = [[-14, -131], [-26, -116], [-33, -94], [-39, -68], [-38, -42], [-28, -22], [2, -16], [32, -22], [44, -42], [42, -68], [34, -94], [25, -116], [12, -131]];
  const belly = [[-20, -128], [-60, -110], [-60, -20], [-22, -18], [-16, -40], [-18, -68], [-14, -96], [-8, -126]];
  const chest = [[-24, -122], [-29, -110], [-27, -103], [-22, -102], [-18, -95, 1], [-13, -100], [-7, -95, 1], [-3, -103], [2, -106], [4, -122]];
  const tl = ([x, y]) => [x - 14, y - UP - 4];
  return contact(p, -6, 62) + tail(p, tl) +
    leg(`${p}-leg-far`, [[-4, -44, 22], [-7, -29, 16], [-5, -18, 12]], {}) +
    torso(p, id, form, belly, 'M-16-28L6-28L6-14L1-15.5Z') +
    leg(`${p}-leg-near`, [[12, -46, 26], [9, -28, 18], [11, -15, 13]], {}) +
    arm(`${p}-arm-near`, [[6, -114, 14], [17, -98, 13.5], [18, -84, 12.5], [7, -77, 11], [-8, -78, 10]], { side: 'left', view: 'back', shape: 'rest', thumb: 'up' }) +
    tuft(p, id, chest) + head(p, { t: [-4, -137 - UP], view: 'side' });
}

// ─── the sheet ───────────────────────────────────────────────────────────────
const W = 1200, H = 1130, S = 1.1;
const cell = (gid, x, y, s, body) => `<g id="${gid}" transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const sub = [
  cell('pose-greet', 205, 390, S, greet('hare-greet')),
  cell('pose-sit', 600, 390, S, sit('hare-sit')),
  cell('pose-play', 985, 390, S, play('hare-play')),
  cell('view-front', 205, 765, S, viewFront('hare-front')),
  cell('view-34', 600, 765, S, view34('hare-34')),
  cell('view-side', 985, 765, S, viewSide('hare-side')),
  cell('expression-friendly', 205, 1010, 1, head('hare-friendly', { t: [0, 0], s: 1.5 })),
  cell('expression-happy', 600, 1010, 1, head('hare-happy', { t: [0, 0], s: 1.5, face: 'happy' })),
  cell('expression-curious', 985, 1010, 1, head('hare-curious', { t: [0, 0], s: 1.5, rot: 7, face: 'curious', ears: { near: -4, flap: -14 } })),
];
/** Same paths, written with relative curves and without spare characters, to stay within the size budget. */
const tidy = (s) => s.replace(/ d="(M[^"]+)"/g, (_, d) => {
  let at = [0, 0];
  const num = (n) => String(r(n)).replace(/^(-?)0\./, '$1.');
  const out = d.replace(/([MC])([^MCZ]+)/g, (__, c, args) => {
    const n = args.match(/-?[\d.]+/g).map(Number), from = at;
    at = n.slice(-2);
    return c === 'M' ? `M${num(n[0])} ${num(n[1])}` : `c${n.map((v, i) => num(v - from[i % 2])).join(' ')}`;
  });
  return ` d="${out.replace(/ -/g, '-').replace(/(\.\d) (?=\.)/g, '$1')}"`;
});
writeFileSync(OUT, tidy(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- Model sheet: Hare. Top: poses greet, sit, play. Middle: front, 3/4, side. Bottom: friendly, happy, curious. -->
<defs>
${DEFS.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="${COL.bg}"/></g>
<g id="subject">
${sub.join('\n')}
</g>
</svg>
`));
