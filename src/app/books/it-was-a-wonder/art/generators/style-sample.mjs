// Builds characters/style-sample.svg: page 1 ("Ik zag twee beren broodjes smeren"). The reader sits across a pink
// table from two bears of the same size, side by side on two stools, each spreading a slice of bread that lies
// flat on the table (brown bear: jam, honey bear: chocolate). Proves the Scribble style: candy blocks, flat cel
// shadows, marker highlights, the drifting ink line, the faces, and the back-and-forth spreading animation.
// Run: node src/app/books/it-was-a-wonder/art/generators/style-sample.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Scribble, blob, smooth, tube, roundedPoly } from './scribble.mjs';

const OUT = process.argv[2] ?? new URL('../characters/style-sample.svg', import.meta.url);
const k = new Scribble('ss', { seed: 11 });
const FLOOR_Y = 660;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p1}"/>`);
// big soft light shapes, cropped by the page edge (never a closed balloon in the middle of the wall)
bg.push(k.flat([[300, -30], [640, -30], [640, 250], [585, 236], [560, 180], [500, 168], [452, 120], [380, 112], [330, 70], [286, 30]], C.p1Light, 'bg-blob-1'));
bg.push(k.flat([[-30, 200], [40, 214], [92, 262], [84, 330], [118, 372], [70, 418], [-30, 410]], C.p1Light, 'bg-blob-2'));
// confetti: lumpy dots and short marker dashes, varied in size and angle
const confetti = [
  [110, 70, 13, C.p1Confetti], [250, 150, 9, C.lemon], [560, 330, 15, C.p1Confetti], [380, 250, 8, C.p1Confetti],
  [40, 120, 10, C.lemon], [300, 50, 7, C.p1Confetti], [520, 470, 9, C.lemon], [190, 260, 7, C.p1Light],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[60, 160, -0.5, 26], [420, 60, 0.6, 22], [330, 360, -0.3, 18], [570, 210, 1.1, 20]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p1Light }));
}
// floor
const floorPts = [[-30, FLOOR_Y + 6], [150, FLOOR_Y - 4], [330, FLOOR_Y + 4], [480, FLOOR_Y - 3], [640, FLOOR_Y + 5], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p1Floor}" d="${smooth(floorPts, true)}"/>`);
bg.push(k.stroke([[-20, FLOOR_Y + 2], [140, FLOOR_Y - 6], [300, FLOOR_Y + 1]], { sw: 6 }));
bg.push(k.stroke([[360, FLOOR_Y + 1], [500, FLOOR_Y - 6], [620, FLOOR_Y + 2]], { sw: 6 }));
for (const [x, y, l] of [[40, 720, 40], [520, 745, 36], [290, 785, 44]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p1Contact, wob: 1 }));

// ---------------------------------------------------------------- furniture
const mid = []; // furniture
const subj = []; // bears, bread, knives, jars

// the table: seen from the reader's side, slightly from above: a wide top, a front apron, four legs.
// The bears sit behind it; under the table top you see their dangling legs and the stools.
const T = { bl: [52, 494], br: [548, 494], fr: [588, 614], fl: [12, 614], apron: 28 };
function table() {
  let g = '';
  const fy = T.fl[1] + T.apron - 6;
  const legs = [[T.bl[0] + 20, 706, 20], [T.br[0] - 20, 706, 20], [T.fl[0] + 32, 786, 26], [T.fr[0] - 32, 786, 26]];
  // contact shadows of the legs, then back legs (mostly hidden), then front legs
  for (const [x, y1, w] of legs) g += k.contact(x + 6, y1 + 2, w, w * 0.3, C.p1Contact);
  for (const [x, y1, w] of legs) {
    g += k.part(`table-leg-${x}`, tube([[x, fy], [x + 1, (fy + y1) / 2], [x - 1, y1]], [w, w * 0.92, w * 0.78]), C.pink, { sw: 6, off: 3, shade: C.pinkShade, depth: 7 });
  }
  // apron (front face)
  const ap = roundedPoly([[T.fl[0] - 2, T.fl[1]], [T.fr[0] + 2, T.fr[1]], [T.fr[0] - 4, T.fr[1] + T.apron], [T.fl[0] + 4, T.fl[1] + T.apron]], 6);
  g += k.part('table-apron', ap, C.pinkShade, { sw: 7, off: 4, gap: 'over', shrink: 1 });
  // top
  const top = roundedPoly([T.bl, T.br, T.fr, T.fl], 16);
  g += k.part('table-top', top, C.pink, { sw: 7, off: 6, gap: 'over', shade: C.pinkShade, depth: 6, shrink: 0.98 });
  // polka dots on the top, foreshortened
  for (const [x, y, r] of [[84, 512, 6], [150, 506, 5], [300, 510, 6], [446, 506, 5], [520, 516, 6], [62, 584, 8], [292, 596, 8], [536, 590, 8], [258, 560, 6], [350, 572, 7], [96, 548, 6], [506, 552, 7], [400, 512, 5], [196, 512, 5]]) {
    g += k.flat(blob(k.rnd, x, y, r, r * 0.5, { n: 6, noise: 0.08 }), C.pinkLight);
  }
  // a jam drip running over the front edge
  g += k.part('jam-drip', [[150, 610], [178, 608], [176, 624], [173, 650], [166, 656], [161, 648], [160, 626]], C.jam, { sw: 4, off: 2, gap: 'over', shrink: 1, shade: C.jamShade, depth: 3 });
  return `<g id="table">${g}</g>`;
}

// the same stool for both bears; only the legs show, under the table
function stool(id, x, seatY) {
  let g = k.contact(x + 10, 788, 66, 9, C.p1Contact);
  for (const [lx, w] of [[x - 50, 18], [x + 48, 18]]) {
    g += k.part(`${id}-leg-${lx}`, tube([[lx, seatY + 10], [lx + (lx < x ? -8 : 8), 786]], [w, w * 0.85]), C.lilac, { sw: 6, off: 3, shade: C.lilacShade, depth: 6 });
  }
  g += k.part(`${id}-rung`, tube([[x - 56, 742], [x + 56, 742]], [12, 12]), C.lilacShade, { sw: 5, off: 2 });
  g += k.part(`${id}-seat`, roundedPoly([[x - 72, seatY], [x + 72, seatY], [x + 72, seatY + 20], [x - 72, seatY + 20]], 9), C.lilac, { sw: 7, off: 4, gap: 'over', shade: C.lilacShade, depth: 6, shrink: 1 });
  return `<g id="${id}">${g}</g>`;
}

// ---------------------------------------------------------------- sandwiches and jars
// a slice of bread lying flat: plan shape (u across, v from the back -1 to the front +1), foreshortened
const SLICE = [[-0.95, 0.05], [-1.05, -0.55], [-0.6, -1.05], [0, -0.78], [0.6, -1.05], [1.05, -0.55], [0.95, 0.05], [0.9, 0.95], [0, 1.02], [-0.9, 0.95]];
function slice(name, cx, cy, w, spread, spreadLight, smearDir) {
  const sq = 0.45;
  const P = (u, v) => [cx + u * w, cy + v * w * sq];
  const top = SLICE.map(([u, v]) => P(u, v));
  let g = '';
  g += k.contact(cx + 12, cy + w * sq + 10, w * 1.05, 10, C.pinkShade);
  // thickness: the slice shifted down, in the crust shade
  g += k.flat(top.map(([x, y]) => [x, y + 11]), C.crustShade);
  g += k.part(`${name}-crust`, top, C.crust, { sw: 6, off: 4, gap: 'over', shrink: 1 });
  const crumb = SLICE.map(([u, v]) => P(u * 0.8, v * 0.78 - 0.04));
  g += k.part(`${name}-crumb`, crumb, C.bread, { line: false, shade: C.breadShade, depth: 5, off: 0 });
  // pores in the crumb
  for (const [u, v] of [[-0.55, -0.4], [0.5, 0.45], [-0.35, 0.55], [0.62, -0.45]]) g += k.dot(...P(u, v), 2.6, C.breadShade);
  // the spread: a lumpy patch with smear lines that follow the knife
  const sp = blob(k.rnd, ...P(-0.08 * smearDir, -0.05), w * 0.55, w * sq * 0.58, { n: 10, noise: 0.16 });
  g += k.part(`${name}-spread`, sp, spread, { sw: 3.5, off: 2, gap: 'open', shrink: 1 });
  g += k.stroke([P(-0.45 * smearDir, -0.15), P(-0.1 * smearDir, -0.28), P(0.25 * smearDir, -0.2)], { sw: 4, col: spreadLight, wob: 0.8 });
  g += k.stroke([P(-0.35 * smearDir, 0.22), P(0.05 * smearDir, 0.12)], { sw: 3.5, col: spreadLight, wob: 0.8 });
  return `<g id="${name}">${g}</g>`;
}

function jar(name, cx, by, sc, fill, fillLight, lid, lidShade, mark) {
  const J = (pts) => pts.map(([x, y]) => [cx + x * sc, by + y * sc]);
  let g = k.contact(cx + 8 * sc, by + 3, 40 * sc, 6, C.pinkShade);
  const body = J([[-30, -70], [30, -70], [37, -40], [34, -6], [26, 2], [-26, 2], [-34, -6], [-37, -40]]);
  g += k.part(`${name}-jar`, body, fill, { sw: 5, off: 3, gap: 'over', shade: C.chocShade, depth: 6, light: fillLight });
  g += k.part(`${name}-lid`, J([[-30, -92], [30, -92], [34, -71], [-34, -71]]), lid, { sw: 5, off: 2, shade: lidShade, depth: 4 });
  g += k.flat(blob(k.rnd, cx + 2 * sc, by - 34 * sc, 19 * sc, 16 * sc, { n: 7, noise: 0.06 }), C.cream, `${name}-label`);
  g += mark(cx + 2 * sc, by - 34 * sc);
  return `<g id="${name}">${g}</g>`;
}
const strawberry = (x, y) =>
  k.flat([[x - 8, y - 5], [x, y - 7], [x + 8, y - 5], [x + 5, y + 4], [x, y + 9], [x - 5, y + 4]], C.jam) +
  k.flat([[x - 6, y - 7], [x, y - 11], [x + 6, y - 7], [x, y - 5]], C.p6Floor);
const hazelnut = (x, y) =>
  k.flat([[x - 8, y + 2], [x - 5, y - 6], [x, y - 9], [x + 5, y - 6], [x + 8, y + 2], [x, y + 8]], C.choc) +
  k.flat([[x - 7, y - 4], [x, y - 8], [x + 7, y - 4], [x, y - 2]], C.chocLight);

// ---------------------------------------------------------------- bears
// Both bears are built the same way and at the same size: front-on, sitting on a stool behind the table, the
// lower legs dangling under the table top. turn (-1..1) shifts the face a little towards the action.
// Local units around the seat (bottom of the body); s scales the shapes but not the line width.
// Returns the parts separately, so the table can sit between the body and the arms.
function bear(o) {
  const { name, x, y, s, fur, shade, light, ear, turn } = o;
  const G = (lx, ly) => [x + lx * s, y + ly * s];
  const Gp = (pts) => pts.map(([a, b]) => G(a, b));
  const B = (cx, cy, rx, ry, opt) => Gp(blob(k.rnd, cx, cy, rx, ry, opt));
  const sw = 7;

  // dangling lower legs with the soles towards us (seen under the table)
  const legs = [];
  for (const side of [-1, 1]) {
    const lean = side * (o.kickSide === side ? 4 : 0);
    let leg = k.part(`${name}-shin-${side}`, Gp(tube([[side * 50, -10], [side * 54 + lean, 50], [side * 58 + lean * 2, 104]], [56, 50, 46])), fur, { sw, off: 4, shade, depth: 8 * s });
    leg += sole(`${name}-foot-${side}`, G(side * 60 + lean * 2, 122), side);
    legs.push(o.kickSide === side ? `<g class="kick">${leg}</g>` : leg);
  }

  // body (only the chest shows above the table) + belly
  const body = [[-55, -235], [0, -246], [55, -235], [84, -178], [104, -95], [99, -36], [62, 0], [0, 7], [-62, 0], [-99, -36], [-104, -95], [-84, -178]];
  const upper = [];
  upper.push(k.part(`${name}-body`, Gp(body), fur, { sw, off: 7, gap: 'over', shade, light }));
  upper.push(k.part(`${name}-belly`, B(turn * 10, -118, 60, 72, { n: 9, noise: 0.06 }), C.muzzle, { sw: 4, off: 3, shade: C.muzzleShade, depth: 9 * s }));
  upper.push(k.stroke(Gp([[-92, -150], [-102, -142], [-96, -132]]), { sw: 4, wob: 0.6 }) + k.stroke(Gp([[94, -168], [103, -160], [97, -150]]), { sw: 4, wob: 0.6 }));

  // head
  const hx = turn * 6;
  const headPts = [[0, -386], [48, -380], [84, -352], [98, -306], [95, -276], [106, -262], [90, -254], [98, -238], [70, -220], [30, -210], [-30, -210], [-70, -220], [-98, -238], [-90, -254], [-106, -262], [-95, -276], [-98, -306], [-84, -352], [-48, -380]].map(([a, b]) => [a + hx, b]);
  for (const side of [-1, 1]) {
    upper.push(k.part(`${name}-ear-${side}`, B(hx + side * 70, -372, 32, 30, { n: 7, noise: 0.06 }), fur, { sw, off: 5, gap: side < 0 ? 'over' : 'open', shade, depth: 7 * s }));
    upper.push(k.flat(B(hx + side * 68 + turn * 2, -368, 15, 14, { n: 6, noise: 0.08 }), ear));
  }
  upper.push(k.part(`${name}-head`, Gp(headPts), fur, { sw, off: 6, shade, light, depth: 16 * s }));
  upper.push(k.stroke(Gp([[hx - 12, -380], [hx - 6, -398], [hx + 2, -384]]), { sw: 4.5, wob: 0.5 }));
  upper.push(k.stroke(Gp([[hx + 4, -383], [hx + 14, -396], [hx + 16, -380]]), { sw: 4.5, wob: 0.5 }));
  upper.push(face(o, G, Gp, B));

  // arms reach forward and down onto the table: shoulder, elbow (local), paw (global)
  const arm = (id, pts) => k.part(id, tube(pts, [54 * s, 48 * s, 42 * s]), fur, { sw, off: 4, gap: 'over', shade, depth: 7 * s });
  const ks = o.knifeSide; // -1: the knife is in the paw on the viewer's left
  // the other paw lies flat on the crust and holds the slice still
  const hold = arm(`${name}-arm-hold`, [G(-ks * 70, -196), G(-ks * 112, -118), o.holdPaw]) + flatPaw(`${name}-paw-hold`, o.holdPaw, fur, shade);
  // the knife paw is the same paw as the holding paw, lying on the knife: the handle runs under the fingers,
  // the end of the handle sticks out on the outside and the blade reaches forward onto the bread
  const a = (o.knifeAngle * Math.PI) / 180;
  const grip = [o.knifeTip[0] + Math.cos(a) * 94, o.knifeTip[1] + Math.sin(a) * 94];
  const knifeArm =
    arm(`${name}-arm-knife`, [G(ks * 70, -196), G(ks * 110, -122), grip]) +
    knife(`${name}-knife`, o.knifeTip, grip, o.spread) +
    flatPaw(`${name}-paw-knife`, grip, fur, shade);

  return {
    legs: `<g id="${name}-legs">${legs.join('')}</g>`,
    body: `<g id="${name}">${upper.join('')}</g>`,
    hold: `<g id="${name}-holding">${hold}</g>`,
    // the knife arm is its own group so it can move back and forth
    knifeArm: `<g id="${name}-spreading"><g class="${o.spreadClass}">${knifeArm}</g></g>`,
  };

  function sole(id, [fx, fy], side) {
    let g = k.part(id, blob(k.rnd, fx, fy, 34 * s, 31 * s, { n: 8, noise: 0.05 }), fur, { sw, off: 4, gap: 'over', shade, depth: 7 * s });
    g += k.part(`${id}-pad`, blob(k.rnd, fx + side * s, fy + 7 * s, 17 * s, 13 * s, { n: 7, noise: 0.06 }), C.muzzle, { sw: 3.5, off: 0 });
    for (const t of [-1, 0, 1]) g += k.flat(blob(k.rnd, fx + t * 13 * s, fy - 15 * s + Math.abs(t) * 3 * s, 6 * s, 5.5 * s, { n: 6, noise: 0.06 }), C.muzzle);
    return g;
  }
}

// a paw lying flat on the table, fingers forward
function flatPaw(id, [px, py], fur, shade) {
  let g = k.part(`${id}-shape`, [[px - 24, py - 10], [px - 8, py - 18], [px + 10, py - 18], [px + 26, py - 8], [px + 26, py + 8], [px + 12, py + 14], [px - 12, py + 14], [px - 26, py + 6]], fur, { sw: 6, off: 3, gap: 'over', shade, depth: 5 });
  for (const t of [-1, 0, 1]) g += k.stroke([[px + t * 11, py + 3], [px + t * 12, py + 13]], { sw: 3.5, wob: 0.3 });
  return `<g id="${id}">${g}</g>`;
}

function knife(id, tip, grip, spread) {
  const dx = grip[0] - tip[0];
  const dy = grip[1] - tip[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const nx = -uy;
  const ny = ux;
  const P = (t, w) => [tip[0] + ux * t + nx * w, tip[1] + uy * t + ny * w];
  const bladeL = 62;
  let g = '';
  const blade = [P(-4, 0), P(4, -11), P(bladeL, -9), P(bladeL + 4, 0), P(bladeL, 8), P(6, 11)];
  g += k.part(`${id}-blade`, blade, C.steel, { sw: 5, off: 2, gap: 'over', shade: C.steelShade, depth: 4, shrink: 1 });
  g += k.stroke([P(10, -4), P(bladeL - 8, -4)], { sw: 3, col: C.steelLight, wob: 0.3 });
  // spread on the blade tip
  g += k.flat(blob(k.rnd, ...P(10, 3), 12, 8, { n: 7, noise: 0.12, rot: Math.atan2(uy, ux) }), spread);
  const handle = [P(bladeL + 2, -7), P(l + 30, -9), P(l + 37, 0), P(l + 30, 9), P(bladeL + 2, 7)];
  g += k.part(`${id}-handle`, handle, C.handle, { sw: 5, off: 2, gap: 'over', shade: C.handleShade, depth: 4, shrink: 1 });
  return `<g id="${id}">${g}</g>`;
}

function face(o, G, Gp, B) {
  const { name, turn, expression, cheek, fur } = o;
  const s = o.s;
  const hx = turn * 10;
  let g = '';
  // muzzle
  g += k.part(`${name}-muzzle`, B(hx, -262, 50, 37, { n: 9, noise: 0.05 }), C.muzzle, { sw: 4.5, off: 3, gap: 'over', shade: C.muzzleShade, depth: 7 * s });
  // cheeks
  for (const side of [-1, 1]) g += k.flat(B(hx + side * 66, -266, 14, 9, { n: 6, noise: 0.08 }), cheek);
  // eyes and brows
  const look = expression === 'concentrate' ? [0.75 * turn, 0.75] : [-0.35 * turn, 0.1];
  for (const side of [-1, 1]) {
    const [ex, ey] = G(hx * 0.8 + side * 35, -318);
    g += k.eye(`${name}-eye-${side}`, ex, ey, { rx: 15 * s, ry: 19 * s, look, pupil: expression === 'concentrate' ? 0.58 : 0.64, rim: 3.5, lid: expression === 'concentrate' ? 0.3 : 0, lidFill: fur });
  }
  if (expression === 'concentrate') {
    // brows pulled down towards the middle, the far one a bit higher
    g += k.stroke(Gp([[hx - 52, -344], [hx - 36, -347], [hx - 20, -342]]), { sw: 5, wob: 0.4 });
    g += k.stroke(Gp([[hx + 20, -346], [hx + 36, -358], [hx + 52, -356]]), { sw: 5, wob: 0.4 });
  } else {
    // high, round brows: delight
    g += k.stroke(Gp([[hx - 50, -350], [hx - 35, -363], [hx - 19, -360]]), { sw: 5, wob: 0.4 });
    g += k.stroke(Gp([[hx + 19, -360], [hx + 35, -363], [hx + 50, -350]]), { sw: 5, wob: 0.4 });
  }
  // nose: rounded triangle with a glint
  const nx = hx + turn * 4;
  g += k.flat(Gp([[nx - 18, -286], [nx, -290], [nx + 18, -286], [nx + 13, -276], [nx, -268], [nx - 13, -276]]), C.ink, `${name}-nose`);
  g += k.flat(Gp([[nx - 9, -285], [nx - 2, -286], [nx - 5, -281]]), C.cream);
  g += k.stroke(Gp([[nx, -268], [nx, -258]]), { sw: 3.5, wob: 0.3 });
  if (expression === 'concentrate') {
    // a lopsided closed mouth, tongue poking out of the corner towards the knife
    const tside = Math.sign(turn) || 1;
    g += k.stroke(Gp([[nx - 26, -252], [nx - 12, -248], [nx, -257], [nx + 12, -249], [nx + 24, -253]]), { sw: 4, wob: 0.3 });
    const t = [[nx + tside * 16, -251], [nx + tside * 30, -252], [nx + tside * 36, -240], [nx + tside * 28, -230], [nx + tside * 17, -238]];
    g += k.part(`${name}-tongue`, Gp(t), C.tongue, { sw: 3.5, off: 0, gap: 'none' });
    g += k.stroke(Gp([[nx + tside * 25, -248], [nx + tside * 27, -238]]), { sw: 2.5, col: C.mouth, wob: 0.2 });
  } else {
    // big open grin with a tongue
    const m = [[nx - 30, -258], [nx - 14, -254], [nx, -258], [nx + 14, -254], [nx + 30, -258], [nx + 24, -236], [nx, -222], [nx - 24, -236]];
    g += k.part(`${name}-mouth`, Gp(m), C.mouth, { sw: 4, off: 0, gap: 'none' });
    g += k.flat(Gp([[nx - 16, -232], [nx, -242], [nx + 16, -232], [nx + 6, -224], [nx - 6, -224]]), C.tongue);
  }
  return `<g id="${name}-face">${g}</g>`;
}

// ---------------------------------------------------------------- compose
// The reader sits across the table: the two bears side by side behind it, the same size, each with a slice
// lying flat on the table in front of it. Both hold the knife in the paw on the viewer's left.
const sliceA = { cx: 172, cy: 566, w: 66 };
const sliceB = { cx: 428, cy: 568, w: 66 };
const KNIFE = -168;

const bearA = bear({
  name: 'bear-a', x: 172, y: 592, s: 1, fur: C.bearA, shade: C.bearAShade, light: C.bearALight, ear: C.bearAEar, cheek: C.bearACheek,
  turn: 0.35, expression: 'concentrate', knifeSide: -1, spread: C.jam, spreadClass: 'spread', kickSide: 1,
  knifeTip: [206, 566], knifeAngle: KNIFE, holdPaw: [240, 578],
});
const bearB = bear({
  name: 'bear-b', x: 428, y: 592, s: 1, fur: C.bearB, shade: C.bearBShade, light: C.bearBLight, ear: C.bearBEar, cheek: C.bearBCheek,
  turn: -0.35, expression: 'grin', knifeSide: -1, spread: C.choc, spreadClass: 'spread late',
  knifeTip: [462, 568], knifeAngle: KNIFE, holdPaw: [496, 580],
});

mid.push(stool('stool-a', 172, 596), stool('stool-b', 428, 596));
subj.push(bearA.body, bearB.body, bearA.legs, bearB.legs);
subj.push(table());
subj.push(slice('slice-a', sliceA.cx, sliceA.cy, sliceA.w, C.jam, C.jamLight, 1));
subj.push(slice('slice-b', sliceB.cx, sliceB.cy, sliceB.w, C.choc, C.chocLight, 1));
// crumbs on the table
for (const [x, y, r, c] of [[292, 600, 4, C.crust], [302, 606, 3, C.crust], [318, 560, 3.5, C.crust], [372, 600, 4, C.choc], [520, 604, 3, C.crust], [344, 590, 3, C.crust]]) subj.push(k.dot(x, y, r, c));
subj.push(bearA.hold, bearB.hold, bearA.knifeArm, bearB.knifeArm);
// the jars stand at the front corners, beside each bear's slice
subj.push(jar('jam-jar', 44, 606, 0.72, C.jam, C.jamLight, C.lemon, C.lemonShade, strawberry));
subj.push(jar('choc-jar', 544, 606, 0.72, C.choc, C.chocLight, C.p1Confetti, C.pinkShade, hazelnut));

const style = `
    .spread { transform-box: fill-box; transform-origin: 40% 0%; animation: spread 0.9s ease-in-out infinite alternate; }
    .late { animation-delay: -0.45s; }
    .kick { transform-box: fill-box; transform-origin: 50% 0%; animation: kick 1.3s ease-in-out infinite alternate; }
    @keyframes spread { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
    @keyframes kick { from { transform: rotate(-8deg); } to { transform: rotate(10deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${k.defs.join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${mid.join('')}</g>
  <g id="subject">${subj.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
