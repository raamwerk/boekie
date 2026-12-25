// The stairs of uncle Willem's house, up to the attic: a wall of pale planks, wide wooden steps that climb to the right, a painted
// side of boards below them and, along the wall, a sturdy banister. The same stairs every time; only the light of the day
// part changes.
//
//   const s = stairs({ day, x: 146, y: 368, scale: 0.77, from: -1, to: 4 });
//   s.wall.svg()       // the planks, the whole page
//   s.banister.svg()   // along the wall, behind who climbs
//   s.steps.svg()      // the steps and the boards below them, down to `floor`
//   s.on(1, 0.45)      // [x, y] on step 1: 0.45 of the way along it, halfway its depth. Feet go there
//   s.edge(2)          // [x, y] of the front of step 2, at the same depth: what is pushed up stands against it
//
// We see them from the side, a little from the left and from above: of each step the front, the top and the near end.
// `x, y` is the near front corner of step 0 on the page, and `scale` that of the bears on the stairs. In their units a step is
// `run` long, `rise` high (a fifth of Tim) and wide enough for two; `run` is long enough for a bear that pushes, with both
// feet on one step. For uncle Willem in his pose `step`, a step of `rise` 29 fits.
import { drawing } from './ink.mjs';
import { mix } from './palette.mjs';

const WOOD = { base: '#b07a48', dark: '#4a2413' };
const TREAD = { base: '#e7bd72', dark: '#7a4a22' };

/** From the near end of a step to the wall, on the page, in the units of the bears. */
const DEEP = [-28, -46];
/** The banister: the height of the rail above the steps, half its thickness and that of a post. */
const RAIL = { high: 148, half: 11, post: 9 };

/** The walls and the painted boards, in the colours of the day part. */
const ROOM = (day) => ({
  wall: { base: day.mist ?? day.mauve, dark: day.pine ?? day.deep ?? day.night },
  side: { base: day.mint ?? day.teal ?? day.haze ?? day.dusk, dark: day.pine ?? day.deep ?? day.night },
});

export function stairs({ day, x, y, scale, run = 184, rise = 60, from = 0, to = 4, floor = 800, line = 3.4, id = 'stairs' }) {
  const [w, h, dx, dy] = [run * scale, rise * scale, DEEP[0] * scale, DEEP[1] * scale];
  const board = 13 * scale;
  const colors = ROOM(day);
  /** A point of step k: `u` along it, `t` from its near end to the wall, `up` above it. */
  const at = (k, u = 0, t = 0, up = 0) => [x + (k + u) * w + dx * t, y - k * h + dy * t - up * scale];
  const steps = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  /** A flat plane of wood or paint: straight edges, no facets. */
  const plane = (d, p, { base, dark }, shade = 0) => {
    d.patch(p, day.paper, { sharp: true }).patch(p, base, { sharp: true, opacity: 0.86 });
    return shade ? d.patch(p, dark, { sharp: true, opacity: shade }) : d;
  };
  const pale = { ...day, ink: mix(day.ink, colors.wall.base, 0.25) };

  function wall() {
    const d = drawing(`${id}-wall`, { day, seed: 31 });
    d.patch([[0, 0], [600, 0], [600, 800], [0, 800]], day.paper, { sharp: true });
    const planks = [-10, 66, 146, 222, 304, 380, 462, 540, 612];
    for (let i = 0; i < planks.length - 1; i++) {
      const [a, b] = [planks[i], planks[i + 1]];
      const low = Math.min(floor, y + h - ((a - x) / w) * h);
      d.wash([[a + 3, -20], [b - 2, -20], [b - 1, low * 0.5], [b - 3, low], [a + 2, low], [a + 4, low * 0.5]], colors.wall, { under: false, miss: 3, shade: 0, edge: 0.22, bloom: false, opacity: 0.66 + (i % 2) * 0.16 });
      d.line([[b + d.jit(3), -8], [b + d.jit(4), low * 0.5], [b + d.jit(3), low]], 2.4, 0.4);
    }
    return d;
  }

  function banister() {
    const d = drawing(`${id}-banister`, { day: pale, seed: 57 });
    const half = RAIL.post * scale;
    for (const k of steps) for (const u of [0.24, 0.74]) {
      // posts, from the step up into the rail, which climbs evenly
      const [px, py] = at(k, u, 0.94);
      const top = y - ((px - dx - x) / w) * h + dy - (RAIL.high - 4) * scale;
      plane(d, [[px - half, top], [px + half, top], [px + half, py], [px - half, py]], WOOD);
      d.patch([[px - half, top], [px - half * 0.2, top], [px - half * 0.3, py], [px - half, py]], WOOD.dark, { sharp: true, opacity: 0.2 });
      d.line([[px - half, top], [px - half + d.jit(0.8), py]], line * 0.86).line([[px + half, top], [px + half + d.jit(0.8), py]], line * 0.86);
    }
    const on = (k, up) => [x + k * w + dx, y - k * h + dy - (RAIL.high + up) * scale];
    const [a, b] = [from - 0.2, to + 1.2];
    const along = (up) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => on(a + (b - a) * t, up + d.jit(0.8)));
    d.part([...along(RAIL.half), ...along(-RAIL.half).reverse()], WOOD, { shade: 5, miss: 1, bloom: false, opacity: 0.9 }, line);
    d.line(along(RAIL.half * 0.3).slice(1, 4), 1.8, 0.5);
    return d;
  }

  function climb() {
    const d = drawing(id, { day, seed: 63 });
    // the painted boards below, in one form
    const last = to + 1;
    const profile = steps.flatMap((k) => [at(k), at(k, 1)]);
    const side = [...profile, [profile.at(-1)[0], floor], [profile[0][0], floor]];
    plane(d, side, colors.side);
    // their shadow under the steps
    for (const k of steps) d.patch([at(k), at(k, 1), at(k, 1, 0, -board / scale - 16), at(k, 0, 0, -board / scale - 12)], colors.side.dark, { sharp: true, opacity: 0.3 });
    for (let k = from; k < last; k += 0.5) {
      const [px, py] = at(Math.floor(k), k - Math.floor(k) + 0.02);
      d.line([[px, py + board], [px + d.jit(2), (py + floor) / 2], [px + d.jit(2), floor]], 2.4, 0.45);
    }
    for (const k of [...steps].reverse()) {
      // the front of the step, its top, and the near end of the board
      plane(d, [at(k, 0, 0, -rise), at(k, 0, 1, -rise), at(k, 0, 1), at(k)], WOOD, 0.22);
      d.line([at(k, 0, 1), at(k, 0, 1, -rise), at(k, 0, 0, -rise)], line * 0.7, 0.8).line([at(k, 0, 0, -13), at(k, 0, 0, -rise)], line * 0.9);
      const nose = -0.035;
      plane(d, [at(k, nose), at(k, 1), at(k, 1, 1), at(k, nose, 1)], TREAD);
      d.patch([at(k, 0.62), at(k, 1), at(k, 1, 1), at(k, 0.78, 1)], TREAD.dark, { sharp: true, opacity: 0.1 });
      d.line([at(k, nose, 1), at(k, 0.5, 1), at(k, 1, 1)], line * 0.7, 0.8).line([at(k, nose, 0, -13), at(k, nose, 1, -13), at(k, nose, 1)], line * 0.7, 0.8);
      plane(d, [at(k, nose), at(k, nose, 1), at(k, nose, 1, -13), at(k, nose, 0, -13)], WOOD, 0.1).line([at(k, nose), at(k, nose, 1)], line * 0.9);
      d.line([at(k, 0.2, 0.5), at(k, 0.45, 0.47), at(k, 0.6, 0.52)], 1.8, 0.35);
      const end = [at(k, nose), at(k, 1), at(k, 1, 0, -13), at(k, nose, 0, -13)];
      plane(d, end, WOOD);
      end.forEach((p, i) => d.line([p, end[(i + 1) % 4]], line));
    }
    return d;
  }

  return {
    wall: wall(),
    banister: banister(),
    steps: climb(),
    on: (k, u = 0.5, t = 0.5) => at(k, u, t),
    edge: (k, t = 0.5) => at(k, 0, t),
  };
}
