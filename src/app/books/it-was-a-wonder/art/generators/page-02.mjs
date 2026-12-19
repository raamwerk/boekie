// Builds page-02.svg: "Ik zag twee koeien heggen snoeien". Two cows, the same size and built the same way, stand in
// profile on the lawn and face each other, each snipping a hedge with garden shears: the left hedge is cut neat
// and square, the right one is still shaggy, and clippings fly. The cows are one-page characters, drawn here.
// Run: node src/app/books/it-was-a-wonder/art/generators/page-02.mjs [out.svg]
import { writeFileSync } from 'node:fs';
import { C } from './palette.mjs';
import { Krabbel, blob, smooth, tube, roundedPoly, LINE, compact } from './krabbel.mjs';

const OUT = process.argv[2] ?? new URL('../page-02.svg', import.meta.url);
const k = new Krabbel('p2', { seed: 23 });
const FLOOR_Y = 662;
const deg = (a) => (a * Math.PI) / 180;
const r1 = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- background
const bg = [];
bg.push(`<rect width="600" height="800" fill="${C.p2}"/>`);
for (const [x, y, r] of [[30, 20, 84], [130, 44, 70], [215, 14, 82], [296, -14, 64], [90, -20, 70]]) bg.push(k.flat(blob(k.rnd, x, y, r, r * 0.82, { n: 9, noise: 0.05 }), C.p2Light));
for (const [x, y, r] of [[470, 6, 62], [540, 40, 66], [610, 8, 78], [420, -20, 60]]) bg.push(k.flat(blob(k.rnd, x, y, r, r * 0.8, { n: 9, noise: 0.05 }), C.p2Light));
const confetti = [
  [70, 190, 11, C.p2Confetti], [520, 200, 9, C.p2Confetti2], [250, 40, 8, C.p2Confetti2], [400, 120, 12, C.p2Confetti],
  [150, 90, 7, C.p2Confetti], [560, 70, 8, C.p2Confetti2],
];
confetti.forEach(([x, y, r, c], i) => bg.push(k.dot(x, y, r, c, `confetti-${i}`)));
for (const [x, y, a, l] of [[30, 120, -0.5, 24], [330, 150, 0.6, 22], [470, 170, -0.3, 20]]) {
  bg.push(k.stroke([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 4], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { sw: 6, col: C.p2Light }));
}

// the lawn
const floorPts = [[-30, FLOOR_Y + 4], [150, FLOOR_Y - 4], [330, FLOOR_Y + 3], [480, FLOOR_Y - 3], [640, FLOOR_Y + 4], [640, 830], [-30, 830]];
bg.push(`<path id="floor" fill="${C.p2Floor}" d="${smooth(floorPts, true)}"/>`);
for (const [x, y, l] of [[30, 760, 40], [270, 782, 46], [520, 750, 36], [380, 735, 30]]) bg.push(k.stroke([[x, y], [x + l, y - 2]], { sw: 5, col: C.p2Contact, wob: 1 }));

// ---------------------------------------------------------------- the hedges
// Two hedges stand side by side along the back, both ending on the lawn: on the left the neat one (square, flat top,
// clean horizontal cuts), on the right the shaggy one (lumpy top, sprigs sticking out) that is still being cut.
const mid = [];
const SEAM = 190;
const NEAT_TOP = 196;
function leaf(cx, cy, len, ang, w = 0.26) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const P = (u, v) => [cx + (u * ca - v * sa) * len, cy + (u * sa + v * ca) * len];
  return [P(0.5, 0), P(0.16, -w), P(-0.36, -w * 0.5), P(-0.5, 0), P(-0.36, w * 0.5), P(0.16, w)];
}

function neatHedge() {
  const top = roundedPoly([[-30, NEAT_TOP], [SEAM + 12, NEAT_TOP], [SEAM + 12, FLOOR_Y + 4], [-30, FLOOR_Y + 4]], 22);
  let g = k.part('hedge-neat-block', top, C.hedge, { sw: 7, off: 5, gap: 'over', shade: C.hedgeShade, depth: 14, shrink: 1 });
  // the flat top, seen from a little above: a lighter band with a rounded front edge
  const topFace = roundedPoly([[-26, NEAT_TOP + 6], [SEAM + 6, NEAT_TOP + 6], [SEAM + 6, NEAT_TOP + 40], [-26, NEAT_TOP + 40]], 14);
  g += k.flat(topFace, C.hedgeTop, 'hedge-neat-top');
  g += k.stroke([[-20, NEAT_TOP + 44], [90, NEAT_TOP + 46], [200, NEAT_TOP + 43], [SEAM, NEAT_TOP + 46]], { sw: 5, col: C.hedgeDeep, wob: 1 });
  // clean horizontal cuts on the face
  for (const [y, a, b] of [[318, -10, 210], [392, 70, SEAM - 14], [470, -10, 160], [548, 110, SEAM - 14], [620, -10, 230]]) {
    g += k.stroke([[a, y], [(a + b) / 2, y + 2], [b, y - 1]], { sw: 6, col: C.hedgeLight, wob: 0.6 });
  }
  for (const [x, y] of [[60, 350], [150, 352], [250, 430], [40, 430], [180, 512], [270, 590], [80, 590], [140, 650]]) g += k.dot(x, y, 4.5, C.hedgeShade);
  return `<g id="hedge-neat">${g}</g>`;
}

function shaggyHedge() {
  const x0 = SEAM - 22;
  const base = 176;
  const pts = [[x0 + 8, FLOOR_Y + 4], [x0 - 2, 560], [x0 + 6, 470], [x0 - 4, 380], [x0 + 4, 300], [x0 + 6, 220]];
  // the lumpy top: round bumps of different widths and heights, dips between them
  const crowns = [];
  let bx = x0 + 6;
  while (bx < 640) {
    const w = 26 + k.rnd() * 44;
    const peak = base + (k.rnd() - 0.5) * 46;
    pts.push([bx + w * 0.22, peak + 14 + k.rnd() * 10], [bx + w * 0.55, peak], [bx + w, base + 10 + k.rnd() * 30]);
    crowns.push([bx + w * 0.55, peak]);
    bx += w;
  }
  pts.push([660, 300], [660, FLOOR_Y + 4]);
  let g = k.part('hedge-shaggy-block', pts, C.hedge, { sw: 7, off: 5, gap: 'over', shade: C.hedgeShade, depth: 16, light: C.hedgeLight, shrink: 1 });
  // leaves all over the face: dark ones, light ones
  const rnd = k.rnd;
  for (let i = 0; i < 40; i++) {
    const x = x0 + 14 + rnd() * 340;
    const y = 220 + rnd() * 430;
    g += k.flat(leaf(x, y, 24 + rnd() * 14, -0.9 + rnd() * 1.8 + (i % 2) * Math.PI * 0.5), i % 4 ? C.hedgeShade : C.hedgeTop);
  }
  // sprigs sticking out of the top and the left edge
  // leaves poking out of the top in all directions
  [[1, -2.3, 54], [2, -1.5, 46], [4, -1.0, 58], [5, -1.9, 48], [7, -1.3, 52], [8, -0.7, 44], [9, -2.0, 50]].forEach(([i, a, len]) => {
    const [x, y] = crowns[Math.min(i, crowns.length - 1)];
    g += k.part(`sprig-${i}`, leaf(x + Math.cos(a) * len * 0.3, y + Math.sin(a) * len * 0.3 + 6, len, a, 0.3), C.hedge, { sw: 5, off: 2, gap: 'over', shade: C.hedgeShade, depth: 4, shrink: 1 });
  });
  return `<g id="hedge-shaggy">${g}</g>`;
}
mid.push(shaggyHedge(), neatHedge());
// the hedge feet: a contact line on the lawn
mid.push(k.stroke([[-20, FLOOR_Y + 12], [160, FLOOR_Y + 8], [320, FLOOR_Y + 13], [480, FLOOR_Y + 8], [620, FLOOR_Y + 12]], { sw: 8, col: C.p2Contact, wob: 1.5 }));

// ---------------------------------------------------------------- the cows
const BODY = [[-30, -372], [20, -378], [62, -356], [86, -292], [92, -226], [76, -172], [34, -148], [-22, -146], [-64, -168], [-82, -226], [-76, -296], [-58, -352]];
const HEAD = [[16, -490], [62, -482], [98, -454], [116, -424], [120, -386], [108, -352], [78, -336], [36, -330], [-6, -338], [-40, -366], [-54, -418], [-40, -462], [-10, -486]];

/**
 * One cow in profile, facing right (f = 1) or left (f = -1, mirrored before shading), standing upright like the bears
 * with arms and hands holding a pair of garden shears. The lower body, the arms and the shears are all in the same
 * profile as the head: the legs stand one behind the other, the near arm lies in front of the body, the far arm comes
 * out from behind it. Local units: origin on the ground between the feet, y up is negative; s scales the shapes
 * (never the line).
 */
function cow(o) {
  const { name, x0, y0, s, f, coat, expression, late } = o;
  const kb = new Krabbel(name, { seed: o.seed });
  const kf = new Krabbel(`${name}f`, { seed: o.seed + 500 });
  const kj = new Krabbel(`${name}j`, { seed: o.seed + 900 });
  const G = (lx, ly) => [x0 + f * lx * s, y0 + ly * s];
  const Gp = (pts) => pts.map(([a, b]) => G(a, b));
  const B = (kk, cx, cy, rx, ry, opt) => Gp(blob(kk.rnd, cx, cy, rx, ry, opt));
  // the head is drawn a little bigger than the body's scale suggests (big heads read better); same anchor, no line change
  const HS = 1.28;
  const hm = (lx, ly) => G(30 + (lx - 30) * HS, -340 + (ly + 340) * HS);
  const Hp = (pts) => pts.map(([a, b]) => hm(a, b));
  const HB = (kk, cx, cy, rx, ry, opt) => Hp(blob(kk.rnd, cx, cy, rx, ry, opt));
  const defs = () => [...kb.defs, ...kf.defs, ...kj.defs];

  // lumpy patches of the coat, clipped to the form they sit on (the clip is the form's own colour block)
  const patched = (kk, svg, patches, Bf = B) => {
    const id = `${kk.prefix}-s${kk.n}`;
    const shapes = patches
      .map(([cx, cy, rx, ry]) => {
        const d = smooth(Bf(kk, cx, cy, rx, ry, { n: 8, noise: 0.13 }), true);
        return `<path fill="${coat.patchShade}" d="${d}"/><path fill="${coat.patch}" transform="translate(-6 -5)" d="${d}"/>`;
      })
      .join('');
    return svg.replace('</g>', `</g><g clip-path="url(#${id}-c)">${shapes}</g>`);
  };
  // a form whose ink line is left open on one stretch (where it grows out of another form)
  const openLine = (pts, from, to, kk = kj, sw = 7, wob = 2.5) => {
    const n = pts.length;
    const run = [];
    const cnt = ((to - from + n) % n) + 1;
    for (let j = 0; j < cnt; j++) run.push(pts[(from + j) % n]);
    return kk.stroke(run.map(([x, y]) => [x + 1.5, y + 1.5]), { sw, wob });
  };

  const parts = {};

  // ---- shadows and legs (profile: the legs stand one behind the other, the far one just peeks out ahead)
  const leg = (id, lx) => kb.part(id, tube(Gp([[lx, -186], [lx - 3, -114], [lx - 2, -48]]), [66 * s, 58 * s, 50 * s]), coat.base, { sw: 7, off: 4, shade: coat.shade, depth: 8 * s });
  const foot = (id, lx) => {
    const sole = [[-30, -44], [0, -50], [34, -42], [64, -28], [74, -10], [58, 0], [12, 3], [-24, -2], [-38, -20]].map(([a, b]) => [a + lx, b]);
    let g = kb.part(id, Gp(sole), coat.base, { sw: 7, off: 4, gap: 'over', shade: coat.shade, depth: 7 * s });
    const cap = [[46, -38], [66, -28], [75, -10], [60, 0], [42, 0], [38, -18]].map(([a, b]) => [a + lx, b]);
    g += kb.part(`${id}-hoof`, Gp(cap), C.cowHoof, { sw: 5, off: 2, gap: 'over', shade: C.cowHoofShade, depth: 4, shrink: 1 });
    return g;
  };
  parts.legs = kb.contact(...G(28, 1), 104 * s, 12 * s, C.p2Contact, `${name}-contact`) + leg(`${name}-leg-far`, 20) + foot(`${name}-foot-far`, 20) + leg(`${name}-leg-near`, 0) + foot(`${name}-foot-near`, 0);

  // ---- tail: hangs from the rump on the back, behind the body, with a dark tuft
  const tailTube = tube(Gp([[-70, -206], [-94, -192], [-102, -152], [-96, -112]]), [22 * s, 18 * s, 15 * s, 13 * s]);
  let tail = kb.part(`${name}-tail`, tailTube, coat.base, { sw: 6, off: 3, shade: coat.shade, depth: 4 });
  tail += kb.part(`${name}-tail-tuft`, Gp([[-96, -118], [-82, -98], [-80, -66], [-94, -48], [-110, -66], [-112, -98]]), coat.patch, { sw: 5, off: 2, gap: 'over', shade: coat.patchShade, depth: 4 });
  parts.tail = tail;

  // ---- body
  let body = kb.part(`${name}-body`, Gp(BODY), coat.base, { sw: 7, off: 7, gap: 'over', shade: coat.shade, light: coat.light });
  body = patched(kb, body, coat.bodyPatches);
  body += kb.stroke(Gp([[-74, -250], [-84, -242], [-78, -232]]), { sw: 4, wob: 0.6 });
  body += kb.stroke(Gp([[78, -236], [88, -228], [82, -218]]), { sw: 4, wob: 0.6 });
  parts.body = body;

  // ---- the shears (cow-local coordinates, drawn with the same mapping)
  const sh = o.shears;
  const P = sh.pivot;
  const phiBU = deg(sh.angle - sh.open); // the upper blade points up
  const phiBL = deg(sh.angle + sh.open); // the lower blade points down
  const phiHU = Math.PI + deg(sh.angle - sh.open - sh.bend); // its handle ends up lowest
  const phiHL = Math.PI + deg(sh.angle + sh.open + sh.bend); // the lower blade's handle ends up highest
  const at = (phi, t, w = 0) => [P[0] + Math.cos(phi) * t - Math.sin(phi) * w, P[1] + Math.sin(phi) * t + Math.cos(phi) * w];
  const handN = at(phiHU, sh.grip); // the near hand holds the lower handle, the far hand the upper one
  const handF = at(phiHL, sh.grip);
  const bboxOf = (pts) => {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  };
  const half = (id, phiB, phiH, sign, hand, cls) => {
    const BP = (t, w) => at(phiB, t, w * sign);
    const blade = [BP(-12, 6.5), BP(-14, -8), BP(sh.blade * 0.24, -13), BP(sh.blade * 0.6, -11), BP(sh.blade * 0.9, -5), BP(sh.blade, 2), BP(sh.blade * 0.55, 6.5), BP(sh.blade * 0.2, 6.5)];
    const handleLine = [0, 0.34, 0.68, 1].map((t) => at(phiH, t * sh.handle));
    const handle = tube(Gp(handleLine), [16 * s, 13 * s, 13 * s, 20 * s]);
    // hand: a rounded fist around the handle, with three finger lines across it, open towards the arm
    const hp = blob(kb.rnd, hand[0], hand[1], 28, 25, { n: 8, noise: 0.05, rot: phiH });
    const fist = Gp(hp);
    let g = kb.part(`${id}-blade`, Gp(blade), C.steel, { sw: 5, off: 2, gap: 'over', shade: C.steelShade, depth: 4, shrink: 1 });
    g += kb.stroke(Gp([BP(14, -5), BP(sh.blade * 0.7, -4)]), { sw: 3, col: C.steelLight, wob: 0.3 });
    g += kb.part(`${id}-handle`, handle, C.pink, { sw: 5, off: 2, gap: 'over', shade: C.pinkShade, depth: 4, shrink: 1 });
    g += kb.part(`${id}-fist`, fist, coat.base, { sw: 6, off: 3, gap: 'over', shade: coat.shade, depth: 5 * s, line: false });
    // open line: skip the two points that face the arm (towards the shoulder)
    const towards = Math.atan2(-30, -1 * 80);
    const faceIdx = hp.map((p, i) => [Math.abs(Math.atan2(p[1] - hand[1], p[0] - hand[0]) - towards), i]).sort((a, b) => a[0] - b[0])[0][1];
    g += openLine(fist, (faceIdx + 1) % fist.length, (faceIdx - 1 + fist.length) % fist.length, kj, 6, 1.5);
    const fingerDir = [Math.cos(phiH), Math.sin(phiH)];
    const nrm = [-fingerDir[1], fingerDir[0]];
    for (const t of [-11, 0, 11]) {
      const c0 = [hand[0] + fingerDir[0] * t + nrm[0] * 6 * sign, hand[1] + fingerDir[1] * t + nrm[1] * 6 * sign];
      g += kb.stroke(Gp([[c0[0] - nrm[0] * 10, c0[1] - nrm[1] * 10], [c0[0] + nrm[0] * 8, c0[1] + nrm[1] * 8]]), { sw: 3.5, wob: 0.3 });
    }
    const box = bboxOf([...Gp(blade), ...handle, ...fist]);
    return { svg: `<g id="${id}"><g class="${cls}">${g}</g></g>`, box, cls };
  };
  const dirTag = f > 0 ? '' : 'r';
  const halfUp = half(`${name}-shear-up`, phiBU, phiHU, 1, handN, `snip-up${dirTag}${late ? ' late' : ''}`); // near hand
  const halfLow = half(`${name}-shear-low`, phiBL, phiHL, -1, handF, `snip-low${dirTag}${late ? ' late' : ''}`); // far hand
  parts.shearUp = halfUp;
  parts.shearLow = halfLow;
  const pw = G(...P);
  // the screw on top of both halves
  parts.screw = kb.part(`${name}-screw`, Gp(blob(kb.rnd, P[0], P[1], 11, 11, { n: 6, noise: 0.04 })), C.steelShade, { sw: 4.5, off: 0, gap: 'none', shade: undefined, shrink: 1 });
  parts.tips = { up: G(...at(phiBU, sh.blade)), low: G(...at(phiBL, sh.blade)), pivot: pw };

  // ---- arms: tubes with the ink line left open at the shoulder, so they grow out of the body
  const arm = (id, pts, kk) => {
    const t = tube(Gp(pts), [54 * s, 48 * s, 42 * s]);
    const g = kb.part(id, t, coat.base, { sw: 7, off: 4, gap: 'over', shade: coat.shade, depth: 7 * s, line: false });
    const n = pts.length;
    const line = kj.stroke(t.slice(0, 2 * n + 1).map(([x, y]) => [x + 1.5, y + 1.5]), { sw: 7, wob: 2.5 });
    return g.replace(/<\/g>$/, `${line}</g>`);
  };
  const sNear = [18, -286];
  const sFar = [26, -292];
  parts.armFar = arm(`${name}-arm-far`, [sFar, [sFar[0] + (handF[0] - sFar[0]) * 0.5, sFar[1] + (handF[1] - sFar[1]) * 0.5 + 16], handF], kb);
  parts.armNear = arm(`${name}-arm-near`, [sNear, [sNear[0] + (handN[0] - sNear[0]) * 0.5, sNear[1] + (handN[1] - sNear[1]) * 0.5 + 20], handN], kb);

  // ---- head: far ear and horn behind, then head, patches, near ear, muzzle, face
  let head = '';
  head += kb.part(`${name}-ear-far`, Hp([[-12, -480], [-28, -512], [-54, -534], [-74, -532], [-70, -508], [-46, -478]]), coat.earFar ?? coat.base, { sw: 6, off: 3, gap: 'over', shade: coat.earFar ? coat.patchShade : coat.shade, depth: 5 });
  head += kb.part(`${name}-horn`, Hp([[6, -476], [0, -506], [12, -534], [36, -548], [54, -540], [34, -522], [32, -498], [42, -476]]), C.muzzle, { sw: 6, off: 2, gap: 'over', shade: C.muzzleShade, depth: 5, shrink: 1 });
  head += patched(kb, kb.part(`${name}-head`, Hp(HEAD), coat.base, { sw: 7, off: 6, shade: coat.shade, light: coat.light, depth: 15 * s }), coat.headPatches, HB);
  head += kb.stroke(Hp([[58, -484], [68, -502], [76, -486]]), { sw: 4.5, wob: 0.5 });
  head += kb.stroke(Hp([[70, -484], [84, -498], [88, -480]]), { sw: 4.5, wob: 0.5 });
  // near ear: a leaf lying on the side of the head at the back, pink inside, open line at its root
  const ear = [[-20, -452], [-44, -480], [-72, -500], [-92, -496], [-86, -472], [-62, -446], [-28, -428]];
  head += kb.part(`${name}-ear-near`, Hp(ear), coat.earNear ?? coat.base, { sw: 7, off: 3, shade: coat.earNear ? coat.patchShade : coat.shade, depth: 6, line: false });
  head += kb.flat(Hp([[-32, -448], [-52, -470], [-76, -486], [-84, -482], [-78, -466], [-58, -446], [-38, -436]]), C.cowPink);
  head += openLine(Hp(ear), 0, 6, kj, 7, 2);
  // muzzle pad at the front, pink
  const pad = HB(kf, 118, -376, 38, 40, { n: 9, noise: 0.04 });
  head += kf.part(`${name}-muzzle`, pad, C.cowPink, { sw: 5, off: 0, gap: 'over', shade: C.cowPinkShade, depth: 7 * s, shrink: 1 });
  head += kf.flat(HB(kf, 26, -396, 15, 10, { n: 6, noise: 0.08 }), C.bearBCheek);
  head += kf.flat(Hp([[134, -402], [142, -410], [148, -400], [142, -386], [134, -392]]), C.ink);
  // eye and brow (profile: one eye), looking at the shears
  const [ex, ey] = hm(48, -434);
  const lookX = 0.75;
  if (expression === 'concentrating') {
    head += kf.eye(`${name}-eye`, ex, ey, { rx: 17 * s * HS, ry: 21 * s * HS, look: [lookX, 0.55], pupil: 0.6, lid: 0.3, lidFill: coat.eyeLid, rim: 3.5 });
    head += kf.stroke(Hp([[22, -462], [46, -461], [76, -452]]), { sw: 5, wob: 0.4 });
    // mouth: closed lopsided smile, tongue poking out of the front corner
    head += kf.stroke(Hp([[148, -358], [126, -350], [104, -354], [86, -368]]), { sw: 4, wob: 0.3 });
    head += kf.part(`${name}-tongue`, Hp([[124, -354], [142, -354], [148, -340], [138, -330], [124, -336]]), C.tongue, { sw: 3.5, off: 0, gap: 'none' });
    head += kf.stroke(Hp([[136, -350], [138, -338]]), { sw: 2.5, col: C.mouth, wob: 0.2 });
  } else {
    head += kf.eye(`${name}-eye`, ex, ey, { rx: 18 * s * HS, ry: 23 * s * HS, look: [lookX, -0.1], pupil: 0.55, rim: 3.5 });
    head += kf.stroke(Hp([[24, -458], [48, -474], [76, -460]]), { sw: 5, wob: 0.4 });
    // mouth: a big open grin with a tongue
    head += kf.part(`${name}-mouth`, Hp([[148, -364], [126, -354], [102, -356], [84, -370], [92, -346], [114, -336], [138, -342]]), C.mouth, { sw: 4, off: 0, gap: 'none' });
    head += kf.flat(Hp([[104, -346], [118, -354], [134, -348], [124, -338], [110, -338]]), C.tongue);
  }
  parts.head = head;

  return { parts, defs, G, tips: parts.tips };
}

// ---------------------------------------------------------------- compose
const S = 0.76;
const GROUND = 716;
const cowA = cow({
  name: 'ca', x0: 114, y0: GROUND, s: S, f: 1, seed: 301, expression: 'concentrating',
  coat: {
    base: C.cowCoat, shade: C.cowCoatShade, patch: C.cowBlack, patchShade: C.cowBlackShade, eyeLid: C.cowBlack,
    bodyPatches: [[-48, -290, 50, 62], [56, -196, 34, 38], [-70, -190, 26, 30]],
    headPatches: [[40, -440, 46, 50]],
    earNear: C.cowBlack, earFar: C.cowBlack,
  },
  shears: { pivot: [138, -250], angle: -6, open: 11, bend: 17, blade: 80, handle: 84, grip: 40 },
});
const cowB = cow({
  name: 'cb', x0: 486, y0: GROUND, s: S, f: -1, seed: 302, expression: 'happy', late: true,
  coat: {
    base: C.cowCoat, shade: C.cowCoatShade, patch: C.cowBrown, patchShade: C.cowBrownShade, eyeLid: C.cowCoat,
    bodyPatches: [[8, -250, 60, 54], [-62, -184, 28, 30], [64, -176, 26, 24]],
    headPatches: [[-16, -456, 62, 52]],
    earNear: C.cowBrown,
  },
  shears: { pivot: [138, -280], angle: -14, open: 11, bend: 17, blade: 80, handle: 84, grip: 40 },
});

const subj = [];
const ink = (g) => `<g ${LINE}>${compact(g)}</g>`;
function place(c, label) {
  const p = c.parts;
  return [
    `<!-- ${label} -->`,
    `<g id="${label.split(' ')[0]}">`,
    `<g class="${label.startsWith('cow-a') ? 'swish' : 'swish late'}">${ink(p.tail)}</g>`,
    ink(p.armFar + p.legs + p.body),
    ink(p.head),
    ink(p.armNear),
    ink(p.shearLow.svg),
    ink(p.shearUp.svg),
    ink(p.screw),
    `</g>`,
  ].join('');
}
subj.push(place(cowA, 'cow-a black-and-white cow on the left, facing right'));
subj.push(place(cowB, 'cow-b brown-and-white cow on the right, facing left'));

// clippings fly around the blades
const bits = (id, cls, [px, py], dir, list) => {
  let g = '';
  list.forEach(([dx, dy, len, a, c], i) => {
    g += k.part(`${id}-${i}`, leaf(px + dir * dx, py + dy, len, dir > 0 ? a : Math.PI - a, 0.3), c, { sw: 4, off: 1.5, gap: 'over', shrink: 1 });
  });
  return `<g id="${id}"><g class="${cls}">${ink(g)}</g></g>`;
};
const tipA = cowA.tips.up;
const tipB = cowB.tips.up;
const fg = [];
fg.push(bits('bits-a', 'bits', tipA, 1, [[26, -34, 34, -0.6, C.hedgeLight], [54, -62, 28, 0.4, C.hedgeTop], [4, -74, 30, -1.2, C.hedgeLight], [52, 4, 26, 0.9, C.hedgeTop], [84, -26, 24, -0.2, C.hedgeLight], [40, 34, 24, 1.3, C.hedgeTop]]));
fg.push(bits('bits-b', 'bits late', tipB, -1, [[12, -26, 36, -0.5, C.hedgeLight], [44, -56, 28, 0.5, C.hedgeTop], [-6, -72, 30, -1.1, C.hedgeTop], [46, 8, 26, 0.9, C.hedgeLight], [76, -30, 24, 0.1, C.hedgeLight], [22, 32, 24, 1.2, C.hedgeTop], [-4, -108, 22, 0.2, C.hedgeLight]]));

// clippings that have landed, and tufts of grass
let lawn = '';
for (const [x, y, len, a, c] of [[250, 700, 24, 0.3, C.hedgeShade], [330, 718, 22, -0.4, C.hedge], [368, 700, 20, 0.8, C.hedgeShade], [286, 740, 18, -0.9, C.hedge], [214, 752, 20, 0.2, C.hedge]]) {
  lawn += k.part(`fallen-${x}`, leaf(x, y, len, a, 0.3), c, { sw: 4, off: 1.5, gap: 'over', shrink: 1 });
}
for (const [x, y, h] of [[40, 770, 28], [150, 786, 24], [560, 782, 28], [440, 768, 22], [20, 712, 22]]) {
  lawn += k.stroke([[x - 12, y], [x - 8, y - h * 0.7], [x - 4, y - h]], { sw: 5, col: C.hedgeDeep, wob: 1 });
  lawn += k.stroke([[x, y], [x + 1, y - h * 1.1], [x + 4, y - h * 1.2]], { sw: 5, col: C.hedgeDeep, wob: 1 });
  lawn += k.stroke([[x + 10, y], [x + 8, y - h * 0.6], [x + 14, y - h * 0.9]], { sw: 5, col: C.hedgeDeep, wob: 1 });
}
fg.push(`<g id="lawn">${lawn}</g>`);

// ---------------------------------------------------------------- animation (per group: origin at the pivot)
const originOf = (c, half) => {
  const b = half.box;
  const [px, py] = c.tips.pivot;
  return `${r1(((px - b.x0) / (b.x1 - b.x0)) * 100)}% ${r1(((py - b.y0) / (b.y1 - b.y0)) * 100)}%`;
};
const style = `
    .snip-up, .snip-low, .snip-upr, .snip-lowr { transform-box: fill-box; animation: 0.42s ease-in-out infinite alternate; }
    .snip-up { animation-name: close-cw; } .snip-upr { animation-name: close-ccw; }
    .snip-low { animation-name: close-ccw; } .snip-lowr { animation-name: close-cw; }
    #ca-shear-up .snip-up { transform-origin: ${originOf(cowA, cowA.parts.shearUp)}; }
    #ca-shear-low .snip-low { transform-origin: ${originOf(cowA, cowA.parts.shearLow)}; }
    #cb-shear-up .snip-upr { transform-origin: ${originOf(cowB, cowB.parts.shearUp)}; }
    #cb-shear-low .snip-lowr { transform-origin: ${originOf(cowB, cowB.parts.shearLow)}; }
    .late { animation-delay: -0.21s; }
    .swish { transform-box: fill-box; transform-origin: 50% 0%; animation: swish 1.4s ease-in-out infinite alternate; }
    .bits { transform-box: fill-box; transform-origin: 50% 50%; animation: bits 1.5s ease-in-out infinite alternate; }
    @keyframes close-cw { from { transform: rotate(0deg); } to { transform: rotate(9deg); } }
    @keyframes close-ccw { from { transform: rotate(0deg); } to { transform: rotate(-9deg); } }
    @keyframes swish { from { transform: rotate(-7deg); } to { transform: rotate(8deg); } }
    @keyframes bits { from { transform: translate(-3px, 5px) rotate(-6deg); } to { transform: translate(4px, -7px) rotate(8deg); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `;

const defs = [...k.defs, ...cowA.defs(), ...cowB.defs()].map(compact);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
${defs.join('\n')}
  </defs>
  <style>${style}</style>
  <g id="background">${bg.join('')}</g>
  <g id="midground">${`<g ${LINE}>${compact(mid.join(''))}</g>`}</g>
  <g id="subject">${subj.join('')}</g>
  <g id="foreground">${fg.join('')}</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log(`${(svg.length / 1024).toFixed(1)} KB`);
