// Shared drawing helpers for "In de tuin van opa": wax crayon and coloured pencil on warm white paper.
// Every generator of the book imports these; nothing here is copied into a generator.
//
// Style (see ../style-guide.md): every form is a built path, filled with waxy crayon colour (paper tooth
// showing through), with visible diagonal pencil strokes, a hatched shadow on the lower right (light from the
// upper left), lighter strokes on the lit upper left, and a crayon outline that is thicker on the shadow side.

/** Round to at most 1 decimal. */
export const r = (n) => Math.round(n * 10) / 10;

/** Seeded random generator (mulberry32): same seed, same picture. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth path through points (Catmull-Rom as cubic Béziers). Closed by default. */
export function smooth(points, { closed = true, tension = 1 } = {}) {
  const n = points.length;
  const p = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const k = tension / 6;
    d += `C${r(p1[0] + (p2[0] - p0[0]) * k)} ${r(p1[1] + (p2[1] - p0[1]) * k)} ${r(p2[0] - (p3[0] - p1[0]) * k)} ${r(
      p2[1] - (p3[1] - p1[1]) * k,
    )} ${r(p2[0])} ${r(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

/** A hand-drawn round form: an ellipse with a slightly irregular radius, never a perfect primitive. */
export function roundForm(cx, cy, rx, ry, { n = 10, wobble = 0.04, seed = 1, rotate = 0 } = {}) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rotate;
    const k = 1 + (rand() * 2 - 1) * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

/** Rotate points by `deg` around `[ox, oy]`, then move them by `[dx, dy]`. */
export function turn(points, deg, [ox, oy] = [0, 0], [dx, dy] = [0, 0]) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return points.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s + dx, oy + (x - ox) * s + (y - oy) * c + dy]);
}

/**
 * Reverse a closed outline if needed so it winds like tube() (negative shoelace area). The parts of a `merged`
 * form must all wind the same way, or nonzero filling cuts holes where they overlap.
 */
export function windTubeWay(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  return a > 0 ? [...pts].reverse() : pts;
}

/** Mirror points horizontally around x = 0 (for `facing` options; shading is applied after, so it stays correct). */
export const mirror = (points) => points.map(([x, y]) => [-x, y]);

/**
 * A tapered tube along a polyline (arms, legs, stems): `w` is the width at each point (or [start, end]).
 * Round ends. Returns a closed smooth path.
 */
export function tube(pts, w, { capStart = 0.5, capEnd = 0.5 } = {}) {
  const n = pts.length;
  const width = (i) => (Array.isArray(w) && w.length === n ? w[i] : Array.isArray(w) ? w[0] + ((w[1] - w[0]) * i) / (n - 1) : w);
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const h = width(i) / 2;
    left.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
    right.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
  }
  const dir = (i, j) => {
    const len = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) || 1;
    return [(pts[j][0] - pts[i][0]) / len, (pts[j][1] - pts[i][1]) / len];
  };
  const [ex, ey] = dir(n - 2, n - 1);
  const [sx, sy] = dir(1, 0);
  const end = [pts[n - 1][0] + ex * width(n - 1) * capEnd, pts[n - 1][1] + ey * width(n - 1) * capEnd];
  const start = [pts[0][0] + sx * width(0) * capStart, pts[0][1] + sy * width(0) * capStart];
  return smooth([...left, end, ...right.reverse(), start]);
}

/** A pointed leaf or petal from `base` to `tip`, `w` wide, bowing sideways by `bend` (fraction of the length). */
export function leaf([x0, y0], [x1, y1], w, { bend = 0, fat = 0.42, tipW = 0 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const nx = -uy;
  const ny = ux;
  const at = (t, side) => {
    const b = Math.sin(Math.PI * t) * bend * len;
    const k = t < fat ? Math.sin((Math.PI / 2) * (t / fat)) : Math.cos((Math.PI / 2) * ((t - fat) / (1 - fat)));
    const half = (w / 2) * Math.pow(Math.max(0, k), 0.75);
    return [x0 + ux * len * t + nx * (b + side * half), y0 + uy * len * t + ny * (b + side * half)];
  };
  const ts = [0.12, 0.3, fat, 0.68, 0.88];
  const tipL = [x1 + nx * tipW, y1 + ny * tipW];
  return smooth([[x0, y0], ...ts.map((t) => at(t, 1)), tipL, ...ts.reverse().map((t) => at(t, -1))], { tension: 0.9 });
}

/** Bounding box of absolute path data (all coordinates are taken as x/y pairs; good enough for masks and hatching). */
export function bbox(d) {
  const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
    y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}

/**
 * Crayon filter: a small hand wobble on the edges, plus specks of paper showing through the wax.
 * The specks are paper-coloured (not holes), so a form never shows what lies behind it.
 * `region` is [x, y, w, h] in the user space of the element that uses it (resvg needs user-space regions).
 * `tooth` 0..1: how much paper shows through (0.5 is the book's standard).
 */
export function waxFilter(id, { region = [-20, -20, 640, 840], wobble = 2.6, tooth = 0.5, seed = 7, paperColour = '#fff8ea' } = {}) {
  const [x, y, w, h] = region;
  const [pr, pg, pb] = [1, 3, 5].map((i) => Math.round((parseInt(paperColour.slice(i, i + 2), 16) / 255) * 1000) / 1000);
  const a = 7;
  const thr = 0.7 - tooth * 0.1;
  return (
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${seed}" result="w"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="w" scale="${wobble}" xChannelSelector="R" yChannelSelector="G" result="s"/>` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.62 0.3" numOctaves="3" seed="${seed + 4}" result="g"/>` +
    `<feColorMatrix in="g" values="0 0 0 0 ${pr}  0 0 0 0 ${pg}  0 0 0 0 ${pb}  ${a} 0 0 0 ${Math.round(-a * thr * 100) / 100}" result="m"/>` +
    `<feComposite in="m" in2="s" operator="in" result="k"/>` +
    `<feMerge><feMergeNode in="s"/><feMergeNode in="k"/></feMerge></filter>`
  );
}

/** Paper: the warm white ground plus a faint tooth. `paperBase()` goes first in `background`, `paper()` last in `texture`. */
export function paperDefs(p) {
  return [
    `<filter id="${p}-tooth" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="21"/>` +
      `<feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.3  0 0 0 0 0.24  1.7 0 0 0 -0.9"/></filter>`,
  ];
}
export const paperBase = (colour = '#fff8ea') => `<rect width="600" height="800" fill="${colour}"/>`;
export const paper = (p, opacity = 0.14) => `<rect width="600" height="800" filter="url(#${p}-tooth)" opacity="${opacity}"/>`;

/**
 * Pencil stroke kinds: rows of broken, slightly bowed strokes along the book's stroke angle (-58°, lower left to
 * upper right). `gap` is the row spacing, `w` the stroke width, `cover` the fraction of each row that is drawn.
 */
export const STROKES = {
  tex: { gap: 6, w: 2, cover: 0.7, seed: 5 }, // texture over a whole form
  light: { gap: 5, w: 2.4, cover: 0.85, seed: 8 }, // lit side
  shade: { gap: 4, w: 2.4, cover: 0.9, seed: 11 }, // shadow side, contact shadows
  sparse: { gap: 7, w: 2.2, cover: 0.55, seed: 2 }, // big calm areas (grass, far planes)
  sky: { gap: 9, w: 3.2, cover: 0.6, seed: 2, angle: -9 }, // sky: broad, nearly level strokes (diagonal ones read as rain)
};

/**
 * A drawing context: collects defs (one per line) and builds shaded crayon forms with unique ids.
 *   const c = new Crayon('ss');
 *   c.form(d, { fill, shade, light, line })
 * Strokes are white patterns used as masks, so one pattern serves every colour.
 */
export class Crayon {
  constructor(prefix, { angle = -58, light = [-0.6, -0.8] } = {}) {
    this.p = prefix;
    this.defs = [];
    this.n = 0;
    this.angle = angle;
    this.light = light;
    this.kinds = new Set();
    this.defs.push(
      `<filter id="${prefix}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>`,
    );
  }

  id(name = 'f') {
    this.n += 1;
    return `${this.p}-${name}${this.n}`;
  }

  /** The mask reference for a stroke kind (see STROKES). */
  strokes(kind) {
    const id = `${this.p}-strokes-${kind}`;
    if (!this.kinds.has(kind)) {
      this.kinds.add(kind);
      const { gap, w, cover, seed, angle = this.angle } = STROKES[kind];
      const rand = rng(seed);
      const W = 90;
      const rows = Math.max(4, Math.round(60 / gap));
      const H = rows * gap;
      const thin = [];
      const thick = [];
      for (let i = 0; i < rows; i++) {
        const y = i * gap + gap / 2 + (rand() - 0.5) * gap * 0.35;
        let x = rand() * W;
        const endX = x + W;
        while (x < endX) {
          const run = Math.min(12 + rand() * 34, endX - x);
          const bow = (rand() - 0.5) * 2.2;
          const drop = (rand() - 0.5) * 1.2;
          const seg = (ox) => `M${r(x + ox)} ${r(y)}Q${r(x + ox + run / 2)} ${r(y + bow)} ${r(x + ox + run)} ${r(y + drop)}`;
          const target = rand() < 0.5 ? thin : thick;
          target.push(seg(0));
          if (x + run > W) target.push(seg(-W));
          x += run / cover;
        }
      }
      const path = (segs, sw) =>
        segs.length ? `<path d="${segs.join('')}" fill="none" stroke="#fff" stroke-width="${r(sw)}" stroke-linecap="round"/>` : '';
      const R = 'x="-3000" y="-3000" width="6000" height="6000"';
      this.defs.push(
        `<pattern id="${id}-p" patternUnits="userSpaceOnUse" width="${W}" height="${r(H)}" patternTransform="rotate(${angle})">` +
          path(thin, w * 0.75) + path(thick, w * 1.15) + `</pattern>`,
        `<mask id="${id}" maskUnits="userSpaceOnUse" ${R}><rect ${R} fill="url(#${id}-p)"/></mask>`,
      );
    }
    return `url(#${id})`;
  }

  /** Any path filled with pencil strokes of one colour. */
  hatched(d, colour, kind = 'tex', opacity = 1) {
    return `<path d="${d}" fill="${colour}" mask="${this.strokes(kind)}"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
  }

  /**
   * One shaded crayon form.
   * - fill: base colour; tex: stroke colour over the whole form (default: shade) at `texOpacity`;
   * - shade: shadow colour, laid as a soft wash plus dense strokes on the side away from the light;
   * - light: optional lighter strokes on the lit side; line: outline colour (null for none), `lw` its width.
   * - under: svg drawn on the base colour, clipped to the form (stripes, patterns), before the shading;
   * - depth: how far (canvas units) the shadow reaches in from the edge; `lightDepth` the same for the light.
   * - merged: `d` is several overlapping parts that make one form (an arm and its hand, a finger, a thumb), all
   *   wound the same way (see `windTubeWay`). The outline then only shows along the outside of the silhouette:
   *   every stroke is masked to a band as wide as its inner half, so there are no seams or doll joints where the
   *   parts overlap. Suggest inner edges (fingers, a thumb in front of the palm) with light `extra` lines.
   */
  form(d, {
    fill, shade, light = null, line = null, lw = 3, depth = 10, lightDepth = 8,
    tex = null, texOpacity = 0.35, shadeOpacity = 0.55, id = null, extra = '', under = '', merged = false,
  }) {
    const sid = id ?? this.id('f');
    const [lx, ly] = this.light;
    const [bx, by, bw, bh] = bbox(d);
    const m = 12;
    const box = `x="${r(bx - m)}" y="${r(by - m)}" width="${r(bw + 2 * m)}" height="${r(bh + 2 * m)}"`;
    const region = `maskUnits="userSpaceOnUse" ${box}`;
    const use = (attrs) => `<use href="#${sid}" ${attrs}/>`;
    this.defs.push(`<path id="${sid}" d="${d}"/>`);
    /** An outline stroke of width `w`; for merged forms masked to the outside band (the eroded inside is cut away). */
    const stroke = (w) => {
      const s = use(`fill="none" stroke="${line}" stroke-width="${r(w)}" stroke-linejoin="round"`);
      if (!merged) return s;
      const er = r(w / 2);
      const fid = `${this.p}-erode${String(er).replace('.', '_')}`;
      if (!this.defs.some((x) => x.startsWith(`<filter id="${fid}"`))) {
        this.defs.push(`<filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="erode" radius="${er}"/></filter>`);
      }
      const mid = this.id('o');
      this.defs.push(`<mask id="${mid}" ${region}><rect ${box} fill="#fff"/><use href="#${sid}" fill="#000" filter="url(#${fid})"/></mask>`);
      return `<g mask="url(#${mid})">${s}</g>`;
    };
    const out = [`<g id="${sid}-form">`, use(`fill="${fill}"`)];
    if (under) {
      this.defs.push(`<clipPath id="${sid}-c"><use href="#${sid}"/></clipPath>`);
      out.push(`<g clip-path="url(#${sid}-c)">${under}</g>`);
    }
    if (texOpacity > 0) out.push(use(`fill="${tex ?? shade}" mask="${this.strokes('tex')}" opacity="${texOpacity}"`));
    if (light) {
      this.defs.push(
        `<mask id="${sid}-l" ${region}><use href="#${sid}" fill="#fff"/><use href="#${sid}" transform="translate(${r(-lx * lightDepth)} ${r(-ly * lightDepth)})" fill="#000" filter="url(#${this.p}-soft)"/></mask>`,
      );
      out.push(`<g mask="url(#${sid}-l)">${use(`fill="${light}" mask="${this.strokes('light')}"`)}</g>`);
    }
    if (shade) {
      this.defs.push(
        `<mask id="${sid}-m" ${region}><use href="#${sid}" fill="#fff" stroke="#fff" stroke-width="${r(lw * 2)}"/><use href="#${sid}" transform="translate(${r(lx * depth)} ${r(ly * depth)})" fill="#000" filter="url(#${this.p}-soft)"/></mask>`,
      );
      out.push(
        `<g mask="url(#${sid}-m)">${use(`fill="${shade}" opacity="${shadeOpacity}"`)}` +
          use(`fill="${shade}" mask="${this.strokes('shade')}"`) +
          (line ? stroke(lw * 1.7) : '') +
          `</g>`,
      );
    }
    out.push(extra);
    if (line) out.push(stroke(lw * 0.8));
    out.push('</g>');
    return out.join('');
  }

  /** A crayon line (open path), e.g. a crease, a mouth, a stem vein. */
  line(d, colour, w = 2.4, extra = '') {
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${r(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  }

  /** A soft contact shadow: a flat lens of hatched shadow under something that touches the ground. */
  contact(cx, cy, rx, ry, colour, opacity = 0.45) {
    const d = roundForm(cx + rx * 0.08, cy, rx, ry, { n: 8, wobble: 0.06, seed: Math.round(Math.abs(cx + cy)) });
    return `<g opacity="${opacity}"><path d="${d}" fill="${colour}" opacity="0.5" filter="url(#${this.p}-soft)"/>${this.hatched(d, colour, 'shade')}</g>`;
  }
}

/**
 * A sunflower-type leaf: heart-shaped base with two round lobes at the stalk, tapering to a pointed tip that droops
 * under its own weight (`droop` in fractions of the length, pulled straight down). `w` is the widest width.
 */
export function heartLeaf([x0, y0], [x1, y1], w, { droop = 0.12, lean = 0 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const local = [
    [0, 0], [0.04, 0.3], [0.17, 0.5], [0.36, 0.48 + lean], [0.58, 0.32 + lean], [0.8, 0.13], [1, 0],
    [0.8, -0.1], [0.58, -0.28 + lean], [0.36, -0.46 + lean], [0.17, -0.5], [0.04, -0.3],
  ];
  return smooth(
    local.map(([u, v]) => [x0 + ux * len * u - uy * w * v, y0 + uy * len * u + ux * w * v + droop * len * u * u]),
    { tension: 0.9 },
  );
}
