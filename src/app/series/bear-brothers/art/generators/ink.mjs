// Ink and watercolour for the bear-brothers series, as in the chosen sketch: bold flowing ink over smooth,
// transparent facets of colour.
//
//   const d = drawing('tim', { day: DAY.afternoon, seed: 4 });
//   d.part(points, { base: '#8a5030', dark: '#3d1f17' });   // a washed form with an ink outline
//   d.line([[0, 0], [20, 8]], 3);                           // a loose ink stroke
//   svg = d.svg();                                          // <g id="tim"> ... </g>
//
// Forms are painted in the order they are drawn. What a later form covers is left out of the file.
import { mix } from './palette.mjs';

/** Path data is written in whole half units, inside `scale(.5)`: no decimal points, half the bytes. */
const UNITS = 2;
/** Points along an ink line per step of the hand; more is smoother, and `simplify` drops what is not needed. */
const FINE = 3;

// --- geometry ------------------------------------------------------------------------------------------------------

/** Maps local points to the canvas: move to x, y, turn by `deg`, scale by `s`. */
export const place = (x, y, deg = 0, s = 1) => {
  const c = Math.cos((deg * Math.PI) / 180) * s;
  const n = Math.sin((deg * Math.PI) / 180) * s;
  return (pts) => pts.map(([px, py]) => [x + px * c - py * n, y + px * n + py * c]);
};

/** A tapered limb from a, bending at b, to c. */
export function limb(a, b, c, r0, r1, r2 = r1) {
  const unit = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const [u0, u1, u2] = [unit(a, b), unit(a, c), unit(b, c)];
  const side = (p, u, r) => [p[0] - u[1] * r, p[1] + u[0] * r];
  return [
    side(a, u0, r0), side(b, u1, r1), side(c, u2, r2), [c[0] + u2[0] * r2 * 0.95, c[1] + u2[1] * r2 * 0.95],
    side(c, u2, -r2), side(b, u1, -r1), side(a, u0, -r0), [a[0] - u0[0] * r0 * 0.6, a[1] - u0[1] * r0 * 0.6],
  ];
}

/** Points along the smooth curve through `p`: `FINE` for every `step` units. */
function trace(p, closed, step) {
  const at = (k) => (closed ? p[(k + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, k))]);
  const out = [];
  for (let i = 0; i < (closed ? p.length : p.length - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)) * FINE;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const e = 1 - t;
      out.push([0, 1].map((j) => e ** 3 * b[j] + 3 * e * e * t * (b[j] + (c[j] - a[j]) / 6) + 3 * e * t * t * (c[j] - (d[j] - b[j]) / 6) + t ** 3 * c[j]));
    }
  }
  if (!closed) out.push(p[p.length - 1]);
  return out;
}

const bounds = (p) => {
  const [xs, ys] = [p.map((v) => v[0]), p.map((v) => v[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/** Positive when the points run clockwise on the page. */
const turning = (p) => p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);

/** Whether a point lies inside a polygon and at least `margin` from its edge. */
function wellInside([x, y], poly, margin) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [poly[i], poly[j]];
    if (Math.hypot(xi - x, yi - y) < margin) return false;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Whether one form covers a whole shape, with some room for its curves. */
const buried = (area, covers) => covers.some(({ poly }) => area.every((p) => wellInside(p, poly, 4)));

/** Drops the points a straight line can do without (Douglas-Peucker). */
function simplify(p, tolerance = 0.15) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  let [far, at] = [tolerance, 0];
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = [p[i][0] - a[0], p[i][1] - a[1]];
    const dist = l ? Math.abs(px * dy - py * dx) / l : Math.hypot(px, py);
    if (dist > far) [far, at] = [dist, i];
  }
  return at ? [...simplify(p.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(p.slice(at), tolerance)] : [a, b];
}

// --- path data -----------------------------------------------------------------------------------------------------

const snap = ([x, y]) => [Math.round(x * UNITS), Math.round(y * UNITS)];
const nums = (list) => list.join(' ').replaceAll(' -', '-');
const attr = (name, value) => (value < 1 ? ` ${name}="${String(Math.round(value * 100) / 100).replace('0.', '.')}"` : '');

/** Straight edges. */
const polyPath = (p) => {
  const at = p.map(snap);
  return `M${nums(at[0])}l${nums(at.slice(1).flatMap((q, i) => [q[0] - at[i][0], q[1] - at[i][1]]))}z`;
};

/** A smooth closed curve; every node is symmetric, so all but the first segment fit the short `s` command. */
const curvePath = (p) => {
  const at = (k) => p[(k + p.length) % p.length];
  let from = snap(p[0]);
  let d = `M${nums(from)}`;
  p.forEach((b, i) => {
    const [a, c, e] = [at(i - 1), at(i + 1), at(i + 2)];
    const out = snap([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]);
    const back = snap([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]);
    const to = snap(c);
    const rel = (i ? [back, to] : [out, back, to]).flatMap((q) => [q[0] - from[0], q[1] - from[1]]);
    d += (i === 0 ? 'c' : i === 1 ? 's' : rel[0] < 0 ? '' : ' ') + nums(rel);
    from = to;
  });
  return d + 'z';
};

// --- drawing -------------------------------------------------------------------------------------------------------

/**
 * One figure, or one layer of scenery.
 * @param id    id of the group; every id inside starts with it
 * @param day   a day part from palette.mjs: the ink, the paper and the light on every colour
 * @param seed  the hand's variation: the same seed gives the same lines
 */
export function drawing(id, { day, seed = 11 }) {
  let state = seed;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  const jit = (a) => (rand() - 0.5) * 2 * a;
  /** What is painted, in order: finished markup, ink strokes, and the outlines of forms that cover what is below. */
  const items = [];
  let washes = 0;
  /** Finished markup, as pieces: a piece with an `area` is left out when a later form covers it. */
  const paint = (...pieces) => items.push({ pieces });

  /** The light of the day part on a local colour; `dark` is the colour of its shadows and pooled edges. */
  const lit = (color) => mix(color, day.light, day.tint);
  const shaded = (color) => mix(color, day.shadow, day.tint * 3);

  /** One brush stroke: swelling, with tapered ends. */
  function brush(pts, w, opacity = 1, color = day.ink) {
    if (pts.length < 2) return;
    const [left, right] = [[], []];
    const phase = rand() * 6;
    const wander = rand() * 6;
    let run = 0;
    pts.forEach((p, i) => {
      const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      if (i) run += Math.hypot(p[0] - a[0], p[1] - a[1]);
      const t = i / (pts.length - 1);
      const half = (w / 2) * (0.18 + 0.9 * Math.sin(Math.PI * (0.06 + t * 0.9)) ** 0.7) * (1 + 0.5 * Math.sin(run / 27 + phase));
      const o = Math.sin(run / 31 + wander) * 0.9;
      left.push([p[0] + n[0] * (o + half), p[1] + n[1] * (o + half)]);
      right.push([p[0] + n[0] * (o - half), p[1] + n[1] * (o - half)]);
    });
    items.push({ ink: { pts, left, right, w, opacity, color } });
  }

  /** The parts of a stroke that no later form covers. */
  function visible({ pts, left, right, w }, covers) {
    const runs = [];
    let run = null;
    pts.forEach((p, i) => {
      const hidden = covers.some(({ box, poly }) => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3] && wellInside(p, poly, w + 3));
      if (hidden) run = null;
      else if (run) run[1] = i;
      else runs.push((run = [Math.max(0, i - 1), i]));
    });
    return runs
      .filter(([a, b]) => b > a)
      .map(([a, b]) => polyPath([...simplify(left.slice(a, b + 1)), ...simplify(right.slice(a, b + 1)).reverse()]))
      .join('');
  }

  const d = {
    rand,
    jit,

    /** Starts the hand's variation again, so that editing one part leaves the next parts as they are. */
    seed(n) {
      state = n;
      return d;
    },

    /** Where the hand's variation is now. Pass it to `seed` after an addition, and what follows stays as it was. */
    state: () => state,

    /** A slightly irregular oval, as points. */
    oval: (cx, cy, rx, ry, n = 8, rough = 0.04) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [cx + Math.cos(a) * rx * (1 + jit(rough)), cy + Math.sin(a) * ry * (1 + jit(rough))];
      }),

    /**
     * A transparent wash that slips a few units off its drawing. Over the first layer come a shadow on the lower
     * left, one or two smooth facets of pigment, a lighter facet towards the light and a darker edge.
     * `under` covers what lies below it, `miss` how far it slips, `shade` depth of the shadow (0: none).
     */
    wash(p, { base, dark = day.ink }, { opacity = 0.86, under = true, miss = 3.2, shade = 15, edge = 0.3, bloom = true } = {}) {
      const [color, deep] = [lit(base), shaded(dark)];
      const [dx, dy] = [jit(miss), jit(miss)];
      const q = p.map(([x, y]) => [x + dx + jit(miss * 0.7), y + dy + jit(miss * 0.7)]);
      const key = `${id}${++washes}`;
      const [x0, y0, x1, y1] = bounds(q);
      const [w, h] = [x1 - x0, y1 - y0];
      const facet = (cx, cy, rx, ry, look) => {
        const area = [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2;
          const r = 0.55 + rand() * 0.55;
          return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
        });
        return { area, svg: `<path d="${curvePath(area)}"${look}/>` };
      };
      if (under) {
        const poly = trace(q.map(([x, y]) => [x - dx, y - dy]), true, 15);
        items.push({ cover: { poly, box: bounds(poly) } });
      }
      const back = under ? `<use href="#${key}" x="${Math.round(-dx * UNITS)}" y="${Math.round(-dy * UNITS)}" fill="${day.paper}"/>` : '';
      const pieces = [
        `<clipPath id="${key}c"><path id="${key}" d="${curvePath(q)}"/></clipPath>${back}` +
          `<use href="#${key}" fill="${color}"${attr('opacity', opacity)}/><g clip-path="url(#${key}c)" fill="${deep}">`,
      ];
      if (shade) {
        const lighted = q.map(([x, y]) => [x + shade + jit(4), y - shade + jit(4)]);
        // Wound the other way round, the frame leaves the lighted part open.
        const frame = [[x0 - 40, y0 - 40], [x1 + 40, y0 - 40], [x1 + 40, y1 + 40], [x0 - 40, y1 + 40]];
        pieces.push(`<path d="${polyPath(turning(lighted) > 0 ? frame.reverse() : frame)}${curvePath(lighted)}" opacity=".24"/>`);
      }
      if (w * h > 900) {
        pieces.push(facet(x0 + w * (0.2 + rand() * 0.3), y0 + h * (0.55 + rand() * 0.3), w * 0.32, h * 0.25, ' opacity=".13"'));
        pieces.push(facet(x0 + w * (0.3 + rand() * 0.5), y0 + h * (0.3 + rand() * 0.5), w * 0.22, h * 0.2, ` fill="${color}" opacity=".45"`));
      }
      if (bloom) pieces.push(facet(x0 + w * 0.68, y0 + h * 0.28, w * 0.26, h * 0.22, ` fill="${day.paper}" opacity=".34"`));
      if (edge) pieces.push(`<use href="#${key}" fill="none" stroke="${deep}" stroke-width="${7 * UNITS}"${attr('opacity', edge)}/>`);
      paint(...pieces, '</g>');
      return d;
    },

    /** An ink outline in a few strokes that overshoot or leave small breaks. */
    outline(p, w = 4.5, opacity = 1) {
      const s = trace(p, true, 15);
      const n = s.length / FINE;
      const start = Math.floor(rand() * n);
      const strokes = n > 24 ? 4 : n > 11 ? 3 : 2;
      let at = 0;
      for (let k = 0; k < strokes; k++) {
        const len = k === strokes - 1 ? n - at : Math.round((n / strokes) * (0.75 + rand() * 0.5));
        const over = rand() < 0.65 ? 2 : -1;
        const [dx, dy] = [jit(1), jit(1)];
        const seg = [];
        for (let i = at * FINE; i <= (at + len + over) * FINE; i++) {
          const q = s[(start * FINE + i) % s.length];
          seg.push([q[0] + dx, q[1] + dy]);
        }
        brush(seg, w, opacity);
        at += len;
      }
      return d;
    },

    /** A wash with an outline: the usual form. */
    part: (p, color, options, w = 4.5) => d.wash(p, color, options).outline(p, w),

    /** A flat shape without a line: a belly spot, an eye, a stripe. `sharp` gives straight edges. */
    patch(p, color, { opacity = 1, sharp = false, line = 0 } = {}) {
      const stroke = line ? ` stroke="${day.ink}" stroke-width="${line * UNITS}" stroke-linejoin="round"` : '';
      paint({ area: p, svg: `<path d="${sharp ? polyPath(p) : curvePath(p)}" fill="${color === day.ink ? color : lit(color)}"${stroke}${attr('opacity', opacity)}/>` });
      return d;
    },

    /** A form filled with ink: a pupil, a nose. */
    blot: (p) => d.patch(p, day.ink),

    /** A loose ink stroke. */
    line(p, w = 4, opacity = 1, color = day.ink) {
      brush(trace(p, false, 14), w, opacity, color);
      return d;
    },

    /** Short flicks of fur growing out of `pts`, away from `centre`. */
    fur(centre, pts, size = 11, w = 2.6) {
      for (const [x, y] of pts) {
        const a = Math.atan2(y - centre[1], x - centre[0]) + 0.6 + jit(0.25);
        const l = size * (0.7 + rand() * 0.6);
        d.line([[x - Math.cos(a) * 2, y - Math.sin(a) * 2], [x + Math.cos(a - 0.2) * l * 0.55, y + Math.sin(a - 0.2) * l * 0.55], [x + Math.cos(a) * l, y + Math.sin(a) * l]], w);
      }
      return d;
    },

    /** A row of short parallel strokes, for a shadow or a rough spot. */
    hatch(x, y, count, len, angle, gap, w = 2, opacity = 0.75) {
      const a = (angle * Math.PI) / 180;
      for (let i = 0; i < count; i++) {
        const [sx, sy] = [x + i * gap + jit(2), y + jit(3)];
        const l = len * (0.7 + rand() * 0.6);
        d.line([[sx, sy], [sx + Math.cos(a) * l * 0.5 + jit(1.5), sy + Math.sin(a) * l * 0.5], [sx + Math.cos(a) * l, sy + Math.sin(a) * l]], w, opacity);
      }
      return d;
    },

    /** A plane of light: a path in canvas units, without a line. */
    beam(path, color, opacity) {
      paint(`<path transform="scale(2)" d="${path}" fill="${color}"${attr('opacity', opacity)}/>`);
      return d;
    },

    /** `n` drops of paint flicked off the brush around x, y. */
    spatter(x, y, color, n) {
      for (let i = 0; i < n; i++) {
        const [cx, cy] = snap([x + jit(34), y + jit(24)]);
        paint(`<circle cx="${cx}" cy="${cy}" r="${Math.round((1 + rand() ** 2 * 3.5) * UNITS)}" fill="${color}" opacity=".55"/>`);
      }
      return d;
    },

    /**
     * The finished group. `attrs` goes on the outer <g>: a class to animate it, or a transform to place it.
     * `hiddenBy` lists drawings on top of this one, whose forms also hide its ink.
     */
    svg({ attrs = '', hiddenBy = [] } = {}) {
      let covers = hiddenBy.flatMap((other) => other.covers());
      const out = [];
      // From top to bottom, so every stroke knows the forms above it.
      for (const item of [...items].reverse()) {
        if (item.cover) covers = [...covers, item.cover];
        else if (item.pieces) out.push({ svg: item.pieces.map((piece) => piece.svg ? (buried(piece.area, covers) ? '' : piece.svg) : piece).join('') });
        else {
          const path = visible(item.ink, covers);
          const { opacity, color } = item.ink;
          const last = out.at(-1);
          // Neighbouring solid strokes share one path.
          if (path && opacity === 1 && last?.solid === color) last.path = path + last.path;
          else if (path) out.push({ path, color, opacity, solid: opacity === 1 && color });
        }
      }
      const body = out
        .reverse()
        .map(({ svg, path, color, opacity }) => svg ?? `<path d="${path}"${color === day.ink ? '' : ` fill="${color}"`}${attr('opacity', opacity)}/>`)
        .join('');
      return `<g id="${id}"${attrs && ` ${attrs}`}><g transform="scale(.5)" fill="${day.ink}">${body}</g></g>`;
    },

    covers: () => items.flatMap(({ cover }) => (cover ? [cover] : [])),
  };
  return d;
}
