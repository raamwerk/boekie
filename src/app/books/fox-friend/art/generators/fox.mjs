// Generator for src/app/books/fox-friend/art/characters/fox.svg
// All geometry is baked into pose-local coordinates (origin at the feet), so each pose group is self-contained.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { POSES, EXPRESSIONS, LAYOUT } from './fox-poses.mjs';

const OUT = process.argv[2] ?? new URL('../characters/fox.svg', import.meta.url);

const COL = {
  fur: '#e2702c', furSh: '#b0493c', furLt: '#f6a25a',
  cream: '#f6e8d2', creamSh: '#cdb9bf',
  dark: '#3d2b35', darkest: '#2e2a38', eyeHi: '#fbf4e6', blush: '#e48f8a',
  ao: '#5b4f7a', contact: '#3a3350', bg: '#f5ead0',
};
// light from the upper right: the lit copy is shifted this way (world units at scale 1)
const SHIFT = { head: [4, -7], body: [3, -8], tail: [5, -11], leg: [5, -1], ear: [3, -5], neck: [3, -6] };

const r = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? 0 : v;
};
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const len = (a) => Math.hypot(a[0], a[1]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const lerp = (a, b, t) => a + (b - a) * t;

// ─── path parsing / transforming (absolute M L C Z only) ─────────────────────
function parse(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g);
  const out = [];
  let cmd = null;
  for (let i = 0; i < tok.length; ) {
    const t = tok[i];
    if (/[MLCZ]/.test(t)) {
      cmd = t; i++;
      if (cmd === 'Z') { out.push({ c: 'Z', p: [] }); continue; }
    }
    const n = cmd === 'C' ? 3 : 1;
    const p = [];
    for (let k = 0; k < n; k++) { p.push([+tok[i], +tok[i + 1]]); i += 2; }
    out.push({ c: cmd, p });
    if (cmd === 'M') cmd = 'L';
  }
  return out;
}
const ser = (cmds) => cmds.map((s) => s.c + s.p.map((q) => `${r(q[0])} ${r(q[1])}`).join(' ')).join(' ').replace(/ Z/g, 'Z');
const xfPath = (d, f) => ser(parse(d).map((s) => ({ c: s.c, p: s.p.map(f) })));

function mkXf({ o = [0, 0], s = 1, rot = 0, mirror = false, t = [0, 0] } = {}) {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return (p) => {
    let x = (p[0] - o[0]) * s, y = (p[1] - o[1]) * s;
    if (mirror) x = -x;
    return [t[0] + x * c - y * sn, t[1] + x * sn + y * c];
  };
}
const compose = (...fs) => (p) => fs.reduce((q, f) => f(q), p);

// ─── smooth closed outline through points (Catmull-Rom → cubic Bézier) ──────
function outline(pts, closed = true) {
  const n = pts.length;
  const P = (i) => pts[(i + n) % n];
  const h = (i) => {
    const p = P(i);
    if (p.corner) return [0, 0];
    return mul(sub(P(i + 1).p, P(i - 1).p), (p.k ?? 1) / 6);
  };
  let d = `M${r(pts[0].p[0])} ${r(pts[0].p[1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = P(i).p, b = P(i + 1).p;
    const c1 = add(a, h(i)), c2 = sub(b, h(i + 1));
    d += ` C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(b[0])} ${r(b[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

// ─── tubes: limbs, torso, tail ───────────────────────────────────────────────
function crPoint(P, i, u) {
  const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, P.length - 1)];
  const q0 = i === 0 ? sub(mul(p1, 2), p2) : p0;
  const q3 = i + 2 >= P.length ? sub(mul(p2, 2), p1) : p3;
  const u2 = u * u, u3 = u2 * u;
  const f = (k) => 0.5 * (2 * p1[k] + (-q0[k] + p2[k]) * u + (2 * q0[k] - 5 * p1[k] + 4 * p2[k] - q3[k]) * u2 + (-q0[k] + 3 * p1[k] - 3 * p2[k] + q3[k]) * u3);
  const g = (k) => 0.5 * ((-q0[k] + p2[k]) + 2 * (2 * q0[k] - 5 * p1[k] + 4 * p2[k] - q3[k]) * u + 3 * (-q0[k] + 3 * p1[k] - 3 * p2[k] + q3[k]) * u2);
  return { p: [f(0), f(1)], T: norm([g(0), g(1)]) };
}
// global parameter g in [0, segs]
function tubeAt(J, g) {
  const segs = J.joints.length - 1;
  const i = Math.min(Math.floor(g), segs - 1);
  const u = g - i;
  const { p, T } = crPoint(J.joints, i, u);
  const sm = u * u * (3 - 2 * u);
  return { p, T, n: [-T[1], T[0]], wa: lerp(J.wa[i], J.wa[i + 1], sm), wb: lerp(J.wb[i], J.wb[i + 1], sm) };
}
function tubeSamples(J, g0, g1, per = J.per ?? 3) {
  const out = [];
  const N = Math.max(2, Math.round((g1 - g0) * per));
  for (let k = 0; k <= N; k++) out.push({ ...tubeAt(J, g0 + ((g1 - g0) * k) / N), g: g0 + ((g1 - g0) * k) / N });
  return out;
}
// tufts: [{ side:'a'|'b', g, len, along }]
function tubePath(J, { g0 = 0, g1 = J.joints.length - 1, extra = 0, zig = null, capK = 0.85 } = {}) {
  const S = tubeSamples(J, g0, g1);
  const A = [], B = [];
  const tufts = J.tufts ?? [];
  for (let k = 0; k < S.length; k++) {
    const s = S[k];
    const pa = add(s.p, mul(s.n, s.wa + extra)), pb = sub(s.p, mul(s.n, s.wb + extra));
    A.push({ p: pa, g: s.g, s }); B.push({ p: pb, g: s.g, s });
  }
  // insert tufts (only when drawing the whole tube or the part that contains them)
  const withTufts = (side, arr) => {
    const res = [];
    for (let k = 0; k < arr.length; k++) {
      res.push(arr[k]);
      const next = arr[k + 1];
      if (!next) continue;
      for (const t of tufts.filter((t) => t.side === side && t.g >= arr[k].g && t.g < next.g)) {
        const s = tubeAt(J, t.g);
        const sign = side === 'a' ? 1 : -1;
        const w = side === 'a' ? s.wa : s.wb;
        const base = add(s.p, mul(s.n, sign * (w + extra)));
        const tip = add(add(base, mul(s.n, sign * t.len)), mul(s.T, t.along));
        const notch = add(add(s.p, mul(s.n, sign * (w + extra - t.len * 0.35))), mul(s.T, t.along * 0.55));
        res.push({ p: tip, corner: true, g: t.g }, { p: notch, corner: true, g: t.g });
      }
    }
    return res;
  };
  const Aa = withTufts('a', A);
  // side b: build in forward order (tip/notch semantics mirrored), then reverse
  const Bb = (() => {
    const res = [];
    for (let k = 0; k < B.length; k++) {
      res.push(B[k]);
      const next = B[k + 1];
      if (!next) continue;
      for (const t of tufts.filter((t) => t.side === 'b' && t.g >= B[k].g && t.g < next.g)) {
        const s = tubeAt(J, t.g);
        const base = sub(s.p, mul(s.n, s.wb + extra));
        const tip = add(sub(base, mul(s.n, t.len)), mul(s.T, t.along));
        const notch = add(sub(s.p, mul(s.n, s.wb + extra - t.len * 0.35)), mul(s.T, t.along * 0.55));
        res.push({ p: tip, corner: true }, { p: notch, corner: true });
      }
    }
    return res.reverse();
  })();
  const pts = [];
  const last = S[S.length - 1];
  pts.push(...Aa.map((q) => ({ p: q.p, corner: q.corner })));
  const wEnd = (last.wa + last.wb) / 2 + extra;
  if (wEnd > 0.6) {
    const side = add(last.p, mul(last.n, (last.wa - last.wb) / 2));
    if (J.toes) {
      // two toe pads on the front of the paw, split by a small notch
      const at = (deg, k) => { const t = (deg * Math.PI) / 180; return add(side, mul(add(mul(last.T, Math.cos(t) * 1.1), mul(last.n, Math.sin(t))), wEnd * k)); };
      pts.push({ p: at(50, 1.02) }, { p: at(12, 0.66), corner: true }, { p: at(-24, 1.02) }, { p: at(-62, 0.95) });
    } else pts.push({ p: add(side, mul(last.T, wEnd * capK)) });
    pts.push(...Bb.map((q) => ({ p: q.p, corner: q.corner })));
  } else {
    pts[pts.length - 1] = { p: last.p, corner: true };
    pts.push(...Bb.slice(1).map((q) => ({ p: q.p, corner: q.corner })));
  }
  const first = S[0];
  if (zig) {
    // jagged start edge (fur break): from B-start to A-start across the tube
    const ws = first.wa + first.wb + 2 * extra;
    const n = zig.n ?? 3;
    const a0 = pts[0].p, bEnd = pts[pts.length - 1].p;
    pts[0].corner = true; pts[pts.length - 1].corner = true;
    const mid = [];
    for (let k = 1; k < 2 * n; k++) {
      const t = k / (2 * n);
      const base = add(bEnd, mul(sub(a0, bEnd), t));
      const back = k % 2 ? -(zig.depth ?? ws * 0.25) : 0;
      mid.push({ p: add(base, mul(first.T, back)), corner: true });
    }
    pts.push(...mid);
  } else {
    const wS = (first.wa + first.wb) / 2 + extra;
    if (wS > 0.6) {
      const side = add(first.p, mul(first.n, (first.wa - first.wb) / 2));
      pts.push({ p: sub(side, mul(first.T, wS * capK)) });
    }
  }
  return outline(pts);
}

// ─── svg part with evenodd-free cel shadow (shadow fill + lit copy shifted towards the light) ─
let DEFS = [];
function part(id, d, { base, shade, shift, regions = [], extra = '', flat = false, attrs = '' }) {
  DEFS.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
  if (flat && !regions.length && !extra) return `<use href="#${id}" fill="${base}"${attrs}/>`;
  let s = `<use href="#${id}" fill="${flat ? base : shade}"/>`;
  let inner = flat ? '' : `<use href="#${id}" fill="${base}" transform="translate(${r(shift[0])} ${r(shift[1])})"/>`;
  for (const [k, reg] of regions.entries()) {
    const rid = `${id}-r${k}`;
    DEFS.push(`<clipPath id="${rid}"><path d="${reg.d}"/></clipPath>`);
    inner += `<g clip-path="url(#${rid})"><use href="#${id}" fill="${reg.flat ? reg.base : reg.shade}"/>` +
      (reg.flat ? '' : `<use href="#${id}" fill="${reg.base}" transform="translate(${r(shift[0])} ${r(shift[1])})"/>`) + `</g>`;
  }
  inner += extra;
  return `${s}<g clip-path="url(#${id}-c)">${inner}</g>`;
}

// ─── the head (construction from the approved style sample) ─────────────────
const HEAD_O = [56, -128];
const H = {
  head: 'M50 -197 C70 -198 88 -190 98 -174 C106 -166 120 -162 129 -157 C135 -154 135 -146 128 -144 C120 -142 110 -140 102 -136 C96 -130 88 -125 80 -123 C78 -124 76 -125 74 -126 C68 -120 58 -118 50 -119 C48 -121 46 -122 44 -123 C32 -124 20 -132 16 -146 C11 -162 18 -180 30 -190 C36 -195 43 -197 50 -197Z',
  mask: 'M131 -157 C118 -159 104 -158 94 -154 C84 -150 76 -146 66 -142 C54 -138 40 -136 24 -139 L10 -110 L140 -110 L140 -160Z',
  light: 'M54 -196 C74 -197 90 -188 99 -173 C86 -183 72 -190 54 -196Z',
  ear: 'M28 -164 L24 -178 C18 -200 20 -222 30 -242 C44 -228 56 -210 62 -192 L67 -175Z',
  earTip: 'M10 -226 C22 -230 34 -230 46 -224 L46 -250 L10 -250Z',
  earIn: 'M33 -168 L29 -182 C26 -198 27 -214 33 -226 C41 -216 47 -204 51 -192 L56 -176Z',
  earIn2: 'M36 -172 L32 -184 C31 -198 32 -208 35 -216 C40 -208 44 -200 46 -192 L50 -178Z',
  farEar: 'M69 -178 L76 -192 C84 -208 96 -224 108 -234 C112 -216 110 -198 100 -182 L90 -167Z',
  farEarIn: 'M78 -182 L84 -194 C90 -206 98 -218 106 -228 C106 -212 104 -200 98 -186 L92 -172Z',
  farEarTip: 'M96 -220 C100 -226 104 -230 108 -234 C110 -226 110 -218 108 -212Z',
  nose: 'M126 -160 C131 -162 137 -160 137 -155 C137 -151 133 -150 129 -151 C125 -152 124 -158 126 -160Z',
  jawAO: 'M30 -132 C44 -118 70 -114 96 -124 C72 -106 42 -106 30 -132Z',
};
const EAR_BASE = [42, -186], FAR_EAR_BASE = [90, -190];

// expression parts in head coordinates
const EYE_N = 'M70 -168 C70 -175 78 -178 82 -172 C85 -167 82 -159 76 -159 C72 -159 70 -163 70 -168Z';
const EYE_F = 'M104 -172 C104 -177 109 -178 110 -173 C111 -169 109 -165 106 -165 C104 -165 103 -169 104 -172Z';

function blob(c, rx, ry) {
  const k = 0.55;
  return `M${c[0] + rx} ${c[1]} C${c[0] + rx} ${c[1] + ry * k} ${c[0] + rx * k} ${c[1] + ry} ${c[0]} ${c[1] + ry} C${c[0] - rx * k} ${c[1] + ry} ${c[0] - rx} ${c[1] + ry * k} ${c[0] - rx} ${c[1]} C${c[0] - rx} ${c[1] - ry * k} ${c[0] - rx * k} ${c[1] - ry} ${c[0]} ${c[1] - ry} C${c[0] + rx * k} ${c[1] - ry} ${c[0] + rx} ${c[1] - ry * k} ${c[0] + rx} ${c[1]}Z`;
}

function head(pid, { pos, rot = 0, s = 1, mirror = false, expr = "neutral" }) {
  if (typeof expr === "string") expr = EXPRESSIONS[expr];
  const X = mkXf({ o: HEAD_O, s, rot, mirror, t: pos });
  const P = (d) => xfPath(d, X);
  const sh = (k) => mul(SHIFT[k], s);
  const earX = compose(mkXf({ o: EAR_BASE, rot: expr.ear ?? 0, t: EAR_BASE }), X);
  const farEarX = compose(mkXf({ o: FAR_EAR_BASE, rot: expr.farEar ?? expr.ear ?? 0, t: FAR_EAR_BASE }), X);
  let out = '';
  // far ear (in shadow, flat)
  out += `<g id="${pid}-ear-far"><path d="${xfPath(H.farEar, farEarX)}" fill="${COL.furSh}"/><path d="${xfPath(H.farEarIn, farEarX)}" fill="${COL.dark}" opacity="0.55"/><path d="${xfPath(H.farEarTip, farEarX)}" fill="${COL.dark}"/></g>`;
  // near ear
  out += `<g id="${pid}-ear-near">` + part(`${pid}-ear`, xfPath(H.ear, earX), {
    base: COL.fur, shade: COL.furSh, shift: sh('ear'),
    regions: [{ d: xfPath(H.earTip, earX), base: COL.dark, flat: true }],
  }) + `<path d="${xfPath(H.earIn, earX)}" fill="${COL.dark}"/><path d="${xfPath(H.earIn2, earX)}" fill="${COL.creamSh}"/></g>`;
  // skull
  out += `<g id="${pid}-head">` + part(`${pid}-skull`, P(H.head), {
    base: COL.fur, shade: COL.furSh, shift: sh('head'),
    regions: [{ d: P(H.mask), base: COL.cream, shade: COL.creamSh }],
    extra: `<path d="${P(H.light)}" fill="${COL.furLt}"/>`,
  });
  out += `<path d="${P(H.nose)}" fill="${COL.darkest}"/>`;
  // face
  const st = (d, col, w, extra = '') => `<path d="${P(d)}" fill="none" stroke="${col}" stroke-width="${r(w * s)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const fl = (d, col, extra = '') => `<path d="${P(d)}" fill="${col}"${extra}/>`;
  const hi = (c, rr) => { const w = X(c); return `<path d="${blob(add(w, mul([1.4, -2.2], s)), rr * s, rr * s * 0.9)}" fill="${COL.eyeHi}"/>`; };
  for (const item of expr.face) {
    if (item.t === 'eyeN') out += fl(item.d ?? EYE_N, COL.darkest) + (item.hi === false ? '' : hi(item.c ?? [76.5, -168], item.hr ?? 2.1));
    else if (item.t === 'eyeF') out += fl(item.d ?? EYE_F, COL.darkest) + (item.hi === false ? '' : hi(item.c ?? [107, -170.5], item.hr ?? 1.3));
    // brows (furSh) stay on the skull, so they never run out over an ear or the background
    else if (item.t === 'stroke') out += st(item.d, COL[item.col ?? 'dark'], item.w ?? 2, (item.op ? ` opacity="${item.op}"` : '') + (item.col === 'furSh' ? ` clip-path="url(#${pid}-skull-c)"` : ''));
    else if (item.t === 'fill') out += fl(item.d, COL[item.col], item.op ? ` opacity="${item.op}"` : '');
  }
  out += `</g>`;
  return { out, X };
}

// ─── poses ───────────────────────────────────────────────────────────────────
function legSvg(pid, name, L, near, bib = null) {
  const d = tubePath(L);
  const sockG = L.sock ?? (L.joints.length - 1) - 2.15;
  const sock = tubePath(L, { g0: sockG, extra: 3, zig: { n: 2, depth: 5 } });
  if (near) {
    return `<g id="${pid}-${name}">` + part(`${pid}-${name}-s`, d, {
      base: COL.fur, shade: COL.furSh, shift: SHIFT.leg,
      regions: [...(L.flatTop ? [{ d: tubePath(L, { g1: L.flatTop, extra: 4 }), base: COL.fur, flat: true }] : []), ...(bib ? [{ d: bib, base: COL.cream, shade: COL.creamSh }] : []), { d: sock, base: COL.dark, shade: COL.darkest }],
    }) + `</g>`;
  }
  return `<g id="${pid}-${name}">` + part(`${pid}-${name}-s`, d, {
    base: COL.furSh, flat: true, regions: [{ d: sock, base: COL.darkest, flat: true }],
  }) + `</g>`;
}

function tailSvg(pid, T) {
  const d = tubePath(T);
  const tipG = T.tip ?? (T.joints.length - 1) * 0.76;
  const tip = tubePath({ ...T, tufts: [] }, { g0: tipG, extra: 6, zig: { n: 2, depth: 11 } });
  return `<g id="${pid}-tail">` + part(`${pid}-tail-s`, d, {
    base: COL.fur, shade: COL.furSh, shift: SHIFT.tail,
    regions: [{ d: tip, base: COL.cream, shade: COL.creamSh }],
    extra: T.light ? `<path d="${T.light}" fill="${COL.furLt}"/>` : '',
  }) + `</g>`;
}

function mirrorPose(p) {
  if (!p.mirror) return p;
  const m = (pt) => [-pt[0], pt[1]];
  const mt = (J) => J && ({ ...J, joints: J.joints.map(m), wa: J.wb, wb: J.wa, tufts: (J.tufts ?? []).map((t) => ({ ...t, side: t.side === 'a' ? 'b' : 'a' })) });
  return {
    ...p,
    body: mt(p.body), neck: mt(p.neck), tail: mt(p.tail),
    legs: Object.fromEntries(Object.entries(p.legs).map(([k, v]) => [k, mt(v)])),
    bib: p.bib && { ...p.bib, pos: m(p.bib.pos), rot: -p.bib.rot, mirror: true },
    head: { ...p.head, pos: m(p.head.pos), rot: -p.head.rot, mirror: true },
    contact: { ...p.contact, cx: -p.contact.cx },
  };
}

const BIB = 'M-14 -20 C-4 -26 12 -24 20 -14 C26 -4 24 10 16 22 L12 14 L8 26 L2 16 L-4 24 C-10 12 -18 0 -14 -20Z';

function pose(name, raw, [ox, oy]) {
  const p = mirrorPose(raw);
  const pid = `fox-${name}`;
  let body = '';
  const L = p.legs;
  // contact shadow
  const c = p.contact;
  DEFS.push(`<radialGradient id="${pid}-cg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${c.cx} 0) scale(${c.rx} ${c.ry ?? 9})"><stop offset="0" stop-color="${COL.contact}" stop-opacity="${c.op ?? 0.5}"/><stop offset="0.6" stop-color="${COL.contact}" stop-opacity="${(c.op ?? 0.5) * 0.4}"/><stop offset="1" stop-color="${COL.contact}" stop-opacity="0"/></radialGradient>`);
  const ry = c.ry ?? 9;
  body += `<path id="${pid}-contact" d="M${c.cx - c.rx} 0 C${c.cx - c.rx} ${-ry} ${c.cx + c.rx} ${-ry} ${c.cx + c.rx} 0 C${c.cx + c.rx} ${ry} ${c.cx - c.rx} ${ry} ${c.cx - c.rx} 0Z" fill="url(#${pid}-cg)"/>`;
  if (p.tailBehind !== false) body += tailSvg(pid, p.tail);
  if (L.farHind) body += legSvg(pid, 'leg-far-hind', L.farHind, false);
  if (L.farFront) body += legSvg(pid, 'leg-far-front', L.farFront, false);
  const { out: headOut, X: HX } = head(pid, p.head);
  const bib0 = p.bib ? xfPath(BIB, mkXf({ s: p.bib.s ?? 1, rot: p.bib.rot ?? 0, mirror: p.bib.mirror, t: p.bib.pos })) : null;
  if (L.nearFront && !p.frontOver) body += legSvg(pid, 'leg-near-front', L.nearFront, true, null);
  // body
  const bib = p.bib ? xfPath(BIB, mkXf({ s: p.bib.s ?? 1, rot: p.bib.rot ?? 0, mirror: p.bib.mirror, t: p.bib.pos })) : null;
  body += `<g id="${pid}-body">` + part(`${pid}-torso`, tubePath(p.body), { base: COL.fur, shade: COL.furSh, shift: SHIFT.body });
  body += part(`${pid}-neck`, tubePath(p.neck), { base: COL.fur, flat: true });
  // bib and jaw occlusion: shaded from the outer contour of torso + neck together
  DEFS.push(`<clipPath id="${pid}-tn-c"><use href="#${pid}-torso"/><use href="#${pid}-neck"/></clipPath>`);
  let inner = `<path d="${xfPath(H.jawAO, HX)}" fill="${COL.ao}" opacity="0.18" style="mix-blend-mode:multiply"/>`;
  if (bib) {
    DEFS.push(`<clipPath id="${pid}-bib-c"><path d="${bib}"/></clipPath>`);
    const sh = SHIFT.body;
    inner = `<g clip-path="url(#${pid}-bib-c)"><use href="#${pid}-torso" fill="${COL.creamSh}"/><use href="#${pid}-neck" fill="${COL.creamSh}"/><g transform="translate(${sh[0]} ${sh[1]})"><use href="#${pid}-torso" fill="${COL.cream}"/><use href="#${pid}-neck" fill="${COL.cream}"/></g></g>` + inner;
  }
  body += `<g clip-path="url(#${pid}-tn-c)">${inner}</g></g>`;
  if (L.nearHind) body += legSvg(pid, 'leg-near-hind', L.nearHind, true);
  if (L.nearFront && p.frontOver) body += legSvg(pid, 'leg-near-front', L.nearFront, true, p.bibLeg ? bib : null);
  if (p.tailBehind === false) body += tailSvg(pid, p.tail);
  body += headOut;
  return `<g id="pose-${name}" transform="translate(${ox} ${oy})">${body}</g>`;
}

function expression(name, expr, [ox, oy], s) {
  const pid = `fox-x-${name}`;
  const { out } = head(pid, { pos: [0, 0], s, expr });
  return `<g id="expression-${name}" transform="translate(${ox} ${oy})">${out}</g>`;
}

// Path compaction: relative commands, 1 decimal.
const fmt = (v) => { let t = String(Math.round(v * 10) / 10); if (t === '-0') t = '0'; return t.replace(/^(-?)0./, '$1.'); };
function compact(d) {
  const cmds = parse(d); let out = ''; let cur = [0, 0], start = [0, 0]; let last = '';
  const R = (v) => Math.round(v * 10) / 10;
  const num = (arr) => { let o = ''; for (const v of arr) { const t = fmt(v); o += (o && !t.startsWith('-') ? ' ' : '') + t; } return o; };
  for (const c of cmds) {
    if (c.c === 'Z') { out += 'z'; cur = start; last = 'z'; continue; }
    const pts = c.p.map((q) => [R(q[0]), R(q[1])]);
    if (c.c === 'M') { out += 'M' + num([pts[0][0], pts[0][1]]); cur = pts[0]; start = cur; last = 'M'; continue; }
    const rel = pts.map((q) => [R(q[0] - cur[0]), R(q[1] - cur[1])]);
    const L = c.c.toLowerCase();
    out += (last === L ? (fmt(rel[0][0]).startsWith('-') ? '' : ' ') : L) + num(rel.flat());
    last = L; cur = pts[pts.length - 1];
  }
  return out;
}

// ─── poses for pages ─────────────────────────────────────────────────────────

/**
 * One pose as a self-contained group for use in a page generator, optionally with
 * another approved expression than the pose's own: foxPose('sit-sad', { expression: 'hopeful' }).
 * The origin is at the feet; the caller places it with `transform`. Ids are prefixed
 * with `id`, so the same pose can appear twice on a page.
 */
export function foxPose(
  name,
  { expression, facing, id = `fox-${name}${expression ? `-${expression}` : ''}${facing ? `-${facing}` : ''}` } = {},
) {
  const raw = POSES[name];
  if (!raw) throw new Error(`Unknown Fox pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  if (expression && !EXPRESSIONS[expression]) {
    throw new Error(`Unknown Fox expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(', ')}`);
  }
  if (facing && facing !== 'left' && facing !== 'right') {
    throw new Error(`facing must be "left" or "right", not "${facing}"`);
  }
  // Pose data is drawn facing right; `mirror` flips it before shading, so the light
  // stays upper right. Never flip a finished pose with a negative scale instead.
  let p = facing ? { ...raw, mirror: facing === 'left' } : raw;
  if (expression) p = { ...p, head: { ...p.head, expr: expression } };
  const saved = DEFS;
  DEFS = [];
  const g = pose(id.replace(/^fox-/, ''), p, [0, 0]);
  const defs = DEFS;
  DEFS = saved;
  const svg = g
    .replace(/^<g id="pose-[^"]*" transform="translate\(0 0\)">/, `<g id="${id}"><defs>${defs.join('')}</defs>`)
    .replace(/ d="([^"]+)"/g, (m, d) => ` d="${compact(d)}"`);
  return svg;
}

// ─── assemble the model sheet (only when run directly) ───────────────────────
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
DEFS = [];
const groups = [];
for (const [name, at] of Object.entries(LAYOUT.poses)) {
  const local = [];
  const before = DEFS.length;
  const g = pose(name, POSES[name], at);
  const defs = DEFS.splice(before);
  groups.push(g.replace(/^(<g [^>]*>)/, `$1<defs>${defs.join('')}</defs>`));
}
for (const [name, at] of Object.entries(LAYOUT.expressions)) {
  const before = DEFS.length;
  const g = expression(name, EXPRESSIONS[name], at, LAYOUT.exprScale);
  const defs = DEFS.splice(before);
  groups.push(g.replace(/^(<g [^>]*>)/, `$1<defs>${defs.join('')}</defs>`));
}
const [W, Hh] = LAYOUT.size;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}">
<!-- Fox model sheet. Poses: origin at the feet (0,0), facing right except pose-sit-sad (faces left). Light from the upper right. -->
<g id="background"><rect width="${W}" height="${Hh}" fill="${COL.bg}"/></g>
<g id="subject">
${groups.join('\n')}
</g>
</svg>
`;
const svgOut = svg.replace(/ d="([^"]+)"/g, (m, d) => ` d="${compact(d)}"`);
writeFileSync(OUT, svgOut);
console.log(`${OUT}: ${(svgOut.length / 1024).toFixed(1)} KB`);
}
