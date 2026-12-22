// "Scribble" drawing helpers for "Het was een wonder!" (see ../style-guide.md): flat candy-colour blocks, one flat
// cel shadow per form on the lower right (light from the upper left), marker highlight flicks, and a fat wobbly
// ink line that drifts off the block and does not quite close.
//
//   import { Scribble, blob, smooth } from './scribble.mjs';
//   const k = new Scribble('p1', { seed: 7 });
//   k.part('bear-head', blob(k.rnd, 300, 300, 90, 80), C.bearA, { shade: C.bearAShade });
//   ... `<defs>${k.defs.join('\n')}</defs>`   (one def per line)
import { C } from './palette.mjs';

export const r1 = (n) => Math.round(n * 10) / 10;

/** Seeded random generator in [0, 1). */
export function rng(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Catmull-Rom through points, as cubic Béziers. */
export function smooth(pts, closed = true) {
  const n = pts.length;
  const at = (i) => pts[((i % n) + n) % n];
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = closed || i > 0 ? at(i - 1) : pts[0];
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = closed || i + 2 < n ? at(i + 2) : pts[n - 1];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

/** A lumpy oval as points (never perfectly symmetric). */
export function blob(rnd, cx, cy, rx, ry, { n = 9, noise = 0.07, rot = 0 } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const k = 1 + (rnd() * 2 - 1) * noise;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}

/** A tapered tube along a polyline (arms, legs, tails): widths per point, rounded ends. */
export function tube(pts, widths) {
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const w = widths[i] / 2;
    left.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    right.unshift([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  const cap = (p, q, w) => {
    const dx = p[0] - q[0];
    const dy = p[1] - q[1];
    const l = Math.hypot(dx, dy) || 1;
    return [p[0] + (dx / l) * w * 0.45, p[1] + (dy / l) * w * 0.45];
  };
  const n = pts.length - 1;
  return [...left, cap(pts[n], pts[n - 1], widths[n]), ...right, cap(pts[0], pts[1], widths[0])];
}

/** Points for a made object (table top, apron, stool seat): straight sides, corners rounded by r. */
export function roundedPoly(corners, r = 8) {
  const out = [];
  const n = corners.length;
  for (let i = 0; i < n; i++) {
    const p = corners[i];
    const q = corners[(i + 1) % n];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const l = Math.hypot(dx, dy);
    const t = Math.min(r, l / 3) / l;
    out.push([p[0] + dx * t, p[1] + dy * t], [p[0] + dx * 0.5, p[1] + dy * 0.5], [q[0] - dx * t, q[1] - dy * t]);
  }
  return out;
}

/** Scale points around a centre. */
export const scalePts = (pts, cx, cy, s) => pts.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]);

export class Scribble {
  constructor(prefix, { seed = 7, ink = C.ink } = {}) {
    this.prefix = prefix;
    this.ink = ink;
    this.defs = [];
    this.n = 0;
    this.rnd = rng(seed);
  }

  jit(a) {
    return (this.rnd() * 2 - 1) * a;
  }

  /**
   * A form: colour block + optional cel shadow + optional highlight flicks + drifting ink line.
   *   sw: line width (7 for characters at scale 1, 5 for small parts, 3.5 for faces)
   *   off: how far the line drifts off the block (8 big forms, 3 small parts, 0 faces)
   *   gap: 'open' leaves the line open, 'over' overshoots its start, 'none' closes it
   *   shade: shadow colour; depth: how far the shadow crescent reaches in (default from the size)
   *   light: highlight colour for one or two marker flicks on the upper left
   *   line: false for no outline
   */
  part(id, pts, fill, { sw = 7, gap = 'open', off = 8, shade, depth, light, line = true, shrink = 0.95 } = {}) {
    const a = this.rnd() * Math.PI * 2;
    const m = off * (0.7 + this.rnd() * 0.6);
    const ox = Math.cos(a) * m;
    const oy = Math.sin(a) * m;
    const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length;
    const cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
    const fpts = off ? pts.map(([x, y]) => [cx + (x - cx) * shrink - ox * 0.4, cy + (y - cy) * shrink - oy * 0.4]) : pts;
    const d = smooth(fpts, true);
    let out = '';
    if (shade) {
      const sid = `${this.prefix}-s${++this.n}`;
      this.defs.push(`<path id="${sid}" d="${d}"/>`);
      this.defs.push(`<clipPath id="${sid}-c"><use href="#${sid}"/></clipPath>`);
      const xs = fpts.map((p) => p[0]);
      const ys = fpts.map((p) => p[1]);
      const size = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      const dd = depth ?? Math.max(4, Math.min(22, size * 0.13));
      out += `<g clip-path="url(#${sid}-c)"><use href="#${sid}" fill="${shade}"/><use href="#${sid}" fill="${fill}" transform="translate(${r1(-dd)} ${r1(-dd * 0.9)})"/></g>`;
    } else {
      out += `<path fill="${fill}" d="${d}"/>`;
    }
    if (light) out += this.flicks(fpts, light, sw);
    if (line) out += this.outline(pts, { sw, gap, ox: ox * 0.6, oy: oy * 0.6, wob: off ? 3.5 : 0.8 });
    return `<g id="${id}">${out}</g>`;
  }

  /** The loose, unclosed ink line around points. */
  outline(pts, { sw = 7, gap = 'open', ox = 0, oy = 0, wob = 3.5, col = this.ink } = {}) {
    const n = pts.length;
    const s = Math.floor(this.rnd() * n);
    const count = gap === 'over' ? n + 2 : gap === 'none' ? n + 1 : n;
    const rot = [];
    for (let i = 0; i < count; i++) {
      const p = pts[(s + i) % n];
      rot.push([p[0] + ox + this.jit(wob), p[1] + oy + this.jit(wob)]);
    }
    if (gap === 'none') rot[rot.length - 1] = rot[0];
    return `<path fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" d="${smooth(rot, false)}"/>`;
  }

  /** One or two short highlight strokes inside the upper left of a form. */
  flicks(pts, col, sw) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    const w = x1 - x0;
    const h = y1 - y0;
    if (Math.min(w, h) < 26) return '';
    const cx = x0 + w * 0.3;
    const cy = y0 + h * 0.28;
    const rx = w * 0.17;
    const ry = h * 0.15;
    const arc = [
      [cx - rx, cy + ry * 0.9],
      [cx - rx * 0.6, cy - ry * 0.3],
      [cx + rx * 0.4, cy - ry],
    ];
    const lw = Math.max(3, Math.min(sw, w * 0.06));
    let out = `<path fill="none" stroke="${col}" stroke-width="${r1(lw)}" stroke-linecap="round" d="${smooth(arc, false)}"/>`;
    if (Math.min(w, h) > 90) {
      out += `<path fill="none" stroke="${col}" stroke-width="${r1(lw * 0.8)}" stroke-linecap="round" d="${smooth([[cx + rx * 0.9, cy - ry * 1.05], [cx + rx * 1.4, cy - ry * 1.1]], false)}"/>`;
    }
    return out;
  }

  /** A loose open ink stroke through points. */
  stroke(pts, { sw = 6, col = this.ink, wob = 2 } = {}) {
    const p = pts.map(([x, y]) => [x + this.jit(wob), y + this.jit(wob)]);
    return `<path fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" d="${smooth(p, false)}"/>`;
  }

  /** A flat shape without a line (shadows, spots, confetti). */
  flat(pts, fill, id) {
    return `<path${id ? ` id="${id}"` : ''} fill="${fill}" d="${smooth(pts, true)}"/>`;
  }

  /** A small lumpy dot. */
  dot(x, y, r, fill, id) {
    return this.flat(blob(this.rnd, x, y, r, r * 0.92, { n: 6, noise: 0.1 }), fill, id);
  }

  /** Flat contact shadow: a squashed lens, shifted a little to the lower right. */
  contact(cx, cy, rx, ry, fill, id) {
    const pts = [
      [cx - rx, cy],
      [cx - rx * 0.5, cy - ry * 0.85],
      [cx + rx * 0.4, cy - ry],
      [cx + rx * 1.05, cy - ry * 0.1],
      [cx + rx * 0.55, cy + ry * 0.9],
      [cx - rx * 0.45, cy + ry * 0.85],
    ];
    return this.flat(pts, fill, id);
  }

  /** An eye: cream oval, ink rim, ink pupil looking towards (lx, ly) in -1..1, cream glint upper left. */
  eye(id, x, y, { rx = 15, ry = 18, look = [0, 0], pupil = 0.55, lid = 0, lidFill = C.cream, rim = 3.5 } = {}) {
    const white = blob(this.rnd, x, y, rx, ry, { n: 8, noise: 0.03, rot: 0.2 });
    const px = x + look[0] * rx * 0.38;
    const py = y + look[1] * ry * 0.38;
    let out = `<path fill="${C.cream}" d="${smooth(white, true)}"/>`;
    out += this.flat(blob(this.rnd, px, py, rx * pupil, ry * pupil, { n: 7, noise: 0.04 }), this.ink);
    out += this.flat(blob(this.rnd, px - rx * pupil * 0.35, py - ry * pupil * 0.4, rx * 0.17, rx * 0.17, { n: 6, noise: 0.05 }), C.cream);
    if (lid) {
      // upper lid drops over the eye (lid 0..1) as a block in the given colour, cut along a curve
      const ly = y - ry + ry * 2 * lid;
      out += `<path fill="${lidFill}" d="M${r1(x - rx - 3)} ${r1(y - ry - 4)}L${r1(x + rx + 3)} ${r1(y - ry - 4)}L${r1(x + rx + 3)} ${r1(ly - 2)}Q${r1(x)} ${r1(ly + 5)} ${r1(x - rx - 3)} ${r1(ly + 2)}Z"/>`;
    }
    out += this.outline(white, { sw: rim, gap: 'none', wob: 0.6 });
    return `<g id="${id}">${out}</g>`;
  }
}

/** A straight rod from a to b (pole, shaft): extra points near the ends keep the curve from overshooting them. */
export function rod(a, b, w0, w1 = w0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ts = [0, 6 / l, 20 / l, 0.5, 1 - 20 / l, 1 - 6 / l, 1];
  return tube(ts.map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), ts.map((t) => w0 + (w1 - w0) * t));
}
/** A form with a drifting line that wobbles less than Scribble.part's fixed wobble (small parts and fur points). */
export function part(kk, id, pts, fill, { sw = 6, off = 4, wob = 1.6, gap = 'over', ...rest } = {}) {
  const g = kk.part(id, pts, fill, { ...rest, sw, off, gap, line: false });
  const a = kk.rnd() * Math.PI * 2;
  const m = off * (0.7 + kk.rnd() * 0.6) * 0.6;
  return g.replace(/<\/g>$/, `${kk.outline(pts, { sw, gap, ox: Math.cos(a) * m, oy: Math.sin(a) * m, wob })}</g>`);
}

// ---------------------------------------------------------------- compact markup (characters)

// Line attributes shared by every stroke of a character, set once on a wrapping group instead of on each path.
export const LINE = 'fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';

/**
 * Makes character markup smaller without changing the drawing: path data in whole units with relative commands, and
 * the shared line attributes dropped from the strokes (they inherit them from a LINE group). `digits: 1` keeps one
 * decimal, for long smooth lines that would get bumpy in whole units.
 */
export function compact(svg, { digits = 0 } = {}) {
  return svg
    .replace(/ fill="none"(?= stroke=)/g, '')
    .replace(/ stroke-linecap="round"/g, '')
    .replace(/ stroke-linejoin="round"/g, '')
    .replace(/(stroke="[^"]+") stroke-width="7"/g, '$1')
    .replace(/ d="([^"]+)"/g, (_, d) => ` d="${relPath(d, 10 ** digits)}"`);
}

/** Drops the inner part ids and the bare groups they leave behind (the pose and layer groups keep their ids). */
export function unwrap(svg) {
  const s = svg.replace(/<(g|path) id="[^"]+"/g, '<$1').replace(/ transform="translate\((-?[\d.]+) (-?[\d.]+)\)"/g, (_, a, b) => ` transform="translate(${Math.round(a)} ${Math.round(b)})"`);
  const stack = [];
  return s.replace(/<g\b[^>]*>|<\/g>/g, (t) => {
    if (t === '</g>') return stack.pop() ? '' : t;
    stack.push(t === '<g>');
    return t === '<g>' ? '' : t;
  });
}

const ARGS = { M: 2, L: 2, C: 6, Q: 4, Z: 0 };
function relPath(d, unit) {
  if (/[mlcqz]/.test(d)) return d; // already compact
  const toks = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  let out = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let i = 0;
  let first = true;
  const num = (v) => String(v / unit);
  const join = (vals) => vals.map(num).join(' ').replace(/ -/g, '-');
  while (i < toks.length) {
    const cmd = toks[i++];
    const n = ARGS[cmd];
    if (n === undefined) throw new Error(`relPath: unsupported ${cmd} in ${d.slice(0, 40)}`);
    if (cmd === 'Z') {
      out += 'z';
      cx = sx;
      cy = sy;
      continue;
    }
    const vals = toks.slice(i, i + n).map((t) => Math.round(Number(t) * unit));
    i += n;
    if (cmd === 'M' && first) {
      out += `M${join(vals)}`;
      first = false;
    } else {
      const rel = vals.map((v, j) => v - (j % 2 ? cy : cx));
      out += cmd.toLowerCase() + join(rel);
    }
    cx = vals[n - 2];
    cy = vals[n - 1];
    if (cmd === 'M') {
      sx = cx;
      sy = cy;
    }
  }
  return out;
}
