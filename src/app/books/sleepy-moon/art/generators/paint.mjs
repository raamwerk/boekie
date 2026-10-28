// Shared drawing helpers for "De maan kan niet slapen": watercolour washes, paper, glow, stars and hills.
// Every generator of the book imports these; nothing here is copied into a generator.
//
// Style (see ../style-guide.md): layered transparent washes with bled, wobbly edges and a darker pigment rim,
// warm moonlight glow, cold paper grain. No outlines on scenery.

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
export function roundForm(cx, cy, rx, ry, { n = 10, wobble = 0.03, seed = 1, rotate = 0 } = {}) {
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rotate;
    const k = 1 + (rand() * 2 - 1) * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

/** A hill or wash band: a smooth ridge through `ridge` points, closed down to `bottom`. */
export function hill(ridge, bottom = 820) {
  const top = smooth(ridge, { closed: false });
  const [x0] = ridge[0];
  const [x1] = ridge[ridge.length - 1];
  return `${top}L${r(x1)} ${bottom}L${r(x0)} ${bottom}Z`;
}

/** A tapered brush mark from p0 to p1, bowing through `bend` (offset of the midpoint), `w` wide in the middle. */
export function mark([x0, y0], [x1, y1], bend, w) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = -(y1 - y0) / len;
  const ny = (x1 - x0) / len;
  const c = (o) => `${r(mx + nx * (bend * 2 + o))} ${r(my + ny * (bend * 2 + o))}`;
  return `M${r(x0)} ${r(y0)}Q${c(w)} ${r(x1)} ${r(y1)}Q${c(-w)} ${r(x0)} ${r(y0)}Z`;
}

/** A four-pointed twinkle star with concave sides; `size` is the long arm. */
export function twinkle(x, y, size, rot = 0) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + (i * Math.PI) / 2;
    const arm = i % 2 ? size * 0.72 : size;
    pts.push([x + Math.cos(a) * arm, y + Math.sin(a) * arm]);
  }
  const w = size * 0.16;
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < 4; i++) {
    const a = rot + ((i + 0.5) * Math.PI) / 2;
    const [nx, ny] = pts[(i + 1) % 4];
    d += `Q${r(x + Math.cos(a) * w)} ${r(y + Math.sin(a) * w)} ${r(nx)} ${r(ny)}`;
  }
  return d + 'Z';
}

/**
 * Watercolour edge: displaces the edge of a wash with low-frequency noise and softens it a little.
 * `scale` is the bleed in canvas units: 6 for scenery, 2.5 for characters.
 * `region` is [x, y, w, h] in the user space of the element that uses it (default: the canvas plus a margin).
 * It must be in user space: resvg crashes on displacement maps with a fractional bounding-box region.
 */
export function washFilter(id, { scale = 6, blur = 0.7, seed = 3, region = [-20, -20, 640, 840] } = {}) {
  const [x, y, w, h] = region;
  return (
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>` +
    `<feGaussianBlur stdDeviation="${blur}"/></filter>`
  );
}

/** Soft blur for glows and mist; keep `std` small. */
export function softFilter(id, std = 6) {
  return `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${std}"/></filter>`;
}

/**
 * Cold-pressed paper: fine tooth (dark specks) plus large, faint pigment blooms (multiplied, pale violet).
 * Draw with `paper(idPrefix)` in the `texture` layer, last.
 */
export function paperDefs(p) {
  return [
    `<filter id="${p}-tooth" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="11"/>` +
      `<feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.16  1.6 0 0 0 -0.82"/></filter>`,
    `<filter id="${p}-bloom" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.007 0.011" numOctaves="3" seed="5"/>` +
      `<feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.56  0 0 0 0 0.86  0 0 2.4 0 -1.1"/></filter>`,
  ];
}

export function paper(p, { tooth = 0.2, bloom = 0.36 } = {}) {
  return (
    `<rect width="600" height="800" filter="url(#${p}-bloom)" opacity="${bloom}" style="mix-blend-mode:multiply"/>` +
    `<rect width="600" height="800" filter="url(#${p}-tooth)" opacity="${tooth}"/>`
  );
}

/** Radial glow gradient (userSpaceOnUse) around a light. */
export function glowGradient(id, cx, cy, radius, colour = '#ffe49a', opacity = 0.4) {
  return (
    `<radialGradient id="${id}" cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${colour}" stop-opacity="${opacity}"/>` +
    `<stop offset="0.35" stop-color="${colour}" stop-opacity="${r(opacity * 0.45 * 100) / 100}"/>` +
    `<stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`
  );
}

/** Vertical gradient from a list of [offset, colour] stops, in canvas units. */
export function verticalGradient(id, y0, y1, stops) {
  return (
    `<linearGradient id="${id}" x1="0" y1="${y0}" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse">` +
    stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('') +
    `</linearGradient>`
  );
}

/** A larger star with a soft halo; `gid` is a radial gradient made by glowGradient-like defs (objectBoundingBox). */
export function glowStar(x, y, size, rot, fill, gid) {
  const h = size * 2.6;
  return `<path d="${roundForm(x, y, h, h, { n: 8, wobble: 0.05, seed: Math.round(x) })}" fill="url(#${gid})"/><path d="${twinkle(x, y, size, rot)}" fill="${fill}"/>`;
}

/** Scatter of small stars and dots, avoiding `keepOut(x, y)` regions. */
export function starfield({ seed = 1, count = 40, x0 = 0, x1 = 600, y0 = 0, y1 = 500, keepOut = () => false, fill = '#fbe9b4' }) {
  const rand = rng(seed);
  const out = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 20) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    if (keepOut(x, y)) continue;
    const big = rand();
    if (big > 0.86) out.push(`<path d="${twinkle(x, y, 5 + rand() * 6, rand() * 0.5 - 0.25)}" fill="${fill}"/>`);
    else out.push(`<path d="${roundForm(x, y, 0.8 + big * 1.6, 0.8 + big * 1.6, { n: 5, wobble: 0.15, seed: tries })}" fill="${fill}" opacity="${r(0.45 + big * 0.5)}"/>`);
  }
  return out.join('');
}
