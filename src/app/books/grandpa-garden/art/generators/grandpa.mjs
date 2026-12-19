// Builds characters/grandpa.svg (grandpa's model sheet) and exports grandpaPose() and grandpaHand() for page generators.
// Run: node src/app/books/grandpa-garden/art/generators/grandpa.mjs [out.svg]
//
// Grandpa is drawn facing right (three-quarter view), lit from the upper left. `facing: 'left'` mirrors the
// geometry before it is shaded, so the light stays on the upper left. Origin: at the feet, on the ground.
// All helpers (forms, strokes, wax) come from crayon.mjs; colours from palette.mjs.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C } from './palette.mjs';
import { Crayon, r, rng, smooth, tube, windTubeWay, waxFilter, paperDefs, paper } from './crayon.mjs';

const OUT = process.argv[2] ?? new URL('../characters/grandpa.svg', import.meta.url);
const DEG = Math.PI / 180;

// ---------- small geometry helpers (local to grandpa) ----------
const rot = ([x, y], a, [cx, cy] = [0, 0]) => {
  const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
const add = ([x, y], [dx, dy]) => [x + dx, y + dy];
const lerp = ([x0, y0], [x1, y1], t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
const unit = ([x0, y0], [x1, y1]) => {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  return [(x1 - x0) / l, (y1 - y0) / l];
};
/** Points of a hand-drawn oval (rotated by `rotate` degrees), to be mapped before smoothing. */
function oval(cx, cy, rx, ry, { n = 8, wobble = 0.04, seed = 1, rotate = 0 } = {}) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rand() * 2 - 1) * wobble;
    pts.push(rot([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k], rotate, [cx, cy]));
  }
  return pts;
}
const open = (pts) => smooth(pts, { closed: false });

// ---------- materials ----------
const S = {
  skin: { fill: C.skin, shade: C.skinShade, light: C.skinLight, line: C.skinLine, lw: 2.4, depth: 7, shadeOpacity: 0.5 },
  nose: { fill: C.nose, shade: C.skinShade, line: C.skinLine, lw: 2.2, depth: 6, shadeOpacity: 0.5 },
  white: { fill: C.white, shade: C.whiteShade, line: C.whiteLine, lw: 2.2, depth: 6, shadeOpacity: 0.6, texOpacity: 0.3 },
  straw: { fill: C.straw, shade: C.strawShade, light: C.strawLight, line: C.strawLine, lw: 2.4, depth: 9 },
  band: { fill: C.red, shade: C.grandpaShirtShade, line: C.grandpaShirtLine, lw: 2.2, depth: 5, texOpacity: 0.25 },
  shirt: { fill: C.grandpaShirt, shade: C.grandpaShirtShade, light: C.grandpaShirtLight, line: C.grandpaShirtLine, lw: 2.6, depth: 10, shadeOpacity: 0.45 },
  denim: { fill: C.denim, shade: C.denimShade, light: C.denimLight, line: C.denimLine, lw: 2.6, depth: 9 },
  boot: { fill: C.brown, shade: C.brownShade, line: C.brownLine, lw: 2.6, depth: 7 },
};

// ---------- poses and expressions ----------
// Arm joints are in pose space (after `drop`, before `lean`). tilt: head rotation (negative looks up);
// lean: upper body rotation around the hips (negative leans back); drop: how far the upper body sits lower.
// hand: open | mitt | pinch; angle: direction of the fingers in degrees clockwise from straight up;
// thumb: 1 or -1, the side of the thumb in the hand's own frame; front: forearm and hand pass in front of the body.
const POSES = {
  wave: {
    expr: 'smile', tilt: 6, lean: 2.5, drop: 0, legs: 'stand',
    near: { shoulder: [-24, -284], elbow: [-34, -222], wrist: [-26, -166], hand: 'mitt', angle: 184, thumb: -1 },
    far: { shoulder: [32, -284], elbow: [88, -286], wrist: [122, -326], hand: 'open', angle: 22, thumb: -1 },
  },
  'look-up': {
    expr: 'proud', tilt: -20, lean: -5, drop: 0, legs: 'stand',
    near: { shoulder: [-24, -284], elbow: [-58, -228], wrist: [-34, -192], hand: 'mitt', angle: 100, thumb: 1, behind: true },
    far: null,
  },
  sit: {
    expr: 'chewing', tilt: 3, lean: 0, drop: 42, legs: 'sit',
    near: { shoulder: [-24, -242], elbow: [-20, -178], wrist: [32, -142], hand: 'mitt', angle: 118, thumb: 1 },
    far: { shoulder: [32, -242], elbow: [74, -182], wrist: [90, -226], hand: 'mitt', angle: -28, thumb: -1, front: true, seed: true },
  },
};

// eyes: crinkle (happy arcs) | open | closed (content, lids down); look: pupil offset; brow: lift;
// stache: lift of the moustache ends; skew: near end up, far end down; mouth: smile | open | chew.
const EXPRESSIONS = {
  smile: { eyes: 'crinkle', look: [0, 0], brow: 0, stache: 5, skew: 0, mouth: 'smile', tilt: 5 },
  proud: { eyes: 'open', look: [1.2, -1.6], brow: 4, stache: 4, skew: 0, mouth: 'open', tilt: -14 },
  chewing: { eyes: 'closed', look: [0, 0], brow: -1, stache: 2, skew: 3, mouth: 'chew', tilt: 4 },
};

// ---------- hands (fingers along -y, wrist at the origin, thumb on the +x side when thumb = 1) ----------
function fingerPts([bx, by], a, L, w) {
  const u = [Math.sin(a * DEG), -Math.cos(a * DEG)];
  const n = [Math.cos(a * DEG), Math.sin(a * DEG)];
  const at = (t, k) => [bx + u[0] * L * t + n[0] * w * k, by + u[1] * L * t + n[1] * w * k];
  // a little narrower towards the tip, so the fingers taper instead of ending in round sausages
  return { l0: at(0, -0.5), l1: at(0.62, -0.43), tip: at(1, 0), r1: at(0.62, 0.41), r0: at(0, 0.5) };
}

function handShape(type) {
  if (type === 'open') {
    const fs = [
      fingerPts([-9.4, -19], -16, 12, 6.4),
      fingerPts([-3.2, -21], -5, 15, 7),
      fingerPts([3.3, -21.4], 5, 16, 7.2),
      fingerPts([9.6, -19.6], 14, 14, 7),
    ];
    const t = fingerPts([10.5, -6], 60, 13, 8.4);
    const pts = [[-10, 1], [-13, -10], fs[0].l0, fs[0].l1, fs[0].tip, fs[0].r1];
    for (let i = 1; i < fs.length; i++) {
      pts.push(add(lerp(fs[i - 1].r0, fs[i].l0, 0.5), [0, 2]), fs[i].l1, fs[i].tip, fs[i].r1);
    }
    pts.push(fs[3].r0, [13.5, -13.5], t.l1, t.tip, t.r1, t.r0, [10, 1]);
    // the crease round the ball of the thumb
    return { outline: pts, lines: [[[2.5, -17], [3.5, -10], [6.5, -3.5]]] };
  }
  if (type === 'mitt') {
    return {
      outline: [[-10, 1], [-12.5, -12], [-13, -25], [-10, -34], [-3, -39], [4, -37.5], [8, -31], [8.5, -24], [12.5, -21], [15, -14], [13, -6], [10, 1]],
      lines: [[[-7, -24], [-6, -30], [-4.5, -36]], [[-1, -23], [0, -29], [1.5, -35]], [[8, -23], [9.5, -15], [9, -8]]],
      seed: [11, -27],
    };
  }
  // pinch (close-ups): the back of the hand with the last three fingers curled under, the index finger bending
  // down to meet the thumb, a small gap between them. u runs along the hand, v across it (+v: the thumb side).
  const k = 0.66;
  const P = (pts) => pts.map(([u, v]) => [v * k, -u * k]);
  return {
    before: [{ pts: P([[23, -4], [37, 0], [45.5, 6], [49, 12.5]]), w: [10.5, 9, 8, 7].map((x) => x * k) }],
    outline: P([[-1, -10], [13, -15], [25, -15.5], [33, -13], [38.5, -7.5], [38.5, -1.5], [34.5, 2.5], [29, 7], [24, 11], [14, 12.5], [-1, 10.5]]),
    after: [{ pts: P([[5, 9], [21, 15.5], [35, 17.5], [45, 16.5]]), w: [14, 11.5, 9.5, 8].map((x) => x * k) }],
    // curled fingers, the knuckle edge over the index finger, the thumb's edge in front of the palm
    lines: [
      P([[25, -15], [32, -10.5], [34.5, -4.5]]), P([[22.5, -9], [28.5, -5], [30, 0.5]]), P([[12, -12], [17, -7]]),
      P([[38.6, -3.5], [37, 0.5], [33.5, 3.5], [30.5, 6]]), P([[13, 7.6], [21, 9.9], [28, 11.6]]),
    ],
    nails: [P([[47.5, 11.6], [50.5, 9.5], [52.6, 13], [50, 15.4]]), P([[43.4, 19.6], [47.6, 18.6], [49.5, 20], [45, 21.4]])],
    seed: P([[48, 14.5]])[0],
  };
}

/** A striped teardrop sunflower seed, `len` long, pointing along `a` (degrees clockwise from up). */
function seedShape([x, y], a, len) {
  const w = len * 0.58;
  const body = [[0, -len / 2], [w * 0.36, -len * 0.3], [w / 2, len * 0.12], [w * 0.3, len * 0.42], [0, len / 2], [-w * 0.3, len * 0.42], [-w / 2, len * 0.12], [-w * 0.36, -len * 0.3]];
  const stripe = (s) => [[s * w * 0.12, -len * 0.36], [s * w * 0.22, 0], [s * w * 0.14, len * 0.38]];
  const m = (pts) => pts.map((p) => add(rot(p, a), [x, y]));
  return (
    `<path d="${smooth(m(body), { tension: 0.9 })}" fill="${C.seed}" stroke="${C.seed}" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="${open(m(stripe(-1)))}${open(m(stripe(1)))}" fill="none" stroke="${C.seedLight}" stroke-width="${r(Math.max(1, len * 0.07))}" stroke-linecap="round" opacity="0.9"/>`
  );
}

/**
 * Draws one hand around `wrist`, fingers pointing along `angle`. `map` takes the placed points to the drawing
 * (lean, mirror). `size` scales the hand; at 2 and above it is a close-up with more shading, nails and the
 * book's normal stroke scale.
 */
function drawHand(c, type, { wrist, angle, thumb = 1, size = 1, map, seed = false, forearm = '', look: lookIn = null, extra: extraIn = '' }) {
  const h = handShape(type);
  const place = (pts) => pts.map(([x, y]) => map(add(rot([x * thumb * size, y * size], angle), wrist)));
  const big = size >= 2;
  const seedLen = big ? 6 * size : 9;
  const look = lookIn ?? (big
    ? { ...S.skin, depth: 7 * Math.min(size, 2.2), lightDepth: 12 }
    : { ...S.skin, depth: 5, light: null });
  // light pencil lines for the fingers and creases inside the one silhouette
  const lineW = big ? 1.9 : 1.2;
  const lines = h.lines.map((l) => c.line(open(place(l)), C.skinLine, lineW, ' opacity="0.6"')).join('');
  const nails = big && h.nails
    ? h.nails.map((n) => `<path d="${smooth(place(n))}" fill="${C.skinLight}" opacity="0.8"/>${c.line(open(place(n).slice(1, 3)), C.skinLine, 1.3, ' opacity="0.45"')}`).join('')
    : '';
  // the forearm, the hand and its fingers and thumb are one form with one outline (merged), no doll joints
  const parts = [...(h.before ?? []), ...(h.after ?? [])].map(({ pts, w }) => tube(place(pts), w.map((x) => x * size)));
  const d = forearm + parts.join('') + smooth(windTubeWay(place(h.outline)), { tension: 0.85 });
  const out = [c.form(d, { ...look, merged: true, extra: extraIn + lines + nails })];
  if (seed && h.seed) {
    const [sx, sy] = place([h.seed])[0];
    out.push(seedShape([sx, sy], angle + 60, seedLen));
  }
  return out.join('');
}

// ---------- the figure ----------
function mappers(p, mirror) {
  const M = mirror ? ([x, y]) => [-x, y] : (pt) => pt;
  const hip = [0, -150 + p.drop];
  const lean = (pt) => rot(pt, p.lean, hip);
  const pivot = [2, -306];
  return {
    M,
    T: (pt) => M(lean(add(pt, [0, p.drop]))), // torso, designed standing
    A: (pt) => M(lean(pt)), // arms, in pose space
    L: M, // legs and feet
    H: (pt) => M(lean(add(rot(pt, p.tilt, pivot), [0, p.drop]))), // head, designed standing
  };
}
const mapAll = (f, pts) => pts.map(f);

function arm(c, spec, A, part) {
  const { shoulder: s, elbow: e, wrist: w } = spec;
  const d = unit(s, e);
  const roll = lerp(s, e, 0.74);
  const out = [];
  if (part !== 'lower') {
    out.push(c.form(tube(mapAll(A, [s, lerp(s, e, 0.4), roll]), [37, 33]), { ...S.shirt, depth: 8 }));
  }
  if (part !== 'upper') {
    // forearm and hand: one form, the wrist narrowing a little and flowing into the hand
    const forearm = tube(mapAll(A, [add(roll, [d[0] * 3, d[1] * 3]), e, lerp(e, w, 0.5), w]), [25, 24, 21, 18.5]);
    out.push(drawHand(c, spec.hand, { wrist: w, angle: spec.angle, thumb: spec.thumb, size: 1.12, map: A, seed: spec.seed, forearm, look: { ...S.skin, light: null, depth: 6 } }));
  }
  if (part !== 'lower') {
    // the rolled-up cuff, a short fat roll across the arm
    const a0 = add(roll, [-d[0] * 6, -d[1] * 6]);
    const a1 = add(roll, [d[0] * 6, d[1] * 6]);
    out.push(c.form(tube(mapAll(A, [a0, a1]), 39, { capStart: 0.3, capEnd: 0.3 }), { ...S.shirt, depth: 5, light: null,
      extra: c.line(open(mapAll(A, [add(roll, [d[1] * 15, -d[0] * 15]), add(roll, [d[0] * 1.5, d[1] * 1.5]), add(roll, [-d[1] * 15, d[0] * 15])])), C.grandpaShirtLine, 1.5, ' opacity="0.6"') }));
  }
  return out.join('');
}

function boot(c, L, [ox, oy]) {
  const pts = [[-15, -34], [19, -36], [23, -22], [38, -17], [50, -9], [50, -1], [44, 1.5], [-14, 1.5], [-18, -14]].map((q) => add(q, [ox, oy]));
  const sole = [[-15, -3], [16, -3.5], [48, -4]].map((q) => add(q, [ox, oy]));
  const lace = [[6, -31], [11, -26], [6, -22]].map((q) => add(q, [ox, oy]));
  return c.form(smooth(mapAll(L, pts), { tension: 0.75 }), {
    ...S.boot, extra: c.line(open(mapAll(L, sole)), C.brownLine, 2.4, ' opacity="0.8"') + c.line(open(mapAll(L, lace)), C.brownShade, 1.6),
  });
}

function legs(c, kind, L) {
  const hem = (a, b) => c.line(open(mapAll(L, [a, lerp(a, b, 0.5), b])), C.denimLight, 2, ' opacity="0.8"');
  if (kind === 'stand') {
    const far = boot(c, L, [-31, -3]) +
      c.form(tube(mapAll(L, [[-20, -165], [-22, -92], [-22, -30]]), [44, 39, 36]), { ...S.denim, extra: hem([-40, -42], [-4, -40]) });
    const near = boot(c, L, [2, 0]) +
      c.form(tube(mapAll(L, [[10, -165], [14, -94], [13, -27]]), [46, 41, 38]), { ...S.denim, extra: hem([-5, -38], [31, -37]) });
    return { far, near };
  }
  // sitting on a bench with its seat top at y = -110: thighs forward, shins down
  const far = boot(c, L, [36, -3]) +
    c.form(tube(mapAll(L, [[-24, -132], [12, -134], [40, -130], [48, -112], [48, -70], [48, -30]]), [44, 42, 40, 38, 37, 35]), { ...S.denim, extra: hem([31, -40], [64, -40]) });
  const near = boot(c, L, [50, 0]) +
    c.form(tube(mapAll(L, [[-10, -126], [28, -126], [56, -120], [64, -100], [63, -64], [62, -27]]), [48, 46, 43, 40, 39, 37]), { ...S.denim, extra: hem([44, -38], [80, -37]) });
  return { far, near };
}

function torso(c, T) {
  const body = [[-6, -309], [-30, -302], [-45, -284], [-51, -252], [-50, -212], [-45, -174], [-36, -151], [-2, -146], [26, -150], [50, -165], [63, -194], [64, -226], [55, -260], [38, -292], [16, -307]];
  const bib = [[-13, -269], [45, -268], [56, -247], [64, -218], [63, -192], [51, -164], [27, -148], [-2, -144], [-37, -149], [-46, -173], [-51, -206], [-18, -211]];
  const pocket = [[3, -253], [35, -252], [34, -229], [19, -226], [4, -229]];
  const out = [];
  out.push(c.form(smooth(mapAll(T, body), { tension: 0.85 }), S.shirt));
  // collar: two soft points at the throat
  out.push(c.form(smooth(mapAll(T, [[-14, -310], [2, -303], [18, -307], [24, -298], [12, -290], [3, -297], [-6, -292], [-16, -300]]), { tension: 0.7 }), { ...S.shirt, depth: 4, light: null }));
  out.push(
    c.form(smooth(mapAll(T, bib), { tension: 0.55 }), {
      ...S.denim, lightDepth: 14,
      extra: c.line(open(mapAll(T, [[6, -249], [20, -248], [31, -248.5]])), C.denimLight, 1.6, ' stroke-dasharray="3 3" opacity="0.8"'),
    }),
  );
  out.push(`<path d="${smooth(mapAll(T, pocket), { tension: 0.5 })}" fill="${C.denimShade}" fill-opacity="0.35" stroke="${C.denimLine}" stroke-width="2" stroke-linejoin="round"/>`);
  // straps over the shoulders, with buttons
  out.push(c.form(tube(mapAll(T, [[-8, -266], [-14, -288], [-24, -305]]), [12, 11]) + tube(mapAll(T, [[40, -266], [34, -288], [24, -304]]), [11, 10]), { ...S.denim, light: null, depth: 4 }));
  const btn = (x, y) => smooth(mapAll(T, oval(x, y, 3.6, 3.4, { n: 6, seed: Math.round(x) })));
  out.push(`<path d="${btn(-8, -263)}${btn(40, -263)}" fill="${C.strawLight}" stroke="${C.strawLine}" stroke-width="1.5"/>`);
  return out.join('');
}

function head(c, H, ex) {
  const out = [];
  const headPts = [[-40, -350], [-37, -377], [-12, -395], [22, -393], [42, -378], [47, -357], [48, -336], [46, -318], [34, -303], [20, -297], [19, -286], [-14, -286], [-15, -300], [-30, -316], [-38, -333]];
  // the brim's shadow across the forehead
  const brimShadow = smooth(mapAll(H, [[-46, -378], [52, -376], [50, -366], [20, -362], [-10, -363], [-46, -366]]), { tension: 0.6 });
  out.push(c.form(smooth(mapAll(H, headPts)), { ...S.skin, depth: 10, under: `<path d="${brimShadow}" fill="${C.skinShade}" opacity="0.45"/>` }));
  // ear
  out.push(c.form(smooth(mapAll(H, [[-28, -350], [-17, -352], [-13, -340], [-16, -328], [-25, -327], [-30, -337]])), {
    ...S.skin, depth: 4, light: null, extra: c.line(open(mapAll(H, [[-19, -345], [-24, -340], [-20, -334]])), C.skinLine, 1.6),
  }));
  // white tufts of hair at the back and the far temple
  const tufts =
    smooth(mapAll(H, [[-24, -379], [-41, -381], [-51, -369], [-47, -360], [-52, -349], [-44, -337], [-35, -341], [-33, -351], [-27, -357], [-31, -366]]), { tension: 0.9 }) +
    smooth(mapAll(H, [[33, -380], [45, -380], [49, -371], [44, -363], [40, -369], [34, -372]]), { tension: 0.9 });
  const b = ex.brow;
  const brows =
    smooth(mapAll(H, [[1, -368 - b * 0.6], [9, -373 - b], [21, -372 - b], [22.5, -367 - b], [12, -367 - b], [3, -364 - b * 0.6]]), { tension: 0.85 }) +
    smooth(mapAll(H, [[31, -369 - b], [40, -372 - b], [48, -369 - b * 0.6], [46, -365 - b * 0.6], [36, -366 - b]]), { tension: 0.85 });
  out.push(c.form(tufts + brows, { ...S.white, lw: 2, extra: c.line(open(mapAll(H, [[-44, -366], [-39, -360], [-42, -352]])), C.whiteLine, 1.4, ' opacity="0.7"') }));

  // cheeks
  const cheekLift = ex.mouth === 'chew' ? 1.4 : 1;
  out.push(`<path d="${smooth(mapAll(H, oval(13, -333, 9 * cheekLift, 6 * cheekLift, { n: 7, seed: 4 })))}" fill="${C.cheek}" opacity="0.55"/>`);
  // eyes behind the glasses
  const eyes = [[12 + ex.look[0], -353 + ex.look[1], 3.6, 4.8], [38.5 + ex.look[0] * 0.8, -353 + ex.look[1], 3, 4.4]];
  for (const [x, y, rx, ry] of eyes) {
    if (ex.eyes === 'open') {
      const [gx, gy] = H([x, y]);
      out.push(`<path d="${smooth(mapAll(H, oval(x, y, rx, ry, { n: 7, seed: Math.round(x) })))}" fill="${C.eye}"/>`);
      out.push(`<path d="${smooth(oval(gx - rx * 0.35, gy - ry * 0.4, rx * 0.4, ry * 0.3, { n: 6, seed: 2 }))}" fill="${C.glint}"/>`);
    } else if (ex.eyes === 'crinkle') {
      out.push(`<path d="${smooth(mapAll(H, [[x - rx * 1.3, y + 1.5], [x, y - ry * 0.7], [x + rx * 1.3, y + 1.5], [x, y - ry * 0.1]]), { tension: 0.8 })}" fill="${C.eye}"/>`);
    } else {
      out.push(c.line(open(mapAll(H, [[x - rx * 1.3, y - 0.5], [x, y + ry * 0.5], [x + rx * 1.3, y - 0.5]])), C.eye, 2.2));
    }
  }
  if (ex.eyes !== 'open') {
    // smile creases at the outer corner of the near eye
    out.push(c.line(open(mapAll(H, [[-1, -357], [-4, -354], [-1, -351]])), C.skinLine, 1.3, ' opacity="0.7"'));
  }
  // round glasses: rims, bridge, the arm back to the ear, a glint on each lens
  const rim = (x, y, rx, ry, seed) => smooth(mapAll(H, oval(x, y, rx, ry, { n: 10, wobble: 0.015, seed })));
  out.push(
    `<path d="${rim(12, -354, 11.5, 11.5, 3)}${rim(38.5, -354, 8.5, 10.5, 5)}" fill="${C.paper}" fill-opacity="0.12" stroke="${C.frame}" stroke-width="2.4"/>` +
      c.line(open(mapAll(H, [[23.3, -356], [26.5, -358.5], [30, -356]])), C.frame, 2.2) +
      c.line(open(mapAll(H, [[0.6, -356], [-8, -352], [-17, -345]])), C.frame, 2.2) +
      c.line(open(mapAll(H, [[4, -359], [6.5, -362.5], [10.5, -364]])), C.glint, 1.6, ' opacity="0.85"') +
      c.line(open(mapAll(H, [[32.5, -359], [34.5, -362], [37, -363.5]])), C.glint, 1.4, ' opacity="0.85"'),
  );
  // mouth, under the moustache
  if (ex.mouth === 'smile') {
    out.push(`<path d="${smooth(mapAll(H, [[15, -309], [40, -310], [35, -300], [27, -297.5], [19, -300]]), { tension: 0.8 })}" fill="${C.mouth}"/>`);
    out.push(`<path d="${smooth(mapAll(H, [[21, -301], [29, -303], [34, -301], [28, -298.5]]))}" fill="${C.tongue}"/>`);
  } else if (ex.mouth === 'open') {
    out.push(`<path d="${smooth(mapAll(H, [[19, -310], [36, -310], [34, -299], [27, -295.5], [21, -299]]), { tension: 0.9 })}" fill="${C.mouth}"/>`);
    out.push(`<path d="${smooth(mapAll(H, [[23, -300], [29, -302], [33, -300], [28, -297]]))}" fill="${C.tongue}"/>`);
  } else {
    out.push(c.line(open(mapAll(H, [[17, -304], [26, -301], [35, -304.5]])), C.mouth, 2.2));
    // the chewing cheek, puffed on the near side
    out.push(c.line(open(mapAll(H, [[2, -323], [5, -316], [10, -311]])), C.skinLine, 1.4, ' opacity="0.7"'));
  }
  // big white moustache: a soft wave from under the nose out to two curling ends
  const L = ex.stache + ex.skew;
  const R = ex.stache - ex.skew;
  out.push(
    c.form(
      smooth(mapAll(H, [
        [24, -331], [11, -330], [0, -326], [-7, -320 - L * 0.5], [-11, -314 - L], [-5, -312 - L * 0.8], [3, -310 - L * 0.4], [13, -306], [26, -308], [37, -306], [49, -309 - R * 0.4], [58, -312 - R * 0.8], [63, -317 - R], [59, -323 - R * 0.5], [50, -329], [38, -331],
      ]), { tension: 0.85 }),
      { ...S.white, depth: 6, extra: c.line(open(mapAll(H, [[26, -326], [24, -318], [26, -311]])), C.whiteLine, 1.4, ' opacity="0.6"') + c.line(open(mapAll(H, [[12, -324], [6, -318]])), C.whiteShade, 1.4) },
    ),
  );
  // round rosy nose, over the moustache top
  out.push(c.form(smooth(mapAll(H, oval(43, -337, 11.5, 10, { n: 8, wobble: 0.05, seed: 6, rotate: -10 }))), S.nose));

  // straw hat: crown, red band, wide brim
  const weave = (y) => c.line(open(mapAll(H, [[-33, y], [6, y - 2.5], [45, y]])), C.strawShade, 1.4, ' opacity="0.6"');
  out.push(c.form(smooth(mapAll(H, [[-37, -380], [-39, -403], [-31, -422], [-8, -431], [22, -430], [42, -422], [49, -402], [49, -380]]), { tension: 0.75 }), {
    ...S.straw, extra: weave(-404) + weave(-417),
  }));
  out.push(c.form(smooth(mapAll(H, [[-38.5, -382], [6, -380], [50, -382], [50.5, -395], [6, -393], [-39, -397]]), { tension: 0.5 }), S.band));
  out.push(c.form(smooth(mapAll(H, [[-75, -384], [-40, -388], [10, -388], [60, -387], [93, -383], [99, -376], [84, -369], [44, -365], [2, -366], [-42, -369], [-72, -376]]), { tension: 0.8 }), {
    ...S.straw, depth: 7, lightDepth: 6, extra: c.line(open(mapAll(H, [[-62, -378], [-10, -374], [40, -373], [86, -377]])), C.strawShade, 1.4, ' opacity="0.6"'),
  }));
  return out.join('');
}

/** One grandpa drawing around its origin (feet on the ground). Returns the body markup; defs go into `c`. */
function drawOpa(c, id, p, ex, mirror) {
  const { T, A, L, H, M } = mappers(p, mirror);
  const { far: farLeg, near: nearLeg } = legs(c, p.legs, L);
  const parts = [];
  if (p.far) parts.push(arm(c, p.far, A, p.far.front ? 'upper' : 'all'));
  parts.push(farLeg);
  if (p.legs === 'sit') parts.push(torso(c, T), nearLeg);
  else parts.push(nearLeg);
  if (p.near?.behind) parts.push(arm(c, p.near, A, 'lower'));
  if (p.legs !== 'sit') parts.push(torso(c, T));
  parts.push(`<g id="${id}-head">${head(c, H, ex)}</g>`);
  if (p.far?.front) parts.push(arm(c, p.far, A, 'lower'));
  if (p.near) parts.push(arm(c, p.near, A, p.near.behind ? 'upper' : 'all'));
  const [cx] = M([p.legs === 'sit' ? 30 : 4, 0]);
  const contact = c.contact(cx, 1, p.legs === 'sit' ? 58 : 52, 7, C.contact, 0.5);
  return `${contact}<g filter="url(#${id}-wax)">${parts.join('')}</g>`;
}

const WAX = { wobble: 1.6, tooth: 0.4, seed: 5 };

/**
 * A pose as a group, origin at the feet. grandpaPose('wave'), grandpaPose('sit', { expression: 'smile', facing: 'left' }).
 * Without `crayon` the group is self-contained (its own <defs>); with a page's Crayon, defs go into it.
 * Place it with a wrapping <g transform="translate(x y) scale(s)">.
 */
export function grandpaPose(name, { expression, facing, id, crayon } = {}) {
  const p = POSES[name];
  if (!p) throw new Error(`Unknown grandpa pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  const exName = expression ?? p.expr;
  const ex = EXPRESSIONS[exName];
  if (!ex) throw new Error(`Unknown grandpa expression "${exName}". Known: ${Object.keys(EXPRESSIONS).join(', ')}`);
  if (facing && facing !== 'left' && facing !== 'right') throw new Error(`facing must be "left" or "right", not "${facing}"`);
  const gid = id ?? `grandpa-${name}${expression ? `-${expression}` : ''}${facing ? `-${facing}` : ''}`;
  const c = crayon ?? new Crayon(gid);
  c.defs.push(waxFilter(`${gid}-wax`, { region: [-170, -480, 340, 500], ...WAX }));
  const body = drawOpa(c, gid, p, ex, facing === 'left');
  return crayon ? `<g id="${gid}">${body}</g>` : `<g id="${gid}"><defs>${c.defs.join('')}</defs>${body}</g>`;
}

/**
 * Grandpa's hand at close-up size, for page 2: forearm and rolled sleeve reaching in from the upper right, thumb and
 * index finger placing a seed. Origin: the seed. `size` is the drawing scale (4: the hand is about 150 long);
 * draw it at the size the page needs instead of scaling the group, so the strokes keep the book's scale.
 * `angle`: direction of the fingers (degrees clockwise from up; 225 = down-left). `seed: false` leaves the seed out.
 */
export function grandpaHand(name = 'place', { facing, id, crayon, size = 4, angle = 222, seed = true } = {}) {
  if (name !== 'place') throw new Error(`Unknown grandpa hand "${name}". Known: place`);
  const gid = id ?? `grandpa-hand-${name}${facing ? `-${facing}` : ''}`;
  const c = crayon ?? new Crayon(gid);
  const M = facing === 'left' ? ([x, y]) => [-x, y] : (pt) => pt;
  const h = handShape('pinch');
  // put the seed on the origin: wrist = -(seed point, rotated and scaled)
  const s0 = rot([h.seed[0] * -1 * size, h.seed[1] * size], angle);
  const wrist = [-s0[0], -s0[1]];
  const back = [-Math.sin(angle * DEG), Math.cos(angle * DEG)]; // from the wrist back along the forearm
  const at = (k) => add(wrist, [back[0] * k * size, back[1] * k * size]);
  const nrm = [-back[1], back[0]];
  const parts = [];
  // sleeve (off the page edge), forearm, rolled cuff, hand
  parts.push(c.form(tube(mapAll(M, [at(46), at(92)]), 36 * size * 0.62, { capEnd: 0.2 }), { ...S.shirt, depth: 16, lightDepth: 14 }));
  // forearm and hand: one form with one outline; the rolled cuff overlaps the top of the forearm
  const forearm = tube(mapAll(M, [at(-2), at(22), at(50)]), [19 * size * 0.62 + 4, 22 * size * 0.62, 24 * size * 0.62]);
  parts.push(drawHand(c, 'pinch', { wrist, angle, thumb: -1, size, map: M, seed, forearm,
    look: { ...S.skin, depth: 14, lightDepth: 14 },
    extra: c.line(open(mapAll(M, [at(6), add(at(16), [nrm[0] * 6, nrm[1] * 6])])), C.skinLine, 1.6, ' opacity="0.4"') }));
  const roll = (k, w) => add(at(k), [nrm[0] * w, nrm[1] * w]);
  parts.push(c.form(tube(mapAll(M, [at(42), at(52)]), 40 * size * 0.62, { capStart: 0.3, capEnd: 0.3 }), { ...S.shirt, depth: 12, lightDepth: 10,
    extra: c.line(open(mapAll(M, [roll(47, 11 * size * 0.62), roll(48, 0), roll(47, -11 * size * 0.62)])), C.grandpaShirtLine, 1.8, ' opacity="0.6"') }));
  c.defs.push(waxFilter(`${gid}-wax`, { region: [-130 * size, -130 * size, 260 * size, 260 * size], ...WAX }));
  const body = `<g filter="url(#${gid}-wax)">${parts.join('')}</g>`;
  return crayon ? `<g id="${gid}">${body}</g>` : `<g id="${gid}"><defs>${c.defs.join('')}</defs>${body}</g>`;
}

/** Where a pose's head sits (pose space), for the sheet's close-ups. */
function headCentre(name) {
  return mappers(POSES[name], false).H([4, -350]);
}

/** Context bench for the sheet (pages draw their own): seat top at y = -110. */
function bench(x, y) {
  const plank = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}L${x1} ${y0 - 1}L${x1} ${y1}L${x0} ${y1 + 1}Z" fill="${C.wood}" stroke="${C.woodLine}" stroke-width="2" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y})" opacity="0.8">${plank(-74, -110, -62, 0)}${plank(96, -110, 108, 0)}${plank(-92, -116, 126, -98)}${plank(-86, -200, 120, -184)}${plank(-80, -184, -68, -116)}${plank(102, -184, 114, -116)}</g>`;
}

// ---------- the model sheet (only when run directly) ----------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1500, Hh = 980;
  const c = new Crayon('grandpa');
  const groups = [];
  const poseAt = { wave: [170, 940], 'look-up': [500, 940], sit: [800, 940] };
  for (const [name, [x, y]] of Object.entries(poseAt)) {
    groups.push(grandpaPose(name, { id: `pose-${name}`, crayon: c }).replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(${x} ${y})">`));
  }
  // expressions: close-ups of the pose heads (each pose shows its own expression), so the sheet stays small
  const exprAt = { smile: ['wave', 180, 230], proud: ['look-up', 470, 230], chewing: ['sit', 760, 230] };
  for (const [name, [pose, x, y]] of Object.entries(exprAt)) {
    const [hx, hy] = headCentre(pose);
    groups.push(`<g id="expression-${name}" transform="translate(${x} ${y}) scale(1.5) translate(${r(-hx)} ${r(-hy)})"><use href="#pose-${pose}-head" filter="url(#expression-${name}-wax)"/></g>`);
    c.defs.push(waxFilter(`expression-${name}-wax`, { region: [r(hx - 120), r(hy - 110), 240, 200], ...WAX }));
  }
  groups.push(grandpaHand('place', { id: 'hand-place', crayon: c }).replace(/^<g id="([^"]+)">/, `<g id="$1" transform="translate(1150 700)">`));
  const sheetDefs = [...c.defs, ...paperDefs('paper')];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}">
<!-- Grandpa model sheet. Poses: origin at the feet (0,0), facing right, light from the upper left; seat top of the bench at y=-110. Expressions: head close-ups at 1.4. Hand: page 2 close-up at real size, origin at the seed. -->
<defs>
${sheetDefs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${Hh}" fill="${C.paper}"/>${bench(800, 940)}</g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture">${[0, 600, 1200].flatMap((x) => [0, 800].map((y) => `<g transform="translate(${x} ${y})">${paper('paper')}</g>`)).join('')}</g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
