// The things lying and growing on the lawn of verse 2, shared by page-02.mjs and text-02.mjs: hedge leaves and grass.
import { C } from './palette.mjs';

/** The outline of one hedge leaf, `len` long at angle `ang`. */
export function leaf(cx, cy, len, ang, w = 0.26) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const P = (u, v) => [cx + (u * ca - v * sa) * len, cy + (u * sa + v * ca) * len];
  return [P(0.5, 0), P(0.16, -w), P(-0.36, -w * 0.5), P(-0.5, 0), P(-0.36, w * 0.5), P(0.16, w)];
}

/** A clipping that has landed on the lawn. */
export const fallenLeaf = (k, id, x, y, len, ang, col) => k.part(id, leaf(x, y, len, ang, 0.3), col, { sw: 4, off: 1.5, gap: 'over', shrink: 1 });

/** A tuft of three blades of grass, `h` high, standing at (x, y). */
export const tuft = (k, x, y, h) =>
  k.stroke([[x - 12, y], [x - 8, y - h * 0.7], [x - 4, y - h]], { sw: 5, col: C.hedgeDeep, wob: 1 }) +
  k.stroke([[x, y], [x + 1, y - h * 1.1], [x + 4, y - h * 1.2]], { sw: 5, col: C.hedgeDeep, wob: 1 }) +
  k.stroke([[x + 10, y], [x + 8, y - h * 0.6], [x + 14, y - h * 0.9]], { sw: 5, col: C.hedgeDeep, wob: 1 });
