// Shared drawing helpers for the fox-friend generators: the beech wood (trunks, foliage, ferns, grass, flowers)
// in the shading model of art/style-guide.md. Page generators import these instead of copying them.
//
//   import { f, rng, forest } from './forest.mjs';
//   const defs = [];
//   const { trunk, foliage, fern, ... } = forest(P, defs);   // P: the page's palette (see style guide)
//
// forest() keeps one id counter per page: shapes that need a clip push their path and clipPath into `defs`
// as `fol-N` / `trunk-N`. Page-specific helpers that need an id use the returned nextId().

/** Coordinates rounded to one decimal, without "-0". */
export const f = (n) => {
  const v = Math.round(n * 10) / 10;
  return (Object.is(v, -0) ? 0 : v).toString();
};

/** Seeded random numbers (mulberry32): the same seed always gives the same drawing. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Moves every x coordinate of a path by dx (paths with absolute commands and x/y pairs only). */
export function shiftD(d, dx) {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 === 0 ? f(+n + dx) : n));
}

/** Lumpy closed outline around (cx,cy): bushes, foliage, light clusters. `flat` flattens the underside. */
export function clumpD(cx, cy, rx, ry, n, seed, flat = 0.5) {
  const r = rng(seed);
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + (r() - 0.5) * (Math.PI / n) * 0.8;
    const s = 0.84 + r() * 0.1;
    let y = Math.sin(a) * ry * s;
    if (y > 0) y *= 1 - flat * 0.35;
    pts.push([cx + Math.cos(a) * rx * s, cy + y]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 0; k < n; k++) {
    const p = pts[k], q = pts[(k + 1) % n];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const a = Math.atan2(m[1] - cy, m[0] - cx);
    const down = Math.sin(a) > 0.2 ? 1 - flat : 1;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const bulge = len * (0.32 + r() * 0.3) * down;
    const o = [Math.cos(a) * bulge, Math.sin(a) * bulge];
    d += ` C${f(p[0] + o[0] * 1.3)} ${f(p[1] + o[1] * 1.3)} ${f(q[0] + o[0] * 1.3)} ${f(q[1] + o[1] * 1.3)} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}

/** One grass blade standing at (x,y), leaning dx. */
export function blade(x, y, h, dx, w) {
  return `M${f(x - w)} ${f(y)} C${f(x - w * 0.6)} ${f(y - h * 0.5)} ${f(x + dx * 0.4)} ${f(y - h * 0.85)} ${f(x + dx)} ${f(y - h)} C${f(x + dx * 0.3)} ${f(y - h * 0.75)} ${f(x + w * 0.5)} ${f(y - h * 0.4)} ${f(x + w)} ${f(y)} Z`;
}

/** A tuft of n blades (path data only; the caller picks the fill). */
export function tuft(x, y, h, seed, n = 5) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    d += blade(x + t * h * 0.5, y, h * (0.6 + r() * 0.5) * (1 - Math.abs(t) * 0.6), t * h * 0.9 + (r() - 0.5) * 10, 2.5 + r() * 2);
  }
  return d;
}

/** Flower stem from (x0,y0) up to (x1,y1), tapering, bent sideways by `bend`. */
export function stem(x0, y0, x1, y1, bend, w = 2.2) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
  return `M${f(x0 - w)} ${f(y0)} Q${f(mx - w * 0.5)} ${f(my)} ${f(x1 - 0.6)} ${f(y1)} L${f(x1 + 0.6)} ${f(y1)} Q${f(mx + w * 0.5)} ${f(my)} ${f(x0 + w)} ${f(y0)} Z`;
}

/** A single leaf from (x,y) at angle `ang`, without fill. */
export function leaf(x, y, len, ang, w) {
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" d="M0 0 C${f(len * 0.3)} ${f(-w)} ${f(len * 0.75)} ${f(-w * 0.8)} ${f(len)} 0 C${f(len * 0.7)} ${f(w * 0.6)} ${f(len * 0.3)} ${f(w * 0.7)} 0 0 Z"/>`;
}

/** Fern frond: curved rachis with tapering leaflets. */
export function fern(x, y, len, ang, curl, seed, fill) {
  const r = rng(seed);
  let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" fill="${fill}">`;
  const n = 11;
  const d = `M-2 0 Q${f(len * 0.5)} ${f(-curl)} ${f(len)} ${f(-curl * 0.4)} Q${f(len * 0.5)} ${f(-curl + 3)} 2 0 Z`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = len * t, py = -curl * (2 * t * (1 - t)) * 2 * 0.5 - curl * 0.4 * t * t;
    const l = len * 0.26 * (1 - t * 0.8) * (0.9 + r() * 0.2);
    for (const side of [-1, 1]) {
      const a = side * (62 - t * 20);
      g += `<path transform="translate(${f(px)} ${f(py)}) rotate(${f(-a)})" d="M0 -2 C${f(l * 0.3)} -5 ${f(l * 0.8)} -3 ${f(l)} 0 C${f(l * 0.8)} 3 ${f(l * 0.3)} 5 0 2 Z"/>`;
    }
  }
  return g + `<path d="${d}"/></g>`;
}

/**
 * Helpers that use the page's palette P (leaf, bark, barkDark, barkMark, butter, butterCentre, and rim for
 * sunset trunks) and add clip paths to the page's `defs`.
 */
export function forest(P, defs) {
  let uid = 0;
  const nextId = () => ++uid;

  // A foliage mass with a shadow crescent (lower left) and a light cluster (upper right).
  // c: base, shade, light (false for none), n, flat, dx/dy (shift of the lit copy, as a share of rx/ry).
  function foliage(cx, cy, rx, ry, seed, c = {}) {
    const base = c.base ?? P.leaf, shade = c.shade ?? P.leafShade, light = c.light === undefined ? P.leafLight : c.light;
    const id = `fol-${nextId()}`;
    const d = clumpD(cx, cy, rx, ry, c.n ?? Math.round(10 + (rx + ry) / 9), seed, c.flat ?? 0.5);
    defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
    let g = `<use href="#${id}" fill="${shade}"/>`;
    // the clip sits on a wrapping group, so it stays put while the lit copy shifts towards the light
    g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${base}" transform="translate(${f(rx * (c.dx ?? 0.16))} ${f(-ry * (c.dy ?? 0.26))})"/>`;
    if (light) g += `<path d="${clumpD(cx + rx * 0.32, cy - ry * 0.4, rx * 0.34, ry * 0.3, 11, seed + 7, 0.6)}" fill="${light}" clip-path="url(#${id}-c)"/>`;
    return g + '</g>';
  }

  // Tapered trunk with a root flare; light from the right, shade strip on the left.
  // c: lean, fill, shade (false for none), shadeColour, shadeShare, fade (gradient id), rim (opacity of a warm
  // sun-side edge in P.rim).
  function trunk(x, yBase, yTop, wBase, wTop, seed, c = {}) {
    const r = rng(seed);
    const lean = c.lean ?? (r() - 0.5) * 10;
    const xl = x - wBase / 2, xr = x + wBase / 2;
    const tl = x + lean - wTop / 2, tr = x + lean + wTop / 2;
    const flare = wBase * 0.45;
    const d = `M${f(xl - flare)} ${f(yBase)} C${f(xl - 2)} ${f(yBase - 8)} ${f(xl)} ${f(yBase - 30)} ${f(xl + 1)} ${f(yBase - 60)} C${f(xl + 3)} ${f((yBase + yTop) / 2)} ${f(tl)} ${f(yTop + 60)} ${f(tl)} ${f(yTop)} L${f(tr)} ${f(yTop)} C${f(tr)} ${f(yTop + 60)} ${f(xr - 3)} ${f((yBase + yTop) / 2)} ${f(xr - 1)} ${f(yBase - 60)} C${f(xr)} ${f(yBase - 30)} ${f(xr + 2)} ${f(yBase - 8)} ${f(xr + flare)} ${f(yBase)} Z`;
    const id = `trunk-${nextId()}`;
    defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}-c"><use href="#${id}"/></clipPath>`);
    let g = `<use href="#${id}" fill="${c.fill ?? P.bark}"/>`;
    // shade strip inside the trunk on the left (the clip sits on a wrapping group, so it does not move with the copy)
    if (c.shade !== false) g += `<g clip-path="url(#${id}-c)"><use href="#${id}" fill="${c.shadeColour ?? P.barkDark}" transform="translate(${f(-wBase * (c.shadeShare ?? 0.42))} 0)"/></g>`;
    // sunset: a thin warm edge on the sun side of near trunks, clipped inside the trunk like the shade strip
    if (c.rim) g += `<g clip-path="url(#${id}-c)" opacity="${c.rim}"><path d="${d} ${shiftD(d, -wBase * 0.1)}" fill-rule="evenodd" fill="${P.rim}"/></g>`;
    if (c.fade) g += `<use href="#${id}" fill="url(#${c.fade})"/>`;
    return g;
  }

  // Four faint horizontal bark marks on a mid trunk.
  function barkMarks(x, yb, w, seed, fill = P.barkMark) {
    const r = rng(seed + 300);
    let d = '';
    for (let i = 0; i < 4; i++) {
      const y = yb - 40 - r() * 170, cx = x + (r() - 0.3) * w * 0.5, l = w * (0.25 + r() * 0.2);
      d += `M${f(cx - l)} ${f(y)} C${f(cx - l / 2)} ${f(y - 2.5)} ${f(cx + l / 2)} ${f(y - 2.5)} ${f(cx + l)} ${f(y)} C${f(cx + l / 2)} ${f(y + 1.5)} ${f(cx - l / 2)} ${f(y + 1.5)} ${f(cx - l)} ${f(y)} Z`;
    }
    return `<path d="${d}" fill="${fill}" opacity="0.55"/>`;
  }

  // Five-petal flower head at (x,y); petals facing away from the light take the shade colour.
  function flower(x, y, rad, rot, col, shade, seed, squash = 0.75) {
    const r = rng(seed);
    let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(1 ${squash})">`;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 360 + r() * 12;
      const L = rad * (0.9 + r() * 0.2), W = rad * 0.55;
      const d = `M0 0 C${f(W * 0.9)} ${f(-L * 0.2)} ${f(W)} ${f(-L * 0.85)} 0 ${f(-L)} C${f(-W)} ${f(-L * 0.85)} ${f(-W * 0.9)} ${f(-L * 0.2)} 0 0 Z`;
      const ang = ((a % 360) + 360) % 360;
      g += `<path transform="rotate(${f(a)})" d="${d}" fill="${ang > 150 && ang < 290 ? shade : col}"/>`;
    }
    g += `<path d="M${f(-rad * 0.28)} 0 C${f(-rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} ${f(-rad * 0.36)} ${f(rad * 0.28)} 0 C${f(rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} ${f(rad * 0.3)} ${f(-rad * 0.28)} 0 Z" fill="${col === P.butter ? P.butterCentre : P.butter}"/>`;
    return g + '</g>';
  }

  return { nextId, foliage, trunk, barkMarks, flower };
}
