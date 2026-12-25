// The plants of the wood in egg-in-the-attic: bushes, ferns, leaves and grass, for every page that plays there.
// `d` is a `drawing()`; colours are pairs as in palette.mjs, a frond takes one flat colour.
import { place } from '../../../../series/three-bears/art/generators/ink.mjs';

/** A leaf from its stalk at x, y, `len` long towards `deg`, with a pointed tip. `bend` curves it. */
export const leafShape = (x, y, len, width, deg, bend = 0) =>
  place(x, y, deg)([[0, 0], [len * 0.22, -width * 0.42 + bend * 0.3], [len * 0.55, -width * 0.5 + bend * 0.8], [len * 0.86, -width * 0.2 + bend], [len, bend * 1.1], [len * 0.99, bend * 1.1 + 1], [len * 0.8, width * 0.26 + bend], [len * 0.5, width * 0.5 + bend * 0.8], [len * 0.2, width * 0.36 + bend * 0.3]]);

/** The top of a bush, from left to right: lobes of leaves along an arch. */
export function bushTop(d, x, y, rx, ry, lobes) {
  const p = [];
  for (let i = 0; i < lobes; i++) {
    const at = (t, r) => {
      const a = Math.PI * (1 + (i + t) / lobes);
      return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
    };
    const r = 1 + d.jit(0.09);
    p.push(at(0.04, 0.88), at(0.28, r * 1.03), at(0.68, r * 1.05), at(0.96, 0.92));
  }
  return p;
}

/** A bit of leafy edge inside a bush or a crown. */
export const lobe = (d, x, y, r) => d.line([[x - r, y + r * 0.5], [x - r * 0.5, y - r * 0.5], [x + r * 0.3, y - r * 0.6], [x + r, y + r * 0.3]], 2.4, 0.5);

/** A bush with a few leaf strokes. It has no line at the bottom: it grows out of the grass. */
export function bush(d, x, y, rx, ry, color, { lobes = 6, w = 4.2, opacity = 0.86, marks = 5, shade = 14 } = {}) {
  const top = bushTop(d, x, y, rx, ry, lobes);
  d.wash([...top, [x + rx * 0.92, y + 14], [x + rx * 0.3, y + 20], [x - rx * 0.4, y + 18], [x - rx * 0.94, y + 12]], color, { shade, opacity, bloom: false, edge: 0.2 });
  d.line([[x - rx * 0.95, y + 10], ...top, [x + rx * 0.93, y + 12]], w);
  for (const t of [-0.62, 0.05, 0.6]) if (w > 3) tuft(d, x + rx * t, y + 21, 15, 2.6, 0.75);
  for (let i = 0; i < marks; i++) {
    const [px, py] = [x + rx * (-0.5 + (i / marks) * 1.15) + d.jit(5), y - ry * (0.28 + d.rand() * 0.36)];
    lobe(d, px, py, 9);
  }
  return d;
}

/** A fern frond: a bent stem with flat leaflets that get smaller towards the tip. */
export function frond(d, x, y, len, deg, bend, color, { n = 7, w = 3 } = {}) {
  const T = place(x, y, deg);
  const at = (t) => [len * t, bend * t * t];
  for (let i = 1; i <= n; i++) {
    const t = 0.16 + (i / n) * 0.8;
    const size = len * 0.34 * (1.08 - t) + 5;
    const turn = (Math.atan2(2 * bend * t, len) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      const [bx, by] = at(t);
      d.patch(T(leafShape(bx, by, size, size * 0.42, turn + side * (58 - t * 18))), color, { line: 2 });
    }
  }
  d.line(T([at(0), at(0.35), at(0.7), at(1.04)]), w);
  return d;
}

/** A tuft of grass. */
export function tuft(d, x, y, size, w = 3, opacity = 0.8) {
  for (const [dx, h] of [[-0.5, 0.7], [-0.1, 1], [0.35, 0.8]]) d.line([[x + dx * size * 0.4, y], [x + dx * size * 0.7, y - h * size * 0.6], [x + dx * size * 1.3, y - h * size]], w, opacity);
  return d;
}
