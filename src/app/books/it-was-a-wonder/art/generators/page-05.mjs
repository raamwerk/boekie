// Builds page-05.svg: "Ik zag twee wolven midgetgolfen". Two wolves (one-page characters, drawn here, the same size and
// construction: a steel-blue one on the left, a pale silver one on the right) play minigolf on a green felt lane. They
// face the reader and putt sideways to the same hole in the middle of the lane, from either side: the blue one has the
// putter against its ball, the silver one has just hit its ball and it rolls to the hole. A small windmill, the
// lane's obstacle, stands at the back of the felt, clear of the balls.
//
// POSE SPEC (decided before drawing; see references/anatomy-and-facing.md)
//   The putt is the real one: a golfer stands beside the line of the ball, so with the ball rolling across the page the
//   golfer faces us. Shoulders, arms, hands and putter are one rigid triangle that swings like a pendulum round a point
//   between the shoulders (PIVOT), in the picture plane. So the hands can never leave the club.
//   Wolf A (left): RIGHT-handed, hits to its own left = page right. Torso, hips, legs and feet: FRONT view, weight on both
//     feet. Head three-quarter to page right (one step ahead of the torso), eyes down on its ball.
//     Tail behind the hips, showing on page left.
//   Wolf B (right): the whole pose mirrored BEFORE shading, so it is a LEFT-handed golfer who hits to its own right =
//     page left: grip, stance, club and head are mirrored along with it. Eyes on its rolling ball.
//
//   HANDS (each wolf: two, shape 'putt', the grip of a real golfer seen from the front)
//     The butt of the club points up to the belly, the club head down and towards us. The palms face each other with the
//     grip between them; both thumbs lie on the front of the grip and point DOWN the shaft, towards the club head.
//     So we look at the thumb side of both hands and a little at their backs, never into a palm.
//       trail hand (lower on the grip):  A its right hand, page left;  B its left hand, page right
//       lead hand  (upper, at the butt): A its left hand, page right;  B its right hand, page left
//     Per hand: knuckles and back of the hand on the OUTER side (the side its arm comes from), fingers going behind the
//     shaft, fingertips just showing on the other side, thumb in front of the shaft, inside the outline of the hand.
//     Elbows out to the side and a little back, forearms steep (down and in).
//   Three fingers and a short thumb, like the book's other animals.
//   Thumb rule (checked against a sure case: LEFT arm hanging, palm to the thigh, facing us, gives a thumb pointing at
//   us, forwards): left hand thumb = palm normal x forearm, right hand = forearm x palm normal (x right, y up, z to the
//   viewer). checkGrip() applies it to all four hands and stops the drawing if a thumb would not lie on the front.
//
// Run: node src/app/books/it-was-a-wonder/art/generators/page-05.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly, LINE, compact, r1 } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../page-05.svg', import.meta.url);
const k = new Scribble('p5', { seed: 57 });
const FLOOR_Y = 652;
const GROUND = 706; // the wolves' feet
const LINE_Y = 744; // the centres of the balls
const HOLE = [314, 752];
const BALL_R = 13;
const PIVOT = [0, -248]; // of the swing, in wolf units
const deg = (a) => (a * Math.PI) / 180;
const ink = (g) => `<g ${LINE}>${compact(g)}</g>`;

/** Points with sharp tips: a point written as [x, y, 1] becomes a corner (fur points, ear tips). */
function furry(pts) {
  const n = pts.length;
  return pts.flatMap((p, i) => {
    if (!p[2]) return [p];
    const near = (q) => [p[0] + (q[0] - p[0]) * 0.1, p[1] + (q[1] - p[1]) * 0.1];
    return [near(pts[(i + n - 1) % n]), [p[0], p[1]], near(pts[(i + 1) % n])];
  });
}
/** A straight rod from a to b (pole, shaft): extra points near the ends keep the curve from overshooting them. */
function rod(a, b, w0, w1 = w0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ts = [0, 6 / l, 20 / l, 0.5, 1 - 20 / l, 1 - 6 / l, 1];
  return tube(ts.map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), ts.map((t) => w0 + (w1 - w0) * t));
}
/** A form with a drifting line that wobbles less than Scribble.part's fixed wobble (small parts and fur points). */
function part(kk, id, pts, fill, { sw = 6, off = 4, wob = 1.6, gap = 'over', ...rest } = {}) {
  const g = kk.part(id, pts, fill, { ...rest, sw, off, gap, line: false });
  const a = kk.rnd() * Math.PI * 2;
  const m = off * (0.7 + kk.rnd() * 0.6) * 0.6;
  return g.replace(/<\/g>$/, `${kk.outline(pts, { sw, gap, ox: Math.cos(a) * m, oy: Math.sin(a) * m, wob })}</g>`);
}

// ---------------------------------------------------------------- the putt in time (one loop, fractions of it)
// swing: angle of the pendulum, positive = backswing (away from the hole). Impact at 0.48, when the club is back at 0
// and the ball starts to roll. The club is back beside the tee before the ball pops up there again.
const LOOP = 2.6;
const IMPACT = 0.48;
const IN_HOLE = 0.74;
const SWING = [
  [0, 0], [0.08, 0], [0.34, 12], [0.38, 12, [0.4, 0, 0.8, 0.7]], [IMPACT, 0, [0.2, 0.3, 0.6, 1]], [0.58, -9], [0.63, -9], [0.84, 0], [1, 0],
];
const ROLL = [0.2, 0.5, 0.6, 1]; // easing of the rolling ball: fast away from the club, slowing down
const EASE = [0.42, 0, 0.58, 1];
function bezier([x1, y1, x2, y2], x) {
  let lo = 0;
  let hi = 1;
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (f(x1, x2, m) < x) lo = m;
    else hi = m;
  }
  return f(y1, y2, lo);
}
const swingAt = (t) => {
  const i = SWING.findIndex(([u]) => u > t) - 1;
  if (i < 0) return SWING.at(-1)[1];
  const [t0, a0, e = EASE] = SWING[i];
  const [t1, a1] = SWING[i + 1];
  return a0 + (a1 - a0) * bezier(e, (t - t0) / (t1 - t0));
};
const rollAt = (t) => (t <= IMPACT ? 0 : bezier(ROLL, Math.min(1, (t - IMPACT) / (IN_HOLE - IMPACT))));
const css = (e) => `animation-timing-function: cubic-bezier(${e.join(', ')});`;
const pct = (t) => `${r1(t * 100)}%`;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p5}"/>`);
bg.push(k.flat([[150, -30], [640, -30], [640, 150], [590, 214], [520, 206], [476, 262], [400, 250], [340, 282], [262, 246], [236, 176], [176, 150], [186, 60]], C.p5Light, 'bg-blob-1'));
bg.push(k.flat([[-30, 380], [20, 392], [44, 440], [30, 520], [60, 580], [30, 640], [-30, 650]], C.p5Light, 'bg-blob-2'));
const confetti = [
  [60, 70, 11, C.p5Confetti], [128, 170, 8, C.p5Confetti2], [214, 40, 9, C.p5Confetti2], [548, 84, 10, C.p5Confetti],
  [476, 40, 7, C.p5Confetti2], [30, 226, 7, C.p5Confetti2], [236, 330, 8, C.p5Confetti], [586, 330, 7, C.p5Confetti2],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[104, 100, -0.5, 24], [20, 150, 0.6, 20]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p5Light }));
}
bg.push(`<path id="floor" fill="${C.p5Floor}" d="${smooth([[-30, FLOOR_Y + 4], [150, FLOOR_Y - 3], [330, FLOOR_Y + 3], [480, FLOOR_Y - 3], [640, FLOOR_Y + 4], [640, 830], [-30, 830]], true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 2], [150, FLOOR_Y - 3], [330, FLOOR_Y + 3], [480, FLOOR_Y - 3], [620, FLOOR_Y + 3]], { sw: 6 }));

// ---------------------------------------------------------------- the lane: felt with a kerb, seen from a little above
const mid = [];
{
  // straight edges and tight corners: extra points close to each corner keep the curve from swinging out
  const quad = (x0, y0, x1, y1) => {
    const c = [[x0, y0], [600 - x0, y0], [600 - x1, y1], [x1, y1]];
    return c.flatMap((p, i) => {
      const q = c[(i + 1) % 4];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [6, 14, 34, l / 2, l - 34, l - 14, l - 6].map((d) => [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l]);
    });
  };
  let g = part(k, 'lane-kerb', quad(20, 680, -50, 840), C.pink, { sw: 7, off: 3, gap: 'none', shade: C.pinkShade, depth: 6, shrink: 1 });
  g += part(k, 'lane-felt', quad(38, 694, 2, 777), C.hedge, { sw: 5, off: 2, gap: 'none', shrink: 1 });
  for (const [x, y, l] of [[52, 762, 26], [224, 766, 30], [424, 767, 26], [548, 752, 20]]) g += k.stroke([[x, y], [x + l, y - 1]], { sw: 5, col: C.hedgeShade, wob: 0.8 });
  mid.push(`<g id="lane">${ink(g)}</g>`);
}

// the obstacle: a small windmill at the back of the felt, in the gap between the wolves
{
  const [mx, my] = [256, 700];
  const M = (pts) => pts.map(([x, y]) => [mx + x, my + y]);
  let g = k.contact(mx + 4, my, 34, 6, C.hedgeShade, 'mill-contact');
  g += part(k, 'mill-tower', M(roundedPoly([[-19, -88], [19, -88], [27, 0], [-27, 0]], 6)), C.lemon, { sw: 5, off: 2, wob: 1, shade: C.lemonShade, depth: 7, shrink: 1 });
  g += part(k, 'mill-door', M([[-9, -1], [-9, -20], [0, -29], [9, -20], [9, -1], [0, 0]]), C.lemonShade, { sw: 3.5, off: 0, wob: 0.4, shrink: 1 });
  g += part(k, 'mill-cap', M([[-24, -86], [-17, -106], [0, -116], [17, -106], [24, -86], [0, -83]]), C.pink, { sw: 5, off: 2, wob: 0.8, shade: C.pinkShade, depth: 4, shrink: 1 });
  const hub = [0, -92];
  for (let i = 0; i < 4; i++) {
    const a = deg(28 + i * 90);
    const d = [Math.cos(a), Math.sin(a)];
    const n = [-d[1], d[0]];
    const Pt = (u, v) => [hub[0] + d[0] * u + n[0] * v, hub[1] + d[1] * u + n[1] * v];
    g += part(k, `mill-sail-${i}`, M(roundedPoly([Pt(9, -2), Pt(40, -3), Pt(40, 12), Pt(12, 10)], 3)), C.cream, { sw: 4, off: 0.8, wob: 0.6, shrink: 1 });
    g += k.stroke(M([Pt(2, -1), Pt(38, -2)]), { sw: 4, wob: 0.3 });
  }
  g += k.dot(mx + hub[0], my + hub[1], 5.5, C.ink);
  mid.push(`<g id="windmill">${ink(g)}</g>`);
}

// ---------------------------------------------------------------- the grip, checked in 3D
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
const norm = (a) => a.map((x) => x / Math.hypot(...a));
const thumbOf = (side, palm, fore) => (side === 'left' ? cross(palm, fore) : cross(fore, palm));
if (dot(thumbOf('left', [-1, 0, 0], [0, -1, 0]), [0, 0, 1]) < 0.99) throw new Error('thumb rule: sign convention is wrong');
/** elbow and wrist on the page (y down); the elbow is 30 behind the wrist. The palm faces the other hand. */
function checkGrip(name, side, elbow, wrist) {
  const fore = norm([wrist[0] - elbow[0], -(wrist[1] - elbow[1]), 30]);
  const towards = [side === 'right' ? 1 : -1, 0, 0]; // facing us, its right hand is on page left: the palm looks to page right
  const d = dot(towards, fore);
  const palm = norm(towards.map((x, i) => x - fore[i] * d));
  const thumb = thumbOf(side, palm, fore);
  if (Math.sign(fore[0]) !== Math.sign(towards[0])) throw new Error(`${name}: the forearm crosses the club`);
  if (fore[1] > -0.5) throw new Error(`${name}: forearm too flat for a golf grip`);
  if (thumb[2] < 0.5) throw new Error(`${name}: the thumb would not lie on the front of the grip`);
  if (palm[2] > 0) throw new Error(`${name}: we would look into the palm`);
  if (process.env.PAGE5_LOG) console.log(name, side, 'forearm', fore.map(r1), 'palm', palm.map(r1), 'thumb', thumb.map(r1));
}

// ---------------------------------------------------------------- the wolves
// Wolf units = page units; origin on the ground between the feet, y up is negative; drawn hitting to the right (f = 1)
// and mirrored as a whole before shading for f = -1.
const BODY = [[-30, -276], [30, -276], [56, -256], [68, -214], [76, -162], [69, -114], [34, -90], [-32, -90], [-69, -112], [-77, -162], [-68, -214], [-56, -256]];
const HEAD_UP = 14; // the head's points are written for a lower neck; this lifts the whole head
const HEAD = furry([
  [-42, -394], [0, -400], [40, -394], [66, -374], [78, -350], [98, -336], [122, -326], [131, -308], [119, -289], [90, -273], [62, -257],
  [36, -243], [4, -238], [-34, -240], [-68, -228, 1], [-70, -252], [-100, -256, 1], [-90, -280], [-114, -298, 1], [-92, -322], [-84, -354], [-68, -380],
]);

function wolf(o) {
  const { name, bx, by, f, seed, coat, mood, ballX, t0 } = o;
  const kb = new Scribble(name, { seed });
  const kf = new Scribble(`${name}f`, { seed: seed + 500 });
  const kj = new Scribble(`${name}j`, { seed: seed + 900 });
  const G = ([x, y]) => [bx + f * x, by + y];
  const Gp = (pts) => pts.map(G);
  const clipped = (svg, inner) => svg.replace('</g>', `</g><g clip-path="url(#${kb.prefix}-s${kb.n}-c)">${inner}</g>`);
  const side = (hand) => ((hand === 'trail') === (f > 0) ? 'right' : 'left'); // which of its own hands
  const p = {};

  p.shadow = kb.contact(...G([2 * f, 0]), 90, 11, C.hedgeShade, `${name}-contact`);

  // tail: a big brush behind the hips, curling up, with a cream tip
  const tail = furry([[-50, -148], [-78, -146], [-90, -164], [-82, -194], [-92, -232, 1], [-112, -206], [-118, -196], [-122, -166], [-114, -134], [-92, -112], [-50, -112]]);
  p.tail = clipped(
    part(kb, `${name}-tail`, Gp(tail), coat.base, { sw: 6, off: 3, shade: coat.shade, depth: 7 }),
    kb.flat(Gp(furry([[-70, -250], [-68, -196], [-88, -190, 1], [-94, -204], [-106, -184, 1], [-112, -198], [-132, -186], [-130, -250]])), C.wolfMask),
  );

  // legs and feet, front view: the feet point at us, a little outwards
  let legs = '';
  for (const s of [-1, 1]) {
    const id = `${name}-${s < 0 ? 'leg-out' : 'leg-in'}`;
    legs += part(kb, id, tube(Gp([[s * 38, -120], [s * 44, -74], [s * 46, -26]]), [58, 48, 42]), coat.base, { sw: 6, off: 3, shade: coat.shade, depth: 6 });
    const foot = [[-26, -34], [0, -40], [26, -34], [37, -17], [30, 0], [0, 4], [-30, 0], [-37, -17]].map(([x, y]) => [s * 50 + x, y]);
    legs += part(kb, `${id}-foot`, Gp(foot), coat.base, { sw: 6, off: 3, shade: coat.shade, depth: 6 });
    for (const x of [-10, 9]) legs += kb.stroke(Gp([[s * 51 + x, -9], [s * 52 + x * 1.1, 2]]), { sw: 3.5, wob: 0.3 });
  }
  p.legs = legs;

  // body with the cream bib, its upper edge ragged like a winter coat
  let body = part(kb, `${name}-body`, Gp(BODY), coat.base, { sw: 7, off: 5, wob: 2.4, shade: coat.shade, depth: 11 });
  const bib = [[-34, -276], [34, -276], [42, -222], [47, -166], [33, -122], [0, -107], [-33, -122], [-47, -166], [-42, -222]];
  body += kb.part(`${name}-bib`, Gp(bib), C.wolfMask, { off: 0, shade: C.wolfMaskShade, depth: 7, line: false }); // no line, like the mask
  p.body = body;

  // ---- the swinging triangle: arms, hands and putter, turned round PIVOT by the rest angle before shading
  const th = deg(o.restSwing);
  const R = ([x, y]) => {
    const dx = x - PIVOT[0];
    const dy = y - PIVOT[1];
    return G([PIVOT[0] + dx * Math.cos(th) - dy * Math.sin(th), PIVOT[1] + dx * Math.sin(th) + dy * Math.cos(th)]);
  };
  const Rp = (pts) => pts.map(R);
  // the club: a straight line from the butt (up, at the belly) to the sole
  const BUTT = [0, -198];
  const TOE = [o.clubX, LINE_Y - by + 10];
  const L = Math.hypot(TOE[0] - BUTT[0], TOE[1] - BUTT[1]);
  const u = [(TOE[0] - BUTT[0]) / L, (TOE[1] - BUTT[1]) / L]; // down the shaft
  const n = [-u[1], u[0]]; // towards the trail hand's side (away from the hole)
  const on = (a, b = 0) => [BUTT[0] + u[0] * a + n[0] * b, BUTT[1] + u[1] * a + n[1] * b];
  let club = part(kb, `${name}-shaft`, rod(R(on(100)), R(on(L - 14)), 9), C.steelLight, { sw: 4.5, off: 0.8, wob: 0.6, shade: C.steelShade, depth: 2.5, shrink: 1 });
  club += part(kb, `${name}-grip`, rod(R(on(0)), R(on(118)), 15, 12), C.pink, { sw: 4.5, off: 1, wob: 0.2, shade: C.pinkShade, depth: 3, shrink: 1 });
  // the putter head: a low block behind a flat upright face; the face is what meets the ball
  const head = roundedPoly([[-34, -17], [14, -19], [14, 3], [-32, 3]].map(([x, y]) => [TOE[0] + x, TOE[1] + y]), 7);
  club += part(kb, `${name}-putter`, Rp(head), C.steel, { sw: 5, off: 1, wob: 0.6, shade: C.steelShade, light: C.steelLight, depth: 5, shrink: 1 });
  club += kb.stroke(Rp([[TOE[0] + 5, TOE[1] - 13], [TOE[0] + 5, TOE[1] - 2]]), { sw: 3, col: C.steelShade, wob: 0.2 });

  // THE hand: one geometry for the 'putt' grip in the frame of the club: a = down the shaft, b = towards the outside
  // (the back of the hand, the side the arm comes from); the trail hand has the outside on +n, the lead hand on -n.
  // Three fingers wrap round the grip side by side (a bump each in the outline, a line between them); the index finger
  // is the lowest. The outline starts under the wrist, runs over the knuckles, below the index finger and back up along
  // the fingertips to the top of the wrist, and is open where the forearm comes in. The thumb is a short stub on the
  // front of the grip, inside that outline: its inner edge carries on from the edge of the forearm, its outer edge
  // fades out into the back of the hand, so it grows out of the hand.
  const HAND = {
    outline: [[-3, 21], [-1.5, 25], [4, 26], [7, 21.5], [9, 24.5], [15, 22], [18, 14], [18, 5], [18.5, -5], [16, -14], [10, -16.5], [7.5, -12.5], [5, -17.5], [-1, -18], [-3.5, -13.5], [-6, -17], [-12, -15.5], [-16, -9], [-18, -2]],
    fill: [[-14, 18], [-20, 6]], // closes the block under the wrist
    fingers: [[[-3, 21], [-2.5, 14]], [[7, 21.5], [7, 14.5]], [[7.5, -12.5], [7.5, -8.5]], [[-3.5, -13.5], [-3.5, -8.5]]],
    thumb: [[-24, 11], [-18, 4.2], [-11, -2.5], [-3, -5.5], [5, -5.5], [10.5, -1.5], [10, 4.5], [4.5, 8], [-3, 8.5]],
  };
  const SC = 1.3;
  const hand = (which, a0) => {
    const m = which === 'trail' ? 1 : -1;
    const Q = ([a, b]) => R(on(a0 + a * SC, b * m * SC));
    const id = `${name}-hand-${side(which)}`;
    let g = kb.part(id, [...HAND.outline, ...HAND.fill].map(Q), coat.base, { off: 0, shade: coat.shade, depth: 4, line: false });
    // the forearm's shadow stops at the wrist: hand and forearm are one form
    let lines = kb.flat(blob(kb.rnd, -10, 11.5, 9.5, 9.5, { n: 8, noise: 0.02 }).map(Q), coat.base);
    for (const l of HAND.fingers) lines += kb.stroke(l.map(Q), { sw: 3.5, wob: 0.2 });
    lines += kb.stroke(HAND.outline.map(Q), { sw: 5, wob: 0.3 });
    lines += kb.flat([...HAND.thumb, [-10, 10]].map(Q), coat.base) + kb.stroke(HAND.thumb.map(Q), { sw: 4, wob: 0.2 });
    return g.replace(/<\/g>$/, `${lines}</g>`);
  };
  // arms: tubes with the line left open at the shoulder; they end inside the hand, at its wrist
  const AT = { lead: 27, trail: 77 }; // the hands' places on the grip
  const arm = (which) => {
    const m = which === 'trail' ? 1 : -1;
    const wrist = on(AT[which] - 13, 15 * m);
    const shoulder = [-50 * m, -240];
    const elbow = which === 'trail' ? [-70, -186] : [65, -224];
    checkGrip(`${name} ${which} hand`, side(which), G(elbow), G(wrist));
    // the elbow rounded: the upper arm and forearm meet in a short curve
    const mix = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
    const bend = [shoulder, mix(shoulder, elbow, 0.55), mix(mix(shoulder, elbow, 0.92), mix(elbow, wrist, 0.08), 0.5), mix(elbow, wrist, 0.3), mix(elbow, wrist, 0.65), wrist];
    const t = tube(Rp(bend), [40, 38, 36, 33, 30, 28]);
    const g = kb.part(`${name}-arm-${side(which)}`, t, coat.base, { off: 2, shade: coat.shade, depth: 6, line: false });
    // open at the shoulder, and a bit further on the inner side, where the arm lies on the chest
    const innerFirst = (which === 'lead') === f > 0;
    return g.replace(/<\/g>$/, `${kj.stroke(innerFirst ? t.slice(2, 13) : t.slice(0, 11), { sw: 6, wob: 0.9 })}</g>`);
  };
  p.swing = club + arm('lead') + arm('trail') + hand('lead', AT.lead) + hand('trail', AT.trail);

  // ---- head: ears, skull with ragged cheeks and a long snout in one outline, cream mask
  const H = ([x, y]) => G([x, y - HEAD_UP]);
  const Hp = (pts) => pts.map(H);
  const HB = (kk, cx, cy, rx, ry, opt) => Hp(blob(kk.rnd, cx, cy, rx, ry, opt));
  let h = '';
  h += part(kb, `${name}-ear-far`, Hp(furry([[20, -388], [32, -428], [54, -462, 1], [70, -424], [68, -372]])), coat.base, { sw: 6, off: 2, shade: coat.shade, depth: 6 });
  h += kb.flat(Hp(furry([[36, -396], [42, -424], [53, -444, 1], [60, -420], [58, -384]])), C.wolfEar);
  h += part(kb, `${name}-ear-near`, Hp(furry([[-84, -358], [-88, -412], [-76, -468, 1], [-42, -434], [-14, -390]])), coat.base, { sw: 6, off: 2, shade: coat.shade, depth: 7 });
  h += kb.flat(Hp(furry([[-72, -374], [-75, -412], [-70, -446, 1], [-48, -422], [-32, -392]])), C.wolfEar);
  const skull = part(kb, `${name}-head`, Hp(HEAD), coat.base, { sw: 7, off: 4, wob: 1.8, shade: coat.shade, depth: 9, light: f > 0 ? coat.light : undefined }); // mirrored, the flicks would cross the brows
  const mask = smooth(Hp([[-130, -310], [-92, -316], [-62, -306], [-40, -286], [-14, -300], [14, -308], [42, -304], [70, -314], [100, -312], [140, -316], [150, -230], [-120, -210]]));
  kb.defs.push(`<clipPath id="${name}-lit"><path d="${smooth(Hp(HEAD).map(([x, y]) => [x - 8, y - 9]))}"/></clipPath>`); // the lit part of the mask
  const peak = kb.flat(Hp(furry([[-50, -420], [58, -420], [54, -384], [44, -372], [40, -340, 1], [30, -366], [8, -378], [-18, -372], [-30, -378, 1], [-44, -384]])), coat.mark); // the darker forehead
  // fill of the hair between the ears, on register: the tufts are too small for a drifting colour block
  for (const tuft of [[[-10, -398], [-4, -416], [6, -400], [6, -394], [-10, -393]], [[4, -400], [16, -414], [20, -396], [20, -392], [4, -394]]]) h += `<path fill="${coat.base}" d="M${Hp(tuft).map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z"/>`;
  h += clipped(skull, `${peak}<path fill="${C.wolfMaskShade}" d="${mask}"/><g clip-path="url(#${name}-lit)"><path fill="${C.wolfMask}" d="${mask}"/></g>`);
  if (f < 0) h += kb.stroke(Hp([[46, -385], [30, -389]]), { sw: 5, col: coat.light, wob: 0.3 }) + kb.stroke(Hp([[20, -390], [14, -390]]), { sw: 5, col: coat.light, wob: 0.2 });
  // hair between the ears (its fill is drawn before the head, so the head line stays whole)
  h += kb.stroke(Hp([[-10, -398], [-4, -416], [6, -400]]), { sw: 4.5, wob: 0.4 }) + kb.stroke(Hp([[4, -400], [16, -414], [20, -396]]), { sw: 4.5, wob: 0.4 });

  // face, on register
  h += kf.flat(HB(kf, -26, -280, 15, 10, { n: 6, noise: 0.08 }), C.bearBCheek);
  const E1 = H([18, -340]);
  const E2 = H([58, -342]);
  const brow = (pts) => kf.stroke(Hp(pts), { sw: 5.5, wob: 0.3 });
  // a half-dropped lid that stays inside the eye (Scribble.eye's own lid is a block that would stick out of the narrow head)
  const lid = ([x, y], rx, ry) => {
    const arc = [214, 232, 252, 270, 288, 308, 326].map((a) => [x + Math.cos(deg(a)) * rx * 0.96, y + Math.sin(deg(a)) * ry * 0.96]);
    return kf.flat([...arc, [x, y - ry * 0.48]], coat.base) + kf.stroke([arc[0], [x, y - ry * 0.46], arc.at(-1)], { sw: 3.5, wob: 0.2 });
  };
  if (mood === 'concentrating') {
    h += kf.eye(`${name}-eye-near`, ...E1, { rx: 16, ry: 19, look: [0.6 * f, 0.75], pupil: 0.6 }) + lid(E1, 16, 19);
    h += kf.eye(`${name}-eye-far`, ...E2, { rx: 11.5, ry: 18, look: [0.6 * f, 0.75], pupil: 0.62 }) + lid(E2, 11.5, 18);
    h += brow([[-4, -368], [14, -373], [33, -367]]) + brow([[47, -367], [56, -372], [65, -369]]);
    h += kf.stroke(Hp([[122, -300], [104, -288], [82, -284], [60, -290], [50, -300]]), { sw: 4.5, wob: 0.2 });
    h += part(kf, `${name}-tongue`, Hp([[88, -286], [110, -291], [116, -276], [106, -264], [92, -269]]), C.tongue, { sw: 4, off: 0, wob: 0.2, gap: 'none' });
    h += kf.stroke(Hp([[101, -286], [103, -275]]), { sw: 2.6, col: C.mouth, wob: 0.2 });
  } else {
    h += kf.eye(`${name}-eye-near`, ...E1, { rx: 17, ry: 21, look: [0.75 * f, 0.7], pupil: 0.58 });
    h += kf.eye(`${name}-eye-far`, ...E2, { rx: 12, ry: 20, look: [0.75 * f, 0.7], pupil: 0.6 });
    h += brow([[-4, -370], [14, -381], [33, -374]]) + brow([[46, -372], [55, -377], [65, -370]]);
    h += part(kf, `${name}-mouth`, Hp([[122, -300], [100, -293], [72, -294], [48, -304], [52, -282], [66, -266], [86, -264], [106, -276]]), C.mouth, { sw: 4.5, off: 0, wob: 0.3, gap: 'none' });
    h += kf.flat(Hp([[62, -276], [78, -283], [94, -278], [92, -270], [80, -267], [68, -268]]), C.tongue);
    h += kf.flat(Hp(furry([[90, -293], [103, -292], [98, -281, 1]])), C.cream);
  }
  h += part(kf, `${name}-nose`, Hp([[108, -334], [124, -335], [136, -325], [134, -312], [122, -307], [111, -316]]), C.ink, { sw: 3, off: 0, wob: 0.3, gap: 'none' });
  h += kf.flat(blob(kf.rnd, ...H([118 + 2 * f - 2, -326]), 3.6, 2.6, { n: 6, noise: 0.05 }), C.cream);
  p.head = h;

  p.defs = () => [...kb.defs, ...kf.defs, ...kj.defs];
  p.pivot = G(PIVOT);
  p.tailRoot = G([-54, -130]);
  p.ball = { x: ballX, t0 };
  return p;
}

// ---------------------------------------------------------------- compose
// Rest frames (what a still shows): A at address, the putter against its ball; B just after impact, ball on its way.
const T0 = { a: 0, b: 0.575 };
const CLUB_X = 6;
const TEE = CLUB_X + 14 + BALL_R + 3; // the ball's place in wolf units: against the putter's face
const make = (name, bx, f, seed, coat, mood, t0) => wolf({ name, bx, by: GROUND, f, seed, coat, mood, t0, restSwing: swingAt(t0), clubX: CLUB_X, ballX: bx + f * TEE });
const A = make('wa', 128, 1, 701, { base: C.wolfA, shade: C.wolfAShade, light: C.wolfALight, mark: C.wolfAMark }, 'concentrating', T0.a);
const W = make('wb', 474, -1, 702, { base: C.wolfB, shade: C.wolfBShade, light: C.wolfBLight, mark: C.wolfBMark }, 'happy', T0.b);

const subj = [];
// hole, pole and flag: the pole stands in the hole; the flag flies above the wolves' ears
{
  let g = k.flat(blob(k.rnd, HOLE[0], HOLE[1], 30, 11, { n: 10, noise: 0.03 }), C.ink, 'hole');
  g += part(k, 'pole', rod([HOLE[0], 104], [HOLE[0], HOLE[1] - 3], 9), C.cream, { sw: 4.5, off: 0.8, wob: 0.8, shade: C.foamShade, depth: 3, shrink: 1 });
  g += part(k, 'pole-knob', blob(k.rnd, HOLE[0], 94, 10, 10, { n: 7, noise: 0.05 }), C.lemon, { sw: 4.5, off: 1, wob: 0.6, shade: C.lemonShade, depth: 3, shrink: 1 });
  subj.push(`<g id="hole-and-pole">${ink(g)}</g>`);
  const fl = furry([[HOLE[0] + 5, 110], [HOLE[0] + 40, 116], [HOLE[0] + 74, 132], [HOLE[0] + 112, 150, 1], [HOLE[0] + 70, 164], [HOLE[0] + 36, 184], [HOLE[0] + 5, 192]]);
  const f = part(k, 'flag', fl, C.jam, { sw: 6, off: 3, shade: C.jamShade, light: C.jamLight, depth: 9, shrink: 1 });
  subj.push(`<g id="flag-flying"><g class="flag">${ink(f)}</g></g>`);
}
const frame = process.env.PAGE5_T === undefined ? null : Number(process.env.PAGE5_T); // freeze a moment, to inspect it
const wolves = { a: { w: A, f: 1, bx: 128 }, b: { w: W, f: -1, bx: 474 } };
const keyframes = [];
for (const [key, { w, f }] of Object.entries(wolves)) {
  const rest = swingAt(T0[key]);
  const D = HOLE[0] - f * 13 - w.ball.x; // tee to hole
  const x0 = D * rollAt(T0[key]); // where the ball is in the rest frame
  const ballRest = [w.ball.x + x0, LINE_Y];
  const swingCss = SWING.map(([t, a, e = EASE]) => `      ${pct(t)} { transform: rotate(${r1(f * (a - rest))}deg); ${css(e)} }`).join('\n');
  keyframes.push(`    @keyframes putt-${key} {\n${swingCss}\n    }`);
  const move = (x, y, s) => `transform: translate(${r1(x - x0)}px, ${r1(y)}px) scale(${s});`;
  keyframes.push(`    @keyframes ball-${key} {
      0%, ${pct(IMPACT)} { ${move(0, 0, 1)} opacity: 1; ${css(ROLL)} }
      ${pct(IN_HOLE)} { ${move(D, 0, 1)} opacity: 1; animation-timing-function: ease-in; }
      78% { ${move(D + f * 6, 7, 0.6)} opacity: 1; }
      79% { ${move(D + f * 6, 8, 0.5)} opacity: 0; }
      80%, 88% { ${move(0, 0, 0.2)} opacity: 0; animation-timing-function: ease-out; }
      94% { ${move(0, 0, 1.15)} opacity: 1; }
      98%, 100% { ${move(0, 0, 1)} opacity: 1; }
    }`);
  const still = (inner, tr) => (frame === null ? inner : `<g transform="${tr}">${inner}</g>`);
  const swing = still(`<g class="putt putt-${key}">${ink(w.swing)}</g>`, `rotate(${f * (swingAt(frame ?? 0) - rest)} ${w.pivot.join(' ')})`);
  let b = k.contact(ballRest[0] + 2, ballRest[1] + BALL_R - 1, BALL_R + 1, 4, C.hedgeShade);
  b += part(k, `ball-${key}`, blob(k.rnd, ...ballRest, BALL_R, BALL_R, { n: 9, noise: 0.02 }), key === 'a' ? C.cream : C.lemon, { sw: 4.5, off: 0.6, wob: 0.5, shade: key === 'a' ? C.foamShade : C.lemonShade, depth: 5, shrink: 1 });
  w.ballSvg = `<g id="ball-${key}-rolling">${still(`<g class="ball ball-${key}">${ink(b)}</g>`, `translate(${D * rollAt(frame ?? 0) - x0} 0)`)}</g>`;
  const what = key === 'a' ? 'steel blue, right-handed, putts to page right' : 'silver, left-handed (the whole pose mirrored), putts to page left';
  subj.push(
    `<!-- wolf ${key.toUpperCase()}: front view, head three-quarter; ${what} -->`,
    `<g id="wolf-${key}">${ink(w.shadow)}<g class="tail tail-${key}">${ink(w.tail)}</g>${ink(w.legs + w.body)}<g id="wolf-${key}-putting">${swing}</g>${ink(w.head)}</g>`,
  );
}
subj.push(A.ballSvg, W.ballSvg);

// ---------------------------------------------------------------- animation
// view-box origins: the pivots are page points, exact whatever the box of the moving group is.
const at = ([x, y]) => `transform-origin: ${r1(x)}px ${r1(y)}px;`;
const ballAt = (key) => at([wolves[key].w.ball.x + (HOLE[0] - wolves[key].f * 13 - wolves[key].w.ball.x) * rollAt(T0[key]), LINE_Y]);
const style = `
    .putt, .ball, .tail, .flag { transform-box: view-box; }
    .putt, .ball { animation: ${LOOP}s linear infinite; }
    .putt-a { ${at(A.pivot)} animation-name: putt-a; } .putt-b { ${at(W.pivot)} animation-name: putt-b; animation-delay: ${-LOOP / 2}s; }
    .ball-a { ${ballAt('a')} animation-name: ball-a; } .ball-b { ${ballAt('b')} animation-name: ball-b; animation-delay: ${-LOOP / 2}s; }
    .tail { animation: 0.65s ease-in-out infinite alternate; }
    .tail-a { ${at(A.tailRoot)} animation-name: wag-a; } .tail-b { ${at(W.tailRoot)} animation-name: wag-b; animation-delay: -0.3s; }
    .flag { ${at([HOLE[0], 150])} animation: flutter 0.9s ease-in-out infinite alternate; }
${keyframes.join('\n')}
    @keyframes wag-a { from { transform: rotate(-4deg); } to { transform: rotate(7deg); } }
    @keyframes wag-b { from { transform: rotate(4deg); } to { transform: rotate(-7deg); } }
    @keyframes flutter { from { transform: scaleX(1) rotate(-2deg); } to { transform: scaleX(0.92) rotate(4deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;

const defs = [...k.defs, ...A.defs(), ...W.defs()].map(compact);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${defs.join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${mid.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
