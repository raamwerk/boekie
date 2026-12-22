// Builds page-06.svg: "Ik zag twee slangen haaien vangen". Two snakes (one-page characters, drawn here, the same size
// and construction: a tangerine one and a hot pink one) each catch one of the two sharks of page 3 in a hand net. Two
// pairs, one behind the other in a meadow: at the back the tangerine snake (left) lifts the periwinkle shark (right), in
// front the pink snake (right) lifts the lilac shark (left). The sharks wear the trousers they sewed on page 3.
//
// POSE SPEC (each pair is built once, snake on the left, and mirrored as a whole BEFORE shading for the front pair)
//   Snake: lies in one and a half coils on the ground, the body climbing from the bottom loop to the top loop round the
//     back; the neck rises from the back of the top loop in an S. Head three-quarter, turned to its shark. No arms: the
//     tail leaves the bottom loop at the front, sweeps up to the handle and winds round it.
//   Hold: the tail is a real helix round the handle: every half turn that is nearer to us than the handle is drawn over
//     it, every other half turn under it (sections `under` and `over`), so front and back always alternate.
//   Shark: the approved pose `startled` with `surprised`, facing its snake, sunk in the bag up to its chest: the hoop runs
//     behind its back and in front of its belly just above the waistband; trousers, tail and legs hang in the bag, the
//     head, the flippers and the dorsal fin stick out of it.
//   Net: a round hoop seen from a little above, tipped down to the handle; the handle lies in line with it.
//   Animation: tail end, handle, net and shark are one rigid group that tips round the point where the tail leaves the
//     coils (JOINT); the neck and head sway along in the same rhythm.
//
// Run: node src/app/books/it-was-a-wonder/art/generators/page-06.mjs [out.svg]
// PAGE6_T=0 or 1 freezes the lowest or the highest moment of the lift, to inspect it.
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, roundedPoly, rod, part, LINE, compact, r1 } from './scribble.mjs';
import { sharkPose } from './sharks.mjs';

const OUT = process.argv[2] ?? new URL('../page-06.svg', import.meta.url);
const k = new Scribble('p6', { seed: 66 });
const rad = (a) => (a * Math.PI) / 180;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => clamp01(t) ** 2 * (3 - 2 * clamp01(t));
const ink = (g) => `<g ${LINE}>${compact(g, { digits: 1 })}</g>`;
/** An open line with an ink edge (hoop, tongue): an ink stroke with a thinner coloured one on top. */
const cased = (pts, col, w, edge = 4.5) => k.stroke(pts, { sw: w + 2 * edge, wob: 0 }) + k.stroke(pts, { sw: w, col, wob: 0 });

const S = 0.54; // both sharks, the same scale
const LINE_UP = 1.3; // their lines a little heavier, so they weigh the same as on page 3 (which has them at 0.7)

// ---------------------------------------------------------------- background
const bg = [];
const HILL = [[-30, 352], [70, 338], [190, 330], [330, 340], [470, 326], [630, 340]];
const FRONT = [[-30, 650], [120, 640], [290, 652], [440, 640], [630, 650]];
bg.push(`<rect width="600" height="800" fill="${C.p6}"/>`);
bg.push(k.flat([[250, -30], [640, -30], [640, 300], [590, 318], [540, 280], [470, 300], [400, 268], [330, 280], [300, 220], [236, 190], [262, 110], [226, 50]], C.p6Light, 'bg-blob-1'));
bg.push(k.flat([[-30, 60], [30, 52], [62, 96], [40, 150], [-30, 160]], C.p6Light, 'bg-blob-2'));
bg.push(`<path id="hill" fill="${C.p6Hill}" d="${smooth(HILL, false)}L640 830L-40 830Z"/>`);
bg.push(k.stroke(HILL.map(([x, y]) => [x + 3, y - 2]), { sw: 6 }));
bg.push(`<path id="floor" fill="${C.p6Floor}" d="${smooth(FRONT, false)}L640 830L-40 830Z"/>`);
bg.push(k.stroke(FRONT.map(([x, y]) => [x + 3, y - 2]), { sw: 6 }));
[
  [286, 46, 10, C.p6Confetti], [30, 40, 8, C.p6Confetti], [70, 100, 7, C.p6Confetti2], [214, 74, 8, C.p6Confetti2], [574, 60, 9, C.p6Confetti],
  [334, 104, 7, C.p6Confetti2], [24, 230, 9, C.p6Confetti2], [566, 250, 7, C.p6Confetti], [252, 176, 7, C.p6Confetti],
].forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, l, c] of [[250, 420, 30, C.p6Contact], [560, 470, 26, C.p6Contact], [20, 560, 28, C.p6Contact], [300, 780, 34, C.p6Contact]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: c, wob: 0.8 }));

// ---------------------------------------------------------------- a body along a line
/**
 * The snake's body from the tip of the tail to the head: key points { p, w, name } are turned into one dense line with a
 * width, a normal and a length at every sample. Everything (cloth of the skin, bands, belly, shadow, outline) is cut
 * from this one line, so the sections that pass over and under each other always meet exactly.
 */
function bodyLine(keys) {
  const pts = [];
  const named = {};
  const at = (i) => keys[Math.max(0, Math.min(keys.length - 1, i))];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].name) named[keys[i].name] = pts.length;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const n = i === keys.length - 1 ? 1 : Math.max(2, Math.round(Math.hypot(c.p[0] - b.p[0], c.p[1] - b.p[1]) / 5));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const cr = (q) => 0.5 * (2 * b.p[q] + (c.p[q] - a.p[q]) * t + (2 * a.p[q] - 5 * b.p[q] + 4 * c.p[q] - d.p[q]) * t * t + (3 * b.p[q] - a.p[q] - 3 * c.p[q] + d.p[q]) * t ** 3);
      pts.push({ x: cr(0), y: cr(1), w: b.w + (c.w - b.w) * t });
    }
  }
  let s = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.nx = -(b.y - a.y) / l;
    p.ny = (b.x - a.x) / l;
    if (i) s += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    p.s = s;
  });
  /** The point at length s, u from -1 to 1 across the body. */
  const P = (len, u) => {
    let i = pts.findIndex((p) => p.s >= len);
    if (i < 0) i = pts.length - 1;
    const b = pts[i];
    const a = pts[Math.max(0, i - 1)];
    const t = b.s === a.s ? 0 : (len - a.s) / (b.s - a.s);
    const m = (q) => a[q] + (b[q] - a[q]) * t;
    return [m('x') + (m('nx') * m('w') * u) / 2, m('y') + (m('ny') * m('w') * u) / 2];
  };
  // the radius of the bend at every sample (over a stretch of about 10 units), and the side it bends to
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 2)];
    const b = pts[Math.min(pts.length - 1, i + 2)];
    const turn = a.nx * b.ny - a.ny * b.nx;
    p.inside = Math.sign(turn);
    p.bend = Math.abs(turn) < 1e-6 ? 1e6 : (b.s - a.s) / Math.asin(Math.min(1, Math.abs(turn)));
  });
  /**
   * Is the edge point at length s on side u part of the outline? Where the body bends tighter than its own width, the
   * edge on the inside of the bend runs through the body itself: no line there.
   */
  const outer = (len, u) => {
    const [x, y] = P(len, u);
    return !pts.some((p) => Math.abs(p.s - len) < 1.1 * p.w && Math.hypot(p.x - x, p.y - y) < p.w / 2 - 1.2);
  };
  /** Like P, but on the inside of a tight bend never past the centre of the bend, so bands and shadows don't fold over. */
  const Q = (len, u) => {
    const p = pts[Math.max(0, pts.findIndex((q) => q.s >= len))];
    return P(len, u * p.inside > 0 ? Math.sign(u) * Math.min(Math.abs(u), (p.bend / (p.w / 2)) * 0.95) : u);
  };
  return { pts, P, Q, outer, s: (name) => pts[named[name]].s, w: (len) => pts[Math.max(0, pts.findIndex((p) => p.s >= len))].w };
}

const LIGHT = [0.7, 0.71]; // away from the light: the lower right
/**
 * One section of the body from length a to b. Its ends are left open (no line across), so it runs on into the next
 * section; `tip` closes the end of the tail. belly: { from, side }: the pale scales, growing in from `from`.
 */
function section(line, a, b, coat, { tip = false, belly, lineFrom = a, lineTo = b } = {}) {
  const { P, Q } = line;
  const even = (from, to, d) => {
    const n = Math.max(1, Math.ceil((to - from) / d));
    return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  };
  // the points along one side, about 10 apart on the page (the outside of a tight bend is much longer than the body)
  const edge = (from, to, u, at = P, gap = 10) => {
    const all = even(from, to, 1).map((s) => at(s, typeof u === 'function' ? u(s) : u));
    const out = [all[0]];
    for (const p of all) if (Math.hypot(p[0] - out.at(-1)[0], p[1] - out.at(-1)[1]) > gap) out.push(p);
    const end = all.at(-1);
    if (out.length > 1 && Math.hypot(end[0] - out.at(-1)[0], end[1] - out.at(-1)[1]) < gap / 2) out.pop();
    return [...out, end];
  };
  const strip = (from, to, u0, u1, fill, at = P, gap = 10) => `<path fill="${fill}" d="${smooth(edge(from, to, u0, at, gap), false)}${smooth(edge(from, to, u1, at, gap).reverse(), false).replace('M', 'L')}Z"/>`;
  const t0 = line.pts[0];
  const tipPt = [t0.x - t0.ny * t0.w * 0.6, t0.y + t0.nx * t0.w * 0.6];
  // the middle of the body as one fat stroke underneath: in tight bends the strips fold and would leave a hole
  const [m0, m1] = [tip ? a + 24 : a + 2, b - 2];
  let g = `<path stroke="${coat.base}" stroke-width="${r1(Math.min(line.w(m0), line.w(m1)) * 0.86)}" style="stroke-linecap:butt" d="${smooth(edge(m0, m1, 0), false)}"/>`;
  if (tip) {
    const [l, r] = [edge(a, b, -1), edge(a, b, 1)];
    g += `<path fill="${coat.base}" d="${smooth([...l.reverse(), tipPt, ...r], false)}Z"/>`;
  } else g += strip(a, b, -1, 1, coat.base);
  // the shadow: on whichever side of the body faces away from the light, as deep as it faces away
  const depthAt = (s, u) => {
    const here = line.pts[Math.max(0, line.pts.findIndex((q) => q.s >= s))];
    // averaged over a short stretch, so the shadow swells and shrinks gently round a bend; none inside a tight bend
    const near = line.pts.filter((q) => Math.abs(q.s - s) < here.w * 0.35);
    const deep = (p) => Math.max(0, u * (p.nx * LIGHT[0] + p.ny * LIGHT[1])) * (u * p.inside > 0 ? ease(p.bend / p.w - 0.9) : 1);
    return (near.reduce((t, p) => t + deep(p), 0) / near.length) * 0.62;
  };
  const shadeRuns = (from, to, col, limit) => {
    let out = '';
    for (const u of [-1, 1]) {
      const depth = (s) => depthAt(s, u);
      let run = null;
      const flush = (end) => {
        if (run !== null && end - run > 14) out += strip(run, end, u, (s) => u * (1 - depth(s)), col, Q, 6);
        run = null;
      };
      for (const s of even(from, to, 4)) {
        if (depth(s) > 0.08 && (!limit || limit(u))) run ??= s;
        else flush(s);
      }
      flush(to);
    }
    return out;
  };
  g += shadeRuns(a, b, coat.shade);
  // bands, bent round the body, each with its own bit of shadow
  for (const [s0, bw] of line.bands) {
    if (s0 + bw + 6 < a || s0 > b) continue;
    const c = (s, u) => Q(Math.max(a, Math.min(b, s + 6 * (1 - u * u))), u);
    const piece = (u0, u1, fill) => {
      const us = [0, 0.25, 0.5, 0.75, 1].map((t) => u0 + (u1 - u0) * t);
      return `<path fill="${fill}" d="${smooth(us.map((u) => c(s0, u)), false)}${smooth([...us].reverse().map((u) => c(s0 + bw, u)), false).replace('M', 'L')}Z"/>`;
    };
    g += piece(-1, 1, coat.band);
    const mid = Math.max(a, Math.min(b, s0 + bw / 2));
    for (const u of [-1, 1]) if (depthAt(mid, u) > 0.06) g += piece(u * (1 - depthAt(mid, u)), u, coat.bandShade);
  }
  if (belly) {
    const inner = (s) => belly.side * (1 - 1.05 * ease((s - belly.from) / 70));
    const from = Math.max(a, belly.from);
    g += strip(from, b, inner, belly.side, C.snakeBelly);
    g += shadeRuns(from + 30, b, C.snakeBellyShade, (u) => u === belly.side);
    for (let s = from + 26; s < b - 4; s += 15) g += k.stroke([P(s, inner(s)), P(s + 2, (inner(s) + belly.side) / 2), P(s, belly.side)], { sw: 2.8, col: coat.shade, wob: 0 });
    g += k.stroke(edge(from, b, inner), { sw: 3.5, wob: 0 });
  }
  // the line's drift and wobble follow the length along the body, so they run on from section to section
  const line2 = (s, u) => {
    const [x, y] = P(s, u);
    return [x + 1.2 + 0.7 * Math.sin(s / 13 + u), y + 1.6 + 0.7 * Math.sin(s / 17 + 2 * u)];
  };
  // the outline, one side after the other, without the stretches inside tight bends
  const runs = (u) => {
    const out = [];
    let from = null;
    let prev = null;
    for (const s of [...even(lineFrom, lineTo, 2), null]) {
      if (s !== null && line.outer(s, u)) from ??= s;
      else {
        if (from !== null && prev - from > 4) out.push(edge(from, prev, u, line2));
        from = null;
      }
      prev = s;
    }
    return out;
  };
  const [l, r] = [runs(-1), runs(1)];
  if (tip) l[0] = [...l[0].reverse(), tipPt, ...r.shift()];
  for (const e of [...l, ...r]) g += k.stroke(e, { sw: 6, wob: 0 });
  return g;
}

// ---------------------------------------------------------------- a pair: snake, net, shark
// Pair units = page units; origin on the ground under the middle of the coils, y up is negative, the snake on the left.
const R = [72, 56]; // bottom and top loop
const SQUASH = 0.34;
const RISE = 45; // one body thickness
const SHARK_AT = [339, -20];
const HOOP = { c: [350, -190], rx: 126, ry: 38, tilt: Math.tan(rad(16)) };
const HOOP_END = [HOOP.c[0] - HOOP.rx, HOOP.c[1] + HOOP.rx * HOOP.tilt];
const HANDLE = { len: 172, angle: rad(27), w: 14 };
const D = [Math.cos(HANDLE.angle), -Math.sin(HANDLE.angle)]; // along the handle, from the butt to the hoop
const BUTT = [HOOP_END[0] - D[0] * HANDLE.len, HOOP_END[1] - D[1] * HANDLE.len];
const JOINT = [110, -34]; // where the tail leaves the coils: everything that is lifted tips round this point
const NECK = [6, -112]; // where the neck starts to sway

function pair(o) {
  const { name, ox, oy, f, coat, net, shark, pants, mood } = o;
  const G = ([x, y]) => [ox + f * x, oy + y];
  const Gp = (pts) => pts.map(G);
  const p = {};

  // the body, from the tip of the tail to the head
  const keys = [];
  const TURNS = 1.95;
  const wrap = (t) => {
    const phi = -t * TURNS * 2 * Math.PI;
    const w = 26 - 11 * t;
    const r = HANDLE.w / 2 + w / 2 - 1;
    const q = 44 + 82 * t;
    return { p: [BUTT[0] + D[0] * q - D[1] * r * Math.cos(phi), BUTT[1] + D[1] * q + D[0] * r * Math.cos(phi)], w };
  };
  const last = wrap(1);
  keys.push({ p: [last.p[0] + 13, last.p[1] + 17], w: 9 });
  const N = 24;
  // half turns: 0..1/2 behind the handle, 1/2..1 in front of it, and so on
  for (let i = N; i >= 0; i--) {
    const half = [1, 2, 3].find((h) => Math.abs(i / N - h / 2 / TURNS) < 0.5 / N);
    keys.push({ ...wrap(half ? half / 2 / TURNS : i / N), name: half ? `half${half}` : undefined });
  }
  keys.push({ p: [112, -58], w: 34 }, { p: JOINT, w: 38, name: 'joint' }, { p: [86, -10], w: 43 });
  const loop = (a, name) => {
    const t = ease((a - 170) / 200);
    const r = R[0] + (R[1] - R[0]) * t;
    return { p: [r * Math.cos(rad(a)), r * SQUASH * Math.sin(rad(a)) - 23 - RISE * t], w: 46, name };
  };
  for (let a = 60; a <= 580; a += 20) keys.push(loop(a, { 180: 'left1', 360: 'right', 540: 'left2' }[a]));
  keys.push({ p: [-6, -96], w: 45 }, { p: NECK, w: 44, name: 'neck' });
  for (const q of o.neck) keys.push({ p: q, w: 42 });
  const line = bodyLine(keys.map((q) => ({ ...q, p: G(q.p) })));
  // the bands: every 44 along the body (closer on the thin end), each moved a little to a stretch without a tight
  // bend, and none across the joint or where the top loop comes round from the back over itself
  line.bands = [];
  const calm = (s, w) => line.pts.every((q) => q.s < s - 1 || q.s > s + w + 1 || q.bend > q.w * (q.w > 30 ? 0.95 : 0.56)) && (s > line.s('joint') + 6 || s + w + 6 < line.s('joint')) && (s > line.s('right') + 28 || s + w < line.s('right') - 40) && (s > line.s('left2') + 36 || s + w < line.s('left2') - 14);
  for (let s = 24; s < line.pts.at(-1).s; ) {
    const w = r1(7 + 10 * clamp01((s - 20) / 170));
    const move = [0, 4, -4, 8, -8, 12, -12, 16, 20, 24].find((m) => calm(s + m, w) && s + m > (line.bands.at(-1)?.[0] ?? -99) + w + 12);
    if (move !== undefined) line.bands.push([s + move, w]);
    s += (move ?? 0) + 2.6 * w;
  }
  const L = Object.fromEntries(['half1', 'half2', 'half3', 'joint', 'left1', 'right', 'left2', 'neck'].map((n) => [n, line.s(n)]));
  const end = line.pts.at(-1).s;
  const sec = (a, b, opt) => section(line, a, b, coat, opt);

  // coils, back to front: the body climbs from the bottom loop to the top loop round the back
  p.shadow = k.contact(...G([8, 10]), 122, 19, C.p6Contact, `${name}-contact`) + k.contact(...G([SHARK_AT[0] + 4, 20]), 92, 12, C.p6Contact, `${name}-net-contact`);
  p.coilsBack = sec(L.left1 - 8, L.right + 14) + sec(L.left2 - 8, L.neck + 10, { lineTo: L.neck + 2 });
  p.coilsFront = sec(L.joint - 8, L.left1, { lineFrom: L.joint - 2 }) + sec(L.right, L.left2);
  p.neck = sec(L.neck, end, { belly: { from: L.neck - 6, side: f } });
  // the tail end round the handle
  p.under = sec(L.half1 - 8, L.joint) + sec(L.half3 - 8, L.half2 + 8);
  p.over = sec(0, L.half3, { tip: true }) + sec(L.half2, L.half1);

  // the handle
  const grip = part(k, `${name}-handle`, rod(G(BUTT), G([HOOP_END[0] - D[0] * 6, HOOP_END[1] - D[1] * 6]), HANDLE.w), net.handle, { sw: 5, off: 1.2, wob: 0.3, shade: net.handleShade, depth: 4, shrink: 1 });
  const knob = part(k, `${name}-knob`, blob(k.rnd, ...G([BUTT[0] - 3, BUTT[1] + 1.5]), 12, 12, { n: 8, noise: 0.04 }), net.handle, { sw: 5, off: 1, wob: 0.5, shade: net.handleShade, depth: 4, shrink: 1 });
  p.handle = grip + knob;

  // the net: (phi, t) on the bag, phi 0 at the handle, 90 in front; t 0 at the hoop, 1 at the bottom
  const DEPTH = 177;
  const bag = (phi, t) => {
    const r = t ? 1.07 * Math.sqrt(Math.max(0, 1 - t ** 3.6)) * (1 - 0.07 * (1 - ease(t * 4))) : 1;
    const x = -Math.cos(phi) * HOOP.rx * r;
    return G([HOOP.c[0] + x, HOOP.c[1] + HOOP.ry * r * (1 - 0.7 * t ** 3) * Math.sin(phi) - x * HOOP.tilt * (1 - t) ** 1.3 + DEPTH * t]);
  };
  const arc = (a, b, t = 0, n = 12) => Array.from({ length: n + 1 }, (_, i) => bag(rad(a + ((b - a) * i) / n), t));
  // the sides of the bag, sinking to its front near the bottom
  const side = (phi) => Array.from({ length: 13 }, (_, i) => bag(phi + (Math.PI / 2 - phi) * 0.8 * (i / 12) ** 6, i / 12));
  const [sideL, sideR] = [side(0), side(Math.PI)];
  const mesh = (front) => {
    const COLS = 14;
    const twist = rad(62);
    let g = '';
    for (let j = 0; j < COLS; j++) {
      for (const dir of [-1, 1]) {
        let run = [];
        const flush = () => {
          if (run.length > 1) g += k.stroke(run, { sw: front ? 3.4 : 3, col: front ? net.mesh : net.meshBack, wob: 0 });
          run = [];
        };
        for (let i = 0; i <= 40; i++) {
          const t = (i / 40) * 0.95;
          const phi = rad((j * 360) / COLS + 6) + dir * twist * t;
          if (Math.sin(phi) >= -0.02 === front) { if (i % 4 === 0 || !run.length) run.push(bag(phi, t)); }
          else flush();
        }
        flush();
      }
    }
    return g;
  };
  p.netBack = `<path fill="${C.p6Light}" d="${smooth([...arc(180, 360), ...sideL.slice(1), ...[...sideR].reverse().slice(1, -1)], true)}"/>` + mesh(false) + cased(arc(180, 360), net.handle, 7);
  const rim = k.stroke([...sideL, ...[...sideR].reverse().slice(1)], { sw: 5, col: net.mesh, wob: 0.4 });
  p.netFront = mesh(true) + rim + cased(arc(-4, 184), net.handle, 7) + k.stroke(arc(170, 200, 0, 4), { sw: 7, col: net.handle, wob: 0 });
  p.netFront += part(k, `${name}-ferrule`, roundedPoly([[-24, -9], [3, -11], [3, 11], [-24, 9]].map(([q, v]) => G([HOOP_END[0] + D[0] * q - D[1] * v, HOOP_END[1] + D[1] * q + D[0] * v])), 4), C.steel, { sw: 5, off: 0.8, wob: 0.5, shade: C.steelShade, depth: 4, shrink: 1 });

  p.shark =
    `<!-- from characters/sharks.svg#pose-${shark}-startled, wearing the trousers of page 3 -->` +
    `<g transform="translate(${G(SHARK_AT).map(r1).join(' ')}) scale(${S})">` +
    sharkPose('startled', { shark, expression: 'surprised', facing: f > 0 ? 'left' : 'right', pants, k, id: `shark-${shark}` }).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * LINE_UP)}"`) +
    '</g>';

  p.head = head(name, G, o.head, f, coat, mood);
  p.joint = G(JOINT);
  p.neckAt = G(NECK);
  return p;
}

/** The head, three-quarter towards the shark, tilted by `tilt` round its middle. Its line is open where the neck enters. */
function head(name, G, { at: [hx, hy], tilt }, f, coat, mood) {
  const [co, si] = [Math.cos(rad(tilt)), Math.sin(rad(tilt))];
  const H = ([x, y]) => G([hx + x * co - y * si, hy + x * si + y * co]);
  const Hp = (pts) => pts.map(H);
  const open = mood === 'delighted';
  const jaw = open ? [[70, 16], [52, 38], [22, 48], [-10, 44]] : [[70, 16], [52, 30], [22, 37], [-10, 36]];
  const skull = [[-56, 14], [-62, -8], [-52, -30], [-32, -44], [-18, -55], [2, -60], [20, -52], [32, -58], [48, -53], [58, -36], [72, -18], [79, 0]];
  const shape = [...skull, ...jaw, [-38, 32]];
  const tongue = (pts, a, b) => cased(Hp(pts), C.tongue, 6, 3.5) + cased(Hp([pts.at(-1), ...a]), C.tongue, 4, 3.2) + cased(Hp([pts.at(-1), ...b]), C.tongue, 4, 3.2) + k.stroke(Hp(pts), { sw: 6, col: C.tongue, wob: 0 });
  // mouth closed: the tongue comes out between the lips at the front, so it starts behind the head
  let g = open ? '' : tongue([[50, 8], [76, 11], [93, 13]], [[102, 6], [112, 6]], [[104, 17], [111, 26]]);
  g += part(k, `${name}-head`, Hp(shape), coat.base, { off: 0, line: false, shade: coat.shade, depth: 9, shrink: 1 });
  // two bands over the crown and the cheek
  for (const [x, y, rx, ry] of [[-46, -20, 6, 12], [-36, 6, 6, 9]]) g += k.flat(blob(k.rnd, ...H([x, y]), rx, ry, { n: 7, noise: 0.06 }), coat.band);
  // line: from under the jaw at the front of the neck, round the snout and the crown, to the back of the neck
  g += k.stroke(Hp([[-48, 26], ...skull, ...jaw]).map(([x, y]) => [x + 1, y + 1.4]), { sw: 6, wob: 0.5 });
  g += k.flat(blob(k.rnd, ...H([-14, -2]), 13, 8, { n: 7, noise: 0.08 }), coat.cheek);
  const lips = open ? [[78, 4], [50, 12], [16, 10], [-14, 2], [-30, -12]] : [[78, 4], [54, 16], [22, 18], [-8, 10], [-28, -8]];
  if (open) {
    g += part(k, `${name}-mouth`, Hp([[76, 5], [50, 12], [16, 10], [-16, 1], [-8, 20], [14, 34], [40, 34], [62, 22]]), C.mouth, { sw: 4, off: 0, wob: 0.2, gap: 'none', shrink: 1 });
    // the tongue grows out of its broad root on the floor of the mouth
    g += tongue([[34, 27], [54, 21], [74, 21], [92, 16]], [[100, 8], [111, 6]], [[102, 19], [111, 26]]);
    g += k.flat(Hp([[2, 26], [18, 21], [36, 22], [46, 25], [40, 32], [16, 32]]), C.tongue);
  }
  g += k.stroke(Hp(lips), { sw: 5, wob: 0 });
  g += k.flat(blob(k.rnd, ...H([62, -13]), 3.6, 3, { n: 6, noise: 0.05 }), C.ink) + k.flat(blob(k.rnd, ...H([72, -9]), 3, 2.8, { n: 6, noise: 0.05 }), C.ink);
  // eyes, on register
  const E = [[H([2, -34]), 19, 22], [H([39, -35]), 14, 20]];
  E.forEach(([at, rx, ry], i) => {
    g += k.eye(`${name}-eye-${i}`, ...at, { rx, ry, look: [0.8 * f, open ? 0.05 : 0.15], pupil: 0.56 });
    if (!open) {
      const lid = [212, 232, 252, 270, 288, 308, 328].map((a) => [at[0] + Math.cos(rad(a)) * rx * 0.97, at[1] + Math.sin(rad(a)) * ry * 0.97]);
      g += k.flat([...lid, [at[0], at[1] - ry * 0.4]], coat.base) + k.stroke([lid[0], [at[0], at[1] - ry * 0.4], lid.at(-1)], { sw: 4, wob: 0 });
    }
  });
  const brows = open ? [[[-18, -66], [0, -73], [18, -66]], [[32, -69], [44, -73], [55, -65]]] : [[[-18, -66], [0, -72], [18, -66]], [[31, -61], [43, -64], [54, -59]]];
  for (const b of brows) g += k.stroke(Hp(b), { sw: 5.5, wob: 0 });
  return g;
}

// ---------------------------------------------------------------- compose
const PAIRS = {
  back: {
    name: 'snake-orange', ox: 102, oy: 378, f: 1, shark: 'peri', pants: 'A', mood: 'delighted',
    coat: { base: C.snakeA, shade: C.snakeAShade, band: C.snakeABand, bandShade: C.snakeABandShade, cheek: C.bearBCheek },
    net: { handle: C.netA, handleShade: C.aquaShade, mesh: C.netAShade, meshBack: C.aquaLight },
    neck: [[2, -140], [-18, -168], [-26, -198], [-12, -226], [8, -240]], head: { at: [24, -262], tilt: -3 },
  },
  front: {
    name: 'snake-pink', ox: 494, oy: 758, f: -1, shark: 'lilac', pants: 'B', mood: 'smug',
    coat: { base: C.snakeB, shade: C.snakeBShade, band: C.snakeBBand, bandShade: C.snakeBBandShade, cheek: C.pinkLight },
    net: { handle: C.netB, handleShade: C.netBShade, mesh: C.pinkShade, meshBack: C.pinkLight },
    neck: [[4, -138], [-12, -164], [-20, -192], [-10, -220], [8, -236]], head: { at: [24, -256], tilt: 4 },
  },
};
// one lift: from a dip to the top; T (0..1) freezes that moment, to inspect it
const LIFT = [3, -3.5];
const SWAY = [1.5, -2];
const T = process.env.PAGE6_T === undefined ? null : Number(process.env.PAGE6_T);
const subj = [];
const rules = [];
for (const [key, o] of Object.entries(PAIRS)) {
  const p = pair(o);
  const moving = (cls, inner, [x, y], [from, to]) => {
    rules.push(`.${cls}-${key} { transform-origin: ${r1(x)}px ${r1(y)}px; animation-name: ${cls}-${key}; }`, `@keyframes ${cls}-${key} { from { transform: rotate(${o.f * from}deg); } to { transform: rotate(${o.f * to}deg); } }`);
    const g = T === null ? inner : `<g transform="rotate(${r1(o.f * (from + (to - from) * T))} ${r1(x)} ${r1(y)})">${inner}</g>`;
    return `<g class="${cls} ${cls}-${key}">${g}</g>`;
  };
  subj.push(
    `<g id="${o.name}">${ink(p.shadow + p.coilsBack)}${moving('sway', ink(p.neck + p.head), p.neckAt, SWAY)}${ink(p.coilsFront)}</g>`,
    `<g id="${o.name}-catching">${moving('lift', ink(p.under + p.handle) + ink(p.netBack) + p.shark + ink(p.netFront + p.over), p.joint, LIFT)}</g>`,
  );
}

const style = `
    .lift, .sway { transform-box: view-box; animation: 0.95s ease-in-out infinite alternate; }
    ${rules.join('\n    ')}
    .lift-front, .sway-front { animation-delay: -0.5s; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.map((d) => compact(d)).join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${ink(bg.join(''))}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
