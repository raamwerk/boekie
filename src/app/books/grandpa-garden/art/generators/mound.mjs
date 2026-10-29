// The soil mound in cross-section, shared by pages 3 and 4 (same mound, same camera). The ground runs across the
// page at about y 390 and rises into a low mound (peak about (345, 288)); the cut face shows a topsoil band (soil,
// with crumbs and pebbles, the seed's pocket under the mound), a lighter band below it (soilLight), and sand at the
// bottom, behind the bottom text zone (y 600-760).
//
//   import { mound, MOUND } from './mound.mjs';
//   const m = mound(c, { overcast: true });
//   // midground: m.bands; subject: m.topsoil, then the seed at m.pocket
//   sunflower('seed-soil', { c, size: MOUND.seedSize, overcast: true }) placed with
//   translate(m.pocket) scale(MOUND.pocketScale)
//
// The markup has no wax filter: wrap it in the page's scenery wax filter (waxFilter defaults: wobble 2.6, tooth 0.5).
import { C } from './palette.mjs';
import { rng, smooth, roundForm } from './crayon.mjs';

/** Fixed geometry, in page units (600 x 800 canvas). */
export const MOUND = {
  /** Top of the mound. */
  peak: [345, 288],
  /** Ground level at the page edges. */
  ground: 390,
  /** Centre of the seed in its pocket (the origin of `sunflower('seed-soil')`). */
  pocket: [338, 368],
  /** Seed length to pass as `size` to `sunflower('seed-soil')` at scale 1. */
  seedSize: 24,
  /** Scale for the seed-soil group (with seedSize 24, the seed is about 29 long on the page). */
  pocketScale: 1.2,
  /** Topsoil bottom, light band bottom and sand top (approximate; the edges wave a little). */
  topsoilBottom: 518,
  sandTop: 582,
};

// The ground surface from the left page edge to the right one: flat, then the mound (steeper on the left, a longer
// slope to the right), then flat again.
const SURFACE = [
  [-30, 394], [40, 391], [120, 388], [190, 381], [236, 362], [274, 326], [312, 297], [345, 288], [380, 293],
  [420, 314], [462, 345], [506, 370], [560, 382], [630, 386],
];

/** The ground surface as an open path (for wet bands, splashes, grass along the top). */
export const surfaceD = smooth(SURFACE, { closed: false, tension: 0.9 });

/** Ground surface height at x (Catmull-Rom through SURFACE, the same curve `smooth` draws). */
export function surfaceAt(x) {
  const P = SURFACE;
  const n = P.length;
  const k = 0.9 / 6;
  for (let i = 0; i < n - 1; i++) {
    if (x > P[i + 1][0]) continue;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    const at = (t, j) => (1 - t) ** 3 * p1[j] + 3 * (1 - t) ** 2 * t * c1[j] + 3 * (1 - t) * t * t * c2[j] + t ** 3 * p2[j];
    let lo = 0, hi = 1;
    for (let s = 0; s < 30; s++) {
      const mid = (lo + hi) / 2;
      if (at(mid, 0) < x) lo = mid; else hi = mid;
    }
    return at(lo, 1);
  }
  return P[n - 1][1];
}

/**
 * The mound and its bands for crayon context `c`.
 * Options: `overcast` (page 3): no light strokes, softer shade.
 * Returns:
 * - bands: the sand and the light soil band (draw first, e.g. in midground);
 * - topsoil: the topsoil band with the mound as one form, plus crumbs and pebbles (draw over the bands);
 * - pocket: [x, y] where the seed-soil pocket goes; surfaceAt(x), surfaceD: the ground line.
 */
export function mound(c, { overcast = false } = {}) {
  const T = MOUND.topsoilBottom;
  const S = MOUND.sandTop;
  const topsoilD = smooth(
    [...SURFACE, [630, T - 4], [470, T + 3], [300, T - 2], [130, T + 4], [-30, T]],
    { tension: 0.9 },
  );
  const lightBandD = smooth([[-30, T - 10], [150, T - 6], [330, T - 12], [500, T - 6], [630, T - 12], [630, S + 6], [440, S + 2], [240, S + 8], [-30, S + 2]], { tension: 0.5 });
  const sandD = smooth([[-30, S - 4], [200, S + 2], [400, S - 3], [630, S + 1], [630, 830], [-30, 830]], { tension: 0.5 });

  const soft = overcast ? { light: null, shadeOpacity: 0.4 } : {};
  const bands =
    `<g id="mound-bands">` +
    c.form(sandD, { fill: C.sand, shade: C.sandShade, line: null, depth: 8, texOpacity: 0.08 }) +
    c.form(lightBandD, { fill: C.soilLight, shade: C.soil, line: C.soil, lw: 1.6, depth: 9, texOpacity: 0.35, shadeOpacity: overcast ? 0.35 : 0.45 }) +
    `</g>`;

  // crumbs scattered through the topsoil (denser near the surface), a few pebbles
  const cr = rng(41);
  const crumbs = [];
  for (let i = 0; i < 46; i++) {
    const x = -10 + cr() * 620;
    const top = surfaceAt(x) + 12;
    const y = top + Math.pow(cr(), 1.4) * (T - 12 - top);
    if (Math.hypot(x - MOUND.pocket[0], (y - MOUND.pocket[1]) * 1.3) < 72) continue; // keep the pocket clear
    crumbs.push(roundForm(x, y, 2 + cr() * 2.6, 1.4 + cr() * 1.6, { n: 6, wobble: 0.25, seed: i, rotate: cr() * 3 }));
  }
  const pebbles = [
    [92, 452, 11, 7.5, 0.2], [214, 492, 8, 5.5, -0.3], [478, 444, 9.5, 6.5, 0.4], [560, 488, 12, 7, -0.1], [410, 492, 6, 4.2, 0.1],
  ].map(([x, y, rx, ry, rot], i) => roundForm(x, y, rx, ry, { n: 7, wobble: 0.14, seed: 60 + i, rotate: rot }));

  const topsoil =
    `<g id="mound">` +
    c.form(topsoilD, { fill: C.soil, shade: C.soilShade, light: C.soilLight, line: C.soilLine, lw: 2, depth: 10, lightDepth: 16, texOpacity: 0.4, ...soft }) +
    `<path d="${crumbs.join('')}" fill="${C.soilLine}" opacity="0.4"/>` +
    c.form(pebbles.join(''), { fill: C.soilShade, shade: C.soilLine, line: C.soilLine, lw: 1.4, depth: 3.5, texOpacity: 0, shadeOpacity: 0.5 }) +
    `</g>`;

  return { bands, topsoil, pocket: MOUND.pocket, surfaceAt, surfaceD };
}

