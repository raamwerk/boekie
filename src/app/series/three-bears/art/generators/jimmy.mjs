// Jimmy, the baby T-rex: his body, his poses, the things he holds and wears, and his sheets.
//
//   const { figure, shadow } = jimmy('roar', { face: 'roaring', facing: 'left', day: DAY.afternoon });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="jimmy-roar">, origin on the floor between his feet
//
// He has the interface of the bears, but a body of his own: a heavy tail as counterweight, bird-like legs and tiny
// arms. His head is in jimmy-head.mjs. The pose `hatch` is the approved drawing of the style sample.
//
// Run directly it writes characters/jimmy.svg (turnaround), characters/jimmy-poses.svg (poses) and
// characters/jimmy-faces.svg (faces, the tip of his tail, the sock).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { contact, mapped } from './bear.mjs';
import { drawing, limb, place } from './ink.mjs';
import { grown, jimmyHead, REX } from './jimmy-head.mjs';
import { DAY } from './palette.mjs';

const BELLY = { base: '#f6e2a6', dark: '#a2752c' };
const SOCK = { base: '#e3b04b', dark: '#8a5a1c' };
const NAPKIN = { base: '#fbeccb', dark: '#8f6f9f' };

const add = (p, q, t = 1) => [p[0] + q[0] * t, p[1] + q[1] * t];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};
/** The front of a limb that points along `u`, for a figure that faces right. */
const ahead = (u) => [u[1], -u[0]];

// --- poses -----------------------------------------------------------------------------------------------------------

/** A calm tail: out behind him and curling up, as long as in the style sample. */
const TAIL = {
  front: [[30, -63], [80, -48], [117, -61], [135, -98], [146, -132]],
  quarter: [[-24, -62], [-76, -48], [-114, -62], [-133, -98], [-142, -132]],
  side: [[-18, -62], [-72, -46], [-112, -58], [-134, -92], [-146, -128]],
  back: [[4, -58], [-50, -34], [-98, -38], [-126, -74], [-140, -112]],
};
const HANG = [[54, -84], [66, -66]];
const left = (pts) => pts.map(([x, y]) => [-x, y]);

/**
 * view   of the body; `head.view` may be one step further
 * lean   turns the trunk, the arms and the head around the hips, in degrees; `drop` brings them down, for sitting
 * tail   its centre line on the page, from inside the body to the tip; default the calm one of the view
 * arms   { left, right } or { near, far }: the elbow and the hand, in the coordinates of the upright trunk
 * legs   { left, right } or { near, far }, on the page: see `frontLeg`, `sideLeg` and `seatedLeg`
 * ground where he touches the floor, for the shadow: [x, y, half the width]
 *
 * Near is his own right, on the left of the page, as for the bears. He has two claws on each hand and no thumb.
 */
export const POSES = {
  front: { arms: { left: left(HANG), right: HANG }, head: { at: [0, -190], tilt: 0 }, face: 'hatching' },
  quarter: { view: 'quarter', arms: { near: [[-24, -78], [-8, -62]], far: [[64, -86], [80, -72]] }, head: { at: [6, -190], tilt: 0 }, face: 'hatching' },
  side: { view: 'side', arms: { near: [[10, -76], [32, -66]], far: [[40, -80], [60, -72]] }, head: { at: [8, -194], tilt: 0 }, face: 'hatching' },
  back: { view: 'back', arms: { left: left(HANG), right: HANG }, head: { at: [0, -190], tilt: 0 } },

  // Page 8. Front view, upright, both arms flung out and up. With `shell: true` the cap of eggshell is on his head.
  hatch: { arms: { left: [[-62, -84], [-75, -98]], right: [[66, -84], [82, -102]] }, head: { at: [0, -190], tilt: -5 }, face: 'hatching' },

  // Page 9. 3/4, on his bottom with his legs ahead of him, leaning back; the head tips back to look up.
  lap: {
    view: 'quarter', seated: true, lean: -20, drop: 20,
    tail: [[-24, -34], [-74, -22], [-112, -34], [-132, -68], [-138, -102]],
    arms: { near: [[-10, -80], [14, -72]], far: [[58, -84], [62, -66]] },
    legs: { near: { hip: [-8, -27], knee: [34, -30], ankle: [56, -17], toes: -52 }, far: { hip: [26, -44], knee: [66, -46], ankle: [92, -23], toes: -48 } },
    head: { at: [4, -182], tilt: -27 }, face: 'content', ground: [[8, 0, 74]],
  },

  // Page 10. 3/4, feet apart, chest out, head thrown back; arms flung out and the tail stiff behind him.
  roar: {
    view: 'quarter', lean: 6,
    tail: [[-24, -64], [-76, -60], [-118, -82], [-146, -116], [-162, -154]],
    arms: { near: [[-54, -84], [-72, -100]], far: [[70, -84], [93, -86]] },
    head: { at: [2, -200], tilt: -14 }, face: 'roaring',
  },

  // Page 11. Body from the front, whirling to the right after his own tail; the head, 3/4, dives at the tip of it. He
  // turns on his left leg (page right), the other one flies out behind.
  chase: {
    lean: 10,
    tail: [[26, -58], [80, -30], [129, -40], [152, -78], [137, -114]],
    arms: { left: [[-60, -92], [-78, -106]], right: [[68, -92], [88, -98]] },
    legs: { left: { hip: [-28, -64], knee: [-62, -56], ankle: [-84, -34], turn: 38 }, right: {} },
    head: { at: [8, -190], tilt: 16, view: 'quarter' }, face: 'chasing', ground: [[46, 2, 36]],
  },

  // Page 12. Front view, sitting with his soles to us, a sock dangling from his mouth.
  sock: {
    seated: true, drop: 20, sock: true,
    arms: { left: [[-58, -88], [-44, -70]], right: [[58, -88], [44, -70]] },
    head: { at: [0, -186], tilt: 6 }, face: 'nibbling', ground: [[0, 0, 78]],
  },

  // Page 14. From the side, upright, to stand nose to nose: both arms up, the near one behind his head and the far one
  // in front of him, as uncle Willem in `scream-side`.
  scream: {
    view: 'side',
    tail: [[-16, -62], [-68, -50], [-108, -68], [-130, -106], [-136, -148]],
    arms: { near: [[-42, -112], [-64, -138]], far: [[70, -94], [98, -112]] },
    head: { at: [6, -198], tilt: -3 }, face: 'screaming',
  },

  // Page 16. Front view, sitting, a napkin around his neck and his cheeks full.
  eat: {
    seated: true, drop: 20, napkin: true,
    arms: { left: [[-62, -84], [-80, -88]], right: [[62, -84], [80, -88]] },
    head: { at: [0, -186], tilt: -4 }, face: 'munching', ground: [[0, 0, 78]],
  },
};

// --- the body --------------------------------------------------------------------------------------------------------

/**
 * The trunk of a view when he stands. `front` runs from the neck down his front to the bottom, `back` up again to the
 * neck; the tail grows out between the two. `neck` lies under the head.
 */
const TRUNKS = {
  front: { whole: [[-34, -138], [30, -138], [48, -98], [52, -58], [32, -28], [0, -20], [-34, -28], [-52, -60], [-48, -100]], belly: [[-22, -122], [18, -122], [32, -76], [22, -36], [0, -28], [-24, -38], [-34, -78]], ribs: [[0, -72, 22], [0, -55, 24], [0, -41, 17]], shoulders: { left: [-38, -106], right: [38, -106] } },
  quarter: { front: [[-32, -146], [36, -146], [49, -106], [57, -66], [42, -32], [10, -20], [-20, -23]], back: [[-49, -104]], belly: [[-2, -128], [36, -128], [51, -80], [43, -42], [22, -29], [-4, -38], [-12, -78]], ribs: [[22, -72, 24], [22, -55, 24], [20, -41, 16]], shoulders: { near: [-28, -104], far: [42, -106] } },
  // its top stays under the lower jaw: with his mouth open we look through between the jaws
  side: { front: [[-36, -176], [-16, -111], [36, -116], [50, -78], [42, -42], [18, -23], [-12, -21]], back: [[-41, -108], [-37, -146]], belly: [[26, -122], [35, -114], [49, -78], [41, -44], [20, -27], [10, -40], [22, -72], [20, -104]], ribs: [[35, -72, 12], [33, -55, 12], [29, -41, 9]], shoulders: { near: [2, -102], far: [24, -104] } },
  back: { whole: [[-34, -140], [34, -140], [48, -98], [52, -58], [34, -28], [0, -20], [-34, -28], [-52, -60], [-48, -98]], shoulders: { left: [-38, -106], right: [38, -106] } },
};

/** Half the thickness of the tail, from its root to its tip. */
const TAPER = [[0, 29], [0.3, 20.5], [0.55, 16], [0.77, 10.5], [1, 0]];

/** The two edges of the tail along its centre line, from the root to just before the tip, and the tip. */
function tailEdges(spine, from = 0) {
  const at = (k) => spine[Math.max(0, Math.min(spine.length - 1, k))];
  const line = spine.slice(1).flatMap((c, i) => {
    const [a, b, e] = [at(i - 1), spine[i], at(i + 2)];
    return Array.from({ length: 12 }, (_, k) => {
      const [t, s] = [k / 12, 1 - k / 12];
      return [0, 1].map((j) => s ** 3 * b[j] + 3 * s * s * t * (b[j] + (c[j] - a[j]) / 6) + 3 * s * t * t * (c[j] - (e[j] - b[j]) / 6) + t ** 3 * c[j]);
    });
  });
  line.push(spine.at(-1));
  const run = [0];
  line.slice(1).forEach((p, i) => run.push(run[i] + Math.hypot(p[0] - line[i][0], p[1] - line[i][1])));
  const total = run.at(-1);
  const [one, two] = [[], []];
  for (const t of [0, 0.18, 0.36, 0.54, 0.7, 0.85]) {
    if (t < from) continue;
    const i = Math.max(1, Math.min(line.length - 2, run.findIndex((r) => r >= t * total)));
    const k = TAPER.findIndex(([f]) => f > t);
    const [[t0, w0], [t1, w1]] = [TAPER[k - 1], TAPER[k]];
    const w = w0 + ((w1 - w0) * (t - t0)) / (t1 - t0);
    const u = unit(line[i - 1], line[i + 1]);
    one.push(add(line[i], [u[1], -u[0]], w));
    two.push(add(line[i], [u[1], -u[0]], -w));
  }
  return { one, two, tip: spine.at(-1) };
}

/** A small arm with two claws. */
function arm(d, day, shoulder, [elbow, hand]) {
  const p = limb(shoulder, elbow, hand, 14, 10, 9);
  grown(d, day, p.slice(0, 7), [p[7]], { w: 4, shade: 5 });
  const u = unit(elbow, hand);
  const n = [-u[1], u[0]];
  for (const [k, turn] of [[-4.5, -0.25], [4.5, 0.25]]) {
    const from = add(add(hand, u, 7), n, k);
    d.line([from, add(add(from, u, 11), n, turn * 11)], 3.6);
  }
}

/** The top of a foot that points outwards and towards us, around the ankle; three toes. Side 1 points to the right. */
const FOOT = [[-16, -4], [12, -10], [30, 6], [26, 16], [14, 11], [10, 20], [-2, 13], [-12, 19], [-20, 8]];
/** The same from behind: the heel. */
const HEEL = [[-15, -6], [8, -10], [26, 0], [28, 10], [10, 14], [-8, 16], [-18, 8]];

/** A leg that comes towards us, behind the trunk. */
function frontLeg(d, side, { hip, knee, ankle, turn = 0, foot = FOOT }) {
  d.part(limb(hip, knee, ankle, 27, 20, 14), REX);
  d.part(place(...ankle, turn)(foot.map(([x, y]) => [x * side, y])), REX, { shade: 6 }, 4);
}

/** The near leg in 3/4 view, in front of the trunk: a chubby thigh out of the hip, the foot under it. */
function nearLeg(d, day, x, y) {
  const P = place(x, y);
  grown(d, day, P([[29, -74], [33, -56], [26, -36], [16, -20], [0, -14], [-14, -20], [-25, -36], [-30, -56], [-26, -74]]), P([[0, -92]]), { shade: 12 });
  d.part(P(FOOT.map(([a, b]) => [a, b - 14])), REX, { shade: 6 }, 4);
}

/**
 * A bird-like leg from the side, standing: a chubby thigh, the knee ahead, the heel off the floor behind, three toes.
 * From the hip in front down to the toes, and up again to the hip behind. The floor is at y 0.
 */
const SIDE_LEG = [[26, -72], [29, -52], [17, -34], [15, -24], [34, -19], [47, -10], [42, 2], [33, -2], [25, 4], [16, -1], [7, 4], [-5, 0], [-15, -10], [-29, -23], [-24, -36], [-37, -54], [-33, -76]];

function sideLeg(d, day, x, y, { over = false } = {}) {
  const p = place(x, y)(SIDE_LEG);
  if (over) grown(d, day, p, [[x - 4, y - 88]], { shade: 12 });
  else d.part(p, REX, { shade: 12 });
  for (const k of [7, 9]) d.line([p[k], add(p[k], [-2, -9])], 2.4);
}

/** The foot of a stretched leg from the side, around the ankle. */
const SIDE_FOOT = [[12, 1], [26, 5], [39, 10], [46, 18], [38, 23], [30, 19], [23, 24], [14, 20], [6, 24], [-5, 22], [-12, 13]];

/** Sitting in 3/4 view: the leg ahead of him along the floor, the foot up. One form from hip to toes. */
function seatedLeg(d, day, { hip, knee, ankle, toes }, { over = false } = {}) {
  const [u0, u1] = [unit(hip, knee), unit(knee, ankle)];
  const [f0, f1] = [ahead(u0), ahead(u1)];
  const f = unit([0, 0], add(f0, f1));
  const foot = place(...ankle, toes)(SIDE_FOOT);
  const p = [
    add(hip, f0, 25), add(lerp(hip, knee, 0.6), f0, 24), add(knee, f, 17), add(lerp(knee, ankle, 0.6), f1, 11), ...foot,
    add(lerp(knee, ankle, 0.75), f1, -11), add(lerp(hip, knee, 0.85), f0, -20), add(lerp(hip, knee, 0.4), f0, -27), add(hip, f0, -27),
  ];
  if (over) grown(d, day, p, [add(hip, u0, -20)], { shade: 12 });
  else d.part(p, REX, { shade: 12 });
  // toes
  for (const k of [5, 7]) d.line([foot[k], add(foot[k], unit(foot[k], ankle), 7)], 2.4);
}

/** The underside of a foot that faces us: only when he sits with his legs forward. */
function soleOf(d, x, y, r, turn) {
  const S = (pts) => place(x, y, turn)(pts.map(([a, b]) => [a * r, b * r]));
  d.part(S([[0, 0.95], [0.72, 0.72], [0.92, 0.05], [1.04, -0.6], [0.76, -0.98], [0.44, -0.72], [0.3, -1.12], [0, -1.28], [-0.3, -1.12], [-0.44, -0.72], [-0.76, -0.98], [-1.04, -0.6], [-0.92, 0.05], [-0.72, 0.72]]), REX, { shade: 7, miss: 1.2, bloom: false }, 4);
  d.patch(S(d.oval(0, 0.22, 0.5, 0.42, 8, 0.06)), BELLY.base);
  for (const [tx, ty] of [[-0.7, -0.6], [0, -0.86], [0.7, -0.6]]) d.patch(S(d.oval(tx, ty, 0.17, 0.2, 6, 0.08)), BELLY.base);
}

// --- things ----------------------------------------------------------------------------------------------------------

/** A sock that hangs from x, y, about 40 wide and 84 long, the foot to the right. */
export function sock(d, x, y, { turn = 0, scale = 1, flipped = false } = {}) {
  const S = (pts) => place(x, y, turn, scale)(flipped ? pts.map(([a, b]) => [-a, b]) : pts);
  d.part(S([[-13, -8], [0, -10], [13, -8], [14, 16], [14, 36], [24, 46], [38, 52], [42, 64], [32, 74], [12, 74], [-6, 66], [-14, 50], [-14, 20]]), SOCK, { shade: 7, miss: 1, opacity: 0.95 }, 4);
  for (const y0 of [12, 26]) d.line(S([[-12, y0], [0, y0 + 3], [12, y0]]), 5, 0.9, '#fbeccb');
  d.line(S([[25, 48], [22, 60], [28, 73]]), 2.6).line(S([[-13, 48], [-4, 50], [0, 60]]), 2.6);
  return d;
}

/** The sock between his teeth, hanging over his chin. */
const sockBite = (d, T) => sock(d, ...T([[10, 34]])[0], { turn: 4 });

/** The napkin around his neck: a cloth over his chest that goes behind his neck on both sides. */
function napkin(d, T) {
  // the tops of his shoulders, up to the cloth
  for (const s of [-1, 1]) d.line(T([[s * 40, -123], [s * 51, -110], [s * 61, -95]]), 3.6);
  d.part(T([[-46, -134], [0, -128], [44, -134], [54, -108], [44, -80], [22, -52], [2, -38], [-20, -51], [-44, -80], [-55, -108]]), NAPKIN, { shade: 8, miss: 1, opacity: 0.95 }, 4.2);
  for (const [k, w] of [[0, 4], [11, 2.2]]) d.line(T([[-46 + k * 0.4, -92 - k * 0.6], [-20, -63 - k], [2, -50 - k * 1.2], [22, -63 - k], [46 - k * 0.4, -92 - k * 0.6]]), w, 0.85, '#6b6a9c');
}

/**
 * The end of his tail, for page 13: it comes out of a slit at x, y and curls up to the right. The root has no outline
 * and goes behind whatever it sticks out of.
 */
export function tailTip(d, x, y, { turn = 0, scale = 1, flipped = false } = {}) {
  const S = (pts) => place(x, y, turn, scale)(flipped ? pts.map(([a, b]) => [-a, b]) : pts);
  const { one, two, tip } = tailEdges(TAIL.front.map(([a, b]) => [a - 80, b + 48]), 0.18);
  const p = S([...one, tip, ...two.reverse()]);
  d.wash(p, REX, { edge: 0, miss: 1 }).line(p);
  return d;
}

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own, to try something out
 * @param face    one of JIMMY_FACES; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 * @param shell   true puts the cap of eggshell on his head: page 8 only
 */
export function jimmy(pose, { face, facing = 'right', day = DAY.afternoon, id = `jimmy-${pose}`, seed = 1932323996, shell = false } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Jimmy has no pose "${pose}".`);
  const figure = drawing(id, { day, seed });
  const own = facing === 'left' ? -1 : 1;
  const d = mapped(figure, ([x, y]) => [x * own, y]);
  const view = spec.view ?? 'front';
  const trunk = TRUNKS[view];
  const turned = view === 'quarter' || view === 'side';
  const { lean = 0, drop = 0, seated = false } = spec;
  const a = (lean * Math.PI) / 180;
  /** From the upright trunk to the page. */
  const B = (pts) => pts.map(([x, y]) => [x * Math.cos(a) - (y + 40) * Math.sin(a), x * Math.sin(a) + (y + 40) * Math.cos(a) - 40 + drop]);
  const spine = spec.tail ?? (seated ? TAIL[view].map(([x, y]) => [x, Math.min(-14, y + 26)]) : TAIL[view]);
  const arms = Object.fromEntries(Object.entries(spec.arms).map(([side, pts]) => [side, [B([trunk.shoulders[side]])[0], B(pts)]]));
  const legs = spec.legs ?? {};

  // behind the trunk
  if (view === 'front') {
    const { one, two, tip } = tailEdges(spine);
    d.part([...one, tip, ...two.reverse()], REX);
  }
  if (turned) {
    arm(d, day, ...arms.far);
    if (seated) seatedLeg(d, day, legs.far);
    else if (view === 'side') sideLeg(d, day, 25, -4);
    else frontLeg(d, 1, { hip: [26, -68], knee: [48, -42], ankle: [44, -18], ...legs.far });
  } else if (!seated) {
    for (const [side, s] of [['left', -1], ['right', 1]]) {
      const m = (p) => [p[0] * s, p[1]];
      frontLeg(d, s, { hip: m([30, -70]), knee: m([52, -42]), ankle: m([46, -14]), foot: view === 'back' ? HEEL : FOOT, ...legs[side] });
    }
  }

  // the trunk, turned views in one form with the tail
  if (turned) {
    const { one, two, tip } = tailEdges(spine, 0.3);
    // the tail runs to the left, so `one` is its lower edge
    d.part([...B(trunk.front), ...one, tip, ...two.reverse(), ...B(trunk.back)], REX, {}, 5);
  } else d.part(B(trunk.whole), REX, {}, 5);
  if (trunk.belly) {
    d.wash(B(trunk.belly), BELLY, { under: false, miss: view === 'front' ? 4 : 2, shade: 9 });
    for (const [x, y, w] of trunk.ribs) d.line(B([[x - w, y - 3], [x, y + 3], [x + w, y - 4]]), 2.2, 0.7);
  }
  if (view === 'back') {
    const { one, two, tip } = tailEdges(spine, 0.15);
    grown(d, day, [...one, tip, ...two.reverse()], [[24, -70]], { shade: 13, w: 5 });
  }

  // in front of it
  if (seated && view === 'front') {
    for (const s of [-1, 1]) {
      const l = { hip: [s * 30, -27], knee: [s * 52, -26], ankle: [s * 66, -22], turn: s * 12, ...legs[s < 0 ? 'left' : 'right'] };
      const p = limb(l.hip, l.knee, l.ankle, 24, 21, 18);
      grown(d, day, p.slice(0, 7), [p[7]], { shade: 9 });
      soleOf(d, l.ankle[0], l.ankle[1], 23, l.turn);
    }
  }
  if (turned) {
    if (seated) seatedLeg(d, day, legs.near, { over: true });
    else if (view === 'side') sideLeg(d, day, -2, 1, { over: true });
    else nearLeg(d, day, -16, 0);
  }
  const hands = turned ? ['near'] : ['left', 'right'];
  for (const side of hands) arm(d, day, ...arms[side]);
  if (spec.napkin) napkin(d, B);

  figure.seed(seed === 1932323996 ? 1285020636 : seed + 20);
  const [at] = B([spec.head.at]);
  jimmyHead(d, { ...spec.head, view: spec.head.view ?? view, at, face: face ?? spec.face, day, shell, bite: spec.sock ? sockBite : undefined });

  const shadow = drawing(`${id}-shadow`, { day, seed: 77 });
  const ground = spec.ground ?? { front: [[-50, 3, 32], [50, 3, 32]], quarter: [[-6, 3, 32], [54, 0, 30]], side: [[8, 2, 30], [38, -3, 28]], back: [[-50, 0, 30], [50, 0, 30]] }[view];
  contact(shadow, ground.map(([x, y, r]) => [x * own, y, r]));
  return { figure, shadow };
}

// --- the sheets ------------------------------------------------------------------------------------------------------

const at = (x, y, s) => ({ attrs: `transform="translate(${x} ${y}) scale(${s})"` });

function sheet(file, [w, h], shadows, subjects) {
  const day = DAY.afternoon;
  const paper = drawing('paper', { day, seed: 11 }).patch([[0, 0], [w, 0], [w, h], [0, h]], day.paper, { sharp: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<g id="background">${paper.svg()}</g>
<g id="midground">
${shadows.join('\n')}
</g>
<g id="subject">
${subjects.join('\n')}
</g>
</svg>
`;
  const out = process.argv[2] ? `${process.argv[2]}/${file}` : new URL(`../characters/${file}`, import.meta.url);
  writeFileSync(out, svg);
  console.log(`${file} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
}

function poses(list, s) {
  const [shadows, subjects] = [[], []];
  for (const [pose, x, floor, options] of list) {
    const { figure, shadow } = jimmy(pose, { id: `pose-${pose}`, ...options });
    shadows.push(shadow.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0, options = {}) {
  const d = drawing(`expression-${name}`, { day: DAY.afternoon, seed: 1285020636 });
  jimmyHead(d, { at: [0, 0], tilt, view, face: name, day: DAY.afternoon, ...options });
  return d.svg(at(x, y, s));
}

function main() {
  sheet('jimmy.svg', [1850, 560], ...poses([['front', 180, 500], ['quarter', 720, 500], ['side', 1190, 500], ['back', 1650, 500]], 1.7));
  sheet('jimmy-poses.svg', [2000, 1060], ...poses([['hatch', 200, 500, { shell: true }], ['lap', 690, 500], ['roar', 1200, 500], ['chase', 1680, 500], ['sock', 260, 1010], ['scream', 850, 1010], ['eat', 1420, 1010]], 1.6));
  const faces = [['hatching', 'front', 0], ['content', 'quarter', -10], ['roaring', 'quarter', -8], ['chasing', 'quarter', 8], ['nibbling', 'front', 4], ['screaming', 'side', -4], ['munching', 'front', -4]];
  const subjects = faces.map(([name, view, tilt], i) => face(name, view, 190 + (i % 4) * 340, 165 + Math.floor(i / 4) * 380, 1.5, tilt, name === 'nibbling' ? { bite: sockBite } : {}));
  subjects.push(tailTip(drawing('tail-tip', { day: DAY.afternoon, seed: 90 }), 0, 0).svg(at(1130, 640, 1.5)));
  subjects.push(sock(drawing('sock', { day: DAY.afternoon, seed: 95 }), 0, 0).svg(at(1320, 500, 1.5)));
  sheet('jimmy-faces.svg', [1420, 790], [], subjects);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
