// The small basket for the berries: on page 12 Tim takes it along, empty.
import { place } from '../../../../series/three-bears/art/generators/ink.mjs';

const WICKER = { base: '#c99a55', dark: '#5f3418' };
const INSIDE = { base: '#8a5a30', dark: '#3a1c0e' };

/**
 * x, y is the top of the handle, where a paw closes around it; the handle runs level there. At scale 1, the scale of the
 * bears, the basket is 68 wide and 84 high; `low` makes the handle that much lower. It is empty; `d` is a drawing().
 */
export function basket(d, x, y, { turn = 0, scale = 1, low = 0 } = {}) {
  const T = (pts) => place(x, y, turn, scale)(pts.map(([px, py]) => [px, py < 0 ? py : py < 40 ? (py * (40 - low)) / 40 : py - low]));
  const rim = (r, h, from = 0, to = 12) => Array.from({ length: to - from + 1 }, (_, i) => {
    const a = ((from + i) / 12) * Math.PI * 2;
    return [Math.cos(a) * r, 40 + Math.sin(a) * h];
  });
  // the inside first, then the handle, that goes down on both sides, and the front over it
  d.part(T(rim(33, 9, 0, 11)), INSIDE, { shade: 0, miss: 1, bloom: false, opacity: 1 }, 3.4);
  d.part(T([[-33, 40], [-32, 18], [-27, 3], [-14, -3], [0, -4], [14, -3], [27, 3], [32, 18], [33, 40], [26, 40], [25.5, 20], [21, 9], [11, 4], [0, 3], [-11, 4], [-21, 9], [-25.5, 20], [-26, 40]]), WICKER, { shade: 3, miss: 0.6, bloom: false, opacity: 1 }, 3.2);
  const front = rim(34, 9.5, 0, 6);
  d.part(T([...front, [-33, 56], [-26, 74], [-14, 79], [0, 80], [14, 79], [26, 74], [33, 56]]), WICKER, { shade: 9, miss: 1, opacity: 1 }, 4.2);
  // the edge, and the weave
  d.line(T(front.map(([px, py]) => [px * 0.99, py + 7])), 2.8);
  for (const [k, px] of [[0, -22], [1, -8], [2, 7], [3, 21]]) d.line(T([[px * 1.08, 56 - Math.abs(px) * 0.16], [px, 65], [px * 0.86, 76 - Math.abs(px) * 0.1]]), 2.2, k % 2 ? 0.8 : 0.65);
  d.line(T([[-31, 58], [-14, 65], [2, 66.5], [16, 65], [31, 58]]), 2.2, 0.75);
  return d;
}
