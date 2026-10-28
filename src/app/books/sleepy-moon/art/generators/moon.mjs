// Builds characters/moon.svg: the moon's model sheet (five moods, close-up and sky sizes).
// Pages import `moon(mood, options)` and place the group with one transform.
// Run: node src/app/books/sleepy-moon/art/generators/moon.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { r, rng, smooth, mark, washFilter, glowGradient, paperDefs } from './paint.mjs';

const OUT = process.argv[2] ?? new URL('../characters/moon.svg', import.meta.url);

/** Disc radius at scale 1 (the style guide's reference size). */
export const MOON_R = 118;

const KEYS = {
  night: { core: '#fff6da', base: '#fbe4a2', warm: '#f0c27e', edge: '#dda08c', shadow: '#a58bc0' },
  // Page 8: the sleeping moon pales in the dawn light.
  dawn: { core: '#fff6da', base: '#f7e7c4', warm: '#f0c27e', edge: '#dda08c', shadow: '#b9a3c9' },
};
const C = {
  pool: '#d9975f', crater: '#ebc58f', craterRim: '#d7a56f',
  cheek: '#f29a8c', feature: '#33224d', brow: '#b27265', mouth: '#7c3b55', glint: '#fdf3d8',
};

// Moods, drawn frontally (face centre on x = 0); `turn` rotates them around the sphere afterwards.
// eyes: open (rx, ry, lid = part of the eye covered from the top) or closed ('down' = sleeping arc, 'up' = squeezed).
// brows: [outer y, inner y, bend] for the left brow, mirrored for the right one.
const MOODS = {
  awake: { tilt: 0, eyes: { x: 33, y: 10, rx: 15, ry: 19.5 }, brows: [-24, -27, -3], cheek: 0.9,
    mouth: { kind: 'smile', y: 50, w: 16, bend: 4 } },
  sigh: { tilt: 7, eyes: { x: 33, y: 13, rx: 15, ry: 18, lid: 0.52 }, brows: [-19, -29, -1], cheek: 0.75,
    mouth: { kind: 'blow', y: 52 }, breath: true },
  wide: { tilt: 0, eyes: { x: 35, y: 7, rx: 18.5, ry: 23 }, brows: [-33, -37, -5], cheek: 0.8,
    mouth: { kind: 'open', y: 54, rx: 7, ry: 5.5 } },
  yawn: { tilt: -6, eyes: { x: 34, y: 10, closed: 'up' }, brows: [-22, -31, -2], cheek: 1,
    mouth: { kind: 'yawn', y: 58, rx: 19, ry: 24 }, noseY: 20 },
  asleep: { tilt: 9, eyes: { x: 33, y: 14, closed: 'down' }, brows: [-17, -19, -2], cheek: 1,
    mouth: { kind: 'smile', y: 50, w: 9, bend: 2.5 } },
};

// Faint craters on the surface, away from the face (frontal positions).
const CRATERS = [
  [58, -76, 22, 15, 1], [94, -36, 9, 7, 2], [-58, -76, 11, 8, 3], [-96, -22, 7, 6, 5], [90, 72, 13, 10, 4],
];

/** Points of a slightly irregular ellipse (like roundForm, but as points so they can be projected). */
function blob(cx, cy, rx, ry, { n = 10, wobble = 0.03, seed = 1 } = {}) {
  const rand = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rand() * 2 - 1) * wobble;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
}

/** A brush stroke along a curved centreline, thickest just before the middle and tapering to both ends. */
function taper(points, width) {
  const centre = [];
  const n = points.length;
  const q = (i) => points[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
      centre.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  centre.push(points[n - 1]);
  const m = centre.length;
  const left = [];
  const right = [];
  centre.forEach(([x, y], i) => {
    const [ax, ay] = centre[Math.max(0, i - 1)];
    const [bx2, by2] = centre[Math.min(m - 1, i + 1)];
    const len = Math.hypot(bx2 - ax, by2 - ay) || 1;
    const t = i / (m - 1);
    const u = t < 0.35 ? (t / 0.35) * 0.5 : 0.5 + ((t - 0.35) / 0.65) * 0.5;
    const half = (width / 2) * Math.sin(Math.PI * u) ** 0.8;
    left.push([x - ((by2 - ay) / len) * half, y + ((bx2 - ax) / len) * half]);
    right.push([x + ((by2 - ay) / len) * half, y - ((bx2 - ax) / len) * half]);
  });
  return smooth([...left, ...right.reverse()]);
}

/** Turns a frontal point around the moon's sphere by `turn` radians (negative = towards the viewer's left). */
function turner(turn) {
  const S = MOON_R * 1.04;
  return ([x, y]) => {
    const rho = Math.sqrt(Math.max(1, S * S - y * y));
    const phi = Math.asin(Math.max(-1, Math.min(1, x / rho)));
    return [rho * Math.sin(Math.max(-1.45, Math.min(1.45, phi + turn))), y];
  };
}

/**
 * Builds one moon as { id, defs, body }. See `moon()` for the options.
 */
function build(mood, { tilt, turn = -8, small = false, key = 'night', breath, id } = {}) {
  const m = MOODS[mood];
  if (!m) throw new Error(`Unknown moon mood "${mood}". Known: ${Object.keys(MOODS).join(', ')}`);
  const K = KEYS[key];
  if (!K) throw new Error(`Unknown key "${key}". Known: ${Object.keys(KEYS).join(', ')}`);
  tilt ??= m.tilt;
  breath ??= !!m.breath;
  id ??= `moon-${mood}`;
  const p = (s) => `${id}-${s}`;
  const T = turner((turn * Math.PI) / 180);
  const w = small ? 1.7 : 1; // marks get heavier at sky size so they survive the scale-down
  const R = MOON_R;

  const shape = smooth(blob(0, 0, R, R * 0.988, { n: 12, wobble: 0.011, seed: 4 }));
  const defs = [
    `<path id="${p('shape')}" d="${shape}"/>`,
    `<clipPath id="${p('clip')}"><use href="#${p('shape')}"/></clipPath>`,
    // Glows from within: brightest at the upper left, warmer to the edge.
    `<radialGradient id="${p('fill')}" cx="-30" cy="-38" r="165" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${K.core}"/><stop offset="0.5" stop-color="${K.base}"/><stop offset="0.86" stop-color="${K.warm}"/><stop offset="1" stop-color="${K.edge}"/></radialGradient>`,
    `<radialGradient id="${p('shade')}" cx="-62" cy="-74" r="250" gradientUnits="userSpaceOnUse"><stop offset="0.7" stop-color="${K.shadow}" stop-opacity="0"/><stop offset="0.9" stop-color="${K.shadow}" stop-opacity="0.32"/><stop offset="1" stop-color="${K.shadow}" stop-opacity="0.55"/></radialGradient>`,
    `<radialGradient id="${p('pool')}" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0.9" stop-color="${C.pool}" stop-opacity="0"/><stop offset="0.975" stop-color="${C.pool}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.pool}" stop-opacity="0.1"/></radialGradient>`,
    `<radialGradient id="${p('cheek')}"><stop offset="0" stop-color="${C.cheek}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${C.cheek}" stop-opacity="0.5"/><stop offset="1" stop-color="${C.cheek}" stop-opacity="0"/></radialGradient>`,
    washFilter(p('wash'), { scale: 2.5, blur: 0.4, seed: 8, region: [-140, -140, 280, 280] }),
  ];

  // ---- body: wash, craters (turn and tilt with the face), shade and pigment pool (fixed to the light) ----
  const craters = (small ? CRATERS.slice(0, 2) : CRATERS)
    .map(([x, y, rx, ry, seed]) => {
      const pts = blob(x, y, rx, ry, { n: 7, wobble: 0.12, seed }).map(T);
      return `<path d="${smooth(pts)}" fill="${C.crater}" stroke="${C.craterRim}" stroke-width="1.4" stroke-opacity="0.6" opacity="0.45"/>`;
    })
    .join('');
  const rot = tilt ? ` transform="rotate(${r(tilt)})"` : '';
  const body =
    `<g id="${p('body')}" filter="url(#${p('wash')})">` +
    `<use href="#${p('shape')}" fill="url(#${p('fill')})"/>` +
    `<g clip-path="url(#${p('clip')})"><g${rot}>${craters}</g><use href="#${p('shape')}" fill="url(#${p('shade')})"/></g>` +
    `<use href="#${p('shape')}" fill="url(#${p('pool')})"/>` +
    `</g>`;

  // ---- face: crisp marks outside the wash filter ----
  const f = [];
  const fill = (pts, colour, extra = '') => `<path d="${smooth(pts.map(T))}" fill="${colour}"${extra}/>`;
  const brush = (a, b, bend, width, colour, extra = '') => `<path d="${mark(T(a), T(b), bend, width * w)}" fill="${colour}"${extra}/>`;

  // cheeks
  const cy = mood === 'yawn' ? 34 : 40;
  for (const s of [-1, 1]) {
    f.push(fill(blob(s * 58, cy, 28, 19, { n: 8, wobble: 0.05, seed: s < 0 ? 9 : 10 }), `url(#${p('cheek')})`, m.cheek < 1 ? ` opacity="${m.cheek}"` : ''));
  }

  // eyes
  const E = m.eyes;
  for (const s of [-1, 1]) {
    const ex = s * E.x;
    const ey = E.y;
    if (E.closed) {
      // a curved lid line plus two lashes at the outer corner
      const down = E.closed === 'down';
      const half = 15;
      const bend = down ? 4.5 : -4;
      // mark() bows towards +y for a left-to-right stroke
      f.push(brush([ex - half, ey], [ex + half, ey], bend, 2.6, C.feature));
      const ox = ex + s * half;
      if (down) {
        f.push(brush([ox - s * 1, ey + 1], [ox + s * 6, ey + 8], 0.6 * s, 1.5, C.feature));
        f.push(brush([ox - s * 6, ey + 6], [ox - s * 4, ey + 13], 0.4 * s, 1.3, C.feature));
      } else {
        f.push(brush([ox - s * 1, ey + 1], [ox + s * 8, ey - 3], -0.8 * s, 1.7, C.feature));
        f.push(brush([ox - s * 2, ey + 3], [ox + s * 7, ey + 6], 0.6 * s, 1.4, C.feature));
      }
      continue;
    }
    const { rx, ry, lid = 0 } = E;
    // the part of the eye below the lid; the lid bows up slightly in the middle
    // and droops towards the outer corner (tired, not cross)
    const lidY = (x) => ey - ry + lid * 2 * ry - lid * 3 * (1 - ((x - ex) / rx) ** 2) + lid * 7 * ((x - ex) / rx) * s;
    const pts = blob(ex, ey, rx, ry, { n: 32, wobble: 0.006, seed: 2 }).map(([x, y]) => [x, lid ? Math.max(y, lidY(x)) : y]);
    f.push(fill(pts, C.feature));
    const gr = rx * 0.34;
    const gx = ex - rx * 0.32;
    const gy = Math.max(ey - ry * 0.36, lid ? lidY(gx) + gr + 1.5 : -Infinity);
    f.push(fill(blob(gx, gy, gr, gr, { n: 6, wobble: 0.04, seed: 5 }), C.glint));
    if (!small) f.push(fill(blob(ex + rx * 0.35, ey + ry * 0.4, rx * 0.15, rx * 0.15, { n: 5, wobble: 0.04, seed: 6 }), C.glint, ' opacity="0.8"'));
    if (lid) {
      // heavy upper lid across the eye, a little wider than it, with the lash at the outer corner
      const cxw = rx * Math.sqrt(1 - (lid * 2 - 1) ** 2) + 2;
      const li = lidY(ex - s * cxw) + 1.5; // inner corner
      const lo = lidY(ex + s * cxw) + 1.5; // outer corner
      const a = s < 0 ? [ex - cxw - 1, lo] : [ex - cxw - 1, li];
      const b = s < 0 ? [ex + cxw + 1, li] : [ex + cxw + 1, lo];
      f.push(brush(a, b, -1.6, 2.3, C.feature));
      const ox = ex + s * (cxw + 1);
      f.push(brush([ox - s * 2, lo], [ox + s * 9, lo + 7], 1 * s, 1.8, C.feature));
    } else {
      // one lash flick at each outer corner
      const ox = ex + s * rx * 0.78;
      const oy = ey - ry * 0.42;
      f.push(brush([ox, oy], [ex + s * rx * 1.67, ey - ry * 0.87], -0.8 * s, 2, C.feature));
    }
  }

  // brows
  const [bo, bi, bb] = m.brows;
  f.push(brush([-49, bo], [-19, bi], bb, 2.4, C.brow));
  f.push(brush([19, bi], [49, bo], bb, 2.3, C.brow));

  // nose: a small warm curve
  const ny = m.noseY ?? 27;
  f.push(brush([-3, ny], [4, ny + 8], -1.8, 1.5, C.brow, ' opacity="0.85"'));

  // mouth
  const M = m.mouth;
  let mouthAt = T([0, M.y]);
  if (M.kind === 'smile') {
    f.push(brush([-M.w, M.y], [M.w, M.y + 1], M.bend, 2.6, C.mouth));
  } else if (M.kind === 'blow') {
    // pursed lips pushed to the side she blows to
    const dir = turn > 0 ? 1 : -1;
    const mx = dir * 6;
    f.push(fill(blob(mx, M.y, 7.5, 7, { n: 8, wobble: 0.06, seed: 12 }), C.mouth));
    f.push(fill(blob(mx + dir * 0.5, M.y + 0.5, 3.6, 3.8, { n: 6, wobble: 0.05, seed: 13 }), C.feature, ' opacity="0.8"'));
    mouthAt = T([mx, M.y]);
  } else if (M.kind === 'open') {
    f.push(fill(blob(0, M.y, M.rx, M.ry, { n: 8, wobble: 0.05, seed: 14 }), C.mouth));
    f.push(fill(blob(0, M.y + 1, M.rx * 0.55, M.ry * 0.45, { n: 6, wobble: 0.05, seed: 15 }), C.feature, ' opacity="0.6"'));
  } else if (M.kind === 'yawn') {
    // a tall soft oval, deep inside, the tongue in cheek pink at the bottom
    f.push(fill(blob(0, M.y, M.rx, M.ry, { n: 10, wobble: 0.04, seed: 16 }), C.mouth));
    f.push(fill(blob(0, M.y + 1, M.rx * 0.74, M.ry * 0.78, { n: 10, wobble: 0.04, seed: 17 }), C.feature, ' opacity="0.75"'));
    f.push(fill(blob(1, M.y + M.ry * 0.55, M.rx * 0.6, M.ry * 0.28, { n: 8, wobble: 0.05, seed: 18 }), C.cheek, ' opacity="0.9"'));
  }

  // breath: tapered wisps blown out of the pursed mouth, past the edge of the disc
  if (breath) {
    const dir = turn > 0 ? 1 : -1;
    const [bx, by] = mouthAt;
    const wisp = (pts, width, op) => {
      const at = pts.map(([x, y]) => [bx + dir * x, by + y]);
      return (
        `<path d="${taper(at.map(([x, y]) => [x + 1, y + 1.6]), width * w)}" fill="${K.shadow}" opacity="${r(op * 0.55)}"/>` +
        `<path d="${taper(at, width * w)}" fill="${C.glint}" opacity="${op}"/>`
      );
    };
    f.push(
      `<g id="${p('breath')}">` +
        wisp([[13, -4], [42, -10], [76, -10], [106, -18], [124, -32], [120, -46], [108, -48]], 6.5, 0.9) +
        wisp([[15, 4], [48, 10], [84, 9], [114, 2], [132, -8]], 5, 0.75) +
        wisp([[30, 18], [62, 24], [96, 22]], 3.4, 0.55) +
        `</g>`,
    );
  }

  const face = `<g id="${p('face')}"${rot}>${f.join('')}</g>`;
  return { id, defs, body: body + face };
}

/**
 * The moon as a self-contained group, centred on the disc's centre: moon('sigh', { turn: 12 }).
 * Place it with a wrapping `<g transform="translate(x y) scale(s)">`.
 *
 * Options:
 * - tilt: head tilt in degrees, clockwise (defaults per mood: awake 0, sigh 7, wide 0, yawn -6, asleep 9);
 * - turn: face turn in degrees around the sphere; negative looks to the viewer's left (default -8, never 0);
 * - small: heavier marks, fewer craters and one glint, for sky size (scale 0.6 and below);
 * - key: 'night' (default) or 'dawn' (page 8: paler base and shadow);
 * - breath: the sigh's breath wisps (default on for 'sigh'); they leave the mouth on the side she turns to;
 * - id: id prefix (default `moon-<mood>`); set it when the same mood appears twice in one file.
 */
export function moon(mood, opts = {}) {
  const { id, defs, body } = build(mood, opts);
  return `<g id="${id}"><defs>${defs.join('')}</defs>${body}</g>`;
}

// ─── model sheet (only when run directly) ────────────────────────────────────
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const W = 1500;
  const H = 1000;
  // [group id, mood, options, x, y, scale]
  const items = [
    ['expression-awake', 'awake', {}, 150, 190, 1],
    ['expression-sigh', 'sigh', {}, 470, 190, 1],
    ['expression-wide', 'wide', {}, 760, 190, 1],
    ['expression-yawn', 'yawn', {}, 1050, 190, 1],
    ['expression-asleep', 'asleep', {}, 1350, 190, 1],
    // large close-ups (pages 2, 4, 7)
    ['pose-close-wide', 'wide', { turn: -6 }, 250, 710, 1.8],
    ['pose-close-sigh', 'sigh', { turn: 12 }, 640, 700, 1.3],
    // small in the sky (pages 1, 3, 6, 8)
    ['pose-sky-awake-left', 'awake', { small: true }, 990, 560, 0.42],
    ['pose-sky-awake-right', 'awake', { small: true, turn: 12 }, 1105, 560, 0.42],
    ['pose-sky-wide', 'wide', { small: true }, 1220, 560, 0.42],
    ['pose-sky-asleep-dawn', 'asleep', { small: true, key: 'dawn' }, 1340, 560, 0.42],
    ['pose-sky-awake-tilt', 'awake', { small: true, turn: 14, tilt: -8 }, 1030, 820, 0.6],
    ['pose-sky-yawn', 'yawn', { small: true }, 1200, 820, 0.6],
    ['pose-sky-asleep', 'asleep', { small: true }, 1370, 820, 0.6],
  ];
  const defs = [
    `<linearGradient id="sheet-sky" x1="0" y1="0" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0c1438"/><stop offset="0.6" stop-color="#1b2869"/><stop offset="1" stop-color="#34408a"/></linearGradient>`,
    ...paperDefs('paper'),
  ];
  const glows = [];
  const groups = [];
  for (const [gid, mood, opts, x, y, s] of items) {
    const b = build(mood, { ...opts, id: gid });
    defs.push(...b.defs);
    defs.push(glowGradient(`${gid}-glow`, x, y, MOON_R * s * 1.7, '#fff1c1', 0.5));
    glows.push(`<rect width="${W}" height="${H}" fill="url(#${gid}-glow)"/>`);
    groups.push(`<g id="${gid}" transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}">${b.body}</g>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<!-- The moon's model sheet. Every group is centred on the disc's centre (0,0); disc radius ${MOON_R} at scale 1. Light from within, brightest at the upper left. Built with moon() from generators/moon.mjs. -->
<defs>
${defs.join('\n')}
</defs>
<g id="background"><rect width="${W}" height="${H}" fill="url(#sheet-sky)"/>${glows.join('')}</g>
<g id="subject">
${groups.join('\n')}
</g>
<g id="texture"><rect width="${W}" height="${H}" filter="url(#paper-bloom)" opacity="0.36" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" filter="url(#paper-tooth)" opacity="0.2"/></g>
</svg>
`;
  writeFileSync(OUT, svg);
  console.log(`${OUT}: ${(svg.length / 1024).toFixed(1)} KB`);
}
