// Jimmy's head in every view, with his faces. The front view with the face `hatching` is the approved drawing of the
// style sample.
//
//   jimmyHead(d, { at: [0, -190], tilt: -5, view: 'quarter', face: 'content', day });
//
// Local coordinates: 0, 0 between the eyes and the nostrils, the eyes at y -32, the lip at about y 30. Every view faces
// right. A point of the lower jaw is [x, y, dx, dy]: where it is with the mouth closed, and how far it moves when
// `open` is 1, as in the sample. So one number opens the mouth in every view.
import { drawing, place } from './ink.mjs';
import { mix, WHITE } from './palette.mjs';

export const REX = { base: '#4f9a94', dark: '#123f4a' };
const MOUTH = { base: '#6b2430', dark: '#2a0c18' };
const TONGUE = { base: '#ee8577', dark: '#a3343a' };
const BLUSH = '#d9402f';
const SHELL = { base: '#f4e4bd', dark: '#8a6a3a' };

/**
 * `upper`: skull and upper jaw; a third number says how far a smile moves the lip.
 * `rim` and `chin`: the lower jaw, along the mouth and around below. `mouth`: the inside, `top` behind the upper jaw.
 * `teeth`: where they stand along the lip and the rim: always 10 above and 8 below; from the side we see his near half.
 * `full`: his cheeks when they are full, [x, y, side].
 */
const HEADS = {
  front: {
    upper: [[-40, -62], [-12, -50], [12, -50], [40, -64], [66, -46], [68, -14], [88, 6, -4], [86, 30, -11], [54, 34, 1], [0, 28, 13], [-54, 36, 1], [-86, 32, -11], [-88, 8, -4], [-68, -14], [-68, -46]],
    rim: [[-86, 24, 0, 0], [-60, 28, 0, 18], [-30, 30, 0, 40], [0, 30, 0, 46], [30, 30, 0, 40], [60, 27, 0, 17], [86, 22, 0, 0]],
    chin: [[82, 50, 0, 16], [52, 74, 0, 28], [14, 84, 0, 32], [-18, 84, 0, 32], [-56, 73, 0, 27], [-82, 50, 0, 16]],
    mouth: { top: [[-74, 24], [-30, 14], [30, 14], [74, 22]], low: [[62, 34, 0, 32], [30, 42, 0, 50], [0, 44, 0, 54], [-32, 42, 0, 50], [-64, 34, 0, 32]] },
    tongue: [[-32, 32], [-10, 12], [16, 16], [34, 30], [16, 46], [-16, 46]],
    fold: [[1, 20], [-1, 32], [2, 42]],
    teeth: { up: [-68, -53, -37, -21, -5, 11, 27, 43, 58, 72], low: [-56, -42, -27, -11, 6, 22, 37, 52] },
    eyes: [{ x: -40, y: -32, sx: 1, in: 4 }, { x: 40, y: -32, sx: 1, in: -4 }],
    nostrils: [[-15, -1, 1], [15, -1, 1]],
    blush: [[-63, 6, 13], [63, 6, 13]],
    corners: [[[-74, 18], [-87, 24], [-90, 36]], [[74, 18], [87, 24], [90, 36]]],
    spots: [[62, -40], [52, -50], [-66, -24]],
    hatch: [-80, 62],
    cap: [17.5, -62.7, 16],
    full: [[-70, 30, -1], [70, 30, 1]],
  },
  quarter: {
    upper: [[-32, -56], [-10, -64], [12, -54], [30, -52], [48, -64], [66, -50], [70, -24], [88, -12], [103, 4], [104, 23, -3], [90, 33, 2], [56, 32, 9], [10, 31, 9], [-34, 37, 2], [-70, 34, -9], [-79, 12, -4], [-66, -12], [-54, -36]],
    rim: [[-72, 25, 0, 0], [-46, 30, 0, 16], [-8, 31, 0, 36], [32, 30, 0, 47], [64, 30, -2, 46], [88, 28, -5, 36], [99, 22, -7, 24]],
    chin: [[97, 44, -9, 32], [80, 68, -7, 38], [42, 83, 0, 34], [0, 84, 0, 28], [-40, 75, 0, 21], [-68, 50, 0, 9]],
    mouth: { top: [[-60, 24], [-10, 16], [50, 14], [92, 18]], low: [[92, 30, -7, 32], [66, 42, -2, 50], [32, 44, 0, 54], [-8, 42, 0, 42], [-48, 34, 0, 22]] },
    tongue: [[-8, 32], [16, 13], [44, 14], [62, 28], [44, 46], [8, 46]],
    fold: [[30, 19], [30, 31], [33, 41]],
    teeth: { up: [-53, -33, -13, 6, 24, 41, 57, 71, 83, 93], low: [-40, -21, -3, 15, 32, 48, 63, 76] },
    eyes: [{ x: 50, y: -34, sx: 0.72, in: 0 }, { x: -10, y: -32, sx: 1, in: 5 }],
    nostrils: [[42, -2, 1], [73, -3, 0.75]],
    blush: [[-45, 7, 13]],
    corners: [[[-59, 19], [-72, 26], [-75, 38]]],
    spots: [[-50, -30], [-43, -41], [-58, -14]],
    hatch: [-62, 58],
    cap: [24, -62, 14],
    full: [[-46, 32, -1]],
  },
  side: {
    upper: [[-22, -57], [2, -65], [24, -55], [36, -34], [58, -22], [86, -14], [103, 0], [106, 18, -2], [96, 31, 0], [60, 31, 7], [20, 32, 8], [-20, 36, 0], [-54, 34], [-68, 10], [-62, -18], [-44, -42]],
    rim: [[-58, 20, 0, 0], [-26, 28, 0, 3], [8, 30, -2, 20], [48, 29, -8, 40], [84, 28, -16, 54]],
    chin: [[95, 38, -18, 57], [88, 58, -18, 56], [54, 74, -11, 46], [10, 80, -4, 27], [-32, 72, 0, 9], [-58, 48, 0, 0]],
    mouth: { top: [[-24, 24], [16, 19], [60, 17], [94, 19]], low: [[82, 36, -16, 55], [48, 38, -8, 46], [10, 36, -2, 26]] },
    tongue: [[8, 20], [26, 15], [48, 19], [66, 30], [50, 42], [14, 34]],
    teeth: { up: [10, 31, 52, 73, 93], low: [12, 31, 49, 65] },
    eyes: [{ x: 4, y: -33, sx: 0.78, in: 5 }],
    nostrils: [[88, 0, 0.8]],
    blush: [[-34, 8, 12]],
    corners: [[[-16, 20], [-27, 27], [-28, 39]]],
    spots: [[-42, -32], [-34, -43], [-54, -17]],
    hatch: [-42, 56],
    cap: [0, -66, -6],
    full: [[-20, 32, -1]],
  },
  back: {
    whole: [[-40, -62], [-12, -50], [12, -50], [40, -64], [66, -46], [68, -14], [88, 6], [87, 34], [78, 58], [50, 77], [14, 86], [-18, 86], [-54, 77], [-80, 58], [-87, 34], [-88, 8], [-68, -14], [-68, -46]],
    spots: [[-56, -38], [-46, -48], [58, -20]],
    hatch: [-76, 40],
    cap: [-10, -62, -12],
  },
};

/**
 * open    how far the mouth is open: 0 closed, 1 as in the sample
 * smile   0 to 1, the corners of a closed mouth
 * eyes    'open', 'arc' (closed and happy) or 'tight' (screwed up)
 * look    where the pupils go; `pupil` is their size
 * lower   how far the lower lid comes up
 * full    1: his cheeks are full of food
 */
const EXPRESSIONS = {
  /** Page 8, and how he looks on his turnaround: the face of the style sample. */
  hatching: { open: 1, eyes: 'open', look: [0, 0], pupil: 1 },
  content: { open: 0, smile: 1, eyes: 'open', look: [3, -8], pupil: 1.12, lower: 0.2 },
  roaring: { open: 1.4, eyes: 'tight' },
  chasing: { open: 0.85, eyes: 'open', look: [6, 9], pupil: 0.92 },
  nibbling: { open: 0.22, smile: 0.6, eyes: 'open', look: [6, 2], pupil: 1.05 },
  screaming: { open: 1.4, eyes: 'open', look: [2, -2], pupil: 0.46, wide: 1.14 },
  munching: { open: 0, smile: 0.9, eyes: 'arc', full: 1 },
};
export const JIMMY_FACES = Object.keys(EXPRESSIONS);

/**
 * A form in front of the body that grows out of it, such as an arm: the wash runs on into the body and the outline
 * leaves the joint open. `p` starts and ends at the joint, `cap` closes it inside the body.
 */
export function grown(d, day, p, cap, { w = 4.5, shade = 7 } = {}) {
  d.wash([...p, ...cap], REX, { shade, edge: 0, miss: 0, bloom: p.length > 8 });
  const edge = smooth([...p, ...cap], 2);
  const end = (p.length - 1) * 2;
  // the colour of the wash over the edge inside the body, where the paper would show as a hair line
  d.line([...edge.slice(end - 1), edge[0], edge[1]], 3, 1, mix(day.paper, mix(REX.base, day.light, day.tint), 0.86));
  // the outline follows the edge of the wash exactly, also where it ends at the joint
  d.line(edge.slice(0, end + 1), w);
}

/** Points on the smooth closed curve through `p`, as ink.mjs draws it. */
function smooth(p, n = 8) {
  const at = (k) => p[(k + p.length) % p.length];
  return p.flatMap((b, i) => {
    const [a, c, e] = [at(i - 1), at(i + 1), at(i + 2)];
    return Array.from({ length: n }, (_, k) => {
      const [t, s] = [k / n, 1 - k / n];
      return [0, 1].map((j) => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (e[j] - b[j]) / 6) + t ** 3 * c[j]);
    });
  });
}

/** The height of an outline at x: its lower edge (1) or its upper edge (-1). */
function edgeAt(outline, x, side) {
  const hits = outline.flatMap((p, i) => {
    const q = outline[(i + 1) % outline.length];
    if (p[0] <= x === q[0] <= x) return [];
    return [p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])];
  });
  return side > 0 ? Math.max(...hits) : Math.min(...hits);
}

/** A cheek full of food: a round bulge over the corner of the mouth, open towards the eye. Side 1 is the right one. */
function stuffed(d, day, T, x, y, side) {
  const C = (pts) => T(pts.map(([px, py]) => [x + px * side, y + py]));
  grown(d, day, C([[8, -33], [29, -21], [36, 3], [26, 26], [2, 35], [-20, 25], [-28, 3], [-24, -12]]), C([[-10, -26]]));
}

/** The cap of eggshell, askew on his head: page 8 only. */
function shellCap(d, T, [x, y, turn]) {
  const C = (pts) => T(place(x, y, turn)(pts));
  const p = C([[-46, 6], [-44, -22], [-24, -44], [4, -50], [30, -40], [46, -18], [50, 8], [36, -4], [24, 14], [10, -2], [-4, 16], [-18, -1], [-32, 14]]);
  d.wash(p, SHELL, { opacity: 0.8, shade: 13 });
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    d.line([a, [(a[0] + b[0]) / 2 + d.jit(1), (a[1] + b[1]) / 2 + d.jit(1)], b], 4);
  });
  d.line(C([[8, -46], [14, -34], [8, -26], [16, -16]]), 2.6);
}

/**
 * @param d      a drawing, or one that is mapped
 * @param at     the middle of the head
 * @param view   'front', 'quarter', 'side' or 'back'
 * @param face   one of JIMMY_FACES, or an expression of its own
 * @param shell  the cap of eggshell on his head
 * @param bite   (d, T) draws what he holds in his mouth: over the lower jaw, under the lip and the teeth above
 */
export function jimmyHead(d, { at: [x, y], tilt = 0, view = 'front', face = 'hatching', day, shell = false, bite }) {
  const H = HEADS[view];
  const T = place(x, y, tilt);
  const f = typeof face === 'string' ? EXPRESSIONS[face] : face;
  if (!f) throw new Error(`Jimmy has no face "${face}".`);
  const spots = () => {
    for (const [sx, sy] of H.spots) d.patch(T(d.oval(sx, sy, 4.5, 4, 6, 0.15)), REX.dark, { opacity: 0.55 });
    if (typeof face === 'string' && EXPRESSIONS[face]?.full) return;
    // four strokes on the jaw; drawn in the head, so they turn along when he faces left
    const shut = 1 - Math.min(1, view === 'back' ? 1 : f.open);
    const [hx, hy] = [H.hatch[0] + 15 * shut, H.hatch[1] - 10 * shut];
    for (let i = 0; i < 4; i++) {
      const [sx, sy, l] = [hx + i * 9 + d.jit(2), hy + d.jit(3), 12 + d.rand() * 9];
      d.line(T([[sx, sy], [sx + l * 0.3, sy + l * 0.4], [sx + l * 0.62, sy + l * 0.78]]), 2, 0.75);
    }
  };

  if (view === 'back') {
    d.part(T(H.whole), REX, {}, 5);
    d.line(T([[-22, -40], [-14, -48], [-6, -50]]), 2.6).line(T([[22, -41], [15, -48], [7, -50]]), 2.6);
    spots();
    if (shell) shellCap(d, T, H.cap);
    return;
  }

  const { open = 0, smile = 0, full = 0 } = f;
  const drop = (pts) => pts.map(([px, py, dx, dy]) => [px + dx * open, py + dy * open]);
  const upper = H.upper.map(([px, py, s = 0]) => [px, py + s * smile]);
  const jaw = [...drop(H.rim), ...drop(H.chin)];

  if (open) {
    const mouth = T([...H.mouth.top, ...drop(H.mouth.low)]);
    // From the side both jaws are open on his far side too, so we look right through between them: no inside to see.
    // It is drawn on a loose sheet then, which keeps the strokes that follow as they are.
    const sheet = view === 'side' ? drawing('unseen', { day, seed: d.state() }) : d;
    sheet.wash(mouth, MOUTH, { miss: 1, shade: 0, bloom: false, opacity: 1 }).outline(mouth, 4);
    if (view === 'side') d.seed(sheet.state());
    const down = ([px, py]) => [px, py + 46 * open];
    if (open > 0.4) {
      d.wash(T(H.tongue.map(down)), TONGUE, { under: false, shade: 7, miss: 2 });
      if (H.fold) d.line(T(H.fold.map(down)), 2.4, 0.7);
    }
  }
  d.part(T(jaw), REX, { miss: open < 0.4 || view === 'side' ? 1.2 : 3.2 }, 5);

  const tooth = (tx, ty, dx, dy, w) => d.patch(T([[tx - w, ty], [tx + dx, ty + dy], [tx + w, ty + dy * 0.05]]), WHITE, { sharp: true, line: 2 });
  const [lip, rim] = [smooth(upper), smooth(jaw)];
  if (open > 0.2) for (const tx of H.teeth.low) tooth(tx, edgeAt(rim, tx, -1) - 1, d.jit(1.5), -13, 6);
  bite?.(d, T);
  d.part(T(upper), REX, {}, 5);
  if (f.teeth !== false) for (const tx of H.teeth.up) tooth(tx, edgeAt(lip, tx, 1) - 1, d.jit(1.5), 14, view === 'quarter' && tx > 65 ? 5.2 : 6.4);

  if (full) for (const [cx, cy, sx] of H.full) stuffed(d, day, T, cx, cy, sx);

  for (const e of H.eyes) {
    if (f.eyes === 'arc') {
      d.line(T([[-17, 6], [-9, -7], [1, -11], [10, -7], [17, 5]].map(([px, py]) => [e.x + px * e.sx, e.y + py])), 5);
      continue;
    }
    if (f.eyes === 'tight') {
      // screwed up: two folds that meet towards the nose
      const to = e.in < 0 || (view !== 'front' && e.sx < 0.75) ? -1 : 1;
      d.line(T([[-16, -11], [-2, -7], [15, 3], [-1, 7], [-15, 13]].map(([px, py]) => [e.x + to * px * e.sx, e.y + py])), 5);
      continue;
    }
    const w = f.wide ?? 1;
    const eye = T(d.oval(e.x, e.y, 20 * e.sx * w, 22 * w, 8, 0.03));
    d.patch(eye, WHITE).outline(eye, 3.8);
    const [lx, ly] = f.look;
    const [px, py] = [e.x + (e.in + lx * (view === 'front' ? 1 : 0.8)) * Math.max(e.sx, 0.7), e.y + 3 + ly];
    const s = f.pupil;
    d.blot(T(d.oval(px, py, 11.5 * e.sx * s, 13 * s, 7, 0.03)));
    if (s > 0.6) d.patch(T(d.oval(px + 4 * e.sx, py - 6, 4.4 * e.sx, 4.4, 6)), WHITE).patch(T(d.oval(px - 4 * e.sx, py + 5, 2, 2, 6)), WHITE);
    else d.patch(T(d.oval(px + 2, py - 2, 1.8, 1.8, 6)), WHITE);
    if (f.lower) {
      // the cheek pushes the lower lid up
      const top = e.y + 22 - 44 * f.lower;
      const half = Math.sqrt(Math.max(0, 1 - ((top - e.y) / 22) ** 2)) * 20;
      const lid = [[-half, 1], [-half * 0.5, -3.5], [0, -5], [half * 0.5, -3.5], [half, 1]].map(([a, b]) => [e.x + a * e.sx, top + b]);
      const area = T([...lid, [e.x + 13 * e.sx, e.y + 16], [e.x, e.y + 21], [e.x - 13 * e.sx, e.y + 16]]);
      d.patch(area, day.paper).patch(area, REX.base, { opacity: 0.86 }).line(T(lid), 3.6);
    }
  }
  for (const [nx, ny, s] of H.nostrils) d.blot(T(d.oval(nx, ny, 4 * s, 5.5 * s, 6, 0.1)));
  for (const [bx, by, r] of H.blush) d.patch(T(d.oval(bx + Math.sign(bx) * full * 8, by + full * 14, r * (1 + full * 0.2), r * 0.62 * (1 + full * 0.2), 7, 0.1)), BLUSH, { opacity: 0.3 });
  if (!full) for (const c of H.corners) d.line(T(c.map(([px, py]) => [px, py - smile * 8])), 3);
  spots();
  if (shell) shellCap(d, T, H.cap);
}
