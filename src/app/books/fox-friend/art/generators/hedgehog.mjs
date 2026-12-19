// Generator for characters/hedgehog.svg (Vos zoekt een vriendje). Run: node hedgehog-gen.mjs <out.svg>
import { writeFileSync } from 'node:fs';

const OUT = process.argv[2] ?? new URL('../characters/hedgehog.svg', import.meta.url);
const C = {
  dark: '#5c4a58', base: '#8a6f5e', light: '#ad8f78', tip: '#d8bf9e',
  face: '#e9d3b8', faceSh: '#c7adab', toe: '#3d2b35', eye: '#2e2a38', hi: '#fbf4e6', blush: '#e48f8a',
  shadow: '#3a3350',
};
const r1 = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${r1(x)} ${r1(y)}`;

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ── curve helpers ───────────────────────────────────────────────────────────
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
          u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};
function chain(segs) { // segs: [[p0,p1,p2,p3], ...]
  return (u) => {
    const n = segs.length;
    const k = Math.min(n - 1, Math.floor(u * n));
    const t = u * n - k;
    return bez(...segs[k], t);
  };
}
const norm = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

// A tapered, slightly curved spike in a local frame (x along the spike), returned as absolute path data.
function spike(ox, oy, ang, L, w, bend) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const T = (x, y) => P(ox + x * ca - y * sa, oy + x * sa + y * ca);
  return `M${T(0, -w)} C${T(0.42 * L, -w * 1.05 + bend * 0.2)} ${T(0.78 * L, -0.3 * w + bend * 0.7)} ${T(L, bend)} ` +
    `C${T(0.74 * L, 0.32 * w + bend * 0.6)} ${T(0.38 * L, w * 1.02)} ${T(0, w)}Z`;
}

// A tuft: one main spike plus one or two smaller ones fanned beside it.
// Also returns the lit edge of the main spike tip (towards local -y), for the light-catching tips.
function tuft(rand, x, y, ang, L, w) {
  const bend = (rand() - 0.5) * w * 1.6;
  let d = spike(x, y, ang, L, w, bend);
  const n = rand() < 0.55 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const side = i === 0 ? (rand() < 0.5 ? -1 : 1) : -1 * (rand() < 0.5 ? -1 : 1);
    const off = side * w * (0.55 + rand() * 0.3);
    const ox = x - Math.sin(ang) * off, oy = y + Math.cos(ang) * off;
    d += spike(ox, oy, ang + side * (0.12 + rand() * 0.14), L * (0.58 + rand() * 0.25), w * 0.75, bend * 0.5);
  }
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const T = (u, v) => P(x + u * ca - v * sa, y + u * sa + v * ca);
  const tip = `M${T(0.42 * L, -0.92 * w + bend * 0.2)} C${T(0.62 * L, -0.72 * w + bend * 0.45)} ${T(0.84 * L, -0.24 * w + bend * 0.75)} ${T(L, bend)} ` +
    `C${T(0.8 * L, bend * 0.75)} ${T(0.62 * L, -0.25 * w + bend * 0.4)} ${T(0.45 * L, -0.5 * w + bend * 0.2)}Z`;
  return { d, tip };
}

const LIGHT = norm([0.6, -0.8]); // upper right

/**
 * Spine coat. line: chain whose outward normal is (tan.y, -tan.x); roots of the tufts.
 * rows: [{ inset, count, len, w, from, to, raiseK, back, dark }], raise: 0 = lying along the line, 1 = straight out.
 */
function spines({ seed, line, rows, raise, coatId }) {
  const rand = rng(seed);
  const all = [];
  rows.forEach((row, ri) => {
    for (let i = 0; i < row.count; i++) {
      const u = row.from + (row.to - row.from) * ((i + 0.5 + (rand() - 0.5) * 0.5) / row.count);
      const p = line(u);
      const q = line(Math.min(1, u + 0.01)), p0 = line(Math.max(0, u - 0.01));
      const tan = norm([q[0] - p0[0], q[1] - p0[1]]);
      const nrm = [tan[1], -tan[0]];
      const x = p[0] - nrm[0] * row.inset, y = p[1] - nrm[1] * row.inset;
      const rz = raise * (row.raiseK ?? 1), ts = row.back ? -1 : 1;
      const dir = norm([ts * tan[0] * (1 - rz) + nrm[0] * rz, ts * tan[1] * (1 - rz) + nrm[1] * rz]);
      const ang = Math.atan2(dir[1], dir[0]) + (rand() - 0.5) * 0.25;
      const L = row.len * (0.8 + rand() * 0.4) * (row.lenAt ? row.lenAt(u) : 1);
      const w = row.w * (0.85 + rand() * 0.3);
      // light score: facing the light, minus depth (inner rows a bit darker), plus noise
      const s = (row.dark ? -0.6 : 0) + (row.bias ?? 0) + nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1] - ri * 0.1 + (rand() - 0.5) * 0.45;
      all.push({ ri, u, s, shade: row.shade ?? ri > 0, ...tuft(rand, x, y, ang, L, w) });
    }
  });
  // outer rim first, then inner rows; within a row rear-to-front
  all.sort((a, b) => a.ri - b.ri || b.u - a.u);
  let out = "";
  for (const t of all) {
    const col = t.s > 0.45 ? C.light : t.s > -0.25 ? C.base : C.dark;
    // cast shadow of the tuft onto the coat (down-left, away from the light), clipped to the coat
    if (t.shade) out += `<path d="${shiftPath(t.d, -1.2, 1.5)}" fill="${C.dark}" opacity="0.4" clip-path="url(#${coatId})"/>`;
    out += `<path d="${t.d}" fill="${col}"/>`;
    if (t.s > 0.1) out += `<path d="${t.tip}" fill="${t.s > 0.45 ? C.tip : C.light}"/>`;
  }
  return out;
}

function shiftPath(d, dx, dy) {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, a, b) => P(+a + dx, +b + dy));
}

// evenodd crescent: shape minus itself shifted towards the light, clipped to the shape
function crescent(d, dx, dy, fill, clip, extra = '') {
  return `<path d="${d} ${shiftPath(d, dx, dy)}" fill-rule="evenodd" fill="${fill}" clip-path="url(#${clip})"${extra}/>`;
}

// ── poses ───────────────────────────────────────────────────────────────────
const defs = [];
function def(id, d) { defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`); }

function hedgehog(o) {
  const k = o.key;
  def(`${k}-coat`, o.coat);
  def(`${k}-face`, o.face);
  def(`${k}-body`, o.body);
  def(`${k}-legs`, o.legsNear);
  let s = '';
  if (o.contact) s += `<path d="${o.contact}" fill="url(#hedgehog-contact)"/>`;
  // far legs
  s += `<path d="${o.legsFar}" fill="${C.dark}"/>`;
  s += `<path d="${o.toesFar}" fill="${C.toe}"/>`;
  // underbody (belly fur)
  s += `<use href="#${k}-body" fill="${C.faceSh}"/>`;
  s += crescent(o.body, 3, -6, '#a98f92', `${k}-body-c`);
  // coat and spines
  s += `<use href="#${k}-coat" fill="${C.base}"/>`;
  s += crescent(o.coat, 3, -6, C.dark, `${k}-coat-c`);
  s += spines({ seed: o.seed, line: o.line, rows: o.rows, raise: o.raise, coatId: `${k}-coat-c` });
  s += spines({ seed: o.seed + 3, ...o.skirt, coatId: `${k}-coat-c` });
  // ear (under the fringe)
  s += `<path d="${o.ear}" fill="${C.face}"/><path d="${o.earIn}" fill="${C.faceSh}"/>`;
  // face
  s += `<use href="#${k}-face" fill="${C.face}"/>`;
  s += crescent(o.face, 3, -6, C.faceSh, `${k}-face-c`);
  s += crescent(o.face, -3, 1.5, "#a98f92", `${k}-face-c`, " opacity=\"0.55\"");
  o.fringe.forEach((f, i) => { s += spines({ seed: o.seed + 7 + i, ...f, coatId: `${k}-coat-c` }); });
  // near legs
  s += `<use href="#${k}-legs" fill="${C.base}"/>`;
  s += crescent(o.legsNear, 3, -1, C.dark, `${k}-legs-c`);
  s += `<path d="${o.toesNear}" fill="${C.toe}"/>`;
  s += features(o.featuresAt, o.expr);
  s += `<path d="${o.nose}" fill="${C.eye}"/>`;
  return s;
}

// Face features in a local frame: (0,0) = eye centre; facing left.
function features([ex, ey, sc], expr) {
  const T = (x, y) => P(ex + x * sc, ey + y * sc);
  let s = '';
  if (expr === 'startled') {
    s += `<path d="M${T(-4.2, 0)} C${T(-4.2, -6.2)} ${T(4.2, -6.2)} ${T(4.2, 0)} C${T(4.2, 5.8)} ${T(-4.2, 5.8)} ${T(-4.2, 0)}Z" fill="${C.eye}"/>`;
    s += `<path d="M${T(0.6, -2.4)} C${T(0.9, -3.8)} ${T(3, -3.6)} ${T(2.8, -2)} C${T(2.6, -0.7)} ${T(0.8, -0.9)} ${T(0.6, -2.4)}Z" fill="${C.hi}"/>`;
    s += `<path d="M${T(-4.4, -7.6)} C${T(-2, -10.2)} ${T(2.4, -10.4)} ${T(5, -8.4)}" fill="none" stroke="${C.dark}" stroke-width="${r1(1.3 * sc)}" stroke-linecap="round"/>`;
    // small "o" mouth under the snout
    s += `<path d="M${T(-14.1, 8.8)} C${T(-14.1, 6.8)} ${T(-11.1, 6.8)} ${T(-11.1, 8.8)} C${T(-11.1, 10.8)} ${T(-14.1, 10.8)} ${T(-14.1, 8.8)}Z" fill="${C.toe}"/>`;
  } else {
    s += `<path d="M${T(-3.4, 0.6)} C${T(-3.6, -4.6)} ${T(3, -5.4)} ${T(3.4, -0.4)} C${T(3.6, 4)} ${T(-3.2, 4.8)} ${T(-3.4, 0.6)}Z" fill="${C.eye}"/>`;
    s += `<path d="M${T(0.4, -1.8)} C${T(0.7, -3.2)} ${T(2.6, -3)} ${T(2.4, -1.5)} C${T(2.2, -0.3)} ${T(0.6, -0.5)} ${T(0.4, -1.8)}Z" fill="${C.hi}"/>`;
    s += `<path d="M${T(-4.2, -7.2)} C${T(-2, -9)} ${T(1.8, -9)} ${T(4.2, -7.6)}" fill="none" stroke="${C.dark}" stroke-width="${r1(1.2 * sc)}" stroke-linecap="round"/>`;
    s += `<path d="M${T(-19.5, 9.6)} C${T(-17.5, 11.8)} ${T(-14.5, 12.2)} ${T(-12.5, 10.6)}" fill="none" stroke="${C.toe}" stroke-width="${r1(1 * sc)}" stroke-linecap="round"/>`;
  }
  if (expr !== "startled") s += `<path d="M${T(-8, 6.4)} C${T(-5, 8)} ${T(-1, 8)} ${T(1.6, 6.6)}" fill="none" stroke="${C.blush}" stroke-width="${r1(2.2 * sc)}" stroke-linecap="round" opacity="0.5"/>`;
  return s;
}

// ── walk: trundling to the left, head a little low ──────────────────────────
const walkLine = chain([
  [[-27, -42], [-22, -55], [-10, -63], [5, -63]],
  [[5, -63], [24, -63], [40, -53], [46, -37]],
  [[46, -37], [50, -27], [49, -18], [45, -11]],
]);
const walk = {
  key: 'walk', seed: 11,
  line: walkLine,
  raise: 0.28,
  rows: [
    { inset: 1, count: 22, len: 17, w: 3.6, from: 0.04, to: 1, lenAt: (u) => 0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3)) },
    { inset: 10, count: 15, len: 15, w: 3.4, from: 0.1, to: 0.95, raiseK: 0.4 },
    { inset: 19, count: 10, len: 13, w: 3.2, from: 0.15, to: 0.9, raiseK: 0.2 },
    { inset: 27, count: 6, len: 12, w: 3, from: 0.25, to: 0.85, raiseK: 0.1 },
    { inset: 9, count: 4, len: 12, w: 3, from: 0.0, to: 0.14, raiseK: 0.3, bias: 0.35 },
  ],
  coat: 'M-30 -40 C-26 -56 -12 -67 6 -67 C27 -67 45 -55 50 -37 C54 -25 52 -14 46 -8 C34 -6 14 -7 -2 -10 C-12 -14 -20 -22 -24 -30 C-26 -34 -29 -37 -30 -40Z',
  body: 'M-26 -26 C-18 -16 -2 -10 14 -9 C28 -8 40 -8 47 -9 C44 -4 34 -2 20 -3 C2 -3 -16 -4 -26 -10 C-30 -14 -30 -22 -26 -26Z',
  face: 'M-25 -47 C-32 -46 -38 -41 -43 -36 C-47 -32.5 -52 -30.5 -56 -29.5 C-59.5 -28.6 -60.5 -25 -58 -23.2 C-55 -21 -50 -20.4 -45 -19 C-38 -16.6 -32 -11 -24 -9 C-17 -8 -12 -13 -12 -20 C-12 -30 -16 -42 -25 -47Z',
  faceAO: 'M-13 -48 C-18 -40 -19 -28 -16 -10 L0 -10 L0 -48Z',
  nose: 'M-60 -28.6 C-60.6 -31.2 -57.4 -32.6 -55.2 -31.2 C-53.4 -30 -53.6 -27 -55.6 -26.2 C-57.6 -25.4 -59.6 -26.6 -60 -28.6Z',
  ear: 'M-23 -43 C-26 -49 -22 -54 -17 -52 C-13 -50 -13 -45 -16 -42 C-18 -40 -21 -40 -23 -43Z',
  earIn: 'M-21.5 -44 C-23 -48 -20.5 -51 -17.5 -50 C-15.5 -49 -15.5 -46 -17 -44 C-18.5 -42.5 -20.5 -42.5 -21.5 -44Z',
  fringe: [
    { line: chain([[[-27, -45], [-24, -52], [-18, -58], [-10, -61]]]), raise: 0.2, rows: [{ inset: -1, count: 4, len: 11, w: 3, from: 0, to: 1, bias: 0.3 }] },
    { line: chain([[[-25, -47], [-16, -42], [-12, -30], [-12, -20]]]), raise: 0.55, rows: [{ inset: 1.5, count: 5, len: 10, w: 2.8, from: 0.2, to: 0.95, back: true, shade: false }] },
  ],
  skirt: { line: chain([[[46, -8], [34, -6], [14, -7], [-2, -10]], [[-2, -10], [-10, -13], [-16, -18], [-20, -24]]]), raise: 0.5,
    rows: [{ inset: 3, count: 12, len: 9, w: 2.6, from: 0.02, to: 0.9, back: true, dark: true, shade: false }] },
  legsNear: 'M-28 -15 C-27 -10 -30 -5 -34 -2 C-35.5 -0.6 -38 0 -41 0 C-44 0 -44 -2.6 -41 -3.5 C-39 -4.2 -37 -7 -36 -12Z M20 -10 C26 -9 30 -5 32 -2 C33 -0.5 31 0 28 0 C25 0 24.5 -2.5 27 -3.5 C25 -5 22 -7 17 -8Z',
  toesNear: 'M-41 0 C-44.5 0 -45 -2.8 -42 -3.6 C-40 -4 -38 -3.6 -37 -2.6 C-36.6 -1 -38 0 -41 0Z M27 0 C24 0 23.6 -2.8 26.5 -3.5 C28.4 -3.9 30.2 -3.4 31 -2.5 C31.4 -1 30 0 27 0Z',
  legsFar: 'M-14 -12 C-12 -8 -12 -4 -14 -1.5 C-15 -0.4 -18 0 -21 0 C-23.5 0 -23.5 -2.5 -21 -3.2 C-19 -4 -19 -8 -20 -11Z M38 -10 C42 -7 42.5 -3.5 41 -1.5 C40 -0.3 37 0 34.5 0 C32 0 32 -2.5 34.5 -3.3 C36 -4 35.5 -7 34 -9Z',
  toesFar: 'M-21 0 C-24 0 -24.2 -2.6 -21.4 -3.3 C-19.6 -3.6 -18 -3.2 -17.4 -2.3 C-17.2 -0.8 -18.6 0 -21 0Z M34.5 0 C31.6 0 31.6 -2.6 34.4 -3.3 C36 -3.6 37.6 -3.2 38.2 -2.3 C38.4 -0.8 37 0 34.5 0Z',
  contact: 'M-52 0 C-52 -6 50 -6 50 0 C50 6 -52 6 -52 0Z',
  featuresAt: [-34, -34, 1],
  expr: 'calm',
};

// ── startled: hunched into a taller ball, spines up, head pulled back ──────
const startledLine = chain([
  [[-24, -46], [-20, -62], [-8, -72], [8, -72]],
  [[8, -72], [28, -72], [42, -58], [45, -40]],
  [[45, -40], [47, -28], [45, -17], [40, -9]],
]);
const startled = {
  key: 'startled', seed: 23,
  line: startledLine,
  raise: 0.78,
  rows: [
    { inset: 1, count: 26, len: 22, w: 3.5, from: 0.02, to: 1, lenAt: (u) => 0.75 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.25)) },
    { inset: 10, count: 17, len: 18, w: 3.4, from: 0.08, to: 0.95, raiseK: 0.75 },
    { inset: 19, count: 11, len: 15, w: 3.2, from: 0.14, to: 0.9, raiseK: 0.6 },
    { inset: 28, count: 7, len: 13, w: 3, from: 0.22, to: 0.85, raiseK: 0.5 },
    { inset: 9, count: 4, len: 14, w: 3, from: 0.0, to: 0.13, raiseK: 0.7, bias: 0.35 },
  ],
  coat: 'M-27 -44 C-24 -62 -10 -76 9 -76 C31 -76 47 -61 49 -40 C51 -26 48 -14 41 -6 C30 -4 12 -5 -2 -9 C-12 -13 -19 -22 -23 -31 C-25 -36 -27 -40 -27 -44Z',
  body: 'M-22 -24 C-14 -14 0 -9 14 -8 C26 -7 36 -7 42 -8 C39 -3 30 -2 18 -2.5 C2 -3 -13 -4 -21 -9 C-25 -13 -25 -20 -22 -24Z',
  face: 'M-21 -50 C-28 -49 -34 -44 -39 -39 C-43 -35.5 -47 -34 -51 -33.4 C-54.5 -32.8 -55.8 -29.4 -53.4 -27.4 C-50.5 -25 -46 -23.6 -41 -21.6 C-35 -18.6 -29 -12 -22 -10 C-15 -9 -10 -14 -10 -22 C-10 -32 -13 -45 -21 -50Z',
  faceAO: 'M-11 -52 C-16 -44 -17 -30 -14 -10 L0 -10 L0 -52Z',
  nose: 'M-56 -32.6 C-56.8 -35.4 -53.4 -36.8 -51.2 -35.2 C-49.4 -33.8 -49.8 -30.8 -51.8 -30.2 C-53.8 -29.6 -55.6 -30.8 -56 -32.6Z',
  ear: 'M-20 -46 C-23 -52 -19 -57 -14 -55 C-10 -53 -10 -48 -13 -45 C-15 -43 -18 -43 -20 -46Z',
  earIn: 'M-18.5 -47 C-20 -51 -17.5 -54 -14.5 -53 C-12.5 -52 -12.5 -49 -14 -47 C-15.5 -45.5 -17.5 -45.5 -18.5 -47Z',
  fringe: [
    { line: chain([[[-24, -48], [-21, -57], [-14, -64], [-6, -68]]]), raise: 0.7, rows: [{ inset: -1, count: 4, len: 13, w: 3, from: 0, to: 1, bias: 0.5 }] },
    { line: chain([[[-21, -50], [-13, -45], [-10, -32], [-10, -22]]]), raise: 0.75, rows: [{ inset: 1.5, count: 5, len: 11, w: 2.8, from: 0.2, to: 0.95, back: true, shade: false }] },
  ],
  skirt: { line: chain([[[41, -6], [30, -4], [12, -5], [-2, -9]], [[-2, -9], [-10, -12], [-15, -17], [-19, -24]]]), raise: 0.7,
    rows: [{ inset: 3, count: 12, len: 10, w: 2.6, from: 0.02, to: 0.9, back: true, dark: true, shade: false }] },
  legsNear: 'M-24 -12 C-21 -8 -21 -4 -23 -2 C-24 -0.5 -27 0 -30 0 C-33 0 -33 -2.5 -30.5 -3.4 C-29 -4 -28.5 -7 -29.5 -10Z M22 -8 C26 -6 27 -3 25.5 -1 C24.5 0 21.5 0 18.5 0 C15.5 0 15.5 -2.5 18 -3.3 C19.5 -4 19.5 -6 18.5 -7.5Z',
  toesNear: 'M-30 0 C-33.6 0 -34 -2.8 -31 -3.6 C-29 -4 -27.2 -3.6 -26.4 -2.6 C-26 -1 -27.4 0 -30 0Z M18.5 0 C15 0 15 -2.8 18 -3.6 C19.9 -4 21.9 -3.6 22.7 -2.6 C23.1 -1 21.5 0 18.5 0Z',
  legsFar: 'M-10 -10 C-8 -7 -8 -3.5 -10 -1.5 C-11 -0.4 -14 0 -16.5 0 C-19 0 -19 -2.5 -16.5 -3.2 C-15 -4 -15 -7 -16 -9Z M33 -8 C36 -6 36.5 -3 35 -1.3 C34 -0.3 31.5 0 29 0 C26.5 0 26.5 -2.5 29 -3.3 C30.5 -4 30 -6 29 -7.5Z',
  toesFar: 'M-16.5 0 C-19.5 0 -19.7 -2.6 -16.9 -3.3 C-15.1 -3.6 -13.5 -3.2 -12.9 -2.3 C-12.7 -0.8 -14.1 0 -16.5 0Z M29 0 C26.1 0 26.1 -2.6 28.9 -3.3 C30.5 -3.6 32.1 -3.2 32.7 -2.3 C32.9 -0.8 31.5 0 29 0Z',
  contact: 'M-46 0 C-46 -6 48 -6 48 0 C48 6 -46 6 -46 0Z',
  featuresAt: [-32, -35, 1.08],
  expr: 'startled',
};

// ── expressions: head close-ups, reuse the pose heads at 2.6× ──────────────

const W = 900, H = 250, EX1 = 505, EX2 = 755, EXS = 2.3;
const body = [
  `<g id="pose-walk" transform="translate(110 200)"><g id="hedgehog-walk">${hedgehog(walk)}</g></g>`,
  `<g id="pose-startled" transform="translate(275 200)"><g id="hedgehog-startled">${hedgehog(startled)}</g></g>`,
  // expressions: the pose heads at 2.6x (eye at the local origin), cropped to a soft rounded frame
  `<g id="expression-calm" transform="translate(${EX1} 150) scale(${EXS})"><g clip-path="url(#ex-crop)"><use href="#hedgehog-walk" transform="translate(34 34)"/></g></g>`,
  `<g id="expression-startled" transform="translate(${EX2} 150) scale(${EXS})"><g clip-path="url(#ex-crop)"><use href="#hedgehog-startled" transform="translate(30 38)"/></g></g>`,
].join('\n');

defs.push(`<radialGradient id="hedgehog-contact" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(-4 0) scale(54 6)"><stop offset="0" stop-color="${C.shadow}" stop-opacity="0.55"/><stop offset="0.55" stop-color="${C.shadow}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.shadow}" stop-opacity="0"/></radialGradient>`);
defs.push(`<clipPath id="ex-crop"><path d="M-36 -30 C-34 -58 6 -76 40 -66 C54 -54 58 0 50 14 C30 24 -18 24 -32 14 C-40 2 -40 -20 -36 -30Z"/></clipPath>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- Hedgehog, model sheet (Vos zoekt een vriendje). Same base scale as Fox in the style sample (Fox ~242 units to the ear tips at scale 1; Hedgehog ~80, a third). Light from the upper right. Poses face left. -->
<defs>
${defs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="#f4f1ea"/></g>
<g id="subject">
${body}
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
