// The egg of egg-in-the-attic, whole and smooth, in any position. The same egg as on the cover, without the crack.
//
//   const egg = eggOutline(320, 610, { size: 1.3, turn: 118 });   // points, to know where its edge is
//   shell(d, egg);                                               // draw it
import { place } from '../../../../series/three-bears/art/generators/ink.mjs';

const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };
/** Upright around its middle, the blunt end down: 209 wide and 264 high, on the scale of the bears. */
const OUTLINE = [[0, -132], [33, -124], [62, -98], [86, -56], [101, -7], [104, 42], [94, 85], [66, 114], [32, 128], [0, 131], [-32, 128], [-66, 114], [-94, 85], [-104, 42], [-101, -7], [-86, -56], [-62, -98], [-33, -124]];

/**
 * The outline with its middle at x, y. `turn` 0 stands on the blunt end, 90 lies with that end to the left. `wide`
 * below 1 makes it shorter from left to right, for an egg that lies a little aslant to us.
 */
export const eggOutline = (x, y, { size = 1, turn = 0, wide = 1 } = {}) => place(0, 0, turn, size)(OUTLINE).map(([px, py]) => [x + px * wide, y + py]);

/** The shell, with a wash and an outline, as on the cover. */
export const shell = (d, outline, { shade = 26, line = 5.6 } = {}) => d.wash(outline, SHELL, { opacity: 0.94, shade }).outline(outline, line);
