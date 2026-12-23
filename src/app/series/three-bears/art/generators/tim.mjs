// Tim, the oldest of the three bears: his clothes on the shared rig, his poses, and his sheets.
//
//   const { figure, shadow } = tim('walk', { face: 'glad', facing: 'left', day: DAY.morning });
//   shadow.svg({ attrs })   // on the floor, in the midground
//   figure.svg({ attrs })   // <g id="tim-walk">, origin on the floor between his feet
//
// Run directly it writes characters/tim.svg (turnaround, sitting, paws and feet), characters/tim-poses.svg (poses and faces)
// characters/tim-surprised.svg (his own face `surprised`) and characters/tim-count.svg (the pose `count`, face `counting`).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { bearBody, contact, mapped, sole } from './bear.mjs';
import { bearHead } from './bear-head.mjs';
import { drawing } from './ink.mjs';
import { DAY } from './palette.mjs';

const FUR = { base: '#8a5030', dark: '#3d1f17' };
const MUZZLE = { base: '#e6bd88', dark: '#3d1f17' };
const CLOTH = { base: '#4a76c0', dark: '#1f2c62' };
const PENCIL = '#f0bd45';
const CREAM = '#fbeccb';
const COLORS = { fur: FUR, muzzle: MUZZLE };

const TIM = {
  neck: [21, -173], top: [43, -166], joint: [49, -147], side: [[47, -118], [43, -96], [40, -82]], base: -76,
  arm: [42, 46], r: [18, 15.5, 14.5, 16.5],
  profile: [[-173, 21, 15, 19], [-166, 41, 24, 28], [-150, 46, 32, 34], [-118, 47, 40, 35], [-96, 44, 42, 34], [-70, 45, 40, 37], [-48, 42, 32, 32]],
  hip: [23, -60], leg: [18, 15, 13], cloth: [24, 21.5, 19], foot: 20, stance: 28, pad: MUZZLE.base,
};

// --- faces -----------------------------------------------------------------------------------------------------------

/**
 * The raised brows of `surprised`, left and right. Above such large eyes there is little forehead: each view has its own,
 * so that they stay inside the outline of the head and clear of the ears.
 */
const RAISED = {
  front: [[[-34, -38.5], [-24, -43.5], [-12, -42.5]], [[12, -43], [24, -44.5], [34, -39]]],
  quarter: [[[-37, -43], [-26, -52], [-13, -50]], [[2, -41], [10.5, -44], [19, -40]]],
  side: [[[-47, -40.5], [-37, -43.5], [-27, -41]], []],
};

/** Expressions only Tim has, written like those of bear-head.mjs. */
const OWN_FACES = {
  /** Now what is that? Eyes wide on something lower down in front of him, brows up high, the mouth fallen open. */
  surprised: Object.assign(
    (f) => {
      f.eyes({ y: -16, r: 16.5, pupil: 6, look: [6, 6] });
      const [left, right] = RAISED[f.view];
      f.brow(-1, left, 4).brow(1, right, f.view === 'quarter' ? 3 : 4);
      f.nose();
      f.open([[-10, 34], [0, 31.5], [10, 34], [12, 43], [0, 51], [-12, 43]], [[-7, 47], [0, 43], [7, 47], [0, 50]]);
    },
    { jaw: 4 },
  ),

  /** Explaining his plan: eyes on his own fingers, a little lower in front of him, one brow up, the mouth talking. */
  counting(f) {
    f.eyes({ y: -15, r: 14, pupil: 6.4, look: [6, 5] });
    const far = f.view === 'quarter' ? [[4, -37], [12, -41], [21, -38]] : [[11, -38], [22, -44], [34, -39]];
    f.brow(-1, [[-36, -34], [-24, -39], [-11, -36]], 4).brow(1, far, f.view === 'quarter' ? 3.2 : 4);
    f.nose();
    f.open([[-12, 34], [0, 35], [13, 31], [11, 40], [3, 44], [-7, 41]], undefined, { line: 3.4 });
  },
};

// --- poses -----------------------------------------------------------------------------------------------------------

const HANG = { paw: [-76, -66], bend: 1 };

/**
 * `head`: where the head is, its tilt, and its own view when it is not that of the body.
 * Hands are named as in ../../../../../.claude/skills/illustrate/references/anatomy-and-facing.md.
 */
export const POSES = {
  front: { left: HANG, right: { ...HANG, paw: [76, -66] }, head: { at: [0, -227], tilt: 0 }, face: 'calm' },
  quarter: { view: 'quarter', near: { paw: [-50, -62], bend: 1 }, far: { paw: [62, -68], bend: 1 }, head: { at: [5, -227], tilt: 0 }, face: 'calm' },
  side: { view: 'side', near: { paw: [2, -61], bend: 1 }, far: null, head: { at: [5, -227], tilt: 0 }, face: 'calm' },
  back: { view: 'back', left: HANG, right: { ...HANG, paw: [76, -66] }, head: { at: [0, -227], tilt: 0 } },

  // Front view. His left arm (page right) is up, the closed paw at the side of his head, elbow out. His right hangs.
  think: { left: HANG, right: { paw: [64, -214], elbow: [93, -176], lift: [2, -4], front: true }, head: { at: [0, -227], tilt: 3 }, face: 'thinking' },

  // Sitting on the floor, legs forward; his paws rest on the floor beside him and his lap is free.
  sit: { seated: true, left: { paw: [-80, -70], bend: 1 }, right: { paw: [80, -70], bend: 1 }, head: { at: [0, -227], tilt: -2 }, face: 'glad' },

  // Tumbled back onto his bottom: arms flung out with the palms to us, thumbs up; feet in the air.
  tumble: {
    seated: true, tip: -5, squash: 0.92, drop: 46,
    left: { paw: [-119, -194], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    right: { paw: [122, -186], bend: -1, lift: [2, -5], hand: 'open', thumb: 1, palm: true },
    legs: { left: { foot: [-56, -46], turn: -24 }, right: { foot: [54, -58], turn: 20 } },
    head: { at: [-2, -222], tilt: -10 }, face: 'startled',
  },

  // Walking to the right: body from the side, head 3/4. His right side is near: right leg in front, right arm swinging
  // back. His left arm, far, points ahead: forefinger out on top, the thumb over the curled fingers.
  walk: {
    view: 'side', lean: 9,
    near: { paw: [-62, -84], bend: 1 },
    far: { paw: [90, -166], elbow: [42, -160], hand: 'point', thumb: 1 },
    legs: { near: { foot: [30, 0], pitch: -14, knee: 5 }, far: { foot: [-37, -3], pitch: 30, knee: 6 } },
    head: { at: [8, -227], tilt: 2, view: 'quarter' }, face: 'glad',
  },

  // Calling to the right, 3/4. His right arm, near: elbow down and back, the paw flat beside his mouth. We see the
  // back of it, with the thumb on the page right, towards the mouth. His left, far, hangs a little forward.
  call: {
    view: 'quarter', lean: 12,
    near: { paw: [-13, -172], elbow: [-33, -118], front: true, hand: 'cup', thumb: 1 },
    far: { paw: [70, -76], bend: 1 },
    legs: { near: { foot: [-24, 3] }, far: { foot: [30, -3] } },
    head: { at: [8, -227], tilt: 6 }, face: 'calling',
  },
};

/**
 * Page 3 of egg-in-the-attic. Counting his plan off on his fingers: body from the front, head 3/4 towards the paw he counts
 * on. Sides as he faces right:
 * his left arm, page right: elbow down and out, forearm up beside him; `two`, the palm to us, so the thumb is on the inside,
 *   folded over the palm; forefinger and middle finger up, the little finger curled.
 * his right arm, page left: elbow down, the forearm up across his bib; `indicate`, the back of the paw to us, thumb on
 *   top; the forefinger points at the other paw, a little apart.
 */
POSES.count = {
  left: { paw: [-6, -128], elbow: [-50, -106], front: true, hand: 'indicate', thumb: -1 },
  right: { paw: [94, -152], elbow: [72, -108], hand: 'two', thumb: 1 },
  head: { at: [-6, -229], tilt: 0, view: 'quarter' }, face: 'counting', seam: [[-36, -128], [-63, -109.3]],
};

// --- clothes ---------------------------------------------------------------------------------------------------------

/** A row of stitches between two points. */
function stitches(d, [ax, ay], [bx, by], n = 4) {
  for (let i = 0; i < n; i++) {
    const [s, e] = [(i + 0.15) / n, (i + 0.65) / n];
    d.line([[ax + (bx - ax) * s, ay + (by - ay) * s], [ax + (bx - ax) * e, ay + (by - ay) * e]], 1.8, 0.75);
  }
}

function button(d, x, y, r = 5.5) {
  d.patch(d.oval(x, y, r, r, 7, 0.06), CREAM, { line: 2.6 });
  d.blot(d.oval(x, y, 1.5, 1.5, 5));
}

/** Both trouser legs in one form, straight and neat, below the waist at the right and up to the waist at the left. */
const TROUSERS = [[45, -91], [49, -69], [46, -45], [45, -27], [40, -23], [26, -22], [10, -23], [7, -28], [5, -44], [0, -51], [-5, -44], [-7, -28], [-10, -23], [-26, -22], [-40, -23], [-45, -27], [-46, -45], [-49, -69], [-45, -91]];
/** The bib, from the left side of the waist to the right. */
const BIB = [[-35, -97], [-32, -116], [-29, -141], [-21, -143], [0, -142], [21, -143], [29, -141], [32, -116], [35, -97]];

/** The pencil, then the pocket around its end. */
function pocket(d, b, ink) {
  const W = (pts) => b.wrap(pts, 2);
  d.patch(W([[-18, -100], [-18, -133], [-6, -133], [-6, -100]]), PENCIL, { sharp: true, line: 2.6 });
  d.patch(W([[-18, -133], [-12, -147], [-6, -133]]), CREAM, { sharp: true, line: 2.6 });
  d.patch(W([[-14.8, -140.5], [-12, -147], [-9.2, -140.5]]), ink, { sharp: true });
  d.line(W([[-12, -131], [-12, -119]]), 1.6, 0.6);
  const p = W([[-23, -119], [-4, -117], [19, -119], [18, -102], [10, -95], [-13, -95], [-22, -102]]);
  d.wash(p, CLOTH, { miss: 1, shade: 5, bloom: false, opacity: 1 }).outline(p, 3);
}

function clothes(b, day) {
  const { d } = b;
  if (b.turned) {
    const bib = b.wrap(BIB, 1);
    const waist = b.rim(-1, -92, 1.4);
    const hem = ({ left, right, down }, short = 3) => {
      const up = (p) => [p[0] - down[0] * 8, p[1] - down[1] * 8];
      stitches(d, up([left[2][0] + 3, left[2][1]]), up([right[2][0] - short, right[2][1]]));
    };
    const { near } = b.trousers(CLOTH, { top: [[(waist[0] + bib[0][0]) / 2, -93], ...bib], legDone: (far) => hem(far, 13) });
    d.line([...bib.slice(2), b.rim(1, -92, 1.4), b.rim(1, -86, 2)], 4.4);
    d.line([bib[3], bib[2], bib[1], bib[0], [(waist[0] + bib[0][0]) / 2, -93], waist], 4);
    hem(near);
    d.line(b.wrap([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2), 2.6);
    d.seed(4211);
    pocket(d, b, day.ink);
    return;
  }
  if (b.seated) {
    b.trousers(CLOTH, {
      top: BIB,
      over() {
        d.line([[-46, -91], ...BIB, [46, -91]], 4.4).line([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2.6);
        pocket(d, b, day.ink);
      },
    });
    return;
  }
  b.legs({ bare: false });
  if (b.view === 'back') {
    straps(b);
    d.part([[-13, -119], [0, -120], [13, -119], [19, -103], [32, -95], ...TROUSERS, [-32, -95], [-19, -103]], CLOTH, {}, 4.6);
    d.line([[-43, -90], [-20, -86], [0, -85], [20, -86], [43, -90]], 2.6);
    d.line([[0, -85], [1, -69], [0, -53]], 2.4, 0.8);
    for (const s of [-1, 1]) {
      d.line([[s * 11, -77], [s * 24, -76], [s * 38, -78]], 2.8).line([[s * 13, -76], [s * 14, -64], [s * 25, -58], [s * 35, -65], [s * 36, -76]], 2.6);
      stitches(d, [s * 43, -31], [s * 10, -31]);
    }
    return;
  }
  d.part([...BIB, ...TROUSERS], CLOTH, {}, 4.6);
  d.line([[-43, -91], [-20, -87], [0, -86], [20, -87], [43, -91]], 2.6);
  d.line([[0, -86], [1, -69], [0, -53]], 2.4, 0.8);
  for (const s of [-1, 1]) stitches(d, [s * 43, -31], [s * 10, -31]);
  d.seed(4211);
  pocket(d, b, day.ink);
}

function straps(b) {
  const { d } = b;
  if (b.view === 'back') {
    // crossed on his back
    for (const s of [1, -1]) b.strap(s, CLOTH, [-s * 6, -110]);
    return;
  }
  for (const s of b.view === 'side' ? [-1] : [1, -1]) {
    const [at] = b.wrap([[b.own * s * 23.5, -135]], 1);
    b.strap(s, CLOTH, at);
    button(d, ...at);
  }
}

// --- the figure ------------------------------------------------------------------------------------------------------

/**
 * @param pose    a name from POSES, or a pose of its own (see bear.mjs), to try something out
 * @param face    any expression of bear-head.mjs or `surprised`; default the one of the pose
 * @param facing  'right' or 'left', for the turned views and to mirror a front pose
 */
export function tim(pose, { face, facing = 'right', day = DAY.afternoon, id = `tim-${pose}`, seed = 4201 } = {}) {
  const spec = typeof pose === 'string' ? POSES[pose] : pose;
  if (!spec) throw new Error(`Tim has no pose "${pose}".`);
  const figure = drawing(id, { day, seed });
  const b = bearBody(figure, FUR, TIM, { ...spec, facing });
  if (b.turned) b.back();
  b.torso();
  clothes(b, day);
  // From the side the arm is closer to us than the strap.
  const over = b.view === 'side';
  if (b.turned && !over) b.near();
  if (b.view !== 'back') straps(b);
  if (over) b.near();
  figure.seed(seed + 20);
  const look = face ?? spec.face;
  bearHead(b, COLORS, { ...spec.head, face: OWN_FACES[look] ?? look, day });
  b.frontArms();
  // Over the hairline that is left across the elbow of an arm in front.
  if (spec.seam) b.heal(spec.seam, FUR, { r: 0.35 });
  return { figure, shadow: contact(drawing(`${id}-shadow`, { day, seed: seed + 7 }), b.ground()) };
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

function poses(list, floor, s) {
  const [shadows, subjects] = [[], []];
  for (const [pose, x] of list) {
    const { figure, shadow } = tim(pose, { id: `pose-${pose}` });
    shadows.push(shadow.svg(at(x, floor, s)));
    subjects.push(figure.svg(at(x, floor, s)));
  }
  return [shadows, subjects];
}

/** A head on its own. */
function face(name, view, x, y, s, tilt = 0) {
  const d = drawing(name in OWN_FACES ? `expression-${name}-${view}` : `expression-${name}`, { day: DAY.afternoon, seed: 4300 });
  const b = { d, page: mapped(d, (p) => p), view, sway: () => 0, bend: (p) => p };
  bearHead(b, COLORS, { at: [0, 0], tilt, face: OWN_FACES[name] ?? name, day: DAY.afternoon });
  return d.svg(at(x, y, s));
}

/** A forearm with a paw shape, pointing up. */
function paw(hand, x, y, s, options = {}) {
  const d = drawing(`paw-${hand}`, { day: DAY.afternoon, seed: 4400 });
  bearBody(d, FUR, TIM, { left: HANG, right: { paw: [0, -34], elbow: [-4, 0], hand, front: true, ...options } }).arm(1, { alone: true });
  return d.svg(at(x, y, s));
}

/** A standing foot that points `yaw` degrees to the right. */
function foot(name, yaw, x, y, s) {
  const d = drawing(`foot-${name}`, { day: DAY.afternoon, seed: 4500 });
  bearBody(d, FUR, TIM, { left: HANG, right: { ...HANG, paw: [76, -66] }, legs: { right: { foot: [0, 0], hip: [-23, 0], yaw } } }).leg(1);
  return d.svg(at(x, y, s));
}

function main() {
  const [shadows, subjects] = poses([['front', 182], ['quarter', 485], ['side', 780], ['back', 1118], ['sit', 1490]], 560, 1.75);
  ['rest', 'point', 'open', 'cup', 'grip'].forEach((hand, i) => subjects.push(paw(hand, 180 + i * 145, 765, 1.65, { palm: hand === 'open' })));
  [['front', 0], ['quarter', 46], ['side', 90], ['back', 180]].forEach(([name, yaw], i) => subjects.push(foot(name, yaw, 980 + i * 120, 770, 1.65)));
  const d = drawing('foot-sole', { day: DAY.afternoon, seed: 4600 });
  sole(d, COLORS, 0, -20, 20);
  subjects.push(d.svg(at(1475, 770, 1.65)));
  sheet('tim.svg', [1680, 800], shadows, subjects);

  const [shadows2, subjects2] = poses([['think', 185], ['walk', 530], ['call', 880], ['tumble', 1330]], 530, 1.65);
  const faces = [['thinking', 'front', 3], ['startled', 'front', 0], ['glad', 'quarter', 0], ['calling', 'side', -4], ['whispering', 'quarter', 4]];
  faces.forEach(([name, view, tilt], i) => subjects2.push(face(name, view, 175 + i * 310, 690, 1.35, tilt)));
  sheet('tim-poses.svg', [1590, 800], shadows2, subjects2);

  const { figure, shadow } = tim('quarter', { face: 'surprised', id: 'pose-quarter' });
  const faces3 = ['front', 'quarter', 'side'].map((view, i) => face('surprised', view, 520 + i * 270, 280, 1.6));
  sheet('tim-surprised.svg', [1220, 560], [shadow.svg(at(190, 530, 1.65))], [figure.svg(at(190, 530, 1.65)), ...faces3]);

  const [shadows4, subjects4] = poses([['count', 210]], 640, 2);
  subjects4.push(paw('two', 500, 190, 2), paw('indicate', 610, 180, 2, { paw: [27, -21], elbow: [0, 0] }), face('counting', 'quarter', 560, 480, 1.7, 4));
  sheet('tim-count.svg', [760, 690], shadows4, subjects4);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
